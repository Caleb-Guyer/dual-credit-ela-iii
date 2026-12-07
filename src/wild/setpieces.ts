import * as T from 'three';
import { Workshop } from './modelcraft';
import { bus, datsun, pickup, tent, travelTrailer } from './period-models';
import { burro, dog, grain, leanTo, scope } from './places';
import type { Chapter } from './types';
export { createSetpiece, updateSetpiece, createGroundShadows } from './places';

const ink = '#49564c',
  paper = '#dfd4b8',
  brass = '#a58e61',
  steel = '#879188';
function pack(w: Workshop, small = false) {
  const body = small ? '#8b6256' : '#8e9476',
    seam = small ? '#715649' : '#697560',
    flap = small ? '#ad8472' : '#aaa487';
  w.round(body, [0, 0.45, 0], [0.71, 0.88, 0.47], 'cloth');
  w.round(seam, [0, 0.14, 0.015], [0.68, 0.26, 0.46], 'leather');
  w.round(flap, [0, 0.75, 0.06], [0.7, 0.29, 0.49], 'cloth');
  w.round(body, [0, 0.33, 0.225], [0.48, 0.32, 0.19], 'cloth');
  w.tube(
    seam,
    [
      [-0.21, 0.39, 0.286],
      [-0.1, 0.43, 0.309],
      [0.1, 0.43, 0.309],
      [0.22, 0.39, 0.286],
    ],
    0.014,
    'leather',
  );
  for (const s of [-1, 1]) {
    w.tube(
      seam,
      [
        [s * 0.19, 0.76, -0.11],
        [s * 0.23, 0.66, -0.33],
        [s * 0.26, 0.4, -0.39],
        [s * 0.24, 0.19, -0.21],
      ],
      0.046,
      'cloth',
    );
    w.round(flap, [s * 0.306, 0.38, 0.035], [0.18, 0.41, 0.33], 'cloth');
    w.box('#705f4b', [s * 0.18, 0.62, 0.262], [0.054, 0.25, 0.03], 'leather', [-0.14, 0, 0]);
    w.box(brass, [s * 0.18, 0.545, 0.277], [0.077, 0.065, 0.021], 'iron');
    w.box('#564f43', [s * 0.18, 0.545, 0.292], [0.046, 0.036, 0.01], 'leather');
    w.tube(
      seam,
      [
        [s * 0.288, 0.17, 0.139],
        [s * 0.333, 0.39, 0.13],
        [s * 0.32, 0.62, 0.15],
      ],
      0.009,
      'cloth',
    );
  }
  w.tube(
    '#6c604e',
    [
      [-0.091, 0.83, -0.02],
      [-0.08, 0.944, -0.023],
      [0.081, 0.944, -0.023],
      [0.091, 0.83, -0.02],
    ],
    0.023,
    'leather',
  );
}
function boot(w: Workshop, runner = false) {
  const leather = runner ? '#d5d1b7' : '#977450',
    sole = runner ? '#919677' : '#41423a';
  w.round(sole, [0, 0.074, 0.093], [0.41, 0.15, 0.83], 'rubber');
  for (let j = 0; j < 5; j++)
    for (const s of [-1, 1])
      w.box('#555449', [s * 0.12, 0.038, -0.17 + j * 0.13], [0.09, 0.05, 0.073], 'rubber');
  w.round(leather, [0, 0.205, 0.095], [0.405, 0.34, 0.78], runner ? 'cloth' : 'leather');
  w.round(
    runner ? '#abb298' : '#887055',
    [0, 0.322, -0.117],
    [0.37, runner ? 0.37 : 0.62, 0.39],
    runner ? 'cloth' : 'leather',
  );
  if (!runner) {
    w.cyl('#685d48', [0, 0.62, -0.112], 0.158, 0.169, 0.12, 'leather', [0, 0, 0], 18);
    w.cyl('#383d34', [0, 0.684, -0.112], 0.123, 0.131, 0.025, 'cloth', [0, 0, 0], 18);
    w.tube(
      '#8d7858',
      [
        [-0.175, 0.51, -0.21],
        [-0.183, 0.3, -0.14],
        [-0.174, 0.2, 0.19],
      ],
      0.012,
      'leather',
    );
  } else
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        w.box(
          '#6e837d',
          [s * 0.17, 0.22, 0.02 + j * 0.07],
          [0.043, 0.15, 0.04],
          'leather',
          [0.46, 0, 0],
        );
  for (let i = 0; i < 4; i++) {
    const y = 0.255 + i * (runner ? 0.032 : 0.067),
      z = 0.3 - i * 0.085;
    for (const s of [-1, 1]) {
      w.round(brass, [s * 0.094, y, z], [0.035, 0.032, 0.03], 'iron');
      w.rod('#d6be89', [s * 0.09, y + 0.016, z], [s * -0.09, y + 0.06, z - 0.073], 0.012, 'cloth');
    }
  }
}
function camera(w: Workshop) {
  w.box('#353d3a', [0, 0.28, 0], [0.88, 0.49, 0.31], 'rubber');
  w.box('#b1b3a2', [0, 0.529, 0], [0.9, 0.09, 0.314], 'iron');
  w.box('#93998e', [0, 0.045, 0.007], [0.89, 0.061, 0.313], 'iron');
  w.box('#414b47', [-0.27, 0.27, 0.165], [0.26, 0.33, 0.06], 'leather');
  w.box('#4f5650', [0.35, 0.26, 0.165], [0.13, 0.32, 0.055], 'leather');
  w.block(
    '#8b968f',
    [
      [-0.21, 0.55],
      [-0.13, 0.64],
      [0.09, 0.64],
      [0.17, 0.55],
    ],
    0.26,
    'iron',
  );
  for (const [z, r, h, col] of [
    [0.18, 0.215, 0.11, '#a7ada0'],
    [0.25, 0.198, 0.15, '#333c39'],
    [0.34, 0.193, 0.11, '#545f58'],
    [0.4, 0.185, 0.055, '#333c38'],
    [0.435, 0.153, 0.035, '#506b71'],
    [0.455, 0.117, 0.012, '#435c60'],
  ] as const)
    w.cyl(
      col,
      [0.05, 0.285, z],
      r,
      r,
      h,
      col === '#506b71' || col === '#435c60' ? 'glass' : 'iron',
      [Math.PI / 2, 0, 0],
      28,
    );
  w.cyl('#7c8479', [-0.31, 0.608, 0], 0.082, 0.083, 0.072, 'iron');
  w.cyl('#626d63', [0.288, 0.615, 0], 0.072, 0.08, 0.082, 'iron');
  w.box('#849997', [0.276, 0.499, 0.165], [0.151, 0.062, 0.024], 'glass');
  w.tube(
    '#705a41',
    [
      [-0.415, 0.456, -0.015],
      [-0.58, 0.204, -0.13],
      [-0.49, 0.047, -0.25],
      [-0.15, 0.045, -0.32],
      [0.32, 0.079, -0.24],
      [0.43, 0.435, -0.023],
    ],
    0.017,
    'leather',
  );
}
function film(w: Workshop) {
  w.cyl('#64685a', [-0.17, 0.245, 0], 0.14, 0.14, 0.46, 'iron');
  w.cyl('#b2864d', [-0.17, 0.25, 0], 0.144, 0.144, 0.32, 'paper');
  w.cyl('#343b34', [-0.17, 0.491, 0], 0.15, 0.15, 0.04, 'rubber');
  w.cyl('#484a40', [-0.17, 0.53, 0], 0.061, 0.061, 0.049, 'rubber');
  w.at([0, 0.03, 0.13], [-0.2, 0, 0], () => {
    w.box('#7d553b', [0.14, 0.13, 0], [0.57, 0.24, 0.018], 'glass');
    for (let i = 0; i < 9; i++)
      for (const y of [0.038, 0.225])
        w.box('#c1a37c', [-0.105 + i * 0.063, y, 0.015], [0.025, 0.022, 0.008], 'paper');
    for (let j = 0; j < 3; j++)
      w.box('#503e32', [-0.04 + j * 0.18, 0.13, 0.014], [0.147, 0.145, 0.009], 'glass');
  });
}
function pages(w: Workshop, chapter: number, kind: string) {
  const isMap = kind === 'map' || kind === 'river' || kind === 'peak' || kind === 'mountain';
  w.at([0, 0.4, 0.01], [-0.39, 0, 0.035], () => {
    w.box('#b09e7c', [0.025, 0, -0.025], [0.73, 0.85, 0.031], 'paper');
    w.box(paper, [0, 0, 0], [0.73, 0.86, 0.032], 'paper');
    if (isMap) {
      for (let i = 0; i < 7; i++) {
        const dy = i * 0.071;
        w.tube(
          '#afa68a',
          [
            [-0.325, -0.36 + dy, 0.022],
            [-0.15, -0.26 + dy, 0.025],
            [-0.012, -0.3 + dy, 0.024],
            [0.19, -0.18 + dy, 0.024],
            [0.32, -0.2 + dy, 0.024],
          ],
          0.0045,
          'paper',
        );
      }
      w.tube(
        '#759596',
        [
          [-0.29, 0.3, 0.029],
          [-0.18, 0.15, 0.029],
          [-0.075, 0.03, 0.029],
          [0.06, -0.09, 0.029],
          [0.145, -0.15, 0.029],
          [0.27, -0.34, 0.029],
        ],
        0.012,
        'paper',
      );
      w.tube(
        '#a36550',
        [
          [-0.27, -0.27, 0.037],
          [-0.14, -0.19, 0.037],
          [0.03, -0.1, 0.037],
          [0.14, 0.1, 0.037],
          [0.29, 0.23, 0.037],
        ],
        0.006,
        'paper',
      );
      w.box('#bbaf91', [0, 0, 0.023], [0.009, 0.83, 0.005], 'paper');
      w.letters('SURVEY', ink, -0.2, 0.36, 0.029, 0.011);
      return;
    }
    if (kind === 'photo' || kind === 'postcard') {
      w.box('#7a8c83', [0, 0.033, 0.028], [0.64, 0.62, 0.018], 'paper');
      if (chapter === 10) {
        // A low-contrast fax reconstruction, with the face held just above the paper grain.
        w.box('#c1c0a8', [0, 0.033, 0.043], [0.631, 0.612, 0.008], 'paper');
        w.round('#777968', [0, -0.129, 0.056], [0.43, 0.23, 0.01], 'paper');
        w.round('#969583', [0, 0.074, 0.057], [0.266, 0.319, 0.013], 'paper');
        w.round('#666b5d', [0, 0.183, 0.062], [0.282, 0.163, 0.014], 'paper');
        for (const s of [-1, 1])
          w.box('#717565', [s * 0.056, 0.09, 0.068], [0.035, 0.009, 0.003], 'paper');
        w.letters('FAX', ink, -0.234, -0.33, 0.025, 0.012);
        return;
      }
      w.at([0, 0, 0.042], [0, 0, 0], () => {
        w.block(
          '#a5ad99',
          [
            [-0.319, -0.242],
            [-0.319, 0.049],
            [-0.18, 0.175],
            [-0.07, 0.085],
            [0.087, 0.238],
            [0.188, 0.11],
            [0.319, 0.19],
            [0.319, -0.242],
          ],
          0.006,
          'paper',
        );
        w.block(
          '#526e63',
          [
            [-0.319, -0.242],
            [-0.319, -0.033],
            [-0.19, 0.054],
            [-0.09, -0.06],
            [0.078, 0.056],
            [0.195, -0.004],
            [0.32, 0.065],
            [0.319, -0.242],
          ],
          0.01,
          'paper',
        );
        if (chapter === 17) {
          w.round('#474b3d', [-0.03, -0.08, 0.012], [0.28, 0.12, 0.013], 'paper');
          w.rod('#474b3d', [0.045, -0.08, 0.013], [0.13, -0.005, 0.013], 0.023, 'paper');
          for (const s of [-1, 1]) {
            w.rod('#474b3d', [s * 0.085, -0.118, 0.013], [s * 0.1, -0.218, 0.013], 0.009, 'paper');
            w.rod(
              '#474b3d',
              [0.127, 0.001, 0.013],
              [0.138 + s * 0.039, 0.061, 0.013],
              0.006,
              'paper',
            );
          }
        }
      });
      return;
    }
    if (kind === 'letter' && chapter !== 3) {
      w.box('#b69d79', [0.23, 0.273, 0.026], [0.12, 0.13, 0.012], 'paper');
      w.box('#acb6a3', [0.23, 0.273, 0.036], [0.096, 0.099, 0.009], 'paper');
    }
    if (chapter === 3) w.letters('ACCOUNT', ink, -0.13, 0.34, 0.025, 0.015);
    if (chapter === 10) w.letters('EMPLOYEE', ink, -0.12, 0.34, 0.025, 0.015);
    if (chapter === 12) w.letters('CAMPUS', ink, -0.04, 0.34, 0.025, 0.022);
    if (kind === 'note') w.letters('SOS', ink, -0.205, 0.33, 0.025, 0.024);
    const lines = kind === 'note' ? 6 : kind === 'paper' ? 13 : 8;
    for (let j = 0; j < lines; j++) {
      let at = -0.282;
      const y = 0.249 - j * 0.047;
      const limit = j % 4 === 3 ? 0.13 : 0.29;
      while (at < limit - 0.043) {
        const len = Math.min(
          limit - at,
          0.041 + 0.058 * Math.abs(Math.sin(j * 21 + at * 45 + chapter)),
        );
        w.box(
          j < 2 ? '#746e59' : '#92846c',
          [at + len * 0.5, y, 0.024],
          [len, 0.0065, 0.003],
          'paper',
          [0, 0, 0.013 * Math.sin(j)],
        );
        at += len + 0.015;
      }
    }
    if (kind === 'paper') w.box('#aa927a', [0, -0.244, 0.026], [0.57, 0.009, 0.005], 'paper');
  });
}
function book(w: Workshop, chapter: number) {
  const cover = chapter === 18 ? '#896654' : chapter === 3 ? '#706a61' : '#758273';
  for (const s of [-1, 1]) {
    const a = s * 0.16;
    w.at([s * 0.215, 0.106, 0.006], [0, 0, a], () => {
      w.box(cover, [0, -0.064, 0], [0.46, 0.057, 0.67], 'cloth');
      w.box('#c6b998', [0, -0.013, 0], [0.435, 0.078, 0.655], 'paper');
      w.box('#e0d2b1', [0, 0.037, 0], [0.428, 0.019, 0.641], 'paper');
      for (let i = 0; i < 10; i++) {
        const len = 0.253 + 0.08 * (0.5 + 0.5 * Math.sin(i * 11 + s));
        w.box(
          i === 0 ? '#817661' : '#a29478',
          [s * 0.005, 0.05, -0.221 + i * 0.046],
          [len, 0.004, 0.008],
          'paper',
        );
      }
      if (chapter === 18 && s === 1) {
        w.box('#a2855b', [0, 0.056, 0.055], [0.29, 0.005, 0.006], 'paper');
        w.box('#917b5c', [0.188, 0.056, 0.05], [0.005, 0.005, 0.143], 'paper');
      }
    });
  }
  w.box(cover, [0, 0.011, -0.005], [0.063, 0.041, 0.672], 'cloth');
  w.box('#b08058', [0.055, 0.173, 0.3], [0.039, 0.009, 0.21], 'cloth', [0, 0.13, 0.08]);
}
function belt(w: Workshop) {
  // A curved strap displays the tooled impressions, with a separate metal buckle and tongue.
  for (let j = 0; j < 25; j++) {
    const a = -1.17 + j * 0.091,
      x = Math.sin(a) * 0.45,
      z = (Math.cos(a) - 0.6) * 0.42;
    w.at([x, 0.115, z], [0, a, 0], () => {
      w.box('#996d46', [0, 0, 0], [0.055, 0.165, 0.028], 'leather');
      w.box('#c99861', [0, 0.065, 0.018], [0.041, 0.006, 0.007], 'leather');
      if (j % 3 === 0)
        w.box('#674c34', [0, 0, 0.021], [0.031, 0.03, 0.005], 'leather', [0, 0, Math.PI / 4]);
    });
  }
  w.at([-0.41, 0.115, -0.066], [0, -1.01, 0], () => {
    w.box(brass, [0, 0.092, 0], [0.16, 0.023, 0.027], 'iron');
    w.box(brass, [0, -0.09, 0], [0.16, 0.022, 0.027], 'iron');
    for (const s of [-1, 1]) w.box(brass, [s * 0.075, 0, 0], [0.019, 0.18, 0.027], 'iron');
    w.rod(brass, [0.02, 0, 0], [-0.072, -0.008, 0.011], 0.009);
  });
}
function bowl(w: Workshop, meal = false) {
  w.cyl('#a88f70', [0, 0.13, 0], 0.32, 0.18, 0.23, 'paper', [0, 0, 0], 32);
  w.cyl('#ded0a7', [0, 0.254, 0], 0.329, 0.316, 0.029, 'paper', [0, 0, 0], 32);
  w.cyl('#9a7960', [0, 0.268, 0], 0.287, 0.287, 0.012, 'paper', [0, 0, 0], 32);
  if (meal)
    for (let i = 0; i < 4; i++)
      w.round(
        i % 2 === 0 ? '#b69a66' : '#827e56',
        [Math.cos(i * 3) * 0.12, 0.29, Math.sin(i * 3) * 0.12],
        [0.14, 0.07, 0.1],
        'paper',
      );
  w.rod(steel, [0.135, 0.258, 0.052], [0.425, 0.399, 0.24], 0.016);
}
function canoe(w: Workshop, boat = false) {
  for (const s of [-1, 1]) {
    w.at([0, 0, s * 0.1], [0, 0, 0], () =>
      w.block(
        boat ? '#976e4e' : '#a17a53',
        [
          [-0.6, 0.25],
          [-0.53, 0.12],
          [-0.33, 0.047],
          [0.29, 0.05],
          [0.5, 0.12],
          [0.6, 0.257],
          [0.43, 0.21],
          [0.22, 0.19],
          [-0.34, 0.19],
        ],
        0.1,
        'timber',
      ),
    );
    w.tube(
      '#c0ac83',
      [
        [-0.6, 0.26, 0],
        [-0.38, 0.204, s * 0.154],
        [0.13, 0.191, s * 0.164],
        [0.41, 0.215, s * 0.12],
        [0.6, 0.26, 0],
      ],
      0.018,
      'timber',
    );
  }
  for (const x of [-0.19, 0.23]) w.box('#b09366', [x, 0.188, 0], [0.07, 0.026, 0.29], 'timber');
  w.box('#6c725a', [0, 0.075, 0], [0.7, 0.05, 0.21], 'timber');
  if (boat) {
    w.box('#d9cfaf', [-0.16, 0.3, 0], [0.31, 0.22, 0.27]);
    w.box('#627b79', [-0.16, 0.342, 0.143], [0.23, 0.083, 0.013], 'glass');
    w.box('#8e8d72', [-0.16, 0.426, 0], [0.35, 0.03, 0.32]);
    w.rod(steel, [0.13, 0.18, 0], [0.13, 0.66, 0], 0.012);
  } else {
    w.rod('#927452', [-0.47, 0.214, -0.2], [0.4, 0.286, 0.18], 0.016, 'timber');
    w.round('#b79764', [0.394, 0.286, 0.18], [0.18, 0.028, 0.085], 'timber', [0, -0.42, 0]);
  }
}
function plane(w: Workshop) {
  w.round('#c0be9f', [0, 0.26, 0], [0.84, 0.22, 0.22]);
  w.box('#ced2b7', [-0.015, 0.39, 0], [0.25, 0.034, 1.24]);
  w.box('#9e5e42', [0.324, 0.32, 0], [0.21, 0.027, 0.42]);
  w.round('#6c8688', [-0.11, 0.343, 0], [0.24, 0.125, 0.185], 'glass');
  w.box('#a16545', [0.348, 0.347, 0], [0.14, 0.18, 0.035]);
  w.rod('#4c544a', [-0.445, 0.105, 0], [-0.445, 0.418, 0], 0.019);
  for (const s of [-1, 1]) {
    w.rod(steel, [-0.04, 0.2, s * 0.09], [-0.12, 0.086, s * 0.18], 0.013);
    w.round('#87948a', [0, 0.068, s * 0.179], [0.56, 0.1, 0.098], 'iron');
    w.rod(steel, [-0.065, 0.185, s * 0.076], [-0.065, 0.373, s * 0.45], 0.01);
  }
}
function clock(w: Workshop) {
  w.box('#809084', [0, 0.39, 0], [0.56, 0.71, 0.31]);
  w.box('#b1b4a1', [0, 0.56, 0.161], [0.47, 0.33, 0.032], 'iron');
  w.cyl(paper, [0, 0.565, 0.193], 0.145, 0.145, 0.025, 'paper', [Math.PI / 2, 0, 0], 32);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    w.box(
      ink,
      [Math.sin(a) * 0.12, 0.565 + Math.cos(a) * 0.12, 0.211],
      [0.011, 0.024, 0.005],
      'paint',
      [0, 0, -a],
    );
  }
  w.rod(ink, [0, 0.565, 0.221], [-0.051, 0.6, 0.221], 0.009);
  w.rod(ink, [0, 0.565, 0.225], [0.046, 0.646, 0.225], 0.007);
  w.box('#464d41', [0, 0.279, 0.168], [0.34, 0.038, 0.04], 'rubber');
  w.box(paper, [0.031, 0.194, 0.202], [0.193, 0.137, 0.024], 'paper');
}
function seeds(w: Workshop) {
  w.at([-0.04, 0.014, -0.02], [0, -0.12, 0], () =>
    w.box('#c3b28e', [0, 0, 0], [0.62, 0.024, 0.44], 'paper'),
  );
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4,
      r = 0.035 * Math.sqrt(i),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    w.round(
      i % 2 ? '#837752' : '#a09364',
      [x, 0.042 + (i % 3) * 0.008, z],
      [0.045, 0.037, 0.066],
      'stone',
      [0.12 * i, 0.43 * i, 0],
    );
  }
  w.at([0.185, 0.148, -0.16], [-0.35, 0, 0.11], () => {
    w.box(paper, [0, 0, 0], [0.28, 0.29, 0.019], 'paper');
    w.letters('FIELD', ink, 0, 0.054, 0.013, 0.01);
    for (let i = 0; i < 3; i++)
      w.box(
        '#ae9d7c',
        [-0.012, -0.005 - i * 0.038, 0.014],
        [0.18 - i * 0.019, 0.004, 0.004],
        'paper',
      );
  });
}
function spoon(w: Workshop) {
  w.round('#b4b6a5', [0, 0.045, 0.22], [0.168, 0.057, 0.24], 'iron', [-0.13, 0, 0]);
  w.round('#7e8b84', [0, 0.068, 0.221], [0.127, 0.027, 0.185], 'iron', [-0.13, 0, 0]);
  w.tube(
    '#a2ab9d',
    [
      [0, 0.061, 0.126],
      [0, 0.084, 0.05],
      [0, 0.057, -0.19],
      [0, 0.071, -0.35],
    ],
    0.023,
    'iron',
  );
  w.round('#aeb6a3', [0, 0.073, -0.36], [0.088, 0.035, 0.156], 'iron');
  for (let i = 0; i < 4; i++)
    w.round(
      '#717f72',
      [(i % 2 === 0 ? 1 : -1) * 0.018, 0.094, -0.319 - i * 0.022],
      [0.018, 0.007, 0.017],
      'iron',
    );
}
function suitcase(w: Workshop) {
  w.box('#8d7b5d', [0, 0.292, 0], [0.92, 0.55, 0.285], 'leather');
  w.box('#aa9571', [0, 0.29, 0.15], [0.89, 0.52, 0.046], 'leather');
  for (const s of [-1, 1]) {
    w.box('#806e50', [s * 0.29, 0.29, 0.175], [0.042, 0.53, 0.014], 'leather');
    w.box(brass, [s * 0.29, 0.517, 0.192], [0.071, 0.068, 0.027], 'iron');
    for (const y of [0.066, 0.515])
      w.round('#9a8d6a', [s * 0.425, y, 0.161], [0.071, 0.086, 0.065], 'iron');
  }
  w.tube(
    '#665a49',
    [
      [-0.115, 0.574, 0],
      [-0.1, 0.66, 0],
      [0.1, 0.66, 0],
      [0.115, 0.574, 0],
    ],
    0.023,
    'leather',
  );
}
function plaque(w: Workshop) {
  w.at([0, 0.23, 0], [-0.16, 0, 0], () => {
    w.box('#78684c', [0, 0, 0], [0.71, 0.42, 0.038], 'timber');
    w.box('#b69a60', [0, 0, 0.027], [0.666, 0.373, 0.021], 'iron');
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        w.cyl('#73634a', [s * 0.293, t * 0.147, 0.045], 0.015, 0.015, 0.013, 'iron', [
          Math.PI / 2,
          0,
          0,
        ]);
    w.letters('CHRIS', ink, 0, 0.07, 0.044, 0.015);
    w.letters('1968-1992', ink, 0, -0.037, 0.044, 0.012);
  });
}
function ridge(w: Workshop) {
  w.block(
    '#849591',
    [
      [-0.55, 0],
      [-0.52, 0.12],
      [-0.32, 0.29],
      [-0.25, 0.27],
      [-0.09, 0.48],
      [0.005, 0.73],
      [0.13, 0.43],
      [0.22, 0.47],
      [0.37, 0.26],
      [0.56, 0.14],
      [0.56, 0],
    ],
    0.32,
    'stone',
  );
  w.at([0, 0, 0.167], [0, 0, 0], () =>
    w.block(
      '#d5d9c8',
      [
        [-0.23, 0.296],
        [-0.08, 0.5],
        [0.008, 0.73],
        [0.135, 0.43],
        [0.068, 0.448],
        [0.028, 0.59],
        [-0.045, 0.487],
        [-0.064, 0.493],
        [-0.13, 0.39],
      ],
      0.012,
      'stone',
    ),
  );
}
function sandstone(w: Workshop) {
  w.block(
    '#b48b65',
    [
      [-0.52, 0.04],
      [-0.44, 0.39],
      [-0.27, 0.51],
      [0.18, 0.56],
      [0.48, 0.43],
      [0.53, 0.12],
      [0.37, 0.02],
      [-0.24, 0],
    ],
    0.31,
    'stone',
  );
  for (let i = 0; i < 4; i++)
    w.rod(
      '#b79a77',
      [-0.39, 0.104 + i * 0.068, 0.16],
      [0.36, 0.13 + i * 0.069, 0.16],
      0.005,
      'stone',
    );
  w.letters('NEMO', '#806449', 0, 0.31, 0.171, 0.036);
}
function hammer(w: Workshop) {
  w.rod('#ac8b62', [0.14, 0.04, 0.01], [-0.09, 0.63, 0], 0.047, 'timber', 0.032);
  w.box('#69726e', [-0.082, 0.634, 0], [0.33, 0.14, 0.13], 'iron', [0, 0, -0.16]);
  w.box('#949f94', [-0.236, 0.659, 0], [0.08, 0.16, 0.16], 'iron', [0, 0, -0.16]);
  w.tube(
    '#686c62',
    [
      [0.064, 0.618, 0],
      [0.14, 0.625, 0],
      [0.23, 0.563, 0],
    ],
    0.032,
  );
}
export function createEvidenceProp(chapter: Chapter, index: number): T.Group {
  const clue = chapter.clues[index];
  if (!clue) throw new RangeError('Unknown field object');
  const w = new Workshop();
  switch (clue.icon) {
    case 'pack':
      pack(w);
      break;
    case 'boot':
      boot(w);
      break;
    case 'shoe':
      boot(w, true);
      break;
    case 'camera':
      chapter.number === 13 ? film(w) : camera(w);
      break;
    case 'bus':
      bus(w, chapter.number);
      break;
    case 'film':
      film(w);
      break;
    case 'grain':
      grain(w);
      break;
    case 'book':
    case 'journal':
      book(w, chapter.number);
      break;
    case 'car':
      datsun(w);
      break;
    case 'canoe':
      canoe(w);
      break;
    case 'clock':
      clock(w);
      break;
    case 'trailer':
    case 'camper':
      travelTrailer(w);
      break;
    case 'belt':
      belt(w);
      break;
    case 'truck':
      pickup(w, chapter.number === 6 ? '#998b6d' : '#7b8d80');
      break;
    case 'bowl':
    case 'meal':
      bowl(w, clue.icon === 'meal');
      break;
    case 'shelter':
      leanTo(w);
      break;
    case 'peak':
    case 'mountain':
    case 'ice':
      ridge(w);
      break;
    case 'plane':
      plane(w);
      break;
    case 'stone':
      sandstone(w);
      break;
    case 'hoof':
      burro(w);
      break;
    case 'telescope':
      scope(w);
      break;
    case 'house':
      w.box('#a3997a', [0, 0.21, 0], [0.76, 0.42, 0.5], 'timber');
      w.block(
        '#746e60',
        [
          [-0.44, 0.41],
          [0, 0.66],
          [0.44, 0.41],
        ],
        0.59,
        'timber',
      );
      for (const x of [-0.215, 0.22])
        w.box('#61787a', [x, 0.26, 0.261], [0.15, 0.15, 0.02], 'glass');
      w.box('#73664e', [0, 0.155, 0.261], [0.13, 0.27, 0.023], 'timber');
      break;
    case 'paw':
      dog(w);
      break;
    case 'bag':
      chapter.number === 19 ? suitcase(w) : pack(w, true);
      break;
    case 'boat':
      canoe(w, true);
      break;
    case 'tent':
      tent(w, true);
      break;
    case 'hammer':
      hammer(w);
      break;
    case 'seed':
      seeds(w);
      break;
    case 'spoon':
      spoon(w);
      break;
    case 'plaque':
      plaque(w);
      break;
    default:
      pages(w, chapter.number, clue.icon);
      break;
  }
  const group = w.finish(clue.name),
    bounds = new T.Box3().setFromObject(group);
  const size = bounds.getSize(new T.Vector3()),
    center = bounds.getCenter(new T.Vector3()),
    factor = 1 / Math.max(size.x, size.y, size.z);
  for (const part of group.children) {
    const mesh = part as T.Mesh;
    mesh.geometry.translate(-center.x, -bounds.min.y, -center.z);
    mesh.geometry.scale(factor, factor, factor);
    mesh.geometry.computeBoundingSphere();
  }
  return group;
}
