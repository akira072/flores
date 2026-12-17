import * as T from 'three';

export type SurfaceKind = 'petal' | 'leaf' | 'stem' | 'center';
export type SurfaceFn = (u: number, v: number) => T.Vector3;

// Sample tangents inside the actual parameter domain, including at the edges.
export function surfaceNormal(fn: SurfaceFn, u: number, v: number) {
  const e = .001;
  const safeU = Math.max(e, Math.min(1 - e, u));
  const du = fn(Math.min(1, safeU + e), v).sub(fn(Math.max(0, safeU - e), v));
  const dv = fn(safeU, Math.min(1, v + e)).sub(fn(safeU, Math.max(-1, v - e)));
  const n = du.cross(dv);
  return n.lengthSq() > 1e-20 ? n.normalize() : new T.Vector3(0, 1, 0);
}

// Pigment detail only: never modifies the approved surface positions.
export function pigment(color: T.Color, kind: SurfaceKind, u: number, v: number, species: string) {
  const edge = Math.pow(Math.abs(v), 7);
  const tip = Math.pow(u, 6);
  const root = Math.pow(1 - u, 2);
  const ridge = Math.exp(-Math.pow(v * 13, 2));
  if (kind === 'leaf') {
    const branches = Math.pow(.5 + .5 * Math.cos(29 * u - 9 * Math.abs(v)), 14);
    return color.multiplyScalar(.76 + .23 * (1 - edge) + .24 * ridge + .16 * branches);
  }
  if (kind === 'stem') return color.multiplyScalar(.83 + .16 * Math.cos(v * Math.PI * 5) ** 2);
  if (kind === 'center') return color.multiplyScalar(.85 + .16 * Math.sin(u * 38 + v * 12) ** 2);
  const veins = Math.pow(.5 + .5 * Math.cos(v * (species === 'tulip' ? 24 : 17) + u * 2), 12);
  const depth = species === 'rose' ? .26 : .16;
  const freckles = species === 'lily' && u < .64
    ? .18 * Math.pow(.5 + .5 * Math.sin(u * 79 + v * 43) * Math.cos(v * 69 - u * 37), 10)
    : 0;
  return color.multiplyScalar(.94 - depth * root + .12 * tip + .12 * edge + .10 * veins - freckles);
}
