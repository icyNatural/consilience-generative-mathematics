import type { Vec3 } from './types';

export interface Camera3D {
  yaw: number;   // radians around Y axis
  pitch: number; // radians up/down
  distance: number;
  fovScale: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
  scale: number;
}

export const CANONICAL_CAMERAS = {
  helix: { yaw: -0.62, pitch: 0.36 },
  circle: { yaw: Math.PI / 2, pitch: 0 }, // looking down time axis -> (cos, sin) circle
  sine: { yaw: 0, pitch: 0 },             // looking along Re -> (t, Im) sine wave
  cosine: { yaw: 0, pitch: Math.PI / 2 - 0.01 }, // looking down Im -> (t, Re) cosine wave
} as const;

export function project3D(
  p: Vec3,
  cam: Camera3D,
  cx: number,
  cy: number,
  orthoBlend = 0
): ProjectedPoint {
  const cyaw = Math.cos(cam.yaw);
  const syaw = Math.sin(cam.yaw);
  const cpitch = Math.cos(cam.pitch);
  const spitch = Math.sin(cam.pitch);

  // Rotate around Y (yaw)
  const x1 = p.x * cyaw - p.z * syaw;
  const z1 = p.x * syaw + p.z * cyaw;
  // Rotate around X (pitch)
  const y2 = p.y * cpitch - z1 * spitch;
  const z2 = p.y * spitch + z1 * cpitch;

  const perspScale = cam.fovScale / Math.max(0.8, cam.distance - z2);
  const orthoScale = cam.fovScale / cam.distance;
  const scale = perspScale * (1 - orthoBlend) + orthoScale * orthoBlend;

  return {
    x: cx + x1 * scale,
    y: cy - y2 * scale,
    depth: z2,
    scale,
  };
}
