// Turns source captures into web variants (AVIF + WebP at several widths) plus a JSON manifest that
// the pages import. Sources stay outside the repository (media-src/ is git-ignored).
//
//   npm run portrait -- path/to/photo.jpg   Waqas's portrait for the hero (cropped to 4:5). The
//                                           current one is first cut out and graded by
//                                           scripts/portrait-grade.py (see there)
//     --face x,y   where the face is, in percent across and down the photo: frames it from there
//     --zoom n     with --face, frame closer (1.3 = 30% closer)
//     --alt "..."  alt text (default "Portrait of Waqas Gul")
//   npm run media -- <project>              captures listed in media-src/<project>/map.json
//   npm run media -- teasers                rebuild the one-image-per-project preview lists
//
// Every output is re-encoded without metadata: camera details and GPS location never ship.
//
// map.json:
//   {
//     "slug": "buildora",                 project slug (teaser key)
//     "label": "Buildora",                used in alt text
//     "note": "Local build, fictional demo company.",
//     "courtesy": false,                  true: client's public site, kept internal (git-ignored)
//     "teaser": "bd-dashboard",           the capture used for previews
//     "surfaces": { "admin": "operations dashboard" },   optional, for alt text
//     "items": { "<id>": { "file": "x.png", "kind": "phone|desktop|document|wide", "alt": "..." } },
//     "videos": [{ "id": "fm-tower", "file": "tower.mp4", "width": 1440 }]
//   }
import sharp from "sharp";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i < 0 ? undefined : argv.splice(i, 2)[1];
};
const FACE = opt("face");
const ZOOM = opt("zoom");
const ALT = opt("alt");
const [kind, input] = argv;

const WIDTHS = {
  phone: [360, 540, 780, 1170],
  desktop: [960, 1440, 2160, 2880],
  document: [480, 720, 1080, 1600],
  wide: [960, 1440, 1920],
};

async function variants(src, outDir, name, widths, { crop, face, zoom = 1, encode = {} } = {}) {
  await mkdir(outDir, { recursive: true });
  // Phone photos are often stored on their side with an orientation flag: work on them upright.
  let base = sharp(src, { failOn: "none", autoOrient: true });
  const meta = await base.metadata();
  let { width: w, height: h } = meta.autoOrient ?? meta;
  if (crop) {
    // Crop to the target aspect. With a face point, the face sits centred across and a little above
    // a third of the way down; without one, sharp keeps the most interesting region.
    const target = crop.w / crop.h;
    const fw = w / h > target ? h * target : w;
    let cut;
    if (face) {
      const cw = Math.round(fw / zoom),
        ch = Math.round(fw / target / zoom);
      const left = Math.min(Math.max(0, (face.x / 100) * w - cw * 0.5), w - cw);
      const top = Math.min(Math.max(0, (face.y / 100) * h - ch * 0.36), h - ch);
      cut = base.extract({ left: Math.round(left), top: Math.round(top), width: cw, height: ch });
    } else {
      const cw = Math.round(fw),
        ch = Math.round(fw / target);
      cut = base.resize(cw, ch, { fit: "cover", position: sharp.strategy.attention });
    }
    // Uncompressed in between, so the photograph is compressed only once.
    const { data, info } = await cut.raw().toBuffer({ resolveWithObject: true });
    base = sharp(data, {
      raw: { width: info.width, height: info.height, channels: info.channels },
    });
    w = info.width;
    h = info.height;
  }
  const usable = widths.filter((x) => x <= w);
  if (!usable.length) usable.push(w);
  const sources = { "image/avif": [], "image/webp": [] };
  for (const width of usable) {
    const r = base.clone().resize({ width });
    const avif = `${name}-${width}.avif`;
    const webp = `${name}-${width}.webp`;
    await r
      .clone()
      .avif({ quality: 52, effort: 5, ...encode.avif })
      .toFile(join(outDir, avif));
    await r
      .clone()
      .webp({ quality: 78, ...encode.webp })
      .toFile(join(outDir, webp));
    sources["image/avif"].push(`${avif} ${width}w`);
    sources["image/webp"].push(`${webp} ${width}w`);
  }
  const tiny = await base.clone().resize({ width: 20 }).blur(1.2).webp({ quality: 40 }).toBuffer();
  const largest = usable[usable.length - 1];
  return {
    width: largest,
    height: Math.round((largest * h) / w),
    placeholder: `data:image/webp;base64,${tiny.toString("base64")}`,
    sources: Object.entries(sources).map(([type, list]) => ({ type, list })),
    fallbackName: `${name}-${usable[Math.min(1, usable.length - 1)]}.webp`,
  };
}

