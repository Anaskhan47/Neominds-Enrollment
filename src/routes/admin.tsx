import { useState, useEffect } from "react";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const [auth, setAuth] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate({ to: "/admin-login" });
    } else {
      setAuth(true);
    }
  }, [navigate]);

  if (auth === null) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="size-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Checking session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* Fixed left sidebar */}
      <AdminSidebar />

      {/* Scrollable main area */}
      <main className="flex-1 overflow-y-auto scroll-thin">
        <div className="min-h-full p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
