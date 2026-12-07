import * as T from 'three';
import type { Chapter } from './types';
import { spruceGeometry, spruceNeedles } from './trail-spruce';

type Biome = 'taiga' | 'alpine' | 'prairie' | 'desert' | 'canyon' | 'suburb' | 'shore';
type Weather = 'spring' | 'dusk' | 'gold' | 'clear' | 'cloud' | 'rain' | 'frost';
type Setting = [Biome, Weather];
const settings: Setting[] = [
  ['taiga', 'spring'],
  ['taiga', 'cloud'],
  ['prairie', 'gold'],
  ['desert', 'clear'],
  ['desert', 'dusk'],
  ['desert', 'gold'],
  ['prairie', 'spring'],
  ['taiga', 'cloud'],
  ['canyon', 'gold'],
  ['taiga', 'dusk'],
  ['suburb', 'gold'],
  ['suburb', 'clear'],
  ['shore', 'cloud'],
  ['alpine', 'frost'],
  ['alpine', 'dusk'],
  ['taiga', 'clear'],
  ['taiga', 'rain'],
  ['taiga', 'dusk'],
  ['taiga', 'gold'],
];
const ramp = (low: number, high: number, x: number) => T.MathUtils.smoothstep(x, low, high);
export function trailRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function hash(x: number, z: number, seed: number) {
  const n = Math.imul(x, 374761393) + Math.imul(z, 668265263) + seed;
  return (Math.imul(n ^ (n >>> 13), 1274126177) >>> 0) / 4294967295;
}
function noise(x: number, z: number, seed: number) {
  const ix = Math.floor(x),
    iz = Math.floor(z);
  const tx = ramp(0, 1, x - ix),
    tz = ramp(0, 1, z - iz);
  return T.MathUtils.lerp(
    T.MathUtils.lerp(hash(ix, iz, seed), hash(ix + 1, iz, seed), tx),
    T.MathUtils.lerp(hash(ix, iz + 1, seed), hash(ix + 1, iz + 1, seed), tx),
    tz,
  );
}
const palettes: Record<Weather, [string, string, string, string, string]> = {
  spring: ['#497fa4', '#dbe7e7', '#fff0d1', '#adbec4', '#ffe5ba'],
  cloud: ['#596f86', '#d8ddd7', '#f8ebd4', '#acbbc1', '#fff2da'],
  dusk: ['#526884', '#e9af83', '#ffeea8', '#9f9b95', '#ffce94'],
  gold: ['#68929a', '#f1ce96', '#ffeabd', '#b9b19a', '#ffdb9f'],
  clear: ['#3e819e', '#e1dac1', '#ffedbd', '#b2b3a5', '#fff0c8'],
  rain: ['#526675', '#bdc8bc', '#dddcc5', '#a3b3aa', '#dbdfc9'],
  frost: ['#678ba5', '#e4e7db', '#fff4d7', '#bac7c8', '#fff4d9'],
};
const groundColors: Record<Biome, [string, string, string]> = {
  taiga: ['#727b59', '#9f8266', '#b2a383'],
  alpine: ['#a1a6a5', '#b7bfc0', '#ebe7d6'],
  prairie: ['#929154', '#997953', '#c9ac72'],
  desert: ['#bf976c', '#b48c66', '#d1b384'],
  canyon: ['#b88860', '#ae7953', '#d3a975'],
  suburb: ['#81895e', '#927f68', '#afb186'],
  shore: ['#a6a48d', '#a79d85', '#c4bea5'],
};
export type Blocker = { x: number; z: number; rx: number; rz: number };
export type Land = {
  ground: (x: number, z: number) => number;
  walkable: (x: number, z: number) => boolean;
  blockers: Blocker[];
  update: (t: number) => void;
};

function addSky(
  scene: T.Scene,
  light: T.Vector3,
  palette: string[],
  chapter: number,
  clouds: boolean,
) {
  const uniforms = {
    zen: { value: new T.Color(palette[0]) },
    horizon: { value: new T.Color(palette[1]) },
    glow: { value: new T.Color(palette[2]) },
    sun: { value: light.clone().normalize() },
    drift: { value: 0 },
    seed: { value: chapter * 0.833 },
    cover: { value: clouds ? 0.59 : 0.36 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    side: T.BackSide,
    depthWrite: false,
    toneMapped: false,
    vertexShader:
      'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec3 ray; uniform vec3 zen,horizon,glow,sun; uniform float drift,seed,cover;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      void main(){
        vec3 d=normalize(ray); float h=max(d.y,0.); float toward=max(dot(d,sun),0.);
        vec3 sky=mix(horizon,zen,pow(smoothstep(-.04,.83,h),.57));
        vec2 p=vec2(d.x*.72,d.z*1.35)/max(.075,h+.095)*2.05+vec2(drift+seed,seed);
        vec2 warp=vec2(noise2(p*1.3),noise2(p*.83+1.5));
        float cloud=.49*noise2(p)+.27*noise2(p*2.21+warp*1.4)+.15*noise2(p*4.55+warp*2.)+.09*noise2(p*10.2+warp);
        float mask=smoothstep(.76-cover*.43,.85-cover*.38,cloud)*smoothstep(.005,.14,h);
        float rim=smoothstep(.53,.77,cloud+.10*noise2(p*6.1+warp));
        sky=mix(sky,mix(mix(horizon,zen,.54),glow,rim*.85),mask*.83);
        sky+=glow*(pow(toward,18.)*.08+pow(toward,180.)*.14);
        sky=mix(sky,glow*.94+.06,smoothstep(.99969,.99988,toward)*(1.-mask*.65));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  });
  const sphere = new T.Mesh(new T.SphereGeometry(320, 40, 20), material);
  sphere.renderOrder = -10;
  scene.add(sphere);
  return (t: number) => {
    uniforms.drift.value = t * 0.0022;
  };
}

