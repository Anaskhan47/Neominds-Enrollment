import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { EnrollmentRow } from "@/lib/sheets";
import { COURSES } from "@/lib/course-registry";

type Props = {
  enrollments: EnrollmentRow[];
};

const COLORS = [
  "oklch(0.72 0.19 42)",
  "oklch(0.65 0.19 42)",
  "oklch(0.78 0.16 48)",
  "oklch(0.60 0.18 55)",
  "oklch(0.72 0.14 30)",
  "oklch(0.80 0.18 38)",
  "oklch(0.68 0.20 52)",
];

function buildCourseStats(enrollments: EnrollmentRow[]) {
  return COURSES.map((course, i) => {
    const rows = enrollments.filter((e) => e.course === course.name);
    const revenue = rows.reduce((sum, r) => sum + r.amountPaid, 0);
    const pending = rows.reduce((sum, r) => sum + r.remaining, 0);

    let shortName = course.name;
    if (course.id === "agentic-ai-automations") shortName = "Agentic AI";
    else if (course.id === "ai-digital-marketing") shortName = "AI Marketing";
    else if (course.id === "full-stack-ai-engineer") shortName = "FS AI Eng";
    else if (course.id === "ai-data-analyst") shortName = "AI Analyst";
    else if (course.id === "ai-data-science") shortName = "Data Science";
    else if (course.id === "ai-power-user") shortName = "Power User";
    else if (course.id === "full-stack-development") shortName = "Full Stack";

    return {
      name: shortName,
      fullName: course.name,
      students: rows.length,
      revenue,
      pending,
      color: COLORS[i % COLORS.length],
    };
  }).filter((c) => c.students > 0);
}

const tooltipStyle = {
  backgroundColor: "oklch(0.18 0.013 250)",
  border: "1px solid oklch(0.28 0.012 250 / 0.6)",
  borderRadius: "12px",
  color: "oklch(0.97 0.005 250)",
  fontSize: 13,
};

export function CourseBarChart({ enrollments }: Props) {
  const stats = buildCourseStats(enrollments);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={stats} margin={{ top: 4, right: 0, left: 0, bottom: 25 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(0.28 0.012 250 / 0.4)"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ fill: "oklch(0.66 0.012 250)", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval={0}
          angle={-30}
          textAnchor="end"
          height={50}
        />
        <YAxis
          tick={{ fill: "oklch(0.66 0.012 250)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={28}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fill: "oklch(1 0 0 / 0.04)" }}
          formatter={(v: number) => [v, "Students"]}
          labelFormatter={(l) => stats.find((s) => s.name === l)?.fullName ?? l}
        />
        <Bar dataKey="students" radius={[6, 6, 0, 0]}>
          {stats.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function RevenueBarChart({ enrollments }: Props) {
  const stats = buildCourseStats(enrollments);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={stats} margin={{ top: 4, right: 0, left: 0, bottom: 25 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(0.28 0.012 250 / 0.4)"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ fill: "oklch(0.66 0.012 250)", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval={0}
          angle={-30}
          textAnchor="end"
          height={50}
        />
        <YAxis
          tick={{ fill: "oklch(0.66 0.012 250)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={48}
          tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fill: "oklch(1 0 0 / 0.04)" }}
          formatter={(v: number, name: string) => [
            `₹${v.toLocaleString("en-IN")}`,
            name === "revenue" ? "Collected" : "Pending",
          ]}
          labelFormatter={(l) => stats.find((s) => s.name === l)?.fullName ?? l}
        />
        <Bar dataKey="revenue" name="revenue" stackId="a" radius={[0, 0, 0, 0]}>
          {stats.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Bar>
        <Bar
          dataKey="pending"
          name="pending"
          stackId="a"
          radius={[6, 6, 0, 0]}
          fill="oklch(0.28 0.012 250)"
        >
          {stats.map((_, i) => (
            <Cell key={i} fill="oklch(0.24 0.012 250)" />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.05) return null;

  return (
    <text
      x={x}
      y={y}
      fill="#ffffff"
      textAnchor="middle"
      dominantBaseline="central"
      style={{ fontSize: 11, fontWeight: "bold", fontFamily: "monospace" }}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export function EnrollmentPieChart({ enrollments }: Props) {
  const stats = buildCourseStats(enrollments);
  const total = stats.reduce((s, c) => s + c.students, 0);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={stats}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          dataKey="students"
          nameKey="fullName"
          paddingAngle={3}
          label={renderCustomizedLabel}
          labelLine={false}
        >
          {stats.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v: number, _: string, props) => [
            `${v} students (${((v / total) * 100).toFixed(0)}%)`,
            props.payload?.fullName,
          ]}
        />
        <Legend
          formatter={(value) => value}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, color: "oklch(0.66 0.012 250)" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
