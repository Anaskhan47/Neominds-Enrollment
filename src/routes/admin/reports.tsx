import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { FileText, Download, Calendar, Loader2 } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminSidebar";
import { getEnrollments, type EnrollmentRow } from "@/lib/sheets";
import { COURSES } from "@/lib/course-registry";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({ meta: [{ title: "Reports — NeoMinds Admin" }] }),
  component: Reports,
});

type ReportType = "daily" | "weekly" | "monthly" | "course" | "payment";

function generateCsv(rows: EnrollmentRow[], type: ReportType): string {
  const headers = [
    "Enrollment ID",
    "Date",
    "Name",
    "Mobile",
    "Email",
    "Course",
    "Course Fee",
    "Amount Paid",
    "Remaining",
    "Payment Status",
    "Payment Mode",
    "Transaction ID",
    "Batch",
    "Mode",
    "Parent Name",
    "Parent Mobile",
    "City",
    "Institution",
  ];

  const data = rows.map((r) => [
    r.enrollmentId,
    r.date,
    r.fullName,
    r.mobile,
    r.email,
    r.course,
    r.courseFee,
    r.amountPaid,
    r.remaining,
    r.paymentStatus,
    r.paymentMode,
    r.transactionId,
    r.batch,
    r.mode,
    r.parentName,
    r.parentMobile,
    r.city,
    r.institution,
  ]);

  return [headers, ...data]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

function downloadCsv(content: string, filename: string) {
  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function Reports() {
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<ReportType | null>(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");

  useEffect(() => {
    getEnrollments().then((data) => {
      setEnrollments(data);
      setLoading(false);
    });
  }, []);

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const weekAgoStr = new Date(today.getTime() - 7 * 86400000).toISOString().split("T")[0];
  const monthAgoStr = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .split("T")[0];

  async function generateReport(type: ReportType) {
    setGenerating(type);
    await new Promise((r) => setTimeout(r, 600));

    let filtered = [...enrollments];
    let filename = `neominds-report-${type}-${Date.now()}.csv`;

    if (type === "daily") {
      filtered = enrollments.filter((e) => e.date === today.toLocaleDateString("en-IN"));
      filename = `neominds-daily-${todayStr}.csv`;
    } else if (type === "weekly") {
      const weekAgo = new Date(today.getTime() - 7 * 86400000);
      filtered = enrollments.filter((e) => new Date(e.doj || e.date) >= weekAgo);
      filename = `neominds-weekly-${weekAgoStr}-to-${todayStr}.csv`;
    } else if (type === "monthly") {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      filtered = enrollments.filter((e) => new Date(e.doj || e.date) >= monthStart);
      filename = `neominds-monthly-${monthAgoStr}.csv`;
    } else if (type === "course" && courseFilter !== "All") {
      filtered = enrollments.filter((e) => e.course === courseFilter);
      filename = `neominds-course-${courseFilter.replace(/\s+/g, "-").toLowerCase()}.csv`;
    } else if (type === "payment") {
      filtered = enrollments.filter(
        (e) => e.paymentStatus === "Pending" || e.paymentStatus === "Partial",
      );
      filename = "neominds-pending-payments.csv";
    }

    // Custom date range override
    if (dateFrom && dateTo) {
      const from = new Date(dateFrom);
      const to = new Date(dateTo);
      filtered = enrollments.filter((e) => {
        const d = new Date(e.doj || e.date);
        return d >= from && d <= to;
      });
    }

    const csv = generateCsv(filtered, type);
    downloadCsv(csv, filename);
    setGenerating(null);
  }

  const totalRevenue = enrollments.reduce((s, r) => s + r.amountPaid, 0);
  const totalPending = enrollments.reduce((s, r) => s + r.remaining, 0);

  const reportCards: Array<{ type: ReportType; title: string; desc: string; color: string }> = [
    {
      type: "daily",
      title: "Daily Report",
      desc: "Today's enrollments and payments",
      color: "border-primary/30 hover:border-primary/60",
    },
    {
      type: "weekly",
      title: "Weekly Report",
      desc: "Last 7 days of activity",
      color: "border-primary/20 hover:border-primary/50",
    },
    {
      type: "monthly",
      title: "Monthly Report",
      desc: "This month's complete data",
      color: "border-primary/20 hover:border-primary/50",
    },
    {
      type: "payment",
      title: "Payment Report",
      desc: "Pending & partial payments only",
      color: "border-destructive/20 hover:border-destructive/40",
    },
  ];

  return (
    <div className="space-y-6">
      <AdminTopBar title="Reports" />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Students", value: String(enrollments.length), sub: "enrolled" },
          {
            label: "Revenue Collected",
            value: `₹${(totalRevenue / 1000).toFixed(1)}k`,
            sub: "collected",
          },
          {
            label: "Pending Dues",
            value: `₹${(totalPending / 1000).toFixed(1)}k`,
            sub: "outstanding",
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-2xl border border-border/60 bg-card/40 p-5 glass-panel"
          >
            <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              {card.label}
            </div>
            <div className="mt-1 text-3xl font-bold text-foreground">
              {loading ? "—" : card.value}
            </div>
            <div className="mt-0.5 text-xs text-muted-foreground">{card.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Quick report cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reportCards.map(({ type, title, desc, color }, i) => (
          <motion.div
            key={type}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.06 }}
            className={cn("rounded-2xl border bg-card/40 p-5 transition-all glass-panel", color)}
          >
            <FileText className="mb-3 size-8 text-primary" />
            <div className="text-sm font-semibold text-foreground">{title}</div>
            <div className="mt-1 text-xs text-muted-foreground">{desc}</div>
            <button
              onClick={() => generateReport(type)}
              disabled={generating === type || loading}
              className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary text-[12px] font-semibold text-primary-foreground transition-all hover:shadow-glow disabled:opacity-50"
            >
              {generating === type ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" /> Generating…
                </>
              ) : (
                <>
                  <Download className="size-3.5" /> Export CSV
                </>
              )}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Custom date range report */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl border border-border/60 bg-card/40 p-6 glass-panel"
      >
        <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Custom Report
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              From
            </label>
            <div className="relative h-11 rounded-xl border border-border/70 bg-input/60 transition-all focus-within:border-primary/70">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="absolute inset-0 w-full bg-transparent pl-10 pr-4 text-sm text-foreground outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              To
            </label>
            <div className="relative h-11 rounded-xl border border-border/70 bg-input/60 transition-all focus-within:border-primary/70">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="absolute inset-0 w-full bg-transparent pl-10 pr-4 text-sm text-foreground outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Course (optional)
            </label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-11 w-full rounded-xl border border-border/70 bg-input/60 px-3 text-sm text-foreground outline-none focus:border-primary/70 transition-all"
            >
              <option value="All">All Courses</option>
              {COURSES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => generateReport("course")}
              disabled={(!dateFrom && !dateTo) || generating !== null || loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary text-sm font-semibold text-primary-foreground transition-all hover:shadow-glow disabled:opacity-50"
            >
              {generating === "course" ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Generating…
                </>
              ) : (
                <>
                  <Download className="size-4" /> Export
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
