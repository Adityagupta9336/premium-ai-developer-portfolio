import { useEffect, useLayoutEffect, useRef } from "react";
import { site } from "@/config/site";
import { knownRepos } from "@/data/projects";
import { buildFallbackProjects } from "@/lib/github";
import { useGithub } from "@/hooks/useGithub";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectCard, ProjectSkeleton } from "@/components/ProjectCard";
import { RepoIndex } from "@/components/RepoIndex";

export function Projects() {
  const { status, error, data, languages, retry } = useGithub();
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const featured = data?.featured ?? [];
  const fallbackFeatured = buildFallbackProjects();

  // Horizontal gallery: pinned + scrubbed on desktop; natural vertical stack elsewhere.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current;
      const p = pin.current;
      if (!t || !p) return;
      const dist = () => Math.max(0, t.scrollWidth - window.innerWidth);
      gsap.to(t, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: p,
          start: "top top",
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
    });
    return () => mm.revert();
  }, [status, featured.length]);

  // Content width changes after data arrives — re-measure every trigger below.
  useEffect(() => {
    if (status === "loading") return;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => window.clearTimeout(id);
  }, [status, featured.length, data?.index.length]);

  return (
    <section id="work" className="relative pt-12 md:pt-24">
      <div className="px-5 md:px-10">
        <SectionHeader index="02" label="Selected work" jp="作品">
          Projects, <em className="font-serif font-normal italic">straight from</em> GitHub.
        </SectionHeader>
        <div className="-mt-6 mb-12 flex flex-wrap items-center justify-between gap-4 md:-mt-14 md:mb-16">
          <p className="max-w-[44ch] text-[15px] leading-relaxed text-ink/70">
            Live data from the public GitHub API — names, descriptions, languages and stars are never edited by hand. Featured projects appear as soon as their repositories exist.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em]" aria-live="polite">
            {status === "loading" && "Syncing with GitHub…"}
            {status === "success" && `${featured.length} featured · ${data?.all.length ?? 0} public repos`}
            {status === "success" && data?.stale && " · cached"}
            {status === "error" && "GitHub unavailable"}
          </p>
        </div>
      </div>

      <div ref={pin} className="relative lg:h-screen lg:overflow-hidden motion-reduce:lg:h-auto motion-reduce:lg:overflow-visible">
        <div
          ref={track}
          className="flex flex-col gap-20 px-5 pb-8 md:px-10 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-[6vw] lg:px-[8vw] lg:pb-0 motion-reduce:lg:h-auto motion-reduce:lg:w-auto motion-reduce:lg:flex-wrap motion-reduce:lg:items-start"
        >
          {status === "loading" && [0, 1, 2].map((i) => <ProjectSkeleton key={i} index={i} />)}

          {status === "error" && (
            <>
              {fallbackFeatured.map((p, i) => (
                <ProjectCard key={p.repo.id} project={p} index={i} languages={[]} />
              ))}
              <div className="w-full shrink-0 border border-ink p-8 lg:w-[34vw]" role="alert">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vermilion">Couldn't load live repositories</p>
                <p className="mt-4 font-serif text-3xl leading-tight">{error}</p>
                <div className="mt-8 flex flex-wrap items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em]">
                  <button onClick={retry} className="bg-ink px-5 py-3 text-paper transition-colors hover:bg-vermilion">
                    Try again
                  </button>
                  <a href={site.githubUrl} target="_blank" rel="noopener noreferrer" className="border-b border-ink pb-0.5">
                    View GitHub profile ↗
                  </a>
                </div>
              </div>
            </>
          )}

          {status === "success" && featured.length === 0 && (
            <div className="w-full shrink-0 border border-dashed border-ink/40 p-8 lg:w-[40vw]">
              <p className="font-serif text-3xl leading-tight">Featured projects will appear here as soon as their repositories are public.</p>
              <p className="mt-4 text-sm text-mute">Everything else that is public is listed in the index below.</p>
            </div>
          )}

          {status === "success" &&
            featured.map((p, i) => <ProjectCard key={p.repo.id} project={p} index={i} languages={languages[p.repo.name] ?? []} />)}

          {status !== "loading" && (
            <a
              href={`${site.githubUrl}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Open"
              className="group flex aspect-square w-48 shrink-0 flex-col items-center justify-center gap-2 self-start rounded-full bg-ink text-center font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors duration-500 hover:bg-vermilion lg:mx-[4vw] lg:self-center"
            >
              All repos
              <span className="text-2xl transition-transform duration-500 group-hover:translate-x-1">→</span>
            </a>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-10 bottom-8 hidden items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] lg:flex motion-reduce:lg:hidden" aria-hidden>
          <span>Scroll →</span>
          <div className="h-px flex-1 bg-ink/15">
            <div ref={bar} className="h-full origin-left scale-x-0 bg-vermilion" />
          </div>
        </div>
      </div>

      {status === "error" ? (
        <div className="mt-24 px-5 md:px-10">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-mute">Known repositories — names only, live details unavailable</p>
          <ul className="flex flex-wrap gap-3">
            {Array.from(new Set(knownRepos)).map((r) => (
              <li key={r}>
                <a href={`${site.githubUrl}/${r}`} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-ink/30 px-4 py-2 font-mono text-xs transition-colors hover:bg-ink hover:text-paper">
                  {r} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <RepoIndex repos={data?.index ?? []} loading={status === "loading"} />
      )}

      {status === "success" && data?.stale && (
        <p className="mt-6 px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-mute md:px-10">GitHub is temporarily unreachable — showing the last cached data.</p>
      )}
    </section>
  );
}
