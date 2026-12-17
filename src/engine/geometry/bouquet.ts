import type {FlowerId} from '@/data/flowers';
import * as T from 'three';

export type BouquetPlacement={id:FlowerId;anchor:[number,number,number];head:[number,number,number];headHeight:number;yaw:number};
export const BOUQUET_BASE=-2.35;
export const bouquetPlacements:readonly BouquetPlacement[]=[
  {id:'lavender',anchor:[-.08,BOUQUET_BASE,-.16],head:[-.98,1.55,-.75],headHeight:4.45,yaw:.22},
  {id:'lily',anchor:[.07,BOUQUET_BASE,-.14],head:[.90,1.20,-.88],headHeight:4.25,yaw:.42},
  {id:'sunflower',anchor:[-.14,BOUQUET_BASE,.04],head:[-1.70,.20,1.36],headHeight:4,yaw:.30},
  {id:'tulip',anchor:[.13,BOUQUET_BASE,-.03],head:[1.52,.56,.22],headHeight:4.70,yaw:-.28},
  {id:'rose',anchor:[-.04,BOUQUET_BASE,.15],head:[-.10,.80,.70],headHeight:4.50,yaw:.38},
  {id:'hydrangea',anchor:[.10,BOUQUET_BASE,.15],head:[.83,-.04,1.08],headHeight:4.35,yaw:-.18},
];
export function bouquetTransform(p:BouquetPlacement){
  const anchor=new T.Vector3(...p.anchor),direction=new T.Vector3(...p.head).sub(anchor);
  const scale=direction.length()/p.headHeight;
  const quaternion=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize())
    .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),p.yaw));
  return {anchor,quaternion,scale};
}
