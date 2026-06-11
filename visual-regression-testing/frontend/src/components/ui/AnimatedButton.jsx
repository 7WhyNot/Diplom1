import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

const variantStyles = {
  primary:
    "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 focus:ring-blue-500",
  secondary:
    "bg-slate-700 hover:bg-slate-600 text-slate-100 shadow-lg shadow-slate-700/25 focus:ring-slate-500",
  danger:
    "bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/25 focus:ring-red-500",
  success:
    "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25 focus:ring-emerald-500",
};

export default function AnimatedButton({
  children,
  onClick,
  variant = "primary",
  isLoading = false,
  disabled = false,
  className = "",
  ...rest
}) {
  const isDisabled = disabled || isLoading;
  const style = variantStyles[variant] || variantStyles.primary;

  return (
    <motion.button
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      whileTap={isDisabled ? {} : { scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl px-5 py-2.5
        text-sm font-semibold tracking-wide
        transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900
        disabled:opacity-50 disabled:cursor-not-allowed
        ${style}
        ${className}
      `}
      {...rest}
    >
      {isLoading && (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.75, ease: "linear" }}
          className="inline-flex"
        >
          <Loader2 className="h-4 w-4" />
        </motion.span>
      )}
      {children}
    </motion.button>
  );
}
