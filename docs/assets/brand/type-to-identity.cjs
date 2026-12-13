// Draft: MuzMesh From type to identity. Run beside this file with Node and ffmpeg on PATH.
// npm i @napi-rs/canvas@1.2.1 fontkit@2 @fontsource/inter-tight@5 @fontsource/jetbrains-mono@5
// node type-to-identity.cjs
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
const { loadImage } = require("@napi-rs/canvas");
const artwork = [];
const faces = [
  font,
  ...[
    "jetbrains-mono-latin-400-normal",
    "inter-tight-latin-500-italic",
    "inter-tight-latin-400-normal",
    "inter-tight-latin-600-normal",
  ].map((name) =>
    require("fontkit").openSync(
      require.resolve(
        "@fontsource/" + name.split("-latin")[0] + "/files/" + name + ".woff",
      ),
    ),
  ),
];
const parts = fs
  .readFileSync("../../brand/muzmesh-wordmark-light.svg", "utf8")
  .match(/ d="([^"]+)/)[1]
  .split(/(?=M)/)
  .map((d) => new Path2D(d));
const black = "#000000",
  bone = "#F4F4F1",
  signal = "#F2580F",
  ink = "#0E0E10",
  paper = "#F3F0E8";
const cache = new Map();
function scene(w, h) {
  const c = createCanvas(w, h),
    g = c.getContext("2d");
  function box(x, y, a, b, col) {
    g.fillStyle = col;
    g.fillRect(x, y, a, b);
  }
  function place(x, y, z, r, draw) {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(z, z);
    draw();
    g.restore();
  }
  function type(str, x, y, size, face, col, tracking = 0, align = 0.5) {
    let k = face + str;
    if (!cache.has(k)) {
      let f = faces[face],
        l = f.layout(str);
      cache.set(k, {
        em: f.unitsPerEm,
        ad: l.advanceWidth,
        shapes: l.glyphs.map((q, i) => [
          new Path2D(q.path.toSVG()),
          l.positions[i].xAdvance,
        ]),
      });
    }
    let { em, ad, shapes } = cache.get(k),
      s = size / em;
    g.save();
    g.translate(x - (ad * s + tracking * size * (str.length - 1)) * align, y);
    g.scale(s, -s);
    g.fillStyle = col;
    for (let [path, a] of shapes) {
      g.fill(path);
      g.translate(a + tracking * em, 0);
    }
    g.restore();
  }
  function mark(x, y, width) {
    place(x, y, width / 9007, 0, () => {
      g.translate(-4594.5, 734);
      g.fillStyle = bone;
      g.fill(logo);
    });
  }
  function label(str, x, y) {
    box(x, y - 16, 11, 11, signal);
    type(str, x + 30, y, 24, 1, bone, 0.06, 0);
  }
  function print(i, x, y, width, angle = 0) {
    let img = artwork[i],
      height = (width * img.height) / img.width;
    place(x, y, 1, angle, () => {
      box(-width / 2 - 1, -height / 2 - 1, width + 2, height + 2, "#2C2C35");
      g.drawImage(img, -width / 2, -height / 2, width, height);
    });
  }
  return (t) => {
    g.save();
    g.scale(w / 1920, h / 1080);
    box(0, 0, 1920, 1080, black);
    let E = (a, b) => ease(t, a, b);
    if (t < 2) {
      let cut = [0, 0.5, 0.875, 1.25, 1.5, 1.75, 2],
        i = cut.findIndex((a) => a > t) - 1;
      let f = [1, 3, 2, 4, 1, 0][i],
        p = E(cut[i], cut[i + 1]),
        size = [268, 344, 354, 348, 290, 330][i];
      let n = i === 0 ? min(7, 1 + Math.floor(t * 18)) : 7;
      let x = i === 0 ? 960 - (7 - n) * size * 0.3 : 960;
      type(
        "muzmesh".slice(0, n),
        x,
        540 + size * 0.36,
        size,
        f,
        bone,
        f === 1 ? 0 : -0.045,
      );
      if (f === 1)
        box(x + n * size * 0.3 + 12, 540 - size * 0.37, 9, size * 0.74, signal);
      label(
        [
          "JETBRAINS MONO",
          "INTER TIGHT / REGULAR",
          "INTER TIGHT / ITALIC",
          "INTER TIGHT / SEMIBOLD",
          "JETBRAINS MONO",
          "INTER TIGHT / MEDIUM",
        ][i],
        100,
        981,
      );
      type("0" + (i + 1) + " / 06", 1818, 981, 24, 1, bone, 0, 1);
    }
    if (t >= 2 && t < 4.24) {
      let spread = E(2, 2.48),
        close = E(2.72, 3.47),
        q = spread * (1 - close),
        grid = E(2, 2.3) * (1 - E(3.55, 3.96)),
        width = 1270 - 96 * spread + 70 * close,
        scale = width / 9007;
      let base = 540 + 734 * scale;
      g.globalAlpha = grid;
      for (let y of [base - 1490 * scale, base - 1118 * scale, base])
        box(0, y, 1920, 1.5, "#77777C");
      label("INTER TIGHT / BOLD", 100, 981);
      type("700", 1818, 981, 24, 1, bone, 0, 1);
      g.globalAlpha = 1;
      parts.forEach((part, i) => {
        let x = 960 - 4594.5 * scale + (i - 3) * 74 * q,
          y =
            base +
            [1, -1, 0.6, -0.8, 1, -0.35, 0.5][i] *
              130 *
              spread *
              (1 - E(2.5 + i * 0.075, 2.96 + i * 0.075));
        let [l, , r] = part.getBounds();
        g.globalAlpha = grid;
        for (let edge of [l, r]) {
          let X = x + edge * scale;
          box(X, 180, 2, 720, "#77777C");
          box(X - 5, base - 6, 12, 12, signal);
        }
        g.globalAlpha = 1 - E(3.92, 4.24);
        place(x, y, scale, 0, () => {
          g.fillStyle = bone;
          g.fill(part);
        });
      });
    }
    if (t >= 3.92 && t < 6.4) {
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        let enter = E(3.92 + i * 0.16, 4.56 + i * 0.16),
          fan = E(4.82, 5.64);
        let x = 960 + (i - 1) * (510 - 195 * fan),
          y =
            540 +
            (1 - enter) * 1200 +
            Math.abs(i - 1) * 67 * fan -
            1300 * E(5.54 + 0.09 * i, 6.14 + 0.09 * i);
        place(
          x,
          y,
          1,
          (i - 1) * (0.04 + 0.21 * fan) + (1 - enter) * 0.34,
          () => {
            let col = [black, bone, signal][i],
              fg = i ? ink : bone;
            g.shadowColor = "rgba(0,0,0,.42)";
            g.shadowBlur = 45;
            g.shadowOffsetX = -14;
            box(-238, -312, 476, 624, "#2C2C35");
            g.shadowColor = "transparent";
            box(-236, -310, 472, 620, col);
            type("0" + (i + 1), -197, -240, 26, 1, fg, 0, 0);
            type(
              ["Black", "Bone", "Signal"][i],
              -197,
              175,
              76,
              0,
              fg,
              -0.035,
              0,
            );
            type(col, -197, 250, 31, 1, fg, 0, 0);
          },
        );
      }
    }
    if (t > 5.65 && t < 8.28) {
      let enter = E(5.65, 6.3),
        out = E(7.76, 8.28),
        pull = E(6.36, 7.13),
        shift = E(7.15, 7.87);
      g.globalAlpha = 1 - out;
      let z = (1.1 - 0.1 * enter - 0.52 * pull) * (1 - out);
      place(
        960,
        540 + (1 - enter) * 1250,
        z,
        0.07 * (1 - enter) - 0.04 * shift,
        () => {
          let offset = -1370 * shift * (1 - out);
          print(1, offset - 1420, 0, 854, -0.04);
          print(0, offset, 0, 1840);
          print(2, offset + 1410, 0, 870, 0.035);
          print(3, offset + 2320, 0, 870, -0.045);
          print(4, offset, 755, 1840);
          print(4, offset, -755, 1840);
        },
      );
    }
    if (t > 8.14) {
      let end = E(8.14, 8.56);
      g.globalAlpha = end;
      mark(960, 540, 1140 * end + 38 * (1 - E(8.5, 10)));
    }
    g.restore();
    return c;
  };
}
function score() {
  let a = new Float32Array(960000),
    rand = random(17);
  function note(start, dur, fn, pan = 0.5) {
    for (let i = 0; i < dur * 48000; i++) {
      let j = 2 * (Math.round(start * 48000) + i);
      if (j >= a.length) break;
      let v = fn(i / 48000) * (1 - ease(j / 96000, 9.32, 9.97));
      a[j] += v * (1.33 - pan * 0.66);
      a[j + 1] += v * (0.67 + pan * 0.66);
    }
  }
  for (let [i, t] of [
    0, 0.057, 0.11, 0.167, 0.222, 0.278, 0.333, 0.5, 0.875, 1.25, 1.5, 1.75, 2,
    2.5, 2.75, 2.875, 3, 3.125, 3.25, 3.375, 4.4, 4.56, 4.72, 5.5, 6.25, 7,
    7.75, 8.375,
  ].entries()) {
    note(
      t,
      0.14,
      (u) =>
        (0.21 * (rand() - 0.5) + 0.1 * sin(tau * (620 + (i % 4) * 85) * u)) *
          exp(-83 * u) +
        0.08 * sin(tau * 210 * u) * exp(-42 * u),
      0.2 + 0.1 * (i % 7),
    );
  }
  for (let [i, t] of [
    0, 0.5, 1.25, 2, 3.375, 4.4, 4.56, 4.72, 5.5, 6.25, 7, 7.75, 8.375,
  ].entries()) {
    let f = [73, 73, 110, 98, 73, 147, 185, 220, 110, 98, 110, 123, 73.416][i];
    note(
      t,
      1.6,
      (u) =>
        0.24 *
        sin(tau * (f * u + 1.7 * (1 - exp(-u * 55)))) *
        exp(-u * 5) *
        (1 - exp(-u * 500)),
    );
  }
  for (let t of [2.32, 3.38, 4.34, 5.54, 6.2, 7.56, 8.31]) {
    let low = 0,
      mid = 0;
    note(t - 0.42, 0.84, (u) => {
      let r = rand() - 0.5;
      low += 0.012 * (r - low);
      mid += 0.085 * (r - mid);
      return (mid - low) * 0.55 * exp(-(((u - 0.42) / 0.153) ** 2));
    });
  }
  for (let [i, f] of [
    73.416, 146.832, 220, 293.664, 440, 554.36, 659.25,
  ].entries()) {
    note(
      8.375 + i * 0.037,
      1.7,
      (u) =>
        (sin(tau * f * u) + 0.33 * sin(tau * f * 2.005 * u)) *
        exp(-u * 1.83) *
        (1 - exp(-u * 48)) *
        (i < 2 ? 0.15 : 0.064),
      i % 2 ? 0.27 : 0.73,
    );
  }
  return Buffer.from(a.buffer);
}
async function main() {
  for (let name of [
    "1-horizon-hero",
    "2-workbench",
    "3-thread",
    "4-pass",
    "1-horizon-banner",
  ])
    artwork.push(await loadImage("horizon/" + name + "@2x.png"));
  for (const [w, suffix] of [
    [960, ""],
    [1920, "@2x"],
  ])
    fs.writeFileSync(
      "type-to-identity" + suffix + ".png",
      scene(w, (w * 9) / 16)(3.51).toBuffer("image/png"),
    );
  if (process.argv.includes("--poster")) return;
  const draw = scene(1920, 1080),
    enc = spawn(
      "ffmpeg",
      "-loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i pipe:0 -f f32le -ar 48000 -ac 2 -i pipe:3 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart type-to-identity.mp4".split(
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
