import { Workshop } from './modelcraft';
import * as T from 'three';
import { bus, datsun, person, pickup, tent, travelTrailer } from './period-models';
import type { Chapter } from './types';
const wood = '#8b795c',
  steel = '#78877d',
  shadow = '#464e44',
  pine = '#73644f';
export function sack(w: Workshop, x: number, z: number, y = 0) {
  w.round('#bbac84', [x, y + 0.185, z], [0.7, 0.4, 0.43], 'cloth');
  w.rod('#88795a', [x - 0.25, y + 0.22, z + 0.18], [x + 0.25, y + 0.22, z + 0.18], 0.012, 'cloth');
  w.round('#ac9973', [x + 0.31, y + 0.2, z], [0.16, 0.11, 0.23], 'cloth');
}
function crate(w: Workshop, x: number, z: number, y = 0) {
  w.at([x, y, z], [0, 0.11, 0], () => {
    w.box('#6a6654', [0, 0.25, 0], [0.8, 0.47, 0.58], 'timber');
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        w.box(
          j % 2 ? wood : '#97856a',
          [0, 0.095 + j * 0.161, s * 0.304],
          [0.91, 0.14, 0.045],
          'timber',
        );
      for (const side of [-1, 1])
        w.box('#7b6d52', [side * 0.42, 0.26, s * 0.34], [0.074, 0.53, 0.046], 'timber');
    }
  });
}
function fence(w: Workshop, width: number) {
  for (const x of [-width / 2, 0, width / 2]) {
    w.rod('#796e54', [x, 0, 0], [x + 0.025, 1.19, 0.04], 0.069, 'timber', 0.058);
  }
  for (const y of [0.4, 0.82])
    w.rod(
      '#998764',
      [-width / 2 - 0.12, y, 0],
      [width / 2 + 0.12, y + 0.018, 0.05],
      0.063,
      'timber',
      0.054,
    );
}
export function grain(w: Workshop) {
  const shell = '#acaa91',
    trim = '#80795f';
  // Prairie headhouse with hoist gallery, corrugated steel bins and elevator leg.
  w.box('#8b8a74', [0, 0.15, 0], [3.62, 0.3, 3.12], 'stone');
  w.block(
    shell,
    [
      [-1.65, 0.29],
      [-1.65, 4.87],
      [-0.86, 5.65],
      [0.88, 5.65],
      [1.66, 4.87],
      [1.66, 0.29],
    ],
    2.77,
    'timber',
  );
  w.box('#aba690', [0.02, 5.66, 0], [1.66, 1.56, 2.31], 'timber');
  for (const s of [-1, 1]) {
    w.box('#738075', [s * 0.5, 6.49, 0], [1.14, 0.11, 2.63], 'iron', [0, 0, s * -0.29]);
    w.box(trim, [s * 1.27, 5.28, 0], [1.27, 0.1, 3.01], 'iron', [0, 0, s * -0.76]);
  }
  for (let i = 0; i < 19; i++)
    w.box(
      i % 4 === 0 ? '#928e77' : '#a09d85',
      [-1.58 + i * 0.177, 2.53, 1.397],
      [0.018, 4.47, 0.026],
      'timber',
    );
  w.box('#626e63', [0, 2.11, 1.42], [2.32, 3.02, 0.08], 'timber');
  w.box('#a6a38a', [0, 2.05, 1.478], [2.09, 2.84, 0.035], 'iron');
  for (let i = 0; i < 10; i++)
    w.box('#888f7c', [0, 0.8 + i * 0.27, 1.501], [2.06, 0.026, 0.016], 'iron');
  w.box('#ded6b3', [0, 4.1, 1.43], [2.75, 0.55, 0.05], 'timber');
  w.letters('CARTHAGE', '#555b49', 0, 4.1, 1.468, 0.076);
  for (const x of [-0.48, 0, 0.48]) {
    w.box('#736f5d', [x, 5.9, 1.177], [0.4, 0.45, 0.057], 'timber');
    w.box('#52645e', [x, 5.9, 1.215], [0.31, 0.34, 0.03], 'glass');
  }
  for (const x of [-2.8, -4.65]) {
    w.cyl('#acafa2', [x, 1.98, -0.14], 0.92, 0.92, 3.96, 'iron', [0, 0, 0], 28);
    w.cyl('#9ea395', [x, 4.19, -0.14], 0.055, 0.955, 0.46, 'iron', [0, 0, 0], 28);
    w.cyl('#717b6e', [x, 4.45, -0.14], 0.13, 0.16, 0.09, 'iron');
    for (let y = 0.35; y < 3.94; y += 0.29)
      w.cyl('#929b8e', [x, y, -0.14], 0.934, 0.934, 0.025, 'iron', [0, 0, 0], 28);
    w.rod('#979783', [0.1, 5.99, -0.49], [x, 4.41, -0.14], 0.071, 'iron');
  }
  for (const x of [1.71, 1.99]) w.rod(steel, [x, 0.21, 1.37], [x, 5.23, 1.37], 0.028);
  for (let y = 0.34; y < 5.17; y += 0.32) w.rod(steel, [1.71, y, 1.37], [1.99, y, 1.37], 0.02);
  crate(w, 2.48, 1.33);
  sack(w, 2.43, 0.55);
  sack(w, 3.05, 0.66);
  sack(w, 2.71, 0.61, 0.26);
}
function chair(w: Workshop) {
  w.box('#927c5a', [0, 0.46, 0], [0.5, 0.065, 0.49], 'timber');
  for (const x of [-0.195, 0.195])
    for (const z of [-0.19, 0.19])
      w.rod(wood, [x * 1.14, 0.01, z * 1.14], [x, z < 0 ? 0.96 : 0.46, z], 0.03, 'timber');
  w.box(wood, [0, 0.83, -0.2], [0.47, 0.17, 0.04], 'timber');
  w.box(wood, [0, 0.63, -0.2], [0.47, 0.061, 0.04], 'timber');
}
function table(w: Workshop, width = 1.8) {
  w.box('#af926a', [0, 0.83, 0], [width, 0.08, 0.85], 'timber');
  for (const x of [-width / 2 + 0.09, width / 2 - 0.09])
    for (const z of [-0.34, 0.34]) w.box(wood, [x, 0.41, z], [0.08, 0.82, 0.08], 'timber');
}
function dog(w: Workshop) {
  const fur = '#514532',
    muzzle = '#857456';
  w.round(fur, [0, 0.48, 0], [0.35, 0.44, 0.72], 'cloth');
  w.round(fur, [0, 0.57, 0.27], [0.32, 0.46, 0.34], 'cloth');
  for (const s of [-1, 1])
    for (const z of [-0.26, 0.26]) {
      w.rod(fur, [s * 0.13, 0.42, z], [s * 0.15, 0.07, z + 0.036], 0.07, 'cloth', 0.046);
      w.round(muzzle, [s * 0.15, 0.06, z + 0.085], [0.11, 0.09, 0.15], 'cloth');
    }
  w.round(fur, [0, 0.8, 0.35], [0.35, 0.32, 0.36], 'cloth');
  w.round(muzzle, [0, 0.75, 0.56], [0.2, 0.16, 0.25], 'cloth');
  w.round('#302f28', [0, 0.78, 0.672], [0.13, 0.082, 0.066], 'leather');
  for (const s of [-1, 1]) {
    w.round('#41382b', [s * 0.157, 0.77, 0.3], [0.103, 0.255, 0.16], 'leather', [0, 0, s * 0.2]);
    w.round('#332a20', [s * 0.086, 0.83, 0.51], [0.042, 0.04, 0.025], 'glass');
  }
  w.tube(
    fur,
    [
      [0, 0.58, -0.3],
      [0.07, 0.57, -0.53],
      [0.14, 0.64, -0.66],
    ],
    0.047,
    'cloth',
  );
}
export { dog };
function interior(w: Workshop, chapter: number) {
  const olive = chapter === 13 ? '#8c9c96' : chapter === 7 ? '#a9a184' : '#9da293';
  // A cross-section of an ordinary kitchen / living room with visible joists, a deep sill and lamps.
  const width = 6.5;
  w.box('#736b56', [0, 0.07, -0.34], [width, 0.14, 3.3], 'timber');
  for (let j = 0; j < 15; j++)
    w.box(
      j % 3 === 0 ? '#a59172' : '#99896e',
      [-3.06 + j * 0.435, 0.152, -0.34],
      [0.42, 0.043, 3.28],
      'timber',
    );
  w.box(olive, [0, 1.56, -1.96], [width, 2.8, 0.14], 'paint');
  w.box(olive, [-3.18, 1.56, -0.77], [0.14, 2.8, 2.51]);
  for (const y of [0.24, 2.89]) {
    w.box('#cdcab0', [0, y, -1.86], [width, 0.11, 0.11], 'timber');
    w.box('#c6c1a8', [-3.08, y, -0.75], [0.13, 0.11, 2.39], 'timber');
  }
  w.box('#666b58', [-0.42, 1.86, -1.84], [1.99, 1.31, 0.12], 'timber');
  w.box('#9eb5b1', [-0.42, 1.86, -1.74], [1.83, 1.15, 0.1], 'glass');
  w.box('#d6d2b9', [-0.42, 1.86, -1.66], [0.058, 1.17, 0.08], 'timber');
  w.box('#d6d2b9', [-0.42, 1.86, -1.66], [1.84, 0.058, 0.08], 'timber');
  w.box('#c5b899', [-0.42, 1.2, -1.7], [2.09, 0.083, 0.33], 'timber');
  for (const x of [-1.47, 0.63]) {
    for (let i = 0; i < 4; i++)
      w.round(
        i % 2 === 0 ? '#afb09a' : '#c2bc9c',
        [x + i * 0.071, 1.9, -1.56],
        [0.123, 1.5, 0.136],
        'cloth',
      );
  }
  for (let i = 0; i < 3; i++) {
    const x = 1.14 + i * 0.61;
    w.box('#695640', [x, 1.94 + (i % 2) * 0.19, -1.83], [0.47, 0.64, 0.08], 'timber');
    w.box('#e7dcc0', [x, 1.94 + (i % 2) * 0.19, -1.77], [0.389, 0.55, 0.05], 'paper');
    w.box('#748073', [x, 1.94 + (i % 2) * 0.19, -1.73], [0.29, 0.38, 0.03], 'paint');
  }
  w.at([0.05, 0.17, -0.02], [0, -0.07, 0], () => table(w, 2.34));
  for (const [x, z, angle] of [
    [-1.32, 0.07, -1.55],
    [1.44, 0.11, 1.55],
    [0.37, -0.86, 0],
  ])
    w.at([x, 0.17, z], [0, angle, 0], () => chair(w));
  w.cyl('#c8b490', [2.37, 0.98, -1.18], 0.19, 0.23, 0.09, 'timber');
  w.rod('#7c715a', [2.37, 1.0, -1.18], [2.37, 1.57, -1.18], 0.036);
  w.cyl('#dccc9e', [2.37, 1.73, -1.18], 0.18, 0.32, 0.44, 'cloth');
  w.box('#978265', [2.37, 0.91, -1.18], [0.94, 0.09, 0.78], 'timber');
  for (const s of [-1, 1])
    w.box(wood, [2.37 + 0.36 * s, 0.54, -1.18], [0.071, 0.72, 0.57], 'timber');
  if (chapter === 7) {
    for (const x of [-0.65, 0.65]) {
      w.cyl('#c3b692', [x, 1.055, 0.08], 0.21, 0.17, 0.028, 'paper');
      w.round('#916b57', [x, 1.15, 0.08], [0.32, 0.19, 0.32]);
    }
    w.at([-2.14, 0.18, 0.72], [0, 0.56, 0], () => person(w, '#918e72', '#565f5b', 'lean', false));
  }
  if (chapter === 11) {
    w.at([-2.0, 0.17, 0.37], [0, 0.33, 0], () => person(w, '#9d917c', '#54616a', 'lean', false));
    w.round('#8f866a', [0.27, 1.09, 0.05], [0.5, 0.15, 0.27], 'cloth');
  }
  if (chapter === 12) {
    scope(w, 0.15, 0.15, 0.68);
    w.at([-2.54, 0.16, 0.32], [0, 0.27, 0], () => person(w, '#78898c', '#5e6160', 'stand', false));
  }
  if (chapter === 13) {
    w.at([0.09, 0.18, 1.01], [0, -0.77, 0], () => dog(w));
    for (let i = 0; i < 5; i++) {
      w.box('#e1d8b7', [(i - 2) * 0.28, 1.05, 0.02 + (i % 2) * 0.13], [0.3, 0.016, 0.25], 'paper', [
        0,
        0.18 * i,
        0,
      ]);
      w.box(
        '#6f7970',
        [(i - 2) * 0.28, 1.064, 0.02 + (i % 2) * 0.13],
        [0.23, 0.013, 0.17],
        'glass',
        [0, 0.18 * i, 0],
      );
    }
  }
}
export function scope(w: Workshop, x = 0, y = 0, z = 0) {
  w.at([x, y, z], [0, 0.18, 0], () => {
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      w.rod(
        '#937c55',
        [Math.sin(a) * 0.45, 0.01, Math.cos(a) * 0.45],
        [0, 1.07, 0],
        0.024,
        'timber',
        0.04,
      );
    }
    w.round('#3d4641', [0, 1.08, 0], [0.13, 0.14, 0.14], 'iron');
    w.rod('#b2b4a4', [-0.45, 1.19, 0], [0.46, 1.56, 0], 0.075, 'iron', 0.099);
    w.rod('#3d4946', [0.4, 1.54, 0], [0.51, 1.58, 0], 0.105, 'rubber', 0.104);
    w.rod('#819ca2', [0.506, 1.578, 0], [0.526, 1.586, 0], 0.084, 'glass');
    w.rod('#343a34', [-0.58, 1.14, 0], [-0.42, 1.2, 0], 0.037, 'rubber');
  });
}
function leanTo(w: Workshop) {
  for (const s of [-1, 1])
    w.rod('#817658', [s * 1.5, 0.05, 0.86], [s * 1.35, 1.86, 0.63], 0.061, 'timber');
  w.rod(wood, [-1.5, 1.84, 0.62], [1.5, 1.84, 0.62], 0.077, 'timber');
  for (let i = 0; i < 18; i++) {
    const x = -1.42 + i * 0.165;
    w.rod(
      i % 3 === 0 ? '#908469' : '#6d7055',
      [x, 0.1, -1.21],
      [x, 1.88, 0.66],
      0.093,
      'timber',
      0.067,
    );
  }
  w.box('#6e6a4e', [0, 0.12, -0.18], [2.46, 0.15, 1.43], 'cloth');
}
export { leanTo };
function supplyCamp(w: Workshop, chapter: number) {
  w.at([0.38, 0, -0.22], [0, 0.27, 0], () => tent(w, chapter === 15));
  crate(w, -1.88, 0.44);
  crate(w, -2.61, 0.17);
  sack(w, -2.21, -0.62);
  w.tube(
    '#b39a71',
    [
      [-1.06, 0.08, 1.18],
      [-1.36, 0.08, 1.36],
      [-1.59, 0.09, 1.22],
      [-1.5, 0.1, 1.0],
      [-1.12, 0.08, 1.1],
      [-0.92, 0.07, 1.51],
    ],
    0.022,
    'cloth',
  );
  w.cyl('#7e887d', [1.93, 0.26, 0.39], 0.21, 0.2, 0.48, 'iron');
  w.cyl('#aaa58d', [1.93, 0.51, 0.39], 0.22, 0.22, 0.04, 'iron');
}
function sandCorral(w: Workshop) {
  for (const [x, z, r] of [
    [-1.97, -0.3, 1.57],
    [0, -1.62, 0],
    [2.05, -0.3, 1.57],
  ])
    w.at([x, 0, z], [0, r, 0], () => fence(w, 3.05));
  w.at([-0.52, 0.01, -0.2], [0, -0.54, 0], () => burro(w));
  w.at([0.93, 0.01, -0.56], [0, 0.53, 0], () => burro(w), 0.9);
}
export function burro(w: Workshop) {
  const fur = '#92816b',
    hoof = '#4f4d43';
  w.round(fur, [0, 0.91, 0], [0.5, 0.64, 1.07], 'cloth');
  for (const s of [-1, 1])
    for (const z of [-0.34, 0.35]) {
      w.rod(fur, [s * 0.16, 0.86, z], [s * 0.17, 0.37, z + 0.04], 0.077, 'cloth', 0.05);
      w.rod(
        '#ab9b82',
        [s * 0.17, 0.39, z + 0.04],
        [s * 0.18, 0.1, z + 0.006],
        0.052,
        'cloth',
        0.043,
      );
      w.round(hoof, [s * 0.18, 0.064, z + 0.05], [0.13, 0.11, 0.18], 'rubber');
    }
  w.rod(fur, [0, 1.04, 0.37], [0, 1.51, 0.53], 0.16, 'cloth', 0.115);
  w.round(fur, [0, 1.51, 0.62], [0.27, 0.31, 0.37], 'cloth', [-0.23, 0, 0]);
  w.round('#c1b69c', [0, 1.41, 0.79], [0.24, 0.2, 0.23], 'cloth');
  w.tube(
    '#655d4d',
    [
      [0, 1.12, -0.48],
      [0.015, 0.85, -0.62],
      [0.04, 0.57, -0.64],
    ],
    0.033,
    'cloth',
  );
  for (const s of [-1, 1]) {
    w.round(fur, [s * 0.079, 1.72, 0.51], [0.09, 0.36, 0.105], 'cloth', [0.2, 0, -s * 0.17]);
    w.round('#7e6c60', [s * 0.082, 1.75, 0.55], [0.049, 0.23, 0.045], 'skin', [0.2, 0, -s * 0.17]);
    w.round('#3f4039', [s * 0.117, 1.55, 0.699], [0.037, 0.031, 0.03], 'glass');
  }
}
function crossing(w: Workshop) {
  for (const s of [-1, 1]) {
    w.rod('#84795e', [s * 0.78, 0, 0.12], [s * 0.62, 2.39, 0.12], 0.095, 'timber');
    w.rod('#88795a', [s * 0.77, 0, -1.1], [s * 0.62, 2.39, -0.48], 0.09, 'timber');
    w.rod(steel, [s * 0.6, 2.28, -0.41], [s * 0.6, 2.28, 0.27], 0.048);
  }
  w.box('#8e8167', [0, 2.34, -0.12], [1.8, 0.19, 0.28], 'timber');
  w.tube(
    '#636b62',
    [
      [0.13, 2.46, -0.16],
      [1.6, 2.05, -0.18],
      [3.45, 2.0, -0.21],
      [5.18, 2.2, -0.26],
    ],
    0.025,
  );
  w.rod(wood, [5.23, 0, -0.25], [5.23, 2.27, -0.25], 0.081, 'timber');
  w.box('#737b6d', [1.57, 0.78, -0.11], [0.93, 0.062, 0.61], 'iron');
  for (const x of [1.14, 2.01])
    for (const z of [-0.39, 0.18]) w.rod(steel, [x, 0.8, z], [x, 1.27, z], 0.025);
  for (const z of [-0.39, 0.18]) w.rod(steel, [1.12, 1.28, z], [2.04, 1.28, z], 0.026);
  w.rod(steel, [1.14, 1.24, -0.11], [1.63, 2.11, -0.17], 0.025);
  w.rod(steel, [2.01, 1.24, -0.11], [1.63, 2.11, -0.17], 0.025);
}
function radioOffice(w: Workshop) {
  w.box('#777968', [0, 0.13, -0.2], [5.72, 0.26, 2.97], 'stone');
  w.box('#aaa68f', [0, 1.45, -1.58], [5.7, 2.54, 0.17]);
  w.box(wood, [0, 2.73, -1.56], [5.88, 0.19, 0.29], 'timber');
  for (const x of [-1.54, -0.53, 0.5]) {
    w.box('#58635e', [x, 1.96, -1.46], [0.94, 0.89, 0.06], 'timber');
    w.box('#7e9492', [x, 1.96, -1.41], [0.8, 0.73, 0.04], 'glass');
  }
  w.at([0, 0.26, -0.16], [0, 0, 0], () => table(w, 2.5));
  w.at([1.6, 0.27, -0.12], [0, 1.2, 0], () => chair(w));
  w.box('#c8c6ad', [-0.54, 1.28, -0.16], [0.65, 0.38, 0.47]);
  w.box('#515c54', [-0.54, 1.39, 0.09], [0.49, 0.19, 0.038], 'glass');
  w.box('#c7c2a7', [0.34, 1.17, 0.07], [0.66, 0.14, 0.41]);
  w.box('#726e5a', [0.34, 1.26, 0.07], [0.51, 0.038, 0.28], 'rubber');
  w.box('#e7dfc4', [0.59, 1.19, 0.32], [0.37, 0.018, 0.39], 'paper');
  w.at([-2.08, 0.26, 0.07], [0, 0.43, 0], () => person(w, '#8b9685', '#555d58', 'lean', false));
}
function market(w: Workshop) {
  w.at([0.21, 0, -1.0], [0, -0.04, 0], () => travelTrailer(w));
  w.at([0.4, 0.01, 1.17], [0, 0.06, 0], () => {
    table(w, 2.53);
    for (let j = 0; j < 15; j++) {
      const x = -1.02 + (j % 6) * 0.36,
        z = -0.16 + Math.floor(j / 6) * 0.18,
        y = 0.902 + (j % 2) * 0.016;
      w.box(
        ['#975e47', '#8e9876', '#6c8384', '#ba996d'][j % 4],
        [x, y, z],
        [0.28, 0.066, 0.35],
        'cloth',
        [0, j * 0.14, 0],
      );
    }
    for (const x of [-1.38, 1.38]) w.rod(wood, [x, 0, -0.45], [x, 2.35, -0.45], 0.035, 'timber');
    w.box('#bba47e', [0, 2.29, -0.08], [3.27, 0.06, 1.27], 'cloth', [0.13, 0, 0]);
  });
}

