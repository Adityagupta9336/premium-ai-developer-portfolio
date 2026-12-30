/// <reference types="vite/client" />

declare module "virtual:animation-clips" {
  export interface DiscoveredAnimationClip {
    id: string;
    filename: string;
    title: string;
    src: string;
    format: string;
    mimeType: string;
    isSupportedVideo: boolean;
    containerNote?: string;
    width?: number;
    height?: number;
    aspectRatio?: number;
    sizeBytes: number;
  }

  export const discoveredAnimationClips: DiscoveredAnimationClip[];
}
