import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AdminTopBar } from "@/components/admin/AdminSidebar";
import { getEnrollments, type EnrollmentRow, type PaymentStatus } from "@/lib/sheets";
import { cn } from "@/lib/utils";
import { Search, ChevronsUpDown, ChevronUp, ChevronDown } from "lucide-react";

export const Route = createFileRoute("/admin/payments")({
  head: () => ({ meta: [{ title: "Payments — NeoMinds Admin" }] }),
  component: Payments,
});

const STATUS_STYLES: Record<PaymentStatus, string> = {
  Paid: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/30",
  Partial: "bg-primary/15 text-primary border-primary/30",
  Pending: "bg-muted/40 text-muted-foreground border-border",
};

function Payments() {
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "All">("All");
  const [sortKey, setSortKey] = useState<"remaining" | "amountPaid" | "courseFee" | "date">(
    "remaining",
  );
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    getEnrollments().then((data) => {
      setEnrollments(data);
      setLoading(false);
    });
  }, []);

  const filtered = enrollments.filter((r) => {
    const ql = q.toLowerCase();
    const matchQ =
      !q ||
      r.fullName.toLowerCase().includes(ql) ||
      r.enrollmentId.includes(ql) ||
      r.course.toLowerCase().includes(ql);
    const matchStatus = statusFilter === "All" || r.paymentStatus === statusFilter;
    return matchQ && matchStatus;
  });

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey],
      bv = b[sortKey];
    const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalCollected = filtered.reduce((s, r) => s + r.amountPaid, 0);
  const totalPending = filtered.reduce((s, r) => s + r.remaining, 0);
  const totalFees = filtered.reduce((s, r) => s + r.courseFee, 0);

  function toggleSort(key: typeof sortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function SortIcon({ col }: { col: typeof sortKey }) {
    if (sortKey !== col) return <ChevronsUpDown className="size-3.5 text-muted-foreground/50" />;
    return sortDir === "asc" ? (
      <ChevronUp className="size-3.5 text-primary" />
    ) : (
      <ChevronDown className="size-3.5 text-primary" />
    );
  }

  return (
    <div className="space-y-6">
      <AdminTopBar title="Payments" />

      {/* Summary bar */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Fees", value: totalFees, color: "text-foreground" },
          { label: "Collected", value: totalCollected, color: "text-[color:var(--success)]" },
          { label: "Pending", value: totalPending, color: "text-destructive" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-2xl border border-border/60 bg-card/40 p-5 glass-panel"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {item.label}
            </div>
            <div className={cn("mt-1.5 text-2xl font-bold", item.color)}>
              ₹{item.value.toLocaleString("en-IN")}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search student, course…"
            className="h-10 w-full rounded-xl border border-border/70 bg-input/60 pl-10 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-primary/70 transition-all"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as PaymentStatus | "All")}
          className="h-10 rounded-xl border border-border/70 bg-input/60 px-3 text-sm text-foreground outline-none focus:border-primary/70 transition-all"
        >
          <option value="All">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border/60">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-secondary/20">
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Student
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Course
                </th>
                {(["courseFee", "amountPaid", "remaining"] as const).map((col) => (
                  <th
                    key={col}
                    className="cursor-pointer px-4 py-3 text-left"
                    onClick={() => toggleSort(col as typeof sortKey)}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {col === "courseFee" ? "Fee" : col === "amountPaid" ? "Paid" : "Remaining"}
                      <SortIcon col={col as typeof sortKey} />
                    </div>
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Mode
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Tx ID
                </th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-border/40">
                      {Array.from({ length: 8 }).map((_, j) => (
                        <td key={j} className="px-4 py-3.5">
                          <div className="h-3.5 animate-pulse rounded bg-secondary/60 w-3/4" />
                        </td>
                      ))}
                    </tr>
                  ))
                : sorted.map((row) => (
                    <tr
                      key={row.enrollmentId}
                      className="border-b border-border/40 transition-colors hover:bg-secondary/20"
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-foreground">{row.fullName}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {row.enrollmentId}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 max-w-[160px]">
                        <div className="truncate text-sm text-foreground">{row.course}</div>
                      </td>
                      <td className="px-4 py-3.5 text-foreground">
                        ₹{row.courseFee.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[color:var(--success)]">
                        ₹{row.amountPaid.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "font-medium",
                            row.remaining > 0 ? "text-destructive" : "text-muted-foreground",
                          )}
                        >
                          ₹{row.remaining.toLocaleString("en-IN")}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-muted-foreground">
                        {row.paymentMode || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            STATUS_STYLES[row.paymentStatus],
                          )}
                        >
                          {row.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {row.transactionId || "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
