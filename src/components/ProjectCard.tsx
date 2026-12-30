import { cn } from "@/utils/cn";
import type { Project } from "@/lib/github";
import { RevealImage } from "@/components/ui/RevealImage";
import { FadeUp } from "@/components/ui/FadeUp";

/** Asymmetric rhythm for the horizontal gallery: width, vertical offset and image ratio. */
const VARIANTS = [
  { w: "lg:w-[36vw]", mt: "lg:mt-0", ratio: "aspect-[3/2]" },
  { w: "lg:w-[27vw]", mt: "lg:mt-[8vh]", ratio: "aspect-[4/3]" },
  { w: "lg:w-[38vw]", mt: "lg:mt-[2vh]", ratio: "aspect-[3/2]" },
  { w: "lg:w-[29vw]", mt: "lg:mt-[6vh]", ratio: "aspect-[5/4]" },
];

export function projectVariant(i: number) {
  return VARIANTS[i % VARIANTS.length];
}

function Cover({ title, category }: { title: string; category?: string }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-ink p-6 text-paper">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-vermilion">
        {category ?? "Repository"}
      </span>
      <span className="font-display text-5xl font-semibold leading-none tracking-[-0.04em] text-paper/90">
        {title}
      </span>
    </div>
  );
}

export function ProjectCard({ project, index, languages }: { project: Project; index: number; languages: string[] }) {
  const { repo, title, demo, image, category, status, description, tags, note, githubUrl } = project;
  const v = projectVariant(index);
  const repoUrl = githubUrl ?? repo.html_url;
  const displayTags = tags?.length ? tags : languages.length ? languages : repo.language ? [repo.language] : [];
  const summary = description ?? repo.description;

  return (
    <article className={cn("group w-full shrink-0", v.w, v.mt)}>
      <a
        href={repoUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="View"
        aria-label={`${title} — open repository on GitHub`}
        className="block"
      >
        <RevealImage
          src={image}
          alt={`${title} — GitHub repository preview`}
          className={cn("w-full bg-paper-2 ring-1 ring-ink/10 transition-shadow duration-500 group-hover:ring-vermilion/40", v.ratio)}
          imgClassName="object-left-top grayscale contrast-[1.05] transition-[filter,transform] duration-[900ms] ease-out group-hover:grayscale-0 group-hover:scale-[1.04]"
          fallback={<Cover title={title} category={category} />}
        />
      </a>

      <FadeUp className="mt-5 grid grid-cols-[auto_1fr] gap-x-5" y={20} start="top 95%">
        <span className="pt-2 font-mono text-[11px] tracking-[0.16em] text-vermilion">{String(index + 1).padStart(2, "0")}</span>
        <div>
          {(category || status) && (
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
              {category && <span className="text-ink/60">{category}</span>}
              {status && (
                <span className="rounded-full border border-vermilion/40 px-2.5 py-0.5 text-vermilion">
                  {status}
                </span>
              )}
            </div>
          )}

          <h3 className="font-display text-[clamp(1.6rem,2.5vw,2.7rem)] font-semibold leading-[1.02] tracking-[-0.035em] transition-colors duration-300 group-hover:text-ink">
            {title}
          </h3>
          <p className="mt-2 font-mono text-[11px] tracking-wide text-mute">
            {repo.full_name}
            {note ? ` · ${note}` : ""}
          </p>

          <p className="mt-4 max-w-[46ch] text-[14.5px] leading-relaxed text-ink/80">
            {summary ?? <span className="italic text-mute">No description published on GitHub yet.</span>}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {displayTags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-ink/30 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors duration-300 group-hover:border-ink/60"
              >
                {t}
              </span>
            ))}
            {repo.stargazers_count > 0 && (
              <span className="ml-1 font-mono text-[11px]" aria-label={`${repo.stargazers_count} stars`}>
                ★ {repo.stargazers_count}
              </span>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em]">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-paper transition-colors duration-300 hover:bg-vermilion"
            >
              GitHub
              <span aria-hidden>↗</span>
            </a>
            {demo && (
              <a
                href={demo}
                target="_blank"
                rel="noopener noreferrer"
                className="border-b border-ink pb-0.5 transition-colors hover:border-vermilion hover:text-vermilion"
              >
                Live demo ↗
              </a>
            )}
          </div>
        </div>
      </FadeUp>
    </article>
  );
}

export function ProjectSkeleton({ index }: { index: number }) {
  const v = projectVariant(index);
  return (
    <div className={cn("skeleton w-full shrink-0", v.w, v.mt)} aria-hidden>
      <div className={cn("w-full bg-paper-2", v.ratio)} />
      <div className="mt-5 h-8 w-2/3 bg-paper-2" />
      <div className="mt-3 h-3 w-1/3 bg-paper-2" />
      <div className="mt-5 h-3 w-5/6 bg-paper-2" />
    </div>
  );
}
