import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildProjects, fetchLanguages, fetchRepos, type GithubResult } from "@/lib/github";

type Status = "loading" | "success" | "error";

interface GithubState {
  status: Status;
  error: string | null;
  data: GithubResult | null;
  /** repo name → top languages (loaded lazily for featured repos) */
  languages: Record<string, string[]>;
  retry: () => void;
}

const Ctx = createContext<GithubState | null>(null);

export function GithubProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<GithubResult | null>(null);
  const [languages, setLanguages] = useState<Record<string, string[]>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setStatus("loading");
    setError(null);
    fetchRepos(ctrl.signal)
      .then(async ({ repos, stale }) => {
        const result = buildProjects(repos, stale);
        setData(result);
        setStatus("success");
        // Enrich featured repos with full language breakdowns
        const entries = await Promise.all(
          result.featured.map(async (p) => [p.repo.name, await fetchLanguages(p.repo, ctrl.signal)] as const),
        );
        if (!ctrl.signal.aborted) setLanguages(Object.fromEntries(entries));
      })
      .catch((e: Error) => {
        if (e.name === "AbortError") return;
        setError(e.message || "Something went wrong while contacting GitHub.");
        setStatus("error");
      });
    return () => ctrl.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  const value = useMemo(() => ({ status, error, data, languages, retry }), [status, error, data, languages, retry]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGithub() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useGithub must be used inside <GithubProvider>");
  return v;
}
