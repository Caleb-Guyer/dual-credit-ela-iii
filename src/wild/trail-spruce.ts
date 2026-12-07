import * as T from 'three';

// The atlas contains a needle spray and a narrow strip of bark for the trunk.
export function spruceNeedles(random: () => number) {
  const width = 96,
    height = 160,
    pixels = new Uint8Array(width * height * 4);
  function stroke(x0: number, y0: number, x1: number, y1: number, radius: number, tint: number[]) {
    const dx = x1 - x0,
      dy = y1 - y0,
      span = dx * dx + dy * dy;
    for (
      let y = Math.max(0, Math.floor(Math.min(y0, y1) - radius));
      y <= Math.min(height - 1, Math.ceil(Math.max(y0, y1) + radius));
      y++
    ) {
      for (
        let x = Math.max(0, Math.floor(Math.min(x0, x1) - radius));
        x <= Math.min(width - 1, Math.ceil(Math.max(x0, x1) + radius));
        x++
      ) {
        const t = T.MathUtils.clamp(((x - x0) * dx + (y - y0) * dy) / (span || 1), 0, 1);
        const coverage = T.MathUtils.clamp(
          radius * (1 - 0.47 * t) + 0.65 - Math.hypot(x - x0 - t * dx, y - y0 - t * dy),
          0,
          1,
        );
        if (coverage < 0.12) continue;
        const i = (y * width + x) * 4;
        if (pixels[i + 3] > coverage * 255 + 72) continue;
        pixels[i] = tint[0];
        pixels[i + 1] = tint[1];
        pixels[i + 2] = tint[2];
        pixels[i + 3] = Math.max(pixels[i + 3], Math.round(coverage * 255));
      }
    }
  }
  stroke(49, 1, 51, 155, 2.2, [90, 82, 61]);
  const shades = [
    [73, 103, 88],
    [88, 119, 102],
    [104, 134, 113],
    [116, 140, 118],
    [82, 112, 100],
  ];
  for (const side of [-1, 1])
    for (let k = 0; k < 26; k++) {
      const u = (k + random() * 0.58) / 26;
      const y = 2 + u * 139,
        x = 49 + u * 2;
      const length = (9 + 31 * Math.sin(Math.PI * (0.11 + 0.83 * u))) * (0.66 + random() * 0.35);
      const dx = side * length,
        dy = (7 + random() * 16) * (1 - 0.35 * u);
      stroke(x, y, x + dx, y + dy, 1.7, shades[k % 2]);
      for (let j = 1; j <= 10; j++) {
        const f = j / 11,
          xx = x + dx * f,
          yy = y + dy * f;
        const s = 2.7 + 3.8 * (1 - f) + random() * 3.2;
        const tint = shades[Math.floor(random() * shades.length)];
        stroke(xx, yy, xx + side * s, yy - s * (0.45 + random() * 0.4), 1.25, tint);
        stroke(
          xx,
          yy,
          xx + side * s * 0.75,
          yy + s * (0.9 + random() * 0.58),
          1.35,
          shades[(j + k) % shades.length],
        );
      }
    }
  for (let y = 0; y < height; y++)
    for (let x = 0; x < 5; x++) {
      const i = (y * width + x) * 4,
        grain = (x % 3) * 7 + random() * 11;
      pixels.set([89 + grain, 81 + grain, 65 + grain, 255], i);
    }
  const texture = new T.DataTexture(pixels, width, height);
  texture.colorSpace = T.SRGBColorSpace;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function spruceGeometry(variant: number, random: () => number, distant: boolean) {
  const position: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    colors: number[] = [];
  const lean = (random() - 0.5) * 0.075;
  const axis = (y: number) => lean * y * y + 0.007 * Math.sin(y * 6 + variant) * y;
  function vertex(x: number, y: number, z: number, u: number, v: number, light: number) {
    position.push(x, y, z);
    uv.push(u, v);
    colors.push(light * 0.98, light, light);
  }
  // Slight crook in a trunk that tapers all the way down to the growing tip.
  for (let ring = 0; ring <= 4; ring++) {
    const y = ring / 4,
      radius = 0.0006 + 0.013 * (1 - y) ** 1.1;
    for (let j = 0; j <= 5; j++) {
      const a = (j / 5) * Math.PI * 2;
      vertex(
        axis(y) + radius * Math.cos(a),
        y,
        radius * Math.sin(a),
        0.009 + (j / 5) * 0.025,
        0.01 + y * 0.97,
        0.87,
      );
      if (ring < 4 && j < 5) {
        const k = ring * 6 + j;
        indices.push(k, k + 6, k + 1, k + 6, k + 7, k + 1);
      }
    }
  }
  const tiers = distant ? 10 : 14,
    base = [0.16, 0.21, 0.26][variant % 3];
  for (let j = 0; j < tiers; j++) {
    const t = j / (tiers - 1),
      level = base + (0.979 - base) * t;
    const count = distant ? 4 : 5 + (j % 3 === 0 ? 1 : 0);
    const turn = random() * Math.PI * 2;
    for (let branch = 0; branch < count; branch++) {
      const height = level + (random() - 0.5) * 0.037 * (1 - t);
      const yaw = turn + ((branch + (random() - 0.5) * 0.38) / count) * Math.PI * 2;
      const ca = Math.cos(yaw),
        sa = Math.sin(yaw);
      const radius =
        (0.016 + 0.239 * Math.pow(1 - t, 0.78)) * (0.69 + random() * 0.43) * (j === 0 ? 0.85 : 1);
      const sweep = (random() - 0.5) * radius * 0.48;
      const drop = radius * (0.23 + random() * 0.39) - 0.019 * t;
      const halfWidth = radius * (0.28 + random() * 0.18);
      const start = position.length / 3;
      for (let row = 0; row < 3; row++) {
        const f = row / 2,
          radial = f * radius + 0.003;
        const centerX = axis(height) + radial * ca - sweep * f * f * sa;
        const centerZ = radial * sa + sweep * f * f * ca;
        // A bowed limb is high along the spine, with drooping sides and turned-up tips.
        const spine = height - drop * (f + Math.sin(f * Math.PI) * 0.23);
        for (let col = -1; col <= 1; col++) {
          const width = col * halfWidth * (0.72 + 0.28 * Math.sin(f * Math.PI));
          vertex(
            centerX - sa * width,
            spine - Math.abs(width) * (0.75 + 0.42 * f),
            centerZ + ca * width,
            0.075 + ((col + 1) / 2) * 0.91,
            0.01 + f * 0.98,
            0.73 + f * 0.23 + Math.abs(col) * 0.04,
          );
        }
      }
      for (let row = 0; row < 2; row++)
        for (let col = 0; col < 2; col++) {
          const k = start + row * 3 + col;
          indices.push(k, k + 1, k + 3, k + 3, k + 1, k + 4);
        }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
