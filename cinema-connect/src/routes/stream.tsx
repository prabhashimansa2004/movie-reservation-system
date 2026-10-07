import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { History, ListPlus, Play, Plus, Sparkles, Trash2, Tv2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoviePoster } from "@/components/MoviePoster";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/stream")({
  head: () => ({
    meta: [
      { title: "CineStream HD — 4K Movies On Demand | CineVerse" },
      {
        name: "description",
        content:
          "Resume where you left off, build custom watchlists and download blockbusters for offline viewing. CineVerse streaming library.",
      },
      { property: "og:title", content: "CineStream HD | CineVerse" },
      {
        property: "og:description",
        content: "4K movies, subtitles, multi-language audio, and offline downloads.",
      },
    ],
  }),
  component: StreamPage,
});

function StreamPage() {
  const {
    movies,
    continueWatching,
    playlists,
    createPlaylist,
    deletePlaylist,
    toggleInPlaylist,
    history,
    removeHistory,
    clearHistory,
  } = useApp();
  const [newList, setNewList] = useState("");

  const streamable = movies.filter((m) => m.streamable);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-12">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="grid size-8 place-items-center rounded-lg bg-gradient-to-tr from-accent to-primary p-0.5 shadow-glow-violet">
              <div className="grid size-full place-items-center rounded-[6px] bg-[#0B0F17]">
                <Tv2 className="size-4 text-accent" />
              </div>
            </div>
            <span className="font-display text-3xl tracking-widest bg-gradient-to-r from-white via-violet-200 to-accent bg-clip-text text-transparent">
              CINESTREAM HD
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Premium 4K catalogue — download for offline, pick up on any device.
          </p>
        </div>
        <Badge className="border border-accent/40 bg-accent/15 text-accent font-semibold">
          <Sparkles className="size-3 mr-1.5" /> {streamable.length} Titles Available
        </Badge>
      </div>

      {/* Continue Watching Section */}
      {continueWatching.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide mb-4">
            <Play className="size-5 text-primary" /> Continue Watching
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {continueWatching.map((entry) => {
              const movie = movies.find((m) => m.id === entry.movieId);
              if (!movie) return null;
              return (
                <Link
                  key={entry.movieId}
                  to="/watch/$movieId"
                  params={{ movieId: movie.id }}
                  className="group glass-card flex gap-4 rounded-2xl border border-white/8 p-4"
                >
                  <div className="relative w-24 shrink-0 overflow-hidden rounded-xl">
                    <MoviePoster movie={movie} />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-slate-950/60 transition-opacity rounded-xl">
                      <Play className="size-7 text-cyan-400" />
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
                    <div>
                      <p className="truncate font-semibold text-white">{movie.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {entry.remainingMins} min remaining
                      </p>
                    </div>
                    <div>
                      <Progress value={entry.progress} className="h-1.5 bg-slate-800" />
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-cyan-400 font-medium">
                        <Play className="size-3" /> Resume · {entry.progress}% watched
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="catalogue" className="space-y-6">
        <TabsList className="bg-slate-900/80 border border-slate-800 p-1 rounded-xl h-auto gap-1">
          <TabsTrigger
            value="catalogue"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-cyan-500 data-[state=active]:text-slate-950 data-[state=active]:font-bold rounded-lg"
          >
            4K Catalogue
          </TabsTrigger>
          <TabsTrigger
            value="playlists"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-accent data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:font-bold rounded-lg"
          >
            My Watchlists
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg">
            Watch History
          </TabsTrigger>
        </TabsList>

        {/* CATALOGUE TAB */}
        <TabsContent value="catalogue">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {streamable.map((movie) => (
              <div key={movie.id} className="space-y-2">
                <Link to="/watch/$movieId" params={{ movieId: movie.id }} className="group block">
                  <div className="relative overflow-hidden rounded-xl">
                    <MoviePoster
                      movie={movie}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                      <div className="grid size-14 place-items-center rounded-full border border-cyan-400/60 bg-slate-950/70 shadow-glow-cyan">
                        <Play className="ml-0.5 size-6 text-cyan-400" />
                      </div>
                    </div>
                    {/* 4K badge */}
                    <span className="absolute top-2 left-2 rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      4K
                    </span>
                  </div>
                  <div className="mt-2 px-0.5">
                    <p className="truncate text-sm font-semibold text-white">{movie.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {movie.genre} · {movie.durationMins}m
                    </p>
                  </div>
                </Link>

                {/* Watchlist Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs border-slate-700 bg-slate-900/60 hover:border-accent/60 gap-1.5"
                    >
                      <ListPlus className="size-3.5" /> Watchlist
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="bg-slate-900 border-slate-700">
                    <DropdownMenuLabel>Add to playlist</DropdownMenuLabel>
                    {playlists.length === 0 && (
                      <p className="px-2 py-1.5 text-xs text-muted-foreground">No playlists yet.</p>
                    )}
                    {playlists.map((pl) => (
                      <DropdownMenuCheckboxItem
                        key={pl.id}
                        checked={pl.movieIds.includes(movie.id)}
                        onCheckedChange={() => void toggleInPlaylist(pl.id, movie.id)}
                      >
                        {pl.name}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* WATCHLISTS TAB */}
        <TabsContent value="playlists" className="space-y-6">
          <form
            className="flex max-w-sm gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newList.trim()) return;
              if (!(await createPlaylist(newList.trim()))) return;
              setNewList("");
              toast.success("Watchlist created!");
            }}
          >
            <Input
              value={newList}
              onChange={(e) => setNewList(e.target.value)}
              placeholder="New watchlist name…"
              className="bg-slate-950/70 border-slate-700 h-10"
            />
            <Button type="submit" className="bg-accent text-white gap-1.5">
              <Plus className="size-4" /> Create
            </Button>
          </form>

          {playlists.length === 0 && (
            <p className="text-sm text-muted-foreground py-8 text-center">
              You haven't created any watchlists yet. Create your first one above!
            </p>
          )}

          {playlists.map((pl) => (
            <div key={pl.id} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-2xl tracking-wide">
                  {pl.name}{" "}
                  <Badge variant="secondary" className="align-middle text-xs">
                    {pl.movieIds.length}
                  </Badge>
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    if (!(await deletePlaylist(pl.id))) return;
                    toast.success("Watchlist removed");
                  }}
                  className="text-xs text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5 mr-1" /> Delete
                </Button>
              </div>
              {pl.movieIds.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Empty — add titles from the Catalogue tab.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
                  {pl.movieIds.map((id) => {
                    const movie = movies.find((m) => m.id === id);
                    if (!movie) return null;
                    return (
                      <div key={id} className="relative">
                        <Link to="/watch/$movieId" params={{ movieId: id }}>
                          <MoviePoster movie={movie} className="rounded-lg" />
                        </Link>
                        <Button
                          size="icon"
                          variant="secondary"
                          className="absolute -right-2 -top-2 size-6 rounded-full bg-slate-800 border border-slate-700 hover:bg-destructive"
                          aria-label={`Remove ${movie.title}`}
                          onClick={() => void toggleInPlaylist(pl.id, id)}
                        >
                          <X className="size-3" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </TabsContent>

        {/* HISTORY TAB */}
        <TabsContent value="history">
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 font-display text-2xl">
              <History className="size-5 text-primary" /> Recently Watched
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                if (!(await clearHistory())) return;
                toast.success("Watch history cleared");
              }}
              className="text-xs border-slate-700"
            >
              Clear all
            </Button>
          </div>

          {history.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              Your watch history is empty. Start streaming a title to see it here!
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border overflow-hidden">
              {history.map((entry) => {
                const movie = movies.find((m) => m.id === entry.movieId);
                return (
                  <li key={entry.id} className="flex items-center gap-4 bg-slate-950/70 px-5 py-4">
                    {movie && (
                      <div className="w-10 shrink-0">
                        <MoviePoster movie={movie} className="rounded-md" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">
                        {movie?.title ?? "Removed title"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {String(entry.watchedAt).slice(0, 10)}
                      </p>
                    </div>
                    {movie && (
                      <Link
                        to="/watch/$movieId"
                        params={{ movieId: movie.id }}
                        className="shrink-0"
                      >
                        <Button size="sm" variant="ghost" className="text-xs text-cyan-400 gap-1">
                          <Play className="size-3" /> Resume
                        </Button>
                      </Link>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="shrink-0"
                      aria-label="Remove from history"
                      onClick={() => void removeHistory(entry.id)}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