function withPrefix(v, prefix) {
  return {
    width: v.width,
    height: v.height,
    placeholder: v.placeholder,
    sources: v.sources.map((s) => ({
      type: s.type,
      srcset: s.list.map((x) => `${prefix}/${x}`).join(", "),
    })),
    fallback: `${prefix}/${v.fallbackName}`,
  };
}

async function readJson(path, fallback) {
  return existsSync(path) ? JSON.parse(await readFile(path, "utf8")) : fallback;
}

function ffmpeg(args) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    stdio: "inherit",
  });
  if (r.error || r.status !== 0) throw new Error(`ffmpeg failed: ${args.join(" ")}`);
}

/** Captures shown on the home page (SelectedWork), by project directory. */
const HOME_PICKS = {
  fixmate: ["fx-admin-dashboard", "fx-customer-booking", "fx-provider-offer"],
  buildora: ["bd-dashboard", "bd-quotation"],
  rms: ["rms-admin-02", "rms-staff-07"],
  beautypick: ["bp-en-desktop-01"],
  fmecc: ["fm-desktop-01"],
};

/** A capture as the preview lists carry it: without its note, which no preview shows (the home
 * page ships these lists, so every byte counts against its budget). */
const preview = (shot) => {
  const s = { ...shot };
  delete s.note;
  return s;
};

/** One preview image per project, split by whether the project's media may be committed. */
async function teasers() {
  const own = {},
    courtesy = {};
  for (const dir of ["fixmate", "buildora", "rms", "beautypick", "fmecc"]) {
    const map = await readJson(join("media-src", dir, "map.json"), null);
    if (!map?.teaser || !map.slug) continue;
    const manifest = await readJson(join("app/media", `${dir}.json`), {});
    const shot = manifest[map.teaser];
    if (!shot) continue;
    (map.courtesy ? courtesy : own)[map.slug] = preview(shot);
  }
  await writeFile("app/media/teasers.json", JSON.stringify(own, null, 2));
  await writeFile("app/media/teasers-courtesy.json", JSON.stringify(courtesy, null, 2));

  // The home page's own captures, so it does not load each project's full list. Courtesy captures
  // go to home-courtesy.json, which is git-ignored like the rest of that material.
  const home = {},
    homeCourtesy = {};
  for (const [dir, ids] of Object.entries(HOME_PICKS)) {
    const map = await readJson(join("media-src", dir, "map.json"), {});
    const manifest = await readJson(join("app/media", `${dir}.json`), {});
    for (const id of ids)
      if (manifest[id]) (map.courtesy ? homeCourtesy : home)[id] = preview(manifest[id]);
  }
  await writeFile("app/media/home.json", JSON.stringify(home, null, 2));
  await writeFile("app/media/home-courtesy.json", JSON.stringify(homeCourtesy, null, 2));
  console.log(
    `Teasers: ${Object.keys(own).join(", ") || "none"}; courtesy: ${Object.keys(courtesy).join(", ") || "none"}`,
  );
}

