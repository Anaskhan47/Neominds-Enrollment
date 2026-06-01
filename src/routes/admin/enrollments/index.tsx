import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/admin/AdminSidebar";
import { EnrollmentTable } from "@/components/admin/EnrollmentTable";
import { getEnrollments, type EnrollmentRow } from "@/lib/sheets";

export const Route = createFileRoute("/admin/enrollments/")({
  head: () => ({ meta: [{ title: "Enrollments — NeoMinds Admin" }] }),
  component: Enrollments,
});

function Enrollments() {
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEnrollments().then((data) => {
      setEnrollments(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <AdminTopBar title="Enrollments" />
      <EnrollmentTable data={enrollments} loading={loading} />
    </div>
  );
}
