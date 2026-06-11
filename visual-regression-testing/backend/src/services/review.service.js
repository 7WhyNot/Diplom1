import db from "../config/db.js";
import { copyFile, getFileKey } from "../config/storage.js";

export async function approveBaseline(testResultId) {
  const resultId = parseInt(testResultId, 10);
  const result = await db.testResult.findUnique({
    where: { id: resultId },
    include: { scenario: true },
  });

  if (!result || !result.currentUrl) {
    throw new Error("TestResult or current image not found");
  }

  const baselineKey = `baselines/scenario_${result.scenarioId}_${Date.now()}.png`;
  const imageUrl = await copyFile(getFileKey(result.currentUrl), baselineKey);

  await db.baseline.upsert({
    where: { scenarioId: result.scenarioId },
    update: { imageUrl, source: "manual" },
    create: { scenarioId: result.scenarioId, imageUrl, source: "manual" },
  });

  const updatedResult = await db.testResult.update({
    where: { id: resultId },
    data: { status: "passed" },
  });

  return updatedResult;
}

export async function rejectResult(testResultId) {
  const result = await db.testResult.update({
    where: { id: parseInt(testResultId, 10) },
    data: { status: "failed" },
  });
  return result;
}
