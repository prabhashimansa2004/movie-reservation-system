import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  Film,
  Lock,
  Mail,
  User,
  Users,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/context/AppContext";
import type { Role } from "@/context/AppContext";
import { authService } from "@/services/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign In — CineVerse Cinema & Stream" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

type LoginMode = "customer" | "admin";

const ADMIN_ROLES: { value: Role; label: string; badge: string }[] = [
  { value: "manager", label: "Theatre Manager", badge: "Full Access" },
  { value: "counter", label: "Counter Staff", badge: "Ticketing & Slips" },
  { value: "operations", label: "Operations Staff", badge: "Halls & Shows" },
];

function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<LoginMode>("customer");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [selectedAdminRole, setSelectedAdminRole] = useState<Role>("manager");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      toast.error("Please fill in all required credentials.");
      return;
    }
    setLoading(true);

    try {
      // Attempt call to Spring Boot backend API
      const roleToAuthenticate =
        mode === "customer"
          ? "CUSTOMER"
          : {
              manager: "THEATRE_MANAGER",
              counter: "TICKET_STAFF",
              operations: "OPS_STAFF",
              support: "SUPPORT_STAFF",
              customer: "CUSTOMER",
            }[selectedAdminRole];
      await login({
        email: identifier.trim(),
        password,
        expectedRole: roleToAuthenticate,
      });

      const role: Role = mode === "customer" ? "customer" : selectedAdminRole;
      toast.success(
        mode === "customer"
          ? "Welcome back to CineVerse!"
          : `Signed in as ${ADMIN_ROLES.find((r) => r.value === role)?.label}`,
      );
      navigate({ to: mode === "customer" ? "/" : "/staff" });
    } catch (e: any) {
      toast.error(e.message || "Sign-in failed. Check your credentials and backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-32 right-1/4 w-[500px] h-[300px] bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* CineVerse Logo Header */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="relative grid size-16 place-items-center rounded-2xl bg-gradient-to-tr from-accent to-primary p-0.5 shadow-glow-cyan">
            <div className="grid size-full place-items-center rounded-[14px] bg-[#0B0F17]">
              <Film className="size-8 text-primary" />
            </div>
          </div>
          <h1 className="font-display text-4xl tracking-wider bg-gradient-to-r from-white via-cyan-100 to-primary bg-clip-text text-transparent">
            CINEVERSE
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to unlock reservations, 4K streaming, and exclusive perks.
          </p>
        </div>

        {/* Dual-Role Segmented Switcher */}
        <div className="mb-6 flex rounded-xl border border-white/10 bg-[#0F172A]/70 p-1.5 backdrop-blur-md shadow-inner">
          <button
            type="button"
            onClick={() => setMode("customer")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300",
              mode === "customer"
                ? "bg-gradient-to-r from-primary to-cyan-500 text-slate-950 shadow-glow-cyan font-bold"
                : "text-muted-foreground hover:text-white",
            )}
          >
            <User className="size-4" />
            Customer Login
          </button>
          <button
            type="button"
            onClick={() => setMode("admin")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300",
              mode === "admin"
                ? "bg-gradient-to-r from-accent to-indigo-500 text-white shadow-glow-violet font-bold"
                : "text-muted-foreground hover:text-white",
            )}
          >
            <ShieldCheck className="size-4" />
            Admin / Staff
          </button>
        </div>

        {/* Floating Glassmorphic Login Card */}
        <form
          onSubmit={submit}
          className="glass-panel space-y-5 rounded-2xl p-7 relative overflow-hidden"
        >
          {/* Top glowing line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-70" />

          {/* Admin role selector if in admin mode */}
          {mode === "admin" && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                Select Staff Role
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {ADMIN_ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setSelectedAdminRole(r.value)}
                    className={cn(
                      "rounded-xl border p-2.5 text-left transition-all",
                      selectedAdminRole === r.value
                        ? "border-accent bg-accent/20 text-white shadow-glow-violet ring-1 ring-accent"
                        : "border-slate-800 bg-slate-900/50 text-muted-foreground hover:border-slate-700",
                    )}
                  >
                    <p className="font-semibold text-xs text-foreground truncate">{r.label}</p>
                    <p className="text-[10px] text-cyan-400/90 truncate mt-0.5">{r.badge}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Email / Username */}
          <div className="space-y-2">
            <Label htmlFor="identifier">
              {mode === "customer" ? "Email Address" : "Staff Username / Email"}
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="identifier"
                type={mode === "customer" ? "email" : "text"}
                autoComplete={mode === "customer" ? "email" : "username"}
                placeholder={mode === "customer" ? "john@example.com" : "sarah.mgr@cinema.com"}
                className="pl-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 focus:ring-cyan-400/30 h-11"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                to="/forgot-password"
                className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                className="pl-10 pr-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 focus:ring-cyan-400/30 h-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                aria-label={showPwd ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember-me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="size-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-400/30"
            />
            <label
              htmlFor="remember-me"
              className="text-xs text-muted-foreground cursor-pointer select-none"
            >
              Keep me signed in on this device
            </label>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-11 bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold hover:opacity-95 shadow-glow-cyan gap-2"
            disabled={loading}
          >
            {loading ? (
              "Authenticating…"
            ) : mode === "customer" ? (
              <>
                <User className="size-4" /> Sign In to CineVerse <ArrowRight className="size-4" />
              </>
            ) : (
              <>
                <ShieldCheck className="size-4" /> Access Staff Console{" "}
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          {/* Registration link for customers */}
          {mode === "customer" && (
            <p className="text-center text-sm text-muted-foreground pt-2">
              New to CineVerse?{" "}
              <Link
                to="/register"
                className="font-semibold text-cyan-400 hover:text-cyan-300 underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          )}

          {/* Security notice for staff */}
          {mode === "admin" && (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300 ring-1 ring-amber-500/30">
              <Users className="mt-0.5 size-4 shrink-0" />
              <span>
                Staff portal is restricted to authorized cinema management and operations personnel.
              </span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
