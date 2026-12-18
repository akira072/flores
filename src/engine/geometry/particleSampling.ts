/** Retain every stride-th XYZ tuple, without creating a view for each tuple. */
export function sampleParticleTriples(values:Float32Array,stride:number):Float32Array{
  if(stride<=1)return values;
  const sample=new Float32Array(Math.ceil(values.length/3/stride)*3);
  for(let i=0,j=0;i<values.length;i+=3*stride,j+=3){
    sample[j]=values[i];
    sample[j+1]=values[i+1];
    sample[j+2]=values[i+2];
  }
  return sample;
}
