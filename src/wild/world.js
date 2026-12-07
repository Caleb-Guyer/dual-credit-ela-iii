// Each environment is painted at a fixed virtual height, like a scrolling print.
const H = 216;
const THEMES = {
  road: [
    '#709aa7',
    '#f9d5a1',
    '#fff0c0',
    '#9eaaa3',
    '#617b79',
    '#415e58',
    '#29433c',
    '#8d815a',
    '#e0be87',
    '#544c38',
  ],
  bus: [
    '#5f8490',
    '#efc99a',
    '#ffe6a5',
    '#889c96',
    '#59776f',
    '#385b4c',
    '#233e37',
    '#7c7950',
    '#b7a873',
    '#494a32',
  ],
  desert: [
    '#789ca5',
    '#ffd9a2',
    '#ffebbd',
    '#c4866c',
    '#ac6853',
    '#945a41',
    '#684a3b',
    '#c49361',
    '#f2c994',
    '#886445',
  ],
  river: [
    '#6798ad',
    '#f3dcad',
    '#fff0c2',
    '#91a4a2',
    '#68877e',
    '#476558',
    '#284e44',
    '#7e895e',
    '#c4bb83',
    '#565f42',
  ],
  town: [
    '#8aa3ae',
    '#f5d7b0',
    '#fff0c5',
    '#bab5a3',
    '#93977e',
    '#717d61',
    '#515e47',
    '#a49662',
    '#dfc391',
    '#6e654b',
  ],
  mountain: [
    '#536f92',
    '#eab9a7',
    '#ffe0ab',
    '#a29eaf',
    '#6d8194',
    '#566e79',
    '#344e5d',
    '#697774',
    '#b5bcab',
    '#48595a',
  ],
  coast: [
    '#6294a8',
    '#f2d5ad',
    '#ffe9b6',
    '#a6adb0',
    '#76909a',
    '#587c7c',
    '#355c61',
    '#939575',
    '#d8c595',
    '#69755a',
  ],
  home: [
    '#8796ad',
    '#f3cbb2',
    '#ffdea8',
    '#a9a7a2',
    '#839184',
    '#627966',
    '#405e4c',
    '#8a895d',
    '#c7b68b',
    '#595c45',
  ],
};
const SCENES = Object.keys(THEMES);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const lerp = (a, b, f) => a + (b - a) * f;