function horizon(scene: T.Scene, biome: Biome, seed: number) {
  const rand = trailRandom(seed + 73);
  const high = biome === 'taiga' || biome === 'alpine',
    dry = biome === 'canyon' || biome === 'desert';
  for (let layer = 0; layer < 2; layer++) {
    const radius = layer === 0 ? 174 : 111,
      n = 288,
      rows = 19;
    const vertex: number[] = [],
      color: number[] = [],
      indices: number[] = [];
    const offset = rand() * 5;
    const base = new T.Color(high ? '#576d7b' : dry ? '#966d67' : '#718272');
    const ridge = new T.Color(high ? '#b5c8d0' : dry ? '#d4a279' : '#a4ad88');
    const snow = new T.Color('#e3e6dc'),
      tint = new T.Color();
    for (let row = 0; row <= rows; row++) {
      const u = row / rows;
      for (let i = 0; i <= n; i++) {
        const a = ((i % n) / n) * Math.PI * 2;
        const dx = Math.sin(a),
          dz = -Math.cos(a);
        const peakProfile =
          1 -
          Math.abs(Math.sin(a * 4 + offset)) * 0.58 -
          0.17 * Math.abs(Math.sin(a * 11 + offset));
        const crags = noise(dx * 19 + 8, dz * 19 + 7, seed);
        const serration = noise(dx * 55, dz * 55, seed + 91) - 0.5;
        const highPoint =
          (biome === 'alpine' ? 67 : 61) * peakProfile + (crags - 0.49) * 17 + serration * 5;
        const summit = high
          ? highPoint
          : dry
            ? 14 + Math.floor((peakProfile * 22 + crags * 8) / 3) * 3
            : 6 + 13 * peakProfile * crags;
        const f = layer === 0 ? 1 : 0.48;
        const frontRadius = radius * (0.69 + 0.1 * crags);
        const r =
          T.MathUtils.lerp(frontRadius, radius, u) +
          (noise(dx * 28 + u * 4, dz * 28 - u * 5, seed) - 0.5) * 5;
        const crease = noise(dx * 32 + u * 4, dz * 32 + u * 9, seed);
        const elevation =
          -2 +
          Math.pow(u, dry && biome === 'canyon' ? 0.47 : 1.18) * summit * f +
          (crease - 0.5) * u * (1 - u) * 15;
        vertex.push(dx * r, elevation, dz * r);
        tint.copy(base).lerp(ridge, T.MathUtils.clamp(u * 0.5 + crease * 0.54, 0, 1));
        if (high && layer === 0)
          tint.lerp(
            snow,
            ramp(0.56, 0.96, u + (crease - 0.5) * 0.69 + (peakProfile - 0.66) * 0.48) * 0.96,
          );
        if (dry) tint.multiplyScalar(0.94 + 0.17 * Math.sin(elevation * 1.26 + dx * 2.1));
        if (high) tint.multiplyScalar(0.85 + crease * 0.28 + serration * 0.17);
        color.push(tint.r, tint.g, tint.b);
        if (i < n && row < rows) {
          const k = row * (n + 1) + i;
          indices.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1);
        }
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertex, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mountain = new T.Mesh(
      geometry,
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true }),
    );
    scene.add(mountain);
  }
}

