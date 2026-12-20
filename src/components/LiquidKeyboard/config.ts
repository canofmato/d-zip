export const background = '#ffffff';
export const camera = {
  position: [0, 54, 40.5] as [number, number, number],
  // Parallel projection, matching the stage's 2.2:1 aspect ratio.
  left: -6.05,
  right: 6.05,
  top: 2.75,
  bottom: -2.75,
  near: 50,
  far: 85,
  targetY: 0,
};
export const quality = { desktop: 2, mobile: 1.6, environment: 256 };
export const glass = {
  transmission: 1,
  ior: 1.49,
  thickness: 0.6,
  roughness: 0.038,
  dispersion: 3,
};
export const studio = { fill: 0.085, panels: 2.6, exposure: 1 };
export const motion = { depth: 0.18, pressMs: 85, releaseMs: 155 };
export const ink = {
  palette: ['#244BFF', '#8B5CF6', '#FF4FA3', '#FF8A34', '#A3E635', '#22D3EE'],
  radius: 1.8,
  lifetimeMs: 2450,
  limit: 24,
  spread: 4.8,
};
export const receiverY = -0.17;
