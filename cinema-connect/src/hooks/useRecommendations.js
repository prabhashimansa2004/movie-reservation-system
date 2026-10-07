import { useState, useEffect, useCallback } from "react";
import { useApp } from "../context/AppContext";
import { recommendationService, watchlistService } from "../services/api";
import { toast } from "sonner";
export function useRecommendations() {
  const app = useApp();
  const [data, setData] = useState({ primaryRecommendations: [], becauseYouWatched: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const fetchRecommendations = useCallback(async () => {
    if (!app.user.id) {
      setData({ primaryRecommendations: [], becauseYouWatched: null });
      return;
    }
    setLoading(true);
    try {
      const r = await recommendationService.forUser();
      setData(r.data);
      setError(null);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message);
      setData({ primaryRecommendations: [], becauseYouWatched: null });
    } finally {
      setLoading(false);
    }
  }, [app.user.id, app.reviews, app.playlists, app.history, app.bookings]);
  useEffect(() => {
    void fetchRecommendations();
  }, [fetchRecommendations]);
  const movieIds = [...new Set(app.playlists.flatMap((p) => p.movieIds))];
  const watchlist = app.movies
    .filter((m) => movieIds.includes(m.id))
    .map((m) => ({ ...m, movieId: m.id }));
  const reviews = app.reviews.filter((r) => r.mine);
  const toggleWatchlist = async (movie) => {
    const id = String(movie.movieId ?? movie.id);
    const existing = app.playlists.filter((p) => p.movieIds.includes(id));
    if (existing.length) {
      for (const p of existing) if (!(await app.toggleInPlaylist(p.id, id))) return false;
      return true;
    }
    let target = app.playlists[0];
    if (!target) {
      try {
        const r = await watchlistService.createPlaylist({ name: "Saved movies" });
        await watchlistService.addItem(r.data.id, Number(id));
        await app.refresh();
        return true;
      } catch (e) {
        toast.error(e.message);
        return false;
      }
    }
    return app.toggleInPlaylist(target.id, id);
  };
  const submitReview = (movie, rating, body) => {
    const id = String(movie.movieId ?? movie.id);
    const existing = reviews.find((r) => r.movieId === id);
    return app.saveReview({
      id: existing?.id ?? "",
      movieId: id,
      rating,
      body,
      title: existing?.title || "Movie feedback",
      author: app.user.name,
      mine: true,
      createdAt: "",
    });
  };
  return {
    recommendations: data.primaryRecommendations || [],
    becauseYouWatched: data.becauseYouWatched,
    topPicksInGenre: (data.primaryRecommendations || []).filter((m) =>
      app.user.preferredGenres.some((g) => m.genre?.includes(g)),
    ),
    loading,
    error,
    lastUpdated,
    watchlist,
    watchHistory: app.history,
    reviews,
    toggleWatchlist,
    isInWatchlist: (id) => movieIds.includes(String(id)),
    recordWatch: () => false,
    submitReview,
    refreshRecommendations: fetchRecommendations,
  };
}
export default useRecommendations;
