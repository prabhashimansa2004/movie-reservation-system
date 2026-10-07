import { Link } from "@tanstack/react-router";
import { Film, Heart, Shield, Sparkles } from "lucide-react";

const MODULES = [
  { label: "Cinema & Tickets", to: "/" },
  { label: "CineStream HD", to: "/stream" },
  { label: "My Bookings & QR", to: "/tickets" },
  { label: "Help & Support", to: "/support" },
  { label: "Staff Console", to: "/staff" },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#070A10]/90 backdrop-blur-xl relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none blur-3xl" />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4 relative z-10">
        <div className="sm:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="grid size-8 place-items-center rounded-lg bg-gradient-to-tr from-accent to-primary p-0.5 shadow-glow-cyan">
              <div className="grid size-full place-items-center rounded-[6px] bg-[#0B0F17]">
                <Film className="size-4 text-primary" />
              </div>
            </div>
            <span className="font-display text-2xl tracking-[0.16em] bg-gradient-to-r from-white via-cyan-200 to-primary bg-clip-text text-transparent">
              CINEVERSE
            </span>
          </div>
          <p className="mt-4 max-w-md text-sm text-muted-foreground leading-relaxed">
            The next-generation cinema reservation, premium on-demand streaming, and intelligent
            theatre management platform. Built for SE2030 Software Engineering.
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs text-cyan-400">
            <Sparkles className="size-3.5" /> Mind-Blowing Cinematic Experience
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-foreground flex items-center gap-1.5">
            <Shield className="size-3.5 text-accent" /> Platform
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {MODULES.map((m) => (
              <li key={m.to}>
                <Link to={m.to} className="text-muted-foreground hover:text-cyan-400 transition-colors">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-foreground">
            Architecture
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-cyan-400" /> React 19 + TanStack Router
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-violet-400" /> Tailwind CSS + Glassmorphism
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-emerald-400" /> Spring Boot 3 + Spring JDBC
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-amber-400" /> MySQL 8.0 / Pessimistic Locking
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} CineVerse Cinema &amp; Stream. All rights reserved.
      </div>
    </footer>
  );
}
