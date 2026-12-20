import { Receiver } from './Receiver';
import { useMemo, useEffect } from 'react';
import { crystal } from './glass';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import { MeshBasicMaterial, Vector2, type Mesh } from 'three';
import { background, camera, quality, studio } from './config';

import type { KeyboardInput } from './input';
import { usePress } from './usePress';

type Props = {
  input: KeyboardInput;
  reduced: boolean;
  mobile: boolean;
  visible: boolean;
  onStatus: (status: 'ready' | 'failed') => void;
};

function Model({ input, reduced, onStatus }: Props) {
  const group = usePress(input, reduced);
  const { nodes } = useGLTF(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/models/keyboard.glb`);
  const legendMaterial = useMemo(
    () => new MeshBasicMaterial({ transparent: true, color: '#111018' }),
    []
  );
  useEffect(() => {
    onStatus('ready');
    return () => legendMaterial.dispose();
  }, [onStatus, legendMaterial]);
  const materials = useMemo(() => {
    const shared = new Map<string, ReturnType<typeof crystal>>();
    for (const node of nodes.Keyboard_Root.children) {
      const geometry = (node as Mesh).geometry;
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      const { x, z } = geometry.boundingBox!.max;
      shared.set(
        geometry.uuid,
        shared.get(geometry.uuid) ??
          crystal(new Vector2(x, z), node.name === 'Keyboard_Body')
      );
    }
    return shared;
  }, [nodes]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  return (
    <group ref={group}>
      <Receiver input={input} reduced={reduced} parts={nodes.Keyboard_Root.children} />
      {nodes.Keyboard_Root.children.map((node) => (
        <mesh
          key={node.name}
          name={node.name}
          userData={{ rest: node.position.y }}
          onPointerDown={
            node.name.startsWith('Key_')
              ? (event) => {
                  event.stopPropagation();
                  if (event.button === 0)
                    input.down('pointer' + event.pointerId, node.name.slice(4));
                }
              : undefined
          }
          geometry={(node as Mesh).geometry}
          position={node.position}
          material={materials.get((node as Mesh).geometry.uuid)}
        >
          {node.children.map((legend) => (
            <mesh
              key={legend.name}
              geometry={(legend as Mesh).geometry}
              position={legend.position}
              material={legendMaterial}
            />
          ))}
        </mesh>
      ))}
    </group>
  );
}

export default function Scene(props: Props) {
  return (
    <Canvas
      flat
      orthographic
      frameloop={props.visible ? 'demand' : 'never'}
      camera={camera}
      dpr={[1, props.mobile ? quality.mobile : quality.desktop]}
      onCreated={({ camera: lens, gl }) => {
        lens.lookAt(0, camera.targetY, 0);
        gl.domElement.addEventListener('webglcontextlost', () => props.onStatus('failed'), {
          once: true,
        });
      }}
    >
      <color attach="background" args={[background]} />
      <Environment resolution={quality.environment} environmentIntensity={studio.exposure}>
        <color attach="background" args={[studio.fill, studio.fill + 0.015, studio.fill + 0.06]} />
        <Lightformer
          position={[0, 5, 0]}
          rotation-x={Math.PI / 2}
          scale={[12, 2, 1]}
          intensity={studio.panels}
        />
        <Lightformer
          position={[-5, 2, 0]}
          rotation-y={Math.PI / 2}
          scale={[8, 1, 1]}
          intensity={studio.panels}
        />
        <Lightformer
          position={[5, 1, 0]}
          rotation-y={-Math.PI / 2}
          scale={[8, 2, 1]}
          intensity={studio.panels}
        />
        <Lightformer
          position={[0, -4, -4]}
          rotation-x={-0.8}
          scale={[14, 0.7, 1]}
          intensity={1.8}
        />
        <Lightformer
          position={[0, -3, 5]}
          rotation-x={0.54}
          scale={[14, 0.55, 1]}
          intensity={2.6}
        />
        <Lightformer
          position={[0, 4, 5]}
          rotation-x={-0.68}
          scale={[14, 0.45, 1]}
          intensity={1.7}
        />
        <Lightformer position={[0, 2, -5]} scale={[14, 1, 1]} intensity={studio.panels} />
      </Environment>
      <Model {...props} />
    </Canvas>
  );
}
