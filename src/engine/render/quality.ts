// Judge sustained frame pacing rather than a single slow frame during loading.
export type QualityWindow={seconds:number;frames:number;slow:number;fast:number};
export const newQualityWindow=():QualityWindow=>({seconds:0,frames:0,slow:0,fast:0});
export function evaluateQuality(window:QualityWindow,dt:number,dpr:number,ceiling:number,active:boolean){
  if(!active||!Number.isFinite(dt)||dt<=0||dt>.25){
    return {window:newQualityWindow(),dpr};
  }
  const sample={...window,seconds:window.seconds+dt,frames:window.frames+1};
  if(sample.seconds<1.5)return {window:sample,dpr};
  const fps=sample.frames/sample.seconds;
  const slow=fps<43?sample.slow+1:0;
  const fast=fps>55?sample.fast+1:0;
  let next=dpr;
  if(slow>=2)next=Math.max(1,dpr-.25);
  if(fast>=4)next=Math.min(ceiling,dpr+.25);
  return {window:{seconds:0,frames:0,slow:slow>=2?0:slow,fast:fast>=4?0:fast},dpr:next};
}
