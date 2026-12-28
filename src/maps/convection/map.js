MAPS.push((()=>{
// what the materials of this map need to know while you race
const OWN={uRM:{value:new THREE.Matrix4()},uRb:{value:new THREE.Vector4(1e6,1e6+1,1e6+2,1e6+3)},uCo:{value:new THREE.Vector4(1e6,1e6+1,1e6+2,0)},uIn:{value:0}};
// this map's pieces of the materials, see GLSL in core/light.js
const PIECES={
ride:`uniform vec4 uRb,uCo;uniform mat4 uRM;
float rw(float s){return smoothstep(uRb.x,uRb.y,s)*(1.-smoothstep(uRb.z,uRb.w,s));}
vec3 ride(vec3 p,float s,float w){vec3 q=mix(p,(uRM*vec4(p,1.)).xyz,w);q.y-=uCo.w*smoothstep(uCo.x,uCo.y,s)*step(s,uCo.z);return q;}`,
own:`uniform float uIn;
vec3 lava(vec2 p){vec2 q=p*.021;float t=uTime*.035,n=fbm(q+vec2(t,-t*.6)+fbm(q*1.8-t)*1.6),k=1.-abs(2.*n-1.),c=pow(k,7.);return mix(vec3(.060,.013,.006),vec3(1.9,.30,.022),c)+vec3(3.4,1.15,.14)*pow(k,30.);}`,
sky:`// smoke rises from the volcano and is lit from below by what is inside. In the crater, everything but the opening above you is rock
vec3 sky(vec3 d){vec3 c=haze(d);
 if(d.y>.01){vec2 q=d.xz/(d.y+.14);float k=smoothstep(.40,.8,fbm(q*vec2(.7,.9)+vec2(uTime*.006,0.)));c=mix(c,mix(vec3(.030,.018,.018),vec3(.42,.11,.040),pow(max(dot(d,uSun),0.),7.)),k*.85*smoothstep(.01,.2,d.y));}
 float R=length(uCam.xz),near=smoothstep(420.,900.,R),el=d.y/max(length(d.xz),.001);
 if(near>0.){float az=atan(d.x,d.z)-atan(-uCam.x,-uCam.z);az-=6.28318*floor(az/6.28318+.5);
  float x=az*R,y=el*R+uCam.y-405.,w=max(y,0.);if(abs(az)<1.5&&y>0.){float pd=fbm(vec2(x*.0042/(1.+w*.0012)+3.,y*.0042-uTime*.045)),pl=smoothstep(1.,.3,abs(x+w*.14+(pd-.5)*(120.+w*.8))/(190.+w*.5));
   c=mix(c,mix(vec3(1.5,.36,.07),vec3(.040,.027,.027),smoothstep(-20.,330.,w+(pd-.5)*260.)),pl*near*(.6+.4*pd));c+=vec3(1.3,.30,.045)*exp(-abs(x)/230.)*exp(-w/130.)*near;}}
 // right above the crater you fly through the glowing smoke itself
 if(near<1.){float a=abs(atan(d.x,d.z)),q=length(d.xz)/(abs(d.y)+.12),sm=fbm(vec2(a*1.6+q*1.1-uTime*.12,q*1.7-uTime*.5)+sin(a)*1.3);c+=(vec3(.95,.23,.045)*smoothstep(.34,.80,sm)+vec3(.12,.035,.02))*(1.-near)*smoothstep(-.1,.6,d.y)*(1.-.6*smoothstep(350.,800.,uCam.y));}
 float az=abs(atan(d.x,d.z)),ht=.012+.030*vn(vec2(az*7.+9.,2.))+.010*vn(vec2(az*31.,5.));if(el<ht)c=haze(vec3(d.x,0.,d.z))*vec3(.22,.19,.20);
 if(uIn>0.)c=mix(c,vec3(.040,.022,.018)+vec3(.62,.13,.022)*exp(-max(d.y+.1,0.)*3.2),uIn*smoothstep(.95,.80,d.y));
 return c;}`,
mono:`vec3 mono(vec3 l,vec3 n,vec3 wn,vec3 h,float id,float sh){
 vec2 q=abs(n.x)>.5?l.zy:abs(n.y)>.5?l.xz:l.xy;float hw=abs(n.x)>.5?h.z:h.x;
 float cl=floor(q.x/3.4),e=smoothstep(.40,.5,abs(fract(q.x/3.4)-.5)),lo=exp(-max(l.y+h.y*.35,0.)*.020);
  vec3 al=vec3(.060,.046,.046)*(.55+.8*h12(vec2(cl,id*50.)))*(1.-.55*e)*(.75+.5*vn(q*vec2(.3,.12)));
  vec3 c=al*(vec3(5.6,2.3,.95)*uLt*max(dot(wn,uSun),0.)*sh+vec3(.24,.32,.36)*uAm*(.6+.4*wn.y)+vec3(1.1,.24,.045)*lo*(1.-.7*max(wn.y,0.)));
  return c;}`,
roadTurn:`void roadTurn(float s,float w,inout vec3 R,inout vec3 N){R=mix(R,mat3(uRM)*R,w);N=mix(N,mat3(uRM)*N,w);}`,
ground:`vec3 ground(vec3 P,vec3 n,vec3 v,float t){float b=vn(vec2(P.y*.11+vn(P.xz*.01)*2.,3.));vec3 al=mix(vec3(.026,.019,.020),vec3(.058,.040,.037),b);vec3 c=land(al,P,n,t);float f=1.-abs(2.*fbm(P.xz*.0052+4.)-1.),low=smoothstep(64.,46.,P.y)*smoothstep(.50,.62,vn(P.xz*.0016+21.)),rv=smoothstep(.955,.985,f)*smoothstep(.35,.8,n.y)*low;c=mix(c,lava(P.xz)*1.3,rv)+vec3(.30,.055,.008)*smoothstep(.80,.97,f)*(1.-rv)*low;return c;}`};
/* The volcano stands at 0,0. cone(r) is the height of its slope; the rim is at 430 m with an opening of 235 m, and inside it only gets wider.
   This is its part of the track: up the slope, over the rim, three widening circles down, and straight across the bottom. That last piece is the slab: it is blasted up out of the crater
   while you race on it. The points jump from its end down here to where that end is when you leave it (TIP), and from there you fly to the slope outside */
const RIM=235,cone=r=>60+370*Math.pow(clamp(1-(r-250)/1150,0,1),1.6),shaft=y=>RIM+Math.max(0,330-y)*1.1,TIP=[330,711,25*Math.PI/180];
function intoCrater(){const o=[],m={},Y=85,put=(x,z,y,q)=>o.push([x,z,y-Y,q]),X=-150;
 for(let z=-1350;z<-440;z+=65)put(X,z,cone(Math.hypot(X,z))+23);
 m.rim=o.length;put(X,-370,378);put(X,-300,394);put(X,-230,387);put(X,-150,367);put(X,-75,346);
 const end=-70/180*Math.PI,d=[Math.cos(end),Math.sin(end)],turn=1124.63/180*Math.PI,M=170;m.circle=o.length;
 for(let i=0;i<=M;i++){const a=Math.PI-turn*i/M,g=i/M,q=150+250*(g<.12?g*g/.24:g-.06)/.94;put(Math.cos(a)*q,Math.sin(a)*q,330-240*i/M)}
 // a tighter bend out of the last circle, so that the track points at the middle
 const a=Math.PI-turn,e=[Math.cos(a),Math.sin(a)],h=[e[1],-e[0]],Q=[-d[1],d[0]];
 for(let i=1;i<=10;i++){const b=i/10*2.0137,u=280+120*Math.cos(b),v=120*Math.sin(b);put(e[0]*u+h[0]*v,e[1]*u+h[1]*v,90,i==10?Q:null)}
 const at=(t,y)=>put(d[0]*t,d[1]*t,y,Q);m.slab=o.length;for(let t=-235;t<420;t+=45)at(t,90);at(418,90);at(428,90);m.up=o.length;at(430,90);
 const[tx,ty,tp]=TIP,E=cone(1000)+25;for(const l of[0,2,12,30])at(tx+l*Math.cos(tp),ty+l*Math.sin(tp));
 const X9=l=>tx+l*Math.cos(tp),Y9=l=>ty+l*Math.sin(tp);for(let i=1;i<=18;i++){const w=i/18,k=1-w,a=k**3,b=3*k*k*w,c=3*k*w*w,f=w**3;at(a*X9(30)+b*X9(240)+c*640+f*1000,a*Y9(30)+b*Y9(240)+c*(E+180)+f*E)}m.down=o.length-1;
 for(let t=1062;t<=1400;t+=62)at(t,cone(t)+25);const l=o[o.length-1];l[3]=null;return{o,y:Y,y1:Y+l[2],marks:m}}
const ERU={T:0,E:0,bang:[],pl:{value:new THREE.Vector4()},ce:{value:new THREE.Vector4(0,445,43,0)},ax:{value:new THREE.Vector2(1,0)}};
/* the slab in the volcano. LIFT.m moves the whole piece from the bottom to where it is now, off is how far its tip still has to go (whoever just left it moves along),
   and drop is how far the circles behind it have sunk into the lava */
let LIFT=null;
function lifted(s,f){const{s0,s1,st}=VOL.slab,q=LIFT;
 if(s>s0&&s<s1-1e-3){const w=Math.min(1,(s-s0)/st);f.p.lerp(f.p.clone().applyMatrix4(q.m),w);for(const v of[f.t,f.u])v.lerp(v.clone().transformDirection(q.m),w).normalize();f.r.crossVectors(f.t,f.u)}
 else if(s>=s1-1e-3)f.p.addScaledVector(q.off,1-ss(0,250,s-s1));else if(q.drop)f.p.y-=q.drop*ss(q.c0,q.c1,s);return f}
/* lava lakes under the jumps in the valley: a long oval with an irregular shore. at(a,m) is the point m metres outside the shore, r(x,z) is below 1 on the lake */
let LAKES=[];const lakes=()=>JUMPS.filter(j=>!j.launch&&!j.need&&frame(j.a).p.y<200).map((j,k)=>{const a=frame(j.a-20).p,b=frame(j.e+20).p,l=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/l,tz=(b.z-a.z)/l,cx=(a.x+b.x)/2,cz=(a.z+b.z)/2,A=l/2+(j.big?40:60),B=j.big?135:118,y=Math.min(a.y,b.y)-(j.big?62:44),w=k*2.4,pw=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
 const edge=t=>1+.09*Math.sin(2*t+w)+.075*Math.sin(3*t+w*1.7+1)+.05*Math.sin(5*t+w*.6)+.03*Math.sin(9*t+w*2.2)+.018*Math.sin(17*t+w)+.012*Math.sin(29*t+w*3);
 return{y,at(t,m,q=1){const e=edge(t)*q,u=pw(Math.cos(t),.8)*A*e,v=pw(Math.sin(t),.8)*B*e,h=Math.hypot(u/A/A,v/B/B)||1,U=u+u/A/A/h*m,W=v+v/B/B/h*m;return[cx+tx*U-tz*W,cz+tz*U+tx*W]},
  r(x,z){const u=pw(((x-cx)*tx+(z-cz)*tz)/A,1.25),v=pw((-(x-cx)*tz+(z-cz)*tx)/B,1.25);return Math.pow(Math.hypot(u,v),.8)/edge(Math.atan2(v,u))}}});
/* the volcano: its slope outside, the crater inside, and lava only down low: under the jumps in the valley and in the lake at the bottom */
function raiseVolcano(){const p=[],l=[],ix=[],A=160,hs=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
 const R=[];for(let i=0;i<N;i+=5){const s=i/N*L;if(s>VOL[0]+40&&s<VOL[1]+90||Math.hypot(F[i].p.x,F[i].p.z)>1700)continue;R.push([F[i].p,inGap(s)?52:21])}
 const under=(x,z,y)=>{for(const[q,h]of R)if(Math.hypot(q.x-x,q.z-z)<85)y=Math.min(y,q.y-h);for(const l of LAKES)if(l.r(x,z)<1.3)y=Math.min(y,l.y-14);return y};
 const rows=[];for(let i=0;i<=22;i++){const y=430-i*18.6;rows.push([shaft(y),y,1])}rows.reverse();for(let i=0;i<=46;i++){const q=RIM+3+Math.pow(i/46,1.25)*1300;rows.push([q,cone(q),0])}
 rows.forEach(([q,y,inside],k)=>{for(let i=0;i<=A;i++){const a=i%A/A*6.28318,c=Math.cos(a),n=Math.sin(a),rim=26*(vn(c*3+9,n*3+9)-.5)+14*(vn(c*11+30,n*11+30)-.5);let Y=y,Q=q;const crown=210*ss(-.25,.75,n)*(.75+.5*vn(c*5+3,n*5+3));
   if(inside){Q+=16*vn(c*9+y*.03+50,n*9+50)-3;Y+=(rim+crown)*ss(330,430,y)}
   else{Y+=crown*Math.pow(1-ss(RIM,RIM+950,q),1.4);const g=vn(c*13+40,n*13+40)*.6+vn(c*31+70,n*31+70)*.4;Y+=mix(rim,(g-.55)*95*ss(1450,700,q)+(vn(c*q*.012+80,n*q*.012+80)-.5)*26,ss(RIM,RIM+130,q))-ss(1250,1530,q)*70}
   const x=c*Q,z=n*Q;p.push(x,y>300||!inside?under(x,z,Y):Y,z);l.push(inside)}
  if(k)for(let i=0;i<A;i++){const b=k*(A+1)+i,d=b-A-1;ix.push(d,b,d+1,d+1,b,b+1)}});
 {const o=[],x=[],NA=64,rows=[];for(let i=0;i<=16;i++)rows.push([i/16,0]);for(let i=1;i<=8;i++)rows.push([1,i/8]);rows.forEach(([r,v],k)=>{for(let i=0;i<=NA;i++){o.push(r,i/NA*6.28318,v);if(k&&i<NA){const b=k*(NA+1)+i,d=b-NA-1;x.push(d,b,d+1,d+1,b,b+1)}}});
  const m=add(geo({position:[o,3]},x),mat(`uniform vec4 pl,ce;uniform vec2 ax;uniform float uTime;varying vec3 P;varying float K;void main(){float R=ce.y*(1.+.35*position.z);vec2 q=vec2(cos(position.y),sin(position.y))*position.x*R*(1.+.05*sin(position.y*7.+uTime*3.)*position.x);
   float a=q.x+ce.x,y=min(ce.z+q.x*pl.z*.7,pl.y+(a-pl.x)*pl.z-26.);y+=ce.w*smoothstep(38.,105.,abs(q.y))*(1.+.35*sin(a*.03-uTime*3.))-24.*smoothstep(.75,1.,position.x)*pl.w;y+=pl.w*(9.*sin(a*.045+uTime*5.)*sin(q.y*.055-uTime*4.)+6.*sin(a*.11-uTime*7.+q.y*.09));y=max(mix(y,40.,position.z),40.);
   P=vec3(ax.x*a-ax.y*q.y,y,ax.y*a+ax.x*q.y);K=position.z;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`uniform vec4 pl;varying vec3 P;varying float K;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec2 q=K>0.?vec2(atan(P.x,P.z)*170.,P.y-uTime*170.):P.xz+vec2(uTime*30.,0.);
   float n=fbm(q*vec2(.03,.022));vec3 c=lava(q*1.6)*(1.1+1.6*pl.w)+vec3(3.2,.62,.05)*pl.w*smoothstep(.42,.72,n)+vec3(5.,2.2,.4)*pl.w*smoothstep(.66,.80,n);gl_FragColor=vec4(fog(c,v,t*.6),1.);}`,{uniforms:{pl:ERU.pl,ce:ERU.ce,ax:ERU.ax}}));m.surge=true}
 add(geo({position:[p,3],aI:[l,1]},ix),mat(`attribute float aI;varying float I;varying vec3 P;void main(){P=position;I=aI;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`uniform vec4 pl,ce;varying float I;varying vec3 P;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,v)>0.)n=-n;
  float a=abs(atan(P.x,P.z)),b=vn(vec2(P.y*.085+vn(vec2(a*14.,P.y*.02))*2.4,a*3.)),g=vn(vec2(a*46.,P.y*.012+length(P.xz)*.004));vec3 al=mix(vec3(.024,.019,.021),vec3(.070,.052,.050),b*.55+g*.45),c;
  if(I>.5){float d=max(P.y-45.,0.);c=al*(vec3(5.2,1.05,.17)*(exp(-d/95.)*1.5+.42)*(.75-.45*n.y)+vec3(6.5,1.45,.20)*pl.w*exp(-abs(P.y-ce.z)/150.)+vec3(.55,.42,.40)*smoothstep(230.,430.,P.y)*(.4+.6*max(n.y,0.)));}
  else{c=al*(vec3(5.2,2.0,.8)*uLt*max(dot(n,uSun),0.)+vec3(.30,.27,.30)*uAm*(.45+.55*n.y)+vec3(2.4,.56,.10)*smoothstep(375.,640.,P.y));}
  gl_FragColor=vec4(fog(c,v,t*(I>.5?1.:.62)),1.);}`,{uniforms:{pl:ERU.pl,ce:ERU.ce}}));
 const q=[],qx=[],quad=(pts)=>{const b=q.length/3;for(const e of pts)q.push(...e);for(let i=1;i<pts.length-1;i++)qx.push(b,b+i,b+i+1)};
 quad(Array.from({length:48},(_,i)=>[Math.cos(i/48*6.2832)*500,42,Math.sin(i/48*6.2832)*500]));
const sh=q.map(()=>0).filter((_,i)=>i%3==0),bp=[],bh=[],bx=[],NA=160;
 for(const l of LAKES){const c=q.length/3,o=bp.length/3,mid=l.at(0,0,0);q.push(mid[0],l.y,mid[1]);sh.push(0);
  // the lava reaches a little under its bank
  [[.55,.55],[.85,.85],[1,1],[1.12,1]].forEach(([f,e],k)=>{for(let i=0;i<NA;i++){const[x,z]=l.at(i/NA*6.28318,0,f);q.push(x,l.y,z);sh.push(e);const n=(i+1)%NA,b=c+1+k*NA;if(!k)qx.push(c,b+i,b+n);else qx.push(b-NA+i,b+i,b-NA+n,b-NA+n,b+i,b+n)}});
  [[-7,-3],[-1,.6],[4,3.5],[11,6.5],[20,7],[34,3],[58,-9],[95,-34],[150,-80]].forEach(([m,y],k)=>{for(let i=0;i<NA;i++){const t=i/NA*6.28318,n=vn(i*.55+m*.13+l.y,m*.09+7)-.5,g=k>1&&k<7?1:.25,[x,z]=l.at(t,m*(1+n*.5*g)),Y=y+n*g*8+(vn(i*1.7,m)-.5)*g*4;bp.push(x,l.y+Y,z);bh.push(k>4?14+k*4:Y);const e=(i+1)%NA,b=o+k*NA;if(k)bx.push(b-NA+i,b+i,b-NA+e,b-NA+e,b+i,b+e)}})}
 if(LAKES.length)add(geo({position:[bp,3],aH:[bh,1]},bx),mat(`attribute float aH;varying float H;varying vec3 P;void main(){P=position;H=aH;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying float H;varying vec3 P;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<0.)n=-n;
  float b=vn(vec2(P.y*.11+vn(P.xz*.01)*2.,3.)),g=vn(P.xz*.35)*.6+vn(P.xz*1.3)*.4;vec3 al=mix(vec3(.026,.019,.020),vec3(.058,.040,.037),b)*(.65+.7*g);
  vec3 c=al*(vec3(5.2,2.0,.8)*uLt*max(dot(n,uSun),0.)+vec3(.20,.27,.32)*uAm*(.5+.5*n.y))+al*vec3(26.,5.2,.8)*exp(-max(H,0.)*.28)*(.4+.6*g);gl_FragColor=vec4(fog(c,v,t),1.);}`));
 add(geo({position:[q,3],aE:[sh,1]},qx),mat(`attribute float aE;varying float E;varying vec3 P;void main(){P=position;E=aE;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying float E;varying vec3 P;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 c=lava(P.xz)*1.1;
  // towards the shore the lava cools down to a dark crust with glowing cracks
  float k=smoothstep(.70,.98,E+(vn(P.xz*.045)-.5)*.34);c=mix(c,vec3(.050,.016,.011)*(.6+.8*vn(P.xz*.4))+c*.16,k);gl_FragColor=vec4(fog(c,v,t),1.);}`))}
let shook=0,blew=0;function fireSounds(dt){const s=mod(S.s),V9=VOL.slab,x=ss(VOL[0]-100,V9.s0,s);if(!S.dead&&race.mode=='race'){if(x>0&&ERU.E<=.05&&s<V9.s1&&(shook-=dt)<=0){shook=1.35-.5*x;sfx('rumble',null,x)}if(ERU.E>.05&&blew<=.05&&s<V9.s1)sfx('erupt')}blew=ERU.E}
/* The eruption. Everybody sees their own: it starts when you drive onto the slab and keeps pace with you, or runs ahead if you are slow, so that the slab is at the top when you jump.
   POSE: how far you are along the slab, where its beginning is (metres from the middle of the crater, height) and how steep it stands */
const POSE=[[0,-235,90,0],[.05,-235,90,0],[.15,-238,97,8],[.30,-268,112,38],[.45,-240,165,50],[.65,-238,255,48],[.85,-262,350,35],[1,-272,430,25]];
const slabAt=x=>{x=clamp(x,0,1);let i=0;while(i<POSE.length-2&&x>POSE[i+1][0])i++;const m=(j,k)=>{const a=POSE[Math.max(0,j-1)],b=POSE[Math.min(POSE.length-1,j+1)];return(b[k]-a[k])/(b[0]-a[0])},A=POSE[i],B=POSE[i+1],h=B[0]-A[0],w=(x-A[0])/h;
 return[1,2,3].map(k=>{const a=A[k],b=B[k],flat=i<1;return flat?a:(2*w**3-3*w*w+1)*a+(w**3-2*w*w+w)*h*(i==1?0:m(i,k))+(3*w*w-2*w**3)*b+(w**3-w*w)*h*m(i+1,k)})};
function erupt(){const V9=VOL.slab,s=mod(S.s),q=ERU,x=(s-V9.s0)/(V9.s1-V9.s0),dt=clamp(time-(q.lt??time),0,.1),j=JUMPS.find(j=>j.launch);q.lt=time;
 const on=s>V9.s0-10&&s<j.e+250;if(!on){q.T=q.E=0}else{if(x>.05)q.T+=dt;q.E=x>=1?1:Math.max(q.E,x,x>.05?Math.min(1,.05+q.T/3.4):0)}
 const E=q.E,pre=ss(V9.s0-900,V9.s0,s)*(s<j.e?1:0),A=F[V9.k0+1],len=V9.s1-V9.s0,d=q.d||=V(),[t,y,deg]=slabAt(E),p=deg*Math.PI/180;d.copy(A.t).setY(0).normalize();q.vis=pre;
 const m=q.m||=new THREE.Matrix4(),roll=calm?0:.075*Math.sin(E*10)*Math.sin(E*Math.PI),X=q.X||=[new THREE.Matrix4(),new THREE.Matrix4()];
 // tilt around the beginning of the slab, then put that beginning in its place
 m.makeRotationAxis(V().crossVectors(d,V(0,1,0)).normalize(),p).multiply(X[0].makeRotationAxis(d,roll)).multiply(X[1].makeTranslation(-d.x*-235,-90,-d.z*-235)).premultiply(X[0].makeTranslation(d.x*t,y,d.z*t));
 // the numbers above end within a few metres of the tip; this takes away the rest
 const tip=still(V9.s1).p,end=F[V9.k1].p;if(!q.fix){const[t1,y1,d1]=slabAt(1),a=d1*Math.PI/180,l=end.x*d.x+end.z*d.z+235;q.fix=tip.clone().sub(V(d.x*(t1+l*Math.cos(a)),y1+l*Math.sin(a)+(end.y-90)*Math.cos(a),d.z*(t1+l*Math.cos(a))))}
 m.premultiply(X[0].makeTranslation(...q.fix.clone().multiplyScalar(E).toArray()));
 if(on||pre>0){LIFT=LIFT||{off:V()};LIFT.m=m;LIFT.off.copy(end).applyMatrix4(m).sub(tip);if(E===1)LIFT.off.set(0,0,0);LIFT.drop=330*ss(.05,.2,E);LIFT.c0=VOL[0]+250;LIFT.c1=VOL[0]+500;if(!E)LIFT.off.set(0,0,0)}else LIFT=null;
 OWN.uRM.value.copy(m);OWN.uRb.value.set(V9.s0+.2,V9.s0+V9.st-.2,V9.s1+.2,V9.s1+.6);OWN.uCo.value.set(VOL[0]+250,VOL[0]+500,V9.s0+1,LIFT?LIFT.drop:0);
 const g=ss(.05,.2,E);q.g=g;q.pl.value.set(t,y,Math.tan(p),g);q.ce.value.set(mix(0,t+Math.cos(p)*len*.5,g),mix(445,185,ss(.05,.3,E)),mix(43+16*pre,y+Math.sin(p)*len*.5-28,g),62*g*(1-ss(.62,.95,E)));q.ax.value.set(d.x,d.z);
 for(const o of WORLDS[MAP]?.made||[])if(o.surge)o.visible=pre>.01;else if(o.seam)o.geometry.setDrawRange(0,o.geometry.index.count-(E>.05?o.seam:0)); // the road is whole until the blast
 // the ground trembles on the way down, and jumps when it goes
 if(!S.dead&&race.mode!='demo'){const k=ss(VOL[0],V9.s0,s)*(x<.05?1:0);S.shake=Math.max(S.shake,k*(.05+.10*Math.max(0,Math.sin(time*1.9))),x<1&&E>.05?.10+.35*Math.exp(-q.T*2.5):0)}
 if(E>.05&&!(q.was>.05)){S.shake=1;for(let i=0;i<9;i++){const f=still(V9.s0+60+i*70).p,e=i%2?1:-1;q.bang.push([i*.05,V(f.x-d.z*e*(45+i*9),60,f.z+d.x*e*(45+i*9)),55+i*5])}}
 if(E>.27&&!(q.was>.27))for(let i=0;i<7;i++){const a=i*.9;q.bang.push([i*.04,V(Math.cos(a)*225,425,Math.sin(a)*225),45+(i%3)*16])} // through the opening at the top
 q.bang=q.bang.filter(b=>{if((b[0]-=dt)>0)return true;if(race.mode!='demo'||play){booms.push({p:b[1],t:0,size:b[2],col:[9,2.6,.45]})}return false});q.was=E}
function drawEruption(dt){const q=ERU,V9=VOL.slab,s=mod(S.s),E=q.E,vy=(cp.y-(q.cy??cp.y))/Math.max(dt,.004);q.cy=cp.y;
 // lava shoots up on both sides of the slab and falls away behind it
 if(E>.05&&s<V9.s1){const k=q.g;for(let i=0;i<58;i++){const t=(time*(.55+.35*((i*.618)%1))+i*.377)%1,x=s-10+((i*47.3)%430);if(x>V9.s1-5)continue;const f=frame(x),e=i%2?1:-1,a=e*(f.w+7+46*((i*.5698)%1)*(1+t*.5)),up=95+75*((i*.29)%1),h=-34+up*2.1*t-up*2.5*t*t,h2=h+(up*2.1-up*5*t)*.055,b=f.p.addScaledVector(f.r,a).addScaledVector(f.u,h),g=k*Math.min(1,t*9)*(1-t)*1.5;beam(b,b.clone().addScaledVector(f.u,h2-h).addScaledVector(f.r,e*1.2),.35+1.5*((i*.755)%1),7*g,1.9*g,.25*g)}}
 // glowing ash hangs in the shaft, so you see how fast you go up
 if(q.vis>0&&Math.hypot(cp.x,cp.z)<560)for(let i=0;i<70;i++){const a=i*2.4,r=26+175*Math.sqrt((i*.5698)%1),H=560,y=cp.y-H/2+((((i*.618)%1)*H-cp.y+time*(14+20*((i*.29)%1)))%H+H)%H,b=V(cp.x*.5+Math.cos(a)*r,y,cp.z*.5+Math.sin(a)*r),e=ss(H/2,H/3,Math.abs(y-cp.y))*(y<900?1:0)*(.35+.65*E);beam(b,b.clone().setY(y+1.5+Math.abs(vy)*.035),.14+.12*((i*.755)%1),6*e,1.8*e,.3*e)}
 // big lumps of lava fly far out of the crater. They never come near the road
 if(E>.25&&q.T<9){for(let i=0;i<22;i++){const t=q.T-.75-i*.09;if(t<0)continue;const a=Math.atan2(q.d.z,q.d.x)+(i%2?1:-1)*(.62+2.3*((i*.618)%1)),v=70+95*((i*.5698)%1),w=250+130*((i*.29)%1),at=t=>V(Math.cos(a)*(150+v*t),430+w*t-46*t*t,Math.sin(a)*(150+v*t));let p=null;if(at(t).y<150)continue;for(let n=0;n<=5;n++){const b=at(Math.max(0,t-n*.13)),e=(1-n/6)*(1-n/6);if(p)beam(p,b,3.6*(1-n*.13)+1,5*e,1.35*e,.16*e);p=b}}}}
return{name:'Convection',text:'Race to the volcano, ride the hot air up its slope, and circle down into the crater until it erupts underneath you.',start:[-150,85,-2600],path:intoCrater,strip:32,walls:120,low:.3,
 corners:[[0,0,85,150,19],[581.4,-1597.4,80,250,20],[581.4,-3000,80,165,19],[-150,-3000,85,165,20]],
 startWide:[[0,22],[60,22],[420,18]],loops:{},loopCorner:{},rolls:[],spins:[],
 jumps:[[null,180,105,45,2.5,4.5,.85],[null,515,105,45,2.5,4.5,.85],[null,880,430,80,8,18,2.3],[null,1610,440,60,3,6,1.16],['rim',0,140,55,3,6,1.1],['up',0,'down',45,3,8,4.5,'launch'],[1,230,130,50,3,6,1.1],[1,820,110,45,2.5,4.5,.85]],
 air:[[2,110,-7,7.5,150,12,32],[3,95,5,11,150,44,25,1],[6,20,6,6.5,80,7,22]],
 look:{sun:[-.06,.17,.98],h:[[.20,.052,.030],[1.05,.25,.055],[.060,.024,.022],[.26,.075,.034],[.028,.016,.020],[1.0,.27,.06]],light:[.55,.36,.26],amb:[.80,.58,.52],rails:[[1.45,.72,.07],[1.75,.10,.04]],gate:[2.9,1.9,1.1],rays:[1,.45,.2],dust:[2.2,.8,.2]},
 icon:['#ff8a1e','<ellipse cx="12" cy="14" rx="10" ry="4.200"/><path d="M6.500 17.500c0 1.800 2.400 3.200 5.500 3.200s5.500-1.400 5.500-3.200M12 17V1.500"/>'],
 music:{key:26,keys:3,order:['drop','roll','drive','drop','brk','drop','roll','drive','drop','brk','roll','drop','drive']}, // mostly drops
 // VOL: from the circles down to the end of the track, and the slab. k0 and k1 are its first and last point
 places:({after,k0,k1})=>Object.assign([after('circle',0),after('down',-90)],{slab:{k0,k1,st:L/N,s0:k0/N*L,s1:k1/N*L}}),
 place:(s,f)=>LIFT?lifted(s,f):f,
 noBlock:f=>Math.hypot(f.p.x,f.p.z)<1450,blockGap:f=>Math.abs(f.p.x+150)<30?70+rnd()*110:0,arches:false,
 build:raiseVolcano,
 ground:()=>{LAKES=lakes();return{deep:1.35,skip:q=>Math.hypot(q.x,q.z)<1300,lower:(x,z,h)=>{const q=Math.hypot(x,z);if(q<1450)h=Math.min(h,mix(-90,h,ss(1150,1450,q)));for(const l of LAKES){const r=l.r(x,z);if(r<1.7)h=Math.min(h,mix(l.y-14,Math.max(h,l.y-14),ss(1.3,1.7,r)))}return h}}},
 leave(){LIFT=null;OWN.uRM.value.identity();OWN.uRb.value.set(1e6,1e6+1,1e6+2,1e6+3);OWN.uCo.value.set(1e6,1e6+1,1e6+2,0);OWN.uIn.value=0},
 move:erupt,
 // in the crater the light comes from below
 light(){const k=Math.hypot(cp.x,cp.z)<shaft(cp.y)+10?ss(425,330,cp.y):0,o=D.look,b=Math.max(ss(330,80,cp.y),ERU.E<1?ERU.g*.9:0);OWN.uIn.value=k;U.uLt.value.set(...o.light).multiplyScalar(1-.92*k);U.uAm.value.set(mix(o.amb[0],1.1+b*1.6,k),mix(o.amb[1],.52+b*.35,k),mix(o.amb[2],.42-b*.08,k))},
 draw:drawEruption,
 sound:fireSounds,
 sfx:{
 rumble:(o,x)=>{burst(o,'lowpass',90+90*x,55,.6,1.9,.5+1.1*x);tone(o,'sine',44,31,1.7,.35+.5*x)},
 erupt:o=>{tone(o,'sine',120,22,2.6,1.9);burst(o,'lowpass',3800,60,.7,2.4,2.1);burst(o,'bandpass',900,120,.6,3.4,1.1,.12);tone(o,'sine',58,26,3,1.0,.25);burst(o,'lowpass',420,90,.6,3.6,1.5,.3)}},
 calls:{erupt:{to:'fx',echo:true}},
 glsl:PIECES,uniforms:OWN}
})());
