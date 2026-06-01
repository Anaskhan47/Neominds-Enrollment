import { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { EnrollmentRow, PaymentStatus } from "@/lib/sheets";
import { motion } from "framer-motion";

type SortKey = keyof EnrollmentRow;
type SortDir = "asc" | "desc";

const STATUS_STYLES: Record<PaymentStatus, string> = {
  Paid: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/30",
  Partial: "bg-primary/15 text-primary border-primary/30",
  Pending: "bg-muted/40 text-muted-foreground border-border",
};

function PayBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        STATUS_STYLES[status],
      )}
    >
      {status}
    </span>
  );
}

type Props = {
  data: EnrollmentRow[];
  loading?: boolean;
};

const PAGE_SIZE = 10;

export function EnrollmentTable({ data, loading }: Props) {
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "All">("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const topScrollRef = useRef<HTMLDivElement>(null);
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const [scrollWidth, setScrollWidth] = useState(0);
  const [hasScroll, setHasScroll] = useState(false);

  useEffect(() => {
    const updateWidth = () => {
      if (tableScrollRef.current) {
        const sw = tableScrollRef.current.scrollWidth;
        const cw = tableScrollRef.current.clientWidth;
        setScrollWidth(sw);
        setHasScroll(sw > cw);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    const t = setTimeout(updateWidth, 300);

    return () => {
      window.removeEventListener("resize", updateWidth);
      clearTimeout(t);
    };
  }, [data, loading, page, q, statusFilter, courseFilter]);

  const handleTopScroll = () => {
    if (topScrollRef.current && tableScrollRef.current) {
      if (tableScrollRef.current.scrollLeft !== topScrollRef.current.scrollLeft) {
        tableScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
      }
    }
  };

  const handleTableScroll = () => {
    if (topScrollRef.current && tableScrollRef.current) {
      if (topScrollRef.current.scrollLeft !== tableScrollRef.current.scrollLeft) {
        topScrollRef.current.scrollLeft = tableScrollRef.current.scrollLeft;
      }
    }
  };

  const courses = useMemo(() => ["All", ...Array.from(new Set(data.map((d) => d.course)))], [data]);

  const filtered = useMemo(() => {
    const ql = q.toLowerCase();
    return data.filter((row) => {
      const matchQ =
        !q ||
        row.fullName.toLowerCase().includes(ql) ||
        row.mobile.includes(ql) ||
        row.email.toLowerCase().includes(ql) ||
        row.enrollmentId.toLowerCase().includes(ql) ||
        row.course.toLowerCase().includes(ql);
      const matchStatus = statusFilter === "All" || row.paymentStatus === statusFilter;
      const matchCourse = courseFilter === "All" || row.course === courseFilter;
      return matchQ && matchStatus && matchCourse;
    });
  }, [data, q, statusFilter, courseFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }

  function exportCsv() {
    const headers = [
      "Enrollment ID",
      "Date",
      "Name",
      "Mobile",
      "Email",
      "Course",
      "Fee (₹)",
      "Paid (₹)",
      "Remaining (₹)",
      "Due Date",
      "Reminder Progress",
      "Days Remaining",
      "Status",
      "Batch",
      "Mode",
      "Installment Plan",
      "Total Installments",
      "Installments Completed",
      "Next Due Date",
    ];
    const rows = sorted.map((r) => [
      r.enrollmentId,
      r.date,
      r.fullName,
      r.mobile,
      r.email,
      r.course,
      r.courseFee,
      r.amountPaid,
      r.remaining,
      r.dueDate,
      r.remaining > 0 ? `${r.reminderCount}/30` : "0/30",
      r.remaining > 0 ? String(r.daysRemaining) : "—",
      r.paymentStatus,
      r.batch,
      r.mode,
      r.installmentPlan || "—",
      r.totalInstallments || 0,
      r.installmentsCompleted || 0,
      r.nextDueDate || "—",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `neominds-enrollments-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronsUpDown className="size-3.5 text-muted-foreground/50" />;
    return sortDir === "asc" ? (
      <ChevronUp className="size-3.5 text-primary" />
    ) : (
      <ChevronDown className="size-3.5 text-primary" />
    );
  }

  function Th({ col, label, className }: { col: SortKey; label: string; className?: string }) {
    return (
      <th
        className={cn("cursor-pointer select-none px-2 py-2.5 text-left", className)}
        onClick={() => toggleSort(col)}
      >
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {label}
          <SortIcon col={col} />
        </div>
      </th>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, ID…"
            className="h-10 w-full rounded-xl border border-border/70 bg-input/60 pl-10 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-primary/70 focus:shadow-glow transition-all"
          />
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as PaymentStatus | "All");
            setPage(1);
          }}
          className="h-10 rounded-xl border border-border/70 bg-input/60 px-3 text-sm text-foreground outline-none focus:border-primary/70 transition-all"
        >
          <option value="All">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>

        {/* Course filter */}
        <select
          value={courseFilter}
          onChange={(e) => {
            setCourseFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-border/70 bg-input/60 px-3 text-sm text-foreground outline-none focus:border-primary/70 transition-all max-w-[200px]"
        >
          {courses.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{filtered.length} records</span>
          <button
            onClick={exportCsv}
            className="flex h-10 items-center gap-2 rounded-xl border border-border/70 bg-secondary/30 px-4 text-sm font-medium text-foreground transition-all hover:bg-secondary/60"
          >
            <Download className="size-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Top dummy scrollbar */}
      {hasScroll && !loading && (
        <div
          ref={topScrollRef}
          onScroll={handleTopScroll}
          className="overflow-x-auto scroll-thin bg-secondary/10 rounded-xl mb-2"
        >
          <div style={{ width: scrollWidth, height: "1px" }} />
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border/60">
        <div
          ref={tableScrollRef}
          onScroll={handleTableScroll}
          className="overflow-x-auto"
        >
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-secondary/20">
                <Th col="enrollmentId" label="ID" />
                <Th col="fullName" label="Student" />
                <Th col="course" label="Course" />
                <Th col="courseFee" label="Fee" />
                <Th col="amountPaid" label="Paid" />
                <Th col="remaining" label="Remaining" />
                <Th col="installmentsCompleted" label="Installments" />
                <Th col="nextDueDate" label="Next Due" />
                <Th col="paymentStatus" label="Status" />
                <th className="px-2 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-border/40">
                    {Array.from({ length: 10 }).map((_, j) => (
                      <td key={j} className="px-2 py-2.5">
                        <div
                          className="h-3.5 animate-pulse rounded bg-secondary/60"
                          style={{ width: `${60 + Math.random() * 40}%` }}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-sm text-muted-foreground">
                    No enrollments found.
                  </td>
                </tr>
              ) : (
                paginated.map((row, i) => (
                  <motion.tr
                    key={row.enrollmentId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-border/40 transition-colors hover:bg-secondary/20"
                  >
                    <td className="px-2 py-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {row.enrollmentId}
                      </span>
                      <div className="mt-0.5 text-[10px] text-muted-foreground/60 whitespace-nowrap">
                        {row.date}
                      </div>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="font-medium text-[13px] text-foreground">{row.fullName}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">{row.mobile}</div>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="max-w-[140px] truncate text-[13px] text-foreground">{row.course}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {row.batch} · {row.mode}
                      </div>
                    </td>
                    <td className="px-2 py-2.5 text-[13px] text-foreground">
                      ₹{row.courseFee.toLocaleString("en-IN")}
                    </td>
                    <td className="px-2 py-2.5 text-[13px] text-[color:var(--success)] font-medium">
                      ₹{row.amountPaid.toLocaleString("en-IN")}
                    </td>
                    <td className="px-2 py-2.5">
                      <span
                        className={cn(
                          "font-medium text-[13px]",
                          row.remaining > 0 ? "text-destructive" : "text-muted-foreground",
                        )}
                      >
                        ₹{row.remaining.toLocaleString("en-IN")}
                      </span>
                      {row.remaining > 0 && (
                        <div className="mt-0.5 text-[10px] text-muted-foreground/70 font-mono whitespace-nowrap">
                          Reminders: {row.remaining > 0 ? `${row.reminderCount}/30` : "0/30"}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 font-mono text-[12px] text-foreground whitespace-nowrap">
                      {row.installmentPlan === "Full Payment" ? "1 / 1" : `${row.installmentsCompleted ?? 1} / ${row.totalInstallments ?? 3}`}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <div className="text-[13px] text-foreground">
                        {row.nextDueDate || row.dueDate || "—"}
                      </div>
                      {row.remaining > 0 && (
                        <div className="mt-0.5 text-[10px]">
                          {row.daysRemaining < 0 ? (
                            <span className="font-semibold text-destructive">
                              Overdue ({Math.abs(row.daysRemaining)}d)
                            </span>
                          ) : row.daysRemaining === 0 ? (
                            <span className="font-semibold text-amber-500 animate-pulse">
                              Due Today
                            </span>
                          ) : row.daysRemaining <= 7 ? (
                            <span className="font-medium text-amber-400">
                              {row.daysRemaining}d left
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              {row.daysRemaining}d left
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2.5">
                      <PayBadge status={row.paymentStatus} />
                    </td>
                    <td className="px-2 py-2.5">
                      <Link
                        to="/admin/enrollments/$id"
                        params={{ id: row.enrollmentId }}
                        className="inline-flex items-center gap-1 rounded-lg border border-border/60 bg-secondary/30 px-2 py-1 text-[11px] font-medium text-foreground transition-all hover:bg-primary/10 hover:text-primary hover:border-primary/30"
                      >
                        View <ExternalLink className="size-3" />
                      </Link>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 bg-secondary/10 px-4 py-3">
            <span className="text-xs text-muted-foreground">
              Page {page} of {totalPages} · {sorted.length} results
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="grid size-8 place-items-center rounded-lg border border-border/60 bg-secondary/30 text-muted-foreground transition-all hover:bg-secondary/60 disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      "grid size-8 place-items-center rounded-lg border text-sm font-medium transition-all",
                      p === page
                        ? "border-primary/60 bg-primary/15 text-primary"
                        : "border-border/60 bg-secondary/30 text-muted-foreground hover:bg-secondary/60",
                    )}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="grid size-8 place-items-center rounded-lg border border-border/60 bg-secondary/30 text-muted-foreground transition-all hover:bg-secondary/60 disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
