import { join, normalize, sep } from "node:path";

const ROOT = import.meta.dir;
const PUBLIC_DIR = join(ROOT, "public");
const SRC_DIR = join(ROOT, "src");
const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function resolveInside(base: string, relative: string): string | null {
  const full = normalize(join(base, relative));
  const normalizedBase = normalize(base + sep);
  return full.startsWith(normalizedBase) ? full : null;
}

const server = Bun.serve({
  port: PORT,
  hostname: HOST,
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return Response.json({ ok: true, service: "kfa-flange-suite" });

    let relative = decodeURIComponent(url.pathname);
    if (relative === "/") relative = "/index.html";

    let base = PUBLIC_DIR;
    if (relative.startsWith("/src/")) {
      base = SRC_DIR;
      relative = relative.slice("/src/".length);
    } else {
      relative = relative.replace(/^\/+/, "");
    }

    const filePath = resolveInside(base, relative);
    if (!filePath) return new Response("Not found", { status: 404 });

    const file = Bun.file(filePath);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });

    const ext = filePath.slice(filePath.lastIndexOf("."));
    return new Response(file, {
      headers: {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "no-store",
      },
    });
  },
});

console.log(`KFA Flange Suite running at http://${HOST}:${server.port}`);
