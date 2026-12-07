import * as T from 'three';
import {
  createSetpiece,
  createEvidenceProp,
  createGroundShadows,
  updateSetpiece,
} from './setpieces';
import { buildTrailTerrain, type Blocker } from './trail-terrain';
import { Workshop } from './modelcraft';
import type { Chapter } from './types';

export type TrailPosition = { x: number; z: number; yaw: number };
export type TrailOptions = {
  canvas: HTMLCanvasElement;
  chapter: Chapter;
  found: readonly number[];
  position?: TrailPosition;
  onPosition?: (x: number, z: number, yaw: number) => void;
  onNearby?: (index: number | null) => void;
  onInspect: (index: number) => void;
  onStep?: () => void;
  onReady?: () => void;
  onHeading?: (yaw: number, distance: number, bearing: number) => void;
  onLost?: () => void;
};
export type Trail3D = {
  walk: (strafe: number, forward: number) => void;
  look: (dx: number, dy: number) => void;
  interact: () => void;
  markFound: (index: number) => void;
  seek: (index: number) => void;
  setPaused: (value: boolean) => void;
  setLens: (zoom: number) => void;
  capture: () => string | null;
  destroy: () => void;
};
const limit = T.MathUtils.clamp;
const normalAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const layouts: [number, number, number, number][] = [
  [4.05, 3.74, -1.7, -10.4],
  [1.62, -0.74, 7.46, 2.2],
  [-3.2, -8, -0.3, -15],
  [-4.7, -5, 1.2, -18],
  [-4.4, -7, 0.4, -15],
  [-4.8, -2, -0.4, -15],
  [-2.5, -7, 1.3, -17],
  [-5, -4, 0.2, -14],
  [-5.8, -4, -2.3, -17],
  [-2.8, -5, 0.8, -15],
  [-4.3, -6, 1.6, -14],
  [-2.9, -5, -1, -16],
  [-5.5, -3, -2, -16],
  [-4.4, -7, -0.5, -17],
  [-3.4, -3, 0.6, -15],
  [2.5, 1.4, -6.85, -17.2],
  [-6.7, -2, -3.8, -16],
  [1.58, 0.1, -3.9, -12.3],
  [1.43, -0.6, 6.9, 2.38],
];
export function chapterTrailSites(number: number) {
  const [bx, bz, cx, cz] = layouts[number - 1] ?? layouts[0];
  const first =
    number === 2 || number === 16
      ? { x: -0.82, z: -2.96 }
      : number === 18 || number === 19
        ? { x: 4.2, z: 1.65 }
        : { x: 0.4, z: 4 };
  return [first, { x: bx, z: bz }, { x: cx, z: cz }];
}
export const trailSites = (chapter: Chapter) => chapterTrailSites(chapter.number);
type GroundPoint = { x: number; z: number };
type Walkable = (x: number, z: number) => boolean;
function clearSegment(a: GroundPoint, b: GroundPoint, walkable: Walkable) {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.18));
  for (let i = 1; i <= steps; i++) {
    const mix = i / steps;
    if (!walkable(a.x + (b.x - a.x) * mix, a.z + (b.z - a.z) * mix)) return false;
  }
  return true;
}
// Tap-to-walk finds an accessible viewing position. The grid is local to the start so a
// player beside a fender or at the water's edge never snaps to the wrong side of it.
function approachRoute(start: GroundPoint, site: GroundPoint, walkable: Walkable): GroundPoint[] {
  const reach = 1.48,
    range = Math.hypot(site.x - start.x, site.z - start.z),
    fraction = Math.max(0, 1 - reach / Math.max(0.01, range));
  const direct = {
    x: start.x + (site.x - start.x) * fraction,
    z: start.z + (site.z - start.z) * fraction,
  };
  if (clearSegment(start, direct, walkable)) return [direct];
  const step = 0.6;
  const queue = [{ x: start.x, z: start.z, ix: 0, iz: 0, parent: -1 }],
    seen = new Set(['0,0']);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const point = queue[cursor];
    if (Math.hypot(point.x - site.x, point.z - site.z) <= reach) {
      const path: GroundPoint[] = [];
      for (let i = cursor; i >= 0; i = queue[i].parent) path.push(queue[i]);
      path.reverse();
      const turns: GroundPoint[] = [];
      for (let i = 0; i < path.length - 1;) {
        let j = path.length - 1;
        while (j > i + 1 && !clearSegment(path[i], path[j], walkable)) j--;
        turns.push(path[j]);
        i = j;
      }
      return turns;
    }
    for (const [dx, dz] of [
      [0, -1],
      [-1, 0],
      [1, 0],
      [0, 1],
    ]) {
      const ix = point.ix + dx,
        iz = point.iz + dz,
        key = ix + ',' + iz;
      if (seen.has(key)) continue;
      const next = { ix, iz, x: start.x + ix * step, z: start.z + iz * step, parent: cursor };
      if (!clearSegment(point, next, walkable)) continue;
      seen.add(key);
      queue.push(next);
    }
  }
  return [];
}
// All collision checks are horizontal; camera altitude always follows the surface.
export function canWalkTrail(x: number, z: number, obstacles: readonly Blocker[]) {
  if (x < -11 || x > 11 || z < -22.5 || z > 12) return false;
  return obstacles.every((b) => {
    const dx = (x - b.x) / (b.rx + 0.24),
      dz = (z - b.z) / (b.rz + 0.24);
    return dx * dx + dz * dz > 1;
  });
}
function disposeScene(scene: T.Scene) {
  const geometries = new Set<T.BufferGeometry>(),
    materials = new Set<T.Material>(),
    textures = new Set<T.Texture>();
  scene.traverse((node) => {
    const mesh = node as T.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material)
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
        materials.add(m);
    if ((node as T.InstancedMesh).isInstancedMesh) (node as T.InstancedMesh).dispose();
    if (node instanceof T.DirectionalLight) node.shadow.dispose();
  });
  for (const material of materials) {
    for (const value of Object.values(material))
      if (value instanceof T.Texture) textures.add(value);
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
  for (const geometry of geometries) geometry.dispose();
  scene.clear();
}
function creamTag(n: number, found: boolean) {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 100;
  const c = surface.getContext('2d')!;
  c.translate(50, 50);
  c.fillStyle = found ? '#33493b' : '#423e2c';
  c.strokeStyle = found ? '#c2d0b6' : '#e9c67d';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -38);
  c.lineTo(36, 0);
  c.lineTo(0, 38);
  c.lineTo(-36, 0);
  c.closePath();
  c.fill();
  c.stroke();
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.font = 'bold 30px sans-serif';
  c.fillStyle = '#fff0cf';
  c.fillText(found ? '✓' : String(n + 1), 0, 1);
  const texture = new T.CanvasTexture(surface);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
