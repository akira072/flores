import type {FlowerId} from '@/data/flowers';

export type FlowerTransition = {
  from: FlowerId;
  to: FlowerId;
  started: number|null;
  duration: number;
  reduced: boolean;
};
export const MORPH_DURATION=1800;
export const REDUCED_DURATION=320;
export const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
export const ease=(v:number)=>{const t=clamp01(v);return t*t*(3-2*t);};
export function sampleTransition(t:FlowerTransition,now:number){
  const p=t.started===null?0:clamp01((now-t.started)/t.duration);
  if(t.reduced)return {progress:p,morph:0,travel:p,from:1-ease(p*2),to:ease(p*2-1)};
  const from=1-ease(p/.20),to=ease((p-.80)/.20);
  return {progress:p,morph:1-from-to,travel:ease((p-.20)/.60),from,to};
}
export function opacityFor(id:FlowerId,t:FlowerTransition|null,now:number){
  if(!t)return 1;
  const frame=sampleTransition(t,now);
  return id===t.from?frame.from:id===t.to?frame.to:0;
}
