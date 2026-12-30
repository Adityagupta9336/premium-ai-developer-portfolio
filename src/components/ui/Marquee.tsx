import { cn } from "@/utils/cn";

interface Props {
  items: string[];
  className?: string;
  itemClassName?: string;
  reverse?: boolean;
  speed?: number;
  separator?: string;
}

/** CSS-only infinite marquee (compositor-driven, zero JS per frame). */
export function Marquee({ items, className, itemClassName, reverse, speed = 45, separator = "✦" }: Props) {
  const row = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {items.map((t, i) => (
        <span key={i} className={cn("flex items-center whitespace-nowrap", itemClassName)}>
          <span>{t}</span>
          <span className="mx-[0.6em] font-serif text-[0.5em] text-vermilion">{separator}</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("overflow-hidden", className)} role="presentation">
      <div className={cn("marquee-track flex w-max", reverse && "marquee-reverse")} style={{ ["--marquee-speed" as string]: `${speed}s` }}>
        {row}
        {row}
      </div>
    </div>
  );
}
