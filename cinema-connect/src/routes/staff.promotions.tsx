import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/AppContext";
import type { Promotion } from "@/lib/mock-data";

export const Route = createFileRoute("/staff/promotions")({
  component: StaffPromotions,
});

const today = () => new Date().toISOString().slice(0, 10);

function StaffPromotions() {
  const { promotions, savePromotion, deletePromotion } = useApp();
  const [draft, setDraft] = useState<Omit<Promotion, "id">>({
    code: "",
    title: "",
    discount: 10,
    type: "percentage",
    active: true,
    banner: false,
    isStackable: false,
    startsOn: today(),
    endsOn: today(),
  });

  const create = async () => {
    if (!draft.code.trim() || !draft.title.trim()) {
      toast.error("A promo code and title are required.");
      return;
    }
    if (
      !(await savePromotion({
        ...draft,
        code: draft.code.trim().toUpperCase(),
        id: `p${Date.now()}`,
      }))
    )
      return;
    setDraft({ ...draft, code: "", title: "" });
    toast.success("Promotion created");
  };

  return (
    <div>
      <h1 className="font-display text-4xl">Promotions & banners</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Module 6 · Create discount codes, toggle their availability and choose which ones appear as
        site banners.
      </p>

      <div className="mt-8 grid gap-8 xl:grid-cols-[360px_1fr]">
        <div className="h-fit rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <Megaphone className="size-5 text-primary" /> New promotion
          </h2>
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Promo code</Label>
              <Input
                id="code"
                value={draft.code}
                onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })}
                placeholder="WEEKEND20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="promo-title">Title</Label>
              <Input
                id="promo-title"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Weekend 20% off"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discount">Discount</Label>
                <Input
                  id="discount"
                  type="number"
                  value={draft.discount}
                  onChange={(e) => setDraft({ ...draft, discount: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={draft.type}
                  onValueChange={(v) => setDraft({ ...draft, type: v as Promotion["type"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="flat">Flat (LKR)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="starts">Starts</Label>
                <Input
                  id="starts"
                  type="date"
                  value={draft.startsOn}
                  onChange={(e) => setDraft({ ...draft, startsOn: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ends">Ends</Label>
                <Input
                  id="ends"
                  type="date"
                  value={draft.endsOn}
                  onChange={(e) => setDraft({ ...draft, endsOn: e.target.value })}
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label htmlFor="banner">Show as site banner</Label>
              <Switch
                id="banner"
                checked={draft.banner}
                onCheckedChange={(v) => setDraft({ ...draft, banner: v })}
              />
            </div>
            <Button className="w-full" onClick={create}>
              <Plus className="size-4" /> Create promotion
            </Button>
          </div>
        </div>

        <ul className="space-y-3">
          {promotions.map((promo) => (
            <li key={promo.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-2xl">{promo.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <code className="font-mono text-primary">{promo.code}</code> ·{" "}
                    {promo.type === "percentage"
                      ? `${promo.discount}% off`
                      : `Rs. ${promo.discount} off`}{" "}
                    · {promo.startsOn} → {promo.endsOn}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {promo.banner && <Badge variant="secondary">Banner</Badge>}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {promo.active ? "Active" : "Paused"}
                    </span>
                    <Switch
                      checked={promo.active}
                      aria-label={`Toggle ${promo.code}`}
                      onCheckedChange={(v) => void savePromotion({ ...promo, active: v })}
                    />
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${promo.code}`}
                    onClick={async () => {
                      if (!(await deletePromotion(promo.id))) return;
                      toast.success("Promotion deleted");
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
