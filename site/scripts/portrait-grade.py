"""Prepares Waqas's photograph for the site, before `npm run portrait`.

  python -E -P scripts/portrait-grade.py path/to/photo.jpg media-src/portrait
  npm run portrait -- media-src/portrait/graded.png

It cuts him out of the original background and sets him on a plain studio backdrop in the site's
own greys, lit like the hero (key light from the left, his far side a little in shadow, the
backdrop brighter behind his head and shadow side so his dark hair and jacket stay separate from
it). The grade keeps his skin natural, quietens every other colour and takes the blacks down to the
page's obsidian. There is no glow and no yellow in the photograph: the frame's marker rule carries
the accent. His face is never retouched or reshaped; the only changes to it are the grade, light
and a mild sharpen. The 4:5 crop is resampled to 960 x 1200.

Everything runs on this computer: the photograph is never uploaded. Needs Python 3 with rembg (its
BiRefNet portrait model, about 1 GB, is downloaded on the first run; U2NET_HOME chooses where),
numpy, scipy, pymatting and Pillow. Writes <out>/matte.png (the cut-out, reused on later runs:
delete it to cut again) and <out>/graded.png. media-src/ is git-ignored: neither is committed.
"""

import argparse
import io
import os

import numpy as np
from PIL import Image, ImageCms, ImageOps
from scipy import ndimage
from scipy.interpolate import PchipInterpolator

W, H = 960, 1200  # 4:5

# The site's greys run slightly cool: obsidian #0a0b0d, graphite #111317 and #191c21.
GREY = np.array([0.90, 1.0, 1.19])


def lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def load(path):
    im = Image.open(path)
    icc = im.info.get("icc_profile")
    im = ImageOps.exif_transpose(im).convert("RGB")
    if icc:
        profile = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        if "sRGB" not in ImageCms.getProfileDescription(profile):
            im = ImageCms.profileToProfile(im, profile, ImageCms.createProfile("sRGB"))
    return im


def cut_out(im, path):
    """The person's matte, 0..1. Made once with BiRefNet (portrait), then read back from path."""
    if os.path.exists(path):
        m = Image.open(path).convert("L")
        if m.size == im.size:
            return np.asarray(m, np.float64) / 255
    from rembg import new_session

    a = np.asarray(new_session("birefnet-portrait").predict(im)[0].convert("L"), np.float64) / 255
    # Keep the person only: the largest solid shape and its soft edge.
    lab, n = ndimage.label(a > 0.5)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
        a *= ndimage.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=8)
    a = np.where(a < 0.015, 0.0, np.where(a > 0.985, 1.0, a))
    Image.fromarray(np.round(a * 255).astype(np.uint8)).save(path)
    return a


def crop_box(a):
    """4:5, as large as the photograph allows, centred across on his head."""
    h, w = a.shape
    if w / h > 0.8:
        cw, ch = round(h * 0.8), h
        head = a[: h // 2]
        cx = (head.sum(0) * np.arange(w)).sum() / max(head.sum(), 1)
        x0 = int(np.clip(round(cx - cw / 2), 0, w - cw))
        return x0, 0, x0 + cw, ch
    ch = round(w / 0.8)
    return 0, 0, w, ch


def resample(channel, box):
    img = Image.fromarray(channel.astype(np.float32), "F")
    return np.asarray(img.resize((W, H), Image.Resampling.LANCZOS, box=box), np.float64)


def grade(f, skin_sat, rest_sat):
    """sRGB in, sRGB out."""
    y = f @ np.array([0.2126, 0.7152, 0.0722])
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    mx, mn = f.max(-1), f.min(-1)
    d = mx - mn + 1e-9
    hue = 60 * np.where(
        mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)
    )
    # Skin keeps more of its colour than the jacket, the shirt and the background spill.
    dist = np.minimum(np.abs(hue - 20), 360 - np.abs(hue - 20))
    skin = np.exp(-0.5 * (dist / 26) ** 2)
    sat = rest_sat + (skin_sat - rest_sat) * skin
    f = y[..., None] + sat[..., None] * (f - y[..., None])
    # A gentle S-curve: blacks settle at obsidian, highlights roll off instead of clipping.
    curve = PchipInterpolator(
        [0, 0.08, 0.25, 0.5, 0.78, 1.0], [0.032, 0.07, 0.22, 0.49, 0.78, 0.93]
    )
    f = np.clip(curve(np.clip(f, 0, 1)), 0, 1)
    # The deepest tones take the page's slightly cool grey, so the jacket meets the frame cleanly.
    y = f @ np.array([0.2126, 0.7152, 0.0722])
    deep = np.clip(1 - y / 0.22, 0, 1)[..., None] * 0.5
    grey = y[..., None] * GREY / (GREY @ np.array([0.2126, 0.7152, 0.0722]))
    return f * (1 - deep) + grey * deep


