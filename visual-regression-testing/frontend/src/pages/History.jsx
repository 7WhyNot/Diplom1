import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  History as HistoryIcon,
  FolderOpen,
  Calendar,
  GitBranch,
  ArrowRight,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
} from "lucide-react";
import { getRunHistory } from "../api/client";
import { useTranslation } from "../store/useSettingsStore";
import RunStatusBadge from "../components/ui/RunStatusBadge";
import EmptyState from "../components/ui/EmptyState";
import SkeletonCard from "../components/ui/SkeletonCard";

export default function History() {
  const { t, language } = useTranslation();
  const [runs, setRuns] = useState(null);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getRunHistory()
      .then(setRuns)
      .catch((err) => setError(err.message));
  }, []);

  const formatDate = (value) =>
    new Date(value).toLocaleString(language === "ru" ? "ru-RU" : "en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t("history.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("history.subtitle")}
        </p>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          {error}
        </motion.div>
      )}

      {!runs && !error && (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {runs && runs.length === 0 && (
        <EmptyState
          icon={HistoryIcon}
          title={t("history.noRuns")}
          description={t("history.noRunsHint")}
        />
      )}

      {runs && runs.length > 0 && (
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
            placeholder={t("history.searchPlaceholder")}
            className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white dark:focus:border-blue-500"
          />
        </motion.div>
      )}

      {runs && runs.length > 0 && (
        <div className="space-y-3">
          {(searchQuery.trim()
            ? runs.filter((run) =>
                (run.project?.name || "").toLowerCase().includes(searchQuery.trim().toLowerCase())
              )
            : runs
          ).map((run, index) => (
            <motion.div
              key={run.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
            >
              <Link
                to={`/run/${run.id}`}
                className="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 dark:border-slate-800/60 dark:bg-slate-900/50 dark:hover:border-blue-500/30 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                    <FolderOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {run.project?.name || "—"}
                      </span>
                      <span className="shrink-0 text-xs font-medium text-slate-400 dark:text-slate-500">
                        {t("common.id")}: {run.id}
                      </span>
                      {run.source === "ci" && (
                        <span className="shrink-0 rounded-md bg-violet-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
                          {t("history.sourceCi")}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" />
                        {formatDate(run.createdAt)}
                      </span>
                      {run.branch && (
                        <span className="flex items-center gap-1.5">
                          <GitBranch className="h-3 w-3" />
                          {run.branch}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
                    <span className="flex items-center gap-1 text-emerald-500">
                      <CheckCircle className="h-3.5 w-3.5" />
                      {run.passedCount}
                    </span>
                    <span className="flex items-center gap-1 text-red-500">
                      <XCircle className="h-3.5 w-3.5" />
                      {run.failedCount}
                    </span>
                    <span className="flex items-center gap-1 text-amber-500">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {run.needsReviewCount}
                    </span>
                  </div>
                  <RunStatusBadge status={run.status} />
                  <span className="flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors group-hover:text-blue-500 dark:text-slate-500 dark:group-hover:text-blue-400">
                    {t("history.openReport")}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
