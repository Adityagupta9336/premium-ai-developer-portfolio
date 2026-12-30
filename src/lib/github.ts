import { site } from "@/config/site";
import { curatedProjects } from "@/data/projects";

export interface GhRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  topics?: string[];
  has_pages: boolean;
  created_at: string;
  pushed_at: string;
}

export interface Project {
  repo: GhRepo;
  title: string;
  demo: string | null;
  image: string;
  curated: boolean;
  category?: string;
  status?: string;
  description?: string;
  tags?: string[];
  note?: string;
  githubUrl?: string;
}

export interface GithubResult {
  featured: Project[];
  index: GhRepo[];
  /** Every unique public repo, oldest first (used for the journey timeline) */
  all: GhRepo[];
  stale: boolean;
}

const API = "https://api.github.com";
const CACHE_KEY = "ag:repos:v2";
const TTL = 10 * 60 * 1000;

export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function headers(): HeadersInit {
  const h: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (site.githubToken) h.Authorization = `Bearer ${site.githubToken}`;
  return h;
}

interface CacheShape {
  t: number;
  repos: GhRepo[];
}

function readCache(): CacheShape | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CacheShape) : null;
  } catch {
    return null;
  }
}

export async function fetchRepos(signal?: AbortSignal): Promise<{ repos: GhRepo[]; stale: boolean }> {
  const cached = readCache();
  if (cached && Date.now() - cached.t < TTL) return { repos: cached.repos, stale: false };

  try {
    const res = await fetch(`${API}/users/${site.githubUser}/repos?per_page=100&sort=pushed&type=owner`, {
      headers: headers(),
      signal,
    });
    if (!res.ok) {
      if (res.status === 403 || res.status === 429) throw new Error("GitHub's API rate limit was reached. Please try again shortly.");
      if (res.status === 404) throw new Error(`GitHub user "${site.githubUser}" was not found.`);
      throw new Error(`GitHub responded with status ${res.status}.`);
    }
    const repos = (await res.json()) as GhRepo[];
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), repos } satisfies CacheShape));
    } catch {
      /* storage unavailable */
    }
    return { repos, stale: false };
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    if (cached) return { repos: cached.repos, stale: true };
    throw err instanceof TypeError ? new Error("Couldn't reach GitHub. Check your connection and try again.") : err;
  }
}

/** Top languages (by bytes) for a single repo. Silent on failure — the primary language is the fallback. */
export async function fetchLanguages(repo: GhRepo, signal?: AbortSignal): Promise<string[]> {
  const key = `ag:lang:${repo.full_name}`;
  try {
    const c = sessionStorage.getItem(key);
    if (c) return JSON.parse(c) as string[];
  } catch {
    /* ignore */
  }
  try {
    const res = await fetch(`${API}/repos/${repo.full_name}/languages`, { headers: headers(), signal });
    if (!res.ok) return [];
    const map = (await res.json()) as Record<string, number>;
    const langs = Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([l]) => l);
    try {
      sessionStorage.setItem(key, JSON.stringify(langs));
    } catch {
      /* ignore */
    }
    return langs;
  } catch {
    return [];
  }
}

const fmtHomepage = (h: string | null) => {
  if (!h || !h.trim()) return null;
  return /^https?:\/\//i.test(h) ? h : `https://${h}`;
};

/** Live demo = curated override → repo homepage → GitHub Pages (only if Pages is actually enabled). */
const demoFor = (r: GhRepo, override?: string) =>
  override ?? fmtHomepage(r.homepage) ?? (r.has_pages ? `https://${r.full_name.split("/")[0].toLowerCase()}.github.io/${r.name}/` : null);

/** GitHub's generated social preview is a real, per-repo thumbnail. */
const thumbFor = (r: GhRepo, override?: string) => override ?? `https://opengraph.githubassets.com/1/${r.full_name}`;

/** Remove forks, the profile-README repo, and duplicate repos (names equal after normalisation). */
function dedupe(repos: GhRepo[]): GhRepo[] {
  const byKey = new Map<string, GhRepo>();
  for (const r of repos) {
    if (r.fork) continue;
    if (norm(r.name) === norm(site.githubUser)) continue;
    const key = norm(r.name);
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, r);
      continue;
    }
    // Same project under two names (e.g. levana-lifesciences / levana_life_sciences):
    // keep the most recently pushed repo, but inherit real fields the winner lacks.
    const [win, lose] = +new Date(r.pushed_at) > +new Date(prev.pushed_at) ? [r, prev] : [prev, r];
    byKey.set(key, {
      ...win,
      description: win.description ?? lose.description,
      homepage: win.homepage || lose.homepage,
      language: win.language ?? lose.language,
      has_pages: win.has_pages || lose.has_pages,
      stargazers_count: Math.max(win.stargazers_count, lose.stargazers_count),
    });
  }
  return [...byKey.values()].sort((a, b) => +new Date(b.pushed_at) - +new Date(a.pushed_at));
}

function fallbackToGhRepo(f: NonNullable<(typeof curatedProjects)[number]["fallbackRepo"]>): GhRepo {
  return {
    id: f.id,
    name: f.name,
    full_name: f.full_name,
    description: null,
    html_url: f.html_url,
    homepage: null,
    language: f.language,
    stargazers_count: 0,
    forks_count: 0,
    fork: Boolean(f.fork),
    archived: false,
    has_pages: false,
    created_at: "",
    pushed_at: "",
  };
}

/** Build fallback cards for curated entries that carry verified offline metadata. */
export function buildFallbackProjects(): Project[] {
  const result: Project[] = [];
  for (const c of curatedProjects) {
    if (!c.fallbackRepo) continue;
    const repo = fallbackToGhRepo(c.fallbackRepo);
    result.push({
      repo,
      title: c.title,
      demo: c.demo ?? null,
      image: thumbFor(repo, c.image),
      curated: true,
      category: c.category,
      status: c.status,
      description: c.description,
      tags: c.tags,
      note: c.note,
      githubUrl: c.githubUrl ?? repo.html_url,
    });
  }
  return result;
}

export function buildProjects(repos: GhRepo[], stale = false): GithubResult {
  const unique = dedupe(repos);
  const poolWithForks = repos.filter((r) => norm(r.name) !== norm(site.githubUser));
  const claimed = new Set<number>();
  const featured: Project[] = [];

  for (const c of curatedProjects) {
    const candidates = c.allowFork ? poolWithForks : unique;
    const match =
      (c.repo && candidates.find((r) => !claimed.has(r.id) && norm(r.name) === norm(c.repo!))) ||
      candidates.find(
        (r) =>
          !claimed.has(r.id) &&
          c.aliases.some((a) => norm(r.name).includes(a) || (r.topics ?? []).some((t) => norm(t) === a)),
      );
    const repo = match ?? (c.fallbackRepo ? fallbackToGhRepo(c.fallbackRepo) : null);
    if (!repo) continue; // repository not public (yet) → never fabricate a card
    if (match) claimed.add(match.id);
    featured.push({
      repo,
      title: c.title,
      demo: demoFor(repo, c.demo),
      image: thumbFor(repo, c.image),
      curated: true,
      category: c.category,
      status: c.status,
      description: c.description,
      tags: c.tags,
      note: c.note,
      githubUrl: c.githubUrl ?? repo.html_url,
    });
  }

  return {
    featured,
    index: unique.filter((r) => !claimed.has(r.id)),
    all: [...unique].sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at)),
    stale,
  };
}

export const formatMonthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric" });
