import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { CheckCircle, XCircle, Info, X } from "lucide-react";

let toastId = 0;
let externalAddToast = null;

const ICON_MAP = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
};

const COLOR_MAP = {
  success: {
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    icon: "text-emerald-400",
    bar: "bg-emerald-500",
  },
  error: {
    border: "border-red-500/30",
    bg: "bg-red-500/10",
    icon: "text-red-400",
    bar: "bg-red-500",
  },
  info: {
    border: "border-blue-500/30",
    bg: "bg-blue-500/10",
    icon: "text-blue-400",
    bar: "bg-blue-500",
  },
};

export function showToast(message, type = "success") {
  if (externalAddToast) {
    externalAddToast({ id: ++toastId, message, type });
  }
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    setToasts((prev) => [...prev, toast]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    externalAddToast = addToast;
    return () => {
      externalAddToast = null;
    };
  }, [addToast]);

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[9999] flex flex-col-reverse gap-3">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onClose }) {
  const colors = COLOR_MAP[toast.type] || COLOR_MAP.info;
  const Icon = ICON_MAP[toast.type] || Info;

  const controls = useAnimation();
  const timerRef = useRef(null);
  const remainingTimeRef = useRef(4000);
  const startTimeRef = useRef(Date.now());

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    controls.start({
      scaleX: 0,
      transition: { duration: remainingTimeRef.current / 1000, ease: "linear" }
    });
    timerRef.current = setTimeout(() => {
      onClose(toast.id);
    }, remainingTimeRef.current);
  }, [controls, onClose, toast.id]);

  const pauseTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    controls.stop();
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
  }, [controls]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [startTimer]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onMouseEnter={pauseTimer}
      onMouseLeave={startTimer}
      className={`pointer-events-auto relative flex w-80 items-start gap-3 overflow-hidden rounded-xl border ${colors.border} ${colors.bg} bg-white/90 p-4 shadow-2xl backdrop-blur-xl dark:bg-slate-900/90`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${colors.icon}`} />
      <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">
        {toast.message}
      </p>
      <button
        onClick={() => onClose(toast.id)}
        className="shrink-0 rounded-md p-0.5 text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <X className="h-4 w-4" />
      </button>
      <motion.div
        initial={{ scaleX: 1 }}
        animate={controls}
        className={`absolute bottom-0 left-0 h-0.5 w-full origin-left ${colors.bar}`}
      />
    </motion.div>
  );
}
