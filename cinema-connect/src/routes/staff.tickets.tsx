import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/AppContext";
import type { SupportTicket } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/staff/tickets")({
  component: StaffTickets,
});

const STATUSES: SupportTicket["status"][] = ["open", "in_progress", "resolved"];

const LABEL: Record<SupportTicket["status"], string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
};

const TONE: Record<SupportTicket["priority"], string> = {
  low: "border-border text-muted-foreground",
  medium: "border-primary/60 text-primary",
  high: "border-destructive/60 text-destructive",
};

function StaffTickets() {
  const { tickets, setTicketStatus } = useApp();
  const [filter, setFilter] = useState<"all" | SupportTicket["status"]>("all");

  const visible = tickets.filter((t) => filter === "all" || t.status === filter);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Support queue</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Module 6 · Triage customer tickets and move them through to resolution.
          </p>
        </div>
        <div className="flex gap-2">
          {(["all", ...STATUSES] as const).map((s) => (
            <Button
              key={s}
              size="sm"
              variant={filter === s ? "default" : "outline"}
              onClick={() => setFilter(s)}
            >
              {s === "all" ? "All" : LABEL[s]}
            </Button>
          ))}
        </div>
      </div>

      <ul className="mt-8 space-y-3">
        {visible.map((ticket) => (
          <li key={ticket.id} className="rounded-xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{ticket.subject}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  #{ticket.id.toUpperCase()} · {ticket.category} · raised {ticket.createdAt}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className={cn("capitalize", TONE[ticket.priority])}>
                  {ticket.priority}
                </Badge>
                <Select
                  value={ticket.status}
                  onValueChange={async (v) => {
                    if (!(await setTicketStatus(ticket.id, v as SupportTicket["status"]))) return;
                    toast.success(`Ticket marked ${LABEL[v as SupportTicket["status"]]}`);
                  }}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {LABEL[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{ticket.message}</p>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No tickets in this state.
          </li>
        )}
      </ul>
    </div>
  );
}
