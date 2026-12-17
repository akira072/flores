export const styles={rose:.24,lily:.38,tulip:.29,sunflower:.42,lavender:.65,hydrangea:.33} as const;
// Always fully formed. All three visual passes share the same subtle deformation.
export const motion=`uniform float time;uniform float sway;
vec3 living(vec3 p){
 float h=max(0.,p.y+2.95);float head=smoothstep(.65,1.15,p.y);
 p.x+=sin(time*sway+h*.65)*.018*h*h;
 p.z+=sin(time*sway*.7+h*.4)*.009*h*h;
 p.xz*=1.+head*.012*sin(time*1.2+p.y*2.);
 return p;
}`;
// Two-sided botanical surfaces: soft key, directional fill and rim.
// Colours are linear until the final display transform.
export const light=`vec3 lit(vec3 pigment,vec3 n,vec3 eye){
 n=normalize(n);eye=normalize(eye);
 float key=abs(dot(n,normalize(vec3(-.55,.85,.65))));
 float fill=abs(dot(n,normalize(vec3(.65,.15,.4))));
 float rim=pow(1.-abs(dot(n,eye)),2.5);
 vec3 result=pigment*(.64+.52*key+.17*fill);
 result+=pigment*rim*.22;
 return pow(clamp(result,vec3(.0001),vec3(1.)),vec3(.4545));
}`;
