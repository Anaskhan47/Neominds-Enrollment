import logoUrl from "@/logo.png";
import { motion } from "framer-motion";
import { ShieldCheck, GraduationCap } from "lucide-react";
import { Stepper } from "./Stepper";

export function BrandPanel({ current }: { current: number }) {
  return (
    <aside className="relative hidden lg:flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card/40 p-10 glass-panel">
      {/* Ambient glow — untouched */}
      <div className="pointer-events-none absolute -top-32 -left-24 size-[420px] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 size-[420px] rounded-full bg-primary/10 blur-3xl" />

      {/* ── Section A: Logo + Hero ─────────────────────────────── */}
      <div className="relative shrink-0">
        {/* Logo — controlled clip, no invisible bleed */}
        <div className="flex items-center h-32 overflow-hidden -ml-8">
          <img src={logoUrl} alt="NeoMinds Tech Hub" className="h-64 w-auto object-contain" />
        </div>

        {/* Hero — grouped tight below logo */}
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 text-[34px] font-semibold leading-[1.15] tracking-tight"
        >
          Begin your journey to <span className="text-gradient-primary">mastery</span>.
        </motion.h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          Enroll into industry-grade programs designed by senior engineers and product leaders.
          Learn the craft, ship real work.
        </p>
      </div>

      {/* ── Section B: Stepper — grows to fill remaining space ─── */}
      <div className="relative mt-8 flex min-h-0 flex-1 flex-col justify-center">
        <Stepper current={current} />
      </div>

      {/* ── Section C: Trust badges — anchored at bottom ─────── */}
      <div className="relative shrink-0 mt-8 grid grid-cols-2 gap-3">
        <Pillar icon={<ShieldCheck className="size-4" />} label="Secure enrollment" />
        <Pillar icon={<GraduationCap className="size-4" />} label="Certified curriculum" />
      </div>
    </aside>
  );
}

function Pillar({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-border/60 bg-secondary/30 px-3.5 py-2.5 text-xs text-muted-foreground">
      <span className="text-primary">{icon}</span>
      {label}
    </div>
  );
}
