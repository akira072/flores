'use client';
import dynamic from 'next/dynamic';
import {useState,useSyncExternalStore} from 'react';
const Scene=dynamic(()=>import('@/components/canvas/FlowerScene').then(m=>m.default),{ssr:false});
function subscribe(cb:()=>void){const m=window.matchMedia('(prefers-reduced-motion: reduce)');m.addEventListener('change',cb);return ()=>m.removeEventListener('change',cb);}
export default function Home(){const [text,setText]=useState(false);const reduced=useSyncExternalStore(subscribe,()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,()=>true);return <main className="flores"><div className="stage"><Scene typography={text} reduced={reduced}/></div><header>flores. <small>BOTANICAL STUDY / 001</small></header><section><small>01 / ROSA</small><h1>Rose.</h1><p>Some feelings never fade.</p></section><footer><button onClick={()=>setText(!text)} aria-pressed={text}>{text?'Particle mode':'Language mode'}</button><small>DRAG TO EXPLORE</small></footer></main>}