function dirtTexture(rand: () => number, biome: Biome) {
  const size = 256,
    data = new Uint8Array(size * size * 4);
  const ice = biome === 'alpine',
    sand = biome === 'desert' || biome === 'shore' || biome === 'canyon';
  for (let z = 0; z < size; z++)
    for (let x = 0; x < size; x++) {
      const i = (z * size + x) * 4,
        a = (x / size) * Math.PI * 2,
        b = (z / size) * Math.PI * 2;
      const wash = Math.sin(a * 2 + 2.1 * Math.sin(b)) * Math.cos(b * 3 + Math.sin(a * 4));
      const ripple = Math.sin(a * 5 + b * 10 + Math.sin(a * 3) * 1.5);
      const value =
        (ice ? 241 : 225) +
        wash * (ice ? 4 : 9) +
        ripple * (sand || ice ? 6 : 2) +
        (rand() - 0.5) * (ice ? 8 : 25);
      data[i] = data[i + 1] = data[i + 2] = Math.min(255, value);
      data[i + 3] = 255;
    }
  if (!ice) {
    // Small gravel has a lit rim and an earth-darkened edge. Wrap the stones across the tile seam.
    for (let n = 0; n < (sand ? 160 : 590); n++) {
      const cx = rand() * size,
        cz = rand() * size,
        r = 0.7 + rand() ** 2 * 3.1;
      const stretch = 0.45 + rand() * 0.55,
        angle = rand() * Math.PI,
        ca = Math.cos(angle),
        sa = Math.sin(angle);
      const stone = 173 + rand() * 68;
      for (let dz = -Math.ceil(r); dz <= r; dz++)
        for (let dx = -Math.ceil(r); dx <= r; dx++) {
          const u = (dx * ca + dz * sa) / r,
            v = (dz * ca - dx * sa) / (r * stretch);
          if (u * u + v * v > 1) continue;
          const p =
            (((Math.floor(cz + dz) + size) % size) * size + ((Math.floor(cx + dx) + size) % size)) *
            4;
          const value = Math.min(255, stone + u * 14 - v * 18);
          data[p] = value;
          data[p + 1] = value;
          data[p + 2] = value - 3;
        }
    }
  }
  const tex = new T.DataTexture(data, size, size);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.colorSpace = T.SRGBColorSpace;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function pathCenter(z: number, seed: number) {
  return 0.85 * Math.sin(z * 0.11 + seed * 0.17) + 0.32 * Math.sin(z * 0.27);
}
function surface(
  scene: T.Scene,
  biome: Biome,
  weather: Weather,
  chapter: Chapter,
  rand: () => number,
) {
  const seed = chapter.number * 877,
    water = chapter.scene === 'river' || chapter.scene === 'coast';
  const waterEdge = (z: number) =>
    -14.6 +
    1.3 * Math.sin(z * 0.072 + seed * 0.01) +
    0.7 * Math.cos(z * 0.17) +
    ramp(8, 43, -z) * (biome === 'shore' ? 36 : 23);
  const channelWidth = biome === 'shore' ? 185 : biome === 'canyon' ? 8 : 17;
  function ground(x: number, z: number) {
    const dist = Math.abs(x - pathCenter(z, chapter.number));
    const center =
      (0.39 * Math.sin(z * 0.07 + seed * 0.003) + 0.17 * Math.sin(x * 0.22 + z * 0.08)) * 0.46;
    const rise =
      (noise(x * 0.075, z * 0.068, seed) - 0.36) * 2.1 +
      (noise(x * 0.022, z * 0.022, seed) - 0.41) * 6;
    let y =
      center +
      rise * ramp(9, 27, dist) +
      0.08 * noise(x * 0.62, z * 0.69, seed) * ramp(2, 10, dist);
    if (water) {
      const depth = waterEdge(z) - x,
        channel = ramp(-1, 4, depth) * (1 - ramp(channelWidth - 3, channelWidth + 2, depth));
      y = T.MathUtils.lerp(y, -1.6 - 0.5 * noise(x * 0.2, z * 0.3, seed), channel);
    }
    return y;
  }
  const geom = new T.PlaneGeometry(168, 168, 168, 168);
  geom.rotateX(-Math.PI / 2);
  const pos = geom.attributes.position,
    uv = geom.attributes.uv;
  const colors: number[] = [];
  const [moss, trail, highlights] = groundColors[biome].map((v) => new T.Color(v));
  const asphalt = chapter.number === 12 || chapter.number === 10;
  const wheelTracks = !asphalt && (chapter.scene === 'road' || chapter.number === 1);
  if (asphalt) trail.set('#646968');
  const snow = new T.Color(biome === 'alpine' ? '#edf3f2' : '#e1e6dd'),
    c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      d = Math.abs(x - pathCenter(z, chapter.number));
    const patch = noise(x * 0.31, z * 0.31, seed),
      big = noise(x * 0.065, z * 0.065, seed);
    const width = chapter.scene === 'road' || chapter.scene === 'town' ? 3.6 : 1.45;
    const path = 1 - ramp(width - 0.5, width + 0.8, d + (patch - 0.5) * 1.25);
    pos.setY(i, ground(x, z));
    uv.setXY(i, x / 2.5, z / 2.5);
    c.copy(moss)
      .lerp(highlights, Math.max(0, big - 0.27) * 0.71)
      .lerp(trail, path);
    if (biome === 'taiga' && weather === 'spring')
      c.lerp(snow, ramp(0.52, 0.75, big * 0.61 + patch * 0.39) * (1 - path) * 0.93);
    if (biome === 'alpine') c.lerp(snow, 0.54 + patch * 0.42);
    const rut = wheelTracks
      ? (1 - ramp(0.12, 0.77, Math.abs(d - 1.27 + (patch - 0.5) * 0.28))) * path
      : 0;
    c.multiplyScalar(0.86 + 0.26 * patch + 0.14 * big - 0.23 * rut);
    colors.push(c.r, c.g, c.b);
  }
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  const mesh = new T.Mesh(
    geom,
    new T.MeshStandardMaterial({
      map: dirtTexture(rand, biome),
      vertexColors: true,
      roughness: 0.98,
    }),
  );
  mesh.receiveShadow = true;
  scene.add(mesh);
  if (water) {
    const geo = new T.PlaneGeometry(1, 168, 1, 112);
    geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < geo.attributes.position.count; i++) {
      const z = geo.attributes.position.getZ(i),
        edge = waterEdge(z);
      geo.attributes.position.setX(
        i,
        geo.attributes.position.getX(i) < 0 ? edge - channelWidth - 1.7 : edge + 1.7,
      );
    }
    // The land hides this sheet everywhere except the channel.
    const mat = new T.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        tint: { value: new T.Color(biome === 'canyon' ? '#798469' : '#6d948d') },
        skyTint: { value: new T.Color(palettes[weather][1]) },
      },
      vertexShader:
        'varying vec3 wp; void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `varying vec3 wp; uniform float time;uniform vec3 tint,skyTint;void main(){
        vec3 v=normalize(cameraPosition-wp);float fres=pow(1.-clamp(v.y,0.,1.),3.);
        float a=sin(wp.x*2.3+wp.z*1.25+time*1.22+.75*sin(wp.z*.7-time*.3));
        float b=sin(wp.z*5.5+wp.x*.8+time*.91);
        float fleck=smoothstep(.79,1.,a*.57+b*.43);
        vec3 col=mix(tint,skyTint*.73,fres*.82)+vec3(.13,.15,.13)*fleck;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    });
    const river = new T.Mesh(geo, mat);
    river.position.set(0, -0.53, 0);
    scene.add(river);
    return {
      ground,
      waterEdge,
      walkable: (x: number, z: number) => ground(x, z) > -0.46,
      update: (t: number) => {
        mat.uniforms.time.value = t;
      },
    };
  }
  return {
    ground,
    waterEdge: (_z: number) => -1000,
    walkable: (_x: number, _z: number) => true,
    update: (_t: number) => {},
  };
}

