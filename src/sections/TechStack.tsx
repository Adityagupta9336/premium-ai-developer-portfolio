import { techStack } from "@/data/techStack";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FadeUp } from "@/components/ui/FadeUp";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/utils/cn";

const all = techStack.flatMap((g) => g.items);

export function TechStack() {
  return (
    <section id="stack" className="relative overflow-hidden pb-24 pt-32 md:pb-40 md:pt-52">
      <div className="px-5 md:px-10">
        <SectionHeader index="04" label="Stack" jp="技術">
          Tools of <em className="font-serif font-normal italic">the trade.</em>
        </SectionHeader>

        <div>
          {techStack.map((g, gi) => (
            <FadeUp key={g.id} className="grid grid-cols-12 gap-x-6 gap-y-6 border-t border-ink/80 py-8 md:py-12" start="top 88%">
              <div className="col-span-12 flex items-start justify-between md:col-span-3 md:block">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em]">
                  <span className="text-vermilion">0{gi + 1}</span> &nbsp; {g.label}
                </p>
                <p className="font-jp text-3xl font-light tracking-[0.2em] text-ink/25 md:mt-8 md:text-5xl">{g.jp}</p>
              </div>
              <ul
                className={cn(
                  "col-span-12 flex flex-wrap items-baseline gap-x-[0.35em] font-display text-[clamp(2.4rem,7.2vw,7.5rem)] font-semibold leading-[1.02] tracking-[-0.05em] md:col-span-9",
                  gi % 2 === 1 && "md:justify-end md:text-right",
                )}
              >
                {g.items.map((it, i) => (
                  <li key={it} className="group flex items-baseline">
                    <span className="cursor-default transition-colors duration-300 hover:text-vermilion">
                      <span className="inline-block transition-transform duration-500 ease-out hover:-translate-y-1 hover:italic">{it}</span>
                    </span>
                    {i < g.items.length - 1 && <span className="ml-[0.35em] font-serif text-[0.5em] font-normal italic text-ink/30">/</span>}
                  </li>
                ))}
              </ul>
            </FadeUp>
          ))}
          <div className="border-t border-ink/80" />
        </div>
      </div>

      <div className="mt-24 space-y-2 font-display text-[clamp(3rem,9vw,9rem)] font-bold uppercase leading-none tracking-[-0.05em]" aria-hidden>
        <Marquee items={all} itemClassName="outline-text" speed={70} separator="●" />
        <Marquee items={[...all].reverse()} reverse speed={80} separator="●" />
      </div>
    </section>
  );
}
