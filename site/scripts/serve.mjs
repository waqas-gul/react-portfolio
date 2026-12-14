// Local preview server for the pre-rendered build. Behaves like the planned host (Netlify):
// /path serves /path/index.html, unknown addresses get 404.html with status 404, assets are
// compressed (brotli or gzip) and hashed assets are cached as immutable.
// Usage: node scripts/serve.mjs [--port 4173] [--host 127.0.0.1] [--root build/client] [--key K]
// On any address other than this computer's own, it answers devices on private networks only, and
// with --key only browsers that opened the link carrying that key (see scripts/lan.mjs).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { brotliCompressSync, gzipSync, constants } from "node:zlib";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const port = Number(opt("--port", process.env.PORT ?? 4173));
const host = opt("--host", "127.0.0.1");
const root = resolve(opt("--root", "build/client"));
const key = opt("--key", "");
const local = ["127.0.0.1", "localhost", "::1"].includes(host);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
};
const COMPRESSIBLE = new Set([".html", ".js", ".css", ".json", ".svg", ".txt"]);
const cache = new Map();

async function exists(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

async function resolveFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const clean = normalize(decoded).replace(/^([/\\])+/, "");
  const abs = join(root, clean);
  if (abs !== root && !abs.startsWith(root + sep)) return null;
  if (await exists(abs)) return abs;
  if (await exists(join(abs, "index.html"))) return join(abs, "index.html");
  if (!extname(abs) && (await exists(abs + ".html"))) return abs + ".html";
  return null;
}

/** RFC 1918, link-local and unique-local addresses, plus this computer. */
function privateAddress(address) {
  const a = address.replace(/^::ffff:/, "");
  const m = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(a);
  if (m) {
    const [x, y] = [Number(m[1]), Number(m[2])];
    return (
      x === 10 ||
      x === 127 ||
      (x === 172 && y >= 16 && y <= 31) ||
      (x === 192 && y === 168) ||
      (x === 169 && y === 254)
    );
  }
  return a === "::1" || /^f[cd]/i.test(a) || /^fe[89ab]/i.test(a);
}

const cookie = (req, name) =>
  String(req.headers.cookie ?? "")
    .split(";")
    .map((c) => c.trim().split("="))
    .find(([k]) => k === name)?.[1];

function refuse(res, status, text) {
  res.writeHead(status, {
    "content-type": "text/plain; charset=utf-8",
    "x-robots-tag": "noindex, nofollow",
    "cache-control": "no-store",
  });
  res.end(text);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://x");
    if (!local) {
      if (!privateAddress(req.socket.remoteAddress ?? "")) return refuse(res, 403, "Forbidden.");
      if (key && cookie(req, "preview") !== key) {
        if (url.searchParams.get("key") !== key)
          return refuse(res, 403, "Private preview. Open the full link shown on the computer.");
        // The key travels once, in the link; from then on a cookie carries it.
        url.searchParams.delete("key");
        res.writeHead(303, {
          location: url.pathname + url.search,
          "set-cookie": `preview=${key}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
          "cache-control": "no-store",
        });
        return res.end();
      }
    }
    // Pages only. The contact form delivers on the real host (Netlify Forms); refusing its POST here
    // makes the page show its fallback (email instead) rather than a false "sent".
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("allow", "GET, HEAD");
      return refuse(res, 405, "This preview serves pages only.");
    }
    let file = await resolveFile(url.pathname);
    let status = 200;
    if (!file) {
      file = join(root, "404.html");
      status = 404;
    }
    const ext = extname(file);
    let body = await readFile(file);
    const headers = {
      "content-type": TYPES[ext] ?? "application/octet-stream",
      "cache-control": url.pathname.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
      "x-content-type-options": "nosniff",
      "x-robots-tag": "noindex, nofollow",
      vary: "accept-encoding",
    };
    // Byte ranges for media, as the real host does (Safari will not play video without them).
    if (!COMPRESSIBLE.has(ext)) headers["accept-ranges"] = "bytes";
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? ""));
    if (range && status === 200 && !COMPRESSIBLE.has(ext) && (range[1] || range[2])) {
      const size = body.length;
      const start = range[1] === "" ? Math.max(0, size - Number(range[2])) : Number(range[1]);
      const end =
        range[1] === "" || range[2] === "" ? size - 1 : Math.min(Number(range[2]), size - 1);
      if (start >= size || start > end) {
        res.writeHead(416, { "content-range": `bytes */${size}` });
        res.end();
        return;
      }
      body = body.subarray(start, end + 1);
      headers["content-range"] = `bytes ${start}-${end}/${size}`;
      headers["content-length"] = body.length;
      res.writeHead(206, headers);
      res.end(req.method === "HEAD" ? undefined : body);
      return;
    }
    const accept = String(req.headers["accept-encoding"] ?? "");
    if (COMPRESSIBLE.has(ext)) {
      const enc = accept.includes("br") ? "br" : accept.includes("gzip") ? "gzip" : null;
      if (enc) {
        // Keyed by modification time too, so a rebuild never serves stale compressed HTML.
        const k = `${file}|${enc}|${(await stat(file)).mtimeMs}`;
        let out = cache.get(k);
        if (!out) {
          out =
            enc === "br"
              ? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })
              : gzipSync(body, { level: 9 });
          cache.set(k, out);
        }
        body = out;
        headers["content-encoding"] = enc;
      }
    }
    headers["content-length"] = body.length;
    res.writeHead(status, headers);
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    // A rebuild in progress, or a file that vanished mid-request: answer, never crash.
    if (!res.headersSent) refuse(res, 503, "The preview is being rebuilt. Reload in a moment.");
    else res.end();
  }
});

server.listen(port, host, () => {
  console.log(`Preview: http://${host === "0.0.0.0" ? "localhost" : host}:${port}/`);
  if (!local) console.log("Network preview: devices on private networks only.");
});
