import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { chapters } from './data';
import { createEvidenceProp, createSetpiece, updateSetpiece } from './setpieces';

function disposeModel(model: T.Group) {
  model.traverse((node) => {
    if (!(node instanceof T.Mesh)) return;
    node.geometry.dispose();
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      material.map?.dispose();
      material.dispose();
    }
  });
}

describe('physical chapter exhibits', () => {
  it('frames every chapter object above the inspection table at a consistent scale', () => {
    for (const chapter of chapters)
      for (let i = 0; i < chapter.clues.length; i++) {
        const item = createEvidenceProp(chapter, i);
        const bounds = new T.Box3().setFromObject(item);
        const extent = bounds.getSize(new T.Vector3());
        expect(item.name).toBe(chapter.clues[i].name);
        expect(bounds.min.y).toBeCloseTo(0, 5);
        expect(Math.max(extent.x, extent.y, extent.z)).toBeCloseTo(1, 5);
        expect(Math.min(extent.x, extent.y, extent.z)).toBeGreaterThan(0);
        disposeModel(item);
      }
  });
  it('turns an approaching witness and restores the quiet pose for reduced motion', () => {
    const scene = createSetpiece(chapters[0]);
    const head = scene.getObjectByName('witness-head')!;
    const target = head.parent!.localToWorld(new T.Vector3(0.9, 0, 2));
    for (let i = 1; i <= 45; i++) updateSetpiece(scene, i / 30, target.x, target.z, false);
    expect(head.rotation.y).toBeGreaterThan(0.2);
    updateSetpiece(scene, 2, target.x, target.z, true);
    expect(head.rotation.y).toBe(0);
    disposeModel(scene);
  });
});
