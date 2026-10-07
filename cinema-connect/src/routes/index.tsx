import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Flame,
  Monitor,
  Play,
  Search,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Tv2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MoviePoster } from "@/components/MoviePoster";
import { PersonalizedRecommendationsSection } from "@/components/PersonalizedRecommendationsSection";
import { useApp } from "@/context/AppContext";
import { GENRES, LANGUAGES, type Movie } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CineVerse — Book Cinema Tickets & Stream 4K Films" },
      {
        name: "description",
        content:
          "CineVerse lets you browse blockbuster movies, reserve IMAX and Dolby seats with a live seat map, and stream premium 4K content at home.",
      },
      { property: "og:title", content: "CineVerse Cinema & Stream" },
      {
        property: "og:description",
        content:
          "The ultimate cinematic experience — book seats, stream movies, and download for offline viewing.",
      },
    ],
  }),
  component: BrowsePage,
});

// ─── Hero Carousel ───────────────────────────────────────────────────────────

const HERO_DETAILS: Record<string, { tagline: string; badge: string }> = {
  m1: { tagline: "An epic sci-fi odyssey from Denis Villeneuve", badge: "IMAX Now Showing" },
  m2: { tagline: "Nolan's masterwork. The bomb. The man. The legacy.", badge: "Dolby Atmos" },
  m3: { tagline: "Dream within a dream. Reality is a construct.", badge: "CineStream 4K" },
  m4: { tagline: "Beyond the stars. Beyond love. Beyond time.", badge: "CineStream 4K" },
  m5: { tagline: "Every spider-person has a story. Miles has all of them.", badge: "4DX Motion" },
  m6: { tagline: "Return to Pandora — a world reborn beneath the ocean.", badge: "IMAX 3D" },
};

