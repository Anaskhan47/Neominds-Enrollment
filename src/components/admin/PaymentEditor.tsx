import { useState } from "react";
import { motion } from "framer-motion";
import { Save, Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EnrollmentRow, PaymentStatus } from "@/lib/sheets";

type Props = {
  enrollment: EnrollmentRow;
  onSave?: (updated: Partial<EnrollmentRow>) => Promise<void>;
};

export function PaymentEditor({ enrollment, onSave }: Props) {
  const [amountPaid, setAmountPaid] = useState(String(enrollment.amountPaid));
  const [paymentMode, setPaymentMode] = useState(enrollment.paymentMode);
  const [transactionId, setTransactionId] = useState(enrollment.transactionId);
  const [installmentPlan, setInstallmentPlan] = useState(enrollment.installmentPlan || "Full Payment");
  const [totalInstallments, setTotalInstallments] = useState(String(enrollment.totalInstallments || 1));
  const [installmentsCompleted, setInstallmentsCompleted] = useState(String(enrollment.installmentsCompleted || 1));
  const [nextDueDate, setNextDueDate] = useState(enrollment.nextDueDate || enrollment.dueDate || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fee = enrollment.courseFee;
  const paid = Math.max(0, Number(amountPaid || 0));
  const remaining = Math.max(0, fee - paid);
  const status: PaymentStatus = paid <= 0 ? "Pending" : paid >= fee ? "Paid" : "Partial";

  const STATUS_COLORS: Record<PaymentStatus, string> = {
    Paid: "text-[color:var(--success)]",
    Partial: "text-primary",
    Pending: "text-muted-foreground",
  };

  const handleSave = async () => {
    setSaving(true);
    const updated: Partial<EnrollmentRow> = {
      amountPaid: paid,
      remaining,
      paymentStatus: status,
      paymentMode,
      transactionId,
      installmentPlan,
      totalInstallments: Number(totalInstallments),
      installmentsCompleted: Number(installmentsCompleted),
      nextDueDate,
    };
    try {
      await onSave?.(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="space-y-1.5">
      <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );

  const inputCls =
    "h-11 w-full rounded-xl border border-border/70 bg-input/60 px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/70 focus:shadow-glow transition-all";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border/60 bg-card/40 p-5"
    >
      <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        Update Payment
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Course Fee (₹)">
          <div className="flex h-11 items-center rounded-xl border border-border/40 bg-secondary/20 px-4 text-sm text-muted-foreground">
            ₹{fee.toLocaleString("en-IN")}
          </div>
        </Field>

        <Field label="Amount Paid (₹)">
          <input
            type="number"
            value={amountPaid}
            onChange={(e) => setAmountPaid(e.target.value)}
            placeholder="0"
            className={inputCls}
          />
        </Field>

        <Field label="Payment Mode">
          <select
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
            className={inputCls}
          >
            <option value="">Select…</option>
            {["UPI", "Credit / Debit card", "Net banking", "Cash", "Bank transfer"].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Transaction ID">
          <input
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="UPI ref / bank ref"
            className={inputCls}
          />
        </Field>

        <Field label="Installment Plan">
          <select
            value={installmentPlan}
            onChange={(e) => {
              const val = e.target.value;
              setInstallmentPlan(val);
              if (val !== "Custom") {
                setTotalInstallments(val === "Full Payment" ? "1" : val.replace(/\D/g, ""));
              }
            }}
            className={inputCls}
          >
            {["Full Payment", "2 Installments", "3 Installments", "4 Installments", "Custom"].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Next Due Date">
          <input
            type="text"
            value={nextDueDate}
            onChange={(e) => setNextDueDate(e.target.value)}
            placeholder="e.g. 15-Jun-2026"
            className={inputCls}
          />
        </Field>

        {installmentPlan !== "Full Payment" && (
          <>
            <Field label="Total Installments">
              <input
                type="number"
                value={totalInstallments}
                min="1"
                max="24"
                onChange={(e) => setTotalInstallments(e.target.value)}
                className={inputCls}
              />
            </Field>

            <Field label="Installments Completed">
              <input
                type="number"
                value={installmentsCompleted}
                min="0"
                max={totalInstallments}
                onChange={(e) => setInstallmentsCompleted(e.target.value)}
                className={inputCls}
              />
            </Field>
          </>
        )}
      </div>

      {/* Live summary */}
      <div className="mt-5 rounded-xl border border-border/60 bg-secondary/20 p-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
              Paid
            </div>
            <div className="mt-1 text-lg font-bold text-[color:var(--success)]">
              ₹{paid.toLocaleString("en-IN")}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
              Remaining
            </div>
            <div
              className={cn(
                "mt-1 text-lg font-bold",
                remaining > 0 ? "text-destructive" : "text-muted-foreground",
              )}
            >
              ₹{remaining.toLocaleString("en-IN")}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
              Status
            </div>
            <div className={cn("mt-1 text-lg font-bold", STATUS_COLORS[status])}>{status}</div>
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary text-sm font-semibold text-primary-foreground shadow-elevated transition-all hover:shadow-glow active:scale-[0.98] disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Saving…
          </>
        ) : saved ? (
          <>
            <CheckCircle2 className="size-4" /> Saved!
          </>
        ) : (
          <>
            <Save className="size-4" /> Save Payment
          </>
        )}
      </button>
    </motion.div>
  );
}
