import { theatreService } from "@/services/api";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { LayoutGrid, Pencil, Plus, Trash2 } from "lucide-react";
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
import { SeatMap } from "@/components/SeatMap.tsx";
import { useApp } from "@/context/AppContext";
import { type Hall, type Seat, type SeatCategory, type SeatStatus } from "@/lib/mock-data";

export const Route = createFileRoute("/staff/halls")({
  component: StaffHalls,
});

type Brush = { kind: "category"; value: SeatCategory } | { kind: "status"; value: SeatStatus };

const BRUSHES: { label: string; brush: Brush }[] = [
  { label: "Regular", brush: { kind: "category", value: "regular" } },
  { label: "Premium", brush: { kind: "category", value: "premium" } },
  { label: "VIP", brush: { kind: "category", value: "vip" } },
  { label: "Available", brush: { kind: "status", value: "available" } },
  { label: "Reserved", brush: { kind: "status", value: "reserved" } },
  { label: "Maintenance", brush: { kind: "status", value: "maintenance" } },
];

function StaffHalls() {
  const { halls, theatres, saveHall, deleteHall } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedHallId, setSelectedHallId] = useState(halls[0]?.id ?? "");
  const [brushIndex, setBrushIndex] = useState(0);
  const [overrides, setOverrides] = useState<Record<string, Partial<Seat>>>({});

  const [draft, setDraft] = useState<Omit<Hall, "id">>({
    name: "",
    theatre: "",
    rows: 8,
    cols: 12,
    screenType: "2D Digital",
  });

  const hall = halls.find((h) => h.id === selectedHallId) ?? halls[0];

  const [seats, setSeats] = useState<Seat[]>([]);
  useEffect(() => {
    if (!hall) {
      setSeats([]);
      return;
    }
    theatreService
      .getLayout(hall.id)
      .then((r: any) => setSeats(r.data.map((v: any) => ({ ...v, id: String(v.id) }))))
      .catch((e: any) => toast.error(e.message));
  }, [hall?.id, hall?.rows, hall?.cols]);
  const paint = async (seat: Seat) => {
    if (!hall) return;
    const brush = BRUSHES[brushIndex]?.brush;
    if (!brush) return;
    const next = { ...seat, [brush.kind]: brush.value };
    try {
      await theatreService.saveLayout(hall.id, [next]);
      setSeats((prev) => prev.map((v) => (v.id === next.id ? next : v)));
      toast.success("Seat saved");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const createHall = async () => {
    if (!draft.name.trim()) {
      toast.error("Give the hall a name.");
      return;
    }
    if (saving) return;
    if (!Number.isInteger(draft.rows) || !Number.isInteger(draft.cols) || draft.rows < 1 || draft.rows > 26 || draft.cols < 1 || draft.cols > 40) { toast.error("Use 1–26 rows and 1–40 seats per row."); return; }
    const id = editingId ?? `h${Date.now()}`;
    setSaving(true);
    const saved = await saveHall({ ...draft, id });
    setSaving(false);
    if (!saved) return;
    setEditingId(null);

    setDraft({ ...draft, name: "" });
    toast.success(`${draft.name} saved with ${draft.rows * draft.cols} seats`);
  };

  const counts = seats.reduce<Record<string, number>>((acc, seat) => {
    acc[seat.category] = (acc[seat.category] ?? 0) + 1;
    if (seat.status !== "available") acc[seat.status] = (acc[seat.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <h1 className="font-display text-4xl">Theatre & seat management</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Module 2 · Create halls, size the grid, then paint seat categories and status flags directly
        on the layout.
      </p>

      <div className="mt-8 grid gap-8 xl:grid-cols-[340px_1fr]">
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-2xl">
              <LayoutGrid className="size-5 text-primary" /> {editingId ? "Edit hall" : "New hall"}
            </h2>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hall-name">Hall name</Label>
                <Input
                  id="hall-name"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Hall 3 — Dolby"
                />
              </div>
              <div className="space-y-2">
                <Label>Theatre</Label>
                <Select
                  value={draft.theatre}
                  onValueChange={(v) => setDraft({ ...draft, theatre: v, theatreId: theatres.find(t => t.name === v)!.id })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {theatres.map(({ name: t }) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rows">Rows</Label>
                  <Input
                    id="rows"
                    type="number"
                    min={1}
                    max={26}
                    value={draft.rows}
                    onChange={(e) => setDraft({ ...draft, rows: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cols">Seats per row</Label>
                  <Input
                    id="cols"
                    type="number"
                    min={1}
                    max={40}
                    value={draft.cols}
                    onChange={(e) => setDraft({ ...draft, cols: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="screen">Screen type</Label>
                <Input
                  id="screen"
                  value={draft.screenType}
                  onChange={(e) => setDraft({ ...draft, screenType: e.target.value })}
                />
              </div>
              <p className="text-xs text-muted-foreground">Capacity: {draft.rows * draft.cols} seats. For halls with shows, only name and screen type can change.</p>
              <Button className="w-full" disabled={saving} onClick={createHall}>
                <Plus className="size-4" /> {saving ? "Saving…" : editingId ? "Save changes" : "Create hall"}
              </Button>
              {editingId && <Button variant="ghost" onClick={() => {setEditingId(null);setDraft({name:"",theatre:"",rows:8,cols:12,screenType:"2D Digital"});}}>Cancel edit</Button>}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-display text-2xl">Halls</h2>
            <ul className="mt-3 space-y-2">
              {halls.map((h) => (
                <li key={h.id} className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedHallId(h.id)}
                    className={`min-w-0 flex-1 rounded-lg border p-3 text-left transition-colors ${
                      h.id === hall?.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <p className="truncate text-sm font-medium">{h.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {h.theatre} · {h.rows}×{h.cols} · {h.screenType}
                    </p>
                  </button>
                  <Button size="icon" variant="ghost" aria-label={`Edit ${h.name}`} onClick={() => {setEditingId(h.id);setDraft({...h});window.scrollTo({top:0,behavior:"smooth"});}}><Pencil className="size-4" /></Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${h.name}`}
                    onClick={async () => {
                      if (!(await deleteHall(h.id))) return;
                      toast.success(`${h.name} deleted`);
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          {hall ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl">{hall.name}</h2>
                  <p className="text-xs text-muted-foreground">
                    {hall.theatre} · {hall.rows * hall.cols} seats
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["regular", "premium", "vip", "reserved", "maintenance"] as const).map((k) => (
                    <Badge key={k} variant="outline" className="capitalize">
                      {k}: {counts[k] ?? 0}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {BRUSHES.map((b, i) => (
                  <Button
                    key={b.label}
                    size="sm"
                    variant={i === brushIndex ? "default" : "outline"}
                    onClick={() => setBrushIndex(i)}
                  >
                    {b.label}
                  </Button>
                ))}
              </div>

              <div className="mt-6">
                <SeatMap
                  seats={seats}
                  cols={hall.cols}
                  mode="design"
                  onSeatClick={paint}
                  screenLabel={`${hall.screenType.toUpperCase()} SCREEN`}
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Create a hall to start designing.</p>
          )}
        </div>
      </div>
    </div>
  );
}