function cluster(
  scene: T.Scene,
  geometry: T.BufferGeometry,
  material: T.Material,
  samples: {
    x: number;
    y: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    yaw: number;
    tint?: T.Color;
  }[],
  shadows = false,
) {
  if (!samples.length) {
    geometry.dispose();
    material.dispose();
    return;
  }
  const group = new T.InstancedMesh(geometry, material, samples.length);
  const temp = new T.Object3D();
  samples.forEach((p, i) => {
    temp.position.set(p.x, p.y, p.z);
    temp.rotation.y = p.yaw;
    temp.scale.set(p.sx, p.sy, p.sz);
    temp.updateMatrix();
    group.setMatrixAt(i, temp.matrix);
    if (p.tint) group.setColorAt(i, p.tint);
  });
  group.castShadow = shadows;
  group.receiveShadow = true;
  group.computeBoundingSphere();
  scene.add(group);
}

// Deciduous crowns and desert brush use three intersecting leaf studies.
function treePlate(kind: 'birch' | 'scrub', variant: number, fall: boolean) {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  const rand = trailRandom(1631 + variant * 137);
  const line = (x: number, y: number, xx: number, yy: number, w: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(xx, yy);
    ctx.stroke();
  };
  const leaf = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, rand() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  };
  const trove = fall
    ? ['#898345', '#a19a4b', '#bda758', '#6c743e']
    : ['#48604b', '#65805a', '#799063', '#536d4f'];
  {
    const short = kind === 'scrub',
      forks = short ? 7 : 4,
      bark = short ? '#695b43' : '#b8b2a0';
    for (let j = 0; j < forks; j++) {
      const base = 80 + (j - forks / 2) * 3,
        tx = 24 + rand() * 115,
        height = 14 + rand() * 124;
      line(base, 313, tx, height, short ? 2.8 : 4.5, bark);
      if (!short) {
        for (let n = 0; n < 19; n++) {
          const s = rand();
          const x = T.MathUtils.lerp(base, tx, s),
            y = T.MathUtils.lerp(313, height, s);
          line(x - 1.5, y, x + 1, y + 1.2, 1.1, '#625c53');
        }
      }
      for (let k = 0; k < 21; k++) {
        const u = 0.28 + 0.7 * rand(),
          xx = T.MathUtils.lerp(base, tx, u),
          yy = T.MathUtils.lerp(313, height, u);
        const bx = T.MathUtils.clamp(xx + (rand() - 0.5) * 69, 3, 156),
          by = yy - 10 - rand() * 36;
        line(xx, yy, bx, by, 1.3, '#726e54');
        for (let n = 0; n < 12; n++)
          leaf(
            bx + (rand() - 0.5) * 23,
            by + (rand() - 0.5) * 21,
            1.5 + rand() * 3,
            1.5 + rand() * 3.5,
            trove[(rand() * trove.length) | 0],
          );
      }
    }
  }
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
function crossedPlates(width: number) {
  const p: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3,
      dx = (Math.cos(angle) * width) / 2,
      dz = (Math.sin(angle) * width) / 2,
      k = i * 4;
    p.push(-dx, 0, -dz, dx, 0, dz, dx, 1, dz, -dx, 1, -dz);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function greenery(
  scene: T.Scene,
  biome: Biome,
  weather: Weather,
  rand: () => number,
  ground: Land['ground'],
  waterEdge: (z: number) => number,
  blockers: Blocker[],
  number: number,
) {
  const dry = biome === 'desert' || biome === 'canyon',
    barren = biome === 'alpine',
    settled = biome === 'prairie' || biome === 'suburb';
  const wind = { value: 0 };
  function sway(material: T.Material, amount: number) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = wind;
      shader.vertexShader =
        'uniform float breeze;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float stem = instanceMatrix[3].x*.18 + instanceMatrix[3].z*.29;
          transformed.x += (sin(breeze*1.05+stem) + .33*sin(breeze*2.1+stem*.6)) * position.y * position.y * ${amount.toFixed(4)};
        #endif`,
        );
    };
    material.customProgramCacheKey = () => 'wild-breeze-' + amount;
    return material;
  }
  for (let variant = 0; variant < (barren ? 0 : 4); variant++) {
    const kind = dry
      ? 'scrub'
      : variant === 3 || biome === 'suburb' || biome === 'shore'
        ? 'birch'
        : 'spruce';
    const plantRandom = trailRandom(number * 33 + variant * 17 + 2763);
    const samples: Parameters<typeof cluster>[3] = [],
      farSamples: Parameters<typeof cluster>[3] = [];
    const max = dry ? 150 : settled ? 110 : kind === 'spruce' ? 142 : 130;
    for (let i = 0; i < max; i++) {
      const x = (rand() - 0.5) * 139,
        z = (rand() - 0.5) * 139;
      if (x < waterEdge(z) + 1) continue;
      if (Math.abs(x) < 15 && z > -28 && z < 18) continue;
      if (settled && Math.abs(x) < 23 && z > -39 && z < 23) continue;
      const distant = Math.hypot(x, z) > 41;
      // An opening between two uneven stands frames the far ridge from the starting trail.
      if (
        !dry &&
        !settled &&
        z < -26 &&
        Math.abs(x + 1 + z * 0.07) < 8 - z * 0.047 &&
        rand() < 0.86
      )
        continue;
      const s = dry
        ? 0.65 + rand() * 1.7
        : settled
          ? 5.5 + rand() * 6
          : 2.4 + Math.pow(rand(), 1.27) * (kind === 'spruce' ? 13.7 : 9.9);
      const shade = 0.8 + rand() * 0.35;
      const color = new T.Color(
        shade * (0.96 + rand() * 0.11),
        shade,
        shade * (0.93 + rand() * 0.15),
      );
      const spread = s * (0.79 + rand() * 0.42);
      (distant && kind === 'spruce' ? farSamples : samples).push({
        x,
        y: ground(x, z) - 0.08,
        z,
        sx: spread,
        sy: s,
        sz: spread,
        yaw: rand() * Math.PI,
        tint: color,
      });
    }
    // The close bank frames the view while leaving the walking corridor and props open.
    if (!dry && !barren && !settled && variant < 3)
      for (let i = 0; i < 4; i++) {
        const x = -6.5 - rand() * 5,
          z = -21 + rand() * 32,
          s = 4 + rand() * 7;
        if (x < waterEdge(z) + 1 || (Math.abs(z - 9) < 3 && x > -8)) continue;
        samples.push({
          x,
          y: ground(x, z) - 0.05,
          z,
          sx: s,
          sy: s,
          sz: s,
          yaw: rand() * 6,
          tint: new T.Color(0.83, 0.86, 0.81),
        });
        blockers.push({ x, z, rx: 0.33, rz: 0.33 });
      }
    if (kind === 'spruce') {
      const map = spruceNeedles(plantRandom);
      for (const [isFar, group] of [
        [false, samples],
        [true, farSamples],
      ] as const) {
        const leaves = new T.MeshLambertMaterial({
          map,
          vertexColors: true,
          side: T.DoubleSide,
          alphaTest: isFar ? 0.13 : 0.24,
        });
        cluster(
          scene,
          spruceGeometry(variant, plantRandom, isFar),
          sway(leaves, 0.006),
          group,
          !isFar,
        );
      }
    } else {
      const material = new T.MeshBasicMaterial({
        map: treePlate(kind, variant, weather === 'gold'),
        side: T.DoubleSide,
        alphaTest: 0.34,
      });
      cluster(scene, crossedPlates(kind === 'scrub' ? 1.2 : 0.73), sway(material, 0.014), samples);
    }
  }
  // Individual blades in a tuft share a mesh, and thousands of tufts share one draw.
  const vertices: number[] = [],
    colors: number[] = [];
  for (let blade = 0; blade < 10; blade++) {
    const a = rand() * Math.PI * 2,
      w = 0.015 + rand() * 0.025,
      x = (rand() - 0.5) * 0.44,
      z = (rand() - 0.5) * 0.43,
      h = 0.16 + rand() * 0.34;
    vertices.push(x - w, 0, z, x + w, 0, z, x + Math.cos(a) * 0.13, h, z + Math.sin(a) * 0.13);
    const base = new T.Color(dry ? '#9b8256' : barren ? '#828675' : '#718055'),
      tip = new T.Color(dry ? '#d0af70' : '#b2af78');
    for (const color of [base, base, tip]) colors.push(color.r, color.g, color.b);
  }
  const blades = new T.BufferGeometry();
  blades.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  blades.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  blades.computeVertexNormals();
  const tufts: Parameters<typeof cluster>[3] = [],
    rocks: Parameters<typeof cluster>[3] = [];
  for (let i = 0; i < (barren ? 0 : 4200); i++) {
    const x = (rand() - 0.5) * 67,
      z = (rand() - 0.5) * 77;
    if (x < waterEdge(z) + 0.25) continue;
    const d = Math.abs(x - pathCenter(z, number)),
      scale = 0.5 + rand() * 1.1;
    if (d < 2.1 && rand() > 0.012) continue;
    if ((biome === 'prairie' || biome === 'suburb') && Math.abs(x) < 13 && rand() > 0.33) continue;
    if (dry && rand() > 0.36) continue;
    tufts.push({
      x,
      y: ground(x, z) - 0.02,
      z,
      sx: scale,
      sy: scale * (d < 2.6 ? 0.38 : 1),
      sz: scale,
      yaw: rand() * 6,
    });
  }
  cluster(
    scene,
    blades,
    sway(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 0.23),
    tufts,
  );
  for (let i = 0; i < 540; i++) {
    const x = (rand() - 0.5) * 56,
      z = (rand() - 0.5) * 61,
      s = (0.05 + rand() ** 3 * 0.8) * (barren ? 1.65 : 1);
    if (Math.abs(x) < 3.2 && s > 0.14) continue;
    if (Math.abs(x) < 12 && z > -25 && z < 15 && s > 0.65) continue;
    const tint = new T.Color(dry ? '#a4896b' : barren ? '#637177' : '#7f8273').multiplyScalar(
      0.77 + rand() * 0.44,
    );
    rocks.push({
      x,
      y: ground(x, z) - s * 0.09,
      z,
      sx: s,
      sy: s * (0.36 + rand() * 0.46),
      sz: s * (0.68 + rand() * 0.5),
      yaw: rand() * 6,
      tint,
    });
  }
  cluster(
    scene,
    new T.DodecahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ roughness: 0.97, flatShading: true }),
    rocks,
    true,
  );
  return (t: number) => {
    wind.value = t;
  };
}

