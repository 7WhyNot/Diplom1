import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, ChevronDown } from "lucide-react";
import { useTranslation } from "../../store/useSettingsStore";

const PRESETS = [
  { label: "Desktop 1080p", width: 1920, height: 1080 },
  { label: "MacBook Pro", width: 1440, height: 900 },
  { label: "iPhone 13", width: 390, height: 844 },
  { label: "iPad Pro", width: 1024, height: 1366 },
  { label: "Galaxy S21", width: 360, height: 800 },
  { label: "Surface Pro", width: 1368, height: 912 },
];

export default function DevicePresets({ onSelect }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (preset) => {
    setSelected(preset);
    setOpen(false);
    onSelect(preset.width, preset.height);
  };

  const handleCustom = () => {
    setSelected(null);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Monitor className="h-3.5 w-3.5" />
        {t("project.devicePreset")}
      </label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 transition-all hover:border-slate-300 focus:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/50 dark:bg-slate-800/60 dark:text-white dark:hover:border-slate-600/70"
      >
        <span className={selected ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-500"}>
          {selected
            ? `${selected.label} (${selected.width}×${selected.height})`
            : t("project.customSize")}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-800/95"
          >
            <button
              type="button"
              onClick={handleCustom}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-700/50 ${
                !selected
                  ? "font-semibold text-blue-500 dark:text-blue-400"
                  : "text-slate-700 dark:text-slate-300"
              }`}
            >
              {t("project.customSize")}
            </button>
            <div className="mx-3 border-t border-slate-200 dark:border-slate-700/40" />
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleSelect(preset)}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-700/50 ${
                  selected && selected.label === preset.label
                    ? "font-semibold text-blue-500 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-300"
                }`}
              >
                <span>{preset.label}</span>
                <span className="text-xs tabular-nums text-slate-600 dark:text-slate-500">
                  {preset.width}×{preset.height}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
