import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VIRTUAL_ID = "virtual:animation-clips";
const RESOLVED_VIRTUAL_ID = "\0" + VIRTUAL_ID;
const VIDEO_EXTS = new Set([".mp4", ".m4v", ".m4"]);
/** Existing showcase films rendered by VideoShowcase.tsx (excluded from Animation Showcase). */
const RESERVED_ROOT_VIDEOS = new Set(["classroom.mp4", "creative-showcase.mp4"]);
const ISO_BMFF_BRANDS = new Set(["isom", "iso2", "iso3", "iso4", "iso5", "iso6", "mp41", "mp42", "M4V ", "M4VP", "M4VH", "avc1", "qt  "]);

interface DiscoveredClip {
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

function titleFromFilename(filename: string): string {
  const stem = filename.replace(/\.[^.]+$/, "");
  return stem
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Inspect MP4/M4V/M4 file header (`ftyp` brand + `tkhd` display dimensions with rotation). */
function inspectMediaFile(filePath: string, ext: string): {
  mimeType: string;
  isSupportedVideo: boolean;
  containerNote?: string;
  width?: number;
  height?: number;
  aspectRatio?: number;
} {
  let fd: number | undefined;
  try {
    const stat = fs.statSync(filePath);
    fd = fs.openSync(filePath, "r");

    // 1. Inspect `ftyp` magic box
    const head = Buffer.alloc(Math.min(64, stat.size));
    fs.readSync(fd, head, 0, head.length, 0);
    const hasFtyp = head.length >= 12 && head.toString("latin1", 4, 8) === "ftyp";
    const majorBrand = hasFtyp ? head.toString("latin1", 8, 12) : "";

    let isSupportedVideo = hasFtyp;
    let mimeType = "video/mp4";
    let containerNote: string | undefined;

    if (ext === ".m4") {
      if (hasFtyp && majorBrand.startsWith("M4A")) {
        isSupportedVideo = false;
        mimeType = "audio/mp4";
        containerNote = "Audio-only M4A container detected";
      } else if (hasFtyp && ISO_BMFF_BRANDS.has(majorBrand)) {
        isSupportedVideo = true;
        mimeType = "video/mp4";
        containerNote = `ISO MP4 (${majorBrand.trim()})`;
      } else if (!hasFtyp) {
        isSupportedVideo = false;
        containerNote = "Unrecognized .m4 container (no MP4 ftyp header)";
      }
    } else if (ext === ".m4v") {
      mimeType = "video/mp4";
      containerNote = hasFtyp ? `M4V / ${majorBrand.trim()}` : "M4V";
    }

    // 2. Scan MP4 box hierarchy for `tkhd` video track dimensions
    const readBoxHeader = (pos: number, end: number): { size: number; name: string; hdrLen: number } | null => {
      if (pos + 8 > end) return null;
      const buf = Buffer.alloc(8);
      fs.readSync(fd!, buf, 0, 8, pos);
      let size = buf.readUInt32BE(0);
      const name = buf.toString("latin1", 4, 8);
      let hdrLen = 8;
      if (size === 1) {
        if (pos + 16 > end) return null;
        const extBuf = Buffer.alloc(8);
        fs.readSync(fd!, extBuf, 0, 8, pos + 8);
        size = Number(extBuf.readBigUInt64BE(0));
        hdrLen = 16;
      } else if (size === 0) {
        size = end - pos;
      }
      if (size < hdrLen) return null;
      return { size, name, hdrLen };
    };

    const scan = (pos: number, end: number): { width: number; height: number } | null => {
      while (pos + 8 <= end) {
        const hdr = readBoxHeader(pos, end);
        if (!hdr) break;
        if (hdr.name === "moov" || hdr.name === "trak") {
          const found = scan(pos + hdr.hdrLen, Math.min(end, pos + hdr.size));
          if (found) return found;
        } else if (hdr.name === "tkhd") {
          const bodyLen = Math.min(hdr.size - hdr.hdrLen, 128);
          const body = Buffer.alloc(bodyLen);
          fs.readSync(fd!, body, 0, bodyLen, pos + hdr.hdrLen);
          const ver = body[0];
          const dimOffset = ver === 1 ? 88 : 76;
          const matOffset = ver === 1 ? 52 : 40;
          if (body.length >= dimOffset + 8) {
            const rawW = body.readUInt32BE(dimOffset) / 65536;
            const rawH = body.readUInt32BE(dimOffset + 4) / 65536;
            if (rawW > 0 && rawH > 0) {
              const a = body.readInt32BE(matOffset) / 65536;
              const b = body.readInt32BE(matOffset + 4) / 65536;
              const rotated = Math.abs(a) < 0.5 && Math.abs(b) > 0.5;
              return rotated
                ? { width: Math.round(rawH), height: Math.round(rawW) }
                : { width: Math.round(rawW), height: Math.round(rawH) };
            }
          }
        }
        pos += hdr.size;
      }
      return null;
    };

    const dims = hasFtyp ? scan(0, stat.size) : null;
    return {
      mimeType,
      isSupportedVideo,
      containerNote,
      width: dims?.width,
      height: dims?.height,
      aspectRatio: dims ? dims.width / dims.height : undefined,
    };
  } catch {
    return { mimeType: "video/mp4", isSupportedVideo: true };
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function scanAnimationClips(): DiscoveredClip[] {
  const publicVideosDir = path.resolve(__dirname, "public/videos");
  const animationsDir = path.resolve(publicVideosDir, "animations");
  const clips: DiscoveredClip[] = [];

  const collectFromDir = (dir: string, urlPrefix: string, skipReserved: boolean) => {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!VIDEO_EXTS.has(ext)) continue;
      if (skipReserved && RESERVED_ROOT_VIDEOS.has(entry.name.toLowerCase())) continue;

      const fullPath = path.join(dir, entry.name);
      const stat = fs.statSync(fullPath);
      const info = inspectMediaFile(fullPath, ext);
      const stem = entry.name.replace(/\.[^.]+$/, "");
      const id = stem.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || entry.name;

      clips.push({
        id,
        filename: entry.name,
        title: titleFromFilename(entry.name),
        src: `${urlPrefix}/${encodeURIComponent(entry.name)}`,
        format: ext.slice(1).toUpperCase(),
        mimeType: info.mimeType,
        isSupportedVideo: info.isSupportedVideo,
        containerNote: info.containerNote,
        width: info.width,
        height: info.height,
        aspectRatio: info.aspectRatio,
        sizeBytes: stat.size,
      });
    }
  };

  // Primary drop-in folder for animation clips
  collectFromDir(animationsDir, "/videos/animations", false);
  // Also discover existing animation clips placed directly inside public/videos/
  collectFromDir(publicVideosDir, "/videos", true);

  return clips.sort((a, b) => a.filename.localeCompare(b.filename));
}

function animationClipsPlugin(): Plugin {
  const publicVideosDir = path.resolve(__dirname, "public/videos");
  const animationsDir = path.resolve(publicVideosDir, "animations");

  const mimeMiddleware = (
    req: { url?: string },
    res: { setHeader: (name: string, val: string) => void },
    next: () => void,
  ) => {
    const cleanUrl = (req.url || "").split("?")[0].toLowerCase();
    if (cleanUrl.endsWith(".m4v") || cleanUrl.endsWith(".m4")) {
      res.setHeader("Content-Type", "video/mp4");
    }
    next();
  };

  return {
    name: "animation-clips-discovery",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        const clips = scanAnimationClips();
        return `export const discoveredAnimationClips = ${JSON.stringify(clips, null, 2)};`;
      }
      return null;
    },
    configureServer(server) {
      server.middlewares.use(mimeMiddleware);
      server.watcher.add(publicVideosDir);
      server.watcher.add(animationsDir);
      const reload = (file: string) => {
        const ext = path.extname(file).toLowerCase();
        if (!VIDEO_EXTS.has(ext) && !file.startsWith(animationsDir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: "full-reload" });
        }
      };
      server.watcher.on("add", reload);
      server.watcher.on("unlink", reload);
    },
    configurePreviewServer(server) {
      server.middlewares.use(mimeMiddleware);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), animationClipsPlugin(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
