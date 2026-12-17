'use client';

import LaserFlow from '@/components/animations/LaserFlow';

interface TitleLaserProps {
  color: string;
  reduced: boolean;
}

export default function TitleLaser({
  color,
  reduced,
}: TitleLaserProps) {
  if (reduced) return null;

  return (
    <div className="title-laser" aria-hidden="true">
      <LaserFlow
        beamPosition={0.4}
        color={color}
        intensity={3.85}
        beamWidth={4.3}
        flare={5}
        spread={2}
        spill={2000}
        fog={7.65}
        dust={2000}
        streaks={2000}
        dots={3.7}
        pulse={1.8}
        speed={1.8}
        seed={8}
        revealRadius={280}
        revealOpacity={0.4}
        mouseInteraction={true}
        intro={true}
        dpr={10}
      />
    </div>
  );
}