import { startTestRun } from "../services/test.service.js";

export async function handleTrigger(req, res, next) {
  try {
    const { branch, commitHash, commitMessage } = req.body ?? {};
    const wait = req.query.wait === "true";

    const result = await startTestRun(
      req.project.id,
      { branch, commitHash, commitMessage, source: "ci" },
      wait
    );

    if (wait) {
      const results = result.testResults || [];
      const failedCount = results.filter(
        (r) => r.status === "failed" || r.status === "needs_review"
      ).length;

      if (failedCount > 0) {
        return res.status(406).json({
          status: "failed",
          failedCount,
          testRun: result,
        });
      }
      return res.status(200).json({
        status: "passed",
        testRun: result,
      });
    }

    return res.status(202).json({
      status: "accepted",
      runId: result.id,
    });
  } catch (error) {
    next(error);
  }
}
