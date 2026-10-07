import { mediaUrl, trailerEmbedUrl } from "@/lib/media-url";
import { movieService } from "@/services/api";
import { mapMovie } from "@/context/AppContext";
import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Clock,
  Globe,
  Info,
  MessageSquarePlus,
  Pencil,
  Play,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MoviePoster } from "@/components/MoviePoster";
import { useApp } from "@/context/AppContext";
import { formatLKR, type Review } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/movies/$movieId")({
  loader: async ({ params }) => ({
    movie: mapMovie((await movieService.getById(params.movieId)).data),
  }),
  head: ({ loaderData }) => {
    if (!loaderData?.movie) {
      return {
        meta: [{ title: "Movie Details — CineVerse" }, { name: "robots", content: "noindex" }],
      };
    }
    const { movie } = loaderData;
    const description = `${movie.genre} · ${movie.language} · ${movie.durationMins} min. ${movie.synopsis}`;
    return {
      meta: [
        { title: `${movie.title} — Showtimes & Tickets | CineVerse` },
        { name: "description", content: description.slice(0, 155) },
        { property: "og:title", content: `${movie.title} — Showtimes & Tickets` },
        { property: "og:description", content: description.slice(0, 155) },
      ],
    };
  },
  component: MovieDetail,
});

function StarPicker({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={cn("transition-transform", onChange && "hover:scale-110")}
        >
          <Star
            className={cn(
              "size-5",
              n <= value ? "fill-primary text-primary" : "text-muted-foreground",
            )}
          />
        </button>
      ))}
    </div>
  );
}