type Surface =
  | 'earth'
  | 'tailgate'
  | 'trailhead'
  | 'contact'
  | 'door'
  | 'kitchen'
  | 'desk'
  | 'bench'
  | 'camp'
  | 'ridge'
  | 'tracks'
  | 'bank'
  | 'site'
  | 'shore';
// Sources that describe a whole vehicle, landform or building are sighted at the place
// itself, or represented by a period contact sheet when the account concerns another place.
const stages: Surface[][] = [
  ['earth', 'tailgate', 'trailhead'],
  ['site', 'door', 'camp'],
  ['site', 'bench', 'desk'],
  ['site', 'camp', 'shore'],
  ['desk', 'site', 'bench'],
  ['bench', 'contact', 'site'],
  ['site', 'kitchen', 'desk'],
  ['camp', 'contact', 'contact'],
  ['camp', 'ridge', 'tracks'],
  ['contact', 'desk', 'desk'],
  ['contact', 'earth', 'kitchen'],
  ['earth', 'contact', 'desk'],
  ['tracks', 'bench', 'desk'],
  ['contact', 'contact', 'ridge'],
  ['site', 'ridge', 'bench'],
  ['site', 'camp', 'bank'],
  ['bank', 'contact', 'earth'],
  ['bench', 'camp', 'trailhead'],
  ['kitchen', 'door', 'earth'],
];
function siteDressing(chapter: Chapter, index: number) {
  const group = new T.Group(),
    stage = stages[chapter.number - 1][index],
    icon = chapter.clues[index].icon;
  const w = new Workshop(),
    after = new Workshop();
  let height = 0.025,
    scale = 0.57,
    rotation = -0.17,
    showProp = true,
    tagHeight = 1.22;
  const furniture = stage === 'kitchen' || stage === 'desk' || stage === 'bench';
  const sheet = (
    craft: Workshop,
    x: number,
    y: number,
    z: number,
    yaw: number,
    shade = '#e5dec5',
  ) => craft.box(shade, [x, y, z], [0.26, 0.011, 0.195], 'paper', [0, yaw, 0]);
  const timber = '#8b7960';
  if (furniture) {
    const table = stage !== 'bench';
    height = table ? 0.79 : 0.48;
    const width = stage === 'kitchen' ? 1.8 : table ? 1.35 : 1.55;
    const depth = table ? 0.81 : 0.43;
    const slats = table ? 4 : 3;
    for (let j = 0; j < slats; j++)
      w.box(
        j % 2 ? timber : '#9a876b',
        [0, height - 0.033, ((j - (slats - 1) / 2) * depth) / slats],
        [width, 0.066, depth / slats - 0.009],
        'timber',
      );
    for (const x of [-width * 0.39, width * 0.39])
      for (const z of [-depth * 0.35, depth * 0.35]) {
        w.rod('#716655', [x, height - 0.055, z], [x * 1.08, 0, z * 1.15], 0.048, 'timber', 0.04, 6);
      }
    if (stage === 'desk') {
      sheet(w, -0.45, height + 0.014, -0.11, 0.18);
      w.rod(
        '#bda765',
        [0.38, height + 0.025, -0.16],
        [0.59, height + 0.025, 0.04],
        0.012,
        'timber',
      );
    } else if (stage === 'kitchen') {
      w.cyl('#7e9890', [0.51, height + 0.094, 0.13], 0.073, 0.064, 0.18, 'paint');
      w.cyl('#3d4e43', [0.51, height + 0.187, 0.13], 0.059, 0.059, 0.006, 'iron');
      w.box('#c3ad88', [-0.53, height + 0.02, -0.11], [0.32, 0.027, 0.2], 'cloth', [0, 0.18, 0]);
    } else {
      w.rod(
        '#786b54',
        [-width * 0.4, height * 0.5, 0],
        [width * 0.4, height * 0.5, 0],
        0.035,
        'timber',
      );
    }
  }
  if (stage === 'tailgate') {
    // Gallien's work boots stand on the roadside, next to the passenger-side tire.
    w.box('#8f8e78', [0.07, 0.031, -0.08], [0.74, 0.033, 0.51], 'cloth', [0.012, -0.27, 0.015]);
    height = 0.054;
    scale = 0.48;
  } else if (stage === 'trailhead') {
    // A split rail becomes the staging surface for the photographer.
    for (const x of [-0.73, 0.71])
      w.rod('#74644e', [x, 0, 0], [x - 0.035, 0.99, 0], 0.102, 'timber', 0.085, 9);
    w.box('#958466', [0, 0.81, 0], [2.22, 0.14, 0.26], 'timber');
    w.box('#9f9072', [-0.04, 0.62, 0], [1.95, 0.085, 0.12], 'timber');
    w.box('#493d32', [0.04, 0.906, 0], [0.45, 0.085, 0.24], 'leather');
    height = 0.95;
    scale = 0.34;
    w.rod('#6b5140', [0.24, 0.93, 0.1], [0.32, 0.65, 0.11], 0.012, 'leather');
  } else if (stage === 'camp') {
    w.box('#8a8b6d', [0, 0.032, 0], [1.14, 0.049, 0.77], 'cloth', [0.005, -0.17, -0.008]);
    w.box('#b5a784', [0.3, 0.083, -0.27], [0.48, 0.064, 0.28], 'cloth', [0, -0.19, 0]);
    w.rod('#776e56', [-0.37, 0.12, -0.21], [-0.37, 0.12, 0.19], 0.095, 'cloth', 0.087, 12);
    height = 0.066;
    scale = 0.47;
  } else if (stage === 'contact') {
    // An open survey folder carries an image of the off-site subject.
    for (const x of [-0.36, 0.36])
      w.rod('#8e7b5c', [x, 0, 0.25], [x, 0.7, -0.22], 0.026, 'timber', 0.025, 6);
    for (const x of [-0.36, 0.36])
      w.rod('#968264', [x, 0, -0.26], [x, 0.7, 0.22], 0.026, 'timber', 0.025, 6);
    w.box(timber, [0, 0.7, 0], [0.94, 0.048, 0.58], 'timber');
    w.box('#8e7754', [0, 0.734, 0], [0.78, 0.024, 0.45], 'leather', [0, -0.06, 0]);
    sheet(w, -0.19, 0.757, 0.014, -0.06);
    for (let j = 0; j < 4; j++)
      w.box(
        '#827d68',
        [-0.21, 0.766, -0.04 + j * 0.027],
        [0.12 - j * 0.012, 0.003, 0.007],
        'paper',
      );
    // A matte frame around a half-tone relief reads as an illustrated record.
    w.box('#d4c8a7', [0.162, 0.756, 0.01], [0.37, 0.014, 0.28], 'paper', [0, -0.12, 0]);
    w.box('#5c6559', [0.162, 0.765, 0.01], [0.326, 0.012, 0.234], 'paper', [0, -0.12, 0]);
    height = 0.78;
    scale = 0.26;
  } else if (stage === 'ridge') {
    w.round('#8b8b7d', [0, 0.13, 0], [1.47, 0.42, 1.03], 'stone');
    w.round('#a19c87', [0.31, 0.055, -0.41], [0.71, 0.24, 0.55], 'stone');
    if (icon === 'ice' || icon === 'peak') {
      showProp = false;
      w.round('#b9c9c4', [-0.19, 0.28, -0.02], [0.54, 0.25, 0.88], 'stone');
    }
    height = 0.33;
    scale = 0.51;
  } else if (stage === 'bank' || stage === 'shore') {
    w.rod('#817761', [-0.86, 0.086, 0.25], [0.72, 0.1, -0.24], 0.08, 'timber', 0.047, 9);
    w.rod('#797257', [-0.36, 0.09, 0.11], [-0.58, 0.24, -0.18], 0.035, 'timber', 0.013, 7);
    for (const x of [-0.54, 0.29, 0.55])
      w.round('#929183', [x, 0.048, 0.31 + x * 0.16], [0.24, 0.13, 0.15], 'stone');
    if (icon === 'river') {
      showProp = false;
      tagHeight = 0.91;
    }
    if (icon === 'canoe') scale = 2.7;
    if (icon === 'map') {
      w.box('#969678', [0.04, 0.057, 0], [0.91, 0.073, 0.65], 'cloth', [0, 0.17, 0]);
      height = 0.1;
    }
  } else if (stage === 'tracks') {
    // Several impressions make the animal's direction legible in the soft bank.
    showProp = false;
    tagHeight = 0.9;
    for (let j = 0; j < 6; j++) {
      const x = (j % 2 ? 0.11 : -0.1) + Math.sin(j) * 0.036,
        z = (j - 2) * 0.22;
      w.round('#6e6753', [x, 0.019, z], [0.12, 0.026, 0.15], 'stone');
      if (icon === 'paw')
        for (let k = 0; k < 3; k++)
          w.round(
            '#655e4a',
            [x + (k - 1) * 0.033, 0.018, z - 0.07],
            [0.034, 0.015, 0.047],
            'stone',
          );
    }
  } else if (stage === 'door') {
    // The appeal is already attached to the model's actual folding door.
    showProp = icon === 'plaque';
    height = 1.36;
    scale = 0.28;
    tagHeight = 2.37;
  } else if (stage === 'site') {
    showProp = false;
    tagHeight = 1.9;
    if (chapter.number !== 2 && chapter.number !== 16) {
      // A survey sight is trained on the full-scale subject at this stop.
      for (const [x, z] of [
        [-0.29, 0.22],
        [0.29, 0.22],
        [0, -0.3],
      ])
        w.rod('#8f7b5f', [x, 0, z], [0, 0.78, 0], 0.025, 'timber', 0.022, 7);
      w.box('#59605a', [0, 0.83, 0], [0.16, 0.12, 0.29], 'iron');
    }
  } else if (stage === 'earth') {
    if (icon === 'pack') {
      scale = 0.78;
      rotation = 0.67;
      w.rod('#a09c7e', [-0.33, 0.038, -0.25], [0.54, 0.029, 0.15], 0.022, 'timber', 0.012, 6);
    }
    if (icon === 'telescope') scale = 1.19;
    if (icon === 'shoe' || icon === 'boot') scale = 0.43;
  }
  group.add(w.finish('Surroundings of ' + chapter.clues[index].name));
  const prop = showProp ? createEvidenceProp(chapter, index) : null;
  if (prop) {
    prop.scale.multiplyScalar(scale);
    prop.position.set(stage === 'contact' ? 0.16 : 0, height, 0);
    prop.rotation.y = rotation;
    if (stage === 'contact') prop.scale.y *= 0.19;
    group.add(prop);
  }
  if (icon === 'boot' || icon === 'shoe' || stage === 'tracks') {
    for (let i = 0; i < 3; i++)
      after.round(
        '#615a47',
        [0.26 + (i % 2) * 0.13, 0.023, 0.15 + i * 0.2],
        [0.1, 0.024, 0.2],
        'stone',
        [0, -0.25 + i * 0.06, 0],
      );
  } else if (stage === 'contact' || icon === 'camera' || icon === 'photo' || icon === 'film') {
    const x = stage === 'contact' ? -0.3 : stage === 'trailhead' ? 0.36 : 0.25;
    after.box('#57493a', [x, height + 0.014, 0.045], [0.097, 0.012, 0.3], 'paper', [0, 0.08, 0]);
    for (let i = 0; i < 3; i++)
      after.box('#a19878', [x, height + 0.022, -0.033 + i * 0.079], [0.072, 0.004, 0.059], 'paper');
  } else if (furniture || stage === 'camp' || stage === 'ridge') {
    // A pencilled cross-reference is left in the investigator's working notes.
    const x = furniture ? -0.31 : 0.23;
    sheet(after, x, height + 0.018, 0.05, -0.19);
    for (let j = 0; j < 3; j++)
      after.box(
        '#807b66',
        [x, height + 0.025, -0.008 + 0.034 * j],
        [0.12 - j * 0.017, 0.004, 0.008],
        'paper',
        [0, -0.19, 0],
      );
    after.rod(
      '#b59853',
      [x + 0.12, height + 0.028, -0.01],
      [x + 0.16, height + 0.028, 0.13],
      0.008,
      'timber',
    );
  } else {
    // At a fixed landmark the investigator leaves a numbered survey pin beside their station.
    after.rod('#aa9572', [0.28, 0, 0.13], [0.28, 0.38, 0.13], 0.012, 'iron');
    after.box('#d8b36b', [0.35, 0.32, 0.13], [0.14, 0.095, 0.009], 'cloth', [0, -0.25, 0.05]);
    after.letters(String(index + 1), '#594932', 0.35, 0.323, 0.141, 0.018);
  }
  const trace = after.finish('Recorded field detail');
  trace.visible = false;
  group.add(trace);
  const setRecorded = (value: boolean) => {
    trace.visible = value;
    if (prop) prop.rotation.y = rotation + (value && (furniture || icon === 'camera') ? 0.13 : 0);
  };
  return { group, tagHeight, setRecorded };
}
function projectSnapshot(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.Camera,
  hidden: T.Object3D[],
) {
  const showing = hidden.map((o) => o.visible);
  try {
    hidden.forEach((o) => (o.visible = false));
    renderer.render(scene, camera);
    const source = renderer.domElement,
      ratio = Math.min(1, 640 / source.width, 360 / source.height);
    if (!Number.isFinite(ratio) || ratio <= 0) return null;
    const copy = document.createElement('canvas');
    copy.width = Math.max(1, Math.round(source.width * ratio));
    copy.height = Math.max(1, Math.round(source.height * ratio));
    const ctx = copy.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, copy.width, copy.height);
    return copy.toDataURL('image/jpeg', 0.84);
  } catch {
    return null;
  } finally {
    hidden.forEach((o, i) => {
      o.visible = showing[i];
    });
  }
}

