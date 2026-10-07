import { createFileRoute, Outlet, Link } from "@tanstack/react-router";
import { ShieldAlert, LogIn } from "lucide-react";
import { StaffSidebar } from "@/components/layout/StaffSidebar";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/staff")({
  head: () => ({
    meta: [
      { title: "Staff Console | CineVerse Cinema & Stream" },
      {
        name: "description",
        content:
          "Theatre manager and operations console for movies, show scheduling, hall layouts, promotions, slip verification and the support queue.",
      },
      { property: "og:title", content: "Staff Console | CineVerse" },
      {
        property: "og:description",
        content: "Manage movies, showtimes, halls, promotions and support tickets.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffLayout,
});

function StaffLayout() {
  const { role } = useApp();

  // Role guard: Customer role is blocked from admin console
  if (role === "customer") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
        <div className="max-w-md text-center rounded-xl border border-border bg-card p-8 shadow-panel">
          <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/30">
            <ShieldAlert className="size-8" />
          </div>
          <h1 className="font-display text-2xl">Staff Access Required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The staff console is restricted to Theatre Managers, Counter Staff, and Operations
            teams.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
            <Button asChild>
              <Link to="/login">
                <LogIn className="size-4" /> Staff Sign In
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl gap-8 px-4 py-8 lg:flex">
      <StaffSidebar />
      <div className="min-w-0 flex-1 pt-6 lg:pt-0">
        <Outlet />
      </div>
    </div>
  );
}
