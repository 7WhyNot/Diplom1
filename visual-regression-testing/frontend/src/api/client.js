import axios from "axios";
import { showToast } from "../components/ui/Toast";
import { getTranslation } from "../store/useSettingsStore";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      showToast(getTranslation("error.network"), "error");
      return Promise.reject(new Error(getTranslation("error.network")));
    }
    if (error.response.status >= 500) {
      showToast(getTranslation("error.server"), "error");
    }
    const message = error.response.data?.error || error.message;
    return Promise.reject(new Error(message));
  }
);

export async function getProjects() {
  const response = await api.get("/projects");
  return response.data;
}

export async function createProject(data) {
  const response = await api.post("/projects", data);
  return response.data;
}

export async function getProjectById(id) {
  const response = await api.get(`/projects/${id}`);
  return response.data;
}

export async function addScenario(projectId, data) {
  const response = await api.post(`/projects/${projectId}/scenarios`, data);
  return response.data;
}

export async function runTests(projectId, options = {}) {
  const response = await api.post(`/tests/run/${projectId}`, options);
  return response.data;
}

export async function getTestRunStatus(testRunId) {
  const response = await api.get(`/tests/status/${testRunId}`);
  return response.data;
}

export async function getRunHistory() {
  const response = await api.get("/runs");
  return response.data;
}

export async function approveBaseline(resultId) {
  const response = await api.post(`/review/${resultId}/approve-baseline`);
  return response.data;
}

export async function rejectResult(resultId) {
  const response = await api.post(`/review/${resultId}/reject`);
  return response.data;
}

export async function regenerateApiKey(projectId) {
  const response = await api.post(`/projects/${projectId}/regenerate-key`);
  return response.data;
}

export async function updateProjectSettingsApi(projectId, settings) {
  const response = await api.patch(`/projects/${projectId}/settings`, settings);
  return response.data;
}

export async function deleteProjectApi(id) {
  await api.delete(`/projects/${id}`);
}

export async function deleteScenarioApi(id) {
  await api.delete(`/scenarios/${id}`);
}

export async function updateScenarioApi(id, data) {
  const response = await api.put(`/scenarios/${id}`, data);
  return response.data;
}

export async function resetBaselineApi(scenarioId) {
  await api.delete(`/scenarios/${scenarioId}/baseline`);
}

export async function getProjectStatisticsApi(projectId) {
  const response = await api.get(`/projects/${projectId}/statistics`);
  return response.data;
}

export async function getOverviewStatisticsApi() {
  const response = await api.get("/statistics");
  return response.data;
}
