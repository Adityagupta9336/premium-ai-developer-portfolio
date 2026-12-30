import type { GhRepo } from "@/lib/github";
import { FadeUp } from "@/components/ui/FadeUp";

function Row({ repo, i }: { repo: GhRepo; i: number }) {
  return (
    <li>
      <a
        href={repo.html_url}
        target="_blank"
        rel="noopener noreferrer"
        className="group grid grid-cols-12 items-baseline gap-x-4 border-b border-ink/15 px-2 py-5 transition-colors duration-500 hover:bg-ink hover:text-paper md:px-4"
      >
        <span className="col-span-2 font-mono text-[11px] text-mute group-hover:text-vermilion md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
        <span className="col-span-10 font-display text-xl font-medium tracking-tight md:col-span-4 md:text-2xl">{repo.name}</span>
        <span className="col-span-10 col-start-3 mt-1 text-sm text-ink/65 group-hover:text-paper/70 md:col-span-4 md:col-start-auto md:mt-0">
          {repo.description ?? <span className="italic opacity-70">No description published.</span>}
        </span>
        <span className="col-span-6 col-start-3 mt-2 font-mono text-[11px] uppercase tracking-wider md:col-span-2 md:col-start-auto md:mt-0">
          {repo.language ?? "—"}
          {repo.stargazers_count > 0 && <span className="ml-3">★ {repo.stargazers_count}</span>}
        </span>
        <span className="col-span-4 mt-2 justify-self-end font-mono text-lg transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 md:col-span-1 md:mt-0">↗</span>
      </a>
    </li>
  );
}

export function RepoIndex({ repos, loading }: { repos: GhRepo[]; loading: boolean }) {
  return (
    <div className="mt-28 px-5 md:mt-40 md:px-10">
      <div className="mb-8 flex items-end justify-between border-b border-ink pb-4">
        <h3 className="font-display text-[clamp(1.8rem,3.5vw,3.5rem)] font-semibold tracking-[-0.04em]">
          Repository <em className="font-serif font-normal">index</em>
        </h3>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em]">{loading ? "Syncing…" : `${repos.length} more`}</span>
      </div>
      {loading ? (
        <ul aria-hidden>
          {[0, 1, 2].map((i) => (
            <li key={i} className="skeleton h-[72px] border-b border-ink/10 bg-paper-2/40" />
          ))}
        </ul>
      ) : repos.length ? (
        <FadeUp as="ul" stagger={0.05}>
          {repos.map((r, i) => (
            <Row key={r.id} repo={r} i={i} />
          ))}
        </FadeUp>
      ) : (
        <p className="py-6 text-mute">Every public repository is already featured above.</p>
      )}
    </div>
  );
}
