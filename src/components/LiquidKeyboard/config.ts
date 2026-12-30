export const background = '#ffffff';
// Frame 5.5 world units vertically at the center of the keyboard.
const cameraDistance = 22;
const tilt = (23 * Math.PI) / 180;
export const camera = {
  position: [0, cameraDistance * Math.cos(tilt), cameraDistance * Math.sin(tilt)] as [
    number, number, number
  ],
  fov: (2 * Math.atan(2.75 / cameraDistance) * 180) / Math.PI,
  near: 10,
  far: 40,
};
export const quality = { desktop: 2, mobile: 1.6, environment: 256 };
export const glass = {
  transmission: 1,
  ior: 1.49,
  thickness: 0.47,
  roughness: 0.036,
  dispersion: 0,
};
export const studio = { fill: 0.075, panels: 1.85, exposure: 1 };
export const motion = { depth: 0.18, pressMs: 85, releaseMs: 155 };
export const ink = {
  palette: ['#244BFF', '#8B5CF6', '#FF4FA3', '#FF8A34', '#A3E635', '#22D3EE'],
  radius: 1.8,
  lifetimeMs: 2450,
  limit: 24,
  spread: 4.8,
};
// Match the contact profiles in modeling/keyboard/crystal/build.py.
export const keyRadius = 0.215;
export const bodyCornerRadius = 0.68;
export const receiverY = -0.17;