function randomStream(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
function mix(a, b, t) {
  const c = [1, 3, 5].map((i) =>
    Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)),
  );
  return 'rgb(' + c.join(',') + ')';
}
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(
    Math.round(x),
    Math.round(y),
    Math.max(1, Math.round(w)),
    Math.max(1, Math.round(h)),
  );
}
function poly(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(Math.round(points[0]), Math.round(points[1]));
  for (let i = 2; i < points.length; i += 2)
    ctx.lineTo(Math.round(points[i]), Math.round(points[i + 1]));
  ctx.closePath();
  ctx.fill();
}
function stroke(ctx, color, x1, y1, x2, y2, width = 1) {
  // Bresenham keeps narrow ridges, branches, and fence wires crisp.
  let x = Math.round(x1),
    y = Math.round(y1);
  const tx = Math.round(x2),
    ty = Math.round(y2);
  const dx = Math.abs(tx - x),
    dy = -Math.abs(ty - y),
    sx = x < tx ? 1 : -1,
    sy = y < ty ? 1 : -1;
  let e = dx + dy;
  ctx.fillStyle = color;
  for (;;) {
    ctx.fillRect(x, y, width, width);
    if (x === tx && y === ty) break;
    const e2 = e * 2;
    if (e2 >= dy) {
      e += dy;
      x += sx;
    }
    if (e2 <= dx) {
      e += dx;
      y += sy;
    }
  }
}
function disk(ctx, color, x, y, r) {
  for (let i = -r; i <= r; i++) {
    const span = Math.floor(Math.sqrt(r * r - i * i));
    rect(ctx, color, x - span, y + i, span * 2 + 1, 1);
  }
}
function surface(canvas, w, h, paint) {
  const layer = canvas.ownerDocument.createElement('canvas');
  layer.width = Math.ceil(w);
  layer.height = h;
  const ctx = layer.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  paint(ctx, layer.width);
  return layer;
}
function sky(ctx, w, p, scene, seed) {
  const rng = randomStream(seed);
  const grad = ctx.createLinearGradient(0, 0, 0, 157);
  grad.addColorStop(0, p[0]);
  grad.addColorStop(1, p[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, H);
  const sunX = Math.round(w * 0.7),
    sunY = scene === 'mountain' ? 50 : 58;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 62);
  halo.addColorStop(0, 'rgba(255,224,163,.55)');
  halo.addColorStop(1, 'rgba(255,227,177,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 62, 0, 124, 128);
  disk(ctx, p[2], sunX, sunY, scene === 'mountain' ? 9 : 10);
  for (let i = 0; i < Math.ceil(w / 22); i++) {
    const x = rng() * w,
      y = 12 + rng() * 77,
      len = 10 + rng() * 43;
    const tone = mix(p[1], p[2], rng());
    ctx.globalAlpha = 0.22 + rng() * 0.28;
    poly(ctx, tone, [
      x,
      y + 2,
      x + len * 0.23,
      y + 1,
      x + len * 0.4,
      y - 2,
      x + len * 0.57,
      y - 2,
      x + len * 0.65,
      y - 4,
      x + len * 0.78,
      y - 3,
      x + len * 0.83,
      y,
      x + len,
      y + 2,
    ]);
    rect(ctx, tone, x - len * 0.15, y + 4, len * 0.73, 1);
  }
  ctx.globalAlpha = 1;
}
function range(ctx, w, baseline, amp, p, scene, seed, near) {
  const rng = randomStream(seed),
    desert = scene === 'desert',
    alpine = scene === 'mountain';
  const points = [-45, H];
  let x = -45;
  const peaks = [];
  while (x < w + 70) {
    const span = (desert ? 104 : alpine ? 126 : 97) * (0.54 + rng() * 1.16);
    const top = x + span * (0.34 + rng() * 0.32),
      valley = baseline - rng() * amp * 0.24;
    const y = baseline - amp * (0.36 + rng() * 0.67);
    const left = x - 3,
      shoulder = top - span * 0.18;
    if (desert) {
      points.push(
        left,
        valley,
        shoulder - 4,
        y + amp * 0.66,
        shoulder - 7,
        y + amp * 0.64,
        shoulder,
        y + amp * 0.29,
        top - span * 0.15,
        y + amp * 0.25,
        top - span * 0.13,
        y + 2,
        top + span * 0.11,
        y,
        top + span * 0.14,
        y + amp * 0.22,
        top + span * 0.23,
        y + amp * 0.24,
        top + span * 0.26,
        y + amp * 0.54,
        x + span,
        baseline - amp * 0.06,
      );
    } else {
      points.push(
        left,
        valley,
        shoulder - 5,
        y + amp * 0.39,
        shoulder - 2,
        y + amp * 0.39,
        shoulder,
        y + amp * 0.24,
        top - span * 0.13,
        y + amp * 0.2,
        top - span * 0.08,
        y + amp * 0.08,
        top,
        y,
        top + span * 0.095,
        y + amp * 0.1,
        top + span * 0.19,
        y + amp * 0.28,
        top + span * 0.25,
        y + amp * 0.21,
        x + span,
        baseline - amp * 0.06,
      );
    }
    peaks.push({ left, top, y, span, valley });
    x += span;
  }
  points.push(w + 85, H);
  const main = near ? p[4] : p[3],
    shade = mix(near ? p[5] : p[4], main, 0.56);
  poly(ctx, main, points);
  ctx.save();
  ctx.clip();
  for (const { top, y, span } of peaks) {
    const low = baseline - y;
    const sunlit = mix(main, p[1], desert ? 0.14 : 0.2);
    // Smaller interlocking ridges carry the eye from the lit faces to the foothills.
    poly(ctx, sunlit, [
      top,
      y + 2,
      top - span * 0.12,
      y + low * 0.23,
      top - span * 0.15,
      y + low * 0.36,
      top - span * 0.24,
      y + low * 0.53,
      top - span * 0.18,
      y + low * 0.47,
      top - span * 0.25,
      y + low * 0.69,
      top - span * 0.12,
      y + low * 0.53,
      top - span * 0.08,
      y + low * 0.38,
      top - span * 0.06,
      y + low * 0.38,
      top - span * 0.02,
      y + low * 0.15,
    ]);
    poly(ctx, shade, [
      top,
      y + 1,
      top + span * 0.09,
      y + low * 0.15,
      top + span * 0.19,
      y + amp * 0.28,
      top + span * 0.25,
      y + amp * 0.21,
      top + span * 0.42,
      baseline - amp * 0.05,
      top + span * 0.16,
      baseline - amp * 0.02,
      top + span * 0.07,
      y + low * 0.58,
      top + span * 0.1,
      y + low * 0.5,
      top - span * 0.015,
      y + low * 0.24,
    ]);
    if (desert) {
      for (let k = 0; k < 4; k++) {
        const q = y + 4 + low * 0.16 * k;
        rect(ctx, mix(main, p[1], 0.17), top - span * 0.1 - 2 * k, q, span * (0.22 + 0.027 * k), 1);
      }
      for (let k = 0; k < 5; k++) {
        const xx = top - span * 0.1 + k * span * 0.063;
        stroke(ctx, shade, xx, y + 4 + rng() * 4, xx - 1, y + low * (0.22 + rng() * 0.22));
      }
    } else if (
      alpine ||
      (['bus', 'road', 'river'].includes(scene) && low > amp * (near ? 0.75 : 0.67))
    ) {
      const snow = mix(main, p[2], alpine ? 0.8 : near ? 0.48 : 0.63);
      poly(ctx, snow, [
        top - span * 0.2,
        y + amp * 0.28,
        top - span * 0.13,
        y + amp * 0.2,
        top - span * 0.08,
        y + amp * 0.08,
        top,
        y,
        top + span * 0.08,
        y + amp * 0.1,
        top + span * 0.13,
        y + amp * 0.2,
        top + span * 0.05,
        y + low * 0.15,
        top + span * 0.07,
        y + low * 0.27,
        top - span * 0.005,
        y + low * 0.12,
        top - span * 0.065,
        y + low * 0.38,
        top - span * 0.07,
        y + low * 0.2,
      ]);
      if (alpine || !near) {
        stroke(ctx, snow, top - span * 0.09, y + low * 0.3, top - span * 0.19, y + low * 0.58);
        stroke(ctx, shade, top + 2, y + 3, top + span * 0.025, y + low * 0.23);
      }
    }
    if (!desert) {
      const gullies = mix(main, near ? p[5] : p[4], 0.29);
      for (let k = 0; k < 4; k++) {
        const bx = top + span * (k * 0.082 - 0.14),
          by = y + low * (0.38 + rng() * 0.28);
        const length = low * (0.14 + rng() * 0.22);
        poly(ctx, gullies, [
          bx,
          by,
          bx + 2,
          by + 3,
          bx - span * 0.035,
          by + length * 0.55,
          bx - span * 0.02,
          by + length * 0.49,
          bx - span * 0.09,
          by + length,
          bx - span * 0.052,
          by + length * 0.44,
        ]);
      }
    }
  }
  ctx.restore();
}
function pine(ctx, x, y, h, color, lit, rng) {
  const w = h * (0.14 + rng() * 0.06);
  rect(ctx, color, x - 1, y - h * 0.67, 2, h * 0.68);
  for (let j = 0; j < 6; j++) {
    const frac = 0.17 + j * 0.135,
      yy = y - h + h * frac,
      half = w * frac;
    poly(ctx, color, [
      x,
      yy - h * 0.2,
      x - half * 0.58,
      yy - 2,
      x - half - 1,
      yy + 1,
      x - 2,
      yy,
      x,
      yy + 2,
      x + half * 0.64,
      yy,
      x + half + 1,
      yy + 1,
      x + half * 0.45,
      yy - 3,
    ]);
    if (lit && j > 1) {
      stroke(ctx, lit, x - half * 0.65, yy - 2, x - half, yy);
      if (j % 2) rect(ctx, lit, x - half * 0.55, yy - 1, Math.max(1, half * 0.38), 1);
    }
  }
}
function broadleaf(ctx, x, y, h, trunk, leaf, light, rng) {
  const r = h * 0.26;
  rect(ctx, trunk, x - 1, y - h * 0.7, 3, h * 0.7);
  stroke(ctx, trunk, x, y - h * 0.34, x - r * 0.7, y - h * 0.61, 2);
  for (let k = 0; k < 8; k++) {
    const angle = k * 2.4,
      xx = x + Math.cos(angle) * r * 0.65,
      yy = y - h * 0.72 + Math.sin(angle) * r * 0.55;
    disk(ctx, leaf, Math.round(xx), Math.round(yy), Math.round(r * (0.48 + rng() * 0.35)));
    if (k > 3) rect(ctx, light, xx - r * 0.4, yy - r * 0.47, r * 0.65, 2);
  }
}
function shrubs(ctx, x, y, h, dark, light, rng) {
  for (let j = 0; j < 6; j++) {
    const dx = (rng() - 0.5) * h * 1.3,
      dy = h * (0.28 + rng() * 0.72);
    stroke(ctx, dark, x, y, x + dx, y - dy);
    rect(ctx, light, x + dx - 1, y - dy, 2, 1);
  }
}
function cactus(ctx, x, y, h, color, light) {
  rect(ctx, color, x - 1, y - h, 3, h);
  rect(ctx, light, x - 1, y - h + 2, 1, h - 2);
  stroke(ctx, color, x - 1, y - h * 0.4, x - h * 0.29, y - h * 0.48, 2);
  rect(ctx, color, x - h * 0.29, y - h * 0.7, 2, h * 0.24);
  stroke(ctx, color, x + 1, y - h * 0.53, x + h * 0.23, y - h * 0.59, 2);
  rect(ctx, color, x + h * 0.23, y - h * 0.8, 2, h * 0.22);
}
function landY(x, scene) {
  const amp = ['town', 'home', 'road'].includes(scene) ? 1.3 : 3.1;
  return Math.round(175 + Math.sin(x * 0.014) * amp + Math.cos(x * 0.036) * amp * 0.37);
}
function foothills(ctx, w, p, scene, seed) {
  const rng = randomStream(seed),
    arid = scene === 'desert',
    high = scene === 'mountain';
  const coast = scene === 'coast',
    water = scene === 'river' || coast;
  const ridge = (x) =>
    Math.round((water ? 130 : 137) + 7 * Math.sin(x * 0.017 + 1.1) + 5 * Math.cos(x * 0.043));
  const points = [-4, H];
  for (let x = -4; x < w + 8; x += 4) points.push(x, ridge(x));
  points.push(w + 8, H);
  poly(ctx, p[5], points);
  for (let x = -4; x < w; x += 3 + rng() * 5) {
    const y = ridge(x) + 4,
      h = 3 + rng() * (water ? 8 : 12);
    if (arid) shrubs(ctx, x, y, h * 0.42, p[5], p[5], rng);
    else if (high) {
      if (rng() > 0.5) poly(ctx, p[5], [x - 5, y, x, y - h * 0.65, x + 5, y]);
    } else if (['home', 'town', 'coast'].includes(scene))
      disk(ctx, p[5], Math.round(x), y, Math.round(h * 0.52));
    else pine(ctx, x, y, h, p[5], null, rng);
  }
  if (water) {
    const top = coast ? 137 : 145,
      waterTop = coast ? '#a3b4af' : '#9cb0a2',
      waterDeep = coast ? '#5e8b8c' : '#647f78';
    const grad = ctx.createLinearGradient(0, top, 0, 176);
    grad.addColorStop(0, waterTop);
    grad.addColorStop(1, waterDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, top, w, 45);
    for (let i = 0; i < w * 0.55; i++) {
      const x = rng() * w,
        y = top + 1 + rng() * (174 - top);
      const glint = i % 3 === 0 ? mix(p[2], waterTop, 0.3) : mix(waterDeep, waterTop, 0.58);
      rect(ctx, glint, x, y, (coast ? 3 : 2) + rng() * 13, 1);
    }
    if (!coast)
      for (let x = 27; x < w; x += 90 + rng() * 80) {
        const y = 149 + rng() * 10;
        poly(ctx, p[5], [x, y + 1, x + 7, y - 2, x + 19, y - 2, x + 31, y, x + 37, y + 1]);
        rect(ctx, p[8], x + 8, y - 1, 10, 1);
      }
  } else if (scene === 'town') {
    rect(ctx, p[7], 0, 149, w, 27);
    for (let i = 0; i < 65; i++) {
      const x = rng() * w;
      stroke(ctx, p[8], x, 159, x + 17, 157);
    }
  } else if (high) {
    poly(ctx, '#9baaae', [0, 153, w, 142, w, 175, 0, 178]);
    for (let i = 0; i < w * 0.15; i++) {
      const x = rng() * w,
        y = 150 + rng() * 20;
      stroke(ctx, '#788d96', x, y, x + 8 + rng() * 12, y - 2);
    }
  }
}

function bus(ctx, x, y) {
  // The old work crew bus has a cream window band, a rounded cab, and worn green steel.
  const rust = '#986448',
    metal = '#47675d',
    dark = '#303f3a',
    cream = '#d8cba9';
  rect(ctx, '#424b35', x - 47, y - 1, 98, 3);
  for (const wheel of [-30, 28]) {
    disk(ctx, dark, x + wheel, y - 2, 7);
    disk(ctx, '#818574', x + wheel, y - 2, 3);
    rect(ctx, '#525b51', x + wheel - 1, y - 3, 2, 2);
  }
  poly(ctx, metal, [
    x - 46,
    y - 7,
    x - 46,
    y - 31,
    x - 42,
    y - 36,
    x + 27,
    y - 36,
    x + 33,
    y - 32,
    x + 36,
    y - 19,
    x + 45,
    y - 16,
    x + 47,
    y - 9,
    x + 45,
    y - 5,
    x + 38,
    y - 5,
    x + 35,
    y - 10,
    x + 23,
    y - 10,
    x + 19,
    y - 4,
    x - 21,
    y - 4,
    x - 25,
    y - 10,
    x - 36,
    y - 10,
    x - 40,
    y - 5,
  ]);
  poly(ctx, cream, [
    x - 45,
    y - 19,
    x - 45,
    y - 30,
    x - 41,
    y - 34,
    x + 26,
    y - 34,
    x + 31,
    y - 30,
    x + 34,
    y - 18,
  ]);
  rect(ctx, '#e5d8b9', x - 40, y - 35, 65, 2);
  for (let i = 0; i < 7; i++) {
    const wx = x - 41 + i * 9;
    rect(ctx, '#464f4a', wx, y - 29, 7, 10);
    rect(ctx, i % 3 === 1 ? '#7d9590' : '#73817c', wx + 1, y - 28, 5, 5);
    rect(ctx, '#aeb5a1', wx + 1, y - 28, 3, 1);
    rect(ctx, '#b2af94', wx, y - 24, 7, 1);
  }
  poly(ctx, '#8eaaa4', [x + 24, y - 30, x + 29, y - 29, x + 31, y - 21, x + 24, y - 21]);
  rect(ctx, dark, x + 13, y - 17, 1, 12);
  rect(ctx, '#bac1a3', x + 16, y - 14, 3, 1);
  rect(ctx, '#9e9f7e', x - 44, y - 17, 73, 1);
  rect(ctx, '#a6a082', x - 43, y - 7, 19, 1);
  rect(ctx, '#c8b58d', x + 37, y - 17, 5, 2);
  rect(ctx, '#a2a394', x + 43, y - 6, 6, 2);
  for (const [dx, dy, width] of [
    [-42, -10, 6],
    [-35, -18, 3],
    [-27, -7, 5],
    [-9, -12, 4],
    [4, -7, 6],
    [26, -17, 5],
    [41, -13, 4],
  ]) {
    rect(ctx, rust, x + dx, y + dy, width, 2);
  }
  // Stencil numerals on the side.
  const digits = ['010110010010111', '101101111001001', '111001111100111'];
  digits.forEach((digit, n) =>
    Array.from(digit).forEach((v, i) => {
      if (v === '1')
        rect(ctx, '#e6d8ad', x - 17 + n * 4 + (i % 3), y - 15 + Math.floor(i / 3), 1, 1);
    }),
  );
  rect(ctx, '#595e53', x - 38, y - 41, 4, 7);
  rect(ctx, '#9e9e88', x - 39, y - 41, 6, 1);
}
function pickup(ctx, x, y) {
  const dark = '#3e4842',
    body = '#a06c4e',
    light = '#d2a17e';
  for (const a of [-12, 13]) {
    disk(ctx, dark, x + a, y - 2, 4);
    rect(ctx, '#919385', x + a - 1, y - 3, 3, 2);
  }
  poly(ctx, body, [
    x - 22,
    y - 5,
    x - 22,
    y - 11,
    x - 3,
    y - 11,
    x - 1,
    y - 19,
    x + 8,
    y - 19,
    x + 15,
    y - 12,
    x + 22,
    y - 10,
    x + 23,
    y - 5,
  ]);
  poly(ctx, '#749395', [x, y - 12, x + 1, y - 17, x + 7, y - 17, x + 11, y - 12]);
  rect(ctx, light, x - 21, y - 11, 17, 2);
  rect(ctx, light, x + 14, y - 11, 7, 2);
  rect(ctx, dark, x - 25, y - 5, 6, 2);
  rect(ctx, '#e4ce9c', x + 19, y - 9, 3, 2);
}
function post(ctx, x, y, h, p, cable = true) {
  rect(ctx, p[6], x - 1, y - h, 3, h);
  rect(ctx, p[7], x, y - h, 1, h);
  rect(ctx, p[6], x - 7, y - h + 3, 15, 2);
  for (const a of [-5, 5]) rect(ctx, p[3], x + a, y - h + 1, 2, 2);
  if (cable) {
    let px = x + 5,
      py = y - h + 3;
    for (let i = 1; i <= 8; i++) {
      const xx = x + 5 + i * 12,
        yy = y - h + 3 + Math.sin((i * Math.PI) / 8) * 5;
      stroke(ctx, p[5], px, py, xx, yy);
      px = xx;
      py = yy;
    }
  }
}
function silo(ctx, x, y) {
  for (const n of [-24, -11, 2]) {
    rect(ctx, '#a1a494', x + n, y - 29, 12, 28);
    poly(ctx, '#c1bba0', [x + n - 1, y - 29, x + n + 5, y - 35, x + n + 12, y - 29]);
    rect(ctx, '#77877b', x + n + 9, y - 28, 3, 27);
    for (let j = 0; j < 6; j++) rect(ctx, '#929b8c', x + n, y - 26 + j * 4, 9, 1);
  }
  rect(ctx, '#927e64', x + 11, y - 53, 13, 52);
  poly(ctx, '#6b715e', [x + 9, y - 52, x + 16, y - 58, x + 25, y - 53]);
  rect(ctx, '#c4ad86', x + 12, y - 50, 4, 48);
  rect(ctx, '#4e5e55', x + 18, y - 45, 4, 4);
  stroke(ctx, '#737c70', x + 16, y - 44, x - 19, y - 31, 2);
  poly(ctx, '#787b68', [x - 5, y - 13, x + 5, y - 21, x + 31, y - 21, x + 42, y - 13]);
  rect(ctx, '#aa957a', x - 2, y - 13, 40, 12);
  rect(ctx, '#627068', x + 8, y - 10, 7, 9);
}
function house(ctx, x, y, small = false) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (small) ctx.scale(0.72, 0.72);
  rect(ctx, '#997a67', -27, -29, 49, 28);
  for (let j = 0; j < 8; j++) rect(ctx, '#aa8c75', -26, -27 + j * 3, 47, 1);
  rect(ctx, '#816753', 8, -45, 5, 9);
  poly(ctx, '#495a56', [-32, -28, -14, -44, 8, -44, 29, -27]);
  stroke(ctx, '#8b8a79', -32, -28, -14, -44, 2);
  rect(ctx, '#7a8274', -13, -44, 22, 2);
  for (const xx of [-21, 9]) {
    rect(ctx, '#dbbc90', xx, -24, 8, 8);
    rect(ctx, '#51665f', xx + 1, -23, 6, 6);
    rect(ctx, '#c6a77f', xx + 3, -24, 1, 8);
    rect(ctx, '#c6a77f', xx, -20, 8, 1);
  }
  rect(ctx, '#4c5e56', -6, -15, 8, 15);
  rect(ctx, '#d9b37c', 0, -8, 1, 1);
  poly(ctx, '#647266', [-18, -13, -12, -18, 12, -18, 18, -13]);
  rect(ctx, '#c2ae8e', -16, -13, 2, 13);
  rect(ctx, '#c2ae8e', 14, -13, 2, 13);
  rect(ctx, '#6b735f', -19, -1, 38, 2);
  ctx.restore();
}
function boulder(ctx, x, y, size, p) {
  poly(ctx, p[6], [
    x - size,
    y,
    x - size * 0.8,
    y - size * 0.49,
    x - size * 0.27,
    y - size * 0.75,
    x + size * 0.54,
    y - size * 0.62,
    x + size,
    y,
  ]);
  poly(ctx, p[7], [
    x - size * 0.8,
    y - size * 0.49,
    x - size * 0.27,
    y - size * 0.75,
    x + size * 0.54,
    y - size * 0.62,
    x + size * 0.19,
    y - size * 0.38,
    x - size * 0.5,
    y - size * 0.36,
  ]);
  rect(ctx, p[8], x - size * 0.55, y - size * 0.55, size * 0.65, 1);
}
function treeLine(ctx, w, p, scene, seed) {
  const rng = randomStream(seed);
  for (let x = -5; x < w + 15; x += 6 + rng() * 12) {
    const y = 154 + 5 * Math.sin(x * 0.013) + rng() * 4;
    if (['road', 'bus', 'river'].includes(scene)) {
      const bankY = scene === 'river' ? 149 : y;
      if (scene === 'river' && Math.sin(x * 0.025) > 0.03) continue;
      if (scene === 'river')
        poly(ctx, p[5], [x - 8, bankY + 1, x - 3, bankY - 1, x + 5, bankY - 1, x + 8, bankY + 1]);
      pine(ctx, x, bankY, 11 + rng() * 26, p[5], p[4], rng);
      if (scene !== 'river' && rng() > 0.48)
        pine(ctx, x + 6, y + 4, 18 + rng() * 24, p[6], p[5], rng);
    } else if (scene === 'desert' && rng() > 0.55) cactus(ctx, x, y + 4, 6 + rng() * 9, p[5], p[7]);
    else if (scene === 'home' && rng() > 0.43)
      broadleaf(ctx, x, y + 2, 14 + rng() * 21, p[6], p[5], p[4], rng);
    else if (scene === 'town' && rng() > 0.79)
      broadleaf(ctx, x, y, 9 + rng() * 13, p[5], p[5], p[4], rng);
  }
}
function landmarks(ctx, w, p, scene, seed) {
  const rng = randomStream(seed);
  const at = Math.round(w * 0.37),
    next = Math.round(w * 0.8),
    y = 164;
  if (scene === 'bus') {
    bus(ctx, at, y + 4);
    stroke(ctx, p[6], next - 36, y + 3, next + 8, y - 1, 3);
    stroke(ctx, p[7], next - 28, y + 2, next - 14, y);
    for (let i = 0; i < 5; i++)
      pine(ctx, next + 18 + i * 6, y - 3, 17 + rng() * 25, p[6], p[5], rng);
  } else if (scene === 'road') {
    for (let x = 40; x < w - 50; x += 96) post(ctx, x, 154, 25, p, x + 146 < w);
    pickup(ctx, at + 9, y + 4);
    for (const xx of [at - 62, next - 18]) {
      rect(ctx, '#848a77', xx, 149, 2, 17);
      rect(ctx, '#4d7567', xx - 10, 144, 23, 9);
      rect(ctx, '#c2c5a4', xx - 7, 147, 13, 1);
      rect(ctx, '#c2c5a4', xx - 7, 150, 8, 1);
    }
  } else if (scene === 'town') {
    silo(ctx, at, 158);
    house(ctx, next, 159, true);
    for (let x = 42; x < w; x += 96) post(ctx, x, 163, 24, p, x + 96 < w);
  } else if (scene === 'home') {
    for (let x = 70; x < w; x += 115 + rng() * 42) house(ctx, x, 157 + rng() * 6, x % 3 < 2);
    house(ctx, at, y);
    broadleaf(ctx, at - 43, y, 44, p[6], p[5], p[4], rng);
    for (let x = 4; x < w; x += 10) {
      if (Math.sin(x * 0.027) < -0.4) continue;
      rect(ctx, '#a6a18b', x, 160, 2, 7);
      rect(ctx, '#a6a18b', x, 161, 10, 1);
    }
  } else if (scene === 'desert') {
    for (const xx of [at - 40, at + 48, next - 30, next + 5])
      cactus(ctx, xx, y + 2, 13 + rng() * 17, p[6], p[7]);
    boulder(ctx, at + 18, y + 4, 10, p);
    boulder(ctx, next + 42, y + 3, 7, p);
  } else if (scene === 'mountain') {
    [at, next].forEach((xx, j) => {
      boulder(ctx, xx, y + 6, j ? 13 : 18, p);
      for (let i = 0; i < 3; i++) boulder(ctx, xx + 20, y + 6 - i * 3, 6 - i * 1.25, p);
    });
  } else if (scene === 'river' || scene === 'coast') {
    for (const xx of [at - 31, next + 11]) {
      stroke(ctx, '#687367', xx, y + 5, xx + 40, y - 2, 4);
      stroke(ctx, '#c2b599', xx + 2, y + 4, xx + 39, y - 3);
      stroke(ctx, '#87917d', xx + 25, y, xx + 33, y - 9, 2);
      boulder(ctx, xx - 8, y + 6, 6, p);
    }
  }
}
function ground(ctx, w, p, scene, seed) {
  const rng = randomStream(seed),
    snowy = scene === 'mountain';
  const back = (x) => landY(x, scene) - 7 - 2 * Math.sin(x * 0.045);
  const pts = [-4, H];
  for (let x = -4; x < w + 7; x += 3) pts.push(x, back(x));
  pts.push(w + 7, H);
  poly(ctx, p[7], pts);
  for (let i = 0; i < w * 0.55; i++) {
    const x = rng() * w,
      y = back(x) + rng() * 7;
    if (snowy && i % 3 === 0) rect(ctx, '#c3c7b9', x, y, 3 + rng() * 6, 2);
    else {
      const height = 1 + rng() * 3;
      stroke(ctx, i % 2 ? p[9] : p[8], x, y, x + 1 + rng(), y - height);
      if (i % 6 === 0) stroke(ctx, p[9], x, y, x - 2, y - height * 0.7);
    }
  }
  const trail = [-4, H];
  for (let x = -4; x < w + 7; x += 3) trail.push(x, landY(x, scene) - 1);
  trail.push(w + 7, H);
  poly(ctx, p[8], trail);
  for (let i = 0; i < w * 1.2; i++) {
    const x = rng() * w,
      y = landY(x, scene) + rng() * 18;
    rect(
      ctx,
      i % 4 ? p[7] : mix(p[8], p[2], 0.35),
      x,
      y,
      1 + rng() * (scene === 'road' ? 9 : 4),
      1,
    );
  }
  const fore = [-4, H];
  for (let x = -4; x < w + 7; x += 4) fore.push(x, landY(x, scene) + 12 + Math.sin(x * 0.026) * 3);
  fore.push(w + 7, H);
  poly(ctx, p[9], fore);
  for (let i = 0; i < w * 0.55; i++) {
    const x = rng() * w,
      y = landY(x, scene) + 15 + rng() * 25;
    if (snowy) {
      if (i % 6 === 0) boulder(ctx, x, y, 2 + rng() * 4, p);
    } else if (i % 4 === 0) shrubs(ctx, x, y, 2 + rng() * 5, p[6], p[7], rng);
    else rect(ctx, p[7], x, y, 1 + rng() * 3, 1);
  }
}
function foreground(ctx, w, p, scene, seed) {
  const rng = randomStream(seed),
    alpine = scene === 'mountain',
    arid = scene === 'desert';
  for (let x = -7; x < w + 20; x += 3 + rng() * 9) {
    const h = 2 + rng() * 11 + Math.max(0, Math.sin(x * 0.034)) * 5;
    if (alpine) boulder(ctx, x, H + 2, h, p);
    else if (arid) shrubs(ctx, x, H + 2, h, p[6], p[7], rng);
    else shrubs(ctx, x, H + 3, h, p[6], p[9], rng);
  }
  if (['bus', 'road', 'river'].includes(scene)) {
    for (let x = 5; x < w; x += 242 + rng() * 164) {
      // Foreground spruces frame the trail without covering its walking surface.
      const s = 14 + rng() * 16;
      pine(ctx, x, H + 4, s, p[6], p[9], rng);
      if (rng() > 0.45) pine(ctx, x + 9, H + 5, s * 0.68, p[6], null, rng);
    }
  }
}

