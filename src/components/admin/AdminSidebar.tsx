import { Link, useLocation } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  BookOpen,
  FileBarChart2,
  Settings,
  LogOut,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminLogout, getAdminSession } from "@/lib/admin-auth";
import logoUrl from "@/logo.png";

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/enrollments", label: "Enrollments", icon: Users },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/reports", label: "Reports", icon: FileBarChart2 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export function AdminSidebar() {
  const location = useLocation();
  const session = getAdminSession();

  const handleLogout = () => {
    adminLogout();
    window.location.href = "/admin-login";
  };

  return (
    <aside className="relative flex h-full w-60 flex-col overflow-hidden border-r border-border/60 bg-card/40 glass-panel">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-20 -left-10 size-[280px] rounded-full bg-primary/10 blur-3xl" />

      {/* Logo */}
      <div className="flex h-24 shrink-0 items-center overflow-hidden border-b border-border/40 px-4">
        <div className="flex items-center h-24 overflow-hidden -ml-10">
          <img src={logoUrl} alt="NeoMinds" className="h-56 max-w-none w-auto object-contain" />
        </div>
      </div>

      {/* Admin badge */}
      <div className="shrink-0 border-b border-border/40 px-4 py-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-secondary/30 px-3 py-2">
          <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-gradient-primary">
            <GraduationCap className="size-3.5 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[12px] font-semibold text-foreground">
              {session?.username ?? "Admin"}
            </div>
            <div className="text-[10px] text-muted-foreground">Administrator</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="space-y-0.5 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to || location.pathname.startsWith(to + "/");
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-primary/15 text-primary shadow-glow"
                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                )}
              >
                {active && (
                  <motion.div
                    layoutId="admin-nav-active"
                    className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/20"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 size-4 shrink-0 transition-colors",
                    active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                  )}
                />
                <span className="relative z-10">{label}</span>
                {active && <ChevronRight className="relative z-10 ml-auto size-3.5 text-primary" />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Logout */}
      <div className="shrink-0 border-t border-border/40 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

// Mobile top bar for admin (compact)
export function AdminTopBar({ title }: { title: string }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-center justify-between"
      >
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            NeoMinds Admin
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
