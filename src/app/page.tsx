'use client';
import dynamic from 'next/dynamic';
import {useState,useSyncExternalStore,useEffect,useRef,useCallback} from 'react';
import {chapters as gallery,type ChapterId} from '@/data/flowers';
import {MORPH_DURATION,BOUQUET_DURATION,REDUCED_DURATION,type FlowerTransition} from '@/engine/transitions/timeline';
import TitleLaser from '@/components/animations/TitleLaser';
const Scene=dynamic(()=>import('@/components/canvas/FlowerScene'),{ssr:false});
function subscribe(cb:()=>void){const m=window.matchMedia('(prefers-reduced-motion: reduce)');m.addEventListener('change',cb);return ()=>m.removeEventListener('change',cb);}
const colors=['#ff477e','#fff1d6','#ff7868','#ffc83d','#a78bfa','#79b8ff','#e9b6d1'];
type Journey={index:number;transition:FlowerTransition|null};
const indexOf=(id:ChapterId)=>gallery.findIndex(f=>f.id===id);
function nextJourney(index:number,target:number,reduced:boolean):Journey{
 return {index,transition:target===index?null:{from:gallery[index].id,to:gallery[target].id,started:null,duration:reduced?REDUCED_DURATION:gallery[index].id==='bouquet'||gallery[target].id==='bouquet'?BOUQUET_DURATION:MORPH_DURATION,reduced}};
}
export default function Home(){
 const [text,setText]=useState(false);
 const [{index,transition},setJourney]=useState<Journey>({index:0,transition:null});
 const reduced=useSyncExternalStore(subscribe,()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,()=>true);
 const chapters=useRef<(HTMLDivElement|null)[]>([]);
 const desired=useRef(0);
 const go=useCallback((i:number)=>chapters.current[Math.max(0,Math.min(gallery.length-1,i))]?.scrollIntoView({behavior:'instant',block:'start'}),[]);
 useEffect(()=>{
   const update=()=>{
     const target=Math.max(0,Math.min(gallery.length-1,Math.round(window.scrollY/Math.max(1,window.innerHeight))));
     desired.current=target;
     setJourney(prev=>prev.transition||prev.index===target?prev:nextJourney(prev.index,target,reduced));
   };
   window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
   update();
   return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
 },[reduced]);
 const onReady=useCallback((from:ChapterId,to:ChapterId)=>{
   const started=performance.now();
   setJourney(prev=>prev.transition?.from===from&&prev.transition.to===to&&prev.transition.started===null?{...prev,transition:{...prev.transition,started}}:prev);
 },[]);
 useEffect(()=>{
   if(!transition||transition.started===null)return;
   const timer=window.setTimeout(()=>{
     const target=desired.current;
     setJourney(prev=>prev.transition===transition?nextJourney(indexOf(transition.to),target,reduced):prev);
   },Math.max(0,transition.duration-(performance.now()-transition.started)));
   return()=>window.clearTimeout(timer);
 },[transition,reduced]);
 const flower=gallery[index],targetIndex=transition?indexOf(transition.to):index;
 const incoming=gallery[targetIndex],running=transition?.started!==null&&transition!==null;
 const locked=transition!==null;
 const duration=transition?.duration??MORPH_DURATION;
 return <main className="journey">
   <div className={`flores cinematic mood-${flower.id}`} style={{'--laser':colors[index],'--transition-ms':duration+'ms'} as React.CSSProperties} aria-busy={locked}>
     <div className="atmosphere" aria-hidden="true"/>
     {transition&&<div key={incoming.id} className={`atmosphere mood-${incoming.id} transition-atmosphere ${running?'is-running':''}`} aria-hidden="true"/>}
     <div className="stage"><Scene id={flower.id} typography={text} reduced={reduced} transition={transition} onReady={onReady}/></div>
     <header>flores. <small>BOTANICAL STUDY / {String(index+1).padStart(3,'0')}</small></header>
     <div className="laser-panel">
       <TitleLaser color={colors[index]} targetColor={colors[targetIndex]} transition={transition} reduced={reduced}/>
       <section key={flower.id} className={running?'transition-title-out':''}><small>{String(index+1).padStart(2,'0')} / {flower.latin.toUpperCase()}</small><h1>{flower.name}.</h1><p>{flower.message}</p></section>
       {transition&&<section key={incoming.id} className={`transition-title-in ${running?'is-running':''}`} aria-hidden="true" style={{'--laser':colors[targetIndex]} as React.CSSProperties}><small>{String(targetIndex+1).padStart(2,'0')} / {incoming.latin.toUpperCase()}</small><h1>{incoming.name}.</h1><p>{incoming.message}</p></section>}
     </div>
     <footer>
       <button onClick={()=>setText(t=>!t)} aria-pressed={text} disabled={locked}>{text?'Language mode':'Particle mode'}</button>
       <nav aria-label="Flower selection"><button aria-label="Previous flower" disabled={locked||index===0} onClick={()=>go(index-1)}>←</button><span aria-live="polite">{index+1} / {gallery.length}</span><button aria-label="Next flower" disabled={locked||index===gallery.length-1} onClick={()=>go(index+1)}>→</button></nav>
       <small>SCROLL / DRAG TO EXPLORE</small>
     </footer>
     <div className="chapter-progress" aria-hidden="true">{gallery.map((f,i)=><span key={f.id} className={i===index?'active':''}/>)}</div>
   </div>
   <div className="chapter-track" aria-hidden="true">{gallery.map((f,i)=><div key={f.id} ref={el=>{chapters.current[i]=el;}} className="chapter"/>)}</div>
 </main>;
}
