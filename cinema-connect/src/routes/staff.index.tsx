import { useEffect, useState } from "react";
import { paymentService } from "@/services/api";
import { toast } from "sonner";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart2,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Film,
  LayoutGrid,
  LifeBuoy,
  Megaphone,
  ShieldCheck,
  Ticket,
  TrendingUp,
  Upload,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { formatLKR } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/staff/")({
  component: StaffOverview,
});

function StaffOverview() {
  const { movies, showtimes, halls, bookings, tickets, promotions, role, verifyPayment } = useApp();

  const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
  const [pendingSlips,setPendingSlips] = useState<{paymentId:number;bookingId:number|null;transactionReference:string;movieTitle:string;hallName:string;amount:number;slipUrl:string;createdAt:string;customerName:string}[]>([]);
  const [queueError,setQueueError] = useState("");
  const [queueVersion,setQueueVersion] = useState(0);
  const [reviewing,setReviewing] = useState<number|null>(null);
  useEffect(() => {
    let active=true;
    paymentService.pending().then((r:any) => {if(active){setPendingSlips(r.data);setQueueError("");}}).catch((e:any) => {if(active)setQueueError(e.message);});
    return () => {active=false;};
  },[bookings,queueVersion]);
  const review=async (id:number,status:string) => {
    setReviewing(id);
    if(await verifyPayment(id,status)){toast.success(status === "APPROVED" ? "Payment approved; access confirmed." : "Payment rejected.");setQueueVersion(v => v+1);}
    setReviewing(null);
  };
  const revenue = confirmedBookings.reduce((sum, b) => sum + b.total, 0);
  const openTickets = tickets.filter((t) => t.status !== "resolved").length;
  const seatCount = halls.reduce((sum, h) => sum + h.rows * h.cols, 0);

  // Simulated streaming analytics
  const activeStreamers = "Not tracked";
  const ticketsSoldToday = confirmedBookings
    .filter((b) => b.createdAt?.slice(0, 10) === new Date().toISOString().slice(0, 10))
    .reduce((n, b) => n + b.seats.length, 0);

  const summaryCards = [
    {
      label: "Total Gross Revenue",
      value: formatLKR(revenue),
      icon: TrendingUp,
      to: "/staff/showtimes" as const,
      color: "from-cyan-600 to-cyan-400",
      glow: "shadow-glow-cyan",
      sub: "From confirmed database bookings",
      subColor: "text-emerald-400",
    },
    {
      label: "Tickets Sold Today",
      value: ticketsSoldToday,
      icon: Ticket,
      to: "/staff/showtimes" as const,
      color: "from-violet-600 to-indigo-400",
      glow: "shadow-glow-violet",
      sub: `${confirmedBookings.length} confirmed bookings`,
      subColor: "text-slate-400",
    },
    {
      label: "Active Streamers",
      value: activeStreamers,
      icon: BarChart2,
      to: "/staff" as const,
      color: "from-emerald-600 to-green-400",
      glow: "",
      sub: "CineStream HD sessions",
      subColor: "text-slate-400",
    },
    {
      label: "Pending Slip Verifications",
      value: pendingSlips.length,
      icon: Upload,
      to: "/staff" as const,
      color:
        pendingSlips.length > 0 ? "from-amber-600 to-yellow-400" : "from-slate-600 to-slate-400",
      glow: pendingSlips.length > 0 ? "ring-1 ring-amber-500/40" : "",
      sub: pendingSlips.length > 0 ? "Requires counter review!" : "All clear",
      subColor: pendingSlips.length > 0 ? "text-amber-400" : "text-emerald-400",
    },
  ];

  const moduleCards = [
    {
      label: "Movies & Catalogue",
      value: movies.length,
      icon: Film,
      to: "/staff/movies" as const,
      desc: "Manage listings",
    },
    {
      label: "Show Schedule",
      value: showtimes.length,
      icon: CalendarClock,
      to: "/staff/showtimes" as const,
      desc: "Showtimes & halls",
    },
    {
      label: "Hall & Seat Layout",
      value: seatCount,
      icon: LayoutGrid,
      to: "/staff/halls" as const,
      desc: "Grid builder",
    },
    {
      label: "Promotions & Coupons",
      value: promotions.filter((p) => p.active).length,
      icon: Megaphone,
      to: "/staff/promotions" as const,
      desc: "Active promos",
    },
    {
      label: "Support Tickets",
      value: openTickets,
      icon: LifeBuoy,
      to: "/staff/tickets" as const,
      desc: "Open cases",
    },
  ];

  const roleInfo: Record<string, { label: string; color: string; access: string[] }> = {
    manager: {
      label: "Theatre Manager",
      color: "text-cyan-400 border-cyan-500/40 bg-cyan-950/30",
      access: ["Movies", "Showtimes", "Halls", "Promotions", "Staff & Reports"],
    },
    counter: {
      label: "Counter Staff",
      color: "text-amber-400 border-amber-500/40 bg-amber-950/30",
      access: ["Bank Slip Verification", "Booking Lookup", "Walk-in Ticketing"],
    },
    operations: {
      label: "Operations Staff",
      color: "text-violet-400 border-violet-500/40 bg-violet-950/30",
      access: ["Hall Maintenance", "Seat Management", "Show Scheduling"],
    },
  };

  const currentRole = roleInfo[role] ?? roleInfo["manager"]!;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="size-5 text-cyan-400" />
            <h1 className="font-display text-4xl tracking-wide">Staff Console</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Signed in as{" "}
            <Badge
              className={cn("capitalize border text-xs font-semibold ml-1", currentRole.color)}
            >
              {currentRole.label}
            </Badge>
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="size-3.5" />
          {new Date().toLocaleDateString("en-LK", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}{" "}
          · Operational Snapshot
        </div>
      </div>

      {/* Role Access Badge */}
      <div className={cn("rounded-xl border p-3.5 flex items-center gap-3", currentRole.color)}>
        <Users className="size-4 shrink-0" />
        <p className="text-xs">
          <strong>Your access level:</strong> {currentRole.access.join(" · ")}
        </p>
      </div>

      {/* Analytics Summary Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className={cn(
              "glass-card rounded-2xl border border-white/8 p-5 group relative overflow-hidden",
              card.glow,
            )}
          >
            {/* Gradient accent top bar */}
            <div
              className={cn(
                "absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r opacity-70",
                card.color,
              )}
            />

            <div
              className={cn(
                "inline-grid size-9 place-items-center rounded-xl bg-gradient-to-br p-2",
                card.color,
              )}
            >
              <card.icon className="size-4 text-white" />
            </div>
            <p className="mt-4 font-display text-4xl leading-none group-hover:text-cyan-300 transition-colors">
              {card.value}
            </p>
            <p className="mt-2 text-xs font-semibold text-foreground">{card.label}</p>
            <p className={cn("mt-1 text-[11px]", card.subColor)}>{card.sub}</p>
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-3"><Button variant="outline" onClick={() => setQueueVersion(v => v+1)}>Refresh payment queue</Button>{queueError && <p className="text-sm text-destructive">{queueError}</p>}</div>
      {/* Pending Slip Verification Panel */}
      {pendingSlips.length > 0 && (
        <div className="glass-panel rounded-2xl border border-amber-500/30 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="grid size-9 place-items-center rounded-xl bg-amber-500/20 border border-amber-500/30">
              <Building2 className="size-4 text-amber-400" />
            </div>
            <div>
              <h2 className="font-semibold text-amber-300">Pending Bank Slip Verifications</h2>
              <p className="text-xs text-muted-foreground">
                {pendingSlips.length} payment(s) awaiting confirmation (bookings and streaming)
              </p>
            </div>
          </div>
          <ul className="divide-y divide-white/5 space-y-1">
            {pendingSlips.map((b) => (
              <li key={b.paymentId} className="flex flex-wrap items-center gap-3 py-3">
                <span className="font-mono text-xs font-bold text-amber-300 shrink-0">
                  {b.transactionReference}
                </span>
                <span className="text-sm text-foreground truncate min-w-0 flex-1">{b.movieTitle} · {b.hallName} · {b.customerName}</span>
                <span className="text-xs text-muted-foreground">
                  {b.createdAt}
                </span>
                <span className="font-mono text-xs font-semibold text-white">
                  {formatLKR(b.amount)}
                </span>
                {b.slipUrl && (
                  <a href={b.slipUrl} download={`receipt-${b.paymentId}`} className="text-xs underline">
                    Download receipt
                  </a>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={reviewing !== null || !["manager","counter"].includes(role)}
                  onClick={() => void review(b.paymentId,"REJECTED")}
                >
                  Reject
                </Button>
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs gap-1.5"
                  disabled={reviewing !== null || !["manager","counter"].includes(role)}
                  onClick={() => void review(b.paymentId,"APPROVED")}
                >
                  <CheckCircle2 className="size-3" /> Verify
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Module Navigation Grid */}
      <div>
        <h2 className="font-display text-2xl tracking-wide mb-4">Management Modules</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {moduleCards.map((card) => (
            <Link
              key={card.label}
              to={card.to}
              className="glass-card rounded-2xl border border-white/8 p-5 flex flex-col items-start gap-3 group"
            >
              <card.icon className="size-5 text-primary group-hover:text-cyan-300 transition-colors" />
              <div>
                <p className="font-display text-3xl text-white leading-none group-hover:text-cyan-300 transition-colors">
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs font-semibold text-foreground">{card.label}</p>
                <p className="mt-0.5 text-[11px] text-cyan-400">{card.desc} →</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Today's Showtime Schedule */}
      <div className="glass-panel rounded-2xl p-5">
        <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide mb-4">
          <CalendarClock className="size-5 text-primary" /> Today's Screening Schedule
        </h2>
        <ul className="divide-y divide-white/5">
          {showtimes.slice(0, 7).map((show) => {
            const movie = movies.find((m) => m.id === show.movieId);
            const hall = halls.find((h) => h.id === show.hallId);
            return (
              <li key={show.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="w-16 font-display text-xl text-cyan-400 shrink-0">
                  {show.startTime}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-white">
                  {movie?.title ?? "Unassigned"}
                </span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {hall?.name} · {hall?.screenType}
                </span>
                <Badge variant="secondary" className="border-slate-700 font-mono shrink-0">
                  {formatLKR(show.price)}
                </Badge>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
