// endless color palettes: the same seed always gives the same palette.
// colors are built in OKLCH, and every foreground has its lightness solved
// so it stands out from the background.
import { nameFor } from "./names.js";

// minimum contrast ratio against the background, as [low, high] to pick a target from
export const TARGETS = {
    "text-color": [5, 9],
    "accent": [4.6, 8], // link blocks use the background color as their text on top of this
    "icon": [3, 6],
};

const mulberry32 = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const linearRGB = (hex) => [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));

const luminance = (hex) => {
    const [r, g, b] = linearRGB(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
};

const oklchToLinear = (L, C, H) => {
    const a = C * Math.cos(H * Math.PI / 180);
    const b = C * Math.sin(H * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
};

const toHex = (L, C, H) => {
    // not every OKLCH color fits on a screen, so lower the chroma until it does
    while (C > 0 && oklchToLinear(L, C, H).some(v => v < -0.0001 || v > 1.0001)) C -= 0.004;
    return "#" + oklchToLinear(L, Math.max(C, 0), H)
        .map(v => Math.round(255 * toGamma(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, "0"))
        .join("");
};

// contrast only rises as lightness moves away from the background, so binary search works.
// the far end is pure black or white, which every target above can reach from these backgrounds.
const solve = (bg, bgL, C, H, target, lighter) => {
    let near = bgL, far = lighter ? 1 : 0;
    for (let i = 0; i < 20; i++) {
        const mid = (near + far) / 2;
        if (contrast(toHex(mid, C, H), bg) >= target) far = mid;
        else near = mid;
    }
    return toHex(far, C, H);
};

export const generate = (seed) => {
    const random = mulberry32(seed);
    const between = (lo, hi) => lo + random() * (hi - lo);
    const pick = (list) => list[Math.floor(random() * list.length)];

    const dark = random() < 0.6;
    const hue = between(0, 360);
    const chroma = between(0.01, 0.14);
    const bgL = dark ? between(0.12, 0.38) : between(0.75, 0.95);
    const bg = toHex(bgL, chroma, hue);

    // same hue, neighbors, or (split) complement
    const fgHue = hue + pick([0, 30, 150, 180, 210]);
    const fg = (key, C, H) => solve(bg, bgL, C, H, between(...TARGETS[key]), dark);

    const colors = {
        "bg-color": bg,
        "text-color": fg("text-color", between(0.01, 0.1), fgHue),
        "accent": fg("accent", between(0.04, 0.18), fgHue),
        "icon": fg("icon", between(0.06, 0.2), fgHue + between(-60, 60)),
    };
    // named from the finished colors, since fitting them to the screen can change how they look
    colors.name = nameFor(random, toOklch(colors["bg-color"]), toOklch(colors.accent));
    return colors;
};

const toOklab = (hex) => {
    const [r, g, b] = linearRGB(hex);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
};

const toOklch = (hex) => {
    const [L, a, b] = toOklab(hex);
    return { L, C: Math.hypot(a, b), H: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
};

// how different two colors look, as their distance in OKLab
export const distance = (a, b) => {
    const [x, y] = [toOklab(a), toOklab(b)];
    return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};
