import { authService } from "@/services/api";
import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  Film,
  Mail,
  KeyRound,
  Lock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Timer,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [{ title: "Reset Password — CineVerse" }, { name: "robots", content: "noindex" }],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  // OTP Countdown timer
  useEffect(() => {
    if (step !== 2) return;
    if (timer > 0) {
      const id = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(id);
    } else {
      setCanResend(true);
    }
    return undefined;
  }, [step, timer]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your registered email address.");
      return;
    }
    setLoading(true);
    try {
      const result = await authService.requestReset(email.trim());
      setStep(2);
      setTimer(60);
      setCanResend(false);
      toast.info(`Local demo code: ${result.data.otpPreview}. No email was sent.`, {
        duration: 20000,
      });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // Auto-focus next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const fullOtp = otp.join("");
    if (fullOtp.length < 6) {
      toast.error("Please enter the complete 6-digit OTP code.");
      return;
    }
    setStep(3); // The server verifies this code together with the new password.
  };

  const handleResendOtp = async () => {
    try {
      const result = await authService.requestReset(email.trim());
      setTimer(60);
      setCanResend(false);
      toast.info(`Local demo code: ${result.data.otpPreview}`, { duration: 20000 });
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  // Password strength calculation
  const getPasswordStrength = () => {
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;
    return score;
  };

  const pwdScore = getPasswordStrength();
  const strengthLabel = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
  const strengthColor = [
    "bg-destructive",
    "bg-destructive",
    "bg-warning",
    "bg-cyan-400",
    "bg-success",
  ];

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (pwdScore < 2) {
      toast.error("Please choose a stronger password.");
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword({ email: email.trim(), otpCode: otp.join(""), newPassword });
      toast.success("Password updated in the database.");
      navigate({ to: "/login" });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16 overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[300px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* CineVerse Header */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="relative grid size-14 place-items-center rounded-2xl bg-gradient-to-tr from-accent to-primary p-0.5 shadow-glow-cyan">
            <div className="grid size-full place-items-center rounded-[12px] bg-[#0B0F17]">
              <KeyRound className="size-6 text-primary" />
            </div>
          </div>
          <h1 className="font-display text-3xl tracking-wider">Account Recovery</h1>
          <p className="text-sm text-muted-foreground">
            {step === 1 && "Enter your email to receive a password reset code."}
            {step === 2 && "Enter the 6-digit OTP sent to your email."}
            {step === 3 && "Create a secure new password for your CineVerse account."}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                step === s
                  ? "w-8 bg-cyan-400 shadow-glow-cyan"
                  : step > s
                    ? "w-4 bg-emerald-500"
                    : "w-4 bg-slate-800",
              )}
            />
          ))}
        </div>

        {/* Glassmorphic Form Card */}
        <div className="glass-panel rounded-2xl p-7 relative">
          {/* STEP 1: Request Email Reset */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">Registered Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="john@example.com"
                    className="pl-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold shadow-glow-cyan"
                disabled={loading}
              >
                {loading ? "Sending Code…" : "Send Verification Code"}
              </Button>
            </form>
          )}

          {/* STEP 2: OTP Verification */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="space-y-2 text-center">
                <Label className="text-xs text-muted-foreground">
                  Verification Code sent to <span className="text-cyan-400">{email}</span>
                </Label>
                <div className="flex justify-center gap-2 pt-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      className="size-11 text-center font-mono text-lg font-bold rounded-xl border border-slate-700 bg-slate-950/80 text-cyan-300 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50 outline-none"
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                <span className="flex items-center gap-1">
                  <Timer className="size-3.5" />
                  {timer > 0 ? `Expires in 00:${String(timer).padStart(2, "0")}` : "Code expired"}
                </span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={!canResend}
                  className={cn(
                    "font-semibold transition-colors",
                    canResend
                      ? "text-cyan-400 hover:text-cyan-300"
                      : "text-slate-600 cursor-not-allowed",
                  )}
                >
                  Resend OTP
                </button>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold shadow-glow-cyan"
                disabled={loading}
              >
                {loading ? "Verifying…" : "Verify & Continue"}
              </Button>
            </form>
          )}

          {/* STEP 3: Set New Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="new-password"
                    type={showPwd ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    className="pl-10 pr-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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

                {/* Password strength meter */}
                {newPassword.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={cn(
                            "h-1 flex-1 rounded-full transition-all duration-300",
                            pwdScore >= level ? strengthColor[pwdScore] : "bg-slate-800",
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Strength:{" "}
                      <span className="font-semibold text-foreground">
                        {strengthLabel[pwdScore]}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-new-password">Confirm New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="confirm-new-password"
                    type={showPwd ? "text" : "password"}
                    placeholder="Re-enter new password"
                    className={cn(
                      "pl-10 bg-slate-950/60 border-slate-700/60 focus:border-cyan-400 h-11",
                      confirmPassword &&
                        (confirmPassword === newPassword
                          ? "border-emerald-500"
                          : "border-destructive"),
                    )}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold shadow-glow-cyan"
                disabled={loading}
              >
                {loading ? "Updating Password…" : "Save New Password"}
              </Button>
            </form>
          )}

          {/* Back to sign in link */}
          <div className="mt-6 border-t border-white/5 pt-4 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-cyan-400 transition-colors"
            >
              <ArrowLeft className="size-3.5" /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
