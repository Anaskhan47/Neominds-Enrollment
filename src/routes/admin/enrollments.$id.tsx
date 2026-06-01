import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminSidebar";
import { StudentDetailPanel } from "@/components/admin/StudentDetailPanel";
import { PaymentEditor } from "@/components/admin/PaymentEditor";
import { getEnrollments, type EnrollmentRow } from "@/lib/sheets";

export const Route = createFileRoute("/admin/enrollments/$id")({
  head: () => ({ meta: [{ title: "Student Detail — NeoMinds Admin" }] }),
  component: EnrollmentDetail,
});

function EnrollmentDetail() {
  const { id } = Route.useParams();
  const [enrollment, setEnrollment] = useState<EnrollmentRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    console.log("[EnrollmentDetail] Mounting/updating with id:", id);
    setLoading(true);
    setNotFound(false);
    setErrorMsg(null);

    if (!id) {
      console.warn("[EnrollmentDetail] No ID parameter provided in route.");
      setNotFound(true);
      setLoading(false);
      return;
    }

    getEnrollments()
      .then((data) => {
        console.log("[EnrollmentDetail] Total enrollments loaded:", data.length);
        const searchId = id.trim().toLowerCase();
        const found = data.find(
          (e) => e.enrollmentId && e.enrollmentId.trim().toLowerCase() === searchId
        );

        console.log("[EnrollmentDetail] Search ID:", searchId, "Matched:", found);

        if (found) {
          setEnrollment(found);
        } else {
          console.warn("[EnrollmentDetail] Student ID not found in database:", id);
          setNotFound(true);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("[EnrollmentDetail] Error loading enrollments:", err);
        setErrorMsg(err instanceof Error ? err.message : String(err));
        setLoading(false);
      });
  }, [id]);

  const handlePaymentSave = async (updated: Partial<EnrollmentRow>) => {
    if (!enrollment) return;
    console.log("[EnrollmentDetail] Saving payment update:", updated);
    // Optimistic update
    setEnrollment((prev) => (prev ? { ...prev, ...updated } : prev));

    try {
      // Call the persistence update function
      const { updateEnrollment } = await import("@/lib/sheets");
      await updateEnrollment(enrollment.enrollmentId, updated);
      console.log("[EnrollmentDetail] Payment update saved successfully.");
    } catch (err) {
      console.error("[EnrollmentDetail] Failed to save payment update:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/admin/enrollments"
          className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Enrollments
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-sm text-foreground font-medium">{id}</span>
      </div>

      <AdminTopBar title="Student Detail" />

      {loading && (
        <div className="flex h-48 items-center justify-center">
          <div className="text-center">
            <Loader2 className="size-6 animate-spin text-primary mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">Loading student details...</p>
          </div>
        </div>
      )}

      {errorMsg && !loading && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <div className="text-sm font-semibold text-destructive">Failed to load details</div>
          <p className="mt-2 text-xs text-muted-foreground">{errorMsg}</p>
        </div>
      )}

      {notFound && !loading && !errorMsg && (
        <div className="rounded-2xl border border-border/60 bg-card/40 p-12 text-center">
          <div className="text-lg font-semibold text-foreground">Enrollment not found</div>
          <p className="mt-2 text-sm text-muted-foreground">
            No enrollment with ID <span className="font-mono">{id}</span> was found in the system.
          </p>
          <Link
            to="/admin/enrollments"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft className="size-4" /> Back to enrollments
          </Link>
        </div>
      )}

      {enrollment && !loading && !errorMsg && (
        <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
          <StudentDetailPanel enrollment={enrollment} />
          <PaymentEditor enrollment={enrollment} onSave={handlePaymentSave} />
        </div>
      )}
    </div>
  );
}
