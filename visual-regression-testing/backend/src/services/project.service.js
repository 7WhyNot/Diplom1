import { Prisma } from "@prisma/client";
import db from "../config/db.js";
import crypto from "crypto";

const VIEWPORT_MIN = 200;
const VIEWPORT_MAX_WIDTH = 7680;
const VIEWPORT_MAX_HEIGHT = 4320;

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export function generateApiKey() {
  return crypto.randomBytes(32).toString("hex");
}

export async function getAllProjects() {
  const projects = await db.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      testRuns: { select: { id: true, status: true } },
    },
  });
  return projects;
}

export async function createProject(name) {
  if (!name || typeof name !== "string" || !name.trim()) {
    throw badRequest("Project name is required");
  }
  const apiKey = generateApiKey();
  const project = await db.project.create({
    data: { name: name.trim(), apiKey },
  });
  return project;
}

export async function updateProjectSettings(projectId, settings = {}) {
  const data = {};

  if (settings.threshold !== undefined) {
    const threshold = Number(settings.threshold);
    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
      throw badRequest("threshold must be a number between 0 and 100");
    }
    data.threshold = threshold;
  }

  if (settings.ignoreAntialiasing !== undefined) {
    data.ignoreAntialiasing = Boolean(settings.ignoreAntialiasing);
  }

  if (settings.shiftTolerance !== undefined) {
    const shift = parseInt(settings.shiftTolerance, 10);
    if (!Number.isInteger(shift) || shift < 0 || shift > 3) {
      throw badRequest("shiftTolerance must be an integer between 0 and 3");
    }
    data.shiftTolerance = shift;
  }

  if (Object.keys(data).length === 0) {
    throw badRequest("No valid settings provided");
  }

  const project = await db.project.update({
    where: { id: parseInt(projectId, 10) },
    data,
  });
  return project;
}

export async function regenerateProjectApiKey(projectId) {
  const apiKey = generateApiKey();
  const project = await db.project.update({
    where: { id: parseInt(projectId, 10) },
    data: { apiKey },
  });
  return project;
}

export async function getProjectById(id) {
  const project = await db.project.findUnique({
    where: { id: parseInt(id, 10) },
    include: {
      testScenarios: { include: { baseline: true } },
      testRuns: true,
    },
  });
  return project;
}

export function normalizeScenarioUrl(url) {
  if (!url || typeof url !== "string" || !url.trim()) {
    throw badRequest("URL is required");
  }

  let finalUrl = url.trim();
  if (!/^https?:\/\//i.test(finalUrl)) {
    finalUrl = "https://" + finalUrl;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(finalUrl);
  } catch {
    throw badRequest("Invalid URL");
  }
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw badRequest("Invalid URL protocol");
  }

  return finalUrl;
}

function validateViewport(value, max, name) {
  const size = parseInt(value, 10);
  if (!Number.isInteger(size) || size < VIEWPORT_MIN || size > max) {
    throw badRequest(`${name} must be an integer between ${VIEWPORT_MIN} and ${max}`);
  }
  return size;
}

function validateHeaders(headers) {
  if (headers === null || headers === undefined) return null;
  if (typeof headers !== "object" || Array.isArray(headers)) {
    throw badRequest("headers must be a JSON object");
  }
  return headers;
}

function validateCookies(cookies) {
  if (cookies === null || cookies === undefined) return null;
  const isValid =
    Array.isArray(cookies) &&
    cookies.every(
      (cookie) =>
        cookie &&
        typeof cookie === "object" &&
        typeof cookie.name === "string" &&
        cookie.name.length > 0 &&
        cookie.value !== undefined
    );
  if (!isValid) {
    throw badRequest("cookies must be a JSON array of objects with name and value");
  }
  return cookies;
}

function validateCaptureDelay(value) {
  if (value === null || value === undefined || value === "") return 0;
  const delay = parseInt(value, 10);
  if (!Number.isInteger(delay) || delay < 0 || delay > 10000) {
    throw badRequest("captureDelayMs must be an integer between 0 and 10000");
  }
  return delay;
}

function validateWaitSelector(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") {
    throw badRequest("waitForSelector must be a string");
  }
  const selector = value.trim();
  if (selector.length > 500) {
    throw badRequest("waitForSelector is too long");
  }
  return selector || null;
}

export async function addScenario(projectId, payload = {}) {
  const {
    url,
    viewportWidth,
    viewportHeight,
    ignoreSelectors = [],
    userAgent = null,
    headers = null,
    cookies = null,
    captureDelayMs = 0,
    waitForSelector = null,
  } = payload;

  const finalUrl = normalizeScenarioUrl(url);
  const width = validateViewport(viewportWidth, VIEWPORT_MAX_WIDTH, "viewportWidth");
  const height = validateViewport(viewportHeight, VIEWPORT_MAX_HEIGHT, "viewportHeight");
  const validHeaders = validateHeaders(headers);
  const validCookies = validateCookies(cookies);
  const delay = validateCaptureDelay(captureDelayMs);
  const waitSelector = validateWaitSelector(waitForSelector);

  const scenario = await db.testScenario.create({
    data: {
      projectId: parseInt(projectId, 10),
      url: finalUrl,
      viewportWidth: width,
      viewportHeight: height,
      ignoreSelectors,
      userAgent: userAgent || null,
      headers: validHeaders ?? undefined,
      cookies: validCookies ?? undefined,
      captureDelayMs: delay,
      waitForSelector: waitSelector,
    },
  });
  return scenario;
}

