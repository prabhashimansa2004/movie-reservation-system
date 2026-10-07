import { useMemo } from "react";
import { Clapperboard, Download, MapPin, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatLKR, type Booking, type Movie } from "@/lib/mock-data";

/** Show a real database booking reference; do not display a decorative pseudo-QR. */
export function QrCode({ value, className }: { value: string; className?: string }) {
  return (
    <div className={cn("rounded-md border p-4 text-center", className)}>
      <p className="text-xs">Booking reference</p>
      <code>{value}</code>
    </div>
  );
}

export function ETicket({
  booking,
  movie,
  onDownload,
}: {
  booking: Booking;
  movie?: Movie | undefined;
  onDownload?: (() => void) | undefined;
}) {
  const statusTone =
    booking.status === "confirmed"
      ? "text-success"
      : booking.status === "used"
        ? "text-muted-foreground"
        : "text-destructive";

  return (
    <article className="surface-grain overflow-hidden rounded-xl border border-border shadow-panel">
      <header className="flex items-center justify-between border-b border-dashed border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <Clapperboard className="size-5 text-primary" />
          <span className="font-display text-xl tracking-widest">CINERESERVE</span>
        </div>
        <span className={cn("text-xs font-semibold uppercase tracking-widest", statusTone)}>
          {booking.status}
        </span>
      </header>

      <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Now showing</p>
            <h3 className="font-display text-3xl leading-tight">
              {movie?.title ?? "Feature Presentation"}
            </h3>
          </div>

          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">Date</dt>
              <dd className="font-semibold">{booking.date}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">Time</dt>
              <dd className="font-semibold">{booking.time}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">Hall</dt>
              <dd className="font-semibold">{booking.hall}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">Seats</dt>
              <dd className="font-semibold">{booking.seats.join(", ")}</dd>
            </div>
          </dl>

          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            {booking.theatre}
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 sm:border-l sm:border-dashed sm:border-border sm:pl-5">
          <QrCode value={booking.reference} className="w-36" />
          <p className="font-mono text-xs tracking-widest text-muted-foreground">
            {booking.reference}
          </p>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-border px-5 py-4">
        <p className="flex items-center gap-1.5 text-sm">
          <Ticket className="size-4 text-primary" />
          Booking total <span className="font-semibold">{formatLKR(booking.total)}</span>
        </p>
        <Button variant="outline" size="sm" onClick={onDownload}>
          <Download className="size-4" /> Save e-ticket
        </Button>
      </footer>
    </article>
  );
}
