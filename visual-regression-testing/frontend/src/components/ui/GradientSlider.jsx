import { motion } from "framer-motion";

export default function GradientSlider({ value, min = 0, max = 5, step = 0.1, onChange }) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className="relative h-5 w-full select-none">
      <div className="absolute top-1/2 h-2 w-full -translate-y-1/2 rounded-full bg-slate-200 dark:bg-slate-700" />
      <motion.div
        className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
        animate={{ width: `${pct}%` }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
      />
      <motion.div
        className="pointer-events-none absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-500 bg-white shadow-md dark:bg-slate-900"
        animate={{ left: `${pct}%` }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
