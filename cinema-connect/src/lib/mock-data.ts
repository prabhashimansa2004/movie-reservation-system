/**
 * CineVerse Cinema & Stream - Shared types, display constants, and static FAQ copy (business data comes from the API)
 */

export type SeatCategory = "regular" | "premium" | "vip";
export type SeatStatus = "available" | "reserved" | "maintenance";

export interface Seat {
  price?: number;
  id: string;
  row: string;
  number: number;
  category: SeatCategory;
  status: SeatStatus;
}

export interface Movie {
  streamUrl?: string;
  streamingPrice?: number | null;
  releaseDate?: string;
  id: string;
  title: string;
  genre: string;
  language: string;
  durationMins: number;
  rating: number;
  certificate: string;
  year: number;
  synopsis: string;
  hue: number;
  streamable: boolean;
  popularity: number;
  posterUrl: string;
  backdropUrl: string;
  trailerUrl: string;
  director: string;
  cast: string[];
}

export interface Hall {
  theatreId?: number;
  id: string;
  name: string;
  theatre: string;
  rows: number;
  cols: number;
  screenType: string;
}

export interface Showtime {
  status?: string;
  priceMultiplier?: number;
  id: string;
  movieId: string;
  hallId: string;
  theatre: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
}

export interface Booking {
  userId?: number;
  paymentId?: number;
  promoCode?: string | undefined;
  transactionReference?: string | undefined;
  createdAt?: string;
  id: string;
  reference: string;
  movieId: string;
  showtimeId: string;
  theatre: string;
  hall: string;
  date: string;
  time: string;
  seats: string[];
  total: number;
  paymentMethod?: "card" | "bank_slip";
  slipUrl?: string | undefined;
  status: "confirmed" | "cancelled" | "used" | "pending_verification";
}

export interface Review {
  id: string;
  movieId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  mine: boolean;
  isVerified?: boolean;
}

export interface SupportTicket {
  userId?: number;
  editRemainingMs?: number;
  editUntil?: number;
  id: string;
  subject: string;
  category: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved";
  message: string;
  createdAt: string;
}

export interface Promotion {
  minSpend?: number;
  id: string;
  code: string;
  title: string;
  discount: number;
  type: "percentage" | "flat";
  active: boolean;
  banner: boolean;
  isStackable: boolean;
  startsOn: string;
  endsOn: string;
}

export const CATEGORY_PRICE: Record<SeatCategory, number> = {
  regular: 850,
  premium: 1350,
  vip: 2100,
};

export const GENRES = [
  "All",
  "Sci-Fi",
  "Action",
  "Drama",
  "Thriller",
  "Animation",
  "Adventure",
  "Comedy",
  "Horror",
  "Romance",
] as const;

export const LANGUAGES = ["English", "Sinhala", "Tamil", "Hindi"] as const;

export const faqs = [
  {
    q: "How early should I arrive before showtime?",
    a: "Doors open 20 minutes before scheduled start time. Your digital QR code can be scanned directly from your phone screen.",
  },
  {
    q: "What is CineVerse's cancellation & refund policy?",
    a: "Cancellations > 24 hrs prior receive a 90% refund (10% processing fee). Cancellations 4 to 24 hrs prior receive a 50% refund. Cancellations < 4 hrs prior are strictly non-refundable.",
  },
  {
    q: "How does Bank Transfer / Slip Upload verification work?",
    a: "When you upload your bank payment slip during checkout, our counter team verifies the transaction ID and activates your e-ticket within 15-30 minutes.",
  },
  {
    q: "Can I download movies for offline viewing?",
    a: "Yes! Subscribers can download streamable titles in 1080p Full HD or 720p to watch without an internet connection.",
  },
];

export function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}
