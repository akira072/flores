// Small, bounded droplet bursts around the edge of the moving selection pill.
// Coordinates are percentages of the pill, not fixed distances from its centre.
export const GOOEY_BURST_MS = 1100;
export const GOOEY_PARTICLE_COUNT = 14;

type Edge = { x: number; y: number; nx: number; ny: number };
export type GooeyParticle = {
  x: number;
  y: number;
  insideX: number;
  insideY: number;
  spreadX: number;
  spreadY: number;
  size: number;
  delay: number;
  duration: number;
};

const perimeter: Edge[] = [
  ...[15, 29, 43, 57, 71, 85].flatMap(x => [
    { x, y: 0, nx: 0, ny: -1 },
    { x, y: 100, nx: 0, ny: 1 },
  ]),
  { x: 0, y: 50, nx: -1, ny: 0 },
  { x: 100, y: 50, nx: 1, ny: 0 },
];

export function createGooeyParticles(random: () => number = Math.random): GooeyParticle[] {
  return perimeter.map(({ x, y, nx, ny }, i) => {
    const reach = nx ? 8 + random() * 2 : 11 + random() * 5.5;
    const drift = (random() - .5) * 12;
    return {
      x, y,
      insideX: -nx * 7,
      insideY: -ny * 7,
      spreadX: nx * reach - ny * drift,
      spreadY: ny * reach + nx * drift,
      size: 9 + random() * (nx ? 3 : 5),
      delay: (i % 4) * 25 + random() * 20,
      duration: 760 + random() * 140,
    };
  });
}
