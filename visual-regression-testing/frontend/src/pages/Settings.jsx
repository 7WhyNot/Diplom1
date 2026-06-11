import { motion } from "framer-motion";
import { Sun as SunIcon, Moon as MoonIcon, Globe as GlobeIcon, Monitor as MonitorIcon } from "lucide-react";
import useSettingsStore, { useTranslation } from "../store/useSettingsStore";

export default function SettingsPage() {
  const { t } = useTranslation();
  const theme = useSettingsStore((s) => s.theme);
  const language = useSettingsStore((s) => s.language);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t("settings.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
      >
        <h2 className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          <MonitorIcon className="h-4 w-4" />
          {t("settings.appearance")}
        </h2>

        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              if (theme !== "light") toggleTheme();
            }}
            className={`flex flex-1 items-center justify-center gap-3 rounded-xl border px-5 py-4 text-sm font-semibold transition-all ${
              theme === "light"
                ? "border-amber-500/30 bg-amber-50/50 text-amber-600 shadow-sm"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700/50 dark:bg-slate-800/40 dark:text-slate-400 dark:hover:border-slate-600/50 dark:hover:text-slate-300"
            }`}
          >
            <SunIcon className="h-5 w-5" />
            {t("settings.lightTheme")}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              if (theme !== "dark") toggleTheme();
            }}
            className={`flex flex-1 items-center justify-center gap-3 rounded-xl border px-5 py-4 text-sm font-semibold transition-all ${
              theme === "dark"
                ? "border-violet-500/30 bg-violet-500/10 text-violet-400 shadow-sm"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700/50 dark:bg-slate-800/40 dark:text-slate-400 dark:hover:border-slate-600/50 dark:hover:text-slate-300"
            }`}
          >
            <MoonIcon className="h-5 w-5" />
            {t("settings.darkTheme")}
          </motion.button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
      >
        <h2 className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          <GlobeIcon className="h-4 w-4" />
          {t("settings.localization")}
        </h2>

        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setLanguage("ru")}
            className={`flex flex-1 items-center justify-center gap-3 rounded-xl border px-5 py-4 text-sm font-semibold transition-all ${
              language === "ru"
                ? "border-blue-500/30 bg-blue-50/80 text-blue-600 shadow-sm dark:bg-blue-500/10 dark:text-blue-400"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700/50 dark:bg-slate-800/40 dark:text-slate-400 dark:hover:border-slate-600/50 dark:hover:text-slate-300"
            }`}
          >
            {t("settings.russian")}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setLanguage("en")}
            className={`flex flex-1 items-center justify-center gap-3 rounded-xl border px-5 py-4 text-sm font-semibold transition-all ${
              language === "en"
                ? "border-blue-500/30 bg-blue-50/80 text-blue-600 shadow-sm dark:bg-blue-500/10 dark:text-blue-400"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700/50 dark:bg-slate-800/40 dark:text-slate-400 dark:hover:border-slate-600/50 dark:hover:text-slate-300"
            }`}
          >
            {t("settings.english")}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
