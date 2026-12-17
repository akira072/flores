// Keep all input paths non-cyclic, including keyboard and touch scrolling.
const bound=(index:number,count:number)=>Math.max(0,Math.min(count-1,index));
export function chapterAtOffset(offset:number,chapterHeight:number,count:number){
  return bound(Math.round(offset/Math.max(1,chapterHeight)),count);
}
export function keyboardChapter(key:string,index:number,count:number):number|null{
  switch(key){
    case 'ArrowLeft':return bound(index-1,count);
    case 'ArrowRight':return bound(index+1,count);
    case 'Home':return 0;
    case 'End':return Math.max(0,count-1);
    default:return null;
  }
}
