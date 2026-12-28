MAPS.push((()=>{
// this map's pieces of the materials, see GLSL in core/light.js
const PIECES={
sky:`// polar night: stars, a pale moon, and northern lights in two moving curtains
vec3 skyIce(vec3 d){vec3 c=haze(d);float s=dot(d,uSun);c+=vec3(3.4,4.6,5.6)*smoothstep(.9991,.9993,s)+vec3(.10,.17,.24)*pow(max(s,0.),260.);
 if(d.y>.015){vec2 q=d.xz/(d.y+.16);vec2 g=d.xz/(d.y+.4)*70.;float st=h12(floor(g));c+=vec3(.8,.95,1.2)*step(.9925,st)*smoothstep(.45,.1,length(fract(g)-.5))*(.5+.5*sin(uTime*2.+st*900.))*smoothstep(.05,.3,d.y);
  for(int i=0;i<2;i++){float k=float(i),t=uTime*(.018+.008*k),w=fbm(vec2(q.x*.42+k*7.+t,q.y*.17-t*.7)),e=1.-abs(2.*w-1.),b=pow(e,9.)*1.5+pow(e,3.)*.13,ray=.45+.75*vn(vec2(q.x*7.+q.y*2.+k*30.,t*9.));
   c+=mix(vec3(.05,1.25,.62),vec3(.72,.16,1.45),smoothstep(.16,.62,d.y+k*.12+.2*(ray-.6)))*b*ray*smoothstep(.02,.16,d.y)*(1.-.55*smoothstep(.55,1.,d.y))*(1.05-.35*k);}}
 return c;}
vec3 sky(vec3 d){return ridge(d,skyIce(d));}`,
mono:`vec3 mono(vec3 l,vec3 n,vec3 wn,vec3 h,float id,float sh){
 vec2 q=abs(n.x)>.5?l.zy:abs(n.y)>.5?l.xz:l.xy;float hw=abs(n.x)>.5?h.z:h.x;
 float v=fbm(q*.055+id*40.),k=0.,up=smoothstep(.5,.9,wn.y);
  for(int i=0;i<3;i++){float a=float(i)*1.15+id*6.+.4,x=dot(q,vec2(cos(a),sin(a)))*.034+vn(q*.05+a)*.55+id*9.;k+=smoothstep(.022,0.,abs(fract(x)-.5))*smoothstep(.42,.62,vn(q*.045+a*5.));}
  vec3 al=mix(mix(vec3(.030,.085,.14),vec3(.13,.29,.40),v),vec3(.42,.52,.62),up);
  vec3 c=al*(vec3(5.6,2.3,.95)*uLt*max(dot(wn,uSun),0.)*sh+vec3(.24,.32,.36)*uAm*(.6+.4*wn.y)+vec3(.02,.20,.13)*(.4+.6*wn.y));
  if(abs(n.y)<.5){c+=vec3(.05,.22,.30)*k*(.35+.65*v)+vec3(.012,.085,.11)*smoothstep(26.,0.,h.y-l.y)*(.4+v);float x=abs(q.x-hw*(fract(id*5.1)-.5)*1.2);if(fract(id*3.7)<.32)c+=(fract(id*9.1)<.5?uRG[0]:uRG[1])*2.2*smoothstep(.4,.25,x)*step(.12,fract(q.y/46.+id));}
  return c;}`,
wetness:`float wetness(float w){return mix(w,1.,.6);}`,
roadColour:`// cracks in the ice
vec3 roadColour(vec3 al,vec2 l,float fade){return al*vec3(.8,1.5,2.1)+vec3(.012,.030,.040)*smoothstep(.05,0.,abs(vn(l*vec2(.35,.12)+9.)-.5))*fade;}`,
ground:`vec3 ground(vec3 P,vec3 n,vec3 v,float t){float b=vn(vec2(P.y*.11+vn(P.xz*.01)*2.,3.));vec3 al=mix(mix(vec3(.040,.095,.16),vec3(.10,.20,.29),b),vec3(.40,.48,.58),smoothstep(.45,.85,n.y));vec3 c=land(al,P,n,t);return c+al*vec3(.02,.17,.12)*max(n.y,0.);}`};
return{name:'Vertigo',text:'Polar night. Slippery ice, long stretches upside down, and ten loops, four of them so close together that you race side by side.',start:[0,60,-400],slip:1,
 corners:[[0,560,62,140,17],[1200,560,66,135,16],[1200,-240,58,130,18],[640,-240,58,130,18],[640,-1040,98,130,17],[0,-1040,114,130,18],[0,560,112,140,17],[800,560,116,130,16],[800,-640,124,150,14],[0,-640,60,125,20]],
 startWide:[[0,22],[60,22],[420,16]],loops:{1:[[45,68,42],[40,68,-42],[40,68,42]],4:[[90,82,44]],7:[[60,112,48],[200,75,-28,4]]},loopCorner:{8:92},rolls:[],
 spins:[[3,120,3,430,1],[5,250,5,520,.5],[6,330,6,600,.5]],
 jumps:[[null,470,90,45,2.5,4,.85],[2,75,75,40,2,3.5,.75]],air:[],
 look:{sun:[-.42,.40,.80],h:[[.030,.085,.125],[.10,.20,.30],[.010,.034,.070],[.03,.07,.13],[.002,.008,.024],[.10,.18,.28]],light:[.30,1.05,3.6],amb:[.55,.95,1.5],rails:[[.08,1.45,.95],[.85,.25,1.75]],gate:[1.7,2.6,3.2],rays:[.25,.4,.55],dust:[.8,1.05,1.3]},
 icon:['#5cc8ff','<circle cx="12" cy="11.500" r="8"/><path d="M1 20.500l22-2"/>'],
 music:{key:32,keys:3,order:['roll','drive','drop','roll','brk','drive','roll','drop','drive','brk','roll','drop','drive'],bells:true}, // rolling breaks and cold bells
 // upside down, the bank has to lean the other way
 lean:()=>(bank,s,w,a)=>bank*Math.cos(a),
 glsl:PIECES}
})());
