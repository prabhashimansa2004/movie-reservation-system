import { useEffect, useRef, useState } from "react";
import { Timer, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckoutTimerProps {
  /** Duration in seconds. Default: 600 (10 minutes). */
  durationSeconds?: number;
  /** Called when the timer hits zero. */
  onExpire?: () => void;
  className?: string;
}

/**
 * UC-05 – Temporary seat lock countdown bar.
 * Displays a visual progress bar that drains over the session window.
 * At ≤ 2 min the bar turns amber; at ≤ 1 min it turns red and pulses.
 * On expiry `onExpire` is called so the parent can release the seats.
 */
export function CheckoutTimer({
  durationSeconds = 600,
  onExpire,
  className,
}: CheckoutTimerProps) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    setRemaining(durationSeconds);
  }, [durationSeconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onExpireRef.current?.();
      return;
    }
    const id = window.setInterval(() => {
      setRemaining((r) => {
        const next = r - 1;
        if (next <= 0) {
          window.clearInterval(id);
          onExpireRef.current?.();
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [remaining]);

  const pct = (remaining / durationSeconds) * 100;
  const mins = Math.floor(remaining / 60);
  const secs = String(remaining % 60).padStart(2, "0");

  const isWarning = remaining <= 120 && remaining > 60;
  const isCritical = remaining <= 60;

  const barColor = isCritical
    ? "bg-destructive"
    : isWarning
      ? "bg-amber-400"
      : "bg-primary";

  const textColor = isCritical
    ? "text-destructive"
    : isWarning
      ? "text-amber-400"
      : "text-primary";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Timer className="size-3.5" />
          Seats held for
        </span>
        <span
          className={cn(
            "font-mono text-sm font-semibold tabular-nums transition-colors",
            textColor,
            isCritical && "animate-pulse",
          )}
        >
          {mins}:{secs}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-1000 ease-linear",
            barColor,
            isCritical && "animate-pulse",
          )}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={remaining}
          aria-valuemin={0}
          aria-valuemax={durationSeconds}
          aria-label={`${mins}:${secs} remaining to complete booking`}
        />
      </div>

      {isCritical && (
        <p className="flex items-center gap-1.5 text-xs text-destructive">
          <AlertTriangle className="size-3.5 shrink-0" />
          Under 1 minute left — complete payment now or your seats will be
          released.
        </p>
      )}
      {isWarning && (
        <p className="text-xs text-amber-400">
          Under 2 minutes left to complete your booking.
        </p>
      )}
    </div>
  );
}
