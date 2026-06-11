import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  getProjects,
  createProject,
  getProjectById,
  addScenario,
  runTests,
  getTestRunStatus,
  approveBaseline,
  rejectResult,
  deleteProjectApi,
  deleteScenarioApi,
  updateScenarioApi,
  updateProjectSettingsApi,
  API_BASE_URL,
} from '../api/client.js';

const sameId = (a, b) => String(a) === String(b);

const useAppStore = create(
  persist(
    (set, get) => ({
      projects: [],
      hasFetchedProjects: false,
      currentProject: null,
      activeTestRun: null,
      isLoading: false,
      error: null,
      pinnedProjectIds: [],
      recentProjects: [],
      pollingIntervalId: null,
      runEventSource: null,

      togglePin: (projectId) => set((state) => {
        const isPinned = state.pinnedProjectIds.some((id) => sameId(id, projectId));
        if (isPinned) {
          return { pinnedProjectIds: state.pinnedProjectIds.filter((id) => !sameId(id, projectId)) };
        }
        return { pinnedProjectIds: [...state.pinnedProjectIds, projectId] };
      }),

      addRecentProject: (project) => set((state) => {
        if (!project || !project.id) return state;
        const entry = { id: project.id, name: project.name };
        const withoutCurrent = state.recentProjects.filter((p) => !sameId(p.id, project.id));
        return { recentProjects: [entry, ...withoutCurrent].slice(0, 5) };
      }),

      fetchProjects: async () => {
        set({ isLoading: true, error: null });
        try {
          const projects = await getProjects();
          set({ projects, isLoading: false, hasFetchedProjects: true });
        } catch (err) {
          set({ error: err.message, isLoading: false, hasFetchedProjects: true });
        }
      },

      loadProject: async (projectId) => {
        set({ isLoading: true, error: null });
        try {
          const currentProject = await getProjectById(projectId);
          set({ currentProject, isLoading: false });
        } catch (err) {
          set({ error: err.message, isLoading: false });
        }
      },

      createNewProject: async (name) => {
        set({ isLoading: true, error: null });
        try {
          const project = await createProject({ name });
          set((state) => ({
            projects: [project, ...state.projects],
            isLoading: false,
          }));
        } catch (err) {
          set({ error: err.message, isLoading: false });
        }
      },

      createNewScenario: async (projectId, payload) => {
        set({ isLoading: true, error: null });
        try {
          const scenario = await addScenario(projectId, payload);
          set((state) => {
            if (!state.currentProject || !sameId(state.currentProject.id, projectId)) {
              return { isLoading: false };
            }
            return {
              currentProject: {
                ...state.currentProject,
                testScenarios: [...(state.currentProject.testScenarios || []), scenario],
              },
              isLoading: false,
            };
          });
          return scenario;
        } catch (err) {
          set({ error: err.message, isLoading: false });
          return null;
        }
      },

      startTestRun: async (projectId) => {
        set({ isLoading: true, error: null });
        try {
          const testRun = await runTests(projectId);
          set({ activeTestRun: { ...testRun, testResults: [] }, isLoading: false });
          get().watchTestRun(testRun.id);
          return testRun;
        } catch (err) {
          set({ error: err.message, isLoading: false });
          return null;
        }
      },

      updateProjectSettings: async (projectId, settings) => {
        try {
          const updated = await updateProjectSettingsApi(projectId, settings);
          set((state) => ({
            currentProject:
              state.currentProject && sameId(state.currentProject.id, projectId)
                ? { ...state.currentProject, ...updated }
                : state.currentProject,
          }));
          return true;
        } catch (err) {
          set({ error: err.message });
          return false;
        }
      },

      stopWatching: () => {
        const { pollingIntervalId, runEventSource } = get();
        if (pollingIntervalId) clearInterval(pollingIntervalId);
        if (runEventSource) runEventSource.close();
        set({ pollingIntervalId: null, runEventSource: null });
      },

      watchTestRun: async (testRunId) => {
        get().stopWatching();
        set({ error: null });

        let testRun;
        try {
          testRun = await getTestRunStatus(testRunId);
        } catch (err) {
          set({ error: err.message });
          return;
        }

        set({ activeTestRun: testRun });
        if (testRun.status !== 'running') return;

        if (typeof EventSource === 'undefined') {
          get().pollTestRunStatus(testRunId);
          return;
        }

        const source = new EventSource(`${API_BASE_URL}/tests/stream/${testRunId}`);

        source.onmessage = (message) => {
          const event = JSON.parse(message.data);
          if (event.type === 'snapshot') {
            set({ activeTestRun: event.testRun });
            if (event.testRun.status !== 'running') {
              get().stopWatching();
            }
          } else if (event.type === 'result') {
            set((state) => {
              const run = state.activeTestRun;
              if (!run || !sameId(run.id, event.testRunId)) return {};
              const existing = run.testResults || [];
              if (existing.some((r) => sameId(r.id, event.result.id))) return {};
              return { activeTestRun: { ...run, testResults: [...existing, event.result] } };
            });
          }
        };

        source.onerror = () => {
          source.close();
          set({ runEventSource: null });
          const run = get().activeTestRun;
          if (run && run.status === 'running' && sameId(run.id, testRunId)) {
            get().pollTestRunStatus(testRunId);
          }
        };

        set({ runEventSource: source });
      },

      pollTestRunStatus: (testRunId) => {
        const { pollingIntervalId } = get();
        if (pollingIntervalId) clearInterval(pollingIntervalId);

        const intervalId = setInterval(async () => {
          try {
            const testRun = await getTestRunStatus(testRunId);
            set({ activeTestRun: testRun });
            if (testRun.status !== 'running') {
              get().stopWatching();
            }
          } catch (err) {
            set({ error: err.message });
            get().stopWatching();
          }
        }, 3000);

        set({ pollingIntervalId: intervalId });
      },

      submitReview: async (resultId, action) => {
        set({ error: null });
        try {
          if (action === 'approve') {
            await approveBaseline(resultId);
          } else {
            await rejectResult(resultId);
          }
          const newStatus = action === 'approve' ? 'passed' : 'failed';
          set((state) => {
            if (!state.activeTestRun || !state.activeTestRun.testResults) return {};
            return {
              activeTestRun: {
                ...state.activeTestRun,
                testResults: state.activeTestRun.testResults.map((result) =>
                  sameId(result.id, resultId)
                    ? { ...result, status: newStatus }
                    : result
                ),
              },
            };
          });
        } catch (err) {
          set({ error: err.message });
        }
      },

      bulkReview: async (resultIds, action) => {
        set({ error: null });
        try {
          await Promise.all(
            resultIds.map((id) => (action === 'approve' ? approveBaseline(id) : rejectResult(id)))
          );
          const newStatus = action === 'approve' ? 'passed' : 'failed';
          set((state) => {
            if (!state.activeTestRun || !state.activeTestRun.testResults) return {};
            return {
              activeTestRun: {
                ...state.activeTestRun,
                testResults: state.activeTestRun.testResults.map((result) =>
                  resultIds.some((id) => sameId(id, result.id))
                    ? { ...result, status: newStatus }
                    : result
                ),
              },
            };
          });
        } catch (err) {
          set({ error: err.message });
        }
      },

      updateScenario: async (scenarioId, payload) => {
        set({ isLoading: true, error: null });
        try {
          const scenario = await updateScenarioApi(scenarioId, payload);
          set((state) => {
            if (!state.currentProject) return { isLoading: false };
            return {
              currentProject: {
                ...state.currentProject,
                testScenarios: (state.currentProject.testScenarios || []).map((s) =>
                  sameId(s.id, scenarioId) ? { ...s, ...scenario } : s
                ),
              },
              isLoading: false,
            };
          });
          return scenario;
        } catch (err) {
          set({ error: err.message, isLoading: false });
          return null;
        }
      },

      removeProject: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await deleteProjectApi(id);
          set((state) => ({
            projects: state.projects.filter((p) => !sameId(p.id, id)),
            currentProject: state.currentProject && sameId(state.currentProject.id, id) ? null : state.currentProject,
            pinnedProjectIds: state.pinnedProjectIds.filter((pid) => !sameId(pid, id)),
            recentProjects: state.recentProjects.filter((p) => !sameId(p.id, id)),
            isLoading: false,
          }));
          return true;
        } catch (err) {
          set({ error: err.message, isLoading: false });
          return false;
        }
      },

      removeScenario: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await deleteScenarioApi(id);
          set((state) => {
            if (!state.currentProject) return { isLoading: false };
            return {
              currentProject: {
                ...state.currentProject,
                testScenarios: state.currentProject.testScenarios.filter((s) => !sameId(s.id, id)),
              },
              isLoading: false,
            };
          });
        } catch (err) {
          set({ error: err.message, isLoading: false });
        }
      },
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({
        pinnedProjectIds: state.pinnedProjectIds,
        recentProjects: state.recentProjects,
      }),
    }
  )
);

export default useAppStore;
