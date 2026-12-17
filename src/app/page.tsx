'use client';
import dynamic from 'next/dynamic';
import {useState,useSyncExternalStore,useEffect,useRef,useCallback} from 'react';
import {flowers} from '@/data/flowers';
import TitleLaser from '@/components/animations/TitleLaser';
const Scene=dynamic(()=>import('@/components/canvas/FlowerScene').then(m=>m.default),{ssr:false});
function subscribe(cb:()=>void){const m=window.matchMedia('(prefers-reduced-motion: reduce)');m.addEventListener('change',cb);return ()=>m.removeEventListener('change',cb);}
const colors=['#ff477e','#fff1d6','#ff7868','#ffc83d','#a78bfa','#79b8ff'];
export default function Home(){
 const [text,setText]=useState(false),[index,setIndex]=useState(0);
 const reduced=useSyncExternalStore(subscribe,()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,()=>true);
 const chapters=useRef<(HTMLDivElement|null)[]>([]);
 const go=useCallback((i:number)=>chapters.current[Math.max(0,Math.min(flowers.length-1,i))]?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'}),[reduced]);
 useEffect(()=>{const update=()=>setIndex(Math.max(0,Math.min(flowers.length-1,Math.round(window.scrollY/Math.max(1,window.innerHeight)))));window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};},[]);
 const flower=flowers[index];
 return <main className="journey"><div className={`flores cinematic mood-${flower.id}`} style={{'--laser':colors[index]} as React.CSSProperties}><div className="atmosphere" aria-hidden="true"/><div className="stage scene-enter" key={flower.id}><Scene id={flower.id} typography={text} reduced={reduced}/></div><header>flores. <small>BOTANICAL STUDY / {String(index+1).padStart(3,'0')}</small></header><div className="laser-panel"><TitleLaser color={colors[index]} reduced={reduced}/><section key={flower.id} className="title-enter"><small>{String(index+1).padStart(2,'0')} / {flower.latin.toUpperCase()}</small><h1>{flower.name}.</h1><p>{flower.message}</p></section></div><footer><button onClick={()=>setText(t=>!t)} aria-pressed={text}>{text?'Language mode':'Particle mode'}</button><nav aria-label="Flower selection"><button aria-label="Previous flower" disabled={index===0} onClick={()=>go(index-1)}>←</button><span>{index+1} / {flowers.length}</span><button aria-label="Next flower" disabled={index===flowers.length-1} onClick={()=>go(index+1)}>→</button></nav><small>SCROLL / DRAG TO EXPLORE</small></footer><div className="chapter-progress" aria-hidden="true">{flowers.map((f,i)=><span key={f.id} className={i===index?'active':''}/>)}</div></div><div className="chapter-track" aria-hidden="true">{flowers.map((f,i)=><div key={f.id} ref={el=>{chapters.current[i]=el;}} className="chapter"/>)}</div></main>;
}
