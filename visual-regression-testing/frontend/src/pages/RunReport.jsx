import { useEffect, useRef, useState, memo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  CheckCircle2,
  XCircle,
  XOctagon,
  AlertTriangle,
  Globe,
  Monitor,
  Loader2,
  Calendar,
  BarChart3,
  Eye,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import useAppStore from "../store/useAppStore";
import { useTranslation } from "../store/useSettingsStore";
import RunStatusBadge from "../components/ui/RunStatusBadge";
import DiffViewer from "../components/features/DiffViewer";
import { showToast } from "../components/ui/Toast";

export default function RunReport() {
  const { id } = useParams();
  const { activeTestRun, error, watchTestRun, submitReview, bulkReview } = useAppStore();
  const [selectedResult, setSelectedResult] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const { t, language } = useTranslation();
  const prevStatusRef = useRef(null);

  const isCurrentRun = Boolean(activeTestRun && String(activeTestRun.id) === String(id));
  const results = isCurrentRun ? activeTestRun.testResults || [] : [];
  const runStatus = isCurrentRun ? activeTestRun.status : null;
  const reviewResults = results.filter((r) => r.status === "needs_review");

  useEffect(() => {
    watchTestRun(id);
  }, [id, watchTestRun]);

  useEffect(() => {
    if (!runStatus) return;
    if (prevStatusRef.current === "running" && runStatus !== "running") {
      if (runStatus === "completed") {
        showToast(t("toast.runCompleted"), "success");
      } else if (runStatus === "failed") {
        showToast(t("toast.runFailed"), "error");
      }
    }
    prevStatusRef.current = runStatus;
  }, [runStatus, t]);

  const findNextReview = (resultId) => {
    const currentIndex = results.findIndex((r) => String(r.id) === String(resultId));
    return (
      results.slice(currentIndex + 1).find((r) => r.status === "needs_review") ||
      results.slice(0, Math.max(currentIndex, 0)).find((r) => r.status === "needs_review") ||
      null
    );
  };

  const handleApprove = async (resultId) => {
    const nextReviewResult = findNextReview(resultId);
    await submitReview(resultId, "approve");
    setSelectedResult(nextReviewResult);
    showToast(t("toast.baselineUpdated"), "success");
  };

  const handleReject = async (resultId) => {
    const nextReviewResult = findNextReview(resultId);
    await submitReview(resultId, "reject");
    setSelectedResult(nextReviewResult);
    showToast(t("toast.resultRejected"), "error");
  };

  const handleBulkApprove = async () => {
    await bulkReview(reviewResults.map((r) => r.id), "approve");
    setSelectedResult(null);
    showToast(t("toast.baselineUpdated"), "success");
  };

  const handleBulkReject = async () => {
    await bulkReview(reviewResults.map((r) => r.id), "reject");
    setSelectedResult(null);
    showToast(t("toast.resultRejected"), "error");
  };

  useEffect(() => {
    if (!selectedResult) return undefined;

    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

      const currentIndex = results.findIndex((r) => String(r.id) === String(selectedResult.id));
      if (currentIndex === -1) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedResult(results[(currentIndex + 1) % results.length]);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedResult(results[(currentIndex - 1 + results.length) % results.length]);
      } else if (e.key.toLowerCase() === "a" && selectedResult.status === "needs_review") {
        e.preventDefault();
        handleApprove(selectedResult.id);
      } else if (e.key.toLowerCase() === "r" && selectedResult.status === "needs_review") {
        e.preventDefault();
        handleReject(selectedResult.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!isCurrentRun) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (runStatus === "running") {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-500/10 shadow-lg shadow-blue-500/5"
        >
          <Loader2 className="h-10 w-10 animate-spin text-blue-400" />
        </motion.div>
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          className="text-xl font-bold text-slate-900 dark:text-white"
        >
          {t("report.running")}
        </motion.p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-500">
          {t("report.runningHint")}
        </p>
        <div className="mt-6 flex items-center gap-4">
          <RunStatusBadge status="running" />
          {results.length > 0 && (
            <span className="text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-400">
              {t("report.totalChecked")}: {results.length}
            </span>
          )}
        </div>
      </div>
    );
  }

  const passedCount = results.filter((r) => r.status === "passed").length;
  const failedCount = results.filter((r) => r.status === "failed").length;
  const reviewCount = reviewResults.length;
  const totalCount = results.length;

  const visibleResults =
    statusFilter === "all" ? results : results.filter((r) => r.status === statusFilter);

  const toggleFilter = (key) => {
    setStatusFilter((prev) => (prev === key || key === "all" ? "all" : key));
  };

  const handleDownloadReport = () => {
    const report = {
      runId: activeTestRun.id,
      projectId: activeTestRun.projectId,
      status: activeTestRun.status,
      source: activeTestRun.source,
      branch: activeTestRun.branch,
      commitHash: activeTestRun.commitHash,
      commitMessage: activeTestRun.commitMessage,
      createdAt: activeTestRun.createdAt,
      finishedAt: activeTestRun.finishedAt,
      summary: { total: totalCount, passed: passedCount, failed: failedCount, needsReview: reviewCount },
      results: results.map((r) => ({
        scenarioId: r.scenarioId,
        url: r.scenario?.url,
        viewport: r.scenario ? `${r.scenario.viewportWidth}x${r.scenario.viewportHeight}` : null,
        status: r.status,
        diffPercentage: r.diffPercentage,
        diffPixelCount: r.diffPixelCount,
        diffRegions: r.diffRegions,
        durationMs: r.durationMs,
        errorMessage: r.errorMessage,
        baselineUrl: r.baselineUrl,
        currentUrl: r.currentUrl,
        diffUrl: r.diffUrl,
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `run_${activeTestRun.id}_report.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const createdAt = activeTestRun.createdAt
    ? new Date(activeTestRun.createdAt).toLocaleString(language === "ru" ? "ru-RU" : "en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

  let runDuration = null;
  if (activeTestRun.finishedAt && activeTestRun.createdAt) {
    const totalSec = Math.max(
      0,
      Math.round((new Date(activeTestRun.finishedAt) - new Date(activeTestRun.createdAt)) / 1000)
    );
    runDuration =
      totalSec >= 60
        ? `${Math.floor(totalSec / 60)} ${t("common.min")} ${totalSec % 60} ${t("common.sec")}`
        : `${totalSec} ${t("common.sec")}`;
  }

  const STAT_CARDS = [
    {
      key: "all",
      label: t("report.totalChecked"),
      value: totalCount,
      icon: BarChart3,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      ring: "ring-blue-400/60",
    },
    {
      key: "passed",
      label: t("report.passed"),
      value: passedCount,
      icon: CheckCircle,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      ring: "ring-emerald-400/60",
    },
    {
      key: "failed",
      label: t("report.failed"),
      value: failedCount,
      icon: XCircle,
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
      ring: "ring-red-400/60",
    },
    {
      key: "needs_review",
      label: t("report.review"),
      value: reviewCount,
      icon: AlertTriangle,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      ring: "ring-amber-400/60",
    },
  ];

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link
          to={`/project/${activeTestRun.projectId}`}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-500 transition-colors hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("report.backToProject")}
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t("report.title")}
            </h1>
            <div className="mt-2 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-500">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {createdAt}
              </span>
              <span className="text-slate-700">|</span>
              <span>
                {t("common.id")}: {activeTestRun.id}
              </span>
              {runDuration && (
                <>
                  <span className="text-slate-700">|</span>
                  <span>
                    {t("report.duration")}: {runDuration}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              {t("analytics.downloadReport")}
            </button>
            <RunStatusBadge status={activeTestRun.status} />
          </div>
        </div>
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

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {STAT_CARDS.map((stat, i) => {
          const Icon = stat.icon;
          const isActive = statusFilter === stat.key && stat.key !== "all";
          return (
            <motion.button
              key={stat.key}
              type="button"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 + i * 0.06 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => toggleFilter(stat.key)}
              title={t("report.filterTooltip")}
              className={`rounded-2xl border ${stat.border} ${stat.bg} p-5 text-left shadow-lg backdrop-blur transition-shadow ${
                isActive ? `ring-2 ${stat.ring}` : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {stat.label}
                </span>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className={`mt-3 text-3xl font-extrabold ${stat.color}`}>
                {stat.value}
              </p>
            </motion.button>
          );
        })}
      </motion.div>

      {reviewCount > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-500/20 dark:bg-amber-500/10 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
            {t("report.review")}: {reviewCount}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkApprove}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t("report.approveAll")}
            </button>
            <button
              onClick={handleBulkReject}
              className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-600"
            >
              <XOctagon className="h-3.5 w-3.5" />
              {t("report.rejectAll")}
            </button>
          </div>
        </motion.div>
      )}

      {results.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700/50 py-20">
          <CheckCircle className="mb-3 h-10 w-10 text-slate-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-500">
            {t("report.noResults")}
          </p>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="space-y-3"
      >
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {t("report.results")} ({visibleResults.length}
          {statusFilter !== "all" ? ` / ${totalCount}` : ""})
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleResults.map((result, index) => (
              <ResultCard
                key={result.id}
                result={result}
                index={index}
                onSelect={setSelectedResult}
              />
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {selectedResult && selectedResult.status === "needs_review" && (
          <DiffModal
            result={selectedResult}
            results={results}
            onSelect={setSelectedResult}
            onClose={() => setSelectedResult(null)}
            onApprove={() => handleApprove(selectedResult.id)}
            onReject={() => handleReject(selectedResult.id)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const ResultCard = memo(function ResultCard({ result, index, onSelect }) {
  const { t } = useTranslation();
  const statusConfig = {
    passed: {
      icon: CheckCircle,
      border: "border-emerald-500/20",
      glow: "hover:border-emerald-500/40 hover:shadow-emerald-500/5",
      iconColor: "text-emerald-400",
      bg: "from-emerald-500/5 to-transparent",
    },
    failed: {
      icon: XCircle,
      border: "border-red-500/20",
      glow: "hover:border-red-500/40 hover:shadow-red-500/5",
      iconColor: "text-red-400",
      bg: "from-red-500/5 to-transparent",
    },
    needs_review: {
      icon: AlertTriangle,
      border: "border-amber-500/20",
      glow: "hover:border-amber-500/40 hover:shadow-amber-500/5",
      iconColor: "text-amber-400",
      bg: "from-amber-500/5 to-transparent",
    },
  };

  const config = statusConfig[result.status] || statusConfig.needs_review;
  const Icon = config.icon;

  const scenarioUrl = result.scenario?.url || "—";
  const viewportW = result.scenario?.viewportWidth || "—";
  const viewportH = result.scenario?.viewportHeight || "—";

  const isClickable = result.status === "needs_review";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      onClick={isClickable ? () => onSelect(result) : undefined}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-gradient-to-br ${config.bg} ${config.border} ${config.glow} shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${
        isClickable ? "cursor-pointer" : ""
      }`}
    >
      <div className="flex items-start justify-between p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800/60">
            <Icon className={`h-5 w-5 ${config.iconColor}`} />
          </div>
          <div className="min-w-0">
            <RunStatusBadge status={result.status} />
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-500">
              <Globe className="h-3 w-3 shrink-0" />
              <span className="truncate">{scenarioUrl}</span>
            </div>
          </div>
        </div>
      </div>

      {result.status === "failed" && result.errorMessage && (
        <div className="border-t border-red-500/10 bg-red-500/5 px-5 py-2.5">
          <p className="text-xs text-red-500 dark:text-red-400">
            <span className="font-semibold">{t("report.scenarioError")}:</span>{" "}
            <span className="break-words">{result.errorMessage}</span>
          </p>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-200/60 px-5 py-3 dark:border-slate-800/30">
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-500">
          <Monitor className="h-3 w-3" />
          <span>
            {viewportW}×{viewportH}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {Array.isArray(result.diffRegions) && result.diffRegions.length > 0 && (
            <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-500">
              {t("report.diffRegions")}: {result.diffRegions.length}
            </span>
          )}
          {result.diffPercentage !== null &&
            result.diffPercentage !== undefined &&
            result.diffPercentage > 0 && (
              <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-xs font-bold tabular-nums text-red-400">
                {result.diffPercentage.toFixed(2)}%
              </span>
            )}
        </div>
      </div>

      {isClickable && (
        <div className="flex items-center justify-center gap-1.5 border-t border-amber-500/10 bg-amber-500/5 py-2.5 text-xs font-semibold text-amber-400 transition-colors group-hover:bg-amber-500/10">
          <Eye className="h-3.5 w-3.5" />
          {t("report.openReview")}
        </div>
      )}
    </motion.div>
  );
});

function DiffModal({ result, results, onSelect, onClose, onApprove, onReject }) {
  const { t } = useTranslation();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const currentIndex = results.findIndex((r) => String(r.id) === String(result.id));

  const handlePrev = () => {
    onSelect(results[(currentIndex - 1 + results.length) % results.length]);
  };

  const handleNext = () => {
    onSelect(results[(currentIndex + 1) % results.length]);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/80 p-6 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className="relative mt-8 w-full max-w-6xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800/60 dark:bg-slate-900"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
              {t("report.reviewResult")}
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <button onClick={handlePrev} className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700" title={t("diff.prevDiff")}>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span>{currentIndex + 1} / {results.length}</span>
                <button onClick={handleNext} className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700" title={t("diff.nextDiff")}>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-500">
              {result.scenario?.url || ""}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              {result.diffPercentage !== null && result.diffPercentage !== undefined && (
                <span className="font-semibold text-red-500 dark:text-red-400 tabular-nums">
                  {result.diffPercentage.toFixed(2)}%
                </span>
              )}
              {Number.isInteger(result.diffPixelCount) && (
                <span className="tabular-nums">
                  {t("report.diffPixels")}: {result.diffPixelCount.toLocaleString()}
                </span>
              )}
              {Array.isArray(result.diffRegions) && result.diffRegions.length > 0 && (
                <span className="tabular-nums">
                  {t("report.diffRegions")}: {result.diffRegions.length}
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <DiffViewer
          baselineSrc={result.baselineUrl}
          currentSrc={result.currentUrl}
          diffSrc={result.diffUrl}
          regions={result.diffRegions || []}
          onApprove={onApprove}
          onReject={onReject}
        />
      </motion.div>
    </motion.div>
  );
}