export function createSetpiece(ch: Chapter) {
  const w = new Workshop(true);
  switch (ch.number) {
    case 1:
      pickup(w);
      w.at([-1.85, 0, 1.53], [0, 0.68, 0], () => person(w, '#86775d', '#58646b', 'lean'));
      break;
    case 2:
    case 16:
    case 18:
    case 19:
      bus(w, ch.number);
      if (ch.number === 19) {
        w.at([1.74, 0, 1.79], [0, -2.7, 0], () => person(w, '#a3917b', '#616967', 'stand', false));
        w.at(
          [0.98, 0, 1.91],
          [0, 2.99, 0],
          () => person(w, '#74817b', '#6c6556', 'lean', false),
          0.92,
        );
      }
      if (ch.number === 16) {
        w.at([-0.15, 0, 1.97], [0, 0.08, 0], () => crate(w, 0, 0));
        sack(w, 0.19, 2.55);
      }
      break;
    case 3:
      grain(w);
      w.at([2.58, 0, 2.13], [0, -0.58, 0], () => person(w, '#858469', '#5e7172', 'stand'));
      break;
    case 4:
      datsun(w);
      w.at([-2.91, 0, -0.55], [0, -0.23, 0], () => fence(w, 1.86));
      break;
    case 5:
      market(w);
      break;
    case 6:
      travelTrailer(w);
      w.at([-2.42, 0, 1.47], [0, 0.8, 0], () => chair(w));
      w.at([0.88, 0, 1.53], [0, 0.03, 0], () => table(w, 1.29));
      w.round('#a47852', [0.71, 0.92, 1.58], [0.7, 0.11, 0.34], 'leather');
      break;
    case 7:
    case 11:
    case 12:
    case 13:
      interior(w, ch.number);
      break;
    case 8:
      leanTo(w);
      crate(w, -2.09, 0.22);
      break;
    case 9:
      sandCorral(w);
      break;
    case 10:
      radioOffice(w);
      break;
    case 14:
    case 15:
      supplyCamp(w, ch.number);
      break;
    case 17:
      crossing(w);
      w.at([-1.44, 0, 0.12], [0, -0.38, 0], () => person(w, '#825b45', '#566561', 'stand'));
      break;
  }
  const model = w.finish(ch.title);
  const moving: T.Object3D[] = [];
  model.traverse((n) => {
    if (n.name === 'witness-head' || n.name === 'loose-paper' || n.name === 'camp-tie')
      moving.push(n);
  });
  performances.set(model, { moving, time: 0 });
  return model;
}

