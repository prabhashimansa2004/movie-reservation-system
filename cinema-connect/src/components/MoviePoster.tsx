import { useState } from "react";
import { mediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import type { Movie } from "@/lib/mock-data";

export function MoviePoster({
  movie,
  className,
  ratio = "aspect-[2/3]",
}: {
  movie: Movie;
  className?: string | undefined;
  ratio?: string | undefined;
}) {
  const [failedUrl, setFailedUrl] = useState("");
  const poster = mediaUrl(movie.posterUrl);
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-lg border border-border",
        ratio,
        className,
      )}
      style={{
        backgroundImage: `radial-gradient(120% 80% at 20% 0%, oklch(0.55 0.16 ${movie.hue}) 0%, oklch(0.22 0.06 ${movie.hue}) 55%, oklch(0.15 0.02 275) 100%)`,
      }}
      role="img"
      aria-label={`${movie.title} poster artwork`}
    >
      {poster && failedUrl !== poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" onError={() => setFailedUrl(poster)} />}
      <div className="absolute inset-0 opacity-40 mix-blend-overlay [background-image:repeating-linear-gradient(115deg,transparent_0_14px,oklch(1_0_0/0.08)_14px_16px)]" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 to-transparent p-3">
        <p className="font-display text-lg leading-none text-foreground">
          {movie.title}
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-widest text-muted-foreground">
          {movie.genre} · {movie.language}
        </p>
      </div>
    </div>
  );
}
