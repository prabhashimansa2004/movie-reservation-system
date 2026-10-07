import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

/* ---------------- interceptors ---------------- */

api.interceptors.response.use(
  (response) => {
    if (response.data?.success === false) return Promise.reject(new Error(response.data.message));
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message ?? error.message ?? "Unexpected server error";
    return Promise.reject({ status, message, raw: error });
  },
);

export default api;

/* -------- Module 0: Dual-Role Authentication & Customer Profiles -------- */
export const authService = {
  login: (payload) => api.post("/auth/login", payload),
  logout: () => api.post("/auth/logout"),
  requestReset: (email) => api.post("/auth/forgot-password/request", { email }),
  resetPassword: (payload) => api.post("/auth/forgot-password/verify", payload),
  registerCustomer: (payload) => api.post("/auth/register/customer", payload),
};

/* -------- Module 1: Movie & Show Scheduling (Markas J.J.) -------- */
export const movieService = {
  getAll: (params) => api.get("/movies", { params }),
  getById: (id) => api.get(`/movies/${id}`),
  create: (payload) => api.post("/movies", payload),
  update: (id, payload) => api.put(`/movies/${id}`, payload),
  remove: (id) => api.delete(`/movies/${id}`),
};

export const showtimeService = {
  getAll: (params) => api.get("/showtimes", { params }),
  getByMovie: async (movieId) => {
    const r = await api.get("/showtimes");
    return { ...r, data: r.data.filter((s) => String(s.movieId) === String(movieId)) };
  },
  create: (payload) => api.post("/showtimes", payload),
  update: (id, payload) => api.put(`/showtimes/${id}`, payload),
  remove: (id) => api.delete(`/showtimes/${id}`),
  /** Server-side overlap guard: same hall + overlapping time window. */
  checkConflict: (payload) => api.post("/showtimes/conflict-check", payload),
};

/* -------- Module 2: Theatre & Seat Management (Sachinkumar M.) -------- */
export const theatreService = {
  getTheatres: () => api.get("/theatres"),
  getHalls: async (theatreId) => {
    const r = await api.get("/halls");
    return {
      ...r,
      data: theatreId ? r.data.filter((h) => String(h.theatreId) === String(theatreId)) : r.data,
    };
  },
  getAllHalls: () => api.get("/halls"),
  createHall: (payload) => api.post("/halls", payload),
  updateHall: (id, payload) => api.put(`/halls/${id}`, payload),
  removeHall: (id) => api.delete(`/halls/${id}`),
  getLayout: (hallId) => api.get(`/halls/${hallId}/seats`),
  saveLayout: (hallId, seats) => api.put(`/halls/${hallId}/seats`, { seats }),
};

/* -------- Module 3: Reservation & Profile (Athapaththu A.H.L.P.H.) -------- */
export const bookingService = {
  getAll: () => api.get("/bookings"),
  getSeatMap: (showtimeId) => api.get(`/showtimes/${showtimeId}/seat-map`),
  reserve: (payload) => api.post("/bookings/reserve", payload),
  create: (payload) => api.post("/bookings", payload),
  history: (userId) => api.get(`/bookings/user/${userId}`),
  cancel: (bookingId) => api.delete(`/bookings/${bookingId}`),
  eTicket: (bookingId) => api.get(`/bookings/${bookingId}/e-ticket`),
};

export const profileService = {
  me: () => api.get("/users/me"),
  update: (payload) => api.put("/users/me", payload),
  remove: () => api.delete("/users/me"),
};

/* -------- Module 4: Online Streaming (Rividini M.S.D.) -------- */
export const streamingService = {
  access: (movieId) => api.get(`/stream/${movieId}/access`),
  purchase: (movieId, payload) => api.post(`/payments/streaming/${movieId}`, payload),
  getStream: (movieId) => api.get(`/stream/${movieId}`),
  continueWatching: () => api.get("/stream/continue-watching"),
  saveProgress: (movieId, seconds) => api.post(`/stream/${movieId}/progress`, { seconds }),
  history: () => api.get("/stream/history"),
  removeHistory: (entryId) => api.delete(`/stream/history/${entryId}`),
  clearHistory: () => api.delete("/stream/history"),
};

export const watchlistService = {
  getPlaylists: () => api.get("/watchlists"),
  createPlaylist: (payload) => api.post("/watchlists", payload),
  removePlaylist: (id) => api.delete(`/watchlists/${id}`),
  addItem: (id, movieId) => api.post(`/watchlists/${id}/items`, { movieId }),
  removeItem: (id, movieId) => api.delete(`/watchlists/${id}/items/${movieId}`),
};

/* -------- Module 5: Recommendation & Feedback (Welivita W.A.L.V.N.) -------- */
export const reviewService = {
  getAll: () => api.get("/reviews"),
  getByMovie: (movieId) => api.get(`/movies/${movieId}/reviews`),
  create: (movieId, payload) => api.post(`/movies/${movieId}/reviews`, payload),
  update: (reviewId, payload) => api.put(`/reviews/${reviewId}`, payload),
  remove: (reviewId) => api.delete(`/reviews/${reviewId}`),
};

export const recommendationService = {
  forUser: () => api.get("/customer/recommendations"),
};

/* -------- Module 6: Help, Support & Promotions (Saranga P.K.R.) -------- */
export const supportService = {
  updateTicket: (id, payload) => api.put(`/support/tickets/${id}`, payload),
  deleteTicket: (id) => api.delete(`/support/tickets/${id}`),
  createTicket: (payload) => api.post("/support/tickets", payload),
  myTickets: () => api.get("/support/tickets"),
  reply: (ticketId, message) => api.post(`/support/tickets/${ticketId}/replies`, { message }),
  updateStatus: (ticketId, status) => api.patch(`/support/tickets/${ticketId}`, { status }),
};

export const promotionService = {
  getAll: () => api.get("/promotions"),
  getActiveBanners: async () => {
    const r = await api.get("/promotions");
    return { ...r, data: r.data.filter((p) => p.active && p.banner) };
  },
  create: (payload) => api.post("/promotions", payload),
  update: (id, payload) => api.put(`/promotions/${id}`, payload),
  remove: (id) => api.delete(`/promotions/${id}`),
  validateCode: (code) => api.get(`/promotions/validate/${code}`),
};

export const paymentService = {
  pending: () => api.get("/counter/slips/pending"),
  verify: (paymentId, status) => api.put(`/counter/slips/${paymentId}/verify`, { status }),
};
