import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { SplitHeading } from "./SplitHeading";
import { cn } from "@/utils/cn";

interface Props {
  index: string;
  label: string;
  jp: string;
  children: ReactNode;
  className?: string;
  dark?: boolean;
}

/** Editorial section opener: drawn hairline, index, kanji caption and a masked headline. */
export function SectionHeader({ index, label, jp, children, className, dark }: Props) {
  const line = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = line.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    });
    return () => ctx.revert();
  }, []);

  return (
    <header className={cn("mb-14 md:mb-24", className)}>
      <div ref={line} className={cn("h-px w-full", dark ? "bg-paper/25" : "bg-ink/80")} />
      <div className="mt-4 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
        <span>
          ({index}) <span className="ml-3">{label}</span>
        </span>
        <span className="font-jp tracking-[0.3em] normal-case">{jp}</span>
      </div>
      <SplitHeading className="mt-10 max-w-[18ch] font-display text-[clamp(2.6rem,8vw,8.5rem)] font-semibold leading-[1.02] tracking-[-0.045em] md:mt-16">
        {children}
      </SplitHeading>
    </header>
  );
}
