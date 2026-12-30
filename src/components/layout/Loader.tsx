import { useLayoutEffect, useRef, useState } from "react";
import { gsap, markIntroDone, prefersReducedMotion } from "@/lib/gsap";

/** Short, purposeful intro (≈2s): counter → curtain lift → hero choreography starts. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      markIntroDone();
      setGone(true);
      return;
    }
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const state = { v: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          html.style.overflow = "";
          setGone(true);
        },
      });
      tl.from(".ld-word", { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.05 }, 0.1)
        .to(state, { v: 100, duration: 1.5, ease: "power2.inOut", onUpdate: () => {
          if (count.current) count.current.textContent = String(Math.round(state.v)).padStart(3, "0");
          if (bar.current) bar.current.style.transform = `scaleX(${state.v / 100})`;
        } }, 0)
        .to(".ld-inner", { opacity: 0, y: -30, duration: 0.5, ease: "power2.in" }, 1.6)
        .add(() => markIntroDone(), 1.85)
        .to(root.current, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 1.8);
    }, root);
    return () => {
      html.style.overflow = "";
      ctx.revert();
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[300] bg-ink text-paper" role="status" aria-label="Loading portfolio">
      <div className="ld-inner flex h-full flex-col justify-between p-5 md:p-10">
        <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.18em]">
          <span>Portfolio</span>
          <span className="font-jp tracking-[0.3em]">ポートフォリオ</span>
        </div>
        <div>
          <div className="ld-name font-display text-[clamp(3rem,11vw,10rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
            {["Aditya", "Gupta"].map((w) => (
              <div key={w} className="overflow-hidden pb-[0.06em]">
                <span className="ld-word inline-block">{w}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-4 flex items-end justify-between font-mono text-[11px] uppercase tracking-[0.18em]">
            <span>Loading</span>
            <span ref={count} className="text-4xl tracking-normal md:text-6xl">000</span>
          </div>
          <div className="h-px w-full bg-paper/20">
            <div ref={bar} className="h-full origin-left scale-x-0 bg-vermilion" />
          </div>
        </div>
      </div>
    </div>
  );
}
