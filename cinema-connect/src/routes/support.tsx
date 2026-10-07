import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircleHelp, LifeBuoy, Send, Tag } from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/AppContext";
import { faqs, type SupportTicket } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Help Centre, Support Tickets & Offers | CineReserve" },
      {
        name: "description",
        content:
          "Browse frequently asked questions, raise a support ticket and track its status, and see current CineReserve promotions.",
      },
      { property: "og:title", content: "Help Centre & Support | CineReserve" },
      {
        property: "og:description",
        content: "FAQs, support ticket tracking and current ticket offers.",
      },
    ],
  }),
  component: SupportPage,
});

const STATUS_LABEL: Record<SupportTicket["status"], string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
};

const STATUS_TONE: Record<SupportTicket["status"], string> = {
  open: "border-warning/60 text-warning",
  in_progress: "border-primary/60 text-primary",
  resolved: "border-success/60 text-success",
};

function SupportPage() {
  const { tickets, addTicket, editTicket, deleteTicket, user, promotions } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer=setInterval(() => setNow(Date.now()),1000);return () => clearInterval(timer); }, []);
  const canEdit = (t: SupportTicket) => t.userId === user.id && (t.editUntil ?? 0) > now;
  const reset = () => {setEditingId(null);setSubject("");setMessage("");};
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Ticketing");
  const [priority, setPriority] = useState<SupportTicket["priority"]>("medium");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Add a subject and describe the issue.");
      return;
    }
    if (saving) return;
    if (editingId && !tickets.some(t => t.id===editingId && canEdit(t))) { toast.error("The 30-minute editing period has ended."); return; }
    setSaving(true);
    const details={subject:subject.trim(),category,priority,message:message.trim()};
    const saved=editingId ? await editTicket(editingId,details) : await addTicket({...details,id:`t${Date.now()}`,status:"open",createdAt:""});
    setSaving(false);
    if (!saved) return;
    toast.success(editingId ? "Ticket updated" : "Support ticket submitted.");
    reset();
  };

  const activePromos = promotions.filter((p) => p.active);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl">Help & support</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Answers to common questions, plus a direct line to our support staff.
      </p>

      {activePromos.length > 0 && (
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {activePromos.map((promo) => (
            <div
              key={promo.id}
              className="flex items-center gap-3 rounded-lg border border-primary/40 bg-primary/10 p-4"
            >
              <Tag className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{promo.title}</p>
                <p className="text-xs text-muted-foreground">
                  Code <code className="font-mono text-primary">{promo.code}</code> · valid until{" "}
                  {promo.endsOn}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <section className="mt-12">
        <h2 className="flex items-center gap-2 font-display text-3xl">
          <CircleHelp className="size-6 text-primary" /> Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="mt-4">
          {faqs.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`}>
              <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="flex items-center gap-2 font-display text-3xl">
            <LifeBuoy className="size-6 text-primary" /> {editingId ? "Edit ticket" : "Raise a ticket"}
          </h2>
          <form
            onSubmit={submit}
            className="mt-4 space-y-4 rounded-xl border border-border bg-card p-5"
          >
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Short summary of the issue"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Ticketing", "Payments", "Streaming", "Account", "Other"].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as SupportTicket["priority"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Describe the issue</Label>
              <Textarea
                id="message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Include your booking reference if relevant"
              />
            </div>
            <Button type="submit" className="w-full" disabled={saving || Boolean(editingId && !tickets.some(t => t.id === editingId && canEdit(t)))}>
              <Send className="size-4" /> {saving ? "Saving…" : editingId ? "Save changes" : "Submit ticket"}
            </Button>
            {editingId && <Button type="button" variant="ghost" onClick={reset}>Cancel edit</Button>}
            <p className="text-xs text-muted-foreground">You can edit during the first 30 minutes. Deletion remains available afterwards.</p>
          </form>
        </section>

        <section>
          <h2 className="font-display text-3xl">Ticket status</h2>
          <ul className="mt-4 space-y-3">
            {tickets.map((ticket) => (
              <li key={ticket.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{ticket.subject}</p>
                  <Badge variant="outline" className={cn(STATUS_TONE[ticket.status])}>
                    {STATUS_LABEL[ticket.status]}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  #{ticket.id.toUpperCase()} · {ticket.category} · {ticket.priority} priority ·{" "}
                  {ticket.createdAt}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">{ticket.message}</p>
                {ticket.userId === user.id && <div className="mt-3 flex gap-2 items-center">
                  <Button size="sm" variant="outline" disabled={!canEdit(ticket)} onClick={() => {setEditingId(ticket.id);setSubject(ticket.subject);setCategory(ticket.category);setPriority(ticket.priority);setMessage(ticket.message);}}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={async () => {if(!window.confirm("Delete this support ticket and its replies?"))return;if(await deleteTicket(ticket.id)){if(editingId===ticket.id)reset();toast.success("Ticket deleted");}}}>Delete</Button>
                  <span className="text-xs text-muted-foreground">{canEdit(ticket) ? `${Math.ceil(((ticket.editUntil ?? 0)-now)/60000)} min left to edit` : "Editing period ended"}</span>
                </div>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
