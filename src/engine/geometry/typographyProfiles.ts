import type {FlowerId} from '@/data/flowers';

export type TypographyProfile = {
  rowPitch:number;
  minHeight:number;
  maxHeight:number;
  gap:number;
  maxWords:number;
  supportOpacity:number;
  highlight:number;
  exposure:number;
  headTint:string;
  tintStrength:number;
  cluster:boolean;
  // Optional lighting settings used only for language mode.
  headGain?:number;
  inkTint?:string;
  inkLow?:number;
  inkHigh?:number;
};

// Lengths are in flower-space units, not screen pixels.
export const typographyProfiles = {
  rose:      {rowPitch:.105,minHeight:.055,maxHeight:.135,gap:.14,maxWords:8,supportOpacity:.16,highlight:.30,exposure:1.02,headTint:'#ff8fbf',tintStrength:.10,cluster:false},
  lily:      {rowPitch:.140,minHeight:.070,maxHeight:.155,gap:.17,maxWords:8,supportOpacity:.22,highlight:.40,exposure:1.02,headTint:'#fff1c7',tintStrength:.12,cluster:false},
  tulip:     {rowPitch:.125,minHeight:.065,maxHeight:.145,gap:.15,maxWords:8,supportOpacity:.18,highlight:.32,exposure:1.04,headTint:'#ff9db1',tintStrength:.12,cluster:false},
  sunflower: {rowPitch:.120,minHeight:.055,maxHeight:.140,gap:.13,maxWords:12,supportOpacity:.30,highlight:.32,exposure:1.06,headTint:'#ffc34d',tintStrength:.15,cluster:false},
  lavender:  {rowPitch:.100,minHeight:.040,maxHeight:.160,gap:.12,maxWords:8,supportOpacity:.56,highlight:.40,exposure:1.13,headTint:'#b995ff',tintStrength:.18,cluster:false,headGain:1.18,inkTint:'#f3e0ff',inkLow:.13,inkHigh:.43},
  hydrangea: {rowPitch:.100,minHeight:.040,maxHeight:.160,gap:.12,maxWords:8,supportOpacity:.52,highlight:.39,exposure:1.11,headTint:'#a5c8ff',tintStrength:.16,cluster:false,headGain:1.14,inkTint:'#e1efff',inkLow:.13,inkHigh:.43},
} satisfies Record<FlowerId,TypographyProfile>;
