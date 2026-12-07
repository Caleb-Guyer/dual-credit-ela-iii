import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type Point = [number, number, number];
export type Surface =
  | 'paint'
  | 'iron'
  | 'cloth'
  | 'leather'
  | 'timber'
  | 'paper'
  | 'glass'
  | 'rubber'
  | 'stone'
  | 'skin';
const roughness: Record<Surface, number> = {
  paint: 0.72,
  iron: 0.53,
  cloth: 1,
  leather: 0.83,
  timber: 0.98,
  paper: 0.99,
  glass: 0.19,
  rubber: 0.94,
  stone: 1,
  skin: 0.92,
};

// A model owns its texture and mesh batches. No asset fetch or canvas context is needed.
function finishMaterial(type: Surface) {
  const size = 32,
    pixels = new Uint8Array(size * size * 4);
  let random = 7157;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
      const n = random / 4294967296,
        i = (y * size + x) * 4;
      const vein = Math.sin(x * 0.65 + Math.sin(y * 0.22) * 0.9);
      let brightness = 245 + n * 10;
      if (type === 'timber') brightness = 215 + 22 * vein + n * 16;
      if (type === 'cloth') brightness = 218 + (((x % 2) + (y % 2)) % 2) * 19 + n * 15;
      if (type === 'rubber' || type === 'leather' || type === 'stone') brightness = 213 + n * 39;
      if (type === 'iron' || type === 'paint') brightness = n > 0.972 ? 162 + n * 20 : 232 + n * 22;
      pixels[i] = pixels[i + 1] = pixels[i + 2] = Math.round(brightness);
      pixels[i + 3] = 255;
    }
  const map = new T.DataTexture(pixels, size, size, T.RGBAFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(2, 2);
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.generateMipmaps = true;
  map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;
  return new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    roughness: roughness[type],
    metalness: type === 'iron' ? 0.38 : type === 'glass' ? 0.25 : 0.03,
  });
}

const alphabet: Record<string, string> = {
  A: '010101111101101',
  B: '110101110101110',
  C: '011100100100011',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '011100101101011',
  H: '101101111101101',
  I: '111010010010111',
  J: '001001001101010',
  K: '101101110101101',
  L: '100100100100111',
  M: '101111111101101',
  N: '101111111111101',
  O: '010101101101010',
  P: '110101110100100',
  Q: '010101101111011',
  R: '110101110101101',
  S: '011100010001110',
  T: '111010010010010',
  U: '101101101101011',
  V: '101101101101010',
  W: '101101111111101',
  X: '101101010101101',
  Y: '101101010010010',
  Z: '111001010100111',
  '0': '010101101101010',
  '1': '010110010010111',
  '2': '110001010100111',
  '3': '110001010001110',
  '4': '101101111001001',
  '5': '111100110001110',
  '6': '011100110101010',
  '7': '111001010010010',
  '8': '010101010101010',
  '9': '010101011001110',
  '-': '000000111000000',
  '.': '000000000000010',
};

