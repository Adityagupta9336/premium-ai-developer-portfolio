import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { animationClips, formatBytes, type AnimationClip } from "@/data/animations";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FadeUp } from "@/components/ui/FadeUp";
import { cn } from "@/utils/cn";

type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
type FsVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function ControlIcon({ name }: { name: "play" | "pause" | "mute" | "sound" | "full" | "exit" }) {
  const path = {
    play: <path d="M7 4.5v15l13-7.5z" fill="currentColor" />,
    pause: <path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" />,
    mute: (
      <path
        d="M4 9v6h4l5 4V5L8 9H4zm13.5 1.5L21 14m0-3.5L17.5 14"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    ),
    sound: (
      <path
        d="M4 9v6h4l5 4V5L8 9H4zm12 0a4 4 0 010 6m2.5-9a8 8 0 010 12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    ),
    full: (
      <path
        d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    ),
    exit: (
      <path
        d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    ),
  }[name];
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden>
      {path}
    </svg>
  );
}

interface AnimationCardProps {
  clip: AnimationClip;
  index: number;
  onPlayStart: (id: string) => void;
  registerVideo: (id: string, el: HTMLVideoElement | null) => void;
}

function AnimationCard({ clip, index, onPlayStart, registerVideo }: AnimationCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const pendingPlayRef = useRef(false);

  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [duration, setDuration] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(
    clip.width && clip.height ? { w: clip.width, h: clip.height } : null,
  );
  const [hasError, setHasError] = useState(!clip.isSupportedVideo);

  // Lazy-load the video source only when the card approaches the viewport.
  useEffect(() => {
    const el = cardRef.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === frameRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const setRef = useCallback(
    (el: HTMLVideoElement | null) => {
      localVideoRef.current = el;
      registerVideo(clip.id, el);
      if (el && pendingPlayRef.current) {
        pendingPlayRef.current = false;
        el.play().catch(() => {});
      }
    },
    [clip.id, registerVideo],
  );

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (v.videoWidth > 0 && v.videoHeight > 0) {
      setDims({ w: v.videoWidth, h: v.videoHeight });
    }
    if (Number.isFinite(v.duration) && v.duration > 0) {
      const m = Math.floor(v.duration / 60);
      const s = Math.floor(v.duration % 60);
      setDuration(`${m}:${String(s).padStart(2, "0")}`);
    }
  };

  const togglePlay = () => {
    if (!inView) {
      pendingPlayRef.current = true;
      setInView(true);
      return;
    }
    const v = localVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const toggleMute = () => {
    const v = localVideoRef.current;
    if (!v) {
      setIsMuted((m) => !m);
      return;
    }
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  const toggleFullscreen = () => {
    const frame = frameRef.current as FsEl | null;
    const v = localVideoRef.current as FsVideo | null;
    if (!frame) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (frame.requestFullscreen) {
      void frame.requestFullscreen();
    } else if (frame.webkitRequestFullscreen) {
      void frame.webkitRequestFullscreen();
    } else if (v?.webkitEnterFullscreen) {
      v.webkitEnterFullscreen();
    }
  };

  const aspectValue = dims ? `${dims.w} / ${dims.h}` : "16 / 9";
  const orientationLabel = dims ? (dims.h > dims.w ? "Portrait" : dims.w === dims.h ? "Square" : "Landscape") : "Video";
  const fileSize = formatBytes(clip.sizeBytes);

  return (
    <article
      ref={cardRef}
      data-anim-card
      className="group relative flex w-full flex-col rounded-[1.5rem] border border-paper/15 bg-[#141414] p-3 transition-colors duration-500 hover:border-vermilion/55 md:rounded-[2rem] md:p-4"
    >
      {/* Top metadata row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/65 md:mb-4 md:text-[11px]">
        <div className="flex items-center gap-2.5">
          <span className="text-vermilion">{String(index + 1).padStart(2, "0")}</span>
          <span className="rounded-full border border-paper/20 px-2.5 py-0.5 text-paper/85">
            {clip.tag}
          </span>
          <span className="rounded-full border border-vermilion/40 px-2 py-0.5 text-[10px] text-vermilion">
            {clip.format}
          </span>
        </div>
        <span className="tabular-nums text-paper/55">
          {[duration, dims ? `${dims.w}×${dims.h}` : null].filter(Boolean).join(" · ") || orientationLabel}
        </span>
      </div>

      {/* Native-aspect-ratio video preview — never stretched or cropped */}
      <div
        ref={frameRef}
        data-anim-frame
        style={{ aspectRatio: aspectValue }}
        className="relative w-full overflow-hidden rounded-[1rem] bg-black ring-1 ring-paper/10 transition-shadow duration-500 group-hover:ring-vermilion/35 md:rounded-[1.25rem]"
      >
        {hasError ? (
          <div className="grid h-full w-full place-items-center bg-[#181818] p-6 text-center">
            <div className="space-y-2.5">
              <p className="font-serif text-2xl italic text-paper">Format not playable</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/55">
                {clip.containerNote ?? `Browser could not play ${clip.filename}`}
              </p>
            </div>
          </div>
        ) : inView ? (
          <video
            ref={setRef}
            className="h-full w-full bg-black object-contain"
            style={{ cursor: "auto" }}
            controls
            playsInline
            muted={isMuted}
            preload="metadata"
            poster={clip.poster || undefined}
            aria-label={`${clip.title} animation video`}
            onLoadedMetadata={handleLoadedMetadata}
            onVolumeChange={(e) => setIsMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
            onPlay={() => {
              setIsPlaying(true);
              onPlayStart(clip.id);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => setHasError(true)}
          >
            <source src={clip.src} type={clip.mimeType} />
            Your browser does not support HTML5 video playback.
          </video>
        ) : (
          <div className="grid h-full w-full place-items-center bg-[#161616] text-paper/45" aria-hidden>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Loading preview…</span>
          </div>
        )}
      </div>

      {/* Card footer with title, play/pause, and fullscreen controls */}
      <div className="px-1 pb-2 pt-5 md:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-[clamp(1.45rem,2.4vw,2.2rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-paper">
              {clip.title}
            </h3>
            {clip.description && (
              <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-paper/60">
                {clip.description}
              </p>
            )}
          </div>

          {!hasError && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? `Pause ${clip.title}` : `Play ${clip.title}`}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-300",
                  isPlaying
                    ? "border-vermilion bg-vermilion text-paper"
                    : "border-paper/25 text-paper hover:border-vermilion hover:bg-vermilion hover:text-paper",
                )}
              >
                <ControlIcon name={isPlaying ? "pause" : "play"} />
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? `Unmute ${clip.title}` : `Mute ${clip.title}`}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-300",
                  isMuted
                    ? "border-vermilion/60 text-vermilion hover:bg-vermilion hover:text-paper"
                    : "border-paper/25 text-paper hover:border-vermilion hover:bg-vermilion",
                )}
              >
                <ControlIcon name={isMuted ? "mute" : "sound"} />
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? `Exit fullscreen for ${clip.title}` : `Fullscreen ${clip.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-paper/25 text-paper transition-colors duration-300 hover:border-vermilion hover:bg-vermilion"
              >
                <ControlIcon name={isFullscreen ? "exit" : "full"} />
              </button>
            </div>
          )}
        </div>

        <div data-anim-line className="mt-5 h-px w-full origin-left bg-paper/15" aria-hidden />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">
          <span>
            {clip.format} · {orientationLabel}
            {fileSize ? ` · ${fileSize}` : ""}
          </span>
          <span className={cn("inline-flex items-center gap-1.5", isPlaying && "text-vermilion")}>
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isPlaying ? "animate-pulse bg-vermilion" : "bg-paper/35",
              )}
              aria-hidden
            />
            {isPlaying ? "Playing" : "Lazy Loaded · Inline"}
          </span>
        </div>
      </div>
    </article>
  );
}

export function AnimationShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLSpanElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const registerVideo = useCallback((id: string, el: HTMLVideoElement | null) => {
    videoRefs.current[id] = el;
  }, []);

  const handlePlayStart = useCallback((activeId: string) => {
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (id !== activeId && el && !el.paused) {
        el.pause();
      }
    });
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { yPercent: -8 },
          {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      const cards = gsap.utils.toArray<HTMLElement>("[data-anim-card]");
      cards.forEach((card, idx) => {
        const frame = card.querySelector<HTMLElement>("[data-anim-frame]");
        const line = card.querySelector<HTMLElement>("[data-anim-line]");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 86%",
            once: true,
          },
        });

        tl.fromTo(
          card,
          { y: 48, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.1,
            delay: Math.min(idx, 3) * 0.08,
            ease: "expo.out",
            clearProps: "transform",
          },
        );

        if (frame) {
          tl.fromTo(
            frame,
            { clipPath: "inset(8% 0% 0% 0% round 1.25rem)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 1.25rem)",
              duration: 1.05,
              ease: "expo.out",
              clearProps: "clipPath",
            },
            "<0.08",
          );
        }

        if (line) {
          tl.fromTo(
            line,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.95, ease: "expo.inOut" },
            "<0.2",
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  if (animationClips.length === 0) return null;

  const gridClass =
    animationClips.length === 1
      ? "mx-auto grid max-w-[920px] grid-cols-1 gap-8"
      : animationClips.length === 2
        ? "mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-10"
        : "grid grid-cols-1 items-start gap-8 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id="animations"
      ref={sectionRef}
      className="relative mx-2 mt-4 overflow-hidden rounded-[1.5rem] bg-ink px-5 py-24 text-paper md:mx-4 md:mt-6 md:rounded-[3rem] md:px-10 md:py-36"
    >
      <span
        ref={watermarkRef}
        className="outline-text-paper pointer-events-none absolute -right-4 top-16 hidden select-none font-jp text-[16vw] font-bold leading-none opacity-[0.06] md:block"
        aria-hidden
      >
        動画
      </span>

      <div className="relative z-10">
        <SectionHeader index="03·B" label="Animation Showcase" jp="動画" dark>
          Motion clips, <em className="font-serif font-normal italic">in native frame.</em>
        </SectionHeader>

        <FadeUp className="-mt-6 mb-14 flex flex-wrap items-end justify-between gap-6 md:-mt-14 md:mb-20">
          <p className="max-w-[48ch] text-[15px] leading-relaxed text-paper/70 md:text-base">
            Short animation clips supporting <span className="font-mono text-xs text-paper">.mp4</span>,{" "}
            <span className="font-mono text-xs text-paper">.m4v</span>, and verified{" "}
            <span className="font-mono text-xs text-paper">.m4</span> containers — lazy loaded with
            original aspect ratios preserved.
          </p>
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/60">
            <span className="h-1.5 w-1.5 rounded-full bg-vermilion" aria-hidden />
            <span>
              {String(animationClips.length).padStart(2, "0")} {animationClips.length === 1 ? "Clip" : "Clips"} · Auto-Discovered
            </span>
          </div>
        </FadeUp>

        <div className={gridClass}>
          {animationClips.map((clip, i) => (
            <AnimationCard
              key={clip.id}
              clip={clip}
              index={i}
              onPlayStart={handlePlayStart}
              registerVideo={registerVideo}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
