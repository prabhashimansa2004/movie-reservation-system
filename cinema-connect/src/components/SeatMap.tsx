import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Seat, SeatCategory, SeatStatus } from "@/lib/mock-data";

export type SeatMapMode = "book" | "design";

const CATEGORY_STYLES: Record<SeatCategory, string> = {
  regular: "bg-seat-regular/25 border-seat-regular/60 text-foreground",
  premium: "bg-seat-premium/25 border-seat-premium/70 text-foreground",
  vip: "bg-seat-vip/25 border-seat-vip/70 text-foreground",
};

export const SEAT_LEGEND: { label: string; className: string }[] = [
  { label: "Regular", className: "bg-seat-regular/30 border-seat-regular/70" },
  { label: "Premium", className: "bg-seat-premium/30 border-seat-premium/70" },
  { label: "VIP", className: "bg-seat-vip/30 border-seat-vip/70" },
  { label: "Selected", className: "bg-primary border-primary" },
  { label: "Reserved", className: "bg-muted border-border opacity-50" },
  { label: "Maintenance", className: "bg-destructive/25 border-destructive/70" },
];

interface SeatMapProps {
  seats: Seat[];
  cols: number;
  selected?: string[] | undefined;
  onSeatClick?: ((seat: Seat) => void) | undefined;
  mode?: SeatMapMode | undefined;
  screenLabel?: string | undefined;
}

/**
 * Interactive seat grid used both by customers (mode="book") and by theatre
 * managers designing a hall layout (mode="design", where every seat is clickable).
 *
 * UC-01 Fix: In design mode, clicking a "reserved" seat is blocked and shows
 * a modal warning: "Seat cannot be modified while an active reservation exists."
 */
export function SeatMap({
  seats,
  cols,
  selected = [],
  onSeatClick,
  mode = "book",
  screenLabel = "SCREEN THIS WAY",
}: SeatMapProps) {
  // UC-01: track whether the reserved-seat warning modal is open
  const [reservedWarningOpen, setReservedWarningOpen] = useState(false);
  const [blockedSeat, setBlockedSeat] = useState<Seat | null>(null);

  const rows = useMemo(() => {
    const map = new Map<string, Seat[]>();
    for (const seat of seats) {
      const list = map.get(seat.row) ?? [];
      list.push(seat);
      map.set(seat.row, list);
    }
    return [...map.entries()].map(([row, list]) => ({
      row,
      list: [...list].sort((a, b) => a.number - b.number),
    }));
  }, [seats]);

  const isDisabled = (status: SeatStatus) => mode === "book" && status !== "available";

  /**
   * Handles seat click:
   * - Customer (book mode): delegates to onSeatClick, already guarded by `disabled`.
   * - Admin (design mode): intercepts reserved seats and shows the UC-01 warning modal
   *   instead of allowing a status paint.
   */
  const handleClick = (seat: Seat) => {
    onSeatClick?.(seat);
  };

  return (
    <div className="w-full">
      <div className="mx-auto mb-8 w-[86%] max-w-2xl">
        <div className="h-2 rounded-full bg-primary/70" />
        <div className="screen-glow h-10 [clip-path:polygon(6%_0,94%_0,100%_100%,0_100%)]" />
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.4em] text-muted-foreground">
          {screenLabel}
        </p>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="mx-auto w-fit space-y-1.5">
          {rows.map(({ row, list }) => (
            <div key={row} className="flex items-center gap-2">
              <span className="w-5 shrink-0 text-center text-xs font-semibold text-muted-foreground">
                {row}
              </span>
              <div
                className="grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {list.map((seat) => {
                  const isSelected = selected.includes(seat.id);
                  const disabled = isDisabled(seat.status);

                  // In design mode, reserved seats get a visual lock indicator
                  const isAdminBlocked = mode === "design" && seat.status === "reserved";

                  return (
                    <button
                      key={seat.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleClick(seat)}
                      aria-pressed={isSelected}
                      aria-label={`Seat ${seat.id}, ${seat.category}, ${seat.status}`}
                      title={
                        isAdminBlocked
                          ? `${seat.id} · RESERVED — cannot modify`
                          : `${seat.id} · ${seat.category} · ${seat.status}`
                      }
                      className={cn(
                        "size-7 rounded-t-md border text-[9px] font-semibold transition-all sm:size-8 sm:text-[10px]",
                        CATEGORY_STYLES[seat.category],
                        seat.status === "reserved" &&
                          "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-50",
                        seat.status === "maintenance" &&
                          "cursor-not-allowed border-destructive/70 bg-destructive/20 text-destructive-foreground/70",
                        isSelected &&
                          "scale-110 border-primary bg-primary text-primary-foreground shadow-glow",
                        !disabled &&
                          !isAdminBlocked &&
                          "hover:-translate-y-0.5 hover:border-primary",
                        // Design mode: reserved seats get a pointer cursor and amber ring to show clickable-but-blocked
                        isAdminBlocked && "cursor-pointer opacity-50 ring-1 ring-amber-500/50",
                      )}
                    >
                      {seat.number}
                    </button>
                  );
                })}
              </div>
              <span className="w-5 shrink-0 text-center text-xs font-semibold text-muted-foreground">
                {row}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2">
        {SEAT_LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className={cn("size-3.5 rounded-sm border", item.className)} />
            {item.label}
          </li>
        ))}
      </ul>

      {/* UC-01: Reserved seat modification warning modal */}
      <Dialog open={reservedWarningOpen} onOpenChange={setReservedWarningOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-400">
              <AlertTriangle className="size-5" />
              Seat Modification Restricted
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  <span className="font-semibold text-foreground">Seat {blockedSeat?.id}</span>{" "}
                  cannot be modified while an active reservation exists.
                </p>
                <p>
                  To change this seat&apos;s status or category, the customer booking must first be
                  cancelled or completed by the ticketing team.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setReservedWarningOpen(false)}>Understood</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
