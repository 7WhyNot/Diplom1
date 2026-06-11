import db from "../config/db.js";
import { testQueue, testQueueEvents } from "../config/queue.js";

const WAIT_TIMEOUT_MS = parseInt(process.env.CI_WAIT_TIMEOUT_MS || "300000", 10);

export async function startTestRun(projectId, options = {}, wait = false) {
  const id = parseInt(projectId, 10);

  const project = await db.project.findUnique({ where: { id } });
  if (!project) {
    const error = new Error("Project not found");
    error.status = 404;
    throw error;
  }

  const testRun = await db.testRun.create({
    data: {
      projectId: id,
      status: "running",
      source: options.source === "ci" ? "ci" : "manual",
      branch: options.branch,
      commitHash: options.commitHash,
      commitMessage: options.commitMessage,
    },
  });

  const job = await testQueue.add("run", {
    testRunId: testRun.id,
    projectId: id,
    options: {
      threshold: project.threshold,
      ignoreAntialiasing: project.ignoreAntialiasing,
      shiftTolerance: project.shiftTolerance,
    },
  });

  if (wait) {
    await new Promise((resolve, reject) => {
      let timeout;

      const cleanup = () => {
        clearTimeout(timeout);
        testQueueEvents.off("completed", onCompleted);
        testQueueEvents.off("failed", onFailed);
      };

      const onCompleted = ({ jobId }) => {
        if (jobId === job.id) {
          cleanup();
          resolve();
        }
      };

      const onFailed = ({ jobId, failedReason }) => {
        if (jobId === job.id) {
          cleanup();
          reject(new Error(failedReason));
        }
      };

      timeout = setTimeout(() => {
        cleanup();
        reject(new Error("Test run timeout exceeded"));
      }, WAIT_TIMEOUT_MS);

      testQueueEvents.on("completed", onCompleted);
      testQueueEvents.on("failed", onFailed);
    });

    return await getTestRunStatus(testRun.id);
  }

  return testRun;
}

export async function getTestRunStatus(testRunId) {
  const testRun = await db.testRun.findUnique({
    where: { id: parseInt(testRunId, 10) },
    include: {
      testResults: {
        include: {
          scenario: true,
        },
      },
    },
  });
  return testRun;
}

export async function getAllTestRuns(limit = 100) {
  const testRuns = await db.testRun.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      project: { select: { id: true, name: true } },
      testResults: { select: { status: true } },
    },
  });

  return testRuns.map((run) => {
    const counts = { passedCount: 0, failedCount: 0, needsReviewCount: 0 };
    run.testResults.forEach((result) => {
      if (result.status === "passed") counts.passedCount += 1;
      else if (result.status === "needs_review") counts.needsReviewCount += 1;
      else if (result.status === "failed") counts.failedCount += 1;
    });
    const { testResults, ...rest } = run;
    return { ...rest, totalCount: testResults.length, ...counts };
  });
}
