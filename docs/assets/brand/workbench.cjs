// Draft: MuzMesh The Workbench. Run beside this file with Node and ffmpeg on PATH.
// npm i @napi-rs/canvas@1.2.1 fontkit@3 @fontsource/inter-tight@5 @fontsource/jetbrains-mono@5
// node workbench.cjs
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
const { exp, sin, cos, PI, min, max } = Math,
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
  function mark(x, y, width, color = bone) {
    place(x, y, width / 9007, 0, () => {
      g.translate(-4594.5, 734);
      g.fillStyle = color;
      g.fill(logo);
    });
  }
  const graph = "#2C2C35",
    ash = "#77777C";
  function rect(x, y, a, b, r, col) {
    g.beginPath();
    g.roundRect(x, y, a, b, r);
    g.fillStyle = col;
    g.fill();
  }
  function crop(x, y, a, b, r, draw) {
    g.save();
    g.beginPath();
    g.roundRect(x, y, a, b, r);
    g.clip();
    draw();
    g.restore();
  }
  function line(x, y, X, Y, col, sw = 1) {
    g.strokeStyle = col;
    g.lineWidth = sw;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
  }
  function square(x, y, r) {
    box(x - r / 2, y - r / 2, r, r, signal);
  }
  function fade(p, fn) {
    g.save();
    g.globalAlpha *= clamp(p);
    fn();
    g.restore();
  }
  // SVG design-space handles of the two shoulders of the lower-case m.
  const anchors = [
    [91, 0],
    [91, -1118],
    [384, -1118],
    [384, -919],
    [398, -919],
    [515, -1075],
    [710, -1132],
    [905.5, -1074.5],
    [1013, -919],
    [1025, -919],
    [1149, -1074],
    [1361, -1132],
    [1615.5, -1033],
    [1714, -752],
    [1714, 0],
    [1404, 0],
    [1404, -690],
    [1231, -876],
    [1052, -682],
    [1052, 0],
    [752, 0],
    [752, -698],
    [582, -876],
    [400, -670],
    [400, 0],
  ];
  function construction(s, p) {
    let stroke = 2 / s;
    for (let x of [91, 400, 752, 1052, 1404, 1714])
      line(x, -1900, x, 950, graph, stroke);
    for (let y of [-1132, -876, 0]) line(-1800, y, 3500, y, graph, stroke);
    g.strokeStyle = bone;
    g.lineWidth = stroke;
    g.stroke(parts[0]);
    for (let [x, y, u, v] of [
      [710, -1132, 597, -1132],
      [710, -1132, 825, -1132],
      [1361, -1132, 1213, -1132],
      [1361, -1132, 1517, -1132],
      [1714, -752, 1714, -934],
      [400, -670, 400, -733],
    ]) {
      line(x, y, u, v, signal, stroke);
      g.fillStyle = signal;
      g.beginPath();
      g.arc(u, v, 4 / s, 0, tau);
      g.fill();
    }
    anchors.forEach(([x, y], i) => {
      if (p >= i / anchors.length) square(x, y, 14 / s);
    });
  }
  const grain = createCanvas(580, 448),
    gr = grain.getContext("2d"),
    im = gr.createImageData(580, 448),
    rand = random(418);
  // A stable, raking patch of monochrome print grain, with a fibrous cut edge.
  for (let x = 0; x < 580; x++) {
    let rag = rand() * 7 + sin(x / 21) * 3;
    for (let y = 0; y < 448; y++) {
      let u = x / 580,
        v = y / 448,
        k = 4 * (y * 580 + x);
      let value = clamp(
        0.16 +
          0.37 * u +
          0.21 * sin(5 * u + 4 * v - 1) +
          0.29 * cos(2 * u + 3 * v) +
          0.32 * (rand() + rand() - 1),
      );
      im.data[k] = im.data[k + 1] = 244 * value;
      im.data[k + 2] = 241 * value;
      im.data[k + 3] = y > rag && y < 440 - rag ? 255 : 0;
    }
  }
  gr.putImageData(im, 0, 0);
  const dots = [];
  for (let y = -18; y <= 18; y++)
    for (let x = -31; x <= 31; x++) {
      let X = 32 * x,
        Y = 32 * y,
        d = Math.hypot(X, Y);
      dots.push([X + 960, Y + 540, d]);
    }
  function bench(t) {
    g.fillStyle = bone;
    for (let [x, y, d] of dots) {
      let p =
        ease(t, 0.04 + d * 0.00083, 0.59 + d * 0.00083) *
        (1 - ease(t, 7.36 - d * 0.00037, 8.18 - d * 0.00037));
      if (p < 0.002) continue;
      g.globalAlpha = p * (0.36 - 0.2 * (d / 1180) ** 2);
      g.beginPath();
      g.arc(x, y, 2.25 * p, 0, tau);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  function label(text, x, y, s = 26, corner = false) {
    let width = text.length * s * 0.66;
    let left = corner ? x : x - (width + s) / 2;
    square(left + s * 0.22, y - s * 0.36, s * 0.44);
    type(text, left + s, y, s, 1, bone, 0.06, 0);
  }
  function cross(x, y, r) {
    line(x - r, y, x + r, y, ash, 1.7);
    line(x, y - r, x, y + r, ash, 1.7);
  }
  function swatch(p) {
    for (let i = 2; i >= 0; i--)
      place(-69, 82, 1, -0.33 * i * p, () => {
        g.shadowColor = "rgba(0,0,0,.55)";
        g.shadowBlur = 16;
        g.shadowOffsetY = 8;
        rect(-46, -197, 221, 224, 12, [bone, "#BDBDB8", ash][i]);
        g.shadowColor = "transparent";
        if (i === 0) {
          type("#F4F4F1", -23, -151, 23, 1, ink, 0, 0);
          g.fillStyle = ink;
          g.beginPath();
          g.arc(0, 0, 9, 0, tau);
          g.fill();
          g.fillStyle = ash;
          g.beginPath();
          g.arc(0, 0, 4, 0, tau);
          g.fill();
        }
      });
  }
  function specimen(p) {
    for (let y of [-93, -45, 93]) {
      line(-168, y, 168, y, "#77777C", 1.4);
      cross(-168, y, 5);
      cross(168, y, 5);
    }
    type("Aa", 0, 93, 254, 0, bone, -0.045);
  }
  function layout(p) {
    rect(-155, -116, 310, 232, 12, ash);
    rect(-153, -114, 306, 228, 10, ink);
    for (let i = 0; i < 6; i++) {
      let x = -138 + i * 47;
      box(x, -99, 41, 198, graph);
    }
    for (let [i, [x, y, W, H, col]] of [
      [-138, -99, 88, 18, bone],
      [50, -99, 88, 18, ash],
      [-138, -64, 135, 113, bone],
      [3, -64, 135, 113, ash],
      [-138, 63, 88, 36, ash],
      [-44, 63, 88, 36, bone],
      [50, 63, 88, 36, ash],
    ].entries()) {
      let a = ease(p, i * 0.069, i * 0.069 + 0.48);
      if (a > 0) rect(x, y, W * a, H, 2, col);
    }
  }
  function glyph(p) {
    crop(-174, -135, 348, 270, 0, () =>
      place(0, 0, 0.163, 0, () => {
        g.translate(-902, 566);
        construction(0.245, p);
      }),
    );
  }
  function texture() {
    g.drawImage(grain, -145, -112, 290, 224);
    for (let x of [-151, 151]) for (let y of [-116, 116]) cross(x, y, 9);
  }
  const pieces = [
    ["BONE", 327, 390, -624, 0, -0.105, swatch],
    ["INTER TIGHT", 616, 684, 0, 680, 0, specimen],
    ["LAYOUT", 960, 377, 0, -695, 0, layout],
    ["MARK", 1304, 684, 0, 680, 0, glyph],
    ["TEXTURE", 1625, 386, 621, -24, 0.073, texture],
  ];
  // The thread is a sequence of cubic curves, sampled by arc length so the
  // dashes travel at a consistent speed across both short and long segments.
  function stitch(t, nodes) {
    let progress = ease(t, 5, 6.83),
      tension = ease(t, 6.48, 7.57);
    let path = [],
      total = 0,
      stops = [];
    for (let k = 0; k < 4; k++) {
      let [x, y, s, r] = nodes[k],
        [X, Y, S, R] = nodes[k + 1],
        dir = k % 2 ? -1 : 1;
      // Pin successive spans to the specimen registration marks.
      let [off, high] = [
        [87, 71],
        [168, -93],
        [140, 116],
        [133, -92],
      ][k];
      let [endX, endY] = [
        [-168, -93],
        [-140, 116],
        [-133, -92],
        [-151, 116],
      ][k];
      x += s * (off * cos(r) - high * sin(r));
      y += s * (off * sin(r) + high * cos(r));
      X += S * (endX * cos(R) - endY * sin(R));
      Y += S * (endX * sin(R) + endY * cos(R));
      let f = 1 - tension;
      let cx = x + (X - x) * 0.34 + f * (dir > 0 ? 90 : 10),
        cy = y + (Y - y) * 0.32 - f * dir * 48;
      let dx = X - (X - x) * 0.34 - f * (dir > 0 ? 20 : 90),
        dy = Y - (Y - y) * 0.32 + f * dir * 48;
      stops.push([x, y, total, s]);
      for (let n = 0; n <= 90; n++) {
        let u = n / 90,
          v = 1 - u;
        let px =
          v * v * v * x +
          3 * v * v * u * cx +
          3 * v * u * u * dx +
          u * u * u * X;
        let py =
          v * v * v * y +
          3 * v * v * u * cy +
          3 * v * u * u * dy +
          u * u * u * Y;
        if (n > 0)
          total += Math.hypot(px - path.at(-1)[0], py - path.at(-1)[1]);
        path.push([px, py, total, n]);
      }
      stops.push([X, Y, total, S]);
    }
    let threshold = total * progress;
    g.save();
    g.beginPath();
    let tip = path[0];
    for (let item of path) {
      if (item[2] > threshold) break;
      tip = item;
      if (!item[3]) g.moveTo(item[0], item[1]);
      else g.lineTo(item[0], item[1]);
    }
    g.setLineDash([14, 11]);
    g.lineDashOffset = -48 * (t - 5) - 180 * tension;
    g.strokeStyle = signal;
    g.lineWidth = 5.5;
    g.stroke();
    g.restore();
    for (let [x, y, l, s] of stops) if (l <= threshold) square(x, y, 14 * s);
    if (progress < 1) square(tip[0], tip[1], 19);
  }
  const arrivals = [1.5, 2.19, 2.88, 3.57, 4.26];
  function assemble(t) {
    let start = ease(t, 1.38, 2.18),
      pan = ease(t, 1.9, 4.92),
      tight = ease(t, 6.78, 7.4);
    let z = 1 + 0.24 * start * (1 - pan) + 0.026 * tight;
    let nodes = pieces.map(([name, x, y, dx, dy, angle], i) => {
      let a = clamp((t - arrivals[i]) / 0.67);
      let slide =
        (1 - a) ** 4 * (1 + 2.6 * a) -
        0.012 * exp(-(((a - 0.68) / 0.115) ** 2));
      let p = ease(
        t,
        6.97 + [0, 0.15, 0.33, 0.2, 0.05][i],
        7.94 + [0.01, 0.025, 0.06, 0.04, 0][i],
      );
      let tug = sin(PI * ease(t, 6.62 + 0.04 * i, 7.34)) * 0.052;
      let s = 1 - p + tug;
      let X = 960 + (x - 960) * s + dx * slide,
        Y = 540 + (y - 540) * s + dy * slide;
      return [
        X,
        Y,
        1 - p,
        angle +
          slide * [-0.38, 0.14, -0.13, -0.18, 0.32][i] +
          p * (i % 2 ? -0.21 : 0.22),
        a,
      ];
    });
    place(960, 540, z, 0, () => {
      g.translate(-960 + 206 * start * (1 - pan), -540);

      nodes.forEach(([x, y, s, r, a], i) => {
        if (a <= 0 || s < 0.001) return;
        let [name, , , , , , draw] = pieces[i];
        place(x, y, s, r, () => {
          draw(ease(a, 0.13, 0.95));
        });
        fade(ease(a, 0.36, 0.79) * (1 - ease(t, 6.91, 7.4)), () =>
          place(x, y, s, 0, () => label(name, 0, 176, 26)),
        );
      });
      if (t > 5 && t < 7.95)
        fade(1 - ease(t, 7.68, 7.95), () => stitch(t, nodes));
    });
  }
  function signoff(t) {
    let p = ease(t, 7.98, 8.59),
      lift = ease(t, 9.81, 10.89);
    let y = 540 - 95 * lift;
    let width = 1130 + 68 * (1 - ease(t, 7.95, 9.52));
    if (p < 1)
      fade(1 - ease(t, 8.02, 8.24), () =>
        square(960, 540, 40 * ease(t, 7.79, 7.97)),
      );
    if (p > 0) {
      if (p >= 1) mark(960, y, width);
      else
        parts.forEach((part, i) => {
          const q = ease(
            t,
            7.98 + 0.027 * Math.abs(i - 3),
            8.46 + 0.041 * Math.abs(i - 3),
          );
          if (q < 0.001) return;
          const [l, , right] = part.getBounds(),
            mid = (l + right) / 2;
          const z = width / 9007;
          place(
            960 + (mid - 4594.5) * z * Math.pow(p, 0.55),
            y,
            z * Math.min(Math.pow(p, 0.55), q),
            0,
            () => {
              g.translate(-mid, 734);
              g.fillStyle = bone;
              g.fill(part);
            },
          );
        });
    }
    let a = ease(t, 10.5, 11.07),
      b = ease(t, 10.88, 11.46);
    let size = 58;
    let run = (str) =>
      (font.layout(str).advanceWidth * size) / font.unitsPerEm -
      (str.length - 1) * 0.03 * size;
    let first = "AI-assisted,",
      second = "built on brand",
      gap = 13;
    let start = 960 - (run(first) + gap + run(second) + 10) / 2;
    fade(a, () =>
      type(first, start, 724 + 22 * (1 - a), size, 0, "#BDBDB8", -0.03, 0),
    );
    fade(b, () => {
      type(
        second,
        start + run(first) + gap,
        724 + 22 * (1 - b),
        size,
        0,
        bone,
        -0.03,
        0,
      );
      type(
        ".",
        start + run(first) + gap + run(second) - 1.74,
        724 + 22 * (1 - b),
        size,
        0,
        signal,
        0,
        0,
      );
    });
  }
  return (t) => {
    g.save();
    g.scale(w / 1920, h / 1080);
    box(0, 0, 1920, 1080, black);
    if (t < 8.2) {
      bench(t);
      fade(ease(t, 0.46, 0.73) * (1 - ease(t, 6.8, 7.23)), () =>
        label("BRIEF RECEIVED", 100, 104, 28, true),
      );
      if (t >= 1.5 && t < 8) assemble(t);
    }
    if (t > 7.79) fade(1 - ease(t, 13.35, 13.96), () => signoff(t));
    g.restore();
    return c;
  };
}
async function main() {
  let draw = scene(1920, 1080);
  for (let w of [960, 1920])
    fs.writeFileSync(
      "workbench" + (w === 960 ? "" : "@2x") + ".png",
      scene(w, (w * 9) / 16)(6.82).toBuffer("image/png"),
    );
  if (process.argv.includes("--proof")) {
    let small = scene(480, 270),
      board = createCanvas(1440, 1620),
      ctx = board.getContext("2d");
    [
      0.64, 1.4, 1.97, 2.69, 3.36, 4.03, 4.93, 5.75, 6.16, 6.85, 7.37, 7.58,
      7.75, 8.19, 8.85, 10.73, 11.6, 13.62,
    ].forEach((t, i) =>
      ctx.drawImage(small(t), 480 * (i % 3), 270 * Math.floor(i / 3)),
    );
    fs.writeFileSync(
      require("path").join(require("os").tmpdir(), "bench-check.jpg"),
      board.toBuffer("image/jpeg", 94),
    );
    return;
  }
  for (let duration of [14, 10]) await render(draw, duration);
}
main();
// Keep the pitch and the short tails of each tactile event intact in both edits.
function score(duration) {
  const rate = 48000,
    ratio = duration / 14,
    rand = random(312),
    audio = new Float32Array(duration * rate * 2);
  function layer(start, seconds, fn, pan = 0) {
    let first = Math.round(start * rate * ratio);
    for (let n = 0; n < rate * seconds && n + first < rate * duration; n++) {
      let idx = 2 * (n + first),
        v = fn(n / rate);
      audio[idx] += v * (1 - pan * 0.4);
      audio[idx + 1] += v * (1 + pan * 0.4);
    }
  }
  function click(t, accent, pan, key) {
    let f = 430 + key * 77;
    layer(
      t,
      0.22,
      (u) =>
        accent *
        ((rand() - 0.5) * 0.44 * exp(-u * 220) +
          sin(tau * f * u) * 0.124 * exp(-u * 83) +
          sin(tau * (192 + key * 13) * u) * 0.21 * exp(-u * 47) +
          0.085 * sin(tau * f * 2.13 * u) * exp(-u * 138)) *
        (1 - exp(-u * 3400)),
      pan,
    );
    layer(
      t + 0.023,
      0.12,
      (u) => accent * 0.073 * (rand() - 0.5) * exp(-u * 122),
      pan,
    );
  }
  for (let pan of [-1, 1]) {
    let low = 0,
      mid = 0;
    layer(
      0,
      duration,
      (u) => {
        low += 0.014 * (rand() - 0.5 - low);
        let t = u / ratio;
        return (
          (0.108 * low +
            0.009 * sin(tau * 73.416 * u) +
            0.006 * sin(tau * 110 * u)) *
          ease(t, 0, 0.45) *
          (1 - ease(t, 6.5, 8))
        );
      },
      pan,
    );
    layer(
      5,
      3.05 * ratio,
      (u) => {
        let t = u / ratio;
        let r = rand() - 0.5;
        low += 0.018 * (r - low);
        mid += (0.026 + t * 0.025) * (r - mid);
        let envelope = ease(t, 0.12, 2.94) * (1 - ease(t, 2.84, 3.01));
        return (
          ((mid - low) * 0.47 +
            0.037 * sin(tau * (110 * u + (12 * u * u) / ratio)) +
            0.03 * sin(tau * 146.83 * u)) *
          envelope
        );
      },
      pan,
    );
  }
  click(0.61, 0.49, -0.38, 6);
  for (let i = 0; i < 5; i++)
    click(1.5 + 0.69 * i + 0.446, 1.04, (i - 2) * 0.39, [1, 5, 3, 8, 4][i]);
  [
    5.07, 5.58, 5.99, 6.36, 6.68, 6.94, 7.16, 7.35, 7.51, 7.65, 7.77, 7.87,
  ].forEach((t, i) => click(t, 0.29 + i * 0.026, sin(i * 1.17) * 0.65, i));
  layer(
    8,
    1.23,
    (u) =>
      0.47 *
      sin(tau * (62 * u + 1.88 * (1 - exp(-73 * u)))) *
      exp(-5 * u) *
      (1 - exp(-900 * u)),
  );
  click(8, 0.96, 0, 2);
  for (let [i, f] of [
    73.416, 110, 146.832, 220, 293.664, 369.99, 440, 659.25,
  ].entries()) {
    layer(
      8,
      5 * ratio,
      (u) => {
        let t = u / ratio;
        let v =
          sin(tau * f * u) +
          0.35 * sin(tau * f * 1.002 * u) +
          0.115 * sin(tau * f * 2 * u);
        return (
          v *
          (1 - exp(-u * (i < 3 ? 18 : 6))) *
          exp(-t * (0.25 + i * 0.034)) *
          (0.115 / (1 + 0.22 * i))
        );
      },
      i % 2 ? 0.53 : -0.53,
    );
  }
  let peak = 0;
  for (let i = 0; i < audio.length; i++) {
    audio[i] *= 1 - ease(i / (2 * rate * ratio), 10.5, 12.98);
    peak = max(peak, Math.abs(audio[i]));
  }
  for (let i = 0; i < audio.length; i++) audio[i] *= 0.83 / peak;
  return Buffer.from(audio.buffer);
}
async function render(draw, duration) {
  let file = duration === 14 ? "workbench.mp4" : "workbench-10s.mp4";
  const encoder = spawn(
    "ffmpeg",
    (
      "-loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 60 -i pipe:0 -f f32le -ar 48000 -ac 2 -i pipe:3 -c:v libx264 -crf 15 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart " +
      file
    ).split(" "),
    { stdio: ["pipe", "inherit", "inherit", "pipe"] },
  );
  const { once } = require("node:events"),
    done = once(encoder, "close");
  encoder.stdio[3].end(score(duration));
  for (let i = 0; i < duration * 60; i++) {
    if (!encoder.stdin.write(draw((i * 14) / (60 * duration)).data()))
      await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  const [code] = await done;
  if (code) throw Error("Encoding failed " + code);
  console.log(file);
}
