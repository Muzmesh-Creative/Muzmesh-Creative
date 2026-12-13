// Draft: MuzMesh Sunrise. Run beside this file with Node and ffmpeg on PATH.
// npm i @napi-rs/canvas@1.2.1 fontkit@2 @fontsource/inter-tight@5
// node muzmesh-intro.cjs
const { createCanvas, Path2D } = require("@napi-rs/canvas"),
  fs = require("fs"),
  { spawn } = require("child_process");
process.chdir(__dirname);
const font = require("fontkit").openSync(
  require.resolve("@fontsource/inter-tight/files/inter-tight-latin-500-normal.woff"),
);
const logo = new Path2D(
  fs
    .readFileSync("../../brand/muzmesh-wordmark-light.svg", "utf8")
    .match(/ d="([^"]+)/)[1],
);
const { exp, sin, cos, PI, min, max, sqrt } = Math,
  tau = 2 * PI;
function random(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
const clamp = (x) => max(0, min(1, x));
function ease(t, a, b) {
  let x = clamp((t - a) / (b - a));
  return x * x * x * (10 + x * (-15 + x * 6));
}
const ramp = [
  [0, 0, 0, 0],
  [0.05, 8, 2, 0],
  [0.16, 43, 11, 0],
  [0.36, 122, 36, 3],
  [0.6, 196, 65, 10],
  [0.82, 242, 88, 15],
  [1, 255, 178, 122],
];
const lut = Array.from({ length: 1025 }, (_, i) => {
  let v = i / 1024,
    k = ramp.findIndex((r) => r[0] >= v) || 1,
    a = ramp[k - 1],
    b = ramp[k];
  return a
    .slice(1)
    .map((n, j) => n + ((b[j + 1] - n) * (v - a[0])) / (b[0] - a[0]));
});
const rng = random(73),
  grain = Float32Array.from({ length: 65536 }, () => rng() + rng() - 1);
const shafts = Array.from({ length: 56 }, (_, i) => [
  i * 44 - 240 + rng() * 37,
  12 + rng() * 40,
  0.05 + 0.65 * rng() ** 2,
  100 + rng() * 265,
]);
function scene(w, h) {
  const c = createCanvas(w, h),
    ctx = c.getContext("2d"),
    im = ctx.createImageData(w, h),
    buf = im.data,
    s = w / 1920;
  return (t) => {
    const rise = ease(t, 0.25, 3.9),
      drop = ease(t, 3.45, 6.55),
      settle = ease(t, 5.6, 10.8),
      dawn = ease(t, 1.6, 4.7);
    const apex = 1180 - 265 * rise + 45 * drop,
      base = 400 + 60 * rise + 360 * drop + 56 * settle;
    const tilt = -0.69 * (1 - rise),
      bend = 0.00018 + 0.00018 * rise - 0.00018 * drop;
    const power = (0.19 + 0.81 * ease(t, -0.1, 1.7)) * (1 - 0.42 * settle);
    for (let i = 0; i < w; i++) {
      let x = i / s,
        dx = x - apex,
        y0 = base + dx * tilt + dx * dx * bend,
        normal = 1 / sqrt(1 + (tilt + 2 * bend * dx) ** 2);
      let light =
        power *
        (0.23 +
          0.77 * exp(-(((dx - 150 * (1 - rise)) / (330 + 680 * rise)) ** 2)));
      let rays = 0;
      for (const [pos, width, amp, len] of shafts) {
        let z =
          (x -
            pos -
            (pos - 960) * (0.3 * (1 - rise) - 0.04 * settle) -
            15 * sin(t * 0.7 + pos)) /
          width;
        if (Math.abs(z) < 3)
          rays += amp * exp(-z * z) * (0.87 + 0.13 * sin(pos + t * 1.8));
      }
      rays = min(1, rays) * dawn * (1 - 0.72 * settle);
      let reach =
        115 + 95 * dawn + 54 * sin(x * 0.008 + t * 0.33) + 28 * cos(x * 0.021);
      for (let j = 0, m = i * 4; j < h; j++, m += 4 * w) {
        let d = (y0 - j / s) * normal;
        if (d < -4) {
          buf[m] = buf[m + 1] = buf[m + 2] = 0;
          buf[m + 3] = 255;
          continue;
        }
        let v =
          d > 0
            ? 0.53 * exp(-d / 22) + 0.32 * exp(-d / 102) + 0.1 * exp(-d / 280)
            : 0;
        if (d > 0) v += (1 - v) * rays * exp(-d / reach);
        if (d < 5) v += exp((-d * d) / 2.2);
        let rgb = lut[min(1024, (1024 * v * light) | 0)],
          noise = grain[(m / 4 + j * 317) & 65535] * min(12, v * light * 280);
        buf[m] = rgb[0] + noise;
        buf[m + 1] = rgb[1] + noise;
        buf[m + 2] = rgb[2] + noise;
        buf[m + 3] = 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    ctx.save();
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1920, 0);
    for (let x = 1920; x >= 0; x -= 4) {
      let dx = x - apex;
      ctx.lineTo(x, base + dx * tilt + dx * dx * bend - 3);
    }
    ctx.closePath();
    ctx.clip();
    const show = ease(t, 3.35, 6.1),
      width = 1160 - 105 * show - 15 * settle;
    if (t > 3.35) {
      ctx.save();
      ctx.translate(960 - width / 2, 798 - 311 * show - 10 * settle);
      ctx.scale(width / 9007, width / 9007);
      ctx.translate(-91, 0);
      ctx.fillStyle = "#F4F4F1";
      ctx.fill(logo);
      ctx.restore();
    }
    const line = font.layout("AI-assisted, built on brand"),
      size = 56 / font.unitsPerEm;
    ctx.translate(
      960 - (line.advanceWidth * size - (line.glyphs.length - 1) * 1.68) / 2,
      669 - 10 * settle,
    );
    ctx.fillStyle = "#F4F4F1";
    line.glyphs.forEach((g, i) => {
      let p = ease(t, 5.85 + i * 0.024, 6.68 + i * 0.024);
      ctx.save();
      ctx.globalAlpha = p * (i < 12 ? 0.74 : 1);
      ctx.translate(0, 28 * (1 - p));
      ctx.scale(size, -size);
      ctx.fill(new Path2D(g.path.toSVG()));
      ctx.restore();
      ctx.translate(line.positions[i].xAdvance * size - 1.68, 0);
    });
    ctx.restore();
    return c;
  };
}
function score() {
  let rand = random(5),
    a = new Float32Array(960000),
    low = 0,
    mid = 0;
  for (let n = 0; n < 480000; n++) {
    let t = n / 48000,
      r = rand() - 0.5;
    low += 0.013 * (r - low);
    mid += 0.1 * (r - mid);
    let v =
      (mid - low) *
      (0.35 * exp(-(((t - 1.55) / 0.6) ** 2)) +
        0.62 * exp(-(((t - 4.6) / 0.81) ** 2)));
    for (const [start, f, vol, tail] of [
      [0, 73.416, 0.15, 3],
      [0.37, 146.83, 0.09, 2],
      [1.55, 220, 0.088, 2],
      [2.72, 329.63, 0.07, 2],
      [3.31, 440, 0.04, 2],
      [4.72, 73.416, 0.28, 2],
      [4.72, 293.66, 0.15, 2],
      [5.02, 440, 0.095, 2],
      [5.32, 554.365, 0.08, 2],
      [5.92, 659.255, 0.08, 1.6],
      [6.52, 880, 0.043, 1.45],
    ]) {
      let u = t - start;
      if (u < 0) continue;
      let phase = tau * f * u;
      v +=
        vol *
        (1 - exp(-u * (f < 100 ? 10 : 70))) *
        exp(-u / tail) *
        (sin(phase) +
          0.42 * sin(phase * 1.002) +
          0.27 * sin(2.001 * phase) * exp(-3 * u) +
          0.14 * sin(3.98 * phase) * exp(-7 * u));
    }
    for (let ch = 0; ch < 2; ch++) {
      let idx = n * 2 + ch;
      a[idx] =
        (v + 0.29 * (a[idx - (ch ? 28800 : 21600)] || 0)) *
        (1 - ease(t, 8.1, 9.96));
    }
  }
  return Buffer.from(a.buffer);
}
async function main() {
  for (const [w, suffix] of [
    [960, ""],
    [1920, "@2x"],
  ])
    fs.writeFileSync(
      "muzmesh-intro" + suffix + ".png",
      scene(w, (w * 9) / 16)(8.6).toBuffer("image/png"),
    );
  if (process.argv.includes("--poster")) return;
  const draw = scene(1920, 1080),
    enc = spawn(
      "ffmpeg",
      "-loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i pipe:0 -f f32le -ar 48000 -ac 2 -i pipe:3 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart muzmesh-intro.mp4".split(
        " ",
      ),
      { stdio: ["pipe", "inherit", "inherit", "pipe"] },
    );
  enc.stdio[3].end(score());
  for (let i = 0; i < 300; i++) {
    if (!enc.stdin.write(draw(i / 30).data()))
      await require("events").once(enc.stdin, "drain");
  }
  enc.stdin.end();
}
main();
