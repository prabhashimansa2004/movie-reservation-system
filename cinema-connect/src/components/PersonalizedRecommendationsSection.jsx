import { mediaUrl } from "@/lib/media-url";
import React, { useState, useRef } from "react";
import { useApp } from "../context/AppContext";
import {
  Sparkles,
  History,
  ThumbsUp,
  Heart,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  Star,
  RefreshCw,
  Flame,
  Clapperboard,
  Sliders,
} from "lucide-react";
import MovieCard from "./MovieCard";
import MovieFeedbackModal from "./MovieFeedbackModal";
import { useRecommendations } from "../hooks/useRecommendations";

export function PersonalizedRecommendationsSection({
  user: suppliedUser,
  allMovies,
  onBookMovie,
  onStreamMovie,
}) {
  const { user, movies } = useApp();
  const [selectedFeedbackMovie, setSelectedFeedbackMovie] = useState(null);
  const [activeTrailerMovie, setActiveTrailerMovie] = useState(null);
  const trailerUrl=mediaUrl(movies.find(m => m.id === String(activeTrailerMovie?.movieId ?? activeTrailerMovie?.id))?.trailerUrl);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Hook connecting directly to backend GET /api/customer/recommendations with auto-refresh
  const {
    recommendations,
    becauseYouWatched,
    topPicksInGenre,
    loading,
    watchHistory,
    watchlist,
    reviews,
    toggleWatchlist,
    isInWatchlist,
    submitReview,
    refreshRecommendations,
  } = useRecommendations(user?.userId || 1, user?.preferredGenres || ["Sci-Fi", "Action"]);

  // Carousel Scroll Refs
  const primaryScrollRef = useRef(null);
  const becauseWatchedScrollRef = useRef(null);
  const topPicksScrollRef = useRef(null);

  const scrollSection = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = direction === "left" ? -420 : 420;
      ref.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshRecommendations();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleFeedbackSubmit = async (movie, rating, feedbackText, tags) => {
    if (!(await submitReview(movie, rating, feedbackText, tags))) return false;
    setSelectedFeedbackMovie(null);
    return true;
  };

  const userFavoriteGenre = user?.preferredGenres?.[0] || "Sci-Fi";

  // Helper to get user review for movie
  const getUserReview = (movieId) => {
    return reviews.find((r) => String(r.movieId || r.id) === String(movieId)) || null;
  };

  if (!user.id) return null;
  return (
    <section className="space-y-10 animate-in fade-in duration-300">
      {/* HEADER WITH AI ENGINE STATUS BAR */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-indigo-500/30 border border-cyan-400/40 flex items-center justify-center text-cyan-400 shrink-0 shadow-lg glow-cyan">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight">
                  RECOMMENDED FOR YOU
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  PERSONALIZED
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Replaces static trending charts with multi-signal personalization from your watch
                history, watchlist, bookings &amp; reviews.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-mono text-slate-300 flex items-center gap-2">
              <span className="text-cyan-400 font-bold">{watchHistory.length}</span> Watched
              <span className="text-slate-600">•</span>
              <span className="text-rose-400 font-bold">{watchlist.length}</span> Saved
              <span className="text-slate-600">•</span>
              <span className="text-amber-400 font-bold">{reviews.length}</span> Rated
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold transition-all flex items-center gap-1.5"
              title="Refresh recommendations"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing || loading ? "animate-spin text-cyan-400" : ""}`}
              />
              <span className="hidden sm:inline">Refresh Engine</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── TIER 1: PRIMARY "RECOMMENDED FOR YOU" CAROUSEL ─────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white font-display">
                Recommended For You
              </h3>
              <p className="text-xs text-slate-400">
                Primary shelf ordered by computed dynamic match scores across all active signals.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollSection(primaryScrollRef, "left")}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollSection(primaryScrollRef, "right")}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Horizontal Shelf */}
        <div
          ref={primaryScrollRef}
          className="flex gap-4 overflow-x-auto pb-3 pt-1 scrollbar-none snap-x snap-mandatory"
        >
          {recommendations.map((movie) => (
            <div
              key={`primary-${movie.movieId || movie.id}`}
              className="min-w-[240px] sm:min-w-[270px] max-w-[280px] snap-start shrink-0"
            >
              <MovieCard
                movie={movie}
                matchScore={movie.matchPercentage || movie.matchScore || 95}
                recommendationReason={movie.reason || movie.recommendationReason}
                isInWatchlist={isInWatchlist(movie.movieId || movie.id)}
                watchHistoryEntry={watchHistory.find(
                  (w) => (w.movieId || w.id) === (movie.movieId || movie.id),
                )}
                userReview={getUserReview(movie.movieId || movie.id)}
                onBookMovie={onBookMovie}
                onStreamMovie={(m) => {
                  if (onStreamMovie) onStreamMovie(m);
                }}
                onToggleWatchlist={toggleWatchlist}
                onWatchTrailer={(m) => setActiveTrailerMovie(m)}
                onOpenFeedback={(m) => setSelectedFeedbackMovie(m)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ─── TIER 2: "BECAUSE YOU WATCHED [MOVIE TITLE]" ───────────────────── */}
      {becauseYouWatched && becauseYouWatched.movies && becauseYouWatched.movies.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white font-display">
                  Because You Watched "{becauseYouWatched.referenceMovieTitle}"
                </h3>
                <p className="text-xs text-slate-400">
                  Curated based on your streaming completion of {becauseYouWatched.referenceGenre}{" "}
                  blockbusters.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollSection(becauseWatchedScrollRef, "left")}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollSection(becauseWatchedScrollRef, "right")}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={becauseWatchedScrollRef}
            className="flex gap-4 overflow-x-auto pb-3 pt-1 scrollbar-none snap-x snap-mandatory"
          >
            {becauseYouWatched.movies.map((movie) => (
              <div
                key={`because-${movie.movieId || movie.id}`}
                className="min-w-[240px] sm:min-w-[270px] max-w-[280px] snap-start shrink-0"
              >
                <MovieCard
                  movie={movie}
                  matchScore={movie.matchPercentage || movie.matchScore || 96}
                  recommendationReason={`Because you watched ${becauseYouWatched.referenceMovieTitle}`}
                  isInWatchlist={isInWatchlist(movie.movieId || movie.id)}
                  watchHistoryEntry={watchHistory.find(
                    (w) => (w.movieId || w.id) === (movie.movieId || movie.id),
                  )}
                  userReview={getUserReview(movie.movieId || movie.id)}
                  onBookMovie={onBookMovie}
                  onStreamMovie={(m) => {
                    if (onStreamMovie) onStreamMovie(m);
                  }}
                  onToggleWatchlist={toggleWatchlist}
                  onWatchTrailer={(m) => setActiveTrailerMovie(m)}
                  onOpenFeedback={(m) => setSelectedFeedbackMovie(m)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── TIER 3: "TOP PICKS IN [USER'S FAVORITE GENRE]" ───────────────── */}
      {topPicksInGenre && topPicksInGenre.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white font-display">
                  Top Picks in {userFavoriteGenre}
                </h3>
                <p className="text-xs text-slate-400">
                  Derived from your ratings, watch history, and registered genre preferences.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollSection(topPicksScrollRef, "left")}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollSection(topPicksScrollRef, "right")}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={topPicksScrollRef}
            className="flex gap-4 overflow-x-auto pb-3 pt-1 scrollbar-none snap-x snap-mandatory"
          >
            {topPicksInGenre.map((movie) => (
              <div
                key={`genre-${movie.movieId || movie.id}`}
                className="min-w-[240px] sm:min-w-[270px] max-w-[280px] snap-start shrink-0"
              >
                <MovieCard
                  movie={movie}
                  matchScore={movie.matchPercentage || movie.matchScore || 94}
                  recommendationReason={`Top Match for ${userFavoriteGenre} lovers`}
                  isInWatchlist={isInWatchlist(movie.movieId || movie.id)}
                  watchHistoryEntry={watchHistory.find(
                    (w) => (w.movieId || w.id) === (movie.movieId || movie.id),
                  )}
                  userReview={getUserReview(movie.movieId || movie.id)}
                  onBookMovie={onBookMovie}
                  onStreamMovie={(m) => {
                    if (onStreamMovie) onStreamMovie(m);
                  }}
                  onToggleWatchlist={toggleWatchlist}
                  onWatchTrailer={(m) => setActiveTrailerMovie(m)}
                  onOpenFeedback={(m) => setSelectedFeedbackMovie(m)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FEEDBACK MODAL */}
      <MovieFeedbackModal
        isOpen={Boolean(selectedFeedbackMovie)}
        movie={selectedFeedbackMovie}
        existingReview={
          selectedFeedbackMovie
            ? getUserReview(selectedFeedbackMovie.movieId || selectedFeedbackMovie.id)
            : null
        }
        onClose={() => setSelectedFeedbackMovie(null)}
        onSubmitFeedback={handleFeedbackSubmit}
      />

      {/* TRAILER PREVIEW MODAL */}
      {activeTrailerMovie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl glass-panel bg-slate-900 border border-white/20 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-slate-950/80 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-cyan-400 fill-current" />
                <span className="text-sm font-bold text-white font-display">
                  Official Trailer: {activeTrailerMovie.title}
                </span>
                <span className="text-xs text-slate-400">({activeTrailerMovie.genre})</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTrailerMovie(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video bg-black relative flex items-center justify-center">
              {trailerUrl ? <a href={trailerUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950">Watch this movie’s trailer</a> : <p className="text-slate-300">No trailer has been added for this movie.</p>}
            </div>

            <div className="p-4 bg-slate-950/90 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-300 line-clamp-1">
                {activeTrailerMovie.description ||
                  "Experience the cinematic spectacle on CineVerse."}
              </p>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const m = activeTrailerMovie;
                    setActiveTrailerMovie(null);
                    if (onBookMovie) onBookMovie(m);
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold transition-all glow-cyan"
                >
                  Book Tickets
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const m = activeTrailerMovie;
                    setActiveTrailerMovie(null);
                    if (onStreamMovie) onStreamMovie(m);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-white/10 transition-colors"
                >
                  Stream Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default PersonalizedRecommendationsSection;
