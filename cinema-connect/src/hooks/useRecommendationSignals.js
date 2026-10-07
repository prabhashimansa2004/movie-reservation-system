import { useRecommendations } from "./useRecommendations";
import { useApp } from "../context/AppContext";
export function useRecommendationSignals() {
  const r = useRecommendations();
  const app = useApp();
  return {
    ...r,
    ratingsAndReviews: r.reviews,
    bookings: app.bookings,
    backendRecommendations: r.recommendations,
    isLoadingBackend: r.loading,
    lastRefreshedAt: r.lastUpdated,
    submitRatingAndReview: r.submitReview,
    getMovieRating: (id) => r.reviews.find((v) => v.movieId === String(id)),
    recordBooking: app.addBooking,
    calculateMatchScore: (movie) =>
      r.recommendations.find((v) => String(v.movieId) === String(movie.movieId ?? movie.id))
        ?.matchPercentage ?? 0,
    dynamicShelves: {
      mostRecentWatched: r.watchHistory[0],
      topRatedReview: r.reviews.find((v) => v.rating >= 4),
      genreWeights: {},
      signalsCount: {
        watchedCount: r.watchHistory.length,
        watchlistCount: r.watchlist.length,
        reviewsCount: r.reviews.length,
        bookingsCount: app.bookings.length,
      },
    },
  };
}
export default useRecommendationSignals;
