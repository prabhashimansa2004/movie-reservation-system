import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarX2, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ETicket } from "@/components/ETicket";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/tickets")({
  head: () => ({
    meta: [
      { title: "My Bookings & QR E-Tickets | CineReserve" },
      {
        name: "description",
        content:
          "View upcoming reservations, scan your QR e-ticket at the hall entrance and review past cinema bookings.",
      },
      { property: "og:title", content: "My Bookings & QR E-Tickets" },
      {
        property: "og:description",
        content: "Upcoming reservations, QR e-tickets and full booking history.",
      },
    ],
  }),
  component: TicketsPage,
});

function TicketsPage() {
  const { bookings, movies, cancelBooking } = useApp();
  const upcoming = bookings.filter((b) => b.status === "confirmed");
  const past = bookings.filter((b) => b.status !== "confirmed");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-4xl">My bookings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Present the QR code at the hall entrance — no counter queue needed.
      </p>

      <Tabs defaultValue="upcoming" className="mt-8">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="history">History ({past.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-6 space-y-6">
          {upcoming.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <Ticket className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">No upcoming reservations.</p>
              <Button asChild className="mt-4">
                <Link to="/">Browse movies</Link>
              </Button>
            </div>
          ) : (
            upcoming.map((booking) => (
              <div key={booking.id} className="space-y-2">
                <ETicket
                  booking={booking}
                  movie={movies.find((m) => m.id === booking.movieId)}
                  onDownload={() => window.print()}
                />
                <div className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      if (!(await cancelBooking(booking.id))) return;
                      toast.success("Reservation cancelled");
                    }}
                  >
                    <CalendarX2 className="size-4" /> Cancel reservation
                  </Button>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-6 space-y-6">
          {past.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
              Nothing in your history yet.
            </p>
          ) : (
            past.map((booking) => (
              <ETicket
                key={booking.id}
                booking={booking}
                movie={movies.find((m) => m.id === booking.movieId)}
                onDownload={() => window.print()}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
