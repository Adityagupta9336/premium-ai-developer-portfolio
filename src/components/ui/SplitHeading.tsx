import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";

interface Props {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  start?: string;
  delay?: number;
}

/**
 * Line-masked typography reveal driven by SplitText (autoSplit keeps it correct across
 * font loading and resize). Plays once when scrolled into view.
 */
export function SplitHeading({ as: Tag = "h2", children, className, start = "top 88%", delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let played = false;
    let split: SplitText | undefined;
    const ctx = gsap.context(() => {
      split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          if (played) return;
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.2,
            delay,
            ease: "expo.out",
            stagger: 0.09,
            onComplete: () => {
              played = true;
            },
            scrollTrigger: { trigger: el, start, once: true },
          });
        },
      });
    }, el);
    return () => {
      ctx.revert();
      split?.revert();
    };
  }, [start, delay]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
