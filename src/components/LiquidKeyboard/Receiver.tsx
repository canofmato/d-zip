import { useEffect, useMemo } from 'react';
import { CanvasTexture, Mesh, SRGBColorSpace, type Object3D } from 'three';
import { useThree } from '@react-three/fiber';
import { footprint, usePigment, vertexShader, fragmentShader } from './pigment';
import type { KeyboardInput } from './input';
import { background, receiverY } from './config';

// Bake the studio contact shadows and focused light under each footprint
// once. The physical material refracts this receiver and the live ink.
export function Receiver({
  parts,
  input,
  reduced,
}: {
  parts: Object3D[];
  input: KeyboardInput;
  reduced: boolean;
}) {
  const camera = useThree((s) => s.camera);
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    const scale = 144;
    canvas.width = 12 * scale;
    canvas.height = 6 * scale;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.translate(6, 3);
    ctx.fillStyle = background;
    ctx.fillRect(-6, -3, 12, 6);
    for (const node of [...parts].sort((a) => (a.name === 'Keyboard_Body' ? -1 : 1))) {
      const body = node.name === 'Keyboard_Body';
      const { x, z } = body ? node.position : footprint(node, camera.position);
      const { x: w, z: d } = (node as Mesh).geometry.boundingBox!.max;
      ctx.beginPath();
      // Keep the shadow inside the skirt so it cannot form a second silhouette.
      const inset = body ? 0 : 0.065;
      ctx.roundRect(
        x - w + inset,
        z - d + inset + 0.04,
        2 * (w - inset),
        2 * (d - inset),
        body ? 0.36 : 0.114
      );
      ctx.shadowColor = body ? '#41406b48' : '#45406373';
      ctx.shadowBlur = scale * (body ? 0.22 : 0.155);
      ctx.shadowOffsetY = scale * (body ? 0.1 : 0.025);
      ctx.fillStyle = background;
      ctx.fill();
      ctx.shadowBlur = ctx.shadowOffsetY = 0;
      ctx.save();
      ctx.clip();
      if (!body) {
        for (const side of [-1, 1]) {
          const light = ctx.createRadialGradient(
            x + side * w * 0.68,
            z - 0.27,
            0,
            x + side * w * 0.68,
            z - 0.27,
            0.44
          );
          light.addColorStop(0, '#ffffff');
          light.addColorStop(0.46, '#aaa6cc31');
          light.addColorStop(1, '#b0b4d000');
          ctx.fillStyle = light;
          ctx.fill();
        }
      }
      ctx.restore();
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [parts, camera]);
  const { material, uniforms } = usePigment(input, parts, map, reduced);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={receiverY}>
      <planeGeometry args={[12, 6]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
