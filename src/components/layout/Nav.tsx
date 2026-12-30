import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { gsap, onIntroDone, prefersReducedMotion } from "@/lib/gsap";

/** Minimal blend-mode navigation + full-screen mobile menu + scroll progress hairline. */
export function Nav() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!prefersReducedMotion()) {
      gsap.set(header.current, { yPercent: -100, opacity: 0 });
      return onIntroDone(() => gsap.to(header.current, { yPercent: 0, opacity: 1, duration: 1.2, ease: "expo.out", delay: 0.3 }));
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current && max > 0) progress.current.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) getLenis()?.stop();
    else getLenis()?.start();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToTarget(`#${id}`), open ? 350 : 0);
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[80] h-[3px] bg-transparent" aria-hidden>
        <div ref={progress} className="h-full origin-left scale-x-0 bg-vermilion" />
      </div>

      <header ref={header} className="fixed inset-x-0 top-0 z-[70] text-white mix-blend-difference">
        <nav aria-label="Primary" className="flex items-center justify-between px-5 py-5 md:px-10 md:py-7">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(0);
            }}
            className="font-display text-lg font-semibold tracking-tight"
            aria-label="Aditya Gupta — back to top"
          >
            Aditya<span className="font-serif italic">·</span>Gupta
          </a>

          <ul className="hidden items-center gap-9 md:flex">
            {site.nav.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.id);
                  }}
                  className="group relative block overflow-hidden font-mono text-[11px] uppercase tracking-[0.16em]"
                >
                  <span className="block transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:-translate-y-full">
                    <span className="opacity-50">0{i + 1}</span> {n.label}
                  </span>
                  <span aria-hidden className="absolute inset-0 block translate-y-full font-jp tracking-[0.2em] transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:translate-y-0">
                    {n.jp}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <button
            className="font-mono text-[11px] uppercase tracking-[0.16em] md:hidden"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            Menu
          </button>
        </nav>
      </header>

      <div
        id="mobile-menu"
        aria-hidden={!open}
        className="fixed inset-0 z-[120] bg-ink text-paper transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.2,1)] md:hidden"
        style={{ clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", visibility: open ? "visible" : "hidden", transitionProperty: "clip-path, visibility" }}
      >
        <div className="flex h-full flex-col justify-between p-5">
          <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
            <span>Index</span>
            <button onClick={() => setOpen(false)}>Close ✕</button>
          </div>
          <ul className="space-y-1">
            {site.nav.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  tabIndex={open ? 0 : -1}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.id);
                  }}
                  className="flex items-baseline justify-between border-b border-paper/15 py-3 font-display text-5xl font-semibold tracking-tighter"
                >
                  <span>
                    <sup className="mr-3 font-mono text-xs font-normal text-vermilion">0{i + 1}</sup>
                    {n.label}
                  </span>
                  <span className="font-jp text-sm font-light tracking-[0.2em] text-paper/60">{n.jp}</span>
                </a>
              </li>
            ))}
          </ul>
          <a href={site.githubUrl} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] uppercase tracking-[0.16em]">
            github.com/{site.githubUser} ↗
          </a>
        </div>
      </div>
    </>
  );
}
