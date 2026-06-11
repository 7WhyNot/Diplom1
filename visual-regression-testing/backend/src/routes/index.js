import { Router } from "express";
import {
  handleGetAllProjects,
  handleCreateProject,
  handleGetProjectById,
  handleAddScenario,
  handleRegenerateApiKey,
  handleUpdateSettings,
  handleDeleteProject,
  handleDeleteScenario,
  handleUpdateScenario,
  handleResetBaseline,
  handleGetProjectStatistics,
  handleGetOverviewStatistics,
} from "../controllers/project.ctrl.js";
import {
  handleStartTestRun,
  handleGetTestRunStatus,
  handleGetAllRuns,
  handleStreamTestRun,
} from "../controllers/test.ctrl.js";
import {
  handleApproveBaseline,
  handleRejectResult,
} from "../controllers/review.ctrl.js";

const router = Router();

router.get("/projects", handleGetAllProjects);
router.post("/projects", handleCreateProject);
router.get("/projects/:id", handleGetProjectById);
router.patch("/projects/:id/settings", handleUpdateSettings);
router.delete("/projects/:id", handleDeleteProject);
router.post("/projects/:id/scenarios", handleAddScenario);
router.put("/scenarios/:id", handleUpdateScenario);
router.delete("/scenarios/:id", handleDeleteScenario);
router.delete("/scenarios/:id/baseline", handleResetBaseline);
router.post("/projects/:id/regenerate-key", handleRegenerateApiKey);
router.get("/projects/:id/statistics", handleGetProjectStatistics);

router.get("/statistics", handleGetOverviewStatistics);
router.get("/runs", handleGetAllRuns);

router.post("/tests/run/:projectId", handleStartTestRun);
router.get("/tests/status/:testRunId", handleGetTestRunStatus);
router.get("/tests/stream/:testRunId", handleStreamTestRun);

router.post("/review/:resultId/approve-baseline", handleApproveBaseline);
router.post("/review/:resultId/reject", handleRejectResult);

export default router;
