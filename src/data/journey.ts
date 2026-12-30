/**
 * Journey — VERIFIED entries only.
 *
 * Entries below come directly from the focus areas and projects Aditya has stated. Repository milestones
 * are added automatically from the GitHub API (real creation dates).
 *
 * To add a hackathon, open-source contribution or achievement, append an entry with the right category
 * once it can be verified (include a `url` as proof where possible).
 */
export type JourneyCategory = "Learning" | "Project" | "Hackathon" | "Open source" | "Achievement";

export interface JourneyEntry {
  id: string;
  category: JourneyCategory;
  title: string;
  description?: string;
  /** Display label, e.g. "Jun 2025". Omit when undated. */
  date?: string;
  url?: string;
}

export const journeyEntries: JourneyEntry[] = [
  {
    id: "focus-cv",
    category: "Learning",
    title: "Computer vision with Python & OpenCV",
    description: "Teaching machines to see — image processing, classification and applied vision.",
  },
  {
    id: "focus-dsa",
    category: "Learning",
    title: "C++ and data structures & algorithms",
    description: "Problem solving and the fundamentals underneath every system.",
  },
  {
    id: "focus-fullstack",
    category: "Learning",
    title: "Full-stack development",
    description: "From interface to API — shipping complete products.",
  },
];

export const unverifiedCategories: JourneyCategory[] = ["Hackathon", "Open source", "Achievement"];
