/* ---------- Shared GLSL: sky, materials and the ray tracer ---------- */
const NB=32, NR=5, SUN=V(.16,.15,.95).normalize(),NJ=12;
const U={uFar:{value:0},uTw:{value:new THREE.Vector2(-1,-1)},LEN:{value:1},G:{value:1},uJ:{value:Array.from({length:NJ},()=>new THREE.Vector4(-9,-9,-9,-9))},uPad:{value:new Array(9).fill(-99)},uH:{value:Array.from({length:6},()=>V())},uLt:{value:V(1,1,1)},uAm:{value:V(1,1,1)},uRG:{value:[V(),V()]},uGC:{value:V()},uTime:{value:0},uFr:{value:0},uQ:{value:1},uNB:{value:24},uSun:{value:SUN},uA:{value:Array.from({length:NB},()=>new THREE.Vector4())},uBx:{value:Array.from({length:NB},()=>new THREE.Vector4())},uSI:{value:new THREE.Matrix4()},uCam:{value:V()},uBoost:{value:0},uRv:{value:0},uSR:{value:Array.from({length:NR},()=>new THREE.Matrix4())},uBR:{value:new Array(NR).fill(0)},uPI:{value:new THREE.Vector4(.1,4.1,1.95,0)},uPR:{value:Array.from({length:NR},()=>new THREE.Vector4(.1,4.1))},uCB:{value:Array.from({length:NR},()=>V())},uCL:{value:Array.from({length:NR},()=>V())}};
const LIB=`
precision highp float;precision highp int;
uniform float uTime,uFr,uBoost,uBR[${NR}];uniform vec3 uCB[${NR}],uCL[${NR}];uniform mat4 uSR[${NR}];uniform int uQ,uNB,uRv;uniform vec3 uSun,uCam;uniform vec4 uA[${NB}],uBx[${NB}];uniform mat4 uSI;uniform vec4 uPI,uPR[${NR}]; // where the engines of a ship are: middle, half their length, how far to the side and how high
float W=${W.toFixed(1)},Ws=0.;const float WH=${WH.toFixed(2)};uniform float LEN,G,uPad[9];uniform vec4 uJ[${NJ}];uniform float uFar;uniform vec3 uH[6],uLt,uAm,uRG[2],uGC;
//@roadHidden
//@gateHidden
bool gapAt(float s){s=mod(s,LEN);for(int i=0;i<${NJ};i++)if(s>uJ[i].y&&s<uJ[i].z)return true;return false;}
uniform vec2 uTw;bool noGate(float s){s=mod(s,LEN);if(gateHidden(s))return true;if(s>uTw.x&&s<uTw.y)return true;for(int i=0;i<${NJ};i++)if(s>uJ[i].x-5.&&s<uJ[i].w||s+LEN<uJ[i].w)return true;return false;}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
//@own
// the air: the colours of the map from the horizon up, and the glow around the sun
vec3 air(vec3 d){float s=max(dot(d,uSun),0.),y=max(d.y,0.);
 vec3 hor=mix(uH[0],uH[1],pow(s,3.));
 vec3 mid=mix(uH[2],uH[3],s*s);
 vec3 c=mix(hor,mid,smoothstep(0.,.26,y));c=mix(c,uH[4],smoothstep(.12,.8,y));
 c+=uH[5]*pow(s,40.)*.8;return c;}
//@haze
// a far mountain ridge along the horizon, in front of the sky c
vec3 ridge(vec3 d,vec3 c){float a=atan(d.x,d.z),m=.018+.05*vn(vec2(a*7.+20.,1.))+.018*vn(vec2(a*31.+90.,4.));
 return mix(haze(vec3(d.x,.0,d.z))*vec3(.5,.42,.48),c,smoothstep(m-.002,m+.002,d.y));}
//@sky
//@lit
//@fog
//@roadAt
vec3 railGlow(float side){return side<0.?uRG[0]:uRG[1];}
//@railRest
vec3 rail(float side,float y,float s){
 float st=smoothstep(.05,.0,abs(y-1.12)-.13),lo=smoothstep(.03,.0,abs(y-.22)-.035);
 float ch=step(.5,fract(s/9.+y*.35)),pu=pow(fract(s/(LEN/20.)-uTime*.9),12.);
 return vec3(.022,.018,.02)*(1.+ch)+railGlow(side)*(st*(3.4+9.*pu*(1.-railRest()))*(1.-.35*railRest())+lo*1.6*(1.-.35*railRest()));}
vec3 gate(float e){return vec3(.03,.024,.026)+uGC*2.2*smoothstep(.06,0.,abs(e-.22)-.1);}
float gateD(vec2 p,float w){vec2 q=abs(p-vec2(0.,3.))-vec2(w+2.2,9.5);float c=(q.x+q.y+5.)*.7071;return max(max(q.x,q.y),c);}
//@blocks
#ifdef BLOCKS
//@mono
#endif
float slab(vec3 o,vec3 i,vec3 h,out vec3 n){vec3 a=-i*o,k=abs(i)*h,x=a-k,y=a+k;float t=max(max(x.x,x.y),x.z),f=min(min(y.x,y.y),y.z);if(t>f||t<0.01)return -1.;n=step(vec3(t),x);n*=-sign(i);return t;}
vec3 rot(vec3 v,vec2 c){return vec3(c.x*v.x-c.y*v.z,v.y,c.y*v.x+c.x*v.z);}
vec3 rti(vec3 v,vec2 c){return vec3(c.x*v.x+c.y*v.z,v.y,-c.y*v.x+c.x*v.z);}
float ell(vec3 o,vec3 d,vec3 c,vec3 r){o=(o-c)/r;d/=r;float a=dot(d,d),b=dot(o,d),k=b*b-a*(dot(o,o)-1.);if(k<0.)return -1.;return (-b-sqrt(k))/a;}
bool farShip(vec3 o,vec3 d){o.z-=.9;float b=dot(o,d);return dot(o,o)-b*b>56.||(b>0.&&dot(o,o)>56.);}
bool shipShadow(vec3 o,vec3 d,mat4 M,vec4 e){vec3 so=(M*vec4(o,1.)).xyz,sd=mat3(M)*d;if(farShip(so,sd))return false;
 return ell(so,sd,vec3(0,.1,.3),vec3(1.1,.6,4.8))>0.||ell(so,sd,vec3(-e.z,e.w-.1,e.x+.3),vec3(.5,.4,e.y-.1))>0.||ell(so,sd,vec3(e.z,e.w-.1,e.x+.3),vec3(.5,.4,e.y-.1))>0.;}
// engines out in a wing are higher up: a softer mirror image, and a small one when the wing swings open and their fire dies down
void shipHit(vec3 o,vec3 d,mat4 M,vec4 e,float bo,vec3 body,vec3 liv,inout float T,inout vec3 c){vec3 so=(M*vec4(o,1.)).xyz,sd=mat3(M)*d;if(farShip(so,sd))return;
 float a=ell(so,sd,vec3(0,.15,.1),vec3(1.05,.6,4.9));if(a>0.&&a<T){T=a;c=body;}
 for(int j=0;j<2;j++){float x=j==0?-e.z:e.z;a=ell(so,sd,vec3(x,e.w-.05,e.x),vec3(.5,.42,e.y));if(a>0.&&a<T){T=a;c=liv;}
  a=ell(so,sd,vec3(x,e.w-.05,e.x+e.y+.4),vec3(.42,.36,(1.2+bo*1.2)*clamp((5.-e.z)*.6,.15,1.)));if(a>0.&&a<T){T=a;c=mix(vec3(9.,2.6,.5),vec3(3.,8.,11.),bo)*(e.z>2.2?.45:1.);}}}
/* cheap reject: does the ray pass the box's bounding circle, seen from above? */
bool miss(vec3 o,vec3 d,vec4 a,vec4 b){vec2 c=a.xz-o.xz;float r2=a.w*a.w+b.w*b.w,k=c.x*d.z-c.y*d.x;return k*k>r2*dot(d.xz,d.xz)||(dot(c,d.xz)<0.&&dot(c,c)>r2);}
/* any hit towards the sun */
float shadow(vec3 o,vec3 d,bool ship){vec3 n;
#ifdef BLOCKS
 for(int i=0;i<${NB};i++){if(i>=uNB)break;vec4 a=uA[i],b=uBx[i];if(miss(o,d,a,b))continue;vec3 q=rot(d,b.xy);if(slab(rot(o-a.xyz,b.xy),1./(q+1e-6),vec3(a.w,b.zw),n)>0.)return 0.;}
#endif
 if(ship){if(shipShadow(o,d,uSI,uPI))return 0.;for(int i=0;i<${NR};i++){if(i>=uRv)break;if(shipShadow(o,d,uSR[i],uPR[i]))return 0.;}}
 return 1.;}
vec3 bend(vec3 o,vec3 d,float t,vec2 K){float q=d.z*t;return o+d*t-vec3(K*q*q*.5,0.);}
/* closest hit: monoliths, rails, gates, ship, track. o,d world; lo,ld in the track frame */
vec3 trace(vec3 o,vec3 d,vec3 lo,vec3 ld,vec2 K,bool ship){
 float far=min(min(900.,1.5/max(length(K),1e-4)),.5*W/max(abs(Ws),1e-4));float T=1e9;vec3 c=vec3(0.),n,hn=vec3(0.);int hi=-1;
#ifdef BLOCKS
 for(int i=0;i<${NB};i++){if(i>=uNB)break;vec4 a=uA[i],b=uBx[i];if(miss(o,d,a,b))continue;vec3 q=rot(d,b.xy);float t=slab(rot(o-a.xyz,b.xy),1./(q+1e-6),vec3(a.w,b.zw),n);if(t>0.&&t<T){T=t;hi=i;hn=n;}}
 if(hi>=0){vec4 a=uA[hi],b=uBx[hi];vec3 p=o+d*T;c=mono(rot(p-a.xyz,b.xy),hn,rti(hn,b.xy),vec3(a.w,b.zw),fract(a.x*.0137+a.z*.0071),1.);}
#endif
 for(int j=0;j<2;j++){float sd=j==0?-1.:1.,A=-K.x*ld.z*ld.z*.5,B=ld.x-sd*Ws*ld.z,C=lo.x-sd*W,t=-1.;
  if(abs(A)<1e-6)t=-C/B;else{float D=B*B-4.*A*C;if(D>0.){D=sqrt(D);float t1=(-B-D)/(2.*A),t2=(-B+D)/(2.*A);t=min(t1,t2);if(t<.01)t=max(t1,t2);}}
  if(t>.01&&t<T&&t<far){vec3 p=bend(lo,ld,t,K);if(p.y>0.&&p.y<WH&&!gapAt(p.z)){T=t;c=rail(sd,p.y,p.z);}}}
 if(abs(ld.z)>.02){float dr=sign(ld.z),k=dr>0.?ceil(lo.z/G):floor(lo.z/G);
  for(int j=0;j<3;j++){float t=((k+dr*float(j))*G-lo.z)/ld.z;if(t>.05&&t<T&&t<far&&!noGate((k+dr*float(j))*G)){vec3 p=bend(lo,ld,t,K);float e=gateD(p.xy,max(W+Ws*ld.z*t,8.));if(e>0.&&e<1.3&&p.y>-1.){T=t;c=gate(e);}}}}
 if(!ship&&ld.y<0.){float t=-lo.y/ld.y;if(t>0.&&t<T){vec3 p=bend(lo,ld,t,K);if(abs(p.x)<W&&!gapAt(p.z)){T=t;float e=W-abs(p.x);c=vec3(.016,.014,.017)+haze(reflect(d,vec3(0,1,0)))*.22+railGlow(sign(p.x))*.5*exp(-e*.5);}}}
 if(ship){shipHit(o,d,uSI,uPI,uBoost,vec3(.42,.39,.37),vec3(.75,.12,.03),T,c);for(int i=0;i<${NR};i++){if(i>=uRv)break;shipHit(o,d,uSR[i],uPR[i],uBR[i],uCB[i]*.6,uCL[i]*.9,T,c);}}
 return T>1e8?sky(d):fog(c,d,T);}
vec3 hash3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx)*2.-1.;}
`;
/* Every map can replace these pieces of the materials with its own (map.glsl). A material is put together for one map, so it holds nothing of the others.
   own: what the map needs itself, first of all       ride: how the road moves (rw: how much a place moves along), roadTurn: what that does to its directions
   haze, sky, fog: what the air looks like            lit: how a surface catches the light          mono: the look of the blocks       ground: the land
   roadHidden, gateHidden: parts of the road that are not shown       roadAt: called first in everything that belongs to the road, with the place on the lap
   roadGrid, wetness, roadColour, roadSun, roadLight: the surface of the road       glowing: how bright glowing plants and animals are       railRest: 1 is no light running along the rails */
