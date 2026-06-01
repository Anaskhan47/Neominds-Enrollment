import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Users,
  TrendingUp,
  IndianRupee,
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  BarChart3,
  Calendar,
} from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminSidebar";
import { StatCard } from "@/components/admin/StatCard";
import { ActivityFeed } from "@/components/admin/ActivityFeed";
import { CourseBarChart } from "@/components/admin/CourseChart";
import { getEnrollments, parseCustomDate, type EnrollmentRow } from "@/lib/sheets";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — NeoMinds Admin" }] }),
  component: Dashboard,
});

function getMetrics(data: EnrollmentRow[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sevenDaysLater = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

  const totalCollected = data.reduce((s, r) => s + r.amountPaid, 0);
  const totalOutstanding = data.reduce((s, r) => s + r.remaining, 0);
  const totalFees = data.reduce((s, r) => s + r.courseFee, 0);

  const pendingCount = data.filter((r) => r.paymentStatus === "Pending").length;
  const partialCount = data.filter((r) => r.paymentStatus === "Partial").length;
  const paidCount = data.filter((r) => r.paymentStatus === "Paid").length;

  // Reminders sent today: any student with an outstanding balance whose reminder count is <= 30
  const remindersSentToday = data.filter((r) => r.remaining > 0 && r.reminderCount < 30).length;

  // Due this week: outstanding balance and due date within next 7 days
  const dueThisWeek = data.filter((r) => {
    if (r.remaining <= 0) return false;
    const dueDate = parseCustomDate(r.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate >= today && dueDate <= sevenDaysLater;
  }).length;

  const collectionRate = totalFees > 0 ? (totalCollected / totalFees) * 100 : 0;

  // Course-wise collections
  const courseFinancials: Record<string, { collected: number; outstanding: number; count: number }> = {};
  data.forEach((r) => {
    if (!courseFinancials[r.course]) {
      courseFinancials[r.course] = { collected: 0, outstanding: 0, count: 0 };
    }
    courseFinancials[r.course].collected += r.amountPaid;
    courseFinancials[r.course].outstanding += r.remaining;
    courseFinancials[r.course].count += 1;
  });

  // Students On Installments
  const installmentStudents = data.filter((r) => r.installmentPlan && r.installmentPlan !== "Full Payment");
  const studentsOnInstallments = installmentStudents.length;

  // Upcoming Installments
  const upcomingInstallments = data.filter((r) => {
    if (r.remaining <= 0 || !r.installmentPlan || r.installmentPlan === "Full Payment") return false;
    const dueDate = parseCustomDate(r.nextDueDate || r.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate >= today;
  }).length;

  // Overdue Installments
  const overdueInstallments = data.filter((r) => {
    if (r.remaining <= 0 || !r.installmentPlan || r.installmentPlan === "Full Payment") return false;
    const dueDate = parseCustomDate(r.nextDueDate || r.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  }).length;

  // Outstanding Installment Revenue
  const outstandingInstallmentRevenue = installmentStudents.reduce((sum, r) => sum + r.remaining, 0);

  // Collection Percentage (installment collected / installment total fees)
  const installmentTotalFees = installmentStudents.reduce((sum, r) => sum + r.courseFee, 0);
  const installmentTotalCollected = installmentStudents.reduce((sum, r) => sum + r.amountPaid, 0);
  const installmentCollectionPercentage = installmentTotalFees > 0 ? (installmentTotalCollected / installmentTotalFees) * 100 : 0;

  return {
    total: data.length,
    totalCollected,
    totalOutstanding,
    totalFees,
    pendingCount,
    partialCount,
    paidCount,
    remindersSentToday,
    dueThisWeek,
    collectionRate,
    courseFinancials,
    studentsOnInstallments,
    upcomingInstallments,
    overdueInstallments,
    outstandingInstallmentRevenue,
    installmentCollectionPercentage,
  };
}

function Dashboard() {
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEnrollments().then((data) => {
      setEnrollments(data);
      setLoading(false);
    });
  }, []);

  const m = getMetrics(enrollments);

  const statCards = [
    {
      title: "Total Enrollments",
      value: loading ? "—" : m.total,
      icon: <Users className="size-5" />,
      accent: "primary" as const,
    },
    {
      title: "Revenue Collected",
      value: loading ? "—" : `₹${m.totalCollected.toLocaleString("en-IN")}`,
      icon: <IndianRupee className="size-5" />,
      accent: "success" as const,
    },
    {
      title: "Outstanding Revenue",
      value: loading ? "—" : `₹${m.totalOutstanding.toLocaleString("en-IN")}`,
      icon: <AlertCircle className="size-5" />,
      accent: "danger" as const,
    },
    {
      title: "Collection Rate",
      value: loading ? "—" : `${m.collectionRate.toFixed(1)}%`,
      icon: <TrendingUp className="size-5" />,
      accent: "success" as const,
    },
    {
      title: "Students Pending",
      value: loading ? "—" : m.pendingCount,
      icon: <Clock className="size-5" />,
      accent: "danger" as const,
    },
    {
      title: "Partial Payments",
      value: loading ? "—" : m.partialCount,
      icon: <CreditCard className="size-5" />,
      accent: "warning" as const,
    },
    {
      title: "Reminders Today",
      value: loading ? "—" : m.remindersSentToday,
      icon: <Clock className="size-5" />,
      accent: "warning" as const,
    },
    {
      title: "Due This Week",
      value: loading ? "—" : m.dueThisWeek,
      icon: <Calendar className="size-5" />,
      accent: "danger" as const,
    },
  ];

  const installmentStatCards = [
    {
      title: "Students On Installments",
      value: loading ? "—" : m.studentsOnInstallments,
      icon: <Users className="size-5" />,
      accent: "primary" as const,
    },
    {
      title: "Upcoming Installments",
      value: loading ? "—" : m.upcomingInstallments,
      icon: <Calendar className="size-5" />,
      accent: "success" as const,
    },
    {
      title: "Overdue Installments",
      value: loading ? "—" : m.overdueInstallments,
      icon: <AlertCircle className="size-5" />,
      accent: "danger" as const,
    },
    {
      title: "Outstanding Installment Revenue",
      value: loading ? "—" : `₹${m.outstandingInstallmentRevenue.toLocaleString("en-IN")}`,
      icon: <IndianRupee className="size-5" />,
      accent: "warning" as const,
    },
    {
      title: "Collection Percentage",
      value: loading ? "—" : `${m.installmentCollectionPercentage.toFixed(1)}%`,
      icon: <TrendingUp className="size-5" />,
      accent: "success" as const,
    },
  ];

  return (
    <div className="space-y-8">
      <AdminTopBar title="Dashboard" />

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <StatCard key={card.title} {...card} index={i} />
        ))}
      </div>

      {/* Installment Analytics Cards */}
      <div className="space-y-4">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Installment Analytics
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {installmentStatCards.map((card, i) => (
            <StatCard key={card.title} {...card} index={i} />
          ))}
        </div>
      </div>

      {/* Charts + feed */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Course enrollment chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="rounded-2xl border border-border/60 bg-card/40 p-6 glass-panel"
        >
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Enrollments by Course
          </div>
          <div className="mb-5 text-2xl font-bold text-foreground">{m.total} total</div>
          {!loading && <CourseBarChart enrollments={enrollments} />}
          {loading && (
            <div className="flex h-[260px] items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          )}
        </motion.div>

        {/* Activity feed */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="flex flex-col rounded-2xl border border-border/60 bg-card/40 glass-panel overflow-hidden max-h-[420px]"
        >
          <div className="flex-1 overflow-y-auto scroll-thin p-6">
            <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Recent Activity
            </div>
            {!loading && <ActivityFeed enrollments={enrollments} />}
            {loading && (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="size-8 animate-pulse rounded-full bg-secondary/60 shrink-0" />
                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-3 animate-pulse rounded bg-secondary/60 w-3/4" />
                      <div className="h-2.5 animate-pulse rounded bg-secondary/40 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Analytics & Collections */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="rounded-2xl border border-border/60 bg-card/40 p-6 glass-panel"
      >
        <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Analytics & Collections Performance
        </div>
        <div className="mb-6 text-lg font-bold text-foreground">Course-wise Revenue & Outstanding Balance</div>
        
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Paid vs Partial Ratio and collection breakdown */}
            <div className="space-y-4">
              <div className="rounded-xl border border-border/40 bg-secondary/10 p-4">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Paid vs Partial Students Ratio</div>
                <div className="flex items-center gap-6">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Fully Paid ({m.paidCount})</span>
                      <span>Partial ({m.partialCount})</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-secondary/60 overflow-hidden flex font-sans">
                      <div 
                        className="h-full bg-[color:var(--success)]" 
                        style={{ width: `${m.paidCount + m.partialCount > 0 ? (m.paidCount / (m.paidCount + m.partialCount)) * 100 : 50}%` }}
                      />
                      <div 
                        className="h-full bg-primary" 
                        style={{ width: `${m.paidCount + m.partialCount > 0 ? (m.partialCount / (m.paidCount + m.partialCount)) * 100 : 50}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-2xl font-bold text-foreground">
                      {m.partialCount > 0 ? (m.paidCount / m.partialCount).toFixed(1) : m.paidCount}
                    </span>
                    <span className="text-xs text-muted-foreground block">Ratio (Paid:Partial)</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-border/40 bg-secondary/10 p-4 text-center">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Total Fees Demanded</div>
                  <div className="text-xl font-bold text-foreground">₹{m.totalFees.toLocaleString("en-IN")}</div>
                </div>
                <div className="rounded-xl border border-border/40 bg-secondary/10 p-4 text-center">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Outstanding Ratio</div>
                  <div className="text-xl font-bold text-destructive">
                    {m.totalFees > 0 ? ((m.totalOutstanding / m.totalFees) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              </div>
            </div>

            {/* Course-wise Table */}
            <div className="overflow-hidden rounded-xl border border-border/40 bg-secondary/10">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/40 bg-secondary/30 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      <th className="px-4 py-3 text-left">Course</th>
                      <th className="px-4 py-3 text-right">Students</th>
                      <th className="px-4 py-3 text-right">Collected</th>
                      <th className="px-4 py-3 text-right">Outstanding</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(m.courseFinancials).map(([courseName, financial]) => (
                      <tr key={courseName} className="border-b border-border/20 last:border-0 hover:bg-secondary/20 transition-colors">
                        <td className="px-4 py-2.5 font-medium text-foreground truncate max-w-[180px]">{courseName}</td>
                        <td className="px-4 py-2.5 text-right text-muted-foreground font-mono">{financial.count}</td>
                        <td className="px-4 py-2.5 text-right text-[color:var(--success)] font-mono font-medium">₹{financial.collected.toLocaleString("en-IN")}</td>
                        <td className="px-4 py-2.5 text-right text-destructive font-mono font-medium">₹{financial.outstanding.toLocaleString("en-IN")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