def shape(f, a):
    """A little local contrast for depth, and a fine sharpen for the upsampling. Luminance only, so
    colours do not shift; both are mild enough that skin texture stays his own. Not at his outline,
    where sharpening would draw a light rim against the backdrop."""
    y = f @ np.array([0.2126, 0.7152, 0.0722])
    detail = 0.16 * (y - ndimage.gaussian_filter(y, 14)) + 0.32 * (y - ndimage.gaussian_filter(y, 0.9))
    detail *= ndimage.minimum_filter(a, 5) ** 2
    return np.clip(f * ((y + detail) / np.maximum(y, 1e-4))[..., None], 0, 1)


def relight(lin_rgb):
    """The key light is on the left, as in the hero: his far side falls a little into shadow."""
    u = np.arange(W) / W
    t = np.clip((u - 0.35) / 0.6, 0, 1)
    return lin_rgb * (1 - 0.24 * t * t * (3 - 2 * t))[None, :, None]


def backdrop():
    """A plain studio backdrop: obsidian at the foot, graphite above, more light behind his head and
    his shadow side, falling off to the edges, so the frame reads as a lit plate on the page."""
    yy, xx = np.mgrid[0:H, 0:W]
    u, v = xx / W, yy / H
    level = 0.046 + 0.03 * (1 - v)
    level = level + 0.095 * np.exp(-0.5 * (((u - 0.62) / 0.40) ** 2 + ((v - 0.30) / 0.34) ** 2))
    level = level * (1 - 0.28 * (((u - 0.55) / 0.75) ** 2 + ((v - 0.4) / 0.85) ** 2))
    rgb = level[..., None] * GREY / (GREY @ np.array([0.2126, 0.7152, 0.0722]))
    return lin(rgb)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("photo")
    p.add_argument("out")
    p.add_argument("--skin", type=float, default=0.62, help="skin saturation kept, 0..1")
    p.add_argument("--rest", type=float, default=0.12, help="every other colour, 0..1")
    p.add_argument("--name", default="graded.png")
    args = p.parse_args()
    os.makedirs(args.out, exist_ok=True)

    im = load(args.photo)
    a = cut_out(im, os.path.join(args.out, "matte.png"))

    from pymatting import estimate_foreground_ml

    # His own colours at the edge of his hair and jacket, without the blue of the old background.
    fg = estimate_foreground_ml(np.asarray(im, np.float64) / 255, a)

    box = crop_box(a)
    # The outline's half-transparent pixels, a touch firmer: what is left of the old background in
    # them would otherwise read as a faint light rim on the darker backdrop.
    alpha = np.clip(resample(a, box), 0, 1) ** 1.25
    fg = np.clip(np.stack([resample(fg[..., i], box) for i in range(3)], -1), 0, 1)

    subject = relight(lin(shape(grade(fg, args.skin, args.rest), alpha)))
    alpha = alpha[..., None]
    out = srgb(subject * alpha + backdrop() * (1 - alpha))

    # Dither before rounding to 8 bits so the dark backdrop does not band.
    rng = np.random.default_rng(7)
    out8 = np.clip(np.floor(out * 255 + rng.random(out.shape)), 0, 255).astype(np.uint8)
    Image.fromarray(out8).save(os.path.join(args.out, args.name))
    print(f"{args.name}: {W}x{H} from a {box[2] - box[0]}x{box[3] - box[1]} crop at x={box[0]}")


if __name__ == "__main__":
    main()