export class Workshop {
  private readonly joints: T.Group[] = [];
  constructor(private readonly articulated = false) {}
  private batches = new Map<Surface, T.BufferGeometry[]>();
  private frame = new T.Matrix4();
  private color = new T.Color();
  private add(geom: T.BufferGeometry, p: Point, r: Point, s: Point, color: string, type: Surface) {
    let g = geom;
    if (geom.index) {
      g = geom.toNonIndexed();
      geom.dispose();
    }
    if (!g.attributes.uv)
      g.setAttribute(
        'uv',
        new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2),
      );
    const tr = new T.Matrix4().compose(
      new T.Vector3(...p),
      new T.Quaternion().setFromEuler(new T.Euler(...r)),
      new T.Vector3(...s),
    );
    g.applyMatrix4(tr.premultiply(this.frame));
    this.color.set(color);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) {
      rgb[i] = this.color.r;
      rgb[i + 1] = this.color.g;
      rgb[i + 2] = this.color.b;
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    const list = this.batches.get(type);
    if (list) list.push(g);
    else this.batches.set(type, [g]);
  }
  at(p: Point, r: Point, work: () => void, scale = 1) {
    const old = this.frame;
    this.frame = old
      .clone()
      .multiply(
        new T.Matrix4().compose(
          new T.Vector3(...p),
          new T.Quaternion().setFromEuler(new T.Euler(...r)),
          new T.Vector3(scale, scale, scale),
        ),
      );
    try {
      work();
    } finally {
      this.frame = old;
    }
  }
  box(c: string, p: Point, size: Point, type: Surface = 'paint', r: Point = [0, 0, 0]) {
    this.add(new T.BoxGeometry(1, 1, 1), p, r, size, c, type);
  }
  round(c: string, p: Point, size: Point, type: Surface = 'paint', r: Point = [0, 0, 0]) {
    this.add(new T.SphereGeometry(0.5, 16, 10), p, r, size, c, type);
  }
  cyl(
    c: string,
    p: Point,
    top: number,
    lower: number,
    h: number,
    type: Surface = 'iron',
    r: Point = [0, 0, 0],
    n = 16,
  ) {
    this.add(new T.CylinderGeometry(top, lower, h, n), p, r, [1, 1, 1], c, type);
  }
  rod(c: string, a: Point, b: Point, radius: number, type: Surface = 'iron', end = radius, n = 8) {
    const start = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(start);
    if (!d.lengthSq()) return;
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
    const e = new T.Euler().setFromQuaternion(q);
    this.cyl(
      c,
      start.addScaledVector(d, 0.5).toArray() as Point,
      end,
      radius,
      d.length(),
      type,
      [e.x, e.y, e.z],
      n,
    );
  }
  tube(c: string, points: Point[], radius: number, type: Surface = 'iron') {
    const line = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    this.add(
      new T.TubeGeometry(line, Math.max(12, 3 * points.length), radius, 7, false),
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      c,
      type,
    );
  }
  block(c: string, outline: [number, number][], depth: number, type: Surface = 'paint') {
    const path = new T.Shape();
    outline.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
    this.add(
      new T.ExtrudeGeometry(path, { depth, bevelEnabled: false }),
      [0, 0, -depth / 2],
      [0, 0, 0],
      [1, 1, 1],
      c,
      type,
    );
  }
  letters(word: string, c: string, x: number, y: number, z: number, pixel: number) {
    const start = x - ((word.length * 4 - 1) * pixel) / 2;
    [...word.toUpperCase()].forEach((ch, j) => {
      const shape = alphabet[ch];
      if (!shape) return;
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 3;) {
          if (shape[row * 3 + col] !== '1') {
            col++;
            continue;
          }
          const from = col;
          while (col < 3 && shape[row * 3 + col] === '1') col++;
          this.box(
            c,
            [start + (4 * j + (from + col) / 2) * pixel, y + (2 - row) * pixel, z],
            [(col - from) * pixel, pixel, pixel * 0.12],
            'paint',
          );
        }
      }
    });
  }
  joint(name: string, pivot: Point, build: (part: Workshop) => void) {
    if (!this.articulated) {
      build(this);
      return;
    }
    const part = new Workshop();
    part.frame.makeTranslation(-pivot[0], -pivot[1], -pivot[2]);
    build(part);
    const joint = part.finish(name),
      carrier = new T.Group();
    carrier.matrix.copy(this.frame).multiply(new T.Matrix4().makeTranslation(...pivot));
    carrier.matrix.decompose(carrier.position, carrier.quaternion, carrier.scale);
    carrier.add(joint);
    this.joints.push(carrier);
  }
  finish(name: string) {
    const group = new T.Group();
    group.name = name;
    for (const [type, geometries] of this.batches) {
      const batch = mergeGeometries(geometries, false);
      if (!batch) throw new Error('Could not batch ' + name);
      const part = new T.Mesh(batch, finishMaterial(type));
      part.name = name + ' / ' + type;
      part.castShadow = part.receiveShadow = true;
      group.add(part);
      for (const g of geometries) g.dispose();
    }
    this.batches.clear();
    for (const carrier of this.joints) group.add(carrier);
    return group;
  }
}
