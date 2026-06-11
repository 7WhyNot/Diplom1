import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, Save, Check, ChevronDown } from "lucide-react";
import { useTranslation } from "../../store/useSettingsStore";
import ToggleSwitch from "../ui/ToggleSwitch";
import SegmentedControl from "../ui/SegmentedControl";
import GradientSlider from "../ui/GradientSlider";

const DEFAULTS = { threshold: 0.1, shiftTolerance: 0, ignoreAntialiasing: true };

export default function ProjectSettingsPanel({ project, onSave }) {
  const { t } = useTranslation();
  const [threshold, setThreshold] = useState(project.threshold ?? DEFAULTS.threshold);
  const [shiftTolerance, setShiftTolerance] = useState(project.shiftTolerance ?? DEFAULTS.shiftTolerance);
  const [ignoreAntialiasing, setIgnoreAntialiasing] = useState(
    project.ignoreAntialiasing ?? DEFAULTS.ignoreAntialiasing
  );
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setThreshold(project.threshold ?? DEFAULTS.threshold);
    setShiftTolerance(project.shiftTolerance ?? DEFAULTS.shiftTolerance);
    setIgnoreAntialiasing(project.ignoreAntialiasing ?? DEFAULTS.ignoreAntialiasing);
  }, [project.id, project.threshold, project.shiftTolerance, project.ignoreAntialiasing]);

  const isDirty =
    threshold !== (project.threshold ?? DEFAULTS.threshold) ||
    shiftTolerance !== (project.shiftTolerance ?? DEFAULTS.shiftTolerance) ||
    ignoreAntialiasing !== (project.ignoreAntialiasing ?? DEFAULTS.ignoreAntialiasing);

  const handleSave = async () => {
    setIsSaving(true);
    const ok = await onSave({ threshold, shiftTolerance, ignoreAntialiasing });
    setIsSaving(false);
    if (ok) {
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    }
  };

  const shiftOptions = [
    { value: 0, label: t("settings.shiftToleranceOff") },
    { value: 1, label: "1 px" },
    { value: 2, label: "2 px" },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex w-full items-center gap-3 px-6 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
          isOpen ? "border-b border-slate-100 dark:border-slate-800/50" : ""
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
          <SlidersHorizontal className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {t("project.compareSettings")}
          </h2>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {t("project.compareSettingsDesc")}
          </p>
        </div>
        {!isOpen && (
          <span className="hidden shrink-0 items-center gap-2 text-xs font-medium tabular-nums text-slate-400 dark:text-slate-500 sm:flex">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
              {(project.threshold ?? DEFAULTS.threshold).toFixed(1)}%
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
              {project.shiftTolerance ?? DEFAULTS.shiftTolerance} px
            </span>
          </span>
        )}
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="shrink-0 text-slate-400"
        >
          <ChevronDown className="h-5 w-5" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-7 p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("settings.threshold")}
                  </span>
                  <motion.span
                    key={threshold}
                    initial={{ scale: 0.85, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold tabular-nums text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                  >
                    {threshold.toFixed(1)}%
                  </motion.span>
                </div>
                <GradientSlider value={threshold} min={0} max={5} step={0.1} onChange={setThreshold} />
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  {t("settings.thresholdHint")}
                </p>
              </div>

              <div className="space-y-3">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("settings.shiftTolerance")}
                </span>
                <SegmentedControl options={shiftOptions} value={shiftTolerance} onChange={setShiftTolerance} />
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  {t("settings.shiftToleranceHint")}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-700/60 dark:bg-slate-800/40">
                <div>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("settings.ignoreAntialiasing")}
                  </span>
                  <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                    {t("settings.antialiasingHint")}
                  </p>
                </div>
                <ToggleSwitch checked={ignoreAntialiasing} onChange={setIgnoreAntialiasing} />
              </div>

              <div className="flex items-center justify-end gap-3">
                <AnimatePresence>
                  {isDirty && !justSaved && (
                    <motion.span
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-xs font-medium text-amber-500"
                    >
                      {t("project.unsavedChanges")}
                    </motion.span>
                  )}
                </AnimatePresence>
                <motion.button
                  type="button"
                  whileHover={isDirty && !isSaving ? { scale: 1.03 } : {}}
                  whileTap={isDirty && !isSaving ? { scale: 0.96 } : {}}
                  onClick={handleSave}
                  disabled={!isDirty || isSaving}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                    justSaved
                      ? "bg-emerald-500 text-white"
                      : "bg-blue-600 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-600"
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {justSaved ? (
                      <motion.span
                        key="saved"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check className="h-4 w-4" />
                        {t("common.saved")}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="save"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Save className="h-4 w-4" />
                        {t("project.saveSettings")}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
