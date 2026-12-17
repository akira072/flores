import type {ChapterId,FlowerId} from '@/data/flowers';

export type FlowerTransition = {
  from: ChapterId;
  to: ChapterId;
  started: number|null;
  duration: number;
  reduced: boolean;
};
export type SpeciesTransition=FlowerTransition&{from:FlowerId;to:FlowerId};
export const isSpeciesTransition=(t:FlowerTransition):t is SpeciesTransition=>t.from!=='bouquet'&&t.to!=='bouquet';
export const MORPH_DURATION=1800;
export const BOUQUET_DURATION=2400;
export const REDUCED_DURATION=320;
export const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
export const ease=(v:number)=>{const t=clamp01(v);return t*t*(3-2*t);};
export function sampleTransition(t:FlowerTransition,now:number){
  const p=t.started===null?0:clamp01((now-t.started)/t.duration);
  if(t.reduced)return {progress:p,morph:0,travel:p,from:1-ease(p*2),to:ease(p*2-1)};
  // No one-to-six point pairing: the arrangement enters as six whole flowers.
  // The two gallery chapters never overlap.
  if(!isSpeciesTransition(t))return {
    progress:p,morph:0,travel:ease((p-.25)/.75),
    from:1-ease(p/.32),to:ease((p-.35)/.65)
  };
  const from=1-ease(p/.20),to=ease((p-.80)/.20);
  return {progress:p,morph:1-from-to,travel:ease((p-.20)/.60),from,to};
}
export function opacityFor(id:ChapterId,t:FlowerTransition|null,now:number){
  if(!t)return 1;
  const frame=sampleTransition(t,now);
  return id===t.from?frame.from:id===t.to?frame.to:0;
}
