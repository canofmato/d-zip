import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Color,
  Vector3,
  Vector4,
  type Mesh,
  type Object3D,
  type ShaderMaterial,
  type Texture,
} from 'three';
import { bodyCornerRadius, glass, ink, receiverY } from './config';
import type { KeyboardInput } from './input';

export const vertexShader = `
  varying vec2 st;
  void main() {
    st = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;

export const fragmentShader = `
  varying vec2 st;
  uniform sampler2D ground;
  uniform vec4 bodyBounds;
  uniform int count;
  uniform float viewScale;
  uniform vec4 drops[${ink.limit}];
  uniform vec3 colors[${ink.limit}];
  float hash(vec2 p) {
    vec3 q = fract(p.xyx * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  float cloud(vec2 p) {
    return .55*noise(p) + .28*noise(p*2.13+3.) + .17*noise(p*4.37);
  }
  void main() {
    vec3 base = texture2D(ground, st).rgb;
    vec2 point = (st-.5)*vec2(12.,-6.);
    float total = 0.;
    vec3 pigment = vec3(0.);
    for (int i=0; i<count; i++) {
      vec4 drop = drops[i];
      float t = drop.z;
      // Compensate for foreshortening so the bloom stays round on screen.
      vec2 delta = (point-drop.xy) * vec2(1., viewScale) / ${ink.radius.toFixed(3)};
      float extent = .085 + .915 * (1.-exp(-${ink.spread.toFixed(2)}*t));
      if (dot(delta,delta) > 1.22*extent*extent) continue;
      vec2 p = delta / extent;
      vec2 drift = vec2(drop.w, t*.42);
      float swirl = cloud(1.55*p + drift) - .5;
      float dist = length(p) * (1. + .12*swirl);
      float density = (1.-smoothstep(.14,1.04,dist)) * (.86 + .13*swirl);
      density *= 1.-smoothstep(.18,1.,t);
      total += density;
      pigment += colors[i]*density;
    }
    vec3 dye = pigment / max(.0001,total);
    // Fade inside the rounded body outline, leaving the outer shadow untouched.
    const float radius = ${bodyCornerRadius.toFixed(3)};
    vec2 q = abs(point - bodyBounds.xy) - bodyBounds.zw + radius;
    float sdf = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius;
    float mask = 1. - smoothstep(-.12, 0., sdf);
    gl_FragColor = vec4(base * mix(vec3(1.), dye, mask*(1.-exp(-2.35*total))),1.);
    #include <colorspace_fragment>
  }
`;

// Intersect the ray used by MeshPhysicalMaterial with the receiver plane.
// This compensates for parallax without viewport-dependent pixel offsets.
export function footprint(part: Object3D, eye: Vector3) {
  const origin = part.position.clone();
  const geometry = (part as Mesh).geometry;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const normal = new Vector3(0, 1, 0).applyQuaternion(part.quaternion);
  origin.addScaledVector(normal, geometry.boundingBox!.max.y);
  const incident = origin.clone().sub(eye).normalize();
  const tangent = incident.addScaledVector(normal, -incident.dot(normal)).divideScalar(glass.ior);
  const ray = tangent.addScaledVector(normal, -Math.sqrt(1 - tangent.lengthSq()));
  origin.addScaledVector(ray, glass.thickness);
  // Project the refracted point along its own camera ray to the receiver.
  const direction = origin.clone().sub(eye);
  return origin.addScaledVector(direction, (receiverY - origin.y) / direction.y);
}

function getBodyBounds(parts: Object3D[]) {
  const body = parts.find((part) => part.name === 'Keyboard_Body') as Mesh | undefined;
  const bounds = body?.geometry.boundingBox;
  if (!body || !bounds) throw new Error('Missing keyboard body bounds');
  const center = bounds.getCenter(new Vector3()).add(body.position);
  const size = bounds.getSize(new Vector3());
  return new Vector4(center.x, center.z, size.x / 2, size.z / 2);
}

export function usePigment(
  input: KeyboardInput,
  parts: Object3D[],
  map: Texture,
  reduced: boolean
) {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const material = useRef<ShaderMaterial>(null);
  const state = useMemo(
    () => ({
      active: [] as { center: Vector3; start: number; id: number }[],
      serial: 0,
      uniforms: {
        ground: { value: map },
        bodyBounds: { value: getBodyBounds(parts) },
        viewScale: { value: camera.position.y / camera.position.length() },
        count: { value: 0 },
        colors: { value: Array.from({ length: ink.limit }, () => new Color()) },
        drops: { value: Array.from({ length: ink.limit }, () => new Vector4()) },
      },
    }),
    [map, camera, parts]
  );

  useEffect(
    () =>
      input.subscribe((key) => {
        if (!key) return;
        const part = parts.find((node) => node.name === 'Key_' + key);
        if (!part) return;
        if (state.active.length === ink.limit) state.active.shift();
        state.active.push({
          center: footprint(part, camera.position),
          start: performance.now(),
          id: state.serial++,
        });
        invalidate();
      }),
    [camera, input, invalidate, parts, state]
  );

  useFrame(() => {
    const now = performance.now();
    if (!material.current) return;
    const { uniforms } = material.current;
    const { active } = state;
    const lifetime = reduced ? 350 : ink.lifetimeMs;
    while (active.length && now - active[0].start >= lifetime) active.shift();
    uniforms.count.value = active.length;
    active.forEach(({ center, start, id }, i) => {
      const t = reduced ? 0.12 : (now - start) / lifetime;
      uniforms.drops.value[i].set(center.x, center.z, t, (id % 101) * 7.3);
      uniforms.colors.value[i].set(ink.palette[id % ink.palette.length]);
    });
    if (active.length) invalidate();
  });
  return { material, uniforms: state.uniforms };
}
