import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Pencil, Plus, Trash2, TriangleAlert, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/AppContext";
import { formatLKR, type Showtime } from "@/lib/mock-data";

export const Route = createFileRoute("/staff/showtimes")({
  component: StaffShowtimes,
});

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

const addMinutes = (time: string, mins: number) => {
  const [h, m] = time.split(":").map(Number);
  const total = (h ?? 0) * 60 + (m ?? 0) + mins;
  const hh = String(Math.floor(total / 60) % 24).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
};

function StaffShowtimes() {
  const { movies, halls, showtimes, saveShowtime, deleteShowtime } = useApp();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [endOverride, setEndOverride] = useState<string | null>(null);
  const [movieId, setMovieId] = useState(movies[0]?.id ?? "");
  const [hallId, setHallId] = useState(halls[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("18:30");
  const [price, setPrice] = useState(950);

  const movie = movies.find((m) => m.id === movieId);
  const hall = halls.find((h) => h.id === hallId);

  // UC-03: Auto-calculate End Time = Start Time + Movie Duration + 15 min Cleaning Buffer
  const duration = movie?.durationMins ?? 120;
  const cleaningBufferMins = 15;
  const endTime = endOverride ?? addMinutes(startTime, duration + cleaningBufferMins);

  // UC-03: Real-time visual overlap detection
  const overlapClash = useMemo(() => {
    if (!hallId || !date || !startTime || !endTime) return null;
    const startMin = toMinutes(startTime);
    const endMin = toMinutes(endTime);

    return (
      showtimes.find(
        (s) =>
          s.id !== editingId && s.status !== "CANCELLED" &&
          s.hallId === hallId &&
          s.date === date &&
          startMin < toMinutes(s.endTime) &&
          endMin > toMinutes(s.startTime),
      ) ?? null
    );
  }, [showtimes, hallId, date, startTime, endTime, editingId]);

  const schedule = async () => {
    if (!movie || !hall || saving) return;
    if (!date || !startTime || !endTime || toMinutes(endTime) <= toMinutes(startTime) || !Number.isFinite(price) || price <= 0) { toast.error("Enter a date, a positive price, and an end time after the start on the same day."); return; }
    if (overlapClash) {
      toast.error(
        `Schedule clash: Overlaps existing show (${overlapClash.startTime}–${overlapClash.endTime})`,
      );
      return;
    }
    const showtime: Showtime = {
      id: editingId ?? `s${Date.now()}`,
      movieId,
      hallId,
      theatre: hall.theatre,
      date,
      startTime,
      endTime,
      price,
    };
    setSaving(true);
    const result = await saveShowtime(showtime);
    setSaving(false);
    if (!result.ok) {
      toast.error(result.reason ?? "That slot clashes with another screening.");
      return;
    }
    setEditingId(null); setEndOverride(null);
    toast.success(`${movie.title} saved in ${hall.name} at ${startTime}`);
  };

  const sorted = [...showtimes].sort((a, b) =>
    `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
  );

  return (
    <div>
      <h1 className="font-display text-4xl">Show scheduling</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Module 1 · Assign films to halls. End time is automatically computed with a 15-minute
        cleaning &amp; changeover buffer to visually prevent hall scheduling conflicts.
      </p>

      <div className="mt-8 grid gap-8 xl:grid-cols-[380px_1fr]">
        <div className="h-fit rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <CalendarClock className="size-5 text-primary" /> {editingId ? "Edit screening" : "New screening"}
          </h2>
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label>Movie</Label>
              <Select value={movieId} onValueChange={v => {setMovieId(v);setEndOverride(null);}}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a movie" />
                </SelectTrigger>
                <SelectContent>
                  {movies.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.title} ({m.durationMins}m)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Hall / screen</Label>
              <Select value={hallId} onValueChange={setHallId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a hall" />
                </SelectTrigger>
                <SelectContent>
                  {halls.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      {h.name} · {h.theatre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="start">Start</Label>
                <Input
                  id="start"
                  type="time"
                  value={startTime}
                  onChange={(e) => {setStartTime(e.target.value);setEndOverride(null);}}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="end">End time (including cleaning)</Label><Input id="end" type="time" value={endTime} onChange={e => setEndOverride(e.target.value)} />
              <Label htmlFor="price">Base ticket price (LKR)</Label>
              <Input
                id="price"
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
              />
            </div>

            {/* UC-03: Auto-calculated End Time formula display */}
            <div className="rounded-lg border border-border bg-muted/60 p-3 text-xs space-y-1">
              <div className="flex justify-between font-medium text-foreground">
                <span>Calculated End Time:</span>
                <span className="font-mono text-primary font-bold">{endTime}</span>
              </div>
              <p className="text-muted-foreground">
                Formula: {startTime} + {duration}m runtime + 15m cleaning buffer
              </p>
            </div>

            {/* UC-03: Real-time visual overlap feedback */}
            {overlapClash ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive">
                <XCircle className="mt-0.5 size-4 shrink-0" />
                <div>
                  <strong>Schedule Clash Detected!</strong>
                  <p>
                    Overlaps with existing showtime ({overlapClash.startTime}–{overlapClash.endTime}
                    ) in {hall?.name}.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-success">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Slot available — no hall scheduling conflicts.</span>
              </div>
            )}

            <Button
              className="w-full"
              onClick={schedule}
              disabled={saving || !movie || !hall || Boolean(overlapClash)}
            >
              <Plus className="size-4" /> {saving ? "Saving…" : editingId ? "Save changes" : "Schedule show"}
            </Button>
            {editingId && <Button variant="ghost" disabled={saving} onClick={() => {setEditingId(null);setEndOverride(null);}}>Cancel edit</Button>}
            <p className="text-xs text-muted-foreground">Shows with bookings cannot be rescheduled. Prices scale the hall’s seat tiers.</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {sorted.map((show) => {
              const m = movies.find((x) => x.id === show.movieId);
              const h = halls.find((x) => x.id === show.hallId);
              return (
                <li key={show.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="w-24">
                    <p className="font-display text-xl text-primary">{show.startTime}</p>
                    <p className="text-xs text-muted-foreground">{show.date}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{m?.title ?? "Unknown movie"}</p>
                    <p className="text-xs text-muted-foreground">
                      {h?.name} · {show.theatre} · ends {show.endTime}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" aria-label="Edit showtime" onClick={() => {setEditingId(show.id);setMovieId(show.movieId);setHallId(show.hallId);setDate(show.date);setStartTime(show.startTime);setEndOverride(show.endTime);setPrice(show.price);window.scrollTo({top:0,behavior:"smooth"});}}><Pencil className="size-4" /></Button>
                  <Badge variant="secondary">{formatLKR(show.price)}</Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete showtime"
                    onClick={async () => {
                      if (!(await deleteShowtime(show.id))) return;
                      toast.success("Screening removed");
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
