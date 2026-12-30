import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

let instance: Lenis | null = null;

/** Smooth scrolling synced to GSAP's ticker so ScrollTrigger stays frame-accurate. */
export function initLenis() {
  if (prefersReducedMotion()) return () => {};
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  instance = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    instance = null;
  };
}

export const getLenis = () => instance;

export function scrollToTarget(target: string | number | HTMLElement) {
  if (instance) {
    instance.scrollTo(target as string, { duration: 1.5, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === "string") document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else target.scrollIntoView({ behavior: "smooth" });
}
