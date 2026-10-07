import { mediaUrl } from "@/lib/media-url";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApp } from "@/context/AppContext";
import { GENRES, LANGUAGES, type Movie } from "@/lib/mock-data";

export const Route = createFileRoute("/staff/movies")({
  component: StaffMovies,
});

const EMPTY: Movie = {
  posterUrl: "",
  backdropUrl: "",
  trailerUrl: "",
  streamUrl: "",
  director: "",
  cast: [],
  id: "",
  title: "",
  genre: "Drama",
  language: "English",
  durationMins: 120,
  rating: 0,
  certificate: "PG",
  year: new Date().getFullYear(),
  synopsis: "",
  hue: 200,
  streamable: false,
  popularity: 50,
};

function StaffMovies() {
  const { movies, saveMovie, deleteMovie, showtimes } = useApp();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Movie>(EMPTY);
  const [isNew, setIsNew] = useState(true);

  const openNew = () => {
    setDraft({ ...EMPTY, hue: Math.floor(Math.random() * 360) });
    setIsNew(true);
    setOpen(true);
  };

  const openEdit = (movie: Movie) => {
    setDraft(movie);
    setIsNew(false);
    setOpen(true);
  };

  const submit = async () => {
    if (!draft.title.trim()) {
      toast.error("Title is required.");
      return;
    }
    if ([draft.posterUrl, draft.trailerUrl, draft.streamUrl].some(url => url?.trim() && !mediaUrl(url))) {
      toast.error("Enter a valid http:// or https:// media URL (maximum 500 characters)."); return;
    }
    if (draft.streamingPrice != null && (!Number.isFinite(draft.streamingPrice) || draft.streamingPrice <= 0)) { toast.error("Set a positive streaming price."); return; }
    if (!(await saveMovie({ ...draft, id: draft.id || `m${Date.now()}` }))) return;
    setOpen(false);
    toast.success(isNew ? "Movie added" : "Movie updated");
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Movie catalogue</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Module 1 · Add, edit and remove films screened across all theatres.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="size-4" /> Add movie
        </Button>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Genre</TableHead>
              <TableHead>Language</TableHead>
              <TableHead>Runtime</TableHead>
              <TableHead>Shows</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movies.map((movie) => (
              <TableRow key={movie.id}>
                <TableCell className="font-medium">
                  {movie.title}
                  {movie.streamable && (
                    <Badge variant="secondary" className="ml-2">
                      Streaming
                    </Badge>
                  )}
                </TableCell>
                <TableCell>{movie.genre}</TableCell>
                <TableCell>{movie.language}</TableCell>
                <TableCell>{movie.durationMins} min</TableCell>
                <TableCell>{showtimes.filter((s) => s.movieId === movie.id).length}</TableCell>
                <TableCell className="text-right">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openEdit(movie)}
                    aria-label={`Edit ${movie.title}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${movie.title}`}
                    onClick={async () => {
                      if (!(await deleteMovie(movie.id))) return;
                      toast.success(`${movie.title} removed (and its showtimes)`);
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isNew ? "Add a movie" : `Edit ${draft.title}`}</DialogTitle>
            <DialogDescription>
              Saved through POST/PUT /api/movies on the Spring Boot service.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Genre</Label>
                <Select value={draft.genre} onValueChange={(v) => setDraft({ ...draft, genre: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GENRES.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Language</Label>
                <Select
                  value={draft.language}
                  onValueChange={(v) => setDraft({ ...draft, language: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l} value={l}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Runtime (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={draft.durationMins}
                  onChange={(e) => setDraft({ ...draft, durationMins: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="certificate">Certificate</Label>
                <Input
                  id="certificate"
                  value={draft.certificate}
                  onChange={(e) => setDraft({ ...draft, certificate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="poster-url">Poster image URL (optional)</Label>
              <Input id="poster-url" type="url" maxLength={500} value={draft.posterUrl ?? ""} onChange={e => setDraft({...draft, posterUrl:e.target.value})} placeholder="https://example.com/poster.jpg" />
              <p className="text-xs text-muted-foreground">Use a direct image URL. Existing movies can leave this empty.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="trailer-url">Trailer URL (optional)</Label>
              <Input id="trailer-url" type="url" maxLength={500} value={draft.trailerUrl ?? ""} onChange={e => setDraft({...draft, trailerUrl:e.target.value})} placeholder="https://www.youtube.com/watch?v=..." />
              <p className="text-xs text-muted-foreground">YouTube, Vimeo or another video page; opens in a new tab.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stream-url">Full movie stream URL (optional)</Label>
              <Input id="stream-url" type="url" maxLength={500} value={draft.streamUrl ?? ""} onChange={e => setDraft({...draft, streamUrl:e.target.value})} placeholder="https://your-authorized-host/movie.mp4" />
              <p className="text-xs text-muted-foreground">Use a playable full movie file URL. Do not enter a YouTube or trailer page URL here.</p>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.streamable} onChange={e => setDraft({...draft, streamable:e.target.checked})} /> Available for online streaming</label>
            <div className="space-y-2">
              <Label htmlFor="streaming-price">Streaming purchase price (LKR)</Label>
              <Input id="streaming-price" type="number" min="0.01" step="0.01" value={draft.streamingPrice ?? ""} onChange={e => setDraft({...draft, streamingPrice:e.target.value === "" ? null : Number(e.target.value)})} />
              <p className="text-xs text-muted-foreground">A price and configured movie media are required before customers can purchase.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="synopsis">Synopsis</Label>
              <Textarea
                id="synopsis"
                rows={3}
                value={draft.synopsis}
                onChange={(e) => setDraft({ ...draft, synopsis: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>{isNew ? "Add movie" : "Save changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
