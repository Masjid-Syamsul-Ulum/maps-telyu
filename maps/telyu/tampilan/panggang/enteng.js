// Cahaya panggang untuk mutu "Super ringan", menggantikan GLSL_F di pakai.js. Rumus peta tanahnya sama, sisanya disederhanakan
export const F_ENTENG = `
vec3 pgTanah(vec2 q){vec2 l=(q-pgKL.xy)*pgKL.zw,a=(q-pgKT.xy)*pgKT.zw,ea=min(a,1.-a),el=min(l,1.-l);
 vec3 c=texture2D(pgLuas,clamp(l,0.,1.)).rgb;c*=c*1.3;c=mix(vec3(1.),c,smoothstep(0.,.03,min(el.x,el.y)));
 float t=texture2D(pgLot,clamp(a,0.,1.)).r,y=dot(c,vec3(.2126,.7152,.0722));return c*mix(1.,t*t*1.3/max(y,.03),smoothstep(0.,.03,min(ea.x,ea.y)));}
void pgPasang(vec3 c,float matahari,inout ReflectedLight r,const in PhysicalMaterial m,float dnv){
 c=mix(vec3(1.),c,pgKuat);float y=clamp(dot(c,vec3(.2126,.7152,.0722)),0.,1.);matahari*=smoothstep(.10,.48,y);r.indirectDiffuse*=c;
  r.indirectSpecular*=y;r.directDiffuse*=matahari;r.directSpecular*=matahari;}
`;
