import { motion } from "framer-motion";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 py-24 px-6 text-center shadow-sm backdrop-blur-sm dark:border-slate-700/50 bg-white/50 dark:bg-slate-900/30"
    >
      {Icon && (
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100/50 dark:bg-slate-800/50">
          <Icon className="h-10 w-10 text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
        </div>
      )}
      <h3 className="mb-2 text-xl font-bold text-slate-800 dark:text-white">
        {title}
      </h3>
      <p className="mb-8 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {description}
      </p>
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </motion.div>
  );
}