const GLSL={own:'',ride:`float rw(float s){return 0.;}vec3 ride(vec3 p,float s,float w){return p;}`,roadTurn:`void roadTurn(float s,float w,inout vec3 R,inout vec3 N){}`,
 roadHidden:`bool roadHidden(float s){return false;}`,gateHidden:`bool gateHidden(float s){return false;}`,roadAt:`void roadAt(float s){}`,railRest:`float railRest(){return 0.;}`,
 roadGrid:`vec2 roadGrid(vec2 l){return l;}`,wetness:`float wetness(float w){return w;}`,roadColour:`vec3 roadColour(vec3 al,vec2 l,float fade){return al;}`,roadSun:`float roadSun(){return 1.;}`,roadLight:`vec3 roadLight(vec3 P,vec3 n,vec3 al,float wet){return vec3(0.);}`,
 glowing:`float glowing(){return .35;}`,
 haze:`vec3 haze(vec3 d){return air(d);}`,sky:`vec3 sky(vec3 d){return ridge(d,haze(d));}`,
 fog:`vec3 fog(vec3 c,vec3 d,float t){return mix(c,haze(vec3(d.x,abs(d.y)*.4,d.z)),1.-exp(-t*.00030));}`,
 lit:`vec3 lit(vec3 al,vec3 n,vec3 P,vec3 v,float t){return al*(vec3(5.6,2.3,.95)*uLt*max(dot(n,uSun),0.)*.75+vec3(.24,.32,.36)*uAm*(.7+.3*n.y));}`,
 mono:`vec3 mono(vec3 l,vec3 n,vec3 wn,vec3 h,float id,float sh){
 vec2 q=abs(n.x)>.5?l.zy:abs(n.y)>.5?l.xz:l.xy;float hw=abs(n.x)>.5?h.z:h.x;
 vec2 g=abs(fract(q/vec2(7.,11.))-.5);float ln=smoothstep(.485,.5,max(g.x,g.y));
 vec3 al=mix(vec3(.17,.062,.05),vec3(.085,.05,.055),fract(id*7.3))*(.72+.4*h12(floor(q/vec2(7.,11.))+id));al*=1.-.6*ln;
 vec3 c=al*(vec3(5.6,2.3,.95)*uLt*max(dot(wn,uSun),0.)*sh+vec3(.24,.32,.36)*uAm*(.55+.45*wn.y)+vec3(.35,.12,.07)*max(-wn.y,0.));
 if(abs(n.y)<.5){float k=fract(id*3.7);vec3 e=k<.45?uRG[1]:uRG[0];
  float x=abs(q.x-hw*(fract(id*5.1)-.5)*1.2);
  if(k<.8)c+=e*3.2*smoothstep(.5,.32,x)*step(.12,fract(q.y/46.+id));
  vec2 w=floor(q/vec2(1.75,2.75));float on=step(.94,h12(w+id*91.))*step(.55,vn(w*.09+id*9.));vec2 f=fract(q/vec2(1.75,2.75));
  c+=vec3(2.2,1.2,.55)*on*step(.2,f.x)*step(f.x,.8)*step(.3,f.y)*step(f.y,.7);}
 return c;}`,
 ground:`vec3 ground(vec3 P,vec3 n,vec3 v,float t){float b=vn(vec2(P.y*.11+vn(P.xz*.01)*2.,3.));vec3 al=mix(vec3(.21,.062,.042),vec3(.34,.13,.075),b);al=mix(al,vec3(.13,.055,.055),smoothstep(.75,.95,n.y));return land(al,P,n,t);}`};
