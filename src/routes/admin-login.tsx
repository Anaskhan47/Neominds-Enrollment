import { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Lock, User, Eye, EyeOff, Loader2, GraduationCap } from "lucide-react";
import { adminLogin, isAdminAuthenticated } from "@/lib/admin-auth";
import { cn } from "@/lib/utils";
import logoUrl from "@/logo.png";

export const Route = createFileRoute("/admin-login")({
  head: () => ({ meta: [{ title: "Admin Login — NeoMinds Tech Hub" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdminAuthenticated()) {
      navigate({ to: "/admin/dashboard" });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const ok = adminLogin(username, password);
    setLoading(false);
    if (ok) {
      navigate({ to: "/admin/dashboard" });
    } else {
      setError("Invalid username or password.");
    }
  };

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4">
      {/* Ambient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/3 size-[520px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm"
      >
        {/* Card */}
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/60 p-8 shadow-elevated glass-panel">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-primary opacity-60" />

          {/* Row 1: Logo + Admin Portal Badge */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex h-24 items-center overflow-hidden -ml-4">
              <img src={logoUrl} alt="NeoMinds Tech Hub" className="h-48 w-auto object-contain" />
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-secondary/30 px-3.5 py-1.5 shrink-0">
              <div className="grid size-6 place-items-center rounded-lg bg-gradient-primary">
                <GraduationCap className="size-3 text-primary-foreground" />
              </div>
              <span className="text-xs font-semibold text-foreground">Admin Portal</span>
            </div>
          </div>

          {/* Row 2: Sign in to Admin */}
          <h1 className="mb-1 text-center text-xl font-bold tracking-tight text-foreground">
            Sign in to Admin
          </h1>

          {/* Row 3: Subtitle */}
          <p className="mb-7 text-center text-sm text-muted-foreground">
            NeoMinds Enrollment Management System
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div className="relative h-14 rounded-xl border border-border/70 bg-input/60 transition-all focus-within:border-primary/70 focus-within:shadow-glow">
              <User className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                autoComplete="username"
                required
                className="absolute inset-0 w-full bg-transparent pl-11 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
              />
            </div>

            {/* Password */}
            <div className="relative h-14 rounded-xl border border-border/70 bg-input/60 transition-all focus-within:border-primary/70 focus-within:shadow-glow">
              <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="admin-password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                required
                className="absolute inset-0 w-full bg-transparent pl-11 pr-12 text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {/* Error */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-sm text-destructive"
              >
                {error}
              </motion.p>
            )}

            <button
              id="admin-login-btn"
              type="submit"
              disabled={loading}
              className={cn(
                "group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-primary text-sm font-semibold text-primary-foreground shadow-elevated transition-all",
                "hover:shadow-glow active:scale-[0.98] disabled:opacity-60",
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Signing in…
                </>
              ) : (
                "Sign in to Admin"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Default: <span className="font-mono text-foreground">admin</span> /{" "}
            <span className="font-mono text-foreground">neominds2024</span>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          <a href="/" className="hover:text-foreground transition-colors">
            ← Back to enrollment form
          </a>
        </p>
      </motion.div>
    </div>
  );
}
