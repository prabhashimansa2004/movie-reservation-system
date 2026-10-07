import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type {
  Movie,
  Hall,
  Showtime,
  Booking,
  Review,
  Promotion,
  SupportTicket,
} from "@/lib/mock-data";
import api, {
  authService,
  movieService,
  showtimeService,
  theatreService,
  bookingService,
  promotionService,
  profileService,
  reviewService,
  watchlistService,
  streamingService,
  supportService,
  paymentService,
} from "@/services/api";
export type Role = "customer" | "manager" | "counter" | "operations" | "support";
export interface Playlist {
  id: string;
  name: string;
  movieIds: string[];
}
interface User {
  id: number | null;
  name: string;
  email: string;
  phone: string;
  city: string;
  preferredGenres: string[];
}
interface History {
  id: string;
  movieId: string;
  seconds: number;
  watchedAt: string;
  durationMins: number;
  completed: boolean;
}
const emptyUser: User = {
  id: null,
  name: "Guest",
  email: "",
  phone: "",
  city: "",
  preferredGenres: [],
};
const roles: Record<string, Role> = {
  CUSTOMER: "customer",
  THEATRE_MANAGER: "manager",
  TICKET_STAFF: "counter",
  OPS_STAFF: "operations",
  SUPPORT_STAFF: "support",
};
export function mapMovie(m: any): Movie {
  let cast: string[] = [];
  try {
    cast = JSON.parse(m.castJson || "[]");
  } catch {}
  return {
    ...m,
    id: String(m.id),
    rating: Number(m.averageRating ?? 0),
    certificate: m.rating || "",
    year: Number(String(m.releaseDate).slice(0, 4)),
    durationMins: Number(m.durationMins),
    hue: 200,
    cast,
    director: m.director ?? "",
    posterUrl: m.posterUrl ?? "",
    backdropUrl: m.backdropUrl ?? "",
    trailerUrl: m.trailerUrl ?? "",
  };
}
function useAppState() {
  const [role, setRole] = useState<Role>("customer");
  const [user, setUser] = useState<User>(emptyUser);
  const [accountDeleted, setAccountDeleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [theatres, setTheatres] = useState<{ id: number; name: string }[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [history, setHistory] = useState<History[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const normalizeReviews = (list: any[], uid: number | null) =>
    list.map((r) => ({
      ...r,
      id: String(r.id),
      movieId: String(r.movieId),
      rating: Number(r.rating),
      mine: r.userId === uid,
      isVerified: Boolean(r.isVerified),
      createdAt: String(r.createdAt).slice(0, 10),
    }));
  async function loadPublic(uid: number | null = user.id) {
    const [m, h, s, p, r, t] = await Promise.all([
      movieService.getAll(),
      theatreService.getAllHalls(),
      showtimeService.getAll(),
      promotionService.getAll(),
      reviewService.getAll(),
      theatreService.getTheatres(),
    ]);
    setMovies(m.data.map(mapMovie));
    setHalls(
      h.data.map((v: any) => ({
        ...v,
        id: String(v.id),
        rows: Number(v.totalRows),
        cols: Number(v.totalCols),
      })),
    );
    setShowtimes(
      s.data.map((v: any) => ({
        ...v,
        id: String(v.id),
        movieId: String(v.movieId),
        hallId: String(v.hallId),
        price: Number(v.price ?? 0),
        priceMultiplier: Number(v.priceMultiplier),
      })),
    );
    setPromotions(
      p.data.map((v: any) => ({
        ...v,
        id: String(v.id),
        discount: Number(v.discount),
        type: v.type === "fixed_amount" ? "flat" : "percentage",
        active: Boolean(v.active),
        banner: Boolean(v.banner),
        isStackable: Boolean(v.isStackable),
      })),
    );
    setReviews(normalizeReviews(r.data, uid));
    setTheatres(t.data);
  }
  async function loadPrivate() {
    const [b, p, h, t] = await Promise.all([
      bookingService.getAll(),
      watchlistService.getPlaylists(),
      streamingService.history(),
      supportService.myTickets(),
    ]);
    setBookings(
      b.data.map((v: any) => ({
        ...v,
        id: String(v.id),
        movieId: String(v.movieId),
        showtimeId: String(v.showId),
        total: Number(v.finalAmount),
        paymentMethod: ["BANK_SLIP", "BANK_TRANSFER"].includes(v.paymentMethod) ? "bank_slip" : "card",
        status:
          v.status === "CANCELLED"
            ? "cancelled"
            : v.status === "PENDING"
              ? "pending_verification"
              : "confirmed",
      })),
    );
    setPlaylists(
      p.data.map((v: any) => ({ ...v, id: String(v.id), movieIds: v.movieIds.map(String) })),
    );
    setHistory(
      h.data.map((v: any) => ({
        ...v,
        id: String(v.id),
        movieId: String(v.movieId),
        seconds: Number(v.seconds),
        completed: Boolean(v.completed),
      })),
    );
    setTickets(
      t.data.map((v: any) => ({
        ...v,
        id: String(v.id),
        createdAt: String(v.createdAt),
        editUntil: Date.now() + Math.max(0, Number(v.editRemainingMs ?? 0)),
      })),
    );
  }
  function clearPrivate() {
    setBookings([]);
    setPlaylists([]);
    setHistory([]);
    setTickets([]);
    setUser(emptyUser);
    setRole("customer");
    setReviews((prev) => prev.map((r) => ({ ...r, mine: false })));
  }
  async function restoreSession() {
    try {
      const result = await profileService.me();
      const u = result.data;
      setUser({
        ...u,
        id: Number(u.id),
        preferredGenres: String(u.preferredGenres || "")
          .split(",")
          .filter(Boolean),
      });
      setRole(roles[u.role] ?? "customer");
      setAccountDeleted(false);
      await Promise.all([loadPublic(Number(u.id)), loadPrivate()]);
    } catch (e: any) {
      if (e.status === 401) {
        clearPrivate();
        await loadPublic(null);
      } else throw e;
    }
  }
  useEffect(() => {
    restoreSession()
      .catch((e: any) => setError(e.message || "Unable to load database records"))
      .finally(() => setLoading(false));
  }, []);
  async function refresh() {
    try {
      setError("");
      await loadPublic();
      if (user.id) await loadPrivate();
    } catch (e: any) {
      setError(e.message);
      throw e;
    }
  }
  async function mutate(action: () => Promise<unknown>, privateData = false) {
    try {
      await action();
    } catch (e: any) {
      toast.error(e.message || "The operation failed. Nothing was saved in your browser.");
      return false;
    }
    try {
      await loadPublic();
      if (user.id || privateData) await loadPrivate();
      setError("");
    } catch (e: any) {
      setError("Saved successfully, but the updated records could not be loaded. Refresh the page.");
      toast.error("Saved successfully, but refresh failed. Reload the page before making another change.");
    }
    return true;
  }
  async function login(payload: any) {
    await authService.login(payload);
    await restoreSession();
  }
  async function logout() {
    await authService.logout();
    clearPrivate();
  }
  async function saveMovie(m: Movie) {
    const existing = movies.find((v) => v.id === m.id) as (Movie & { releaseDate?: string }) | undefined;
    const releaseDate = existing?.releaseDate && Number(existing.releaseDate.slice(0, 4)) === m.year
      ? existing.releaseDate.slice(0, 10) : `${m.year}-01-01`;
    const body = { ...m, rating: m.certificate, releaseDate, streamUrl: m.streamUrl?.trim() || null };
    return mutate(() =>
      movies.some((v) => v.id === m.id)
        ? movieService.update(m.id, body)
        : movieService.create(body),
    );
  }
  async function saveHall(h: Hall) {
    const theatre = theatres.find((t) => t.id === h.theatreId || t.name === h.theatre);
    if (!theatre) {
      toast.error("Select a database theatre.");
      return false;
    }
    const body = {
      ...h,
      theatreId: theatre.id,
      totalRows: h.rows,
      totalCols: h.cols,
      capacity: h.rows * h.cols,
    };
    return mutate(() =>
      halls.some((v) => v.id === h.id)
        ? theatreService.updateHall(h.id, body)
        : theatreService.createHall(body),
    );
  }
  async function saveShowtime(s: Showtime) {
    try {
      const layout = await theatreService.getLayout(s.hallId);
      const prices = layout.data.map((v: any) => Number(v.price));
      if (!prices.length) throw new Error("Create seats for this hall first.");
      const body = {
        ...s,
        movieId: Number(s.movieId),
        hallId: Number(s.hallId),
        priceMultiplier: s.price / Math.min(...prices),
      };
      const ok = await mutate(() =>
        showtimes.some((v) => v.id === s.id)
          ? showtimeService.update(s.id, body)
          : showtimeService.create(body),
      );
      return { ok, reason: ok ? undefined : "Show could not be saved. See the error message." };
    } catch (e: any) {
      return { ok: false, reason: e.message };
    }
  }
  async function addBooking(b: Booking) {
    if (!user.id) {
      toast.error("Sign in before booking.");
      return false;
    }
    return mutate(() =>
      bookingService.reserve({
        userId: user.id,
        showId: Number(b.showtimeId),
        seatIds: b.seats.map(Number),
        paymentMethod: b.paymentMethod === "bank_slip" ? "BANK_SLIP" : "ONLINE_CARD",
        promoCode: b.promoCode,
        slipImageUrl: b.slipUrl,
        transactionReference: b.transactionReference,
      }),
    );
  }
  async function saveReview(r: Review) {
    return mutate(() =>
      reviews.some((v) => v.id === r.id)
        ? reviewService.update(r.id, r)
        : reviewService.create(r.movieId, r),
    );
  }
  async function toggleInPlaylist(id: string, movieId: string) {
    const pl = playlists.find((p) => p.id === id);
    return mutate(() =>
      pl?.movieIds.includes(movieId)
        ? watchlistService.removeItem(id, movieId)
        : watchlistService.addItem(id, Number(movieId)),
    );
  }
  async function saveProgress(movieId: string, seconds: number) {
    try {
      await streamingService.saveProgress(movieId, seconds);
      const r = await streamingService.history();
      setHistory(
        r.data.map((v: any) => ({
          ...v,
          id: String(v.id),
          movieId: String(v.movieId),
          seconds: Number(v.seconds),
          completed: Boolean(v.completed),
        })),
      );
      return true;
    } catch (e: any) {
      toast.error(e.message);
      return false;
    }
  }
  const continueWatching = history
    .filter((h) => !h.completed && h.seconds > 0)
    .map((h) => ({
      movieId: h.movieId,
      progress: Math.min(100, (h.seconds / (h.durationMins * 60)) * 100),
      remainingMins: Math.max(0, Math.ceil(h.durationMins - h.seconds / 60)),
    }));
  return {
    role,
    user,
    loading,
    error,
    refresh,
    login,
    logout,
    accountDeleted,
    movies,
    halls,
    theatres,
    showtimes,
    bookings,
    reviews,
    playlists,
    history,
    continueWatching,
    tickets,
    promotions,
    updateUser: async (patch: Partial<User>) => {
      try {
        await profileService.update({ ...user, ...patch });
        await restoreSession();
        return true;
      } catch (e: any) {
        toast.error(e.message);
        return false;
      }
    },
    deleteAccount: async () => {
      try {
        await profileService.remove();
        clearPrivate();
        setAccountDeleted(true);
        return true;
      } catch (e: any) {
        toast.error(e.message);
        return false;
      }
    },
    saveMovie,
    deleteMovie: (id: string) => mutate(() => movieService.remove(id)),
    saveHall,
    deleteHall: (id: string) => mutate(() => theatreService.removeHall(id)),
    saveShowtime,
    deleteShowtime: (id: string) => mutate(() => showtimeService.remove(id)),
    addBooking,
    cancelBooking: (id: string) => mutate(() => bookingService.cancel(id)),
    saveReview,
    deleteReview: (id: string) => mutate(() => reviewService.remove(id)),
    createPlaylist: (name: string) => mutate(() => watchlistService.createPlaylist({ name })),
    deletePlaylist: (id: string) => mutate(() => watchlistService.removePlaylist(id)),
    toggleInPlaylist,
    removeHistory: (id: string) => mutate(() => streamingService.removeHistory(id)),
    clearHistory: () => mutate(() => streamingService.clearHistory()),
    saveProgress,
    editTicket: (id: string, ticket: Partial<SupportTicket>) => mutate(() => supportService.updateTicket(id, ticket)),
    deleteTicket: (id: string) => mutate(() => supportService.deleteTicket(id)),
    addTicket: (ticket: SupportTicket) => mutate(() => supportService.createTicket(ticket)),
    setTicketStatus: (id: string, status: SupportTicket["status"]) =>
      mutate(() => supportService.updateStatus(id, status)),
    savePromotion: (p: Promotion) =>
      mutate(() =>
        promotions.some((v) => v.id === p.id)
          ? promotionService.update(p.id, p)
          : promotionService.create(p),
      ),
    deletePromotion: (id: string) => mutate(() => promotionService.remove(id)),
    verifyPayment: (paymentId: number, status: string) =>
      mutate(() => paymentService.verify(paymentId, status)),
  };
}
const AppContext = createContext<ReturnType<typeof useAppState> | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const state = useAppState();
  return (
    <AppContext.Provider value={state}>
      {state.error && (
        <div role="alert" className="bg-destructive/10 p-4 text-center">
          {state.error} <button onClick={() => void state.refresh().catch(() => {})}>Retry</button>
        </div>
      )}
      {children}
    </AppContext.Provider>
  );
}
export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("AppProvider missing");
  return value;
}
