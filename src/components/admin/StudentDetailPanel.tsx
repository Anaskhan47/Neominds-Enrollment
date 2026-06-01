import { motion } from "framer-motion";
import type { EnrollmentRow, PaymentStatus } from "@/lib/sheets";
import { cn } from "@/lib/utils";
import {
  User,
  Phone,
  Mail,
  MapPin,
  BookOpen,
  CreditCard,
  Users,
  Calendar,
  GraduationCap,
  Hash,
  Clock,
} from "lucide-react";

const STATUS_STYLES: Record<PaymentStatus, string> = {
  Paid: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/30",
  Partial: "bg-primary/15 text-primary border-primary/30",
  Pending: "bg-muted/40 text-muted-foreground border-border",
};

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-border/40 last:border-0">
      <div className="mt-0.5 shrink-0 text-muted-foreground">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </div>
        <div className="mt-0.5 text-sm text-foreground break-words">{value || "—"}</div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/40 p-5">
      <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  );
}

export function StudentDetailPanel({ enrollment }: { enrollment: EnrollmentRow }) {
  const fee = Number(enrollment?.courseFee ?? 0);
  const paid = Number(enrollment?.amountPaid ?? 0);
  const remaining = Number(enrollment?.remaining ?? 0);
  const pct = fee > 0 ? Math.min(100, (paid / fee) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="grid gap-5 lg:grid-cols-2"
    >
      {/* Enrollment header */}
      <div className="lg:col-span-2 relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-6 glass-panel">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-primary opacity-60" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Enrollment
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-foreground">
              {enrollment?.enrollmentId}
            </div>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-3.5" /> Enrolled on {enrollment?.date}
            </div>
          </div>
          <span
            className={cn(
              "rounded-full border px-4 py-1.5 text-[13px] font-semibold",
              STATUS_STYLES[enrollment?.paymentStatus ?? "Pending"],
            )}
          >
            {enrollment?.paymentStatus}
          </span>
        </div>

        {/* Payment progress bar */}
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Paid:{" "}
              <span className="font-semibold text-[color:var(--success)]">
                ₹{paid.toLocaleString("en-IN")}
              </span>
            </span>
            <span className="text-muted-foreground">
              Total:{" "}
              <span className="font-semibold text-foreground">
                ₹{fee.toLocaleString("en-IN")}
              </span>
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/60">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-gradient-primary"
            />
          </div>
          <div className="mt-1.5 text-right text-[12px] text-muted-foreground">
            {Math.round(pct)}% paid · ₹{remaining.toLocaleString("en-IN")} remaining
          </div>
        </div>
      </div>

      {/* Student info */}
      <Section title="Student Information">
        <InfoRow icon={<User className="size-4" />} label="Full Name" value={enrollment?.fullName} />
        <InfoRow icon={<Phone className="size-4" />} label="Mobile" value={enrollment?.mobile} />
        <InfoRow icon={<Mail className="size-4" />} label="Email" value={enrollment?.email} />
        <InfoRow
          icon={<Calendar className="size-4" />}
          label="Date of Joining"
          value={enrollment?.doj}
        />
        <InfoRow icon={<User className="size-4" />} label="Gender" value={enrollment?.gender} />
        <InfoRow icon={<MapPin className="size-4" />} label="City" value={enrollment?.city} />
        <InfoRow
          icon={<GraduationCap className="size-4" />}
          label="Institution"
          value={enrollment?.institution}
        />
        <InfoRow
          icon={<Hash className="size-4" />}
          label="Qualification"
          value={`${enrollment?.qualification ?? ""} · ${enrollment?.year ?? ""}`}
        />
      </Section>

      {/* Guardian info */}
      <Section title="Guardian Information">
        <InfoRow icon={<Users className="size-4" />} label="Name" value={enrollment?.parentName} />
        <InfoRow
          icon={<Phone className="size-4" />}
          label="Mobile"
          value={enrollment?.parentMobile}
        />
        <InfoRow icon={<Mail className="size-4" />} label="Email" value={enrollment?.parentEmail} />
        <InfoRow icon={<Users className="size-4" />} label="Relation" value={enrollment?.relation} />
      </Section>

      {/* Course info */}
      <Section title="Course Information">
        <InfoRow icon={<BookOpen className="size-4" />} label="Program" value={enrollment?.course} />
        <InfoRow icon={<Calendar className="size-4" />} label="Batch" value={enrollment?.batch} />
        <InfoRow
          icon={<MapPin className="size-4" />}
          label="Learning Mode"
          value={enrollment?.mode}
        />
      </Section>

      {/* Payment & Fee Tracking */}
      <Section title="Payment Tracking">
        <InfoRow
          icon={<CreditCard className="size-4" />}
          label="Total Fee"
          value={`₹${fee.toLocaleString("en-IN")}`}
        />
        <InfoRow
          icon={<CreditCard className="size-4" />}
          label="Amount Paid"
          value={`₹${paid.toLocaleString("en-IN")}`}
        />
        <InfoRow
          icon={<CreditCard className="size-4" />}
          label="Remaining Amount"
          value={`₹${remaining.toLocaleString("en-IN")}`}
        />
        <InfoRow
          icon={<CreditCard className="size-4" />}
          label="Installment Plan"
          value={enrollment?.installmentPlan || "Full Payment"}
        />
        <InfoRow
          icon={<Clock className="size-4" />}
          label="Installment Progress"
          value={enrollment?.installmentPlan === "Full Payment" ? "1 / 1" : `${enrollment?.installmentsCompleted ?? 1} / ${enrollment?.totalInstallments ?? 1}`}
        />
        <InfoRow
          icon={<Calendar className="size-4" />}
          label="Next Due Date"
          value={enrollment?.nextDueDate || enrollment?.dueDate || "—"}
        />
        <InfoRow
          icon={<Clock className="size-4" />}
          label="Reminder Progress"
          value={enrollment?.remaining > 0 ? `${enrollment?.reminderCount ?? 0} / 30` : "0 / 30"}
        />
        <InfoRow
          icon={<Clock className="size-4" />}
          label="Days Remaining"
          value={
            enrollment?.remaining <= 0
              ? "Paid"
              : enrollment?.daysRemaining < 0
              ? `Overdue by ${Math.abs(enrollment.daysRemaining)} days`
              : enrollment?.daysRemaining === 0
              ? "Due Today"
              : `${enrollment.daysRemaining} days left`
          }
        />
        <InfoRow
          icon={<Clock className="size-4" />}
          label="Payment Status"
          value={enrollment?.paymentStatus}
        />
        <InfoRow
          icon={<CreditCard className="size-4" />}
          label="Payment Mode"
          value={enrollment?.paymentMode || "—"}
        />
        <InfoRow
          icon={<Hash className="size-4" />}
          label="Transaction ID"
          value={enrollment?.transactionId || "—"}
        />
      </Section>
    </motion.div>
  );
}
