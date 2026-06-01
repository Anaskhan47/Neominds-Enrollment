import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AdminTopBar } from "@/components/admin/AdminSidebar";
import {
  CourseBarChart,
  RevenueBarChart,
  EnrollmentPieChart,
} from "@/components/admin/CourseChart";
import { getEnrollments, type EnrollmentRow } from "@/lib/sheets";
import { COURSES } from "@/lib/course-registry";
import { cn } from "@/lib/utils";
import { Trophy } from "lucide-react";

export const Route = createFileRoute("/admin/courses")({
  head: () => ({ meta: [{ title: "Courses — NeoMinds Admin" }] }),
  component: Courses,
});

function Courses() {
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEnrollments().then((data) => {
      setEnrollments(data);
      setLoading(false);
    });
  }, []);

  const courseStats = COURSES.map((course) => {
    const rows = enrollments.filter((e) => e.course === course.name);
    const revenue = rows.reduce((s, r) => s + r.amountPaid, 0);
    const pending = rows.reduce((s, r) => s + r.remaining, 0);
    const paid = rows.filter((r) => r.paymentStatus === "Paid").length;
    return { ...course, students: rows.length, revenue, pending, paid };
  });

  const topCourse = [...courseStats].sort((a, b) => b.students - a.students)[0];

  return (
    <div className="space-y-6">
      <AdminTopBar title="Courses" />

      {/* Top performing course */}
      {topCourse && topCourse.students > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-primary/30 bg-primary/5 p-5 glass-panel"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-primary opacity-80" />
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-gradient-primary shadow-glow">
              <Trophy className="size-5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-primary">
                Top Performing Course
              </div>
              <div className="mt-0.5 text-lg font-bold text-foreground">{topCourse.name}</div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-2xl font-bold text-foreground">{topCourse.students}</div>
              <div className="text-[12px] text-muted-foreground">students</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-card/40 p-6 glass-panel">
          <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Students per Course
          </div>
          {!loading ? <CourseBarChart enrollments={enrollments} /> : <ChartSkeleton />}
        </div>
        <div className="rounded-2xl border border-border/60 bg-card/40 p-6 glass-panel">
          <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Enrollment Distribution
          </div>
          {!loading ? <EnrollmentPieChart enrollments={enrollments} /> : <ChartSkeleton />}
        </div>
        <div className="lg:col-span-2 rounded-2xl border border-border/60 bg-card/40 p-6 glass-panel">
          <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Revenue vs Pending per Course
          </div>
          {!loading ? <RevenueBarChart enrollments={enrollments} /> : <ChartSkeleton />}
        </div>
      </div>

      {/* Course table */}
      <div className="overflow-hidden rounded-2xl border border-border/60">
        <div className="border-b border-border/60 bg-secondary/20 px-5 py-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Course Registry
          </div>
        </div>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border/40 bg-secondary/10">
              {["Course", "Category", "Duration", "Price", "Students", "Revenue", "Pending"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {courseStats.map((course, i) => (
              <motion.tr
                key={course.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="border-b border-border/40 transition-colors hover:bg-secondary/20"
              >
                <td className="px-4 py-3.5 font-medium text-foreground">{course.name}</td>
                <td className="px-4 py-3.5">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                      course.category === "Advanced"
                        ? "bg-destructive/10 text-destructive"
                        : course.category === "Intermediate"
                          ? "bg-primary/10 text-primary"
                          : "bg-[color:var(--success)]/10 text-[color:var(--success)]",
                    )}
                  >
                    {course.category}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-muted-foreground">{course.duration}</td>
                <td className="px-4 py-3.5 text-foreground">
                  ₹{course.price.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3.5 font-semibold text-foreground">{course.students}</td>
                <td className="px-4 py-3.5 font-medium text-[color:var(--success)]">
                  ₹{course.revenue.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={cn(
                      "font-medium",
                      course.pending > 0 ? "text-destructive" : "text-muted-foreground",
                    )}
                  >
                    ₹{course.pending.toLocaleString("en-IN")}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="flex h-[260px] items-center justify-center">
      <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}
