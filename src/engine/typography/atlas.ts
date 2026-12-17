import {phrases} from '@/data/flowers';
import {CanvasTexture,LinearMipmapLinearFilter,LinearFilter} from 'three';
import type {PhraseRect} from '../geometry/calligram';

const script=(code:string)=>['hi','ar','ja','ko','zh'].includes(code)?code:'base';
const family=(code:string)=>'Flores Script '+script(code).toUpperCase();
const fontFor=(code:string)=>'700 64px "'+family(code)+'", sans-serif';
let fontsPending:Promise<void>|undefined;
async function prepareFonts(){
  const groups=['base','hi','ar','ja','ko','zh'];
  const faces=await Promise.all(groups.map(async group=>{
    const extension=['ja','ko','zh'].includes(group)?'otf':'ttf';
    const face=new FontFace(family(group),'url("/fonts/flores-'+group+'.'+extension+'")',{weight:'700'});
    return face.load();
  }));
  for(const face of faces)document.fonts.add(face);
}
function loadFonts(){
  if(!fontsPending)fontsPending=prepareFonts().catch(error=>{fontsPending=undefined;throw error;});
  return fontsPending;
}
export type Atlas={texture:CanvasTexture; entries:PhraseRect[]};
let pending:Promise<Atlas>|undefined;

async function build():Promise<Atlas>{
  await loadFonts();
  await Promise.all(phrases.map(([code,,text])=>document.fonts.load(fontFor(code),text)));
  await document.fonts.ready;
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Canvas text rendering is unavailable');
  const pad=14;
  const cells=phrases.map(([code,,text])=>{
    ctx.font=fontFor(code);ctx.direction=code==='ar'?'rtl':'ltr';ctx.textAlign='left';ctx.textBaseline='alphabetic';
    const m=ctx.measureText(text);
    const left=m.actualBoundingBoxLeft||0;
    const right=Math.max(m.width,m.actualBoundingBoxRight);
    const ascent=m.actualBoundingBoxAscent||64,descent=m.actualBoundingBoxDescent||16;
    return {code,text,left,ascent,w:Math.ceil(left+right+pad*2),h:Math.ceil(ascent+descent+pad*2)};
  });
  const width=2048;
  let x=0,y=0,rowHeight=0;
  const packed=cells.map(cell=>{
    if(cell.w>width)throw new Error('Phrase exceeds atlas width');
    if(x+cell.w>width){x=0;y+=rowHeight;rowHeight=0;}
    const result={...cell,x,y};x+=cell.w;rowHeight=Math.max(rowHeight,cell.h);return result;
  });
  const height=2**Math.ceil(Math.log2(y+rowHeight));
  canvas.width=width;canvas.height=height;
  ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='alphabetic';
  const entries=packed.map(cell=>{
    ctx.font=fontFor(cell.code);ctx.direction=cell.code==='ar'?'rtl':'ltr';
    ctx.fillText(cell.text,cell.x+pad+cell.left,cell.y+pad+cell.ascent);
    const uv:PhraseRect['uv']=[cell.x/width,1-(cell.y+cell.h)/height,(cell.x+cell.w)/width,1-cell.y/height];
    return {aspect:cell.w/cell.h,uv};
  });
  // One shared atlas for all six plants, including both sides of a transition.
  // The canvas texture lives for this page session; material geometry is
  // still disposed per flower, and the renderer releases GPU allocations.
  const texture=new CanvasTexture(canvas);
  texture.generateMipmaps=true;texture.minFilter=LinearMipmapLinearFilter;texture.magFilter=LinearFilter;
  return {texture,entries};
}
export function getAtlas(){
  if(!pending)pending=build().catch(error=>{pending=undefined;throw error;});
  return pending;
}
