import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, MessageCircleQuestion, ChevronDown } from "lucide-react";
import { useTranslation } from "../store/useSettingsStore";

const GUIDE_STEPS = [1, 2, 3, 4, 5];
const FAQ_ITEMS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function Help() {
  const { t } = useTranslation();
  const [openItem, setOpenItem] = useState(null);

  return (
    <div className="space-y-10">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t("help.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("help.subtitle")}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
      >
        <h2 className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          <BookOpen className="h-4 w-4" />
          {t("help.guideTitle")}
        </h2>
        <div className="space-y-5">
          {GUIDE_STEPS.map((step, index) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.15 + index * 0.08 }}
              className="flex items-start gap-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-bold text-white shadow-md shadow-blue-500/20">
                {step}
              </span>
              <div className="min-w-0 pt-0.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t(`help.guide${step}Title`)}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(`help.guide${step}Text`)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="space-y-4"
      >
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          <MessageCircleQuestion className="h-4 w-4" />
          {t("help.faqTitle")}
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openItem === item;
            return (
              <motion.div
                key={item}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.25 + index * 0.05 }}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50"
              >
                <button
                  type="button"
                  onClick={() => setOpenItem(isOpen ? null : item)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {t(`help.q${item}`)}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="shrink-0 text-slate-400"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-500 dark:border-slate-800/50 dark:text-slate-400">
                        {t(`help.a${item}`)}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
