import { useEffect, useState, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, FolderOpen, ArrowRight, Activity, CheckCircle, Boxes, Loader2, Search } from "lucide-react";
import useAppStore from "../store/useAppStore";
import { useTranslation } from "../store/useSettingsStore";
import { getOverviewStatisticsApi } from "../api/client";
import AnimatedButton from "../components/ui/AnimatedButton";
import SkeletonCard from "../components/ui/SkeletonCard";
import EmptyState from "../components/ui/EmptyState";

const RunStatisticsChart = lazy(() => import("../components/features/RunStatisticsChart"));

function ChartFallback() {
  return (
    <div className="flex h-[350px] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-slate-300 dark:text-slate-600" />
    </div>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const projects = useAppStore((s) => s.projects);
  const isLoading = useAppStore((s) => s.isLoading);
  const error = useAppStore((s) => s.error);
  const fetchProjects = useAppStore((s) => s.fetchProjects);
  const createNewProject = useAppStore((s) => s.createNewProject);
  const [newName, setNewName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [overviewStats, setOverviewStats] = useState(null);
  const hasFetchedProjects = useAppStore((s) => s.hasFetchedProjects);

  useEffect(() => {
    if (!hasFetchedProjects && !isLoading) {
      fetchProjects();
    }
  }, [hasFetchedProjects, isLoading, fetchProjects]);

  useEffect(() => {
    getOverviewStatisticsApi().then(setOverviewStats).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim() || isLoading) return;
    await createNewProject(newName.trim());
    setNewName("");
  };

  const visibleProjects = searchQuery.trim()
    ? projects.filter((p) => p.name.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    : projects;

  const totalProjects = projects.length;
  let totalRuns = 0;
  let totalFinishedRuns = 0;
  let passedRuns = 0;

  projects.forEach((p) => {
    if (p.testRuns) {
      totalRuns += p.testRuns.length;
      p.testRuns.forEach((r) => {
        if (r.status === "completed" || r.status === "failed") totalFinishedRuns++;
        if (r.status === "completed") passedRuns++;
      });
    }
  });

  const successRate = totalFinishedRuns > 0 ? Math.round((passedRuns / totalFinishedRuns) * 100) : 0;

  return (
    <div className="space-y-10">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {t("dashboard.title")}
        </h1>
        <p className="text-base text-slate-500 dark:text-slate-400">
          {t("dashboard.subtitle")}
        </p>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
            <Boxes className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t("dashboard.totalProjects")}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalProjects}</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-500/10">
            <Activity className="h-6 w-6 text-violet-600 dark:text-violet-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t("dashboard.totalRuns")}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalRuns}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
            <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t("dashboard.successRate")}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{successRate}%</p>
          </div>
        </motion.div>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        onSubmit={handleCreate}
        className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50 sm:flex-row sm:items-end"
      >
        <div className="flex-1 space-y-1.5">
          <label
            htmlFor="project-name"
            className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400"
          >
            {t("dashboard.newProject")}
          </label>
          <input
            id="project-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            disabled={isLoading}
            placeholder={t("dashboard.projectPlaceholder")}
            className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder-slate-500 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-800 disabled:opacity-50"
          />
        </div>
        <AnimatedButton type="submit" isLoading={isLoading} className="shrink-0 h-12 px-6">
          <Plus className="h-4 w-4" />
          {t("dashboard.createProject")}
        </AnimatedButton>
      </motion.form>

      {Array.isArray(overviewStats) && overviewStats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t("dashboard.statistics")}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {t("dashboard.statDesc")}
          </p>
          <Suspense fallback={<ChartFallback />}>
            <RunStatisticsChart data={overviewStats} />
          </Suspense>
        </motion.div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          {error}
        </motion.div>
      )}

      {isLoading && projects.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {!isLoading && projects.length === 0 && (
        <EmptyState
          icon={FolderOpen}
          title={t("dashboard.noProjects")}
          description={t("dashboard.noProjectsHint")}
        />
      )}

      {projects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative max-w-md"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("dashboard.searchPlaceholder")}
            className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white dark:focus:border-blue-500"
          />
        </motion.div>
      )}

      {projects.length > 0 && visibleProjects.length === 0 && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("dashboard.noSearchResults")}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleProjects.map((project) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.95 }}
              className="h-full"
            >
              <Link
                to={`/project/${project.id}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-blue-500/30 dark:hover:shadow-blue-900/20"
              >
                <div className="space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                    <FolderOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {project.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t("common.id")}: {project.id}
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400">
                  {t("dashboard.openProject")}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </motion.div>
          ))}
      </div>
    </div>
  );
}
