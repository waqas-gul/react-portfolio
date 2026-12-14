// Phone preview over the local Wi-Fi. Builds the site from the files git would publish (tracked
// and new files, never ignored ones), so unapproved captures, media sources and review material
// cannot reach it, and leaves out the "needs your input" notes. Then serves that build on
// this computer's Wi-Fi address only, to devices on private networks that open the printed link
// (it carries a private key). No tunnel, no firewall change.
//
//   npm run preview:lan                  build, then serve on port 4180
//   npm run preview:lan -- --no-serve    rebuild only; a running preview picks the new build up
//   options: --port 4180  --host <this computer's address>
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { networkInterfaces, tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const port = Number(opt("--port", 4180));
const home = join(tmpdir(), "waqas-portfolio-lan");
const out = join(home, "site");

// 1. A clean copy of what git would publish.
const files = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
  {
    cwd: site,
  },
)
  .toString()
  .split("\0")
  .filter((f) => f && existsSync(join(site, f)));
const modules = join(out, "node_modules");
if (existsSync(modules) && lstatSync(modules).isSymbolicLink()) unlinkSync(modules); // the link only
rmSync(out, { recursive: true, force: true });
for (const f of files) {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  copyFileSync(join(site, f), join(out, f));
}
symlinkSync(join(site, "node_modules"), modules, "junction");
console.log(`Copied ${files.length} published files to ${out}`);

// 2. Build it as published: no review notes, and only the assets in that copy.
const run = (script, extra = []) => {
  const r = spawnSync(process.execPath, [script, ...extra], {
    cwd: out,
    stdio: ["ignore", "inherit", "inherit"],
    env: { ...process.env, VITE_REVIEW_NOTES: "0" },
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run(join(out, "node_modules/@react-router/dev/bin.cjs"), ["build"]);
run(join(out, "scripts/postbuild.mjs"));

// 3. Belt and braces: nothing private may be in the build, no review note may ship (shown, or
// hidden in a script), and every page keeps noindex.
const client = join(out, "build/client");
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
const all = walk(client);
// The CV (made by npm run cv, without the phone number) is the one PDF the site publishes.
const PRIVATE = [/\.pdf$/i, /courtesy/i];
const PUBLIC = [join(client, "waqas-gul-cv.pdf")];
const NOTES = /class="confirm|Needs your input|Captures? pending| \([DQ]-\d\d[,)]/;
const problems = all
  .filter((f) => !PUBLIC.includes(f) && PRIVATE.some((p) => p.test(f)))
  .map((f) => relative(client, f));
const texts = all.filter((f) => /\.(html|js)$/.test(f));
for (const f of texts) {
  const text = readFileSync(f, "utf8");
  if (NOTES.test(text)) problems.push(`${relative(client, f)}: review note`);
  if (f.endsWith(".html") && !text.includes('content="noindex, nofollow"'))
    problems.push(`${relative(client, f)}: noindex missing`);
}
if (problems.length) {
  console.error("Refusing to serve:", problems);
  process.exit(1);
}
console.log(
  `Checked ${texts.length} pages and scripts: no private files or review notes; noindex on every page.`,
);
if (args.includes("--no-serve")) process.exit(0);

// 4. Serve it on the Wi-Fi address (never every interface), with a private key in the link.
const isPrivate = (a) => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a);
const nets = Object.entries(networkInterfaces()).flatMap(([name, list]) =>
  (list ?? [])
    .filter((n) => n.family === "IPv4" && !n.internal && isPrivate(n.address))
    .map((n) => ({ name, address: n.address })),
);
const virtual = /vethernet|virtual|vmware|vbox|wsl|hyper-v|docker|loopback/i;
const pick =
  nets.find((n) => /wi-?fi|wlan|wireless/i.test(n.name) && !virtual.test(n.name)) ??
  nets.find((n) => !virtual.test(n.name));
const host = opt("--host", pick?.address);
if (!host) {
  console.error("No private network address found. Connect this computer to the Wi-Fi first.");
  process.exit(1);
}
const keyFile = join(home, "key.txt");
if (!existsSync(keyFile)) writeFileSync(keyFile, randomBytes(9).toString("base64url"));
const key = readFileSync(keyFile, "utf8").trim();

const server = spawn(
  process.execPath,
  [
    join(site, "scripts/serve.mjs"),
    "--host",
    host,
    "--port",
    String(port),
    "--root",
    client,
    "--key",
    key,
  ],
  { stdio: "inherit" },
);
console.log(
  `\nPhone preview (${pick?.name ?? "chosen address"}): http://${host}:${port}/?key=${key}`,
);
console.log("Open it on a phone on the same Wi-Fi. Stop with Ctrl+C.\n");
server.on("exit", (code) => process.exit(code ?? 0));
