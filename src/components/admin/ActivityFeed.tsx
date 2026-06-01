import { motion } from "framer-motion";
import { Users, CreditCard, BookOpen, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EnrollmentRow } from "@/lib/sheets";

type FeedItem = {
  id: string;
  type: "enrollment" | "payment" | "update";
  title: string;
  sub: string;
  time: string;
  badge?: string;
};

function buildFeed(enrollments: EnrollmentRow[]): FeedItem[] {
  const sorted = [...enrollments].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return sorted.slice(0, 20).map((e) => {
    let type: FeedItem["type"] = "enrollment";
    let title = `${e.fullName} enrolled`;
    let sub = e.course;
    const badge = e.paymentStatus;

    if (e.paymentStatus === "Paid") {
      type = "payment";
      title = `${e.fullName} completed payment`;
      sub = `₹${e.amountPaid.toLocaleString("en-IN")} for ${e.course}`;
    } else if (e.paymentStatus === "Partial") {
      type = "update";
      title = `${e.fullName} made partial payment`;
      sub = `₹${e.amountPaid.toLocaleString("en-IN")} paid · ₹${e.remaining.toLocaleString("en-IN")} pending`;
    }

    return {
      id: e.enrollmentId,
      type,
      title,
      sub,
      time: e.date,
      badge,
    };
  });
}

const TYPE_ICON = {
  enrollment: <Users className="size-4 text-primary" />,
  payment: <CreditCard className="size-4 text-[color:var(--success)]" />,
  update: <BookOpen className="size-4 text-amber-400" />,
};

const TYPE_BG = {
  enrollment: "bg-primary/10 border-primary/20",
  payment: "bg-[color:var(--success)]/10 border-[color:var(--success)]/20",
  update: "bg-amber-400/10 border-amber-400/20",
};

const STATUS_COLORS: Record<string, string> = {
  Paid: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/30",
  Partial: "bg-primary/15 text-primary border-primary/30",
  Pending: "bg-muted/40 text-muted-foreground border-border",
};

export function ActivityFeed({ enrollments }: { enrollments: EnrollmentRow[] }) {
  const feed = buildFeed(enrollments);

  return (
    <div className="relative">
      {/* Vertical timeline line */}
      <div className="absolute left-4 top-4 bottom-4 w-px bg-border/50" />

      <div className="space-y-0.5">
        {feed.map((item, i) => (
          <motion.div
            key={item.id + i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3 }}
            className="flex items-start gap-4 py-3 pl-0"
          >
            {/* Icon dot */}
            <div
              className={cn(
                "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border",
                TYPE_BG[item.type],
              )}
            >
              {TYPE_ICON[item.type]}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-foreground">{item.title}</div>
                  <div className="mt-0.5 truncate text-[12px] text-muted-foreground">
                    {item.sub}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.badge && (
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        STATUS_COLORS[item.badge] ?? STATUS_COLORS.Pending,
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground whitespace-nowrap">
                    <Clock className="size-3" /> {item.time}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {feed.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">No recent activity.</div>
        )}
      </div>
    </div>
  );
}