// Nearer geology interrupts the distant skyline: the Utah amphitheater and the ice cap
// have opposite contours, even before the player finds their evidence.
function exposedRock(
  scene: T.Scene,
  x: number,
  z: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  kind: 'granite' | 'mesa' | 'ice',
  rand: () => number,
) {
  const points: number[] = [],
    shades: number[] = [],
    triangles: number[] = [];
  const granite = kind === 'granite',
    mesa = kind === 'mesa';
  const n = granite ? 88 : mesa ? 58 : 20,
    levels = granite ? 46 : mesa ? 29 : 12;
  const seed = Math.floor(rand() * 100000),
    phase = rand() * 5;
  const shadow = new T.Color(mesa ? '#946650' : granite ? '#4f606c' : '#669baa');
  const bright = new T.Color(mesa ? '#d8a474' : granite ? '#a2a8aa' : '#e7eee8');
  const snow = new T.Color('#edf5f2'),
    sandstone = new T.Color('#e5bd91'),
    color = new T.Color();
  for (let j = 0; j <= levels; j++) {
    const u = j / levels;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const joint = noise(ca * 7 + u * 1.4, sa * 7 + u * 0.7, seed);
      const grain = noise(ca * 18 + u * 9, sa * 18 - u * 13, seed + 72);
      const column = Math.abs(Math.sin(a * 8 + phase + joint * 1.7 + u));
      const bedding = u * 47 + ca * 0.7 + sa * 0.5;
      const ledge = Math.sin(bedding) * 0.019 + Math.cos(bedding * 0.45) * 0.024;
      const scale = mesa
        ? 1.04 - 0.22 * u - Math.min(0.14, u * 0.7) + ledge
        : granite
          ? (1 - u * 0.45) * (1 - 0.89 * Math.pow(u, 2.1))
          : 1.04 - 0.57 * u - 0.1 * u * u;
      const ridge = 0.78 + joint * 0.24 + column * 0.12 + (grain - 0.5) * 0.05;
      const px = ca * scale * ridge * w,
        pz = sa * scale * ridge * depth;
      const crown = (noise(ca * 2, sa * 2, seed) - 0.49) * (mesa ? 0.06 : 0.125);
      points.push(
        x + px + (granite ? (u * u - 0.25 * u) * w * 0.65 : 0),
        y + h * (u + crown * u + (grain - 0.5) * Math.sin(u * Math.PI) * 0.035),
        z + pz - u * depth * 0.13,
      );
      color.copy(shadow).lerp(bright, 0.1 + joint * 0.34 + grain * 0.25 + column * 0.14);
      if (mesa) {
        color.lerp(sandstone, ramp(0.23, 0.86, Math.sin(bedding)) * (0.22 + grain * 0.29));
        color.multiplyScalar(0.82 + 0.19 * column + 0.13 * joint);
      } else if (granite) {
        // Snow accumulates in narrow gullies and on the summit ledges of the rock face.
        const gully = 1 - column;
        const drift = ramp(0.62, 0.84, gully * 0.43 + joint * 0.28 + u * 0.5 + grain * 0.15);
        color.lerp(snow, Math.max(drift, ramp(0.88, 0.998, u) * (0.75 + grain * 0.25)));
        color.multiplyScalar(0.88 + joint * 0.2 + Math.cos(a + 0.55) * 0.065);
      } else {
        color.lerp(snow, ramp(0.11, 0.94, u + joint * 0.24) * 0.94);
      }
      shades.push(color.r, color.g, color.b);
      if (j < levels) {
        const k = j * n + i,
          b = j * n + ((i + 1) % n);
        triangles.push(k, k + n, b, k + n, b + n, b);
      }
    }
  }
  const top = levels * n;
  for (let i = 1; i < n - 1; i++) triangles.push(top, top + i + 1, top + i);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(shades, 3));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  const face = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }),
  );
  face.receiveShadow = true;
  scene.add(face);
}
function glacierSeams(scene: T.Scene, ground: Land['ground'], seed: number) {
  const random = trailRandom(seed + 4841);
  const vertices: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const lip = new T.Color('#f0f6f6'),
    wall = new T.Color('#91b4c1'),
    deep = new T.Color('#678b9b');
  for (let line = 0; line < 28; line++) {
    const side = line % 2 ? -1 : 1;
    const x0 = side * (7 + random() * 38),
      z0 = 8 - random() * 65;
    const length = 4 + random() * 15,
      phase = random() * 6;
    const width = 0.15 + random() * 0.53;
    let last = -1;
    for (let segment = 0; segment <= 17; segment++) {
      const t = segment / 17,
        envelope = Math.sin(t * Math.PI);
      const x = x0 + t * length * side;
      const z = z0 + t * length * 0.14 + Math.sin(phase + t * 6) * 0.53 + random() * 0.13;
      const current = vertices.length / 3;
      for (const [offset, shade] of [
        [-0.68, lip],
        [-0.33, wall],
        [0.19, deep],
        [0.47, lip],
      ] as const) {
        const cross = z + offset * width * envelope;
        vertices.push(x, ground(x, cross) + 0.045, cross);
        colors.push(shade.r, shade.g, shade.b);
      }
      if (last >= 0) {
        for (let band = 0; band < 3; band++)
          indices.push(
            last + band,
            current + band,
            last + band + 1,
            last + band + 1,
            current + band,
            current + band + 1,
          );
      }
      last = current;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  scene.add(
    new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    ),
  );
}
function terrainDetails(
  scene: T.Scene,
  chapter: Chapter,
  biome: Biome,
  ground: Land['ground'],
  rand: () => number,
) {
  if (biome === 'alpine') {
    glacierSeams(scene, ground, chapter.number);
    // The Thumb rises from a broad glacier and an irregular granite buttress.
    exposedRock(scene, -13, -86, -4, 19, 24, 18, 'granite', rand);
    exposedRock(scene, 18, -95, -5, 30, 30, 22, 'granite', rand);
    exposedRock(scene, 4, -86, -4, 13.5, 48, 17, 'granite', rand);
    for (let i = 0; i < 13; i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (14 + rand() * 19),
        z = -43 + rand() * 47;
      exposedRock(
        scene,
        x,
        z,
        ground(x, z) - 0.5,
        1.1 + rand() * 2.8,
        1.2 + rand() * 2.8,
        0.95 + rand() * 1.3,
        'ice',
        rand,
      );
    }
  }
  if (biome === 'canyon' || biome === 'desert') {
    const near = biome === 'canyon';
    for (let i = 0; i < (near ? 13 : 6); i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (near ? 20 + rand() * 22 : 34 + rand() * 30),
        z = -63 + rand() * 73;
      exposedRock(
        scene,
        x,
        z,
        ground(x, z) - 1,
        6 + rand() * 12,
        near ? 9 + rand() * 15 : 7 + rand() * 12,
        7 + rand() * 11,
        'mesa',
        rand,
      );
    }
  }
  // The grain's regular planted rows recede to the horizon around the Carthage elevators.
  if (biome === 'prairie') {
    const rows: Parameters<typeof cluster>[3] = [];
    for (let i = 0; i < 95; i++) {
      const x = -68 + i * 1.44,
        z = -41;
      rows.push({
        x,
        y: ground(x, z) + 0.05,
        z,
        sx: 0.18,
        sy: 0.07,
        sz: 19,
        yaw: -0.04,
        tint: new T.Color(i % 3 === 0 ? '#b5a063' : '#a99a64'),
      });
    }
    cluster(scene, new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), rows);
  }
  if (
    chapter.number === 1 ||
    chapter.number === 12 ||
    chapter.number === 10 ||
    chapter.number === 5
  ) {
    const wires: number[] = [];
    const posts: Parameters<typeof cluster>[3] = [],
      braces: Parameters<typeof cluster>[3] = [];
    const offset = chapter.number === 1 ? -10.8 : -13.4;
    for (let i = 0; i < 7; i++) {
      const z = 24 - i * 14,
        x = offset - Math.sin(i * 0.17) * 3,
        y = ground(x, z),
        h = 6.1 + Math.sin(i * 0.9) * 0.18;
      posts.push({ x, y: y + h / 2, z, sx: 0.145, sy: h, sz: 0.15, yaw: 0.12 });
      braces.push({ x, y: y + h - 0.3, z, sx: 2.35, sy: 0.13, sz: 0.13, yaw: 0.08 });
      if (i === 6) continue;
      const nx = offset - Math.sin((i + 1) * 0.17) * 3,
        nz = z - 14,
        ny = ground(nx, nz) + 6.1 + Math.sin((i + 1) * 0.9) * 0.18;
      for (const side of [-0.82, 0.82])
        for (let seg = 0; seg < 6; seg++) {
          for (const s of [seg / 6, (seg + 1) / 6])
            wires.push(
              T.MathUtils.lerp(x, nx, s) + side,
              T.MathUtils.lerp(y + h, ny, s) - 0.21 - Math.sin(s * Math.PI) * 0.46,
              T.MathUtils.lerp(z, nz, s),
            );
        }
    }
    cluster(scene, new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: '#797360' }), [
      ...posts,
      ...braces,
    ]);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(wires, 3));
    scene.add(
      new T.LineSegments(
        geometry,
        new T.LineBasicMaterial({ color: '#656d62', transparent: true, opacity: 0.72 }),
      ),
    );
  }
}
function atmosphere(scene: T.Scene, weather: Weather, rand: () => number) {
  const wet = weather === 'rain',
    snow = weather === 'frost',
    dim = weather === 'dusk';
  const geometry = new T.BufferGeometry(),
    count = wet ? 94 : snow ? 63 : 24,
    positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * 30;
    positions[i * 3 + 1] = 0.6 + rand() * 12;
    positions[i * 3 + 2] = (rand() - 0.5) * 33 - 4;
  }
  const initial = positions.slice();
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
  const material = new T.PointsMaterial({
    color: snow ? '#f4f1d8' : dim ? '#f4cc80' : '#c6c8af',
    size: snow ? 0.047 : wet ? 0.027 : 0.034,
    transparent: true,
    opacity: wet ? 0.38 : dim ? 0.51 : 0.35,
    depthWrite: false,
  });
  const motes = new T.Points(geometry, material);
  motes.frustumCulled = false;
  scene.add(motes);
  return (t: number) => {
    for (let i = 0; i < count; i++) {
      const k = i * 3,
        phase = initial[k + 1] + i;
      positions[k] = initial[k] + Math.sin(t * (wet ? 0.45 : 0.31) + phase) * 0.49;
      positions[k + 1] =
        wet || snow
          ? 12 - ((12 - initial[k + 1] + t * (wet ? 6 : 0.38)) % 12)
          : initial[k + 1] + Math.sin(t * 0.39 + phase) * 0.28;
      positions[k + 2] = initial[k + 2] + Math.sin(t * 0.14 + phase) * 0.24;
    }
    geometry.attributes.position.needsUpdate = true;
  };
}