function HeroCarousel({ movies }: { movies: Movie[] }) {
  const heroMovies = useMemo(
    () => [...movies].sort((a, b) => b.popularity - a.popularity).slice(0, 5),
    [movies],
  );
  const [idx, setIdx] = useState(0);
  const current = heroMovies[idx] ?? movies[0] ?? null;
  const extra = (current && HERO_DETAILS[current.id]) ?? {
    tagline: current?.synopsis || "",
    badge: "Now Showing",
  };

  // Auto-advance every 6 seconds
  useEffect(() => {
    if (heroMovies.length <= 1) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % heroMovies.length), 6000);
    return () => clearInterval(id);
  }, [heroMovies.length]);

  if (!current) return null;

  return (
    <section className="relative overflow-hidden" style={{ height: "min(70vh, 640px)" }}>
      {/* Background Backdrop */}
      <div
        key={current.id}
        className="absolute inset-0 transition-all duration-700"
        style={{
          backgroundImage: `url(${current.backdropUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
        }}
      />
      {/* Multi-layer gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F17] via-[#0B0F17]/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-transparent to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F17]/30 to-transparent" />

      {/* Content */}
      <div className="relative z-10 flex h-full items-end pb-16 px-4">
        <div className="mx-auto w-full max-w-7xl">
          <div className="max-w-xl space-y-4">
            <div className="flex items-center gap-2">
              <Badge className="bg-primary text-slate-950 font-bold text-xs">{extra.badge}</Badge>
              <Badge variant="outline" className="border-white/20 text-white/80 text-xs">
                {current.certificate} · {current.durationMins} min
              </Badge>
              <span className="flex items-center gap-1 text-xs text-amber-400 font-bold">
                <Star className="size-3 fill-amber-400" /> {current.rating}
              </span>
            </div>

            <h1
              className="font-display leading-[0.92]"
              style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)" }}
            >
              {current.title}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">{extra.tagline}</p>

            <p className="text-xs text-slate-400">
              {current.director || "CineVerse Premiere"} ·{" "}
              {Array.isArray(current.cast) ? current.cast.slice(0, 3).join(", ") : ""}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                asChild
                className="bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold shadow-glow-cyan gap-2"
              >
                <Link to="/movies/$movieId" params={{ movieId: current.id }}>
                  <Play className="size-4" /> Book Seats
                </Link>
              </Button>
              {current.streamable && (
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 bg-white/10 backdrop-blur text-white hover:bg-white/20 gap-2"
                >
                  <Link to="/watch/$movieId" params={{ movieId: current.id }}>
                    <Monitor className="size-4" /> Stream Now
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Carousel Dots & Arrows */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {heroMovies.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIdx(i)}
            className={cn(
              "rounded-full transition-all duration-300",
              i === idx
                ? "w-8 h-1.5 bg-cyan-400 shadow-glow-cyan"
                : "size-1.5 bg-white/30 hover:bg-white/60",
            )}
          />
        ))}
      </div>

      <button
        type="button"
        aria-label="Previous movie"
        onClick={() => setIdx((i) => (i - 1 + heroMovies.length) % heroMovies.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-full border border-white/20 bg-slate-950/60 text-white backdrop-blur hover:bg-slate-900/80 z-20"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        aria-label="Next movie"
        onClick={() => setIdx((i) => (i + 1) % heroMovies.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-full border border-white/20 bg-slate-950/60 text-white backdrop-blur hover:bg-slate-900/80 z-20"
      >
        <ChevronRight className="size-5" />
      </button>
    </section>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const ANY = "any";

function BrowsePage() {
  const { movies, showtimes, promotions, theatres } = useApp();
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState(ANY);
  const [language, setLanguage] = useState(ANY);
  const [theatre, setTheatre] = useState(ANY);
  const [slot, setSlot] = useState(ANY);
  const [viewMode, setViewMode] = useState<"cinema" | "stream">("cinema");

  const banners = promotions.filter((p) => p.active && p.banner);

  const filtered = useMemo(() => {
    return movies.filter((movie) => {
      if (viewMode === "stream" && !movie.streamable) return false;
      if (query && !movie.title.toLowerCase().includes(query.toLowerCase())) return false;
      if (genre !== ANY && genre !== "All" && movie.genre !== genre) return false;
      if (language !== ANY && movie.language !== language) return false;

      const shows = showtimes.filter((s) => s.movieId === movie.id);
      if (theatre !== ANY && !shows.some((s) => s.theatre === theatre)) return false;
      if (slot !== ANY) {
        const match = shows.some((s) => {
          const hour = Number(s.startTime.split(":")[0]);
          if (slot === "morning") return hour < 12;
          if (slot === "afternoon") return hour >= 12 && hour < 17;
          return hour >= 17;
        });
        if (!match) return false;
      }
      return true;
    });
  }, [movies, showtimes, query, genre, language, theatre, slot, viewMode]);

  const trending = useMemo(
    () => [...movies].sort((a, b) => b.popularity - a.popularity).slice(0, 4),
    [movies],
  );

  const reset = () => {
    setQuery("");
    setGenre(ANY);
    setLanguage(ANY);
    setTheatre(ANY);
    setSlot(ANY);
  };

  return (
    <div>
      {/* ── Cinematic Hero Carousel ── */}
      <HeroCarousel movies={movies} />

      {/* ── Promo Banners ── */}
      {banners.length > 0 && (
        <div className="border-y border-cyan-500/20 bg-cyan-950/20 py-3">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center gap-4 px-4">
            <Sparkles className="size-4 text-cyan-400 shrink-0" />
            {banners.map((promo) => (
              <div key={promo.id} className="flex items-center gap-2 text-sm">
                <Tag className="size-3.5 text-cyan-400" />
                <span className="font-semibold text-foreground">{promo.title}</span>
                <code className="rounded-md border border-cyan-500/30 bg-cyan-950/60 px-2 py-0.5 font-mono text-xs text-cyan-300">
                  {promo.code}
                </code>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-10 space-y-12">
        {/* ── Cinema vs Stream Toggle ── */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h2 className="font-display text-3xl tracking-wide">What's Playing</h2>
          <div className="flex rounded-xl border border-white/10 bg-slate-900/70 p-1 backdrop-blur">
            <button
              type="button"
              onClick={() => setViewMode("cinema")}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all",
                viewMode === "cinema"
                  ? "bg-gradient-to-r from-primary to-cyan-500 text-slate-950 shadow-glow-cyan"
                  : "text-muted-foreground hover:text-white",
              )}
            >
              <Flame className="size-4" /> Now Showing
            </button>
            <button
              type="button"
              onClick={() => setViewMode("stream")}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all",
                viewMode === "stream"
                  ? "bg-gradient-to-r from-accent to-indigo-500 text-white shadow-glow-violet"
                  : "text-muted-foreground hover:text-white",
              )}
            >
              <Tv2 className="size-4" /> Stream Online
            </button>
          </div>
        </div>

        {/* ── Genre Chip Filter Row ── */}
        <div className="flex flex-wrap gap-2 -mt-6">
          {GENRES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenre(g === "All" ? ANY : g)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                (g === "All" && genre === ANY) || genre === g
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-glow-cyan"
                  : "border-slate-800 bg-slate-950/60 text-muted-foreground hover:text-white hover:border-slate-700",
              )}
            >
              {g}
            </button>
          ))}
        </div>

        {/* ── Search & Filter Bar ── */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold mb-4">
            <Filter className="size-4 text-primary" /> Advanced Filters
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movie title…"
                className="pl-10 bg-slate-950/70 border-slate-700 h-10"
                aria-label="Search by movie title"
              />
            </div>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="bg-slate-950/70 border-slate-700 h-10">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value={ANY}>All Languages</SelectItem>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={theatre} onValueChange={setTheatre}>
              <SelectTrigger className="bg-slate-950/70 border-slate-700 h-10">
                <SelectValue placeholder="Theatre" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value={ANY}>All Theatres</SelectItem>
                {theatres.map(({ name: t }) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={slot} onValueChange={setSlot}>
              <SelectTrigger className="bg-slate-950/70 border-slate-700 h-10">
                <SelectValue placeholder="Showtime" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value={ANY}>Any Time</SelectItem>
                <SelectItem value="morning">Morning (before 12:00)</SelectItem>
                <SelectItem value="afternoon">Afternoon (12:00 – 17:00)</SelectItem>
                <SelectItem value="evening">Evening (after 17:00)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing <span className="font-bold text-foreground">{filtered.length}</span> of{" "}
              {movies.length} titles
            </span>
            <Button variant="ghost" size="sm" onClick={reset} className="text-xs">
              Reset all filters
            </Button>
          </div>
        </div>

        {/* ── Movie Grid ── */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-24 text-center">
            <Search className="mb-4 size-10 text-muted-foreground/50" />
            <p className="text-sm font-medium text-muted-foreground">
              No titles match your filters.
            </p>
            <Button variant="ghost" size="sm" className="mt-3 text-cyan-400" onClick={reset}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((movie) => {
              const shows = showtimes.filter((s) => s.movieId === movie.id);
              return (
                <Link
                  key={movie.id}
                  to="/movies/$movieId"
                  params={{ movieId: movie.id }}
                  className="group glass-card rounded-xl p-2"
                >
                  <div className="relative overflow-hidden rounded-lg">
                    <MoviePoster
                      movie={movie}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* Streamable badge */}
                    {movie.streamable && (
                      <span className="absolute top-2 left-2 rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-glow-violet">
                        4K
                      </span>
                    )}
                    {/* Popularity badge */}
                    {movie.popularity >= 95 && (
                      <span className="absolute top-2 right-2 flex items-center gap-0.5 rounded-full bg-amber-500/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                        <Flame className="size-2.5" /> HOT
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 px-1">
                    <p className="truncate text-sm font-semibold text-white">{movie.title}</p>
                    <div className="mt-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-amber-400">
                        <Star className="size-3 fill-amber-400" /> {movie.rating}
                      </span>
                      <span className="text-muted-foreground">{movie.durationMins} min</span>
                    </div>
                    <p className="mt-1 text-[10px] text-cyan-400">
                      {shows.length} showtime{shows.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* ── DYNAMIC MULTI-TIERED PERSONALIZED RECOMMENDATIONS ── */}
        {/* Completely replaces static Trending section with real-time AI signal shelves */}
        <PersonalizedRecommendationsSection
          user={undefined}
          onBookMovie={(m: any) => {
            window.location.href = `/movies/${m.movieId ?? m.id}`;
          }}
          onStreamMovie={(m: any) => {
            window.location.href = `/watch/${m.movieId ?? m.id}`;
          }}
          allMovies={movies.map((m) => ({
            id: m.id,
            movieId: m.id,
            title: m.title,
            genre: m.genre,
            duration: `${m.durationMins}m`,
            durationMinutes: m.durationMins,
            poster: m.posterUrl,
            posterUrl: m.posterUrl,
            backdrop: m.backdropUrl,
            backdropUrl: m.backdropUrl,
            rating: m.rating,
            averageRating: m.rating,
            description: m.synopsis,
            reason: `Top recommendation based on your genre preferences`,
            isStreamable: m.streamable,
          }))}
        />
      </div>
    </div>
  );
}
