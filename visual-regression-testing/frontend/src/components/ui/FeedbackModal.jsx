import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bug, Lightbulb, HelpCircle, Send } from "lucide-react";
import { showToast } from "../ui/Toast";
import { useTranslation } from "../../store/useSettingsStore";

const FEEDBACK_TYPES = [
  { key: "bug", icon: Bug, colorClass: "border-red-500/30 bg-red-500/10 text-red-400" },
  { key: "idea", icon: Lightbulb, colorClass: "border-amber-500/30 bg-amber-500/10 text-amber-400" },
  { key: "question", icon: HelpCircle, colorClass: "border-blue-500/30 bg-blue-500/10 text-blue-400" },
];

export default function FeedbackModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const [feedbackType, setFeedbackType] = useState("bug");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    showToast(t("feedback.success"), "success");
    setMessage("");
    setFeedbackType("bug");
    onClose();
  };

  const typeLabels = {
    bug: t("feedback.typeBug"),
    idea: t("feedback.typeIdea"),
    question: t("feedback.typeQuestion"),
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 dark:bg-gray-900/80 p-6 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {t("feedback.title")}
              </h2>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {t("feedback.type")}
                </label>
                <div className="flex gap-2">
                  {FEEDBACK_TYPES.map((ft) => {
                    const Icon = ft.icon;
                    const isActive = feedbackType === ft.key;
                    return (
                      <button
                        key={ft.key}
                        type="button"
                        onClick={() => setFeedbackType(ft.key)}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                          isActive
                            ? ft.colorClass
                            : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {typeLabels[ft.key]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {t("feedback.message")}
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("feedback.messagePlaceholder")}
                  rows={4}
                  className="w-full resize-none rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  {t("feedback.cancel")}
                </button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-700"
                >
                  <Send className="h-4 w-4" />
                  {t("feedback.submit")}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