export function buildTrailTerrain(scene: T.Scene, chapter: Chapter, shadows: boolean): Land {
  const [biome, weather] = settings[chapter.number - 1] ?? settings[0],
    palette = palettes[weather],
    seed = chapter.number * 247 + 11,
    rand = trailRandom(seed);
  const direction = new T.Vector3(
    weather === 'spring' || weather === 'cloud' ? -0.83 : weather === 'dusk' ? -0.61 : 0.58,
    weather === 'gold' || weather === 'dusk' ? 0.28 : weather === 'spring' ? 0.54 : 0.68,
    weather === 'spring' ? 0.64 : weather === 'cloud' ? 0.31 : -0.91,
  ).normalize();
  scene.background = new T.Color(palette[1]);
  scene.fog = new T.FogExp2(
    palette[3],
    weather === 'rain'
      ? 0.0125
      : weather === 'cloud'
        ? 0.0095
        : weather === 'frost'
          ? 0.0056
          : 0.0052,
  );
  const sky = addSky(
    scene,
    direction,
    palette,
    chapter.number,
    weather === 'rain' || weather === 'cloud',
  );
  const hemi = new T.HemisphereLight(
    '#e0efff',
    biome === 'desert' ? '#c19a76' : biome === 'alpine' ? '#cedde8' : '#b6a990',
    1.72,
  );
  scene.add(hemi);
  const sun = new T.DirectionalLight(
    palette[4],
    weather === 'rain' ? 1.5 : weather === 'cloud' ? 2.05 : 2.7,
  );
  sun.position.copy(direction).multiplyScalar(49);
  sun.target.position.set(0, 0, -5);
  scene.add(sun, sun.target);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 27;
  sun.shadow.camera.bottom = -24;
  sun.shadow.camera.far = 95;
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00024;
  horizon(scene, biome, seed);
  const base = surface(scene, biome, weather, chapter, rand);
  const blockers: Blocker[] = [];
  const wind = greenery(
    scene,
    biome,
    weather,
    rand,
    base.ground,
    base.waterEdge,
    blockers,
    chapter.number,
  );
  terrainDetails(scene, chapter, biome, base.ground, rand);
  const particles = atmosphere(scene, weather, rand);
  return {
    ground: base.ground,
    walkable: base.walkable,
    blockers,
    update: (t: number) => {
      sky(t);
      base.update(t);
      wind(t);
      particles(t);
    },
  };
}
