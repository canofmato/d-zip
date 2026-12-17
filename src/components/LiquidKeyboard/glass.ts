import { MeshPhysicalMaterial, type Vector2 } from 'three';
import { glass } from './config';

// Keep the optical curvature independent of the modeled keycap silhouette.
export function crystal(halfSize: Vector2, body: boolean) {
  const material = new MeshPhysicalMaterial({ ...glass, thickness: body ? 0.31 : glass.thickness });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.halfSize = { value: halfSize };
    shader.vertexShader =
      'varying vec3 localPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocalPoint = position;'
      );
    shader.fragmentShader =
      'varying vec3 localPoint; uniform vec2 halfSize;\n' +
      shader.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          `
        #include <normal_fragment_maps>
        vec2 uvCap = localPoint.xz / halfSize;
        vec2 curve = uvCap * (.13 + .38 * pow(abs(uvCap), vec2(3.)));
        vec3 bend = vec3(curve.x, 0., curve.y);
        normal = normalize(normal + mat3(viewMatrix) * bend);
      `
        )
        .replace(
          '#include <opaque_fragment>',
          `
      #if defined(USE_TRANSMISSION) && defined(ENVMAP_TYPE_PMREM)
        // Approximate a second internal bounce off the polished bottom.
        vec3 ray = refract(-v, n, 1.0 / material.ior);
        vec3 bounce = reflect(ray, vec3(0., 1., 0.));
        vec3 exitRay = reflect(bounce, n);
        float edge = smoothstep(.0, .38, 1. - abs(n.y));
        vec3 spread = .082 * vec3(n.z, -n.x, n.y);
        vec3 reflection = vec3(
          textureLod(envMap, exitRay + spread, 2.1).r,
          textureLod(envMap, exitRay, 2.1).g,
          textureLod(envMap, exitRay - spread, 2.1).b);
        float weight = .093 + .24 * edge;
        outgoingLight = mix(outgoingLight, reflection, weight);
      #endif
      #include <opaque_fragment>
    `
        );
  };
  return material;
}
