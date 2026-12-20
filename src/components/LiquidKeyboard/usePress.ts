import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Group } from 'three';
import type { KeyboardInput } from './input';
import { motion } from './config';

export function usePress(input: KeyboardInput, reduced: boolean) {
  const group = useRef<Group>(null);
  const starts = useRef(new Map<string, number>());
  const invalidate = useThree((state) => state.invalidate);
  useEffect(
    () =>
      input.subscribe((key) => {
        if (key) {
          starts.current.set(key, performance.now());
          const cap = group.current?.getObjectByName('Key_' + key);
          if (cap) cap.userData.release = undefined;
        }
        invalidate();
      }),
    [input, invalidate]
  );

  useFrame(() => {
    const now = performance.now();
    let moving = false;
    starts.current.forEach((start, key) => {
      const cap = group.current?.getObjectByName('Key_' + key);
      if (!cap) return;
      const age = now - start;
      const held = input.held(key);
      const travel = reduced ? Number(held) : Math.min(1, age / motion.pressMs);
      if (held || (travel < 1 && !reduced)) {
        cap.position.y = cap.userData.rest - motion.depth * (1 - (1 - travel) ** 3);
        moving ||= travel < 1;
        cap.userData.release = undefined;
      } else {
        cap.userData.release ??= now;
        const t = reduced ? 1 : Math.min(1, (now - cap.userData.release) / motion.releaseMs);
        cap.position.y = cap.userData.rest - motion.depth * (1 - t) ** 3;
        if (t === 1) starts.current.delete(key);
        else moving = true;
      }
    });
    if (moving) invalidate();
  });
  return group;
}
