import { useLayoutEffect, useMemo, useRef } from "react";
import { journeyEntries, unverifiedCategories, type JourneyEntry } from "@/data/journey";
import { useGithub } from "@/hooks/useGithub";
import { formatMonthYear } from "@/lib/github";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FadeUp } from "@/components/ui/FadeUp";
import { cn } from "@/utils/cn";

export function Journey() {
  const { data, status } = useGithub();
  const list = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);

  // verified static milestones + real repository creation dates from the GitHub API
  const entries = useMemo<JourneyEntry[]>(() => {
    const titles = new Map(data?.featured.map((p) => [p.repo.id, p.title]));
    const repos: JourneyEntry[] = (data?.all ?? []).map((r) => ({
      id: `repo-${r.id}`,
      category: "Project",
      title: titles.get(r.id) ?? r.name,
      description: r.description ?? undefined,
      date: formatMonthYear(r.created_at),
      url: r.html_url,
    }));
    return [...journeyEntries, ...repos];
  }, [data]);

  useLayoutEffect(() => {
    const el = line.current;
    const wrap = list.current;
    if (!el || !wrap || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: wrap, start: "top 65%", end: "bottom 65%", scrub: true } });
    });
    return () => ctx.revert();
  }, [entries.length]);

  return (
    <section id="journey" className="relative overflow-hidden px-5 py-32 md:px-10 md:py-52">
      <SectionHeader index="05" label="Journey" jp="軌跡">
        A verified <em className="font-serif font-normal italic">log</em> of the path so far.
      </SectionHeader>

      <div ref={list} className="relative mx-auto max-w-[1400px]">
        <div className="absolute bottom-0 left-[7px] top-0 w-px bg-ink/15 md:left-1/2" aria-hidden />
        <div ref={line} className="absolute bottom-0 left-[7px] top-0 w-px bg-vermilion md:left-1/2" aria-hidden />

        <ol className="space-y-14 md:space-y-8">
          {entries.map((e, i) => {
            const right = i % 2 === 1;
            return (
              <li key={e.id} className="relative grid md:grid-cols-2">
                <span
                  className="absolute left-0 top-2 h-[15px] w-[15px] rounded-full border border-ink bg-paper md:left-1/2 md:-translate-x-1/2"
                  aria-hidden
                />
                <FadeUp
                  className={cn("pl-10 md:pl-0", right ? "md:col-start-2 md:pl-16" : "md:col-start-1 md:pr-16 md:text-right")}
                  start="top 88%"
                >
                  <div className={cn("flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em]", !right && "md:justify-end")}>
                    <span className={cn("rounded-full px-3 py-1", e.category === "Learning" ? "bg-ink text-paper" : "border border-ink")}>{e.category}</span>
                    <span className="text-mute">{e.date ?? "Focus"}</span>
                  </div>
                  <h3 className="mt-4 font-display text-[clamp(1.6rem,3vw,3rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
                    {e.url ? (
                      <a href={e.url} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-vermilion">
                        {e.title} <span className="font-mono text-base">↗</span>
                      </a>
                    ) : (
                      e.title
                    )}
                  </h3>
                  {e.description && <p className={cn("mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink/70", !right && "md:ml-auto")}>{e.description}</p>}
                </FadeUp>
              </li>
            );
          })}
        </ol>

        {status === "loading" && <p className="mt-10 pl-10 font-mono text-[11px] uppercase tracking-[0.16em] text-mute md:text-center">Fetching repository milestones…</p>}
        {status === "error" && <p className="mt-10 pl-10 font-mono text-[11px] uppercase tracking-[0.16em] text-mute md:text-center">Repository milestones unavailable right now.</p>}
      </div>

      <FadeUp className="mx-auto mt-28 max-w-[1400px]" start="top 90%">
        <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.16em] text-mute">Only verified entries are listed — these chapters are still unwritten</p>
        <div className="grid gap-4 md:grid-cols-3">
          {unverifiedCategories.map((c) => (
            <div key={c} className="border border-dashed border-ink/35 p-6">
              <p className="font-display text-2xl font-semibold tracking-tight">{c}s</p>
              <p className="mt-6 font-serif text-lg italic text-mute">Nothing verified to show yet.</p>
            </div>
          ))}
        </div>
      </FadeUp>
    </section>
  );
}
