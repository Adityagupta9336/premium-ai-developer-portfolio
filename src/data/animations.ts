import { discoveredAnimationClips, type DiscoveredAnimationClip } from "virtual:animation-clips";

export interface AnimationClip extends DiscoveredAnimationClip {
  description?: string;
  tag?: string;
  poster?: string;
}

/**
 * Optional metadata overrides keyed by exact filename (case-sensitive).
 *
 * Any `.mp4`, `.m4v`, or `.m4` file placed in `public/videos/animations/`
 * (and existing non-reserved animation clips in `public/videos/`) is
 * discovered automatically at dev/build time — no need to edit this file
 * unless you want a custom title, tag, description, or poster image.
 */
const clipOverrides: Record<string, Partial<Pick<AnimationClip, "title" | "description" | "tag" | "poster">>> = {
  "animation clips.mp4": {
    title: "Animation Clips",
    tag: "Motion",
    description: "Short animation clip reel played directly in its native aspect ratio with inline controls.",
  },
};

export const animationClips: AnimationClip[] = discoveredAnimationClips.map((clip) => {
  const override = clipOverrides[clip.filename];
  return {
    ...clip,
    title: override?.title ?? clip.title,
    tag: override?.tag ?? "Animation",
    description: override?.description,
    poster: override?.poster,
  };
});

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}
