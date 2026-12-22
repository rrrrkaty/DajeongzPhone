import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

// Videos ship as base64 text parts (assets/videos/*.mp4.b64.NN) because the
// upload path only accepts UTF-8 files. At build time the parts are joined
// and decoded back to the exact original bytes (no transcoding).
const directory = path.resolve("assets/videos");
const manifestFile = path.join(directory, "manifest.json");

type Entry = { parts: string[]; bytes: number; sha256: string };

export function localVideoPlugin(): Plugin {
  const manifest: Record<string, Entry> = existsSync(manifestFile)
    ? (JSON.parse(readFileSync(manifestFile, "utf8")) as Record<
        string,
        Entry
      >)
    : {};
  const cache = new Map<string, Buffer>();
  const readVideo = (name: string): Buffer => {
    const hit = cache.get(name);
    if (hit) return hit;
    const entry = manifest[name];
    const binary = path.join(directory, name);
    const data = existsSync(binary)
      ? readFileSync(binary)
      : Buffer.from(
          entry.parts
            .map((part) => readFileSync(path.join(directory, part), "utf8"))
            .join(""),
          "base64",
        );
    if (data.length !== entry.bytes)
      throw Error(`Video ${name} decoded to ${data.length} bytes, expected ${entry.bytes}`);
    cache.set(name, data);
    return data;
  };
  return {
    name: "foundphone-local-videos",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url || "/", "http://localhost");
        if (!url.pathname.startsWith("/videos/")) return next();
        const name = decodeURIComponent(url.pathname.slice("/videos/".length));
        if (!manifest[name] || path.basename(name) !== name) {
          res.statusCode = 404;
          res.end();
          return;
        }
        const data = readVideo(name);
        res.setHeader("Content-Type", "video/mp4");
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Cache-Control", "no-cache");
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
        if (range) {
          const start = range[1] ? Number(range[1]) : 0;
          const end = range[2]
            ? Math.min(Number(range[2]), data.length - 1)
            : data.length - 1;
          res.statusCode = 206;
          res.setHeader("Content-Range", `bytes ${start}-${end}/${data.length}`);
          res.setHeader("Content-Length", end - start + 1);
          res.end(req.method === "HEAD" ? undefined : data.subarray(start, end + 1));
          return;
        }
        res.setHeader("Content-Length", data.length);
        res.end(req.method === "HEAD" ? undefined : data);
      });
    },
    generateBundle() {
      for (const name of Object.keys(manifest)) {
        if (path.basename(name) !== name) throw Error("Unsafe video path");
        this.emitFile({
          type: "asset",
          fileName: "videos/" + name,
          source: readVideo(name),
        });
      }
    },
  };
}
