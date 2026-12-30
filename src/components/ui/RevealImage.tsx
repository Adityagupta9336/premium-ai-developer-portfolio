import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface Props {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** subtle scrubbed parallax inside the mask */
  parallax?: boolean;
  fallback?: ReactNode;
  delay?: number;
}

/** Image with a clip-path mask reveal, an inner scale-down, and optional parallax. */
export function RevealImage({ src, alt, className, imgClassName, parallax = false, fallback, delay = 0 }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const target = img.current ?? el.firstElementChild;
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true }, delay });
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
      if (target) tl.fromTo(target, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0);
      if (parallax && img.current) {
        gsap.fromTo(
          img.current,
          { yPercent: -7 },
          { yPercent: 7, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      }
    }, el);
    return () => ctx.revert();
  }, [parallax, delay, failed]);

  return (
    <div ref={wrap} className={cn("relative overflow-hidden", className)}>
      {failed && fallback ? (
        fallback
      ) : (
        <img
          ref={img}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", parallax && "scale-[1.14]", imgClassName)}
        />
      )}
    </div>
  );
}