export async function updateScenario(id, payload = {}) {
  const scenarioId = parseInt(id, 10);

  const existing = await db.testScenario.findUnique({ where: { id: scenarioId } });
  if (!existing) {
    const error = new Error("Scenario not found");
    error.status = 404;
    throw error;
  }

  const {
    url,
    viewportWidth,
    viewportHeight,
    ignoreSelectors = [],
    userAgent = null,
    headers = null,
    cookies = null,
    captureDelayMs = 0,
    waitForSelector = null,
  } = payload;

  const finalUrl = normalizeScenarioUrl(url);
  const width = validateViewport(viewportWidth, VIEWPORT_MAX_WIDTH, "viewportWidth");
  const height = validateViewport(viewportHeight, VIEWPORT_MAX_HEIGHT, "viewportHeight");
  const validHeaders = validateHeaders(headers);
  const validCookies = validateCookies(cookies);
  const delay = validateCaptureDelay(captureDelayMs);
  const waitSelector = validateWaitSelector(waitForSelector);

  const renderingChanged =
    finalUrl !== existing.url ||
    width !== existing.viewportWidth ||
    height !== existing.viewportHeight;

  const operations = [
    db.testScenario.update({
      where: { id: scenarioId },
      data: {
        url: finalUrl,
        viewportWidth: width,
        viewportHeight: height,
        ignoreSelectors,
        userAgent: userAgent || null,
        headers: validHeaders ?? Prisma.DbNull,
        cookies: validCookies ?? Prisma.DbNull,
        captureDelayMs: delay,
        waitForSelector: waitSelector,
      },
    }),
  ];

  if (renderingChanged) {
    operations.push(db.baseline.deleteMany({ where: { scenarioId } }));
  }

  const [scenario] = await db.$transaction(operations);
  return scenario;
}

export async function resetScenarioBaseline(scenarioId) {
  await db.baseline.deleteMany({ where: { scenarioId: parseInt(scenarioId, 10) } });
}

export async function deleteProject(id) {
  const projectId = parseInt(id, 10);

  const runs = await db.testRun.findMany({ where: { projectId }, select: { id: true } });
  const runIds = runs.map((r) => r.id);
  const scenarios = await db.testScenario.findMany({ where: { projectId }, select: { id: true } });
  const scenarioIds = scenarios.map((s) => s.id);

  await db.$transaction([
    db.testResult.deleteMany({ where: { testRunId: { in: runIds } } }),
    db.testRun.deleteMany({ where: { projectId } }),
    db.baseline.deleteMany({ where: { scenarioId: { in: scenarioIds } } }),
    db.testScenario.deleteMany({ where: { projectId } }),
    db.project.delete({ where: { id: projectId } }),
  ]);
}

export async function deleteScenario(id) {
  const scenarioId = parseInt(id, 10);
  await db.$transaction([
    db.testResult.deleteMany({ where: { scenarioId } }),
    db.baseline.deleteMany({ where: { scenarioId } }),
    db.testScenario.delete({ where: { id: scenarioId } }),
  ]);
}

async function buildRunStatistics(testRuns) {
  if (testRuns.length === 0) return [];

  const runIds = testRuns.map((r) => r.id);

  const groupedResults = await db.testResult.groupBy({
    by: ["testRunId", "status"],
    _count: { id: true },
    _avg: { diffPercentage: true },
    where: { testRunId: { in: runIds } },
  });

  return testRuns.map((run) => {
    const runGroups = groupedResults.filter((g) => g.testRunId === run.id);

    let passedCount = 0;
    let failedCount = 0;
    let totalAvg = 0;
    let avgCount = 0;

    runGroups.forEach((g) => {
      if (g.status === "passed") passedCount += g._count.id;
      if (g.status === "failed" || g.status === "needs_review") {
        failedCount += g._count.id;
      }
      if (g._avg.diffPercentage !== null) {
        totalAvg += g._avg.diffPercentage;
        avgCount += 1;
      }
    });

    const avgDiffPercentage = avgCount > 0 ? totalAvg / avgCount : 0;

    return {
      runId: run.id,
      date: run.createdAt.toISOString(),
      passedCount,
      failedCount,
      avgDiffPercentage,
    };
  });
}

export async function getProjectStatistics(projectId) {
  const id = parseInt(projectId, 10);

  const testRuns = await db.testRun.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "asc" },
  });

  return buildRunStatistics(testRuns);
}

export async function getOverviewStatistics(days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const testRuns = await db.testRun.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });

  return buildRunStatistics(testRuns);
}
