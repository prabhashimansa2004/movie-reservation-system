import { useEffect, useState } from "react";
import { CheckoutPayment } from "@/components/CheckoutPayment";
import { streamingService } from "@/services/api";
import { formatLKR } from "@/lib/mock-data";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, ListPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { VideoPlayer } from "@/components/VideoPlayer";
import { MoviePoster } from "@/components/MoviePoster";
import { useApp } from "@/context/AppContext";
import { movieService } from "@/services/api";
import { mapMovie } from "@/context/AppContext";

export const Route = createFileRoute("/watch/$movieId")({
  loader: async ({ params }) => ({
    movie: mapMovie((await movieService.getById(params.movieId)).data),
  }),
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Title unavailable — CineReserve" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { movie } = loaderData;
    return {
      meta: [
        { title: `Watch ${movie.title} | CineReserve Streaming` },
        {
          name: "description",
          content: `Stream ${movie.title} in up to 1080p with multi-language audio and subtitles.`,
        },
        { property: "og:title", content: `Watch ${movie.title} | CineReserve` },
        {
          property: "og:description",
          content: `Stream ${movie.title} with quality, audio and subtitle controls.`,
        },
      ],
    };
  },
  component: WatchPage,
});

function WatchPage() {
  const { movie } = Route.useLoaderData();
  const { continueWatching, playlists, toggleInPlaylist, movies, user } = useApp();
  const [access, setAccess] = useState<{purchased:boolean;status:string;price:number|null;available:boolean;streamable:boolean} | null>(null);
  const [error,setError] = useState("");
  const [retry,setRetry] = useState(0);
  const [accessKey,setAccessKey] = useState("");
  const currentKey=`${user.id}:${movie.id}`;
  const refreshAccess=async () => {
    const result=await streamingService.access(movie.id);
    setAccess(result.data);setAccessKey(currentKey);setError("");
  };
  useEffect(() => {
    let active=true;setAccess(null);setError("");setAccessKey("");
    if(user.id)streamingService.access(movie.id).then((r:any) => {if(active){setAccess(r.data);setAccessKey(currentKey);}}).catch((e:any) => {if(active)setError(e.message);});
    return () => {active=false;};
  },[movie.id,user.id,retry]);
  const verified=accessKey===currentKey ? access : null;
  const progress = continueWatching.find((c) => c.movieId === movie.id)?.progress ?? 0;
  const upNext = movies.filter((m) => m.streamable && m.id !== movie.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Button asChild variant="ghost" size="sm">
        <Link to="/stream">
          <ChevronLeft className="size-4" /> Back to library
        </Link>
      </Button>

      <div className="mt-4">
        {!user.id ? <div className="rounded-xl border border-border p-6"><p>Sign in to purchase or access this movie.</p><Button asChild className="mt-3"><Link to="/login">Sign in</Link></Button></div>
          : error ? <div className="rounded-xl border border-border p-6"><p>{error}</p><Button className="mt-3" onClick={() => setRetry(v => v+1)}>Retry</Button></div>
          : !verified ? <p>Checking your streaming purchase…</p>
          : verified.purchased ? <VideoPlayer key={currentKey} movieId={movie.id} title={movie.title} hue={movie.hue} durationMins={movie.durationMins} startProgress={progress} />
          : verified.status === "PENDING" ? <div className="rounded-xl border border-border p-6"><h2 className="font-display text-2xl">Receipt awaiting approval</h2><p>Streaming and downloading will become available after staff approve your receipt.</p><Button className="mt-3" onClick={() => setRetry(v => v+1)}>Check payment status</Button></div>
          : !verified.available ? <p className="rounded-xl border border-border p-6">This movie is not available for purchase yet. Staff must configure its streaming price and playable media.</p>
          : <div className="max-w-xl rounded-xl border border-border bg-card p-6">
              <h2 className="font-display text-3xl">Purchase {movie.title}</h2>
              <p className="my-4 text-sm text-muted-foreground">{formatLKR(Number(verified.price))} · Streaming and download access. Existing purchases remain available when you return.</p>
              {verified.status === "REJECTED" && <p className="mb-3 text-sm text-destructive">Your previous receipt was rejected. You can submit a new payment.</p>}
              <CheckoutPayment purchaseKind="streaming" totalAmount={Number(verified.price)} onPaymentSuccess={async details => {
                const result=await streamingService.purchase(movie.id,{paymentMethod:details.method === "card" ? "ONLINE_CARD" : "BANK_SLIP",slipImageUrl:details.slipUrl,transactionReference:details.transactionReference});
                toast.success(result.data.message ?? "Purchase status saved");
                try {await refreshAccess();} catch {setError("Payment was submitted, but status could not be refreshed. Click Retry to check it.");}
              }} />
            </div>}

      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-none">{movie.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge>{movie.certificate}</Badge>
            <Badge variant="secondary">{movie.genre}</Badge>
            <Badge variant="secondary">{movie.language}</Badge>
            <Badge variant="outline">{movie.year}</Badge>
          </div>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">{movie.synopsis}</p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <ListPlus className="size-4" /> Add to watchlist
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Your playlists</DropdownMenuLabel>
            {playlists.map((pl) => (
              <DropdownMenuCheckboxItem
                key={pl.id}
                checked={pl.movieIds.includes(movie.id)}
                onCheckedChange={async () => {
                  if (!(await toggleInPlaylist(pl.id, movie.id))) return;
                  toast.success(`Updated ${pl.name}`);
                }}
              >
                {pl.name}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Up next</h2>
        <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-4">
          {upNext.map((m) => (
            <Link key={m.id} to="/watch/$movieId" params={{ movieId: m.id }} className="group">
              <MoviePoster movie={m} className="transition-transform group-hover:-translate-y-1" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
