import { useEffect, useState, lazy, Suspense } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Plus,
  Globe,
  Monitor,
  ExternalLink,
  Loader2,
  ArrowLeft,
  Code,
  Key,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Trash2,
  Pencil,
  Download
} from "lucide-react";
import useAppStore from "../store/useAppStore";
import { useTranslation } from "../store/useSettingsStore";
import AnimatedButton from "../components/ui/AnimatedButton";
import RunStatusBadge from "../components/ui/RunStatusBadge";
import DevicePresets from "../components/features/DevicePresets";
import { regenerateApiKey, getProjectStatisticsApi, resetBaselineApi } from "../api/client";
import { showToast } from "../components/ui/Toast";
import SkeletonCard from "../components/ui/SkeletonCard";
import EmptyState from "../components/ui/EmptyState";
import ConfirmModal from "../components/ui/ConfirmModal";
import ProjectSettingsPanel from "../components/features/ProjectSettingsPanel";

const RunStatisticsChart = lazy(() => import("../components/features/RunStatisticsChart"));

function ChartFallback() {
  return (
    <div className="flex h-[350px] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-slate-300 dark:text-slate-600" />
    </div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 20 } }
};

export default function ProjectDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const {
    currentProject,
    activeTestRun,
    isLoading,
    error,
    loadProject,
    fetchProjects,
    createNewScenario,
    updateScenario,
    startTestRun,
    removeProject,
    removeScenario,
    addRecentProject,
    updateProjectSettings,
  } = useAppStore();

  const navigate = useNavigate();

  const [url, setUrl] = useState("");
  const [width, setWidth] = useState("1280");
  const [height, setHeight] = useState("720");
  const [ignoreSelectors, setIgnoreSelectors] = useState("");
  const [userAgent, setUserAgent] = useState("");
  const [headers, setHeaders] = useState("");
  const [cookies, setCookies] = useState("");
  const [captureDelay, setCaptureDelay] = useState("");
  const [waitSelector, setWaitSelector] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingScenarioId, setEditingScenarioId] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const isRunForThisProject = Boolean(
    activeTestRun && String(activeTestRun.projectId) === String(id)
  );
  const activeRunStatus = isRunForThisProject ? activeTestRun.status : null;

  useEffect(() => {
    loadProject(id);
    getProjectStatisticsApi(id).then(setStatistics).catch(() => {});
  }, [id, loadProject]);

  useEffect(() => {
    if (currentProject) {
      addRecentProject(currentProject);
    }
  }, [currentProject, addRecentProject]);

  useEffect(() => {
    if (isRunForThisProject && activeRunStatus && activeRunStatus !== "running") {
      getProjectStatisticsApi(id).then(setStatistics).catch(() => {});
    }
  }, [isRunForThisProject, activeRunStatus, id]);

  const resetScenarioForm = () => {
    setUrl("");
    setWidth("1280");
    setHeight("720");
    setIgnoreSelectors("");
    setUserAgent("");
    setHeaders("");
    setCookies("");
    setCaptureDelay("");
    setWaitSelector("");
    setEditingScenarioId(null);
    setIsFormOpen(false);
  };

  const handleEditScenario = (scenario) => {
    setUrl(scenario.url || "");
    setWidth(String(scenario.viewportWidth || 1280));
    setHeight(String(scenario.viewportHeight || 720));
    setIgnoreSelectors((scenario.ignoreSelectors || []).join(", "));
    setUserAgent(scenario.userAgent || "");
    setHeaders(scenario.headers ? JSON.stringify(scenario.headers, null, 2) : "");
    setCookies(scenario.cookies ? JSON.stringify(scenario.cookies, null, 2) : "");
    setCaptureDelay(scenario.captureDelayMs ? String(scenario.captureDelayMs) : "");
    setWaitSelector(scenario.waitForSelector || "");
    setEditingScenarioId(scenario.id);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitScenario = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    const parsedSelectors = ignoreSelectors
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    let parsedHeaders = null;
    let parsedCookies = null;

    if (headers.trim()) {
      try {
        parsedHeaders = JSON.parse(headers.trim());
      } catch {
        showToast(t("project.invalidHeaders"), "error");
        return;
      }
      if (!parsedHeaders || typeof parsedHeaders !== "object" || Array.isArray(parsedHeaders)) {
        showToast(t("project.invalidHeaders"), "error");
        return;
      }
    }

    if (cookies.trim()) {
      try {
        parsedCookies = JSON.parse(cookies.trim());
      } catch {
        showToast(t("project.invalidCookies"), "error");
        return;
      }
      if (!Array.isArray(parsedCookies)) {
        showToast(t("project.invalidCookies"), "error");
        return;
      }
    }

    const payload = {
      url: url.trim(),
      viewportWidth: Number(width),
      viewportHeight: Number(height),
      ignoreSelectors: parsedSelectors,
      userAgent: userAgent.trim() || null,
      headers: parsedHeaders,
      cookies: parsedCookies,
      captureDelayMs: Number(captureDelay) || 0,
      waitForSelector: waitSelector.trim() || null,
    };

    if (editingScenarioId) {
      const before = (currentProject?.testScenarios || []).find((s) =>
        String(s.id) === String(editingScenarioId)
      );
      const updated = await updateScenario(editingScenarioId, payload);
      if (!updated) return;

      const renderingChanged =
        before &&
        (before.url !== updated.url ||
          before.viewportWidth !== updated.viewportWidth ||
          before.viewportHeight !== updated.viewportHeight);

      showToast(t("scenario.updated"), "success");
      if (renderingChanged && before.baseline) {
        showToast(t("scenario.baselineResetNote"), "info");
      }
    } else {
      const created = await createNewScenario(id, payload);
      if (!created) return;
    }

    await loadProject(id);
    resetScenarioForm();
  };

  const handleSaveSettings = async (settings) => {
    const ok = await updateProjectSettings(id, settings);
    showToast(
      ok ? t("project.settingsSaved") : t("project.settingsSaveError"),
      ok ? "success" : "error"
    );
    return ok;
  };

  const handleResetBaseline = async (scenarioId) => {
    if (!window.confirm(t("scenario.resetConfirm"))) return;
    try {
      await resetBaselineApi(scenarioId);
      await loadProject(id);
      showToast(t("scenario.baselineResetDone"), "success");
    } catch {
      showToast(t("error.server"), "error");
    }
  };

  const handleStartTests = async () => {
    const list = currentProject?.testScenarios || [];
    if (list.length === 0) {
      showToast(t("project.noScenarios"), "error");
      return;
    }
    const run = await startTestRun(id);
    if (run) {
      navigate(`/run/${run.id}`);
    }
  };

  const handlePresetSelect = (w, h) => {
    setWidth(String(w));
    setHeight(String(h));
  };

  const curlCommand = `curl -X POST ${window.location.origin}/api/v1/ci/trigger \\
  -H "x-api-key: ${currentProject?.apiKey || "YOUR_API_KEY"}" \\
  -H "Content-Type: application/json" \\
  -d '{"branch": "main", "commitMessage": "Update UI", "commitHash": "a1b2c3d"}'`;

  const handleCopyApiKey = async () => {
    if (!currentProject?.apiKey) return;
    try {
      await navigator.clipboard.writeText(currentProject.apiKey);
      showToast(t("project.apiKeyCopied"), "success");
    } catch {
      showToast(t("project.apiKeyCopyFailed"), "error");
    }
  };

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlCommand);
      showToast(t("project.curlCopied"), "success");
    } catch {
      showToast(t("project.apiKeyCopyFailed"), "error");
    }
  };

  const handleRegenerateKey = async () => {
    if (!window.confirm(t("project.regenerateConfirm"))) return;
    setIsRegenerating(true);
    try {
      const data = await regenerateApiKey(id);
      useAppStore.setState((state) => ({
        currentProject: { ...state.currentProject, apiKey: data.apiKey },
      }));
      showToast(t("project.apiKeyRegenerated"), "success");
    } catch {
      showToast(t("project.apiKeyRegenFailed"), "error");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleDeleteProject = async () => {
    setIsDeleting(true);
    try {
      await removeProject(id);
      await fetchProjects();
      navigate("/projects");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleDeleteScenario = async (scenarioId) => {
    await removeScenario(scenarioId);
  };

  const handleDownloadReport = async () => {
    setIsExporting(true);
    try {
      const data = statistics || (await getProjectStatisticsApi(id));
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `project_${id}_report.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(dlUrl);
    } catch {
      showToast(t("error.server"), "error");
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading && !currentProject) {
    return (
      <div className="space-y-8">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-32 w-full animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-500 dark:text-slate-400">
        <p className="text-lg font-medium">{t("project.notFound")}</p>
        <Link
          to="/projects"
          className="mt-4 flex items-center gap-1.5 text-sm text-blue-500 transition-colors hover:text-blue-400 dark:text-blue-400 dark:hover:text-blue-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("project.backHome")}
        </Link>
      </div>
    );
  }

  const scenarios = currentProject.testScenarios || [];
  const hasActiveRun = isRunForThisProject;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link
          to="/projects"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-blue-500 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("project.allProjects")}
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {currentProject.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t("common.id")}: {currentProject.id}
            </p>
          </div>
          <button
            onClick={() => setShowDeleteModal(true)}
            disabled={isDeleting}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-500 transition-colors hover:bg-red-100 hover:text-red-600 disabled:opacity-50 dark:border-red-500/20 dark:bg-red-500/10 dark:hover:bg-red-500/20"
            title={t("project.delete")}
          >
            {isDeleting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Trash2 className="h-5 w-5" />}
          </button>
        </div>
      </motion.div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title={t("project.delete")}
        message={t("project.deleteConfirm")}
        confirmText={t("project.delete")}
        cancelText={t("project.cancel")}
        onConfirm={handleDeleteProject}
        onCancel={() => setShowDeleteModal(false)}
        isLoading={isDeleting}
      />

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-red-500/30 bg-red-50/50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
        >
          {error}
        </motion.div>
      )}

      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, overflow: "hidden" }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
          >
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {editingScenarioId ? t("scenario.editTitle") : t("project.addScenario")}
            </h2>
            <form onSubmit={handleSubmitScenario} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="scenario-url"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {t("project.pageUrl")}
                </label>
                <input
                  id="scenario-url"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50"
                />
              </div>

              <DevicePresets onSelect={handlePresetSelect} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label
                    htmlFor="scenario-width"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    {t("project.width")}
                  </label>
                  <input
                    id="scenario-width"
                    type="number"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    placeholder="1280"
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="scenario-height"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    {t("project.height")}
                  </label>
                  <input
                    id="scenario-height"
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="720"
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50"
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label
                  htmlFor="scenario-ignore"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  <Code className="h-3.5 w-3.5" />
                  {t("project.ignoreSelectors")}
                </label>
                <input
                  id="scenario-ignore"
                  type="text"
                  value={ignoreSelectors}
                  onChange={(e) => setIgnoreSelectors(e.target.value)}
                  placeholder=".ad-banner, #dynamic-date"
                  className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="scenario-useragent"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {t("project.userAgent")}
                </label>
                <input
                  id="scenario-useragent"
                  type="text"
                  value={userAgent}
                  onChange={(e) => setUserAgent(e.target.value)}
                  placeholder={t("project.userAgentPlaceholder")}
                  className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label
                    htmlFor="scenario-delay"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    {t("project.captureDelay")}
                  </label>
                  <input
                    id="scenario-delay"
                    type="number"
                    min="0"
                    max="10000"
                    step="100"
                    value={captureDelay}
                    onChange={(e) => setCaptureDelay(e.target.value)}
                    placeholder="0"
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="scenario-wait"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    <Code className="h-3.5 w-3.5" />
                    {t("project.waitForSelector")}
                  </label>
                  <input
                    id="scenario-wait"
                    type="text"
                    value={waitSelector}
                    onChange={(e) => setWaitSelector(e.target.value)}
                    placeholder={t("project.waitForSelectorPlaceholder")}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label
                    htmlFor="scenario-headers"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    <Code className="h-3.5 w-3.5" />
                    {t("project.headers")}
                  </label>
                  <textarea
                    id="scenario-headers"
                    value={headers}
                    onChange={(e) => setHeaders(e.target.value)}
                    placeholder={t("project.headersPlaceholder")}
                    className="w-full h-24 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-mono text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50 resize-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="scenario-cookies"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    <Code className="h-3.5 w-3.5" />
                    {t("project.cookies")}
                  </label>
                  <textarea
                    id="scenario-cookies"
                    value={cookies}
                    onChange={(e) => setCookies(e.target.value)}
                    placeholder={t("project.cookiesPlaceholder")}
                    className="w-full h-24 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-mono text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:focus:border-blue-500/50 resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <AnimatedButton type="submit" isLoading={isLoading} className="h-12 px-6">
                  {editingScenarioId ? (
                    <Pencil className="mr-2 h-4 w-4" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  {editingScenarioId ? t("scenario.updateBtn") : t("project.addBtn")}
                </AnimatedButton>
                <button
                  type="button"
                  onClick={resetScenarioForm}
                  className="flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/50"
                >
                  {t("project.cancel")}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {t("project.scenarios")} ({scenarios.length})
          </h2>
          {!isFormOpen && (
            <AnimatedButton
              onClick={() => setIsFormOpen(true)}
              className="px-4 py-2 text-sm"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              {t("project.addScenario")}
            </AnimatedButton>
          )}
        </div>
        {scenarios.length === 0 ? (
          <EmptyState
            icon={Globe}
            title={t("project.noScenarios")}
            description=""
          />
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {scenarios.map((scenario) => (
              <motion.div
                key={scenario.id}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-start gap-4 h-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-xl dark:border-slate-800/60 dark:bg-slate-900/40 dark:hover:border-slate-700 dark:hover:shadow-blue-900/20"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-500/10">
                  <Globe className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {scenario.url}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {scenario.viewportWidth}×{scenario.viewportHeight}
                  </p>
                  <ScenarioTags scenario={scenario} t={t} />
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => handleEditScenario(scenario)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-500 dark:hover:bg-blue-500/10"
                    title={t("scenario.edit")}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteScenario(scenario.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                    title={t("project.delete")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  {scenario.baseline && (
                    <button
                      onClick={() => handleResetBaseline(scenario.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-amber-50 hover:text-amber-500 dark:hover:bg-amber-500/10"
                      title={t("scenario.resetBaseline")}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.22 }}
      >
        <ProjectSettingsPanel project={currentProject} onSave={handleSaveSettings} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t("analytics.runHistory")}
            </h2>
          </div>
          <AnimatedButton
            onClick={handleDownloadReport}
            isLoading={isExporting}
            className="px-4 py-2 text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
          >
            <Download className="mr-1.5 h-4 w-4" />
            {t("analytics.downloadReport")}
          </AnimatedButton>
        </div>
        <Suspense fallback={<ChartFallback />}>
          <RunStatisticsChart data={statistics} />
        </Suspense>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50 to-violet-50 p-6 shadow-sm dark:border-slate-800/60 dark:from-blue-500/5 dark:to-violet-500/5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t("project.runTests")}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              {t("project.runTestsDesc")}
            </p>
          </div>
          <AnimatedButton
            onClick={handleStartTests}
            isLoading={isLoading}
            className="px-8 py-3 text-base"
          >
            <Play className="h-5 w-5" />
            {t("project.runBtn")}
          </AnimatedButton>
        </div>

        {hasActiveRun && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.3 }}
            className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700/40 dark:bg-slate-900/60 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <RunStatusBadge status={activeTestRun.status} />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                #{activeTestRun.id}
              </span>
            </div>
            <Link
              to={`/run/${activeTestRun.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-100 dark:bg-blue-600/20 dark:text-blue-400 dark:hover:bg-blue-600/30 dark:hover:text-blue-300"
            >
              {t("project.goToReport")}
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
      >
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {t("project.ciIntegration")}
        </h2>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t("project.apiKeyLabel")}
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Key className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type={showApiKey ? "text" : "password"}
                  value={currentProject.apiKey || ""}
                  readOnly
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm font-mono text-slate-900 outline-none dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button
                onClick={handleCopyApiKey}
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition-colors hover:bg-slate-100 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-700"
                title={t("project.copyToClipboard")}
              >
                <Copy className="h-4 w-4" />
              </button>
              <button
                onClick={handleRegenerateKey}
                disabled={isRegenerating}
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-700"
                title={t("project.regenerateKey")}
              >
                <RefreshCw className={`h-4 w-4 ${isRegenerating ? "animate-spin" : ""}`} />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              {t("project.apiKeyDesc")}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t("project.curlExample")}
              </label>
              <button
                onClick={handleCopyCurl}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-700"
                title={t("project.copyToClipboard")}
              >
                <Copy className="h-3.5 w-3.5" />
                {t("project.copyToClipboard")}
              </button>
            </div>
            <div className="relative">
              <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs font-mono text-slate-50 dark:bg-black/50 border border-transparent dark:border-slate-800/60">
                <code>{curlCommand}</code>
              </pre>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ScenarioTags({ scenario, t }) {
  const neutral = "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
  const tags = [];

  if (scenario.baseline) {
    tags.push({
      label: t("scenario.hasBaseline"),
      cls: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    });
  } else {
    tags.push({ label: t("scenario.noBaseline"), cls: neutral });
  }
  if (scenario.userAgent) tags.push({ label: t("scenario.tagUserAgent"), cls: neutral });
  if (scenario.headers && Object.keys(scenario.headers).length > 0) tags.push({ label: t("scenario.tagHeaders"), cls: neutral });
  if (Array.isArray(scenario.cookies) && scenario.cookies.length > 0) tags.push({ label: t("scenario.tagCookies"), cls: neutral });
  if (Array.isArray(scenario.ignoreSelectors) && scenario.ignoreSelectors.length > 0) tags.push({ label: t("scenario.tagIgnore"), cls: neutral });
  if (scenario.captureDelayMs > 0) tags.push({ label: `${t("scenario.tagDelay")} ${scenario.captureDelayMs} ms`, cls: neutral });
  if (scenario.waitForSelector) tags.push({ label: t("scenario.tagWait"), cls: neutral });

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag.label}
          className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${tag.cls}`}
        >
          {tag.label}
        </span>
      ))}
    </div>
  );
}
