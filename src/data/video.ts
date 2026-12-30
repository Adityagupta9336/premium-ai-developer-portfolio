export interface ShowcaseVideo {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  src: string;
  aspect: string;
  format: string;
  poster?: string;
}

/**
 * Vertical video showcase entries served from /public/videos.
 * Original 9:16 portrait aspect ratios are preserved without cropping.
 */
export const videos: ShowcaseVideo[] = [
  {
    id: "classroom",
    index: "01",
    title: "Classroom",
    subtitle: "In session · Portrait film",
    description:
      "Captured inside the classroom — presented directly in its native vertical 9:16 frame with full playback controls.",
    tag: "Classroom",
    src: "/videos/classroom.mp4",
    aspect: "9:16",
    format: "MP4",
  },
  {
    id: "creative-showcase",
    index: "02",
    title: "Creative Showcase",
    subtitle: "Visual craft · Portrait film",
    description:
      "A vertical creative showcase reel — preserving every frame in original 9:16 proportion with inline HTML5 playback.",
    tag: "Showcase",
    src: "/videos/creative-showcase.mp4",
    aspect: "9:16",
    format: "MP4",
  },
];
