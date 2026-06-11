import { motion } from "framer-motion";
import { CheckCircle, CheckCircle2, XCircle, AlertTriangle, Loader } from "lucide-react";
import { useTranslation } from "../../store/useSettingsStore";

const statusConfig = {
  passed: {
    icon: CheckCircle,
    bg: "bg-emerald-500/15",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
  },
  completed: {
    icon: CheckCircle2,
    bg: "bg-emerald-500/15",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
  },
  failed: {
    icon: XCircle,
    bg: "bg-red-500/15",
    text: "text-red-400",
    border: "border-red-500/30",
  },
  needs_review: {
    icon: AlertTriangle,
    bg: "bg-amber-500/15",
    text: "text-amber-400",
    border: "border-amber-500/30",
  },
  running: {
    icon: Loader,
    bg: "bg-blue-500/15",
    text: "text-blue-400",
    border: "border-blue-500/30",
  },
};

export default function RunStatusBadge({ status }) {
  const { t } = useTranslation();
  const statusKey = statusConfig[status] ? status : "needs_review";
  const config = statusConfig[statusKey];
  const Icon = config.icon;

  const badge = (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full border px-3 py-1
        text-xs font-semibold tracking-wide
        ${config.bg} ${config.text} ${config.border}
      `}
    >
      <Icon className="h-3.5 w-3.5" />
      {t(`status.${statusKey}`)}
    </span>
  );

  if (status === "running") {
    return (
      <motion.span
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        className="inline-flex"
      >
        {badge}
      </motion.span>
    );
  }

  return badge;
}
