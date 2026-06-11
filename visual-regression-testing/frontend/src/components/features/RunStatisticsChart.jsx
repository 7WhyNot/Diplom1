import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { motion } from "framer-motion";
import { useTranslation } from "../../store/useSettingsStore";
import { BarChart3 } from "lucide-react";

export default function RunStatisticsChart({ data }) {
  const { t } = useTranslation();

  const chartData = useMemo(() => {
    if (!data) return [];
    return data.map((item, index) => {
      const d = new Date(item.date);
      const label = `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1).toString().padStart(2, "0")} ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
      
      return {
        name: `#${item.runId} (${label})`,
        passed: item.passedCount,
        failed: item.failedCount,
        avgDiff: item.avgDiffPercentage.toFixed(2),
      };
    });
  }, [data]);

  if (!chartData || chartData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
        <BarChart3 className="h-10 w-10 mb-3 opacity-50" />
        <p className="text-sm font-medium">{t("analytics.noData")}</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full h-[350px] mt-4"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorPassed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "rgba(15, 23, 42, 0.9)", 
              borderRadius: "12px",
              border: "1px solid rgba(51, 65, 85, 0.5)",
              color: "#fff",
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
            }}
            itemStyle={{ fontSize: "12px", fontWeight: "600" }}
            labelStyle={{ fontSize: "11px", color: "#94a3b8", marginBottom: "4px" }}
          />
          <Legend 
            verticalAlign="top" 
            height={36} 
            iconType="circle"
            wrapperStyle={{ fontSize: "12px", color: "#64748b" }}
          />
          <Area
            type="monotone"
            dataKey="passed"
            name={t("analytics.passedTests")}
            stroke="#10b981"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorPassed)"
          />
          <Area
            type="monotone"
            dataKey="failed"
            name={t("analytics.failedTests")}
            stroke="#ef4444"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorFailed)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
