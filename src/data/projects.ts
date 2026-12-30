/**
 * Manually curated featured projects.
 *
 * A curated entry is displayed when a matching public GitHub repository is found
 * (by exact `repo` name, or by normalised-name `aliases`). Entries with verified
 * metadata fields (`description`, `tags`, `category`, `status`) override empty or
 * missing GitHub fields using facts inspected directly from the repository.
 *
 * Optional per-project overrides: `demo` (live URL), `image` (custom screenshot/thumbnail),
 * `allowFork` (allow matching a specific forked repository), and `fallbackRepo`
 * (used only if the GitHub API is unreachable so verified cards remain visible).
 * Normalised = lowercase, letters and digits only.
 */
export interface CuratedProject {
  id: string;
  title: string;
  /** Exact GitHub repo name, if known */
  repo?: string;
  aliases: string[];
  /** Explicit GitHub repository URL */
  githubUrl?: string;
  /** Verified category label */
  category?: string;
  /** Verified implementation status badge */
  status?: string;
  /** Verified repository description */
  description?: string;
  /** Verified technology / domain tags inspected from source or repo docs */
  tags?: string[];
  /** Optional subtitle note shown below the repo full_name */
  note?: string;
  /** Allow matching this specific repository even when GitHub marks it as a fork */
  allowFork?: boolean;
  /** Minimal verified repository metadata used only if the GitHub API is unreachable */
  fallbackRepo?: {
    id: number;
    name: string;
    full_name: string;
    html_url: string;
    language: string | null;
    fork?: boolean;
  };
  demo?: string;
  image?: string;
}

export const curatedProjects: CuratedProject[] = [
  { id: "triniverse", title: "Triniverse", aliases: ["triniverse"] },
  { id: "pawcare-ai", title: "PawCare AI", repo: "pawcare-ai", aliases: ["pawcare"] },
  {
    id: "dog-disease",
    title: "Dog Disease Detection using MobileNetV2",
    aliases: ["dogdisease", "dogskin", "dogdetection", "mobilenet"],
  },
  {
    id: "k8s-agent",
    title: "AI Kubernetes Troubleshooting Agent",
    aliases: ["kubernetes", "k8s"],
  },
  {
    id: "levana",
    title: "Levana Lifesciences",
    repo: "levana-lifesciences",
    aliases: ["levana"],
  },
  {
    id: "miro",
    title: "Miro",
    repo: "Project-Miro",
    aliases: ["projectmiro", "miro"],
    githubUrl: "https://github.com/Adityagupta9336/Project-Miro",
    category: "Native Desktop Application / 3D Graphics",
    status: "Phase 1 · Rust Workspace",
    description:
      "Native offline desktop 3D jewelry showcase, configurator and rendering studio built in Rust (wgpu, winit, egui). Phase 1 workspace scaffolding is complete alongside active core, geometry, model IO, wgpu rendering, SQLite store and egui app crates; batch rendering, viewer API and optional features remain planned.",
    tags: ["Rust", "wgpu", "winit", "egui", "glam", "SQLite"],
    note: "Fork of Adityak102006/Project-Miro",
    allowFork: true,
    fallbackRepo: {
      id: 1515180155,
      name: "Project-Miro",
      full_name: "Adityagupta9336/Project-Miro",
      html_url: "https://github.com/Adityagupta9336/Project-Miro",
      language: "Rust",
      fork: true,
    },
  },
  {
    id: "chandra-link",
    title: "Chandra Link",
    repo: "chandra-link",
    aliases: ["chandralink"],
    githubUrl: "https://github.com/Adityagupta9336/chandra-link",
    category: "Computer Vision / Image Registration",
    status: "Docs Published · Source Pending",
    description:
      "Project focused on lunar imagery and image registration — aligning lunar images to compare corresponding surface features accurately. Currently contains README documentation and project foundation only; source code and verified stack are not yet published in the repository.",
    tags: ["Computer Vision", "Image Registration", "Lunar Imagery", "Docs Only"],
    note: "Based on codesbyashmit",
    fallbackRepo: {
      id: 1517772999,
      name: "chandra-link",
      full_name: "Adityagupta9336/chandra-link",
      html_url: "https://github.com/Adityagupta9336/chandra-link",
      language: null,
      fork: false,
    },
  },
];

/** Repositories known up-front. Used only as a name+link fallback if the GitHub API is unreachable. */
export const knownRepos = [
  "niyoworld-demo",
  "coding_army50",
  "testingandlearninggit",
  "levana-lifesciences",
  "levana_life_sciences",
  "pawcare-ai",
  "Project-Miro",
  "chandra-link",
];
