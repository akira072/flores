import type {FlowerId} from '@/data/flowers';
import {generateFlower} from './collection';

// The generators are deterministic. Keep only the six species' immutable CPU
// data; each mounted renderer still owns and disposes its GPU buffer geometry.
type FlowerData=ReturnType<typeof generateFlower>;
const models=new Map<FlowerId,FlowerData>();
export function getFlowerData(id:FlowerId):FlowerData{
  let model=models.get(id);
  if(!model){
    model=generateFlower(id);
    models.set(id,model);
  }
  return model;
}