async function project(dir) {
  const src = join("media-src", dir);
  const map = await readJson(join(src, "map.json"), null);
  if (!map?.items) {
    console.error(`No media-src/${dir}/map.json with "items".`);
    process.exit(1);
  }
  const listRaw = await readJson(join(src, "captures.json"), []);
  const list = Array.isArray(listRaw) ? listRaw : (listRaw.captures ?? []);
  const out = `public/media/${dir}`;
  const prefix = `/media/${dir}`;
  await rm(out, { recursive: true, force: true });
  const manifest = {};

  for (const [id, item] of Object.entries(map.items)) {
    const entry = list.find((c) => (c.file ?? c.name) === item.file) ?? {};
    const k = item.kind ?? "desktop";
    const v = await variants(join(src, item.file), out, id, WIDTHS[k] ?? WIDTHS.desktop);
    const surface = map.surfaces?.[entry.surface];
    const screen = entry.screen?.replace(/\s*\/\s*/g, ", ");
    manifest[id] = {
      id,
      alt:
        item.alt ??
        (screen ? `${map.label}${surface ? ` ${surface}` : ""}: ${screen}` : `${map.label}: ${id}`),
      note: item.note ?? map.note,
      ...withPrefix(v, prefix),
    };
    console.log(`${id} <- ${item.file}`);
  }

  // Screen recordings: re-encoded with a keyframe every 5 frames so scrubbing by scroll can seek to
  // any point quickly, without sound; the first frame becomes the poster.
  for (const vid of map.videos ?? []) {
    const file = join(src, vid.file);
    const width = vid.width ?? 1440;
    await mkdir(out, { recursive: true });
    ffmpeg([
      "-i",
      file,
      "-an",
      "-vf",
      `scale=${width}:-2:flags=lanczos,format=yuv420p`,
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "24",
      "-g",
      "5",
      "-keyint_min",
      "5",
      "-sc_threshold",
      "0",
      "-movflags",
      "+faststart",
      join(out, `${vid.id}.mp4`),
    ]);
    const still = join(tmpdir(), `${dir}-${vid.id}-poster.png`);
    ffmpeg(["-i", file, "-frames:v", "1", still]);
    const pv = await variants(still, out, `${vid.id}-poster`, WIDTHS.wide);
    manifest[`${vid.id}-poster`] = {
      id: `${vid.id}-poster`,
      alt: vid.alt ?? `${map.label}: first frame of the screen recording`,
      note: map.note,
      ...withPrefix(pv, prefix),
    };
    console.log(`${vid.id}.mp4 <- ${vid.file}`);
  }

  await mkdir("app/media", { recursive: true });
  await writeFile(join("app/media", `${dir}.json`), JSON.stringify(manifest, null, 2));
  await teasers();
}

if (kind === "portrait") {
  const f = FACE?.match(/^(\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/);
  const zoom = ZOOM ? Number(ZOOM) : 1;
  if (!input || !existsSync(input) || (FACE && !f) || !(zoom >= 1) || (ZOOM && !f)) {
    console.error(
      'Usage: npm run portrait -- path/to/photo.jpg [--face 50,30 [--zoom 1.3]] [--alt "..."]',
    );
    process.exit(1);
  }
  const out = "public/media/portrait";
  await rm(out, { recursive: true, force: true });
  const v = await variants(input, out, "waqas-gul", [480, 720, 960, 1280, 1600], {
    crop: { w: 4, h: 5 },
    face: f && { x: Math.min(100, Number(f[1])), y: Math.min(100, Number(f[2])) },
    zoom,
    // The first screen's photograph gets more bits than a capture (still far inside the 150 kB
    // first-screen budget), and 10-bit AVIF, so its dark studio backdrop does not band.
    encode: {
      avif: { quality: 64, effort: 6, bitdepth: 10 },
      webp: { quality: 86, effort: 6, smartSubsample: true },
    },
  });
  await mkdir("app/media", { recursive: true });
  await writeFile(
    "app/media/portrait.json",
    JSON.stringify(
      { alt: ALT ?? "Portrait of Waqas Gul", ...withPrefix(v, "/media/portrait") },
      null,
      2,
    ),
  );
  console.log(
    `Portrait imported from ${basename(input)}: ${v.width}x${v.height}, ${v.sources[0].list.length} sizes, no metadata.`,
  );
  if (v.width < 1280)
    console.warn(
      `Only ${v.width}x${v.height} after the crop: from 1280x1600 up it stays sharp on large, high-density screens.`,
    );
  console.log(
    "Check it on the home page. If the framing is off, run again with --face x,y (where your face is, in percent across and down the photo) and, to frame closer, --zoom 1.3.",
  );
} else if (kind === "teasers") {
  await teasers();
} else if (kind && existsSync(join("media-src", kind))) {
  await project(kind);
} else {
  console.error("Usage: node scripts/media.mjs portrait <photo> | teasers | <project>");
  process.exit(1);
}