export function createTrail3D(options: TrailOptions): Trail3D {
  const { canvas, chapter } = options,
    owner = canvas.ownerDocument,
    view = owner.defaultView!;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: !(view.devicePixelRatio > 2.1),
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene();
  let constructing = true;
  try {
    const gl = renderer.getContext(),
      debug = gl.getExtension('WEBGL_debug_renderer_info');
    const software = debug
      ? /swiftshader|llvmpipe|software rasterizer/i.test(
          String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)),
        )
      : false;
    const small = view.matchMedia('(max-width: 780px)').matches;
    const reduced = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pixelRatio = Math.min(view.devicePixelRatio || 1, software ? 0.72 : small ? 1.25 : 1.55);
    const shadows = !software && !small;
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = shadows;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const camera = new T.PerspectiveCamera(63, 1, 0.055, 390);
    const land = buildTrailTerrain(scene, chapter, shadows),
      set = createSetpiece(chapter);
    const bounds = new T.Box3().setFromObject(set),
      size = bounds.getSize(new T.Vector3());
    // Turn the front toward the path, keeping an open sightline past its left corner.
    const truck = chapter.number === 1,
      bus = [2, 16, 18, 19].includes(chapter.number);
    set.rotation.y = truck ? 0.43 : bus ? -0.48 : -0.43;
    if (truck) set.scale.x = -1;
    const heroX = truck ? 3.82 : bus ? 3.8 : 3.0 + size.x * 0.5,
      heroZ = truck ? 1.75 : bus ? -1.65 : chapter.scene === 'home' ? -6.2 : -3.3;
    set.position.set(heroX, land.ground(heroX, heroZ) - 0.02, heroZ);
    scene.add(set);
    // Reserve the central mass; scattered props at the outskirts do not form invisible walls.
    if (!truck && !bus)
      land.blockers.push({
        x: heroX,
        z: heroZ,
        rx: Math.max(1, size.x * 0.38),
        rz: Math.max(1, size.z * 0.37),
      });
    const sites = chapterTrailSites(chapter.number),
      collected = new Set(options.found);
    const tags: T.Sprite[] = [];
    const dressed = sites.map((_, i) => siteDressing(chapter, i));
    sites.forEach((site, i) => {
      const marker = dressed[i].group;
      marker.position.set(site.x, land.ground(site.x, site.z), site.z);
      dressed[i].setRecorded(collected.has(i));
      scene.add(marker);
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: creamTag(i, collected.has(i)),
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        }),
      );
      sprite.position.set(site.x, marker.position.y + dressed[i].tagHeight, site.z);
      sprite.scale.setScalar(0.48);
      sprite.renderOrder = 3;
      tags.push(sprite);
      scene.add(sprite);
    });
    scene.add(
      createGroundShadows(
        chapter,
        set,
        dressed.map((station) => station.group),
        land.ground,
      ),
    );
    const position = { x: 0, z: 9, yaw: small ? 0.2 : 0.08 };
    const cosBody = Math.cos(set.rotation.y),
      sinBody = Math.sin(set.rotation.y);
    const canStand = (x: number, z: number) => {
      if (!land.walkable(x, z) || !canWalkTrail(x, z, land.blockers)) return false;
      if (!bus && !truck) return true;
      const dx = x - heroX,
        dz = z - heroZ;
      const localX = dx * cosBody - dz * sinBody,
        localZ = dx * sinBody + dz * cosBody;
      return Math.abs(localX) > (bus ? 4.42 : 2.82) || Math.abs(localZ) > (bus ? 1.39 : 1.14);
    };
    if (
      options.position &&
      [options.position.x, options.position.z, options.position.yaw].every(Number.isFinite) &&
      canStand(options.position.x, options.position.z)
    ) {
      Object.assign(position, options.position);
      position.yaw = normalAngle(position.yaw);
    }
    let pitch = -0.016,
      frame = 0,
      prev = 0,
      clock = 0,
      paused = false,
      disposed = false,
      lost = false;
    let axisX = 0,
      axisZ = 0,
      vx = 0,
      vz = 0,
      stepMeters = 0,
      footCycle = 0,
      elapsedSave = 0,
      hudInterval = 0,
      near: number | null = null,
      autoSite: number | null = null;
    let waypoints: GroundPoint[] = [];
    let wasPadPressed = false,
      lens = 1;
    const keys = new Set<string>();
    let lastSent = { ...position };
    let eye = land.ground(position.x, position.z) + 1.64;
    let pointer: {
      id: number;
      x: number;
      y: number;
      startX: number;
      startY: number;
      dragged: boolean;
    } | null = null;
    const focusDir = new T.Vector3(),
      targetProjection = new T.Vector3();
    const targetRay = (dx: number, dz: number) => normalAngle(Math.atan2(dx, -dz) - position.yaw);
    function checkpoint(force = false) {
      const changed =
        Math.abs(position.x - lastSent.x) + Math.abs(position.z - lastSent.z) > 0.035 ||
        Math.abs(normalAngle(position.yaw - lastSent.yaw)) > 0.026;
      if (changed && (force || elapsedSave >= 0.95)) {
        elapsedSave = 0;
        lastSent = { ...position };
        options.onPosition?.(position.x, position.z, position.yaw);
      }
    }
    function nearby() {
      let closest: number | null = null,
        minDistance = Infinity;
      sites.forEach((p, i) => {
        const dx = p.x - position.x,
          dz = p.z - position.z,
          d = Math.hypot(dx, dz);
        if (d < 2.4 && d < minDistance && (d < 1.05 || Math.abs(targetRay(dx, dz)) < 1.49)) {
          minDistance = d;
          closest = i;
        }
      });
      if (near !== closest) {
        near = closest;
        options.onNearby?.(closest);
      }
    }
    function heading() {
      if (!options.onHeading) return;
      const i = sites.findIndex((_, n) => !collected.has(n));
      if (i === -1) {
        options.onHeading(position.yaw, 0, 0);
        return;
      }
      const p = sites[i],
        dx = p.x - position.x,
        dz = p.z - position.z;
      options.onHeading(position.yaw, Math.hypot(dx, dz), targetRay(dx, dz));
    }
    function markFound(i: number) {
      if (disposed || !sites[i]) return;
      if (!collected.has(i)) {
        collected.add(i);
        dressed[i].setRecorded(true);
        const material = tags[i].material;
        material.map?.dispose();
        material.map = creamTag(i, true);
        material.needsUpdate = true;
      }
      heading();
      draw();
    }
    function inspect(i: number) {
      clearControls();
      checkpoint(true);
      options.onInspect(i);
    }
    function interact() {
      if (!disposed && !paused && near !== null) inspect(near);
    }
    function seek(index: number) {
      if (disposed || paused || !sites[index]) return;
      clearControls();
      const target = sites[index];
      // Prefer an unobstructed approach outside the object, even along a vehicle's flank.
      for (const angle of [0, -0.65, 0.65, -1.3, 1.3, Math.PI]) {
        const x = target.x + Math.sin(angle) * 1.06,
          z = target.z + Math.cos(angle) * 1.06;
        if (!canStand(x, z)) continue;
        position.x = x;
        position.z = z;
        position.yaw = normalAngle(-angle);
        break;
      }
      pitch = -0.25;
      eye = land.ground(position.x, position.z) + 1.64;
      setCamera(0);
      nearby();
      heading();
      checkpoint(true);
      draw();
    }
    function look(dx: number, dy: number) {
      if (disposed || paused || !Number.isFinite(dx) || !Number.isFinite(dy)) return;
      autoSite = null;
      position.yaw = normalAngle(position.yaw + (dx * 0.0044) / lens);
      pitch = limit(pitch - (dy * 0.0034) / lens, -1.12, 0.94);
      nearby();
      request();
    }
    function walk(x: number, z: number) {
      if (disposed || paused) return;
      axisX = limit(Number(x) || 0, -1, 1);
      axisZ = limit(Number(z) || 0, -1, 1);
      autoSite = null;
      request();
    }
    function clearControls() {
      keys.clear();
      axisX = axisZ = vx = vz = 0;
      autoSite = null;
      pointer = null;
      wasPadPressed = false;
    }
    function setCamera(dt: number) {
      const wanted = land.ground(position.x, position.z) + 1.64;
      eye = dt > 0 ? T.MathUtils.damp(eye, wanted, 22, dt) : wanted;
      const magnitude = Math.min(1, Math.hypot(vx, vz) / 2.5);
      camera.position.set(
        position.x,
        eye + (reduced ? 0 : Math.sin(footCycle * 2) * 0.025 * magnitude),
        position.z,
      );
      camera.rotation.order = 'YXZ';
      camera.rotation.set(
        pitch,
        -position.yaw,
        reduced ? 0 : Math.cos(footCycle) * 0.002 * magnitude,
        'YXZ',
      );
    }
    function draw() {
      if (disposed || lost || !canvas.width || !canvas.height) return;
      renderer.render(scene, camera);
    }
    function request() {
      if (!frame && !disposed && !lost && !paused && !owner.hidden)
        frame = view.requestAnimationFrame(tick);
    }
    let resolution = pixelRatio,
      slowFrames = 0,
      measuredFrames = 0;
    let gamepadsAvailable = typeof view.navigator.getGamepads === 'function';
    function readGamepad() {
      if (!gamepadsAvailable) return null;
      try {
        return view.navigator.getGamepads()[0] ?? null;
      } catch {
        gamepadsAvailable = false;
        return null;
      }
    }
    function tick(now: number) {
      frame = 0;
      if (disposed || paused || lost || owner.hidden) return;
      const frameTime = prev ? (now - prev) / 1000 : 1 / 60;
      const dt = limit(frameTime, 0, 0.1);
      // Persistent GPU pressure is handled independently of movement and GUI resolution.
      if (frameTime < 1 && ++measuredFrames >= 30) {
        const minimum = software ? 0.48 : Math.min(0.85, pixelRatio);
        if (slowFrames >= 18 && resolution > minimum + 0.02) {
          resolution = Math.max(minimum, resolution * 0.82);
          renderer.setPixelRatio(resolution);
        }
        slowFrames = measuredFrames = 0;
      } else if (frameTime > 0.046) slowFrames++;
      prev = now;
      clock += dt;
      elapsedSave += dt;
      hudInterval += dt;
      let strafe = axisX + Number(keys.has('d')) - Number(keys.has('a'));
      let forward =
        axisZ +
        Number(keys.has('w') || keys.has('arrowup')) -
        Number(keys.has('s') || keys.has('arrowdown'));
      let turn = Number(keys.has('arrowright')) - Number(keys.has('arrowleft'));
      let run = keys.has('shift');
      const gamepad = readGamepad();
      if (gamepad) {
        const deadzone = (v = 0) => (Math.abs(v) < 0.17 ? 0 : v);
        strafe += deadzone(gamepad.axes[0]);
        forward -= deadzone(gamepad.axes[1]);
        turn += deadzone(gamepad.axes[2]);
        pitch = limit(pitch - deadzone(gamepad.axes[3]) * dt * 1.45, -1.12, 0.94);
        run ||= !!gamepad.buttons[10]?.pressed;
        const a = gamepad.buttons[0]?.pressed ?? false;
        if (a && !wasPadPressed) interact();
        wasPadPressed = a;
        if (paused || disposed) return;
      }
      if (!!strafe || !!forward || !!turn) autoSite = null;
      position.yaw = normalAngle(position.yaw + (turn * dt * 1.9) / lens);
      const norm = Math.max(1, Math.hypot(strafe, forward)),
        speed = (run ? 4.9 : 3.05) / norm;
      const cos = Math.cos(position.yaw),
        sin = Math.sin(position.yaw);
      vx = T.MathUtils.damp(vx, (cos * strafe + sin * forward) * speed, 12, dt);
      vz = T.MathUtils.damp(vz, (sin * strafe - cos * forward) * speed, 12, dt);
      if (autoSite !== null) {
        const point = waypoints[0];
        if (point) {
          const dx = point.x - position.x,
            dz = point.z - position.z,
            d = Math.hypot(dx, dz);
          const step = d > 0 ? Math.min(2.95, d / Math.max(0.001, dt)) / d : 0;
          vx = dx * step;
          vz = dz * step;
          position.yaw = normalAngle(position.yaw + targetRay(dx, dz) * Math.min(1, dt * 10));
          if (d < 0.035) waypoints.shift();
        } else {
          const i = autoSite,
            site = sites[i];
          position.yaw = Math.atan2(site.x - position.x, position.z - site.z);
          setCamera(0);
          nearby();
          inspect(i);
          if (disposed || paused) return;
        }
      }
      const oldX = position.x,
        oldZ = position.z;
      const xx = oldX + vx * dt,
        zz = oldZ + vz * dt;
      if (canStand(xx, oldZ)) position.x = xx;
      if (canStand(position.x, zz)) position.z = zz;
      const distance = Math.hypot(position.x - oldX, position.z - oldZ);
      stepMeters += distance;
      footCycle += distance * 3;
      if (stepMeters > (run ? 1.43 : 1.08)) {
        stepMeters = 0;
        options.onStep?.();
      }
      setCamera(dt);
      nearby();
      if (hudInterval > 0.16) {
        heading();
        hudInterval = 0;
      }
      checkpoint();
      updateSetpiece(set, clock, position.x, position.z, reduced);
      if (!reduced) {
        land.update(clock);
        tags.forEach((tag, i) => {
          tag.position.y =
            land.ground(sites[i].x, sites[i].z) +
            dressed[i].tagHeight +
            0.025 * Math.sin(clock * 1.7 + i);
        });
      }
      draw();
      request();
    }
    function keydown(event: KeyboardEvent) {
      if (
        disposed ||
        paused ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const target = event.target as HTMLElement | null;
      if (
        target?.isContentEditable ||
        target?.closest?.('input,select,textarea,dialog,[role="dialog"]')
      )
        return;
      const key = event.key.toLowerCase();
      if (
        ['a', 's', 'd', 'w', 'shift', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(
          key,
        )
      ) {
        keys.add(key);
        autoSite = null;
        event.preventDefault();
        request();
      } else if (key === 'e' && !event.repeat) {
        event.preventDefault();
        interact();
      }
    }
    function keyup(e: KeyboardEvent) {
      keys.delete(e.key.toLowerCase());
    }
    function down(e: PointerEvent) {
      if (
        paused ||
        disposed ||
        pointer ||
        (e.pointerType !== 'touch' && !e.isPrimary) ||
        e.button !== 0
      )
        return;
      pointer = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
        dragged: false,
      };
      canvas.focus({ preventScroll: true });
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* Detached pointer. */
      }
    }
    function move(e: PointerEvent) {
      if (!pointer || pointer.id !== e.pointerId) return;
      const dx = e.clientX - pointer.x,
        dy = e.clientY - pointer.y;
      pointer.dragged ||= Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY) > 4;
      if (pointer.dragged) look(dx, dy);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }
    function release(e: PointerEvent) {
      if (!pointer || pointer.id !== e.pointerId) return;
      const tap = !pointer.dragged;
      pointer = null;
      if (!tap || paused || disposed) return;
      const bounds = canvas.getBoundingClientRect(),
        x = e.clientX - bounds.left,
        y = e.clientY - bounds.top;
      let match = -1,
        best = Infinity;
      tags.forEach((tag, i) => {
        tag.getWorldPosition(targetProjection);
        focusDir.copy(targetProjection).sub(camera.position);
        if (focusDir.dot(camera.getWorldDirection(new T.Vector3())) <= 0) return;
        targetProjection.project(camera);
        const px = (targetProjection.x * 0.5 + 0.5) * bounds.width,
          py = (-targetProjection.y * 0.5 + 0.5) * bounds.height;
        const radius = limit(100 / focusDir.length() + 16, 20, 46);
        const score = Math.hypot(px - x, py - y);
        if (score < radius && score < best) {
          match = i;
          best = score;
        }
      });
      if (match !== -1) {
        if (near === match) interact();
        else {
          waypoints = approachRoute(position, sites[match], canStand);
          if (waypoints.length) {
            autoSite = match;
            request();
          }
        }
      }
    }
    function cancel(e: PointerEvent) {
      if (pointer?.id === e.pointerId) pointer = null;
    }
    function resize() {
      if (disposed) return;
      const rect = canvas.getBoundingClientRect(),
        w = Math.max(1, rect.width),
        h = Math.max(1, rect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      setCamera(0);
      draw();
    }
    const blur = () => {
      clearControls();
      checkpoint(true);
    };
    const visibility = () => {
      blur();
      prev = 0;
      if (owner.hidden) {
        if (frame) view.cancelAnimationFrame(frame);
        frame = 0;
      } else request();
    };
    const contextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      clearControls();
      if (frame) view.cancelAnimationFrame(frame);
      frame = 0;
      checkpoint(true);
      options.onLost?.();
    };
    const contextRestored = () => {
      if (disposed) return;
      lost = false;
      prev = 0;
      renderer.shadowMap.needsUpdate = true;
      resize();
      request();
    };
    function setPaused(value: boolean) {
      if (disposed) return;
      paused = value;
      clearControls();
      prev = 0;
      if (frame) view.cancelAnimationFrame(frame);
      frame = 0;
      checkpoint(true);
      if (!paused) {
        nearby();
        heading();
        request();
      }
    }
    function setLens(value: number) {
      if (disposed || !Number.isFinite(value)) return;
      lens = limit(value, 1, 2);
      camera.fov = T.MathUtils.radToDeg(
        2 * Math.atan(Math.tan(T.MathUtils.degToRad(63 / 2)) / lens),
      );
      camera.updateProjectionMatrix();
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    view.addEventListener('keydown', keydown);
    view.addEventListener('keyup', keyup);
    view.addEventListener('blur', blur);
    owner.addEventListener('visibilitychange', visibility);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', cancel);
    canvas.addEventListener('lostpointercapture', cancel);
    canvas.addEventListener('webglcontextlost', contextLost);
    canvas.addEventListener('webglcontextrestored', contextRestored);
    const destroy = () => {
      if (disposed) return;
      disposed = true;
      if (frame) view.cancelAnimationFrame(frame);
      frame = 0;
      observer.disconnect();
      clearControls();
      view.removeEventListener('keydown', keydown);
      view.removeEventListener('keyup', keyup);
      view.removeEventListener('blur', blur);
      owner.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', release);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('lostpointercapture', cancel);
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      disposeScene(scene);
      renderer.dispose();
      queueMicrotask(() => {
        if (!canvas.isConnected) renderer.forceContextLoss();
      });
    };
    try {
      setCamera(0);
      resize();
      nearby();
      heading();
      request();
      options.onReady?.();
    } catch (error) {
      destroy();
      constructing = false;
      throw error;
    }
    constructing = false;
    return {
      walk,
      look,
      interact,
      markFound,
      seek,
      setPaused,
      setLens,
      capture: () => {
        if (disposed || lost) return null;
        const photo = projectSnapshot(renderer, scene, camera, tags);
        draw();
        return photo;
      },
      destroy,
    };
  } catch (error) {
    if (constructing) {
      disposeScene(scene);
      renderer.dispose();
      queueMicrotask(() => {
        if (!canvas.isConnected) renderer.forceContextLoss();
      });
    }
    throw error;
  }
}