const performances = new WeakMap<T.Group, { moving: T.Object3D[]; time: number }>();
const witnessTarget = new T.Vector3();
export function updateSetpiece(
  group: T.Group,
  elapsed: number,
  playerX: number,
  playerZ: number,
  reducedMotion: boolean,
) {
  const scene = performances.get(group);
  if (!scene || !scene.moving.length) return;
  const dt = Math.min(0.1, Math.max(0.001, elapsed - scene.time));
  scene.time = elapsed;
  scene.moving.forEach((node, i) => {
    if (reducedMotion) {
      node.rotation.set(0, 0, 0);
      return;
    }
    const t = elapsed + i * 3.2;
    if (node.name === 'witness-head' && node.parent) {
      // When approached from the front a witness glances up, then goes back to the scene.
      const target = node.parent.worldToLocal(
        witnessTarget.set(playerX, node.parent.getWorldPosition(witnessTarget).y, playerZ),
      );
      const angle = Math.atan2(target.x, target.z);
      const close = T.MathUtils.smoothstep(9 - Math.hypot(target.x, target.z), 0, 5);
      const glance = Math.abs(angle) < 1.76 ? Math.min(0.67, Math.max(-0.67, angle)) * close : 0;
      const ease = 1 - Math.exp(-dt * 2.8);
      node.rotation.y += (glance + Math.sin(t * 0.31) * 0.063 - node.rotation.y) * ease;
      node.rotation.x +=
        (0.026 * Math.sin(t * 0.78) + 0.058 * (1 - close) - node.rotation.x) * ease;
    } else {
      const gust = 0.45 + 0.55 * Math.pow(Math.sin(t * 0.66) * 0.5 + 0.5, 2);
      node.rotation.x = gust * Math.sin(t * 2.42) * 0.16;
      node.rotation.z = gust * Math.sin(t * 1.63) * 0.08;
    }
  });
}

