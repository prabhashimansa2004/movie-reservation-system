import React from 'react';
import { mediaUrl } from '@/lib/media-url';
import {
  Star,
  Ticket,
  Tv,
  Play,
  Heart,
  Sparkles,
  MessageSquarePlus,
  Video,
  Check,
  Eye
} from 'lucide-react';

export function MovieCard({
  movie,
  matchScore = 95,
  recommendationReason,
  isInWatchlist = false,
  watchHistoryEntry = null,
  userReview = null,
  onBookMovie,
  onStreamMovie,
  onToggleWatchlist,
  onWatchTrailer,
  onOpenFeedback
}) {
  const ratingValue = movie.rating || movie.averageRating || 8.5;
  const matchPercent = matchScore || 90;
  const reasonText =
    recommendationReason ||
    movie.reason ||
    movie.recommendationReason ||
    `Top Match for ${movie.genre || 'Cinema'} fans`;

  return (
    <div className="group relative flex flex-col justify-between glass-card rounded-2xl overflow-hidden border border-white/10 glass-card-hover transition-all duration-300 shadow-xl hover:border-cyan-500/40 hover:shadow-cyan-950/40">
      {/* POSTER & TOP OVERLAYS */}
      <div className="relative aspect-[2/3] overflow-hidden bg-slate-900">
        <img
          src={mediaUrl(movie.poster || movie.posterUrl) || undefined}
          onLoad={e => {e.currentTarget.style.visibility='visible';}}
          onError={e => {e.currentTarget.style.visibility='hidden';}}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

        {/* Top Floating Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
          {/* Dynamic Match Score Pill */}
          <div className="px-2 py-0.5 rounded-full bg-slate-950/85 backdrop-blur-md border border-emerald-500/40 text-[10px] font-mono font-bold text-emerald-300 flex items-center gap-1 shadow-md">
            <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
            <span>{matchPercent}% Match</span>
          </div>

          {/* Watchlist Bookmark Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleWatchlist) onToggleWatchlist(movie);
            }}
            title={isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
            className={`p-1.5 rounded-full backdrop-blur-md transition-all ${
              isInWatchlist
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 scale-105'
                : 'bg-black/60 text-slate-300 hover:text-white hover:bg-black/80 border border-white/10'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isInWatchlist ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Quick Play Trailer Hover Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
          <div className="flex gap-2">
            {onWatchTrailer && (
              <button
                type="button"
                onClick={() => onWatchTrailer(movie)}
                className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-[11px] font-semibold border border-white/30 flex items-center gap-1 shadow-lg transition-transform hover:scale-105"
              >
                <Video className="w-3.5 h-3.5 text-cyan-400" />
                Trailer
              </button>
            )}

            {onStreamMovie && (
              <button
                type="button"
                onClick={() => onStreamMovie(movie)}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[11px] font-bold flex items-center gap-1 shadow-lg glow-cyan transition-transform hover:scale-105"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Stream
              </button>
            )}
          </div>
        </div>

        {/* Watched Progress Bar (if in watch history) */}
        {watchHistoryEntry && (
          <div className="absolute bottom-11 inset-x-2">
            <div className="w-full bg-slate-900/80 rounded-full h-1.5 overflow-hidden border border-white/10">
              <div
                className="bg-gradient-to-r from-cyan-400 to-indigo-500 h-full rounded-full"
                style={{ width: `${watchHistoryEntry.completionRate || 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-cyan-300 font-mono mt-0.5 px-0.5">
              <span>Watched</span>
              <span>{watchHistoryEntry.completionRate || 100}%</span>
            </div>
          </div>
        )}

        {/* Dynamic Recommendation Reason Pill */}
        <div className="absolute bottom-2.5 inset-x-2 px-2 py-1 rounded-xl bg-slate-950/90 backdrop-blur-md border border-cyan-500/30 text-[10px] text-cyan-300 font-medium flex items-center gap-1.5 shadow-lg">
          <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
          <span className="truncate">{reasonText}</span>
        </div>
      </div>

      {/* CARD BODY CONTENT */}
      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-1">
            <h3 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors line-clamp-1">
              {movie.title}
            </h3>
            <div className="flex items-center gap-0.5 text-[11px] font-bold text-amber-400 shrink-0">
              <Star className="w-3 h-3 fill-current" />
              <span>{ratingValue}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
            <span className="truncate">{movie.genre}</span>
            {movie.duration && (
              <>
                <span>•</span>
                <span className="shrink-0">{movie.duration}</span>
              </>
            )}
          </div>

          {/* User's existing review preview (if submitted) */}
          {userReview && (
            <div className="mt-2 p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-300 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Star className="w-2.5 h-2.5 text-amber-400 fill-current" />
                Rated {userReview.rating}/5
              </span>
              <span className="text-[9px] text-slate-400">Reviewed</span>
            </div>
          )}
        </div>

        {/* INTERACTION ACTION BUTTONS */}
        <div className="space-y-1.5 pt-1">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onBookMovie && onBookMovie(movie)}
              className="flex-1 py-1.5 px-2 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 text-slate-950 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1 glow-cyan"
            >
              <Ticket className="w-3.5 h-3.5" /> Book
            </button>

            <button
              type="button"
              onClick={() => onStreamMovie && onStreamMovie(movie)}
              className="p-1.5 px-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white border border-white/10 text-xs font-medium transition-colors flex items-center gap-1"
              title="Stream in 4K"
            >
              <Tv className="w-3.5 h-3.5 text-indigo-400" />
            </button>

            <button
              type="button"
              onClick={() => onOpenFeedback && onOpenFeedback(movie)}
              className={`p-1.5 px-2 rounded-xl border text-xs font-medium transition-colors flex items-center gap-1 ${
                userReview
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border-white/10'
              }`}
              title={userReview ? 'Edit Rating & Review' : 'Rate & Review'}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MovieCard;
