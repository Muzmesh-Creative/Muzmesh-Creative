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
  const c = createCanvas(w, h);
  let fan,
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
    if (p > 0.001)
      g.stroke(p >= 1 ? parts[0] : new Path2D(parts[0]).trim(0, p));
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
      let grow = ease(
        p,
        (0.8 * i) / anchors.length,
        (0.8 * i) / anchors.length + 0.18,
      );
      if (grow > 0) square(x, y, (14 * grow) / s);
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
  // Offset the table behind the samples, preserving depth as the lens moves.
  function bench(t, camera) {
    const [cx, cy, z, rotation] = camera;
    let mag = 1 + 0.28 * (z - 1);
    const xx = (960 - cx) * 0.25 * mag,
      yy = (540 - cy) * 0.25 * mag;
    let spacing = 32 * mag;
    g.fillStyle = bone;
    let a = 1 - ease(t, 7.24, 8.07);
    for (let i = -34; i <= 34; i++)
      for (let j = -22; j <= 22; j++) {
        let x = 960 + xx + spacing * (i - j * 0.24 * rotation),
          y = 540 + yy + spacing * (j + i * 0.24 * rotation);
        if (x < -8 || y < -8 || x > 1928 || y > 1088) continue;
        let d = Math.hypot(x - 960, y - 540),
          phase = t - 0.0008 * d;
        let bloom = exp(-(((phase - 0.31) / 0.126) ** 2));
        let q = ease(phase, 0.012, 0.44) * a;
        if (q < 0.002) continue;
        g.globalAlpha =
          q * (0.29 + 0.38 * bloom) * (1 - 0.54 * (d / 1180) ** 2);
        let r = mag ** 0.48 * (1.95 + 2.2 * bloom);
        g.beginPath();
        g.arc(x, y, r, 0, tau);
        g.fill();
      }
    g.globalAlpha = 1;
  }
  // Continuous pan, zoom and roll. Tangents on either side of a key match.
  const keys = [
    [0, 960, 540, 1.65, 0],
    [0.93, 960, 540, 1.05, 0],
    [1.37, 608, 440, 1.56, -0.022],
    [1.92, 364, 407, 2.43, 0.06],
    [2.17, 416, 443, 2.23, 0.038],
    [2.61, 593, 620, 2.07, -0.034],
    [2.84, 683, 604, 1.93, -0.026],
    [3.26, 935, 430, 2.19, 0.022],
    [3.49, 1057, 465, 2.02, 0.035],
    [3.96, 1291, 714, 2.92, -0.018],
    [4.17, 1328, 719, 2.86, -0.032],
    [4.67, 1554, 426, 2.11, -0.048],
    [4.89, 1514, 419, 1.89, -0.027],
    [5.5, 818, 528, 1.17, 0.012],
    [5.93, 926, 542, 1.23, 0.009],
    [6.36, 1092, 533, 1.165, -0.016],
    [6.87, 960, 542, 0.996, 0],
    [7.17, 960, 540, 0.974, 0],
    [7.8, 960, 540, 1.45, -0.053],
    [8.12, 960, 540, 1.95, 0],
  ];
  function lens(t) {
    let j = keys.findIndex((k) => k[0] > t);
    if (j === -1) return keys.at(-1).slice(1);
    if (j === 0) return keys[0].slice(1);
    let l = keys[Math.max(0, j - 2)],
      a = keys[j - 1],
      b = keys[j],
      r = keys[Math.min(keys.length - 1, j + 1)];
    let dt = b[0] - a[0],
      u = (t - a[0]) / dt;
    return [1, 2, 3, 4].map((i) => {
      let m = (dt * (b[i] - l[i])) / (b[0] - l[0]),
        n = (dt * (r[i] - a[i])) / (r[0] - a[0]);
      return (
        a[i] +
        u *
          (m +
            u *
              (3 * (b[i] - a[i]) - 2 * m - n + u * (2 * (a[i] - b[i]) + m + n)))
      );
    });
  }
  function intro(t) {
    let flight = ease(t, 0.72, 1.59),
      scale = 1 + 1.42 * (1 - flight);
    let x = 960 - 860 * flight,
      y = 540 - 445 * flight + 62 * sin(flight * PI);
    let open = ease(t, 0.04, 0.57),
      spread = 156 * (1 - open);
    fade(1 - ease(t, 1.46, 1.87), () =>
      place(x, y, scale, 0, () => {
        fade(open * (1 - flight) * 0.58, () => {
          for (let side of [-1, 1]) {
            let v = side * (10 + spread);
            line(-312, v, 312, v, ash, 0.55);
            line(v, -208, v, 208, ash, 0.55);
          }
        });
        for (let k = 0; k < 4; k++) {
          let u = (PI / 2) * k + PI * 0.25 + 0.46 * (1 - open);
          let radius = (spread + 5) * 1.414 * (1 - flight);
          fade(ease(t, 0.03, 0.23), () =>
            square(cos(u) * radius, sin(u) * radius, 6.2 + 6 * flight),
          );
        }
      }),
    );
    let title = ease(t, 1.27, 1.7);
    fade(title * (1 - ease(t, 2.05, 2.44)), () =>
      crop(120, 60, 313 * title, 68, 0, () =>
        type("BRIEF RECEIVED", 126, 105, 28, 1, bone, 0.06, 0),
      ),
    );
    fade(ease(t, 1.51, 1.72) * (1 - ease(t, 2.05, 2.44)), () =>
      square(100, 95, 12),
    );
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
    for (let i = 0; i < 2; i++) {
      let progress = ease(p, i * 0.23, 0.7 + i * 0.23);
      crop(-168 + i * 183, -112, 183, 206, 0, () =>
        type("Aa", 0, 93 + 205 * (1 - progress), 254, 0, bone, -0.045),
      );
    }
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
  function texture(p) {
    for (let i = 0; i < 12; i++) {
      let v = ease(p, i * 0.025, i * 0.025 + 0.68);
      if (v > 0)
        crop(-145 + (i * 290) / 12, -112, 290 / 12 + 0.7, 224, 0, () =>
          g.drawImage(grain, -145, -112 + (1 - v) * 224, 290, 224),
        );
    }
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
    let progress = ease(t, 5.22, 6.73),
      tension = ease(t, 6.61, 7.53);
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

  const arrivals = [1.28, 1.94, 2.59, 3.29, 3.99];
  function assemble(t, camera) {
    const [cx, cy, z, r] = camera;
    let nodes = pieces.map(([name, x, y, dx, dy, angle], i) => {
      let a = clamp((t - arrivals[i]) / 0.92);
      // Brake before the click and let each piece settle into the next pan.
      let slide = 1 - ease(a, 0, 0.73) - 0.021 * sin(PI * ease(a, 0.52, 0.99));
      let p = ease(
        t,
        7.02 + [0, 0.09, 0.14, 0.1, 0.04][i],
        8.02 + [0, 0.03, 0.04, 0.03, 0][i],
      );
      let s = 1 - p,
        tug = sin(PI * ease(t, 6.65 + i * 0.025, 7.44)) * 0.044;
      let spin = (i % 2 ? -1 : 1) * 0.17 * sin(PI * p);
      let vx = (x - 960) * (s + tug),
        vy = (y - 540) * (s + tug);
      let X = 960 + vx * cos(spin) - vy * sin(spin) + dx * slide * 0.76;
      let Y = 540 + vx * sin(spin) + vy * cos(spin) + dy * slide * 0.76;
      let impact = 0.055 * sin(PI * ease(a, 0.34, 0.91));
      return [
        X,
        Y,
        s * (1 + impact),
        angle + slide * [-0.44, 0.23, -0.17, -0.16, 0.33][i] + spin,
        a,
      ];
    });
    place(960, 540, z, r, () => {
      g.translate(-cx, -cy);
      nodes.forEach(([x, y, s, angle, a], i) => {
        if (a <= 0 || s < 0.001) return;
        const draw = pieces[i][6];
        let screenX = z * (x - cx),
          screenY = z * (y - cy);
        let depth =
          1 -
          ease(Math.hypot(screenX / 1040, screenY / 655), 0.48, 1.19) *
            (1 - ease(t, 4.82, 5.5));
        let focus = 0.11 + 0.89 * depth;
        if (i === 3 && t > 7.43) {
          handoff = [
            960 + screenX * cos(r) - screenY * sin(r),
            540 + screenX * sin(r) + screenY * cos(r),
            z * s * 0.163,
            r + angle,
          ];
          focus *= 1 - ease(t, 7.43, 7.62);
        }
        fade(focus, () =>
          place(x, y, s, angle, () => {
            if (i === 0 && a === 1) {
              if (!fan) {
                fan = createCanvas(1200, 1080);
                const main = g;
                g = fan.getContext("2d");
                g.translate(720, 654);
                g.scale(3, 3);
                swatch(1);
                g = main;
              }
              g.drawImage(fan, -240, -218, 400, 360);
            } else draw(ease(a, 0.22, 0.91));
          }),
        );
        let labelIn = ease(a, 0.4, 0.76);
        let tagVisible =
          (1 - ease(Math.abs(screenX), 711, 855)) *
          (1 - ease(Math.abs(screenY + z * 176), 483, 532)) *
          depth;
        fade(tagVisible * labelIn * (1 - ease(t, 6.93, 7.32)), () =>
          place(x, y + 14 * (1 - labelIn), s, 0, () =>
            label(pieces[i][0], 0, 176, 26),
          ),
        );
      });
      if (t > 5.22 && t < 7.96)
        fade(1 - ease(t, 7.69, 7.96), () => stitch(t, nodes));
    });
  }
  // Follow the real quadratic curves and anchor handles in the brand file.
  const handles = fs
    .readFileSync("../../brand/muzmesh-wordmark-light.svg", "utf8")
    .match(/ d="([^"]+)/)[1]
    .split(/(?=M)/)
    .map((d) => {
      let points = [],
        x = 0,
        y = 0;
      for (const [, op, values] of d.matchAll(/([MHVLQ])([^A-Z]*)/g)) {
        let nums = values.trim().split(/\s+/).map(Number),
          control;
        if (op === "V") y = nums[0];
        else if (op === "H") x = nums[0];
        else if (op === "Q") {
          control = nums.slice(0, 2);
          [x, y] = nums.slice(2);
        } else [x, y] = nums;
        points.push([x, y, control]);
      }
      return points;
    });
  let handoff;
  function resolve(t, y, width) {
    let expand = ease(t, 7.6, 8.56),
      pull = ease(t, 8.51, 9.69);
    const [X, Y, native, rotation] = handoff || [960, 540, 0, 0];
    let zoom =
      native * (1 - expand) +
      ((expand * width) / 9007) * (1 + 3.52 * (1 - pull));
    let center =
      4926.84 + 260 * ease(t, 8.03, 8.93) * (1 - pull) - 332.34 * pull;
    let details = 1 - ease(t, 9.24, 9.96);
    if (zoom < 0.0001) return;
    place(
      960 + (X - 960) * (1 - expand),
      y + (Y - 540) * (1 - expand),
      zoom,
      rotation * (1 - expand),
      () => {
        g.translate(-center, 566 + 120 * expand + 48 * pull);
        fade(details * ease(t, 7.74, 8.22), () => {
          for (let Y of [-1490, -1132, -876, 0])
            line(-8000, Y, 17000, Y, graph, 1.5 / zoom);
          for (let path of parts) {
            let [left, , right] = path.getBounds();
            for (let X of [left, right])
              line(X, -6200, X, 5500, graph, 1.4 / zoom);
          }
        });
        parts.forEach((path, i) => {
          let trace =
            i === 3
              ? 1
              : ease(
                  t,
                  7.925 + 0.068 * Math.abs(i - 3),
                  8.62 + 0.08 * Math.abs(i - 3),
                );
          let complete = ease(t, 9.02 + i * 0.083, 9.63 + i * 0.083);
          if (trace <= 0) return;
          fade((1 - complete) * (i === 3 ? 1 : ease(t, 8.08, 8.4)), () => {
            g.lineWidth = (1.6 + 1.3 * expand) / zoom;
            g.strokeStyle = bone;
            g.stroke(trace === 1 ? path : new Path2D(path).trim(0, trace));
          });
          fade(details * (1 - complete), () =>
            handles[i].forEach(([x, y, ctl], j) => {
              let p = ease(
                trace,
                (0.85 * j) / handles[i].length,
                (0.85 * j) / handles[i].length + 0.15,
              );
              if (p <= 0) return;
              if (ctl && j > 0) {
                let [x0, y0] = handles[i][j - 1];
                line(
                  x0,
                  y0,
                  x0 + (ctl[0] - x0) * p,
                  y0 + (ctl[1] - y0) * p,
                  signal,
                  1.6 / zoom,
                );
                line(
                  x,
                  y,
                  x + (ctl[0] - x) * p,
                  y + (ctl[1] - y) * p,
                  signal,
                  1.6 / zoom,
                );
                g.beginPath();
                g.fillStyle = signal;
                g.arc(ctl[0], ctl[1], (4 * p) / zoom, 0, tau);
                g.fill();
              }
              square(x, y, ((6 + 6 * expand) * p) / zoom);
            }),
          );
          if (complete > 0)
            fade(complete, () => {
              g.fillStyle = bone;
              g.fill(path);
            });
        });
      },
    );
  }
  function signoff(t) {
    let lift = ease(t, 9.94, 10.94),
      y = 540 - 95 * lift;
    let width = 1130 + 80 * (1 - ease(t, 9.4, 11.64));
    if (t < 10.14) resolve(t, y, width);
    else mark(960, y, width);
    let a = ease(t, 10.46, 11.14),
      b = ease(t, 10.81, 11.59);
    let size = 58;
    let run = (str) =>
      (font.layout(str).advanceWidth * size) / font.unitsPerEm -
      (str.length - 1) * 0.03 * size;
    let first = "AI-assisted,",
      second = "built on brand",
      gap = 13;
    let start = 960 - (run(first) + gap + run(second) + 10) / 2;
    fade(a, () =>
      crop(start - 10, 640, run(first) + 14, 100, 0, () =>
        type(first, start, 724 + 63 * (1 - a), size, 0, "#BDBDB8", -0.03, 0),
      ),
    );
    fade(b, () =>
      crop(start + run(first) + 4, 640, run(second) + 40, 100, 0, () => {
        type(
          second,
          start + run(first) + gap,
          724 + 63 * (1 - b),
          size,
          0,
          bone,
          -0.03,
          0,
        );
        type(
          ".",
          start + run(first) + gap + run(second) - 1.74,
          724 + 63 * (1 - b),
          size,
          0,
          signal,
          0,
          0,
        );
      }),
    );
  }
  return (t) => {
    g.save();
    g.scale(w / 1920, h / 1080);
    box(0, 0, 1920, 1080, black);

    handoff = null;
    if (t < 8.1) {
      const camera = lens(t);
      bench(t, camera);
      if (t >= 1.28 && t < 8.04)
        fade(1 - ease(t, 7.68, 7.99), () => assemble(t, camera));
      if (t < 5.4) intro(t);
    }
    if (t > 7.43)
      fade(ease(t, 7.43, 7.62) * (1 - ease(t, 13.35, 13.96)), () => signoff(t));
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
      1.96, 2.66, 3.33, 4.03, 4.73, 5.53, 6.16, 6.85, 7.44, 7.6, 7.74, 7.84, 8,
      8.33, 8.82, 9.37, 9.73, 11.54,
    ].forEach((t, i) =>
      ctx.drawImage(small(t), 480 * (i % 3), 270 * Math.floor(i / 3)),
    );
    fs.writeFileSync(
      require("path").join(require("os").tmpdir(), "bench-check.jpg"),
      board.toBuffer("image/jpeg", 94),
    );
    return;
  }
  for (let duration of [14, 10])
    if (!process.env.CUT || Number(process.env.CUT) === duration)
      await render(draw, duration);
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
  // Short directional rushes under the camera. Each lives below its landing.
  for (const [i, at] of [
    1.72, 2.4, 3.04, 3.74, 4.46, 5.33, 7.9, 8.94, 9.48,
  ].entries()) {
    let low = 0,
      mid = 0;
    const amount = [0.31, 0.22, 0.21, 0.26, 0.22, 0.43, 0.44, 0.35, 0.23][i];
    layer(
      at - 0.39,
      0.8 * ratio,
      (u) => {
        let r = rand() - 0.5,
          q = u / ratio;
        low += 0.009 * (r - low);
        mid += (0.042 + 0.042 * q) * (r - mid);
        return (mid - low) * amount * exp(-(((q - 0.39) / 0.147) ** 2));
      },
      sin(i * 1.2) * 0.5,
    );
  }
  [8.42, 8.57, 8.69, 8.78, 9.37, 9.46, 9.55, 9.64, 9.73, 9.82, 9.91].forEach(
    (t, i) => click(t, 0.15, (i - 5) * 0.12, 2 + (i % 4)),
  );
  click(0.61, 0.49, -0.38, 6);
  for (let i = 0; i < 5; i++)
    click(
      [1.84, 2.5, 3.15, 3.85, 4.55][i],
      1.04,
      (i - 2) * 0.39,
      [1, 5, 3, 8, 4][i],
    );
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
  // Temporal sampling over a fraction of the frame interval, without blending
  // neighbouring output frames. Leave held typography completely sharp.
  const exposure = createCanvas(1920, 1080),
    ctx = exposure.getContext("2d");
  const dt = 14 / (60 * duration);
  for (let i = 0; i < duration * 60; i++) {
    let t = i * dt;
    const samples =
      t < 1.35 ? 3 : t < 5.6 ? 5 : t < 7.05 ? 2 : t < 9.76 ? 4 : 1;
    const shutter = duration === 14 ? 0.46 : 0.37;
    let frame;
    if (samples === 1) frame = draw(t);
    else {
      for (let j = 0; j < samples; j++) {
        ctx.globalAlpha = 1 / (j + 1);
        const instant = Math.max(
          0,
          t + dt * shutter * ((j + 0.5) / samples - 0.5),
        );
        ctx.drawImage(draw(instant), 0, 0);
      }
      frame = exposure;
    }
    if (!encoder.stdin.write(frame.data())) await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  const [code] = await done;
  if (code) throw Error("Encoding failed " + code);
  console.log(file);
}
