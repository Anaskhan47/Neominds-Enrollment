import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Trend = {
  value: number; // percentage change
  label?: string; // e.g. "vs last month"
};

type StatCardProps = {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: Trend;
  accent?: "primary" | "success" | "warning" | "danger";
  suffix?: string;
  index?: number;
};

const accentMap = {
  primary: "text-primary bg-primary/10 border-primary/20",
  success:
    "text-[color:var(--success)] bg-[color:var(--success)]/10 border-[color:var(--success)]/20",
  warning: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  danger: "text-destructive bg-destructive/10 border-destructive/20",
};

export function StatCard({
  title,
  value,
  icon,
  trend,
  accent = "primary",
  suffix,
  index = 0,
}: StatCardProps) {
  const trendUp = trend && trend.value >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-5 shadow-elevated glass-panel"
    >
      {/* Subtle top accent line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-primary opacity-40" />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {title}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {typeof value === "number" ? value.toLocaleString("en-IN") : value}
            </span>
            {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
          </div>
          {trend && (
            <div
              className={cn(
                "mt-2 flex items-center gap-1 text-[12px] font-medium",
                trendUp ? "text-[color:var(--success)]" : "text-destructive",
              )}
            >
              <svg
                className={cn("size-3.5", !trendUp && "rotate-180")}
                viewBox="0 0 16 16"
                fill="currentColor"
              >
                <path d="M8 3l5 6H3l5-6z" />
              </svg>
              {Math.abs(trend.value)}% {trend.label ?? "vs last month"}
            </div>
          )}
        </div>

        <div
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl border",
            accentMap[accent],
          )}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
