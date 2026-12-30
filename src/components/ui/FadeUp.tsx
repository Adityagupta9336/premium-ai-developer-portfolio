import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface Props {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** animate direct children one after another instead of the element itself */
  stagger?: number;
  start?: string;
}

/** Scroll-triggered fade + rise. Plays once. */
export function FadeUp({ as: Tag = "div", children, className, delay = 0, y = 36, stagger, start = "top 90%" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(stagger ? Array.from(el.children) : el, {
        y,
        opacity: 0,
        duration: 1.1,
        delay,
        ease: "expo.out",
        stagger: stagger ?? 0,
        scrollTrigger: { trigger: el, start, once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [delay, y, stagger, start]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