const RIDE='//@ride\n',SHARED=[]; // SHARED: the materials that are the same mesh on every map, like the ships. They get the pieces of the map you are on
const dress=(m,map)=>{const g=map.glsl||{},fill=t=>t.replace(/\/\/@(\w+)/g,(_,k)=>k=='blocks'?map.blocks===false?'':'#define BLOCKS':g[k]??GLSL[k]);m.vertexShader=fill(m.raw[0]);m.fragmentShader=fill(m.raw[1]);Object.assign(m.uniforms,map.uniforms);m.needsUpdate=true;return m};
const mat=(vs,fs,o={})=>{const m=new THREE.ShaderMaterial({uniforms:{...U,uFar:{value:0},...(o.uniforms||{})},vertexShader:'',fragmentShader:'',side:o.side??THREE.DoubleSide,...o.p});m.raw=['precision highp float;\n'+vs,LIB+fs];if(!made)SHARED.push(m);if(D)dress(m,D);return m};
const ADD={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.4,14000);
let made=null; // while a map is being built, its meshes are collected here
const add=(g,m)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;scene.add(x);made?.push(x);return x};
const geo=(at,idx)=>{const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,new THREE.Float32BufferAttribute(at[k][0],at[k][1]));if(idx)g.setIndex(idx);return g};

