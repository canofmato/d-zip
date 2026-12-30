import { MeshPhysicalMaterial, type Texture, type Vector2 } from 'three';
import { glass } from './config';

// Keep the optical curvature independent of the modeled keycap silhouette.
export function crystal(halfSize: Vector2, body: boolean, lighting: Texture, restY: number) {
  const material = new MeshPhysicalMaterial({ ...glass, thickness: body ? 0.31 : glass.thickness });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.studioMap = { value: lighting };
    shader.uniforms.restY = { value: restY };
    shader.uniforms.isCase = { value: body };
    shader.uniforms.halfSize = { value: halfSize };
    shader.vertexShader =
      `
      varying vec3 localPoint;
      varying vec4 studioClip;
      uniform float restY;
      ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        localPoint = position;
        // Project from the unpressed pivot so the baked lighting follows each cap.
        vec4 rest = modelMatrix * vec4(position, 1.);
        rest.y += restY - modelMatrix[3].y;
        studioClip = projectionMatrix * viewMatrix * rest;
        `
      );
    shader.fragmentShader =
      `
      varying vec3 localPoint;
      varying vec4 studioClip;
      uniform sampler2D studioMap;
      uniform vec2 halfSize;
      uniform bool isCase;

      // Keep the optical bevel the same width on long keys and the case.
      vec2 bevelAt(vec2 p) {
        return sign(p) * max(vec2(0.), 1. - (halfSize - abs(p)) / .47);
      }
      ` +
      shader.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          `
        #include <normal_fragment_maps>
        vec2 uvCap = bevelAt(localPoint.xz);
        vec2 curve = uvCap * (.18 + .33 * pow(abs(uvCap), vec2(4.)));
        // Keep the deck flat and confine the bend to the outer glass lip.
        if (isCase) curve *= 1.65 * smoothstep(.36, .94, abs(uvCap));
        // Give wide crowns a gentle bow so the studio reflection crosses the space bar.
        else curve += .09 * localPoint.xz / halfSize;
        vec3 bend = vec3(curve.x, 0., curve.y);
        mat3 basis = mat3(modelMatrix);
        normal = normalize(normal + mat3(viewMatrix) * basis * bend);
      `
        )
        .replace(
          '#include <opaque_fragment>',
          `
      #if defined(USE_TRANSMISSION) && defined(ENVMAP_TYPE_PMREM)
        // Approximate a second internal bounce off the polished bottom.
        vec3 ray = refract(-v, n, 1.0 / material.ior);
        // Approximate the rounded underside and finite distance to studio panels.
        vec2 hit = localPoint.xz + (ray * basis).xz * material.thickness;
        vec2 bottom = bevelAt(hit);
        vec2 slope = bottom * (.18 + .67 * pow(abs(bottom), vec2(3.)));
        vec3 underside = basis * normalize(vec3(slope.x, 1., slope.y));
        vec3 bounce = reflect(ray, underside);
        vec3 exitRay = normalize(reflect(bounce, n) + pos * .115);
        float rim = max(abs(uvCap.x), abs(uvCap.y));
        float edge = max(smoothstep(.0, .38, 1. - abs(dot(n, basis[1]))), smoothstep(.57, 1., rim));
        // The lower bevel reflects the room even under a nearly flat top.
        float inner = smoothstep(.12, .76, length(slope));
        vec3 innerRay = normalize(bounce + pos * .13);
        vec3 lowerReflection = textureLod(envMap, innerRay, 1.7).rgb;
        // Slight spectral separation at grazing angles only.
        vec3 split = .15 * edge * vec3(n.z, -n.x, n.y);
        vec3 reflection = vec3(
          textureLod(envMap, exitRay + split, 1.85).r,
          textureLod(envMap, exitRay, 1.85).g,
          textureLod(envMap, exitRay - split, 1.85).b);
        // Reflect the side walls a second time near the perimeter.
        vec3 wall = basis * normalize(vec3(uvCap.x, .18, uvCap.y));
        vec3 glint = textureLod(envMap, reflect(exitRay, wall), 1.65).rgb;
        reflection += glint * (.16 + .28 * edge);
        // Reflect a soft, angled studio strip across the polished surfaces.
        vec3 panelRay = normalize(reflect(-v, n) + .09 * pos);
        float strip = dot(panelRay, normalize(vec3(.16, .025, 1.)));
        float light = 1. - smoothstep(.0, .18, abs(strip - .015));
        reflection += light * vec3(.23, .31, .50);
        reflection += inner * lowerReflection * .42;
        float weight = .12 + .38 * edge + .2 * inner;
        if (isCase) weight = .1 + .21 * smoothstep(.42, .96, rim);
        outgoingLight = mix(outgoingLight, reflection, weight);
        vec2 studioUV = .5 + .5 * studioClip.xy / studioClip.w;
        vec3 baked = texture2D(studioMap, studioUV).rgb;
        // Reproject the rear surface through the glass, capturing the displaced highlights.
        vec2 through = (mat3(viewMatrix) * (ray + v)).xy;
        vec2 shift = through * material.thickness / vec2(12.1, 5.5);
        vec3 rear = texture2D(studioMap, studioUV + shift * 1.6).rgb;
        baked = mix(baked, rear, .52);
        // Keep the live receiver visible through the Cycles highlights.
        vec3 tinted = baked * transmitted.rgb;
        // The fixed exposure captures depth. Leave bevels responsive to live reflections.
        float bakeWeight = mix(.57, .33, max(edge, inner));
        outgoingLight = mix(outgoingLight, tinted, bakeWeight);

        // A reflected ribbon breaks up the broad, uniform white face of long keys.
        float band = dot(innerRay, normalize(vec3(.34, .23, 1.)));
        float wallBand = dot(reflect(exitRay, wall), normalize(vec3(.1, .65, 1.)));
        vec3 offset = vec3(-.022, 0., .022) * edge;
        vec3 ribbon = 1. - smoothstep(vec3(.0), vec3(.075), abs(band + offset - .06));
        vec3 streak = 1. - smoothstep(vec3(0.), vec3(.13), abs(wallBand - offset + .15));
        outgoingLight += ribbon * (.095 + .14 * edge) + streak * .34 * edge;
        outgoingLight += .12 * glint * (inner + edge);
        // Broad reflection from the floor, strongest on the long front edge.
        float grazing = dot(panelRay, normalize(vec3(.035, .1, 1.)));
        float floorLight = 1. - smoothstep(.0, .13, abs(grazing - .13));
        outgoingLight += floorLight * vec3(.085, .096, .135);
      #endif
      #include <opaque_fragment>
    `
        );
  };
  return material;
}
