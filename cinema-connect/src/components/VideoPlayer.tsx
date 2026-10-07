import api, { streamingService } from "@/services/api";
import { useApp } from "@/context/AppContext";
import { useEffect, useRef, useState } from "react";
import {
  BookmarkCheck,
  Captions,
  Download,
  FileDown,
  HardDrive,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const QUALITIES = ["Source"];
const AUDIO_TRACKS = ["Original audio"];
const SUBTITLES = ["Off"];
const SPEEDS = ["0.5x", "1x", "1.25x", "1.5x", "2x"];

const DOWNLOAD_OPTIONS = [
  { quality: "Source", size: "Source file", resolution: "Original quality", bitrate: "Provider dependent" },
];

function fmt(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

interface VideoPlayerProps {
  movieId: string;
  title: string;
  hue: number;
  durationMins: number;
  startProgress?: number | undefined;
  onProgress?: ((percent: number) => void) | undefined;
}

export function VideoPlayer({
  movieId,
  title,
  hue,
  durationMins,
  startProgress = 0,
  onProgress,
}: VideoPlayerProps) {
  const { saveProgress, user } = useApp();
  const saver = useRef(saveProgress);
  saver.current = saveProgress;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaError, setMediaError] = useState("");
  useEffect(() => {
    let active=true;setMediaUrl("");setMediaError("");
    streamingService
      .getStream(movieId)
      .then((r: any) => {if(active)setMediaUrl(r.data.url);})
      .catch((e: any) => {if(active)setMediaError(e.message);});
    return () => {active=false;};
  }, [movieId]);
  const duration = durationMins * 60;
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState((startProgress / 100) * duration);
  const [volume, setVolume] = useState(85);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState("Source");
  const [audio, setAudio] = useState(AUDIO_TRACKS[0]!);
  const [subtitle, setSubtitle] = useState("Off");
  const [speed, setSpeed] = useState("1x");
  const [savedBadge, setSavedBadge] = useState(false);

  // Download manager state
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [downloadingQuality, setDownloadingQuality] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const frameRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(time);
  timeRef.current = time;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      v.play().catch(() => setPlaying(false));
    } else {
      v.pause();
    }
  }, [playing]);
  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.volume = volume / 100;
      v.muted = muted;
      v.playbackRate = parseFloat(speed);
    }
  }, [volume, muted, speed]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (timeRef.current > 0 && videoRef.current && !videoRef.current.paused)
        void saver.current(movieId, Math.floor(timeRef.current));
    }, 10000);
    return () => {
      clearInterval(timer);
      if (timeRef.current > 0) void saver.current(movieId, Math.floor(timeRef.current));
    };
  }, [movieId]);
  const seek = (seconds: number) => {
    const v = videoRef.current;
    if (v && mediaUrl) {
      v.currentTime = seconds;
      setTime(seconds);
    }
  };
  const handleManualSave = async () => {
    if (!mediaUrl) {
      toast.error(mediaError || "No playable media configured.");
      return;
    }
    if (await saveProgress(movieId, Math.floor(time))) {
      setSavedBadge(true);
      toast.success("Playback position saved to your account.");
      setTimeout(() => setSavedBadge(false), 3000);
    }
  };
  const handleStartDownload = async (opt: (typeof DOWNLOAD_OPTIONS)[0]) => {
    try {
      const r = await api.post("/streaming/download", {
        userId: user.id,
        movieId: Number(movieId),
        qualityTier: opt.quality.split(" ")[0],
      });
      window.open(r.data.signedDownloadUrl, "_blank", "noopener,noreferrer");
      setDownloadModalOpen(false);
      toast.info("Download link opened; completion depends on your browser.");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const percent = (time / duration) * 100;

  return (
    <div
      ref={frameRef}
      className="glass-panel overflow-hidden rounded-2xl border border-white/10 shadow-panel relative"
    >
      {/* Video Viewport Canvas */}
      <div
        className="relative aspect-video w-full overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(90% 70% at 50% 40%, oklch(0.45 0.14 ${hue}) 0%, oklch(0.18 0.04 ${hue}) 60%, #0B0F17 100%)`,
        }}
      >
        {mediaUrl ? (
          <video
            ref={videoRef}
            src={mediaUrl}
            className="absolute inset-0 h-full w-full"
            onLoadedMetadata={() => {
              if (videoRef.current) videoRef.current.currentTime = (startProgress / 100) * duration;
            }}
            onTimeUpdate={() => setTime(videoRef.current?.currentTime ?? 0)}
            onEnded={() => {
              setPlaying(false);
              void saveProgress(movieId, Math.floor(timeRef.current));
            }}
            onError={() =>
              setMediaError("The configured media URL cannot be played by this browser.")
            }
          />
        ) : (
          <p className="absolute inset-0 grid place-items-center p-8 text-center">
            {mediaError || "Loading media…"}
          </p>
        )}

        {/* Top Floating Badges */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 z-10">
          <Badge className="bg-slate-900/80 backdrop-blur border border-cyan-500/40 text-cyan-300 font-mono">
            {quality === "Auto" ? "Auto (1080p)" : quality}
          </Badge>
          <Badge className="bg-slate-900/80 backdrop-blur border border-slate-700 text-slate-200">
            {audio}
          </Badge>
          {subtitle !== "Off" && (
            <Badge className="bg-slate-900/80 backdrop-blur border border-slate-700 text-slate-200">
              CC {subtitle}
            </Badge>
          )}
          {savedBadge && (
            <Badge className="bg-emerald-500 text-slate-950 font-bold animate-fade-in">
              <BookmarkCheck className="size-3 mr-1 inline" /> Position saved
            </Badge>
          )}
        </div>

        {/* Big Center Play/Pause Button */}
        <button
          type="button"
          disabled={!mediaUrl}
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause" : "Play"}
          className="absolute inset-0 grid place-items-center z-10"
        >
          <span
            className={cn(
              "grid size-20 place-items-center rounded-full border border-cyan-400/60 bg-slate-950/60 backdrop-blur transition-all",
              playing ? "scale-90 opacity-0 hover:opacity-100" : "scale-100 shadow-glow-cyan",
            )}
          >
            {playing ? (
              <Pause className="size-8 text-cyan-400" />
            ) : (
              <Play className="ml-1 size-8 text-cyan-400" />
            )}
          </span>
        </button>
      </div>

      {/* Offline Download Progress Banner if active */}
      {downloadingQuality && (
        <div className="bg-cyan-950/80 border-t border-cyan-500/30 px-4 py-2 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 text-cyan-300">
            <FileDown className="size-4 animate-bounce text-primary" />
            Downloading for offline viewing ({downloadingQuality})… {downloadProgress}%
          </span>
          <div className="w-32 bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${downloadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Bottom Transport Controls */}
      <div className="space-y-3 border-t border-white/10 p-4 bg-slate-950/90 backdrop-blur-md">
        {/* Timeline Slider */}
        <div className="flex items-center gap-3">
          <span className="w-14 shrink-0 font-mono text-xs text-muted-foreground">{fmt(time)}</span>
          <Slider
            value={[percent]}
            max={100}
            step={0.1}
            onValueChange={([v]) => seek(((v ?? 0) / 100) * duration)}
            aria-label="Seek"
            className="cursor-pointer"
          />
          <span className="w-14 shrink-0 text-right font-mono text-xs text-muted-foreground">
            -{fmt(duration - time)}
          </span>
        </div>

        {/* Control Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => seek(Math.max(0, time - 10))}
            aria-label="Back 10s"
          >
            <RotateCcw className="size-4" />
          </Button>
          <Button
            size="icon"
            disabled={!mediaUrl}
            onClick={() => setPlaying((p) => !p)}
            className="bg-primary text-slate-950 font-bold"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => seek(Math.min(duration, time + 10))}
            aria-label="Forward 10s"
          >
            <RotateCw className="size-4" />
          </Button>

          {/* Volume Control */}
          <div className="ml-1 flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted || volume === 0 ? (
                <VolumeX className="size-4 text-destructive" />
              ) : (
                <Volume2 className="size-4" />
              )}
            </Button>
            <div className="w-20">
              <Slider
                value={[muted ? 0 : volume]}
                max={100}
                onValueChange={([v]) => {
                  setVolume(v ?? 0);
                  setMuted(false);
                }}
                aria-label="Volume"
              />
            </div>
          </div>

          <p className="mx-3 hidden truncate text-sm font-semibold text-white sm:block">{title}</p>

          <div className="ml-auto flex items-center gap-1.5">
            {/* Download for Offline Viewing Button */}
            <Button
              size="sm"
              variant="outline"
              disabled={!mediaUrl}
              onClick={() => setDownloadModalOpen(true)}
              className="text-xs gap-1.5 border-slate-700 bg-slate-900/60 hover:border-cyan-400 text-cyan-300"
            >
              <Download className="size-3.5 text-primary" /> Download
            </Button>

            {/* Save position button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleManualSave}
              className="hidden sm:inline-flex text-xs gap-1.5 text-muted-foreground hover:text-white"
            >
              <BookmarkCheck className="size-3.5" /> Save
            </Button>

            {/* Subtitles dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost" aria-label="Subtitles">
                  <Captions className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700">
                <DropdownMenuLabel>Subtitles</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={subtitle} onValueChange={setSubtitle}>
                  {SUBTITLES.map((s) => (
                    <DropdownMenuRadioItem key={s} value={s}>
                      {s}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Quality & Playback settings */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost" aria-label="Settings">
                  <Settings className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-slate-700">
                <DropdownMenuLabel>Streaming Quality</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={quality} onValueChange={setQuality}>
                  {QUALITIES.map((q) => (
                    <DropdownMenuRadioItem key={q} value={q}>
                      {q === "1080p" ? "1080p Full HD" : q === "720p" ? "720p HD" : q}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator className="bg-slate-800" />
                <DropdownMenuLabel>Audio Track</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={audio} onValueChange={setAudio}>
                  {AUDIO_TRACKS.map((a) => (
                    <DropdownMenuRadioItem key={a} value={a}>
                      {a}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator className="bg-slate-800" />
                <DropdownMenuLabel>Playback Speed</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>
                  {SPEEDS.map((s) => (
                    <DropdownMenuRadioItem key={s} value={s}>
                      {s}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Fullscreen */}
            <Button
              size="icon"
              variant="ghost"
              aria-label="Fullscreen"
              onClick={() => frameRef.current?.requestFullscreen?.()}
            >
              <Maximize2 className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* OFFLINE DOWNLOAD MANAGER MODAL */}
      <Dialog open={downloadModalOpen} onOpenChange={setDownloadModalOpen}>
        <DialogContent className="bg-slate-950 border-slate-800 text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-cyan-400 font-display text-2xl">
              <Download className="size-5 text-primary" /> Download for Offline Viewing
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-4 pt-2 text-slate-300">
                <p className="text-sm">
                  Save <strong>{title}</strong> to your local device to watch anytime without an
                  internet connection.
                </p>

                <div className="space-y-2.5">
                  {DOWNLOAD_OPTIONS.map((opt) => (
                    <button
                      key={opt.quality}
                      type="button"
                      onClick={() => handleStartDownload(opt)}
                      className="w-full flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 hover:border-cyan-400 hover:bg-slate-900 transition-all text-left group"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                          {opt.quality}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {opt.resolution} · {opt.bitrate}
                        </p>
                      </div>
                      <span className="rounded-lg bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                        {opt.size}
                      </span>
                    </button>
                  ))}
                </div>

                <p className="text-[11px] text-muted-foreground">
                  * Requires your approved streaming purchase. File availability and download behavior depend on the configured media provider.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
