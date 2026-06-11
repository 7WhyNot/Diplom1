import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Scan, Camera, ScanSearch, CheckCheck, ArrowRight, FolderOpen, Plus } from "lucide-react";
import { useTranslation } from "../store/useSettingsStore";

const FEATURES = [
  {
    icon: Camera,
    titleKey: "home.featureCaptureTitle",
    descKey: "home.featureCaptureDesc",
    accent: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    icon: ScanSearch,
    titleKey: "home.featureCompareTitle",
    descKey: "home.featureCompareDesc",
    accent: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  },
  {
    icon: CheckCheck,
    titleKey: "home.featureReviewTitle",
    descKey: "home.featureReviewDesc",
    accent: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
];

const STEP_KEYS = ["home.step1", "home.step2", "home.step3", "home.step4"];

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="space-y-14">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50 sm:px-12">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-500/15 via-violet-500/15 to-fuchsia-500/15 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="relative mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-xl shadow-blue-500/30"
        >
          <Scan className="h-10 w-10 text-white" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative mx-auto max-w-3xl bg-gradient-to-r from-slate-900 via-blue-800 to-violet-800 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent dark:from-white dark:via-blue-200 dark:to-violet-300 sm:text-5xl"
        >
          {t("home.title")}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-500 dark:text-slate-400"
        >
          {t("home.subtitle")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/projects")}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-shadow hover:shadow-xl hover:shadow-blue-500/40"
          >
            <Plus className="h-4 w-4" />
            {t("home.ctaCreate")}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/projects")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FolderOpen className="h-4 w-4" />
            {t("home.ctaProjects")}
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </motion.div>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.titleKey}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.35 + index * 0.1 }}
              whileHover={{ y: -6 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800/60 dark:bg-slate-900/50"
            >
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${feature.accent}`}>
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t(feature.titleKey)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {t(feature.descKey)}
              </p>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.65 }}
        className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
      >
        <h2 className="mb-6 text-center text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {t("home.stepsTitle")}
        </h2>
        <div className="grid gap-6 sm:grid-cols-4">
          {STEP_KEYS.map((key, index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.75 + index * 0.12 }}
              className="flex items-start gap-3"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-bold text-white shadow-md shadow-blue-500/20">
                {index + 1}
              </span>
              <p className="pt-1 text-sm font-medium leading-snug text-slate-600 dark:text-slate-300">
                {t(key)}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