function metrics(canvas) {
  const box = canvas.getBoundingClientRect();
  const w = box.width || canvas.clientWidth || 480;
  const h = box.height || canvas.clientHeight || 216;
  return clamp(Math.round((H * w) / h), 96, 1250);
}
function makeStage(canvas, scene) {
  scene = Object.hasOwn(THEMES, scene) ? scene : 'road';
  const w = metrics(canvas),
    length = Math.max(455, Math.round(w * 1.93));
  const travel = length - w,
    p = THEMES[scene],
    seed = 734 + SCENES.indexOf(scene) * 357;
  canvas.width = w;
  canvas.height = H;
  const layer = (speed, paint) => ({
    speed,
    image: surface(canvas, w + Math.ceil(travel * speed) + 2, H, paint),
  });
  const flat = ['town', 'coast', 'home'].includes(scene),
    high = scene === 'mountain';
  const layers = [
    layer(0.04, (ctx, sw) => sky(ctx, sw, p, scene, seed)),
    layer(0.1, (ctx, sw) =>
      range(ctx, sw, flat ? 124 : 115, flat ? 26 : high ? 90 : 58, p, scene, seed + 3, false),
    ),
    layer(0.23, (ctx, sw) =>
      range(ctx, sw, flat ? 137 : 136, flat ? 24 : high ? 91 : 64, p, scene, seed + 15, true),
    ),
    layer(0.42, (ctx, sw) => foothills(ctx, sw, p, scene, seed + 24)),
    layer(0.62, (ctx, sw) => treeLine(ctx, sw, p, scene, seed + 25)),
    layer(0.81, (ctx, sw) => landmarks(ctx, sw, p, scene, seed + 29)),
    layer(1, (ctx, sw) => ground(ctx, sw, p, scene, seed + 49)),
  ];
  const front = layer(1.18, (ctx, sw) => foreground(ctx, sw, p, scene, seed + 60));
  return { w, length, travel, p, scene, layers, front };
}
function paintLayer(ctx, layer, camera) {
  ctx.drawImage(layer.image, -Math.round(camera * layer.speed), 0);
}
function birds(ctx, w, camera, t, scene) {
  const color = scene === 'mountain' ? '#636c7e' : '#667979';
  const period = w + 135;
  const flight = ((((w * 0.55 + t * 3.6 - camera * 0.18) % period) + period) % period) - 30;
  for (let i = 0; i < 3; i++) {
    const x = flight + i * 10,
      y = 45 + Math.sin(t * 0.45 + i * 0.55) * 2 + Math.abs(i - 1) * 4;
    const wing = Math.sin(t * 4 + i) > 0.0 ? 2 : 0;
    stroke(ctx, color, x - 3, y - wing, x, y);
    stroke(ctx, color, x, y, x + 2, y - wing);
  }
}
function itemType(clue, index) {
  const kind = ((clue?.icon || '') + ' ' + (clue?.name || '')).toLowerCase();
  if (/camera|photo|film|portrait/.test(kind)) return 'camera';
  if (/boot|shoe|trail|track|foot/.test(kind)) return 'boot';
  if (/plant|seed|leaf|pod|potato|root/.test(kind)) return 'leaf';
  if (/letter|postcard|envelope|mail/.test(kind)) return 'letter';
  if (/map|route|chart|atlas/.test(kind)) return 'map';
  if (/pack|sack|bag|belt/.test(kind)) return 'pack';
  if (/book|journal|note|diary|page|record/.test(kind)) return 'book';
  return ['book', 'pack', 'map'][index % 3];
}
function item(ctx, x, y, type) {
  const ink = '#424a3e',
    paper = '#f4deb0',
    gold = '#c39a5f';
  rect(ctx, '#84775b', x - 6, y, 13, 1);
  if (type === 'camera') {
    rect(ctx, ink, x - 5, y - 6, 10, 6);
    rect(ctx, '#8c9589', x - 4, y - 5, 8, 2);
    rect(ctx, ink, x, y - 7, 3, 1);
    disk(ctx, '#b7ad8c', x + 1, y - 3, 2);
    rect(ctx, ink, x, y - 4, 2, 2);
  } else if (type === 'boot') {
    poly(ctx, '#684e3a', [
      x - 4,
      y - 9,
      x,
      y - 9,
      x + 1,
      y - 4,
      x + 5,
      y - 3,
      x + 6,
      y - 1,
      x - 5,
      y - 1,
    ]);
    rect(ctx, ink, x - 6, y - 1, 13, 2);
    rect(ctx, paper, x - 3, y - 6, 3, 1);
  } else if (type === 'leaf') {
    stroke(ctx, ink, x, y, x + 3, y - 12);
    poly(ctx, '#4e7050', [x + 1, y - 5, x - 5, y - 9, x - 5, y - 12, x - 1, y - 11, x + 2, y - 7]);
    poly(ctx, '#859457', [x + 2, y - 8, x + 5, y - 14, x + 8, y - 15, x + 7, y - 11]);
  } else if (type === 'letter' || type === 'map') {
    poly(ctx, ink, [x - 6, y - 4, x + 4, y - 6, x + 7, y - 1, x - 4, y + 1]);
    poly(ctx, paper, [x - 5, y - 4, x + 4, y - 5, x + 6, y - 1, x - 4, y]);
    if (type === 'letter') {
      stroke(ctx, gold, x - 4, y - 4, x, y - 2);
      stroke(ctx, gold, x, y - 2, x + 4, y - 5);
    } else {
      stroke(ctx, '#638b86', x - 3, y - 2, x + 1, y - 3);
      rect(ctx, '#b97853', x + 2, y - 4, 2, 1);
    }
  } else if (type === 'pack') {
    rect(ctx, ink, x - 3, y - 10, 6, 3);
    rect(ctx, '#8c704c', x - 5, y - 8, 10, 8);
    rect(ctx, '#c09c65', x - 4, y - 8, 8, 3);
    rect(ctx, ink, x - 2, y - 3, 5, 2);
    rect(ctx, paper, x - 3, y - 6, 1, 2);
  } else {
    poly(ctx, ink, [
      x - 6,
      y - 3,
      x - 1,
      y - 5,
      x + 6,
      y - 4,
      x + 6,
      y,
      x + 1,
      y - 1,
      x - 4,
      y + 1,
    ]);
    poly(ctx, paper, [
      x - 5,
      y - 4,
      x - 1,
      y - 6,
      x + 1,
      y - 5,
      x + 5,
      y - 6,
      x + 6,
      y - 2,
      x + 1,
      y - 1,
      x - 1,
      y - 2,
      x - 4,
      y,
    ]);
    stroke(ctx, gold, x, y - 5, x + 1, y - 2);
  }
}
function marker(ctx, x, y, index, checked, near, t) {
  const yy = Math.round(y - 24 + (near ? Math.sin(t * 2.8) : 0));
  const radius = near ? 7 : 6;
  rect(ctx, '#514e3e', x, yy + radius + 2, 1, 3);
  poly(ctx, '#293d37', [
    x,
    yy - radius - 1,
    x + radius + 1,
    yy,
    x,
    yy + radius + 1,
    x - radius - 1,
    yy,
  ]);
  poly(ctx, checked ? '#adc0a0' : '#edce83', [
    x,
    yy - radius,
    x + radius,
    yy,
    x,
    yy + radius,
    x - radius,
    yy,
  ]);
  if (checked) {
    stroke(ctx, '#345344', x - 2, yy, x - 1, yy + 1);
    stroke(ctx, '#345344', x - 1, yy + 1, x + 2, yy - 2);
  } else {
    rect(ctx, '#705839', x - 1, yy - 2, 2, 3);
    rect(ctx, '#705839', x - 1, yy + 2, 2, 1);
  }
  if (near) {
    rect(ctx, '#f3e9c6', x - radius - 4, yy, 2, 1);
    rect(ctx, '#f3e9c6', x + radius + 3, yy, 2, 1);
  }
}
function explorer(ctx, x, y, dir, steps, walking) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir, 1);
  const phase = Math.sin(steps),
    stride = walking ? Math.round(phase * 4) : 0;
  const bob = walking && Math.abs(phase) > 0.8 ? -1 : 0;
  rect(ctx, '#837854', -7, 0, 15, 1);
  // Trousers and lugged boots remain planted as the shoulders rise.
  stroke(ctx, '#344647', -2, -9 + bob, -2 - stride, -2, 3);
  rect(ctx, '#34362e', -2 - stride, -2, 5, 2);
  stroke(ctx, '#576260', 1, -10 + bob, 1 + stride, -2, 3);
  rect(ctx, '#4b4034', 1 + stride, -2, 5, 2);
  ctx.translate(0, bob);
  poly(ctx, '#9d583d', [-3, -20, 2, -21, 5, -17, 4, -9, -3, -8, -5, -13]);
  rect(ctx, '#c68051', 0, -18, 3, 8);
  rect(ctx, '#d39e69', 2, -19, 2, 3);
  rect(ctx, '#775138', -5, -19, 3, 11);
  rect(ctx, '#957b4a', -8, -18, 4, 9);
  rect(ctx, '#c2a273', -8, -17, 3, 2);
  rect(ctx, '#4a5143', -8, -11, 4, 2);
  const arm = walking ? Math.round(-phase * 2) : 1;
  stroke(ctx, '#a96142', 2, -17, 3 + arm, -12, 2);
  rect(ctx, '#dfae7d', 3 + arm, -12, 2, 3);
  rect(ctx, '#463e33', -2, -25, 6, 6);
  rect(ctx, '#e0b081', 1, -25, 4, 5);
  rect(ctx, '#d0986c', 4, -23, 2, 2);
  rect(ctx, '#5a4939', 4, -24, 1, 1);
  rect(ctx, '#5c684f', -3, -27, 7, 3);
  rect(ctx, '#a2a077', -2, -28, 5, 1);
  rect(ctx, '#4e5945', -3, -25, 9, 1);
  rect(ctx, '#d2a16e', 0, -20, 3, 1);
  ctx.restore();
}
function drawStage(ctx, stage, camera, t, actor) {
  ctx.imageSmoothingEnabled = false;
  stage.layers.forEach((layer, i) => {
    paintLayer(ctx, layer, camera);
    if (i === 0) birds(ctx, stage.w, camera, t, stage.scene);
  });
  if (actor) {
    actor.stops.forEach((stop, i) => {
      const x = Math.round(stop - camera);
      if (x < -15 || x > stage.w + 15) return;
      const y = landY(stop, stage.scene);
      item(ctx, x, y, itemType(actor.clues[i], i));
      marker(ctx, x, y, i, actor.found.has(i), actor.near === i, t);
    });
    explorer(
      ctx,
      actor.x - camera,
      landY(actor.x, stage.scene),
      actor.dir,
      actor.steps,
      actor.walking,
    );
  }
  paintLayer(ctx, stage.front, camera);
}

