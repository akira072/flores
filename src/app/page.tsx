'use client';
import dynamic from 'next/dynamic';
import {useState,useSyncExternalStore,useEffect,useRef,useCallback} from 'react';
import {chapters as gallery,type ChapterId} from '@/data/flowers';
import {MORPH_DURATION,BOUQUET_DURATION,REDUCED_DURATION,type FlowerTransition} from '@/engine/transitions/timeline';
import {chapterAtOffset,keyboardChapter} from '@/engine/transitions/navigation';
import TitleLaser from '@/components/animations/TitleLaser';
import MusicPlayer from '@/components/music/MusicPlayer';
import LanguageReader from '@/components/accessibility/LanguageReader';
import type {Atlas} from '@/engine/typography/atlas';
import SceneBoundary,{SceneUnavailable} from '@/components/canvas/SceneBoundary';
const Scene=dynamic(()=>import('@/components/canvas/FlowerScene'),{
 ssr:false,
 loading:()=> <div className="scene-unavailable" role="status">Preparing flowers…</div>,
});
function subscribe(cb:()=>void){const m=window.matchMedia('(prefers-reduced-motion: reduce)');m.addEventListener('change',cb);return ()=>m.removeEventListener('change',cb);}
const colors=['#ff477e','#fff1d6','#ff7868','#ffc83d','#a78bfa','#79b8ff','#e9b6d1'];
type Journey={index:number;transition:FlowerTransition|null};
type Mode={kind:'particle'|'loading'|'error'}|{kind:'language';atlas:Atlas};
const indexOf=(id:ChapterId)=>gallery.findIndex(f=>f.id===id);
function nextJourney(index:number,target:number,reduced:boolean):Journey{
 return {index,transition:target===index?null:{from:gallery[index].id,to:gallery[target].id,started:null,duration:reduced?REDUCED_DURATION:gallery[index].id==='bouquet'||gallery[target].id==='bouquet'?BOUQUET_DURATION:MORPH_DURATION,reduced}};
}
export default function Home(){
 const [mode,setMode]=useState<Mode>({kind:'particle'});
 const modeRequest=useRef(0);
 const text=mode.kind==='language';
 const [sceneUnavailable,setSceneUnavailable]=useState(false);
 const [{index,transition},setJourney]=useState<Journey>({index:0,transition:null});
 const reduced=useSyncExternalStore(subscribe,()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,()=>true);
 const chapters=useRef<(HTMLDivElement|null)[]>([]);
 const track=useRef<HTMLDivElement|null>(null);
 const desired=useRef(0);
 const go=useCallback((i:number)=>chapters.current[Math.max(0,Math.min(gallery.length-1,i))]?.scrollIntoView({behavior:'instant',block:'start'}),[]);
 const onUnavailable=useCallback(()=>{
   modeRequest.current++;
   setMode({kind:'particle'});
   setSceneUnavailable(true);
   setJourney({index:desired.current,transition:null});
 },[]);
 useEffect(()=>{
   let frame=0,previousWidth=window.innerWidth;
   const update=()=>{
     frame=0;
     const height=chapters.current[0]?.getBoundingClientRect().height??window.innerHeight;
     let offset=track.current?-track.current.getBoundingClientRect().top:window.scrollY;
     const width=window.innerWidth;
     if(Math.abs(width-previousWidth)>20){
       // A rotation changes every chapter height. Keep the selected chapter
       // rather than interpreting the old pixel offset as a new chapter.
       const chapter=chapters.current[desired.current];
       if(chapter){chapter.scrollIntoView({behavior:'instant',block:'start'});offset=desired.current*height;}
     }
     previousWidth=width;
     const target=chapterAtOffset(offset,height,gallery.length);
     desired.current=target;
     setJourney(prev=>{
       if(sceneUnavailable||(reduced&&prev.transition&&!prev.transition.reduced))return prev.index===target&&!prev.transition?prev:{index:target,transition:null};
       return prev.transition||prev.index===target?prev:nextJourney(prev.index,target,reduced);
     });
   };
   // Coalesce scroll events and measure real 100dvh chapter height instead
   // of assuming innerHeight matches it when mobile browser chrome changes.
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
   window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
   window.visualViewport?.addEventListener('resize',schedule);
   const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);
   if(track.current)observer?.observe(track.current);
   update();
   return()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('resize',schedule);};
 },[reduced,sceneUnavailable]);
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
 // If a renderer never delivers its first transition frame, keep the
 // journey usable in text-only mode. Hidden tabs do not spend this budget.
 useEffect(()=>{
   if(!transition||transition.started!==null||sceneUnavailable)return;
   let timer:number|undefined;
   const schedule=()=>{
     window.clearTimeout(timer);
     if(!document.hidden)timer=window.setTimeout(onUnavailable,12000);
   };
   document.addEventListener('visibilitychange',schedule);
   schedule();
   return()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',schedule);};
 },[transition,sceneUnavailable,onUnavailable]);
 const flower=gallery[index],targetIndex=transition?indexOf(transition.to):index;
 const incoming=gallery[targetIndex],running=transition?.started!==null&&transition!==null;
 const locked=transition!==null;
 const duration=transition?.duration??MORPH_DURATION;
 useEffect(()=>{
   const onKey=(e:KeyboardEvent)=>{
     if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat)return;
     if(document.querySelector('dialog[open]'))return;
     if(e.target instanceof Element&&(e.target.closest('input,textarea,select,[role="textbox"],[data-music-controls]')||(e.target instanceof HTMLElement&&e.target.isContentEditable)))return;
     const target=keyboardChapter(e.key,index,gallery.length);
     if(target===null)return;
     e.preventDefault();
     if(!locked&&target!==index)go(target);
   };
   window.addEventListener('keydown',onKey);
   return()=>window.removeEventListener('keydown',onKey);
 },[index,locked,go]);
 const modeUnavailable=locked||sceneUnavailable||mode.kind==='loading';
 const switchMode=async()=>{
   if(modeUnavailable)return;
   if(text){setMode({kind:'particle'});return;}
   const request=++modeRequest.current;
   setMode({kind:'loading'});
   try{
     const {getAtlas}=await import('@/engine/typography/atlas');
     const atlas=await getAtlas();
     if(request===modeRequest.current)setMode({kind:'language',atlas});
   }catch{
     if(request===modeRequest.current)setMode({kind:'error'});
   }
 };
 const modeLabel=mode.kind==='loading'?'Loading languages…':mode.kind==='error'?'Retry language mode':text?'Language mode':'Particle mode';
 const modeAccess=mode.kind==='error'?'Language fonts unavailable. Retry language mode':mode.kind==='loading'?'Loading languages':text?'Language mode. Switch to particle mode':'Particle mode. Switch to language mode';
 return <main className="journey">
   <MusicPlayer/>
   <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{flower.name}, chapter {index+1} of {gallery.length}.</div>
   <div className="sr-only" role="status" aria-live="polite">{mode.kind==='error'?'Language fonts failed to load. Particle mode remains available. Retry language mode.':mode.kind==='loading'?'Loading language fonts.':text?'Language mode active.':'Particle mode active.'}</div>
   <div className={`flores cinematic mood-${flower.id}`} style={{'--laser':colors[index],'--transition-ms':duration+'ms'} as React.CSSProperties} aria-busy={locked}>
     <div className="atmosphere" aria-hidden="true"/>
     {transition&&<div key={incoming.id} className={`atmosphere mood-${incoming.id} transition-atmosphere ${running?'is-running':''}`} aria-hidden="true"/>}
     <div className="stage" role={sceneUnavailable?undefined:'img'} aria-label={sceneUnavailable?undefined:`${flower.name} rendered in ${text?'multilingual declarations of love':'colored particles'}`}>
       {sceneUnavailable?<SceneUnavailable/>:<SceneBoundary onUnavailable={onUnavailable}><Scene id={flower.id} atlas={mode.kind==='language'?mode.atlas:null} reduced={reduced} transition={transition} onReady={onReady} onUnavailable={onUnavailable}/></SceneBoundary>}
     </div>
     <header>flores. <small>FOR MY LOVE / {String(index+1).padStart(3,'0')}</small></header>
     <div className="laser-panel">
       {!sceneUnavailable&&<TitleLaser color={colors[index]} targetColor={colors[targetIndex]} transition={transition} reduced={reduced}/>}
       <section key={flower.id} className={running?'transition-title-out':''}><small>{String(index+1).padStart(2,'0')} / {flower.latin.toUpperCase()}</small><h1>{flower.name}.</h1><p>{flower.message}</p></section>
       {transition&&<section key={incoming.id} className={`transition-title-in ${running?'is-running':''}`} aria-hidden="true" style={{'--laser':colors[targetIndex]} as React.CSSProperties}><small>{String(targetIndex+1).padStart(2,'0')} / {incoming.latin.toUpperCase()}</small><h1>{incoming.name}.</h1><p>{incoming.message}</p></section>}
     </div>
     <footer>
       <div className="mode-actions"><button type="button" id="mode-toggle" aria-label={modeAccess} aria-disabled={modeUnavailable} aria-busy={mode.kind==='loading'} onClick={switchMode}>{modeLabel}</button><LanguageReader/></div>
       <nav aria-label="Flower selection"><button type="button" aria-label="Previous flower" aria-keyshortcuts="ArrowLeft" aria-disabled={locked||index===0} onClick={()=>{if(!locked&&index>0)go(index-1);}}>←</button><span aria-hidden="true">{index+1} / {gallery.length}</span><button type="button" aria-label="Next flower" aria-keyshortcuts="ArrowRight" aria-disabled={locked||index===gallery.length-1} onClick={()=>{if(!locked&&index<gallery.length-1)go(index+1);}}>→</button></nav>
       <small>SCROLL / DRAG TO EXPLORE</small>
     </footer>
     <div className="chapter-progress" aria-hidden="true">{gallery.map((f,i)=><span key={f.id} className={i===index?'active':''}/>)}</div>
   </div>
   <div className="chapter-track" ref={track} aria-hidden="true">{gallery.map((f,i)=><div key={f.id} ref={el=>{chapters.current[i]=el;}} className="chapter"/>)}</div>
 </main>;
}
