// Draft: MuzMesh Identity in motion. Run beside this file with Node and ffmpeg on PATH.
// npm i @napi-rs/canvas@1.2.1 fontkit@3 @fontsource/inter-tight@5 @fontsource/jetbrains-mono@5
// node identity-in-motion.cjs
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
function horizon(w, h) {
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
      base = 400 + 60 * rise + 320 * drop + 56 * settle;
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
    return c;
  };
}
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
  const sunset = horizon(w, h),
    ash = "#77777C",
    graph = "#2C2C35";
  const [atlas, hero, sky, social, pass] = artwork;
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
  function macro(t) {
    let pull = ease(t, 2.42, 3.28),
      enter = ease(t, 1.45, 1.96),
      travel = ease(t, 1.93, 2.68);
    let z = (1250 / 9007) * Math.exp(Math.log(6.3) * enter * (1 - pull));
    let cx = 4594.5 + (830 + travel * 240 - 4594.5) * enter * (1 - pull),
      cy = -734 - 18 * enter * (1 - pull);
    let guides = ease(t, 1.51, 1.85) * (1 - ease(t, 3.07, 3.58));
    place(960, 540, z, 0, () => {
      g.translate(-cx, -cy);
      fade(guides, () => {
        for (let y of [-1490, -1118, 0]) line(-6500, y, 16100, y, ash, 1.5 / z);
        parts.forEach((path, i) => {
          let [l, top, r] = path.getBounds();
          for (let x of [l, r]) {
            line(x, -2400, x, 950, graph, 1.5 / z);
            square(x, 0, 12 / z);
            square(x, top, 12 / z);
          }
          g.lineWidth = 2 / z;
          g.strokeStyle = bone;
          g.stroke(path);
        });
        fade(1 - ease(t, 2.63, 3.14), () =>
          construction(z, ease(t, 1.82, 2.45)),
        );
      });
      parts.forEach((part, i) => {
        let amount =
          1 - ease(t, 1.55, 1.95) + ease(t, 2.6 + i * 0.076, 2.98 + i * 0.076);
        fade(amount, () => {
          g.fillStyle = bone;
          g.fill(part);
        });
      });
    });
  }
  // Coordinates in the four blank photographic plates. All imprints use the SVG.
  function product(id) {
    g.drawImage(
      atlas,
      (id % 2) * 836 + 4,
      (id > 1 ? 470 : 0) + 3,
      828,
      464,
      -414,
      -232,
      828,
      464,
    );
    if (id === 0)
      place(1, -16, 1, -0.226, () => {
        mark(0, 2, 300, black);
        mark(0, 0, 300, bone);
      });
    if (id === 1)
      place(2, -34, 1, -0.008, () => {
        mark(0, 2.3, 211, black);
        mark(0, 0, 211);
        g.save();
        g.translate((-4594.5 * 211) / 9007, (734 * 211) / 9007);
        g.scale(211 / 9007, 211 / 9007);
        g.clip(logo);
        for (let x = -400; x < 9800; x += 70)
          line(x, -1600, x - 380, 100, "rgba(0,0,0,.24)", 18);
        g.restore();
      });
    if (id === 2)
      place(12, -18, 1, -0.187, () => {
        mark(0, -84, 157, ink);
        box(-78, 123, 156, 0.85, ink);
        box(-78, 107, 7, 7, ink);
      });
    if (id === 3)
      crop(-105, -225, 212, 440, 34, () => {
        box(-105, -225, 212, 440, black);
        g.drawImage(sky, -405, -211, 815, 477);
        mark(0, -24, 157);
        mark(-56, -177, 57);
        for (let y of [-181, -176]) box(68, y, 15, 1.3, bone);
        rect(-23, -218, 47, 12, 6, ink);
        rect(-25, 203, 50, 2, 1, bone);
      });
  }
  function laptop() {
    let grad = g.createLinearGradient(-420, 212, 410, -222);
    grad.addColorStop(0, ash);
    grad.addColorStop(0.52, graph);
    grad.addColorStop(1, ink);
    box(-420, -240, 840, 480, grad);
    rect(-270, -186, 540, 355, 16, "#BDBDB8");
    rect(-268, -184, 536, 352, 15, black);
    place(0, -16, 514 / 1440, 0, () => web(0));
    let edge = g.createLinearGradient(-345, 0, 345, 0);
    for (let [n, col] of [
      [0, ash],
      [0.05, bone],
      [0.16, ash],
      [0.54, bone],
      [0.97, ash],
      [1, bone],
    ])
      edge.addColorStop(n, col);
    g.save();
    g.shadowColor = black;
    g.shadowBlur = 21;
    g.shadowOffsetY = 10;
    rect(-340, 149, 680, 14, 7, edge);
    g.restore();
    rect(-52, 149, 104, 5, 2, ash);
  }
  function tile(i, t) {
    switch (i) {
      case 0:
        product(0);
        break;
      case 1:
        box(-420, -240, 840, 480, ink);
        type("Aa", -350, 111, 345, 0, bone, -0.045, 0);
        square(92, -106, 14);
        type("INTER TIGHT", 118, -98, 23, 1, bone, 0.06, 0);
        for (let [k, f] of [3, 0, 4].entries())
          type(
            ["Regular", "Medium", "Semibold"][k],
            84,
            -28 + k * 57,
            43,
            f,
            bone,
            -0.025,
            0,
          );
        break;
      case 2:
        product(1);
        break;
      case 3:
        box(-420, -240, 840, 480, ink);
        place(0, 0, 0.285, 0, () => {
          g.translate(-902, 566);
          construction(0.36, 1);
        });
        break;
      case 4:
        box(-420, -240, 840, 480, black);
        mark(0, 0, 538);
        break;
      case 5:
        laptop();
        break;
      case 6:
        for (let [n, col] of [black, signal, bone, ash].entries()) {
          let x = -416 + n * 208;
          box(x, -238, 208, 476, col);
          type(col, x + 20, 186, 28, 1, n === 0 ? bone : black, 0, 0);
        }
        break;
      case 7:
        product(2);
        break;
      case 8:
        product(3);
        break;
    }
  }
  function wall(t) {
    let pull = ease(t, 3.58, 4.51),
      push = ease(t, 5.36, 5.91);
    let z = 3.1 - 2.1 * pull + 2.72 * push,
      tx = 641 * push,
      ty = 371 * push;
    place(960, 540, z, 0, () => {
      g.translate(tx, ty);
      for (let i of [0, 2, 8, 6, 1, 3, 5, 7, 4]) {
        let x = ((i % 3) - 1) * 642,
          y = (Math.floor(i / 3) - 1) * 359;
        let lock =
          i === 4
            ? 1
            : ease(
                t,
                3.67 + [0.31, 0.12, 0.32, 0.03, 0, 0.18, 0.22, 0.07, 0.36][i],
                4.47 + [0.18, 0.08, 0.12, 0.06, 0, 0.02, 0.21, 0.11, 0.22][i],
              );
        if (lock < 0.001) continue;
        let zoom = 0.75 + 0.25 * lock;
        place(
          x * (1.42 - 0.42 * lock),
          y * (1.42 - 0.42 * lock),
          0.75 * zoom,
          0,
          () => {
            crop(-413, -231, 826, 462, 24, () => {
              tile(i, t);
            });
            if (i === 4 || i === 6) {
              g.strokeStyle = graph;
              g.lineWidth = 2;
              g.beginPath();
              g.roundRect(-413, -231, 826, 462, 24);
              g.stroke();
            }
          },
        );
      }
    });
  }
  // Floating screen planes approach the vanishing point at different depths.
  function web(t) {
    g.drawImage(hero, -720, -430, 1440, 860);
    mark(-603, -351, 120);
    for (let y of [-356, -346]) box(622, y, 36, 2, bone);
    mark(0, -57, 810 - 50 * t);
    for (let i = 0; i < 3; i++)
      box(-44 + 32 * i, 356, 23, 4, i === 0 ? signal : ash);
  }
  function screens(t) {
    let pull = ease(t, 6.96, 7.75),
      exit = ease(t, 7.91, 8.72);
    let depth = 1 + exit ** 3 * 19;
    let offsets = [
      [-1310, 0, 646, social],
      [1310, 0, 646, pass],
      [0, 0, 1640, hero],
    ];
    for (let [x, y, W, img] of offsets) {
      let z = (1.19 - 0.56 * pull) / (depth + (x ? 0.13 * (1 - exit) : 0)),
        width = W * z,
        height = (width * img.height) / img.width;
      let px = 960 + x * z * (1.25 - 0.25 * pull),
        py = 540 + (x ? Math.sign(x) * 110 * (1 - pull) : 0);
      fade(1 - exit, () =>
        place(px, py, 1, 0, () => {
          rect(
            -width / 2 - 2,
            -height / 2 - 2,
            width + 4,
            height + 4,
            14,
            graph,
          );
          crop(-width / 2, -height / 2, width, height, 12, () =>
            place(0, 0, width / img.width, 0, () => {
              if (!x) web(pull);
              else {
                g.drawImage(img, -img.width / 2, -img.height / 2);
                if (x < 0) {
                  place(-6, -366, 0.238, 0, () => {
                    g.translate(-1077, 566);
                    g.fillStyle = bone;
                    g.fill(parts[0]);
                    box(1834, -230, 230, 230, signal);
                  });
                } else {
                  type("Aa", 0, -212, 336, 0, bone, -0.045);
                }
              }
            }),
          );
        }),
      );
    }
  }
  return (t) => {
    g.save();
    g.scale(w / 1920, h / 1080);
    box(0, 0, 1920, 1080, black);
    if (t < 0.9) {
      let p = ease(t, 0.03, 0.25),
        n = min(7, max(0, Math.floor((t - 0.19) * 13) + 1)),
        size = 270;
      let x = 960 - (7 - n) * size * 0.3;
      type("muzmesh".slice(0, n), x, 635, size, 1, bone);
      let a = 62 - 47 * p,
        b = 62 + 142 * p;
      box(
        960 + (x + n * size * 0.3 + 21 - 960) * p - a / 2,
        540 - b / 2,
        a,
        b,
        signal,
      );
    } else if (t < 1.5) {
      let k = Math.floor((t - 0.9) * 5 + 0.0001);
      let size = [335, 353, 335][k];
      type("muzmesh", 960, 540 + 0.36 * size, size, [3, 2, 4][k], bone, -0.045);
    } else if (t < 3.58) macro(t);
    else if (t < 5.92) wall(t);
    else if (t < 6.96) {
      let n = t < 6.28 ? 1 : t < 6.62 ? 2 : 3;
      let q = ease(t, 5.89, 6.3);
      let z = [
        0,
        3.84 - 0.72 * q,
        4.42 - 0.33 * ease(t, 6.26, 6.65),
        3.44 + 1.37 * ease(t, 6.6, 7.03),
      ][n];
      place(960, 540, z, 0, () => {
        g.translate(0, [0, 34, 95, 24][n]);
        product(n);
      });
    } else {
      if (t > 8.02)
        fade(ease(t, 8.02, 8.93), () =>
          g.drawImage(sunset(5.86 + 3.46 * ease(t, 8, 10)), 0, 0, 1920, 1080),
        );
      if (t < 8.72) screens(t);
      if (t > 8.39) {
        let p = ease(t, 8.39, 9.02);
        crop(0, 0, 1920, 583 + 32 * p, 0, () =>
          mark(960, 790 - 364 * p, 1110 + 35 * (1 - ease(t, 8.7, 10))),
        );
      }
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
  // Mechanical switches, damped drum transients, stereo air and a resolving D major ninth.
  const clicks = [
    0, 0.19, 0.267, 0.344, 0.421, 0.498, 0.575, 0.652, 0.9, 1.1, 1.3, 1.5, 1.86,
    1.97, 2.06, 2.14, 2.21, 2.27, 2.32, 2.37, 2.42, 2.6, 2.68, 2.76, 2.84, 2.92,
    3, 3.08, 3.45, 4.1, 4.21, 4.32, 4.44, 4.56, 4.68, 4.8, 4.92, 5.04, 5.92,
    6.28, 6.62, 6.96, 7.54, 7.66, 8.72,
  ];
  clicks.forEach((t, i) => {
    let f = rand() * 380 + 580,
      amp = t > 1.7 && t < 3.4 ? 0.56 : 1;
    note(
      t,
      0.13,
      (u) =>
        amp *
        ((0.33 * (rand() - 0.5) + 0.13 * sin(tau * f * u)) * exp(-115 * u) +
          0.09 * sin(tau * 244 * u) * exp(-55 * u)),
      0.21 + (0.58 * (i % 7)) / 6,
    );
    note(
      t + 0.021,
      0.07,
      (u) => 0.045 * amp * sin(tau * 1090 * u) * exp(-96 * u),
    );
  });
  [
    0, 0.9, 1.5, 2.42, 3.39, 4.07, 4.48, 4.9, 5.92, 6.28, 6.62, 6.96, 7.68,
    8.72,
  ].forEach((t, i) => {
    let f = [73, 110, 73, 98, 73, 110, 98, 92.5, 73, 92.5, 110, 123, 110, 73][
      i
    ];
    note(
      t,
      1.28,
      (u) =>
        0.283 *
        sin(tau * (f * u + 1.52 * (1 - exp(-u * 77)))) *
        exp(-u * 5) *
        (1 - exp(-u * 600)),
    );
    note(
      t,
      0.53,
      (u) =>
        0.086 *
        (sin(tau * f * 2 * u) + 0.45 * sin(tau * f * 3 * u)) *
        exp(-u * 7) *
        (1 - exp(-u * 100)),
    );
  });
  for (let t of [1.74, 2.86, 4.17, 5.71, 6.92, 7.42, 8.47]) {
    for (let pan of [0.12, 0.88]) {
      let low = 0,
        mid = 0;
      note(
        t - 0.44,
        0.96,
        (u) => {
          let r = rand() - 0.5;
          low += 0.013 * (r - low);
          mid += (0.045 + 0.06 * u) * (r - mid);
          return (mid - low) * 0.62 * exp(-(((u - 0.44) / 0.139) ** 2));
        },
        pan,
      );
    }
  }
  for (let [time, root] of [
    [1.45, 73.416],
    [3.36, 98],
    [5.49, 82.41],
    [6.91, 110],
    [8.63, 73.416],
  ]) {
    for (let [i, f] of [
      root,
      root * 2,
      root * 3,
      root * 4,
      root * 6,
      root * 7.55,
      root * 9,
    ].entries()) {
      note(
        time + i * 0.022,
        2.4,
        (u) =>
          (sin(tau * f * u) + 0.33 * sin(tau * f * 2.005 * u)) *
          exp(-u * (time > 8 ? 1.66 : 2.66)) *
          (1 - exp(-u * 31)) *
          (i < 2 ? 0.106 : 0.044) *
          (time > 8 ? 1 : 0.71),
        i % 2 ? 0.25 : 0.75,
      );
    }
  }
  let peak = a.reduce((v, b) => max(v, Math.abs(b)), 0);
  for (let i = 0; i < a.length; i++) a[i] = (0.81 * a[i]) / peak;
  return Buffer.from(a.buffer);
}
async function main() {
  for (const name of [
    "identity-materials@2x",
    "horizon/1-horizon-hero-bg",
    "horizon/1-horizon-hero-bg",
    "horizon/2-workbench-bg",
    "horizon/3-thread-bg",
  ])
    artwork.push(await loadImage(name + ".png"));
  for (const [w, suffix] of [
    [960, ""],
    [1920, "@2x"],
  ])
    fs.writeFileSync(
      "identity-in-motion" + suffix + ".png",
      scene(w, (w * 9) / 16)(5.14).toBuffer("image/png"),
    );
  if (process.argv.includes("--poster")) return;
  if (process.argv.includes("--proof")) {
    let all = createCanvas(1440, 1620),
      ctx = all.getContext("2d"),
      draw = scene(360, 202);
    let times = [
      0, 0.33, 0.86, 1.15, 1.69, 2.14, 2.52, 2.84, 3, 3.15, 3.55, 4, 4.35, 4.52,
      5.2, 5.6, 5.89, 6.12, 6.41, 6.79, 6.95, 6.98, 7.35, 7.83, 8.17, 8.38, 8.5,
      8.62, 8.76, 8.88, 9.1, 9.9,
    ];
    times.forEach((t, i) =>
      ctx.drawImage(draw(t), (i % 4) * 360, Math.floor(i / 4) * 202),
    );
    fs.writeFileSync(
      require("path").join(require("os").tmpdir(), "identity-proof.png"),
      all.toBuffer("image/png"),
    );
    return;
  }
  const draw = scene(1920, 1080),
    enc = spawn(
      "ffmpeg",
      "-loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 60 -i pipe:0 -f f32le -ar 48000 -ac 2 -i pipe:3 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart identity-in-motion.mp4".split(
        " ",
      ),
      { stdio: ["pipe", "inherit", "inherit", "pipe"] },
    );
  enc.stdio[3].end(score());
  for (let i = 0; i < 600; i++) {
    if (!enc.stdin.write(draw(i / 60).data()))
      await require("events").once(enc.stdin, "drain");
  }
  enc.stdin.end();
}
main();
