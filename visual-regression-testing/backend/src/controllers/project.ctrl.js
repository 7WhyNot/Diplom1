import {
  getAllProjects,
  createProject,
  getProjectById,
  addScenario,
  regenerateProjectApiKey,
  updateProjectSettings,
  updateScenario,
  deleteProject,
  deleteScenario,
  resetScenarioBaseline,
  getProjectStatistics,
  getOverviewStatistics,
} from "../services/project.service.js";

export async function handleGetAllProjects(req, res, next) {
  try {
    const projects = await getAllProjects();
    res.json(projects);
  } catch (error) {
    next(error);
  }
}

export async function handleCreateProject(req, res, next) {
  try {
    const { name } = req.body;
    const project = await createProject(name);
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
}

export async function handleGetProjectById(req, res, next) {
  try {
    const project = await getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json(project);
  } catch (error) {
    next(error);
  }
}

export async function handleAddScenario(req, res, next) {
  try {
    const payload = req.body ?? {};
    let selectorsArray = [];
    if (typeof payload.ignoreSelectors === "string") {
      selectorsArray = payload.ignoreSelectors.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (Array.isArray(payload.ignoreSelectors)) {
      selectorsArray = payload.ignoreSelectors;
    }

    const scenario = await addScenario(req.params.id, {
      ...payload,
      ignoreSelectors: selectorsArray,
    });
    res.status(201).json(scenario);
  } catch (error) {
    next(error);
  }
}

export async function handleUpdateScenario(req, res, next) {
  try {
    const payload = req.body ?? {};
    let selectorsArray = [];
    if (typeof payload.ignoreSelectors === "string") {
      selectorsArray = payload.ignoreSelectors.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (Array.isArray(payload.ignoreSelectors)) {
      selectorsArray = payload.ignoreSelectors;
    }

    const scenario = await updateScenario(req.params.id, {
      ...payload,
      ignoreSelectors: selectorsArray,
    });
    res.json(scenario);
  } catch (error) {
    next(error);
  }
}

export async function handleResetBaseline(req, res, next) {
  try {
    await resetScenarioBaseline(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function handleUpdateSettings(req, res, next) {
  try {
    const project = await updateProjectSettings(req.params.id, req.body ?? {});
    res.json(project);
  } catch (error) {
    next(error);
  }
}

export async function handleRegenerateApiKey(req, res, next) {
  try {
    const project = await regenerateProjectApiKey(req.params.id);
    res.json({ apiKey: project.apiKey });
  } catch (error) {
    next(error);
  }
}

export async function handleDeleteProject(req, res, next) {
  try {
    await deleteProject(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function handleDeleteScenario(req, res, next) {
  try {
    await deleteScenario(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function handleGetProjectStatistics(req, res, next) {
  try {
    const stats = await getProjectStatistics(req.params.id);
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

export async function handleGetOverviewStatistics(req, res, next) {
  try {
    const days = parseInt(req.query.days, 10);
    const stats = await getOverviewStatistics(Number.isInteger(days) && days > 0 ? days : 7);
    res.json(stats);
  } catch (error) {
    next(error);
  }
}
