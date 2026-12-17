export const flowers = [
 {id:'rose',name:'Rose',latin:'Rosa',message:'Some feelings never fade.'},
 {id:'lily',name:'Lily',latin:'Lilium',message:'A quiet kind of grace.'},
 {id:'tulip',name:'Tulip',latin:'Tulipa',message:'Affection in its simplest form.'},
 {id:'sunflower',name:'Sunflower',latin:'Helianthus',message:'Always turn toward the light.'},
 {id:'lavender',name:'Lavender',latin:'Lavandula',message:'A moment of serenity.'},
 {id:'hydrangea',name:'Hydrangea',latin:'Hydrangea',message:'Thank you for being here.'},
] as const;
export type FlowerId = typeof flowers[number]['id'];
export const phrases = [
 ['en','English','I love you'],['fr','French','Je t’aime'],['es','Spanish','Te amo'],['it','Italian','Ti amo'],['de','German','Ich liebe dich'],['pt','Portuguese','Eu te amo'],['ja','Japanese','愛してる'],['ko','Korean','사랑해'],['zh','Chinese','我爱你'],['hi','Hindi (male speaker)','मैं तुमसे प्यार करता हूँ'],['ar','Arabic','أحبك'],['ru','Russian','Я тебя люблю'],['tr','Turkish','Seni seviyorum'],['el','Greek','Σ’ αγαπώ'],['nl','Dutch','Ik hou van jou'],['pl','Polish','Kocham cię'],['sv','Swedish','Jag älskar dig'],['no','Norwegian','Jeg elsker deg'],['da','Danish','Jeg elsker dig'],['fi','Finnish','Rakastan sinua'],['uk','Ukrainian','Я тебе кохаю'],['ro','Romanian','Te iubesc'],['hu','Hungarian','Szeretlek'],['cs','Czech','Miluji tě'],['id','Indonesian','Aku cinta kamu'],['ms','Malay','Saya cinta padamu'],['sw','Swahili','Nakupenda'],['tl','Tagalog','Mahal kita'],['eo','Esperanto','Mi amas vin'],['et','Estonian','Ma armastan sind'],['lv','Latvian','Es tevi mīlu'],['lt','Lithuanian','Aš tave myliu']
] as const;

// The arrangement is a gallery chapter, not another botanical species.
export const chapters = [
  ...flowers,
  {id:'bouquet',name:'Bouquet',latin:'Final arrangement',message:'A bouquet that never fades.'},
] as const;
export type ChapterId = typeof chapters[number]['id'];
export function isFlowerId(id:ChapterId):id is FlowerId{return id!=='bouquet';}
