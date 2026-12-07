import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Camera,
  Book,
  Backpack,
  ScrollText,
  Compass,
} from 'lucide-react';
import type { Chapter } from './types';
import { createEvidenceProp } from './setpieces';

type View = {
  rotate: (x: number, y: number) => void;
  zoom: (amount: number) => void;
  reveal: () => void;
};
export default function EvidenceViewer({
  chapter,
  index,
  detail,
  onTurn,
}: {
  chapter: Chapter;
  index: number;
  detail: number;
  onTurn?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    view = useRef<View | null>(null),
    turned = useRef(onTurn);
  turned.current = onTurn;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setFailed(true);
      return;
    }
    setFailed(false);
    renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    renderer.setClearColor(0x171b18, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(33, 1, 0.05, 40);
    scene.add(new THREE.HemisphereLight(0xfff3d6, 0x89958f, 2.1));
    const light = new THREE.DirectionalLight(0xffe4b4, 3.6);
    light.position.set(-3, 4, 5);
    scene.add(light);
    const rim = new THREE.DirectionalLight(0xb1d0e7, 2.5);
    rim.position.set(2, 2, -3);
    scene.add(rim);
    const model = createEvidenceProp(chapter, index),
      pivot = new THREE.Group();
    const bounds = new THREE.Box3().setFromObject(model),
      mid = bounds.getCenter(new THREE.Vector3()),
      size = bounds.getSize(new THREE.Vector3());
    model.position.sub(mid);
    pivot.add(model);
    scene.add(pivot);
    const span = Math.max(0.1, size.length() * 0.73);
    let yaw = -0.32,
      pitch = 0.13,
      scale = 1,
      width = 1,
      height = 1,
      raf = 0,
      goal = yaw;
    function paint() {
      pivot.rotation.set(pitch, yaw, 0, 'YXZ');
      const fit =
        (span / (2 * Math.tan(THREE.MathUtils.degToRad(16.5)))) * Math.max(1, height / width);
      camera.position.set(0, 0.12, (fit * 1.42) / scale);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }
    function resize() {
      if (!canvas) return;
      const box = canvas.getBoundingClientRect();
      width = Math.max(1, box.width);
      height = Math.max(1, box.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      paint();
    }
    function rotate(x: number, y: number) {
      cancelAnimationFrame(raf);
      yaw += x;
      goal = yaw;
      pitch = THREE.MathUtils.clamp(pitch + y, -1.32, 1.32);
      paint();
    }
    function zoom(amount: number) {
      scale = THREE.MathUtils.clamp(scale + amount, 0.75, 1.8);
      paint();
    }
    function reveal() {
      goal = yaw + Math.PI * 0.61;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        yaw = goal;
        paint();
        return;
      }
      cancelAnimationFrame(raf);
      const frame = () => {
        yaw += (goal - yaw) * 0.16;
        paint();
        if (Math.abs(goal - yaw) > 0.01) raf = requestAnimationFrame(frame);
      };
      frame();
    }
    view.current = { rotate, zoom, reveal };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    let drag: { id: number; x: number; y: number; distance: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, distance: 0 };
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.distance += Math.abs(dx) + Math.abs(dy);
      rotate(dx * 0.012, dy * 0.009);
    };
    const up = (e: PointerEvent) => {
      if (drag?.id === e.pointerId) {
        const moved = drag.distance;
        drag = null;
        if (moved > 18) turned.current?.();
      }
    };
    const cancel = () => {
      drag = null;
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', cancel);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      view.current = null;
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      const disposed = new Set<THREE.Texture | THREE.Material | THREE.BufferGeometry>();
      model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          disposed.add(obj.geometry);
          for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) {
            disposed.add(m);
            for (const tex of Object.values(m)) if (tex instanceof THREE.Texture) disposed.add(tex);
          }
        }
      });
      disposed.forEach((o) => o.dispose());
      renderer.dispose();
      queueMicrotask(() => {
        if (!canvas.isConnected) renderer.forceContextLoss();
      });
    };
  }, [chapter, index]);
  useEffect(() => {
    if (detail) view.current?.reveal();
  }, [detail]);
  const clue = chapter.clues[index];
  const Icon = /book|novel|tolstoy/i.test(clue.name)
    ? Book
    : /pack|bag|suitcase/i.test(clue.name)
      ? Backpack
      : /camera|photo/i.test(clue.name)
        ? Camera
        : /letter|paper|note|form/i.test(clue.name)
          ? ScrollText
          : Compass;
  return (
    <div className="wf-object-view" style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={ref}
        aria-label={'Three-dimensional study of ' + clue.name}
        style={{
          display: failed ? 'none' : 'block',
          width: '100%',
          height: '100%',
          touchAction: 'none',
          cursor: 'grab',
        }}
      />
      {failed ? (
        <div className="wf-object-fallback">
          <Icon size={54} strokeWidth={1} />
          <span>{clue.name}</span>
        </div>
      ) : (
        <div className="wf-object-controls">
          {[
            [
              RotateCcw,
              'Turn left',
              () => {
                view.current?.rotate(-0.45, 0);
                turned.current?.();
              },
            ],
            [
              RotateCw,
              'Turn right',
              () => {
                view.current?.rotate(0.45, 0);
                turned.current?.();
              },
            ],
            [ZoomOut, 'Zoom out', () => view.current?.zoom(-0.15)],
            [ZoomIn, 'Zoom in', () => view.current?.zoom(0.15)],
          ].map(([I, label, action]) => {
            const Tool = I as typeof Camera;
            return (
              <button
                key={String(label)}
                aria-label={String(label)}
                type="button"
                onClick={action as () => void}
              >
                <Tool size={16} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