type TireLayout = { front: number; back: number; track: number; body: number; breadth: number };
const pickupTires = { front: -1.71, back: 1.76, track: 0.87, body: 2.94, breadth: 1.3 };
const busTires = { front: -2.96, back: 2.7, track: 1.07, body: 4.65, breadth: 1.58 };

/** A static, translucent contact pass works even when mobile or software GL disables shadow maps. */
export function createGroundShadows(
  chapter: Chapter,
  set: T.Group,
  stations: readonly T.Group[],
  ground: (x: number, z: number) => number,
) {
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const point = new T.Vector3();
  // Land is a one-metre triangular grid. Sample its rendered plane between vertices so tight
  // contact shadows neither flicker through the trail nor sit above the ground on an incline.
  function surfaceY(x: number, z: number) {
    const gx = Math.floor(x),
      gz = Math.floor(z),
      u = x - gx,
      v = z - gz;
    const b = ground(gx + 1, gz),
      c = ground(gx, gz + 1);
    return u + v <= 1
      ? (1 - u - v) * ground(gx, gz) + u * b + v * c
      : (u + v - 1) * ground(gx + 1, gz + 1) + (1 - v) * b + (1 - u) * c;
  }
  function stamp(
    anchor: T.Object3D,
    x: number,
    z: number,
    rx: number,
    rz: number,
    opacity: number,
    shape = 0.84,
  ) {
    const base = positions.length / 3,
      sectors = 24,
      rings = Math.max(5, Math.ceil(Math.max(rx, rz) / 0.45));
    const mat = anchor.matrixWorld;
    for (let j = 0; j <= rings; j++) {
      const radius = j / rings;
      const a = opacity * (1 - T.MathUtils.smoothstep(radius, 0.28, 1));
      for (let i = 0; i < sectors; i++) {
        const angle = (i * Math.PI * 2) / sectors,
          dx = Math.cos(angle),
          dz = Math.sin(angle);
        point
          .set(
            x + Math.sign(dx) * Math.pow(Math.abs(dx), shape) * rx * radius,
            0,
            z + Math.sign(dz) * Math.pow(Math.abs(dz), shape) * rz * radius,
          )
          .applyMatrix4(mat);
        positions.push(point.x, surfaceY(point.x, point.z) + 0.012, point.z);
        colors.push(1, 1, 1, a);
        if (j) {
          const prev = base + (j - 1) * sectors + i,
            next = base + (j - 1) * sectors + ((i + 1) % sectors);
          indices.push(prev, prev + sectors, next + sectors, prev, next + sectors, next);
        }
      }
    }
  }
  function feet(x: number, z: number) {
    stamp(set, x, z, 0.43, 0.37, 0.44);
    for (const side of [-1, 1]) stamp(set, x + side * 0.1, z + 0.05, 0.13, 0.21, 0.44);
  }
  set.updateWorldMatrix(true, true);
  let wheels: TireLayout | undefined;
  if (chapter.number === 1) wheels = pickupTires;
  if ([2, 16, 18, 19].includes(chapter.number)) wheels = busTires;
  if (chapter.number === 4)
    wheels = { front: -1.32, back: 1.18, track: 0.71, body: 2.28, breadth: 1.1 };
  if (wheels) {
    // Seat the rigid vehicle on the plane through its actual four contact patches. The
    // carrier tilts in model space, leaving the trail's collision rectangle and yaw intact.
    const wheelHeight = (x: number, z: number) => {
      point.set(x, 0, z).applyMatrix4(set.matrixWorld);
      return surfaceY(point.x, point.z) - point.y;
    };
    const fl = wheelHeight(wheels.front, -wheels.track),
      fr = wheelHeight(wheels.front, wheels.track);
    const bl = wheelHeight(wheels.back, -wheels.track),
      br = wheelHeight(wheels.back, wheels.track);
    const dx = (bl + br - (fl + fr)) / (2 * (wheels.back - wheels.front));
    const dz = (fr + br - (fl + bl)) / (4 * wheels.track);
    let carrier = set.getObjectByName('Vehicle suspension');
    if (!carrier) {
      carrier = new T.Group();
      carrier.name = 'Vehicle suspension';
      carrier.add(...set.children.slice());
      set.add(carrier);
    }
    carrier.rotation.set(-Math.atan(dz), 0, Math.atan(dx));
    carrier.position.y = (fl + fr + bl + br) / 4 - (dx * (wheels.front + wheels.back)) / 2 - 0.011;
    carrier.updateWorldMatrix(false, true);
    stamp(set, 0, 0, wheels.body, wheels.breadth, 0.64, 0.63);
    for (const x of [wheels.front, wheels.back])
      for (const s of [-1, 1]) {
        stamp(set, x, s * wheels.track, 0.57, 0.38, 0.66);
        stamp(set, x, s * wheels.track, 0.3, 0.22, 0.51);
      }
    if (chapter.number === 1) feet(-1.85, 1.53);
    if (chapter.number === 19) {
      feet(1.74, 1.79);
      feet(0.98, 1.91);
    }
  } else {
    const box = new T.Box3().setFromObject(set),
      center = box.getCenter(new T.Vector3()),
      extent = box.getSize(new T.Vector3());
    const anchor = new T.Group();
    anchor.position.set(center.x, 0, center.z);
    anchor.updateMatrixWorld();
    stamp(anchor, 0, 0, extent.x * 0.54, extent.z * 0.54, 0.41, 0.71);
  }
  for (const station of stations) {
    station.updateWorldMatrix(true, true);
    const box = new T.Box3().setFromObject(station);
    if (box.isEmpty()) continue;
    const extent = box.getSize(new T.Vector3()),
      center = station.worldToLocal(box.getCenter(new T.Vector3()));
    const low = extent.y < 0.74;
    stamp(
      station,
      center.x,
      center.z,
      Math.max(0.17, extent.x * (low ? 0.68 : 0.64)),
      Math.max(0.15, extent.z * (low ? 0.71 : 0.69)),
      low ? 0.5 : 0.36,
    );
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 4));
  geom.setIndex(indices);
  const shadow = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({
      color: '#151c19',
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  shadow.name = 'Ground contact';
  shadow.renderOrder = 1;
  return shadow;
}
