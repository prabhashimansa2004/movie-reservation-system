import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Star, X, MessageSquare, Check, Sparkles, Heart, Film } from "lucide-react";

const REACTION_TAGS = [
  "🎬 Masterpiece",
  "🔊 IMAX Worthy",
  "🤯 Mind-Bending",
  "✨ Great Visuals",
  "🍿 Gripping Plot",
  "🎭 Stellar Acting",
  "🎵 Incredible Score",
  "🔥 Must Watch Again",
];

const RATING_LABELS = {
  1: { label: "Disappointing", color: "text-rose-400" },
  2: { label: "Fair / Average", color: "text-amber-400" },
  3: { label: "Good Watch", color: "text-yellow-400" },
  4: { label: "Great Cinema", color: "text-cyan-400" },
  5: { label: "Peak Masterpiece!", color: "text-emerald-400" },
};

export function MovieFeedbackModal({ isOpen, movie, existingReview, onClose, onSubmitFeedback }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (movie) {
      if (existingReview) {
        setRating(existingReview.rating || 5);
        setReviewText(existingReview.body || existingReview.reviewText || "");
        setSelectedTags(existingReview.tags || []);
      } else {
        setRating(5);
        setReviewText("");
        setSelectedTags([]);
      }
      setSubmittedSuccess(false);
    }
  }, [movie, existingReview]);

  if (!isOpen || !movie) return null;

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const ok = await onSubmitFeedback?.(
        movie,
        rating,
        [reviewText, ...selectedTags].filter(Boolean).join("\n"),
        selectedTags,
      );
      if (ok) {
        setSubmittedSuccess(true);
        onClose();
      }
    } catch (e) {
      toast.error(e.message || "Feedback was not saved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeRating = hoverRating || rating;
  const ratingInfo = RATING_LABELS[activeRating] || RATING_LABELS[5];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg glass-panel bg-slate-900/90 border border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-700/80 border border-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {submittedSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg glow-cyan">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white font-display">Feedback Recorded!</h3>
            <p className="text-xs text-slate-300 max-w-xs">
              Your rating &amp; feedback have updated your personalized recommendations feed.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header / Movie Info */}
            <div className="flex items-center gap-3.5 pr-8">
              <div className="w-12 h-16 rounded-xl overflow-hidden bg-slate-800 border border-white/10 shrink-0 shadow-md">
                <img
                  src={
                    movie.poster ||
                    movie.posterUrl ||
                    "https://images.unsplash.com/photo-1534447677768-be436bb09401"
                  }
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {movie.genre || "Feature Film"}
                  </span>
                  <span className="text-[11px] text-slate-400">• {movie.duration || "2h+"}</span>
                </div>
                <h3 className="text-lg font-bold text-white font-display leading-tight line-clamp-1 mt-0.5">
                  {movie.title}
                </h3>
                <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  Your feedback personalizes future recommendations
                </p>
              </div>
            </div>

            {/* Interactive Star Rating */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 text-center space-y-2">
              <p className="text-xs font-semibold text-slate-300">Rate your experience</p>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1.5 transition-transform hover:scale-125 focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        star <= activeRating
                          ? "text-amber-400 fill-amber-400 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                          : "text-slate-600 hover:text-slate-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className={`text-xs font-bold transition-all ${ratingInfo.color}`}>
                {activeRating} / 5 — {ratingInfo.label}
              </p>
            </div>

            {/* Quick Reaction Tags */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Quick Highlights &amp; Vibe Tags
              </label>
              <div className="flex flex-wrap gap-1.5">
                {REACTION_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all ${
                        isSelected
                          ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-sm glow-cyan"
                          : "bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-white/5 hover:border-white/15"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Text Review */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  Written Review / Feedback (Optional)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">
                  {reviewText.length}/300
                </span>
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value.slice(0, 300))}
                rows={3}
                placeholder="What did you think of the direction, visual effects, story, or sound design?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/60 transition-all resize-none"
              />
            </div>

            {/* Submit Actions */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-bold text-xs shadow-lg glow-cyan transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>Saving Feedback...</>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Submit Review &amp; Update Feed
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default MovieFeedbackModal;
