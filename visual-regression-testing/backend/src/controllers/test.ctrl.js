import { startTestRun, getTestRunStatus, getAllTestRuns } from "../services/test.service.js";
import { subscribeToRunEvents } from "../config/events.js";

const SSE_HEARTBEAT_MS = 25000;

export async function handleStartTestRun(req, res, next) {
  try {
    const testRun = await startTestRun(req.params.projectId, req.body);
    res.status(202).json(testRun);
  } catch (error) {
    next(error);
  }
}

export async function handleGetTestRunStatus(req, res, next) {
  try {
    const testRun = await getTestRunStatus(req.params.testRunId);
    if (!testRun) {
      return res.status(404).json({ error: "TestRun not found" });
    }
    res.json(testRun);
  } catch (error) {
    next(error);
  }
}

export async function handleGetAllRuns(req, res, next) {
  try {
    const runs = await getAllTestRuns();
    res.json(runs);
  } catch (error) {
    next(error);
  }
}

export async function handleStreamTestRun(req, res, next) {
  try {
    const testRunId = parseInt(req.params.testRunId, 10);
    const testRun = await getTestRunStatus(testRunId);
    if (!testRun) {
      return res.status(404).json({ error: "TestRun not found" });
    }

    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();

    const send = (payload) => res.write(`data: ${JSON.stringify(payload)}\n\n`);
    send({ type: "snapshot", testRun });

    if (testRun.status !== "running") {
      return res.end();
    }

    const heartbeat = setInterval(() => res.write(": heartbeat\n\n"), SSE_HEARTBEAT_MS);
    let unsubscribe = () => {};
    let closed = false;

    const cleanup = () => {
      if (closed) return;
      closed = true;
      clearInterval(heartbeat);
      unsubscribe();
    };

    unsubscribe = subscribeToRunEvents(async (event) => {
      if (closed || event.testRunId !== testRunId) return;
      if (event.type === "result") {
        send(event);
        return;
      }
      if (event.type === "status") {
        const finalRun = await getTestRunStatus(testRunId);
        send({ type: "snapshot", testRun: finalRun });
        cleanup();
        res.end();
      }
    });

    req.on("close", cleanup);
  } catch (error) {
    next(error);
  }
}
