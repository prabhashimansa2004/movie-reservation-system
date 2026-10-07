import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Film,
  LayoutDashboard,
  LogIn,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp, type Role } from "@/context/AppContext";

const NAV = [
  { to: "/", label: "Movies & Cinema" },
  { to: "/stream", label: "CineStream" },
  { to: "/tickets", label: "My Bookings" },
  { to: "/support", label: "Help Center" },
];

const ROLES: { value: Role; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "manager", label: "Theatre Manager" },
  { value: "counter", label: "Counter Staff" },
  { value: "operations", label: "Operations" },
  { value: "support", label: "Support Staff" },
];

export function Navbar() {
  const { role, user, logout } = useApp();
  const [open, setOpen] = useState(false);

  const isStaff = role !== "customer";

  const links = (onClick?: () => void) =>
    NAV.map((item) => (
      <Link
        key={item.to}
        to={item.to}
        onClick={onClick}
        activeOptions={{ exact: item.to === "/" }}
        activeProps={{ className: "text-primary font-semibold" }}
        className="text-sm font-medium text-muted-foreground transition-all hover:text-foreground hover:scale-105"
      >
        {item.label}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B0F17]/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        {/* CineVerse Glowing Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-tr from-accent to-primary p-0.5 shadow-glow-cyan transition-transform group-hover:scale-105">
            <div className="grid size-full place-items-center rounded-[10px] bg-[#0B0F17]">
              <Film className="size-5 text-primary group-hover:text-accent transition-colors" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-2xl tracking-[0.16em] bg-gradient-to-r from-white via-cyan-200 to-primary bg-clip-text text-transparent">
              CINEVERSE
            </span>
          </div>
        </Link>

        <div className="hidden items-center gap-6 md:flex pl-4">{links()}</div>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden sm:inline text-xs">
            {user.id ? ROLES.find((r) => r.value === role)?.label : "Guest"}
          </span>
          {user.id && (
            <Button size="sm" variant="ghost" onClick={() => void logout()}>
              Sign out
            </Button>
          )}

          {/* Staff Console CTA if Staff */}
          {isStaff ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex gap-1.5 border-primary/50 text-primary bg-primary/10 hover:bg-primary/20 shadow-glow-cyan"
            >
              <Link to="/staff">
                <LayoutDashboard className="size-4" /> Staff Hub
              </Link>
            </Button>
          ) : (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex gap-1.5 text-xs text-muted-foreground hover:text-white"
            >
              <Link to="/login">
                <LogIn className="size-3.5 text-primary" /> Sign In
              </Link>
            </Button>
          )}

          {/* User Profile */}
          <Button
            asChild
            size="icon"
            variant="ghost"
            className="rounded-full border border-white/10 hover:border-primary/50 hover:bg-primary/10"
            aria-label="Profile"
            title={user.name}
          >
            <Link to="/profile">
              <User className="size-4 text-cyan-400" />
            </Link>
          </Button>

          {/* Mobile Navigation Drawer */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost" className="md:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-[#0B0F17] border-slate-800">
              <SheetTitle className="font-display text-xl tracking-widest text-primary flex items-center gap-2">
                <Sparkles className="size-4 text-accent" /> CINEVERSE
              </SheetTitle>
              <div className="mt-6 flex flex-col gap-4">
                {links(() => setOpen(false))}
                <div className="border-t border-border pt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Portals &amp; Auth
                  </p>
                  <div className="flex flex-col gap-2">
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md p-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <LogIn className="size-4 text-primary" /> Customer / Staff Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md p-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <UserPlus className="size-4 text-accent" /> Register Free Account
                    </Link>
                    {isStaff && (
                      <Link
                        to="/staff"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 rounded-md p-2 text-sm font-medium text-primary hover:bg-primary/10"
                      >
                        <ShieldCheck className="size-4" /> Staff Console
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
