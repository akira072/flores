'use client';

import {useEffect,useState} from 'react';
import {ease,type FlowerTransition} from '@/engine/transitions/timeline';
import LaserFlow from '@/components/animations/LaserFlow';

interface TitleLaserProps {
  color: string;
  reduced: boolean;
  targetColor?: string;
  transition?: FlowerTransition|null;
}

export default function TitleLaser({
  color,
  reduced,
  targetColor=color,
  transition=null,
}: TitleLaserProps) {
  const [tint,setTint]=useState<{started:number|null;color:string}>({started:null,color});
  useEffect(()=>{
    if(reduced||!transition||transition.started===null)return;
    const start=transition.started;
    const a=parseInt(color.slice(1),16),b=parseInt(targetColor.slice(1),16);
    const tick=()=>{
      const t=ease((performance.now()-start)/transition.duration);
      const channels=[16,8,0].map(shift=>Math.round(((a>>shift)&255)*(1-t)+((b>>shift)&255)*t));
      setTint({started:start,color:'#'+channels.map(c=>c.toString(16).padStart(2,'0')).join('')});
    };
    const timer=window.setInterval(tick,50);
    return()=>window.clearInterval(timer);
  },[color,targetColor,transition,reduced]);
  if (reduced) return null;

  return (
    <div className="title-laser" aria-hidden="true">
      <LaserFlow
        beamPosition={0.4}
        color={transition&&transition.started!==null&&tint.started===transition.started?tint.color:color}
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
        dpr={1.5}
      />
    </div>
  );
}