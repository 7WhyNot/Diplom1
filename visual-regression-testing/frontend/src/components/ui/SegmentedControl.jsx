import { useId } from "react";
import { motion } from "framer-motion";

export default function SegmentedControl({ options, value, onChange }) {
  const groupId = useId();

  return (
    <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70">
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`relative flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
              isActive
                ? "text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`segmented-${groupId}`}
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 shadow-md shadow-blue-500/25"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
