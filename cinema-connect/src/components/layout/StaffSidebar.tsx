import { Link } from "@tanstack/react-router";
import {
  Film,
  Gauge,
  LayoutGrid,
  LifeBuoy,
  Megaphone,
  CalendarClock,
} from "lucide-react";

const ITEMS = [
  { to: "/staff", label: "Overview", icon: Gauge, exact: true, owner: "All staff" },
  { to: "/staff/movies", label: "Movies", icon: Film, exact: false, owner: "Module 1" },
  { to: "/staff/showtimes", label: "Show scheduling", icon: CalendarClock, exact: false, owner: "Module 1" },
  { to: "/staff/halls", label: "Halls & seats", icon: LayoutGrid, exact: false, owner: "Module 2" },
  { to: "/staff/promotions", label: "Promotions", icon: Megaphone, exact: false, owner: "Module 6" },
  { to: "/staff/tickets", label: "Support queue", icon: LifeBuoy, exact: false, owner: "Module 6" },
] as const;

export function StaffSidebar() {
  return (
    <aside className="lg:sticky lg:top-20 lg:h-fit">
      <nav className="flex gap-2 overflow-x-auto rounded-xl border border-sidebar-border bg-sidebar p-2 lg:w-60 lg:flex-col lg:overflow-visible">
        {ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            activeProps={{
              className: "bg-sidebar-primary text-sidebar-primary-foreground",
            }}
            className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
          >
            <item.icon className="size-4" />
            <span className="whitespace-nowrap">{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
