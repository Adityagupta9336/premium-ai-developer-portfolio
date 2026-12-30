import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { videos, type ShowcaseVideo } from "@/data/video";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FadeUp } from "@/components/ui/FadeUp";
import { cn } from "@/utils/cn";

interface VideoCardProps {
  item: ShowcaseVideo;
  offset?: boolean;
  onPlayStart: (id: string) => void;
  registerVideo: (id: string, el: HTMLVideoElement | null) => void;
}

function VideoCard({ item, offset, onPlayStart, registerVideo }: VideoCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  // Lazy-load heavy portrait videos only when approaching the viewport.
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

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const secs = e.currentTarget.duration;
    if (Number.isFinite(secs) && secs > 0) {
      const m = Math.floor(secs / 60);
      const s = Math.floor(secs % 60);
      setDuration(`${m}:${String(s).padStart(2, "0")}`);
    }
  };

  return (
    <article
      ref={cardRef}
      data-video-card
      className={cn(
        "group relative flex w-full flex-col rounded-[1.5rem] border border-paper/15 bg-[#141414] p-3 transition-colors duration-500 hover:border-vermilion/55 md:rounded-[2rem] md:p-4",
        offset && "sm:mt-16 md:mt-24",
      )}
    >
      {/* Card top metadata bar */}
      <div className="mb-3 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/65 md:mb-4 md:text-[11px]">
        <div className="flex items-center gap-3">
          <span className="text-vermilion">{item.index}</span>
          <span className="rounded-full border border-paper/20 px-2.5 py-0.5 text-paper/85">
            {item.tag}
          </span>
        </div>
        <span className="tabular-nums text-paper/55">
          {duration ? `${duration} · ${item.aspect}` : item.aspect}
        </span>
      </div>

      {/* Strict 9:16 video frame — never stretched or cropped */}
      <div
        data-video-frame
        className="relative aspect-[9/16] w-full overflow-hidden rounded-[1rem] bg-black ring-1 ring-paper/10 md:rounded-[1.25rem]"
      >
        {hasError ? (
          <div className="grid h-full w-full place-items-center bg-[#181818] p-6 text-center">
            <div className="space-y-3">
              <p className="font-serif text-2xl italic text-paper">
                Video unavailable
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/55">
                Could not load {item.src}
              </p>
            </div>
          </div>
        ) : inView ? (
          <video
            ref={(el) => registerVideo(item.id, el)}
            className="h-full w-full bg-black object-contain"
            style={{ cursor: "auto" }}
            controls
            playsInline
            preload="metadata"
            poster={item.poster || undefined}
            aria-label={`${item.title} video`}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => {
              setIsPlaying(true);
              onPlayStart(item.id);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => setHasError(true)}
          >
            <source src={item.src} type="video/mp4" />
            Your browser does not support HTML5 video playback.
          </video>
        ) : (
          <div className="grid h-full w-full place-items-center bg-[#161616] text-paper/45" aria-hidden>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Loading preview…</span>
          </div>
        )}
      </div>

      {/* Card footer details */}
      <div className="px-1 pb-2 pt-5 md:pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[clamp(1.65rem,2.6vw,2.45rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-paper transition-colors duration-300 group-hover:text-paper">
            {item.title}
          </h3>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
              isPlaying ? "text-vermilion" : "text-paper/45",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full transition-colors",
                isPlaying ? "bg-vermilion animate-pulse" : "bg-paper/35",
              )}
              aria-hidden
            />
            {isPlaying ? "Playing" : "Ready"}
          </span>
        </div>

        <p className="mt-1.5 font-serif text-lg italic leading-snug text-paper/70 md:text-xl">
          {item.subtitle}
        </p>

        <p className="mt-3 max-w-[40ch] text-[14px] leading-relaxed text-paper/60">
          {item.description}
        </p>

        <div
          data-video-line
          className="mt-5 h-px w-full origin-left bg-paper/15"
          aria-hidden
        />
        <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">
          <span>
            {item.format} · {item.aspect} Portrait
          </span>
          <span>HTML5 Controls</span>
        </div>
      </div>
    </article>
  );
}

export function VideoShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLSpanElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const registerVideo = useCallback(
    (id: string, el: HTMLVideoElement | null) => {
      videoRefs.current[id] = el;
    },
    [],
  );

  // Pause the other video whenever one starts playing so audio tracks never overlap.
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
      // Subtle scrubbed parallax on background kanji watermark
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

      // Elegant staggered scroll reveal for each 9:16 video card
      const cards = gsap.utils.toArray<HTMLElement>("[data-video-card]");
      cards.forEach((card, idx) => {
        const frame = card.querySelector<HTMLElement>("[data-video-frame]");
        const line = card.querySelector<HTMLElement>("[data-video-line]");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 86%",
            once: true,
          },
        });

        tl.fromTo(
          card,
          { y: 56, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.15,
            delay: idx * 0.1,
            ease: "expo.out",
            clearProps: "transform",
          },
        );

        if (frame) {
          tl.fromTo(
            frame,
            { clipPath: "inset(10% 0% 0% 0% round 1.25rem)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 1.25rem)",
              duration: 1.1,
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
            {
              scaleX: 1,
              duration: 1.0,
              ease: "expo.inOut",
            },
            "<0.2",
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="film"
      ref={sectionRef}
      className="relative mx-2 overflow-hidden rounded-[1.5rem] bg-ink px-5 py-24 text-paper md:mx-4 md:rounded-[3rem] md:px-10 md:py-40"
    >
      {/* Background decorative Japanese watermark */}
      <span
        ref={watermarkRef}
        className="outline-text-paper pointer-events-none absolute -right-4 top-20 hidden select-none font-jp text-[18vw] font-bold leading-none opacity-[0.07] md:block"
        aria-hidden
      >
        映像
      </span>

      <div className="relative z-10">
        <SectionHeader index="03" label="Video Showcase" jp="映像" dark>
          Motion, <em className="font-serif font-normal italic">framed vertically.</em>
        </SectionHeader>

        <FadeUp className="-mt-6 mb-14 flex flex-wrap items-end justify-between gap-6 md:-mt-14 md:mb-20">
          <p className="max-w-[46ch] text-[15px] leading-relaxed text-paper/70 md:text-base">
            Two vertical reels played directly in the browser — preserved in their
            original 9:16 aspect ratio with native HTML5 controls and zero cropping.
          </p>
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/60">
            <span className="h-1.5 w-1.5 rounded-full bg-vermilion" aria-hidden />
            <span>
              {String(videos.length).padStart(2, "0")} Films · 9:16 · Inline Playback
            </span>
          </div>
        </FadeUp>

        {/* Responsive two-column gallery centered so 9:16 cards stay refined on large screens */}
        <div className="mx-auto grid max-w-[980px] grid-cols-1 items-start gap-12 sm:grid-cols-2 sm:gap-8 md:gap-12 lg:gap-16">
          {videos.map((item, i) => (
            <VideoCard
              key={item.id}
              item={item}
              offset={i % 2 === 1}
              onPlayStart={handlePlayStart}
              registerVideo={registerVideo}
            />
          ))}
        </div>

        <FadeUp className="mx-auto mt-16 flex max-w-[980px] flex-wrap items-baseline justify-between gap-4 border-t border-paper/15 pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/55 md:mt-24">
          <span>Classroom &amp; Creative Showcase</span>
          <span>Original 9:16 Aspect · MP4 · Inline Controls</span>
        </FadeUp>
      </div>
    </section>
  );
}