function MovieDetail() {
  const { movieId } = Route.useParams();
  const { movies, showtimes, reviews, saveReview, deleteReview, bookings, user, history } =
    useApp();
  // AppContext (live DB data) is primary; fall back to static loader data for seeded movies
  const loaderMovie = Route.useLoaderData().movie;
  const movie = movies.find((m) => m.id === movieId) ?? loaderMovie;

  const shows = showtimes.filter((s) => s.movieId === movieId);
  const movieReviews = reviews.filter((r) => r.movieId === movieId);
  const similar = useMemo(
    () =>
      movies
        .filter((m) => m.id !== movieId && m.genre === movie.genre)
        .concat(movies.filter((m) => m.id !== movieId && m.genre !== movie.genre))
        .slice(0, 4),
    [movies, movieId, movie.genre],
  );

  // UC-02: Check if the current user has watched this movie via the platform
  const hasWatched = useMemo(() => {
    // Check watch history or completed bookings for a show of this movie
    const bookedShowIds = new Set(showtimes.filter((s) => s.movieId === movieId).map((s) => s.id));
    const hasBooking = bookings.some(
      (b) => bookedShowIds.has(b.showtimeId) && b.status === "confirmed",
    );
    return hasBooking || history.some((h) => h.movieId === movieId && h.seconds > 0);
  }, [bookings, showtimes, movieId, history]);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const trailerLink = mediaUrl(movie.trailerUrl);
  const trailerEmbed = trailerEmbedUrl(movie.trailerUrl);

  const openNew = () => {
    setEditing(null);
    setRating(5);
    setTitle("");
    setBody("");
    setOpen(true);
  };

  const openEdit = (review: Review) => {
    setEditing(review);
    setRating(review.rating);
    setTitle(review.title);
    setBody(review.body);
    setOpen(true);
  };

  const submit = async () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Add a headline and a short review.");
      return;
    }
    if (
      !(await saveReview({
        id: editing?.id ?? `r${Date.now()}`,
        movieId,
        author: editing?.author ?? user.name,
        rating,
        title: title.trim(),
        body: body.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        mine: true,
      }))
    )
      return;
    setOpen(false);
    toast.success(editing ? "Review updated" : "Review published");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <MoviePoster movie={movie} />

        <div>
          <h1 className="font-display text-5xl leading-none">{movie.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge>{movie.certificate}</Badge>
            <Badge variant="secondary">{movie.genre}</Badge>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Globe className="size-4" /> {movie.language}
            </span>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="size-4" /> {movie.durationMins} min
            </span>
            <span className="flex items-center gap-1 text-sm text-primary">
              <Star className="size-4 fill-primary" /> {movie.rating} / 5
            </span>
          </div>
          <p className="mt-5 max-w-2xl text-muted-foreground">{movie.synopsis}</p>

          {trailerLink && (trailerEmbed ? (
            <Button type="button" variant="outline" className="mt-5 mr-3" onClick={() => setTrailerOpen(true)}>
              <Play className="size-4" /> Watch trailer
            </Button>
          ) : (
            <Button asChild variant="outline" className="mt-5 mr-3">
              <a href={trailerLink} target="_blank" rel="noopener noreferrer"><Play className="size-4" /> Open trailer</a>
            </Button>
          ))}
          {movie.streamable && (
            <Button asChild variant="outline" className="mt-5">
              <Link to="/watch/$movieId" params={{ movieId: movie.id }}>
                <Play className="size-4" /> Stream now
              </Link>
            </Button>
          )}

          <h2 className="mt-10 font-display text-2xl">Showtimes</h2>
          {shows.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No screenings scheduled. Check back soon.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {shows.map((show) => (
                <div
                  key={show.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4"
                >
                  <div className="min-w-32">
                    <p className="font-display text-2xl leading-none text-primary">
                      {show.startTime}
                    </p>
                    <p className="text-xs text-muted-foreground">{show.date}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{show.theatre}</p>
                    <p className="text-xs text-muted-foreground">
                      Ends {show.endTime} · from {formatLKR(show.price)}
                    </p>
                  </div>
                  <Button asChild size="sm">
                    <Link to="/book/$showtimeId" params={{ showtimeId: show.id }}>
                      Select seats
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={trailerOpen} onOpenChange={setTrailerOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader><DialogTitle>{movie.title} trailer</DialogTitle></DialogHeader>
          {trailerEmbed && <div className="aspect-video overflow-hidden rounded-lg bg-black">
            <iframe
              className="h-full w-full"
              src={trailerEmbed}
              title={`${movie.title} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>}
        </DialogContent>
      </Dialog>

      {/* ============================================================
          UC-02: Ratings & Reviews Section
          ============================================================ */}
      <section className="mt-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-3xl">Ratings &amp; reviews</h2>
          {hasWatched ? (
            <Button onClick={openNew}>
              <MessageSquarePlus className="size-4" /> Write a review
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() =>
                toast.info("You must watch this movie via CineReserve to leave a verified review.")
              }
              className="gap-2"
            >
              <MessageSquarePlus className="size-4" /> Write a review
            </Button>
          )}
        </div>

        {/* UC-02: Verified-watch banner */}
        {!hasWatched && (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary">
            <BadgeCheck className="mt-0.5 size-5 shrink-0" />
            <span>
              <strong>Verified reviews only.</strong> You must watch this movie via our platform
              (cinema or stream) to leave a verified review. This keeps ratings authentic for all
              our members.
            </span>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {movieReviews.length === 0 && (
            <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
              No reviews yet — be the first.
            </p>
          )}
          {movieReviews.map((review) => (
            <article key={review.id} className="rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-3">
                    <StarPicker value={review.rating} />
                    <span className="text-sm font-semibold">{review.title}</span>
                    {/* UC-02: badge for verified reviews */}
                    {review.mine && (
                      <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary ring-1 ring-primary/30">
                        <BadgeCheck className="size-3" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {review.author} · {review.createdAt}
                    {review.mine && <span className="ml-2 text-primary">Your review</span>}
                  </p>
                </div>
                {/* UC-02: Edit & Delete buttons for own reviews */}
                {review.mine && (
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openEdit(review)}
                      aria-label="Edit review"
                      title="Edit your review"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Delete review"
                      title="Delete your review"
                      onClick={() => setDeleteTarget(review)}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                )}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{review.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-3xl">More like this</h2>
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
          {similar.map((m) => (
            <Link key={m.id} to="/movies/$movieId" params={{ movieId: m.id }} className="group">
              <MoviePoster movie={m} className="transition-transform group-hover:-translate-y-1" />
            </Link>
          ))}
        </div>
      </section>

      {/* Review compose / edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit your review" : `Review ${movie.title}`}</DialogTitle>
            <DialogDescription>
              Your rating feeds the recommendation engine for other viewers.
            </DialogDescription>
          </DialogHeader>

          {/* UC-02: Info note inside the form for unverified attempt context */}
          {!hasWatched && !editing && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-400 ring-1 ring-amber-500/30">
              <Info className="mt-0.5 size-4 shrink-0" />
              You haven&apos;t watched this movie via our platform yet. Your review will be posted,
              but it won&apos;t display a Verified badge.
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              <StarPicker value={rating} onChange={setRating} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="review-title">Headline</Label>
              <Input
                id="review-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sum it up in a line"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="review-body">Your review</Label>
              <Textarea
                id="review-body"
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="What worked, what didn't?"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>{editing ? "Save changes" : "Publish review"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* UC-02: Delete confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="size-5" /> Delete review?
            </DialogTitle>
            <DialogDescription>
              This will permanently remove your review for <strong>{movie.title}</strong>. This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (deleteTarget) {
                  if (!(await deleteReview(deleteTarget.id))) return;
                  toast.success("Review deleted.");
                  setDeleteTarget(null);
                }
              }}
            >
              Delete review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
