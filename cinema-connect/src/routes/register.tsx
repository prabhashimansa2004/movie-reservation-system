import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  Film,
  Mail,
  Lock,
  Phone,
  User,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create CineVerse Account — Free Registration" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RegisterPage,
});

const ALL_GENRES = [
  "Sci-Fi",
  "Action",
  "Drama",
  "Thriller",
  "Animation",
  "Adventure",
  "Horror",
  "Comedy",
];

function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(["Sci-Fi", "Action"]);
  const [loading, setLoading] = useState(false);

  const toggleGenre = (g: string) => {
    setSelectedGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const passwordStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"];
  const strengthColor = ["", "bg-destructive", "bg-warning", "bg-amber-400", "bg-emerald-400"];
  const pwdScore = passwordStrength();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !password) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    if (pwdScore < 2) {
      toast.error("Please choose a stronger password.");
      return;
    }

    setLoading(true);
    try {
      await authService.registerCustomer({
        name: fullName.trim(),
        email: email.trim(),
        password,
        phoneNumber: phone.trim(),
        preferredGenres: selectedGenres.join(","),
      });
      toast.success("Account created successfully! Welcome to CineVerse.");
      navigate({ to: "/login" });
    } catch (e: any) {
      toast.error(e.message || "Registration failed. Your account was not created.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16 overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-cyan-500/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="w-full max-w-lg relative z-10">
        {/* CineVerse Logo */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="relative grid size-16 place-items-center rounded-2xl bg-gradient-to-tr from-accent to-primary p-0.5 shadow-glow-cyan">
            <div className="grid size-full place-items-center rounded-[14px] bg-[#0B0F17]">
              <Film className="size-8 text-primary" />
            </div>
          </div>
          <h1 className="font-display text-4xl tracking-wider bg-gradient-to-r from-white via-cyan-100 to-primary bg-clip-text text-transparent">
            Join CineVerse
          </h1>
          <p className="text-sm text-muted-foreground">
            Experience cinema tickets, 4K streaming, and personalized recommendations.
          </p>
        </div>

        <form onSubmit={submit} className="glass-panel space-y-5 rounded-2xl p-7 relative">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="full-name">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="full-name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                className="pl-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="reg-email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="pl-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+94 77 123 4567"
                  className="pl-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="reg-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="reg-password"
                  type={showPwd ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min. 8 chars"
                  className="pl-10 pr-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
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

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="confirm"
                  type={showPwd ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  className={cn(
                    "pl-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11",
                    confirm && (confirm === password ? "border-emerald-500" : "border-destructive"),
                  )}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Password strength indicator */}
          {password.length > 0 && (
            <div className="space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-all",
                      pwdScore >= level ? strengthColor[pwdScore] : "bg-slate-800",
                    )}
                  />
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Password Strength:{" "}
                <span className="font-semibold text-foreground">{strengthLabel[pwdScore]}</span>
              </p>
            </div>
          )}

          {/* Preferred Genres */}
          <div className="space-y-2 pt-1">
            <Label className="text-xs text-muted-foreground">
              Select Preferred Genres{" "}
              <span className="text-cyan-400">(for personalized AI suggestions)</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {ALL_GENRES.map((g) => {
                const active = selectedGenres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGenre(g)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                      active
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-glow-cyan"
                        : "border-slate-800 bg-slate-950/60 text-muted-foreground hover:border-slate-700 hover:text-white",
                    )}
                  >
                    {active && <Check className="size-3 text-cyan-400" />}
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold shadow-glow-cyan gap-2"
            disabled={loading}
          >
            {loading ? (
              "Creating Account…"
            ) : (
              <>
                Create Free Account <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground pt-1">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-semibold text-cyan-400 hover:text-cyan-300 underline-offset-4 hover:underline"
            >
              Sign in to your account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
