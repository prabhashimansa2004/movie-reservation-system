import { bookingService, promotionService } from "@/services/api";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArmchairIcon, ArrowRight, CheckCircle2, MapPin, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SeatMap } from "@/components/SeatMap.tsx";
import { CheckoutTimer } from "@/components/CheckoutTimer";
import { CheckoutPayment } from "@/components/CheckoutPayment.tsx";
import { useApp } from "@/context/AppContext";
import { CATEGORY_PRICE, formatLKR, type Seat } from "@/lib/mock-data";

export const Route = createFileRoute("/book/$showtimeId")({
  head: () => ({ meta: [{ title: "Book Seats — CineVerse" }] }),
  component: BookingPage,
});

function BookingPage() {
  const { showtimeId } = Route.useParams();
  const { showtimes, movies, halls, addBooking, promotions } = useApp();
  const navigate = useNavigate();

  // Resolve the selected show and hall exclusively from database records.
  const showtime = showtimes.find((s) => s.id === showtimeId);
  const hall = showtime ? halls.find((h) => h.id === showtime.hallId) : null;
  const movie = showtime ? movies.find((m) => m.id === showtime.movieId) : null;

  // Default hall shape for DB halls (ensure rows/cols exist)
  const resolvedHall = hall ?? {
    id: "h1",
    name: "Main Hall",
    theatre: "CineVerse",
    rows: 8,
    cols: 12,
    screenType: "Standard",
  };

  const [selected, setSelected] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{
    code: string;
    off: number;
    type: "flat" | "percent";
    maxDiscount?: number | undefined;
  } | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [timerExpired, setTimerExpired] = useState(false);
  const [showPaymentHub, setShowPaymentHub] = useState(false);

  const [seats, setSeats] = useState<Seat[]>([]);
  useEffect(() => {
    setSelected([]);
    bookingService
      .getSeatMap(showtimeId)
      .then((r: any) =>
        setSeats(
          r.data.map((v: any) => ({
            id: String(v.id),
            row: v.row,
            number: Number(v.col),
            category: String(v.category).toLowerCase(),
            status: String(v.status).toLowerCase(),
            price: Number(v.price),
          })),
        ),
      )
      .catch((e: any) => toast.error(e.message));
  }, [showtimeId]);
  const seatById = useMemo(() => new Map(seats.map((s) => [s.id, s])), [seats]);

  if (!showtime || !movie) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-32 text-center">
        <p className="font-display text-3xl text-muted-foreground">Loading showtime\u2026</p>
        <p className="mt-2 text-sm text-muted-foreground">
          If this persists, this showtime may not exist.
        </p>
      </div>
    );
  }

  const toggle = (seat: Seat) => {
    if (timerExpired) {
      toast.error("Your session has expired. Please start over.");
      return;
    }
    setSelected((prev) => {
      if (prev.includes(seat.id)) return prev.filter((id) => id !== seat.id);
      if (prev.length >= 8) {
        toast.error("Maximum 8 seats per booking.");
        return prev;
      }
      return [...prev, seat.id];
    });
  };

  const subtotal = selected.reduce((sum, id) => {
    const seat = seatById.get(id);
    return sum + (seat ? (seat.price ?? 0) : 0);
  }, 0);

  const discount = applied
    ? Math.min(subtotal, applied.maxDiscount ?? Infinity, applied.type === "flat" ? applied.off : (subtotal * applied.off) / 100)
    : 0;
  const total = Math.max(0, subtotal - discount);

  // UC-06: Promo code validation with non-stackable error
  const applyCode = async () => {
    setCodeError(null);
    const trimmed = code.trim();
    if (!trimmed) return;

    if (applied) {
      setCodeError(
        `Promo codes cannot be stacked. Remove "${applied.code}" before applying another.`,
      );
      return;
    }

    try {
      const result=await promotionService.validateCode(trimmed);const promo=result.data;
      if(subtotal<Number(promo.minSpend)){setCodeError(`Minimum spend: ${formatLKR(Number(promo.minSpend))}`);return;}
      setApplied({code:promo.code,off:Number(promo.discount),type:promo.type==="fixed_amount"?"flat":"percent",maxDiscount:promo.maxDiscount==null?undefined:Number(promo.maxDiscount)});
    }catch(e:any){setCodeError(e.message);return;}
    setCode("");
    toast.success("Promotion validated. Final total is calculated by the server.");
  };

  const removePromo = () => {
    setApplied(null);
    setCodeError(null);
    setCode("");
  };

  const handleProceedToPayment = () => {
    if (selected.length === 0) {
      toast.error("Please select at least one seat.");
      return;
    }
    if (timerExpired) {
      toast.error("Your session has expired. Please re-select seats.");
      return;
    }
    setShowPaymentHub(true);
  };

  const handleFinalSuccess = async ({
    method,
    slipUrl,
    transactionReference,
  }: {
    method: "card" | "bank_slip";
    slipUrl?: string | undefined;
    transactionReference?: string | undefined;
  }) => {
    const reference = `CV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    if (
      !(await addBooking({
        id: `b${Date.now()}`,
        reference,
        movieId: movie.id,
        showtimeId: showtime.id,
        theatre: showtime.theatre,
        hall: resolvedHall.name,
        date: showtime.date,
        time: showtime.startTime,
        seats: [...selected].sort(),
        total,
        paymentMethod: method,
        slipUrl,
        promoCode: applied?.code,
        transactionReference,
        status: method === "card" ? "confirmed" : "pending_verification",
      }))
    )
      throw new Error("Booking was not saved. Please retry.");

    if (method === "card") {
      toast.success(
        "Booking saved. Card payment is a university demonstration; no money was charged.",
      );
    } else {
      toast.success("Receipt saved. Awaiting staff verification.");
    }
    navigate({ to: "/tickets" });
  };

  const handleTimerExpire = () => {
    setTimerExpired(true);
    setSelected([]);
    setShowPaymentHub(false);
    toast.error("Your checkout session has expired. Please select seats again.", {
      duration: 6000,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{movie.title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 text-cyan-400" /> {showtime.theatre} · {resolvedHall.name} ·{" "}
            {resolvedHall.screenType}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary" className="border-slate-700">
            {showtime.date}
          </Badge>
          <Badge className="bg-cyan-500 text-slate-950 font-bold">{showtime.startTime}</Badge>
        </div>
      </div>

      {/* Timer expiry banner */}
      {timerExpired && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <ArmchairIcon className="size-4 shrink-0" />
          Your checkout session has expired. Please re-select your seats to continue.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left Side: Seat Map OR Payment Hub */}
        <div className="glass-panel rounded-2xl p-6 relative">
          {!showPaymentHub ? (
            <SeatMap
              seats={seats}
              cols={resolvedHall.cols}
              selected={selected}
              onSeatClick={toggle}
            />
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <h2 className="font-display text-2xl tracking-wide">Checkout &amp; Payment</h2>
                  <p className="text-xs text-muted-foreground">
                    Selected seats:{" "}
                    <span className="font-mono text-cyan-300 font-semibold">
                      {selected
                        .map((id) => {
                          const s = seatById.get(id);
                          return s ? `${s.row}${s.number}` : id;
                        })
                        .join(", ")}
                    </span>
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPaymentHub(false)}
                  className="text-xs"
                >
                  ← Modify Seats
                </Button>
              </div>

              <CheckoutPayment
                totalAmount={total}
                onPaymentSuccess={handleFinalSuccess}
                bookingSummary={{
                  movieTitle: movie.title,
                  showDate: showtime.date,
                  showTime: showtime.startTime,
                  seats: selected.map((id) => {
                    const s = seatById.get(id);
                    return s ? `${s.row}${s.number}` : id;
                  }),
                  hallName: resolvedHall.name,
                  theatreName: showtime.theatre,
                }}
              />
            </div>
          )}
        </div>

        {/* Right Side: Booking Summary Aside */}
        <aside className="glass-panel h-fit space-y-4 rounded-2xl p-6 lg:sticky lg:top-24">
          <h2 className="flex items-center gap-2 font-display text-2xl text-cyan-300">
            <ArmchairIcon className="size-5 text-primary" /> Booking Summary
          </h2>

          {/* UC-05: 10-minute hold timer */}
          {!timerExpired && selected.length > 0 && (
            <CheckoutTimer durationSeconds={600} onExpire={handleTimerExpire} />
          )}

          {selected.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {timerExpired
                ? "Hold expired. Select seats again."
                : "Tap seats on the map to add them to your cart."}
            </p>
          ) : (
            <ul className="space-y-2 text-sm max-h-44 overflow-y-auto pr-1">
              {[...selected].sort().map((id) => {
                const seat = seatById.get(id);
                if (!seat) return null;
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between rounded-lg bg-slate-900/60 px-3 py-2"
                  >
                    <span>
                      <span className="font-semibold text-white">
                        {seat.row}
                        {seat.number}
                      </span>{" "}
                      <span className="text-[10px] uppercase font-bold text-cyan-400">
                        ({seat.category})
                      </span>
                    </span>
                    <span className="font-mono">{formatLKR(seat.price ?? 0)}</span>
                  </li>
                );
              })}
            </ul>
          )}

          <Separator className="bg-white/10" />

          {/* Promo Code Input */}
          <div className="space-y-2">
            {applied ? (
              <div className="flex items-center justify-between rounded-xl bg-emerald-950/40 border border-emerald-500/30 px-3 py-2 text-xs">
                <span className="font-medium text-emerald-400">
                  <Tag className="mr-1 inline size-3" />
                  {applied.code} applied — saved {formatLKR(discount)}
                </span>
                <button
                  type="button"
                  onClick={removePromo}
                  aria-label="Remove promo code"
                  className="ml-2 text-muted-foreground hover:text-white"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <Input
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setCodeError(null);
                    }}
                    placeholder="Coupon code"
                    className="bg-slate-950/70 border-slate-700 h-9 text-xs font-mono uppercase"
                  />
                  <Button variant="outline" size="sm" onClick={applyCode} className="text-xs">
                    <Tag className="size-3.5" /> Apply
                  </Button>
                </div>
                {codeError && (
                  <p role="alert" className="text-xs text-destructive">
                    {codeError}
                  </p>
                )}
              </div>
            )}
          </div>

          <Separator className="bg-white/10" />

          {/* Price Breakdown */}
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <dt>Subtotal</dt>
              <dd className="font-mono">{formatLKR(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-emerald-400">
              <dt>Discount</dt>
              <dd className="font-mono">-{formatLKR(discount)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
              <dt>Total</dt>
              <dd className="font-mono text-cyan-300">{formatLKR(total)}</dd>
            </div>
          </dl>

          {!showPaymentHub ? (
            <Button
              className="w-full h-11 bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold shadow-glow-cyan"
              onClick={handleProceedToPayment}
              disabled={selected.length === 0 || timerExpired}
            >
              Proceed to Payment <ArrowRight className="size-4" />
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 justify-center">
              <CheckCircle2 className="size-3.5" /> Complete payment on the left panel
            </div>
          )}

          <p className="text-center text-[11px] text-muted-foreground">
            Seat availability is checked when you confirm the booking.
          </p>
        </aside>
      </div>
    </div>
  );
}
