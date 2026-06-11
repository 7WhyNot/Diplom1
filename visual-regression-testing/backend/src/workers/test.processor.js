import db from "../config/db.js";
import { uploadFile, downloadFile, copyFile, getFileKey } from "../config/storage.js";
import { takeScreenshot } from "../core/browser.js";
import { compareImages } from "../core/vision.js";
import { publishRunEvent } from "../config/events.js";

const PIXEL_COLOR_THRESHOLD = 0.1;
const SCENARIO_CHUNK_SIZE = 3;
const MAX_ERROR_LENGTH = 500;
const MAX_SHIFT_TOLERANCE = 3;

export async function processTestRunJob(job) {
  const { testRunId, projectId, options = {} } = job.data;
  let finalStatus = "completed";

  try {
    const runOptions = {
      mismatchTolerance: Number(options.threshold ?? 0.1),
      ignoreAntialiasing: options.ignoreAntialiasing !== false,
      shiftTolerance: Math.min(
        Math.max(parseInt(options.shiftTolerance, 10) || 0, 0),
        MAX_SHIFT_TOLERANCE
      ),
    };

    const scenarios = await db.testScenario.findMany({
      where: { projectId },
    });

    for (let i = 0; i < scenarios.length; i += SCENARIO_CHUNK_SIZE) {
      const chunk = scenarios.slice(i, i + SCENARIO_CHUNK_SIZE);
      await Promise.all(
        chunk.map((scenario) => processScenario(scenario, testRunId, projectId, runOptions))
      );
    }
  } catch (error) {
    console.error(`Test run ${testRunId} failed:`, error);
    finalStatus = "failed";
  } finally {
    await db.testRun.update({
      where: { id: testRunId },
      data: { status: finalStatus, finishedAt: new Date() },
    });
    await publishRunEvent({ testRunId, type: "status", status: finalStatus });
  }
}

async function createInitialBaseline(scenario, currentKey, timestamp) {
  const baselineKey = `baselines/scenario_${scenario.id}_${timestamp}.png`;
  const imageUrl = await copyFile(currentKey, baselineKey);

  const baseline = await db.baseline.upsert({
    where: { scenarioId: scenario.id },
    update: { imageUrl, source: "auto" },
    create: { scenarioId: scenario.id, imageUrl, source: "auto" },
  });

  return baseline.imageUrl;
}

async function processScenario(scenario, testRunId, projectId, runOptions) {
  const startedAt = Date.now();

  try {
    const baseline = await db.baseline.findUnique({ where: { scenarioId: scenario.id } });

    const screenshotBuffer = await takeScreenshot(scenario.url, {
      width: scenario.viewportWidth,
      height: scenario.viewportHeight,
      ignoreSelectors: scenario.ignoreSelectors || [],
      userAgent: scenario.userAgent,
      headers: scenario.headers,
      cookies: scenario.cookies,
      captureDelayMs: scenario.captureDelayMs,
      waitForSelector: scenario.waitForSelector,
    });

    const timestamp = Date.now();
    const currentKey = `${projectId}/${testRunId}/current_${scenario.id}_${timestamp}.png`;

    let data;
    if (!baseline) {
      const currentUrl = await uploadFile(screenshotBuffer, currentKey);
      const baselineUrl = await createInitialBaseline(scenario, currentKey, timestamp);

      data = {
        testRunId,
        scenarioId: scenario.id,
        baselineUrl,
        currentUrl,
        diffUrl: null,
        diffPercentage: 0,
        diffPixelCount: 0,
        diffRegions: [],
        status: "passed",
      };
    } else {
      const baselineBuffer = await downloadFile(getFileKey(baseline.imageUrl));

      const { diffBuffer, mismatchPercentage, mismatchedPixels, diffRegions } = compareImages(
        baselineBuffer,
        screenshotBuffer,
        {
          threshold: PIXEL_COLOR_THRESHOLD,
          ignoreAntialiasing: runOptions.ignoreAntialiasing,
          shiftTolerance: runOptions.shiftTolerance,
        }
      );

      const diffKey = `${projectId}/${testRunId}/diff_${scenario.id}_${timestamp}.png`;
      const currentUrl = await uploadFile(screenshotBuffer, currentKey);
      const diffUrl = await uploadFile(diffBuffer, diffKey);

      const status =
        mismatchPercentage <= runOptions.mismatchTolerance ? "passed" : "needs_review";

      data = {
        testRunId,
        scenarioId: scenario.id,
        baselineUrl: baseline.imageUrl,
        currentUrl,
        diffUrl,
        diffPercentage: mismatchPercentage,
        diffPixelCount: mismatchedPixels,
        diffRegions,
        status,
      };
    }

    data.durationMs = Date.now() - startedAt;

    const result = await db.testResult.create({ data, include: { scenario: true } });
    await publishRunEvent({ testRunId, type: "result", result });
  } catch (scenarioError) {
    console.error(`Scenario ${scenario.id} failed:`, scenarioError);
    const result = await db.testResult.create({
      data: {
        testRunId,
        scenarioId: scenario.id,
        status: "failed",
        errorMessage: String(scenarioError.message || scenarioError).slice(0, MAX_ERROR_LENGTH),
        durationMs: Date.now() - startedAt,
      },
      include: { scenario: true },
    });
    await publishRunEvent({ testRunId, type: "result", result });
  }
}
