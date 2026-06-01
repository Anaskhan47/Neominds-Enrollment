import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const STEPS = [
  { id: 1, label: "Student", desc: "Personal details" },
  { id: 2, label: "Guardian", desc: "Parent info" },
  { id: 3, label: "Course", desc: "Enrollment" },
  { id: 4, label: "Payment", desc: "Billing" },
  { id: 5, label: "Review", desc: "Confirm" },
];

export function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex flex-col">
      {STEPS.map((s, i) => {
        const done = current > s.id;
        const active = current === s.id;
        const isLast = i === STEPS.length - 1;

        return (
          <li key={s.id} className="flex items-stretch gap-4">
            {/* Left column: icon + connector line */}
            <div className="flex flex-col items-center">
              {/* Step icon — fixed 36×36 */}
              <motion.div
                initial={false}
                animate={{ scale: active ? 1.05 : 1 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "relative z-10 grid size-9 shrink-0 place-items-center rounded-full text-[13px] font-semibold transition-colors",
                  done && "bg-gradient-primary text-primary-foreground shadow-glow",
                  active && "border border-primary/60 bg-primary/10 text-primary shadow-glow",
                  !done && !active && "border border-border bg-secondary/40 text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" strokeWidth={3} /> : s.id}
              </motion.div>

              {/* Connector — only between steps, grows to fill the row height */}
              {!isLast && (
                <div
                  className="relative mt-1 w-px flex-1 overflow-hidden bg-border/60"
                  style={{ minHeight: 32 }}
                >
                  <motion.div
                    initial={false}
                    animate={{ scaleY: done ? 1 : 0 }}
                    style={{ originY: 0 }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0 bg-gradient-primary"
                  />
                </div>
              )}
            </div>

            {/* Right column: label + description — fixed height row */}
            <div className={cn("flex flex-col justify-center", isLast ? "pb-0" : "pb-5")}>
              <div
                className={cn(
                  "text-[15px] font-medium leading-none transition-colors",
                  active
                    ? "text-foreground"
                    : done
                      ? "text-foreground/80"
                      : "text-muted-foreground",
                )}
              >
                {s.label}
              </div>
              <div className="mt-0.5 text-[13px] text-muted-foreground/70">{s.desc}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function StepperMobile({ current }: { current: number }) {
  const pct = ((current - 1) / (STEPS.length - 1)) * 100;
  const s = STEPS[current - 1];
  return (
    <div className="w-full">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Step {current} of {STEPS.length}
          </div>
          <div className="mt-0.5 text-base font-semibold text-foreground">{s.label}</div>
        </div>
        <div className="text-xs text-muted-foreground">{Math.round(pct)}%</div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/60">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="h-full bg-gradient-primary"
        />
      </div>
    </div>
  );
}