/** Draw a single landscape plate. The caller sets the canvas's CSS dimensions. */
export function renderLandscape(canvas, scene = 'road') {
  const stage = makeStage(canvas, scene);
  drawStage(canvas.getContext('2d'), stage, 0, 0, null);
}

/** Mount one trail. Touch controls can call move(-1|0|1), interact(), or seek(index). */
export function mountWorld({
  canvas,
  scene = 'road',
  clues = [],
  found = [],
  deferCollection = false,
  onDiscover = () => {},
  onProximity = () => {},
  reducedMotion = false,
}) {
  const view = canvas.ownerDocument.defaultView,
    doc = canvas.ownerDocument;
  const ctx = canvas.getContext('2d');
  let stage = makeStage(canvas, scene),
    controls = 0,
    target = null,
    camera = 0,
    frame = 0;
  let paused = false,
    disposed = false,
    last = 0,
    elapsed = 0;
  const keys = new Set(),
    foundSet = new Set(found);
  const stops = () =>
    clues.map((_, i) =>
      Math.round(
        stage.length *
          (clues.length === 1 ? 0.51 : lerp(0.18, 0.87, i / Math.max(1, clues.length - 1))),
      ),
    );
  const actor = {
    x: Math.min(stage.w * 0.22, stage.length * 0.074),
    dir: 1,
    steps: 0,
    walking: false,
    near: null,
    clues,
    found: foundSet,
    stops: stops(),
  };
  const proximity = () => {
    const index = actor.stops.findIndex((x) => Math.abs(actor.x - x) <= 20);
    const next = index < 0 ? null : index;
    if (next !== actor.near) {
      actor.near = next;
      onProximity(next);
    }
  };
  const expectedCamera = () => clamp(actor.x - stage.w * 0.4, 0, stage.travel);
  const paint = () => drawStage(ctx, stage, camera, reducedMotion ? 0 : elapsed, actor);
  function schedule() {
    if (!disposed && !paused && !doc.hidden && !frame) frame = view.requestAnimationFrame(tick);
  }
  function stopFrame() {
    if (frame) view.cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }
  function clearInput() {
    keys.clear();
    controls = 0;
    target = null;
    actor.walking = false;
  }
  function discover(i) {
    if (i === null || !Number.isInteger(i) || i < 0 || i >= clues.length) return;
    clearInput();
    if (!deferCollection) foundSet.add(i);
    paint();
    onDiscover(i);
  }
  function interact() {
    if (!paused && !disposed) discover(actor.near);
  }
  function tick(now) {
    frame = 0;
    if (disposed || paused || doc.hidden) {
      last = 0;
      return;
    }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    elapsed += dt;
    const keyMove =
      Number(keys.has('arrowright') || keys.has('d')) -
      Number(keys.has('arrowleft') || keys.has('a'));
    const manual = keyMove || controls;
    if (manual) target = null;
    const goal = target?.x,
      remaining = goal === undefined ? 0 : goal - actor.x;
    const direction = manual || Math.sign(remaining);
    const speed = clamp(stage.w * 0.26, 61, 145),
      step = dt * speed;
    const oldX = actor.x;
    actor.x = clamp(
      actor.x + direction * (target ? Math.min(step, Math.abs(remaining)) : step),
      7,
      stage.length - 7,
    );
    actor.walking = Math.abs(actor.x - oldX) > 0.01;
    if (direction) actor.dir = Math.sign(direction);
    if (actor.walking) actor.steps += Math.abs(actor.x - oldX) * 0.23;
    const goalCamera = expectedCamera();
    camera = reducedMotion ? goalCamera : lerp(camera, goalCamera, 1 - Math.exp(-dt * 11));
    if (Math.abs(camera - goalCamera) < 0.18) camera = goalCamera;
    proximity();
    if (target && Math.abs(actor.x - target.x) < 0.1) {
      const i = target.index;
      target = null;
      actor.walking = false;
      if (i !== null) discover(i);
      if (disposed || paused) return;
    }
    paint();
    if (!reducedMotion || direction || target || Math.abs(camera - goalCamera) > 0.2) schedule();
    else last = 0;
  }
  function move(direction) {
    if (disposed || paused) return;
    controls = Math.sign(Number(direction) || 0);
    target = null;
    schedule();
  }
  function seek(index) {
    if (disposed || paused || !Number.isInteger(index) || index < 0 || index >= actor.stops.length)
      return;
    clearInput();
    actor.x = actor.stops[index];
    camera = expectedCamera();
    proximity();
    paint();
  }
  function keyDown(event) {
    if (
      disposed ||
      paused ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey
    )
      return;
    const el = event.target;
    if (
      el?.isContentEditable ||
      /^(INPUT|SELECT|TEXTAREA)$/.test(el?.tagName) ||
      el?.closest?.('[role="dialog"],dialog')
    )
      return;
    const key = event.key.toLowerCase();
    if (['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      keys.add(key);
      target = null;
      schedule();
    } else if (key === 'e' || key === ' ') {
      if (key === ' ' && el?.closest?.('button,a,[role="button"]')) return;
      if (!event.repeat) {
        event.preventDefault();
        interact();
      }
    }
  }
  const keyUp = (event) => {
    keys.delete(event.key.toLowerCase());
  };
  const visibility = () => {
    clearInput();
    stopFrame();
    if (!doc.hidden) schedule();
  };
  function click(event) {
    if (paused || disposed || event.button !== 0) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = ((event.clientX - bounds.left) / bounds.width) * stage.w + camera;
    const y = ((event.clientY - bounds.top) / bounds.height) * H;
    const i = actor.stops.findIndex(
      (stop) => Math.abs(stop - x) < 16 && Math.abs(landY(stop, stage.scene) - 13 - y) < 25,
    );
    clearInput();
    target =
      i >= 0 ? { x: actor.stops[i], index: i } : { x: clamp(x, 7, stage.length - 7), index: null };
    schedule();
  }
  function resize() {
    if (disposed || metrics(canvas) === stage.w) return;
    const fraction = actor.x / stage.length,
      oldTarget = target;
    const goalFraction = oldTarget ? oldTarget.x / stage.length : 0;
    stage = makeStage(canvas, scene);
    actor.stops = stops();
    actor.x = stage.length * fraction;
    if (oldTarget)
      target = {
        x: oldTarget.index === null ? goalFraction * stage.length : actor.stops[oldTarget.index],
        index: oldTarget.index,
      };
    camera = expectedCamera();
    proximity();
    paint();
    schedule();
  }
  function setPaused(value) {
    paused = Boolean(value);
    clearInput();
    stopFrame();
    if (!paused) {
      proximity();
      paint();
      schedule();
    }
  }
  const resizeObserver =
    typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(resize) : null;
  resizeObserver?.observe(canvas);
  if (!resizeObserver) view.addEventListener('resize', resize);
  view.addEventListener('keydown', keyDown);
  view.addEventListener('keyup', keyUp);
  view.addEventListener('blur', clearInput);
  doc.addEventListener('visibilitychange', visibility);
  canvas.addEventListener('click', click);
  proximity();
  paint();
  schedule();
  return {
    move,
    interact,
    seek,
    markFound(i) {
      if (!disposed && Number.isInteger(i) && i >= 0 && i < clues.length) {
        foundSet.add(i);
        paint();
      }
    },
    setPaused,
    destroy() {
      if (disposed) return;
      disposed = true;
      clearInput();
      stopFrame();
      resizeObserver?.disconnect();
      view.removeEventListener('keydown', keyDown);
      view.removeEventListener('keyup', keyUp);
      view.removeEventListener('blur', clearInput);
      view.removeEventListener('resize', resize);
      doc.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('click', click);
    },
  };
}
