MAPS.push((()=>{
// what the materials of this map need to know while you race
const OWN={uWv:{value:new THREE.Vector3()},uWp:{value:new THREE.Vector4(0,0,1e6,0)},uRa:{value:new THREE.Vector4(1e6,1e6+900,2e6,2e6+900)},uRb:{value:new THREE.Vector4(1e6,1e6+1,1e6+2,1e6+3)},uRM:{value:new THREE.Matrix4()},uDp:{value:0},uWh:{value:0},uOut:{value:0},uBeat:{value:0}};
// this map's pieces of the materials, see GLSL in core/light.js
const PIECES={
glowing:`float glowing(){return .35+.65*uDp;}`,
ride:`uniform vec4 uRa,uRb,uWp;uniform vec3 uWv;uniform mat4 uRM;
vec3 whip(float s){float d=uWp.z-s,w=uWp.x*smoothstep(40.,720.,d)*(1.-smoothstep(860.,900.,d));return w*vec3(95.*sin(uWp.y-d*.0062),62.*sin(uWp.y*.77-d*.0071+1.),0.);}
float wvA(float s){return uWv.x*smoothstep(uRa.x,uRa.x+350.,s)*(1.-smoothstep(uRa.y-500.,uRa.y-90.,s))+uWv.y*smoothstep(uRa.z,uRa.z+500.,s)*(1.-smoothstep(uRa.w-500.,uRa.w-120.,s));}
float rw(float s){return smoothstep(uRb.x,uRb.y,s)*(1.-smoothstep(uRb.z,uRb.w,s));}
vec3 ride(vec3 p,float s,float w){vec3 q=mix(p,(uRM*vec4(p+whip(s),1.)).xyz,w);q.y+=wvA(s)*sin(s*.0055+uWv.z);float b=wvA(s)*.75;q.xz+=b*vec2(sin(s*.0055+uWv.z*.7+1.),sin(s*.0055+uWv.z*.7+2.6));return q;}`,
own:`uniform float uDp,uWh,uOut,uBeat;
// under water: turquoise near the surface, blue on the way down, and in the deep dark but never black. uWh: inside the whale, uOut: above the surface
vec3 water(vec3 d){float y=d.y;vec3 a=mix(mix(vec3(.050,.46,.54),vec3(.030,.24,.30),smoothstep(0.,-.7,y)),vec3(.42,1.55,1.65),smoothstep(.05,.95,y));
 vec3 b=mix(vec3(.008,.075,.160),vec3(.035,.33,.56),smoothstep(-.3,.95,y)),c=mix(vec3(.0012,.0045,.009),vec3(.002,.010,.019),smoothstep(-.4,1.,y));
 vec3 w=uDp<.5?mix(a,b,uDp*2.):mix(b,c,uDp*2.-1.);w=mix(w,vec3(.040,.010,.011)+vec3(.040,.007,.009)*uBeat,uWh);
 if(uOut>0.){vec3 k=mix(vec3(1.15,1.35,1.45),vec3(.16,.46,1.05),sqrt(max(y,0.)));if(y>.02)k=mix(k,vec3(1.9,1.85,1.75),smoothstep(.52,.75,fbm(d.xz/(y+.12)*.9+uTime*.004))*.8*smoothstep(.02,.2,y));if(y<0.)k=mix(vec3(.55,.95,1.05),vec3(.02,.25,.33),smoothstep(0.,-.4,y));k+=vec3(14.,12.,9.)*smoothstep(.9985,.9992,dot(d,uSun));w=mix(w,k*.8,uOut);}
 return w;}
float caust(vec2 p){float a=vn(p*.10+vec2(uTime*.45,uTime*.2)),b=vn(p*.13-vec2(uTime*.3,-uTime*.4)+9.);return pow(1.-abs(a-b),9.);}`,
haze:`vec3 haze(vec3 d){return water(d);}`,
sky:`vec3 sky(vec3 d){vec3 c=water(d);if(d.y>.05&&uOut<1.){vec2 q=d.xz/d.y*60.;c+=vec3(.5,1.3,1.3)*caust(q)*smoothstep(.2,.9,d.y)*(1.-smoothstep(0.,.5,uDp))*(1.-uWh)*(1.-uOut);}return c;}`,
lit:`vec3 lit(vec3 al,vec3 n,vec3 P,vec3 v,float t){
 float r=(1.-smoothstep(0.,.6,uDp))*exp(-t/260.);vec3 c=al*(vec3(5.6,2.3,.95)*uLt*max(dot(n,uSun),0.)*(.75+2.2*caust(P.xz+P.y*.3)*r)+vec3(.24,.32,.36)*uAm*(.7+.3*n.y));
 return c+al*mix(vec3(1.5,2.1,2.3),vec3(2.4,1.7,1.4),uWh)*(.25+.75*max(dot(n,-v),0.))*(exp(-t/mix(95.,140.,uWh))*1.4+exp(-t/420.)*mix(.10,.35,uWh))*max(uDp,uWh);}`,
fog:`vec3 fog(vec3 c,vec3 d,float t){return mix(c,water(d),1.-exp(-(t+uFar)*mix(mix(mix(.00125,.00150,uDp),.00165,uWh),.00015,uOut)));}`,
roadTurn:`void roadTurn(float s,float w,inout vec3 R,inout vec3 N){R=mix(R,mat3(uRM)*R,w);N=mix(N,mat3(uRM)*N,w);float A=wvA(s),q=s*.0055+uWv.z*.7;vec3 T=cross(N,R),e=A*.0055*vec3(.75*cos(q+1.),cos(s*.0055+uWv.z),.75*cos(q+2.6));N-=T*dot(e,N);R-=T*dot(e,R);}`,
ground:`vec3 ground(vec3 P,vec3 n,vec3 v,float t){float up=smoothstep(.5,.9,n.y),q=vn(P.xz*.03)*.6+vn(P.xz*.17)*.4,h=smoothstep(200.,320.,P.y);vec3 al=mix(mix(vec3(.075,.085,.095),vec3(.12,.125,.13),q),mix(mix(vec3(.16,.17,.16),vec3(.34,.13,.20),smoothstep(.45,.7,vn(P.xz*.021+5.))),vec3(.30,.26,.18)*(.7+.5*q),up),h);return lit(al,n,P,v,t);}`};
/* Abyss, drawn as straights (metres, climb), turns (degrees, radius, climb) and arcs up or down (new slope in degrees, radius): over the reef,
   a leap out of the water into the blowhole, down through the whale, out of its mouth, over the ocean floor and up again on the squid */
const SEA=437;
function intoAbyss(){const o=[],m={};let x=0,z=0,y=400,h=0,pt=0;const put=(x,z,y,q)=>o.push([x,z,y-400,q]),mark=n=>m[n]=o.length-1;
 const go=(l,up=0)=>{const n=Math.max(1,Math.round(l/45)),y0=y;for(let i=1;i<=n;i++)put(x+Math.sin(h)*l*i/n,z+Math.cos(h)*l*i/n,y=y0+up*ss(0,1,i/n));x+=Math.sin(h)*l;z+=Math.cos(h)*l};
 const turn=(deg,R,up=0)=>{const a=deg*Math.PI/180,g=Math.sign(a),n=Math.ceil(Math.abs(a)*R/28),cx=x+g*R*Math.cos(h),cz=z-g*R*Math.sin(h),y0=y;let q;for(let i=1;i<=n;i++){q=h+a*i/n;put(cx-g*R*Math.cos(q),cz+g*R*Math.sin(q),y=y0+up*i/n)}h=q;[x,z]=o[o.length-1]};
 const weave=(a,R,up=0)=>{turn(a,R,up/4);turn(-2*a,R,up/2);turn(a,R,up/4)};
 const fwd=(l,b)=>{x+=Math.sin(h)*Math.cos(b)*l;z+=Math.cos(h)*Math.cos(b)*l;y+=Math.sin(b)*l},side=()=>[-Math.cos(h),Math.sin(h)];
 const arc=(to,R)=>{const b=to*Math.PI/180,n=Math.max(2,Math.ceil(Math.abs(b-pt)*R/24)),d=(b-pt)/n;for(let i=0;i<n;i++){pt+=d;fwd(Math.abs(d)*R,pt-d/2);put(x,z,y,side())}},climb=l=>{const n=Math.ceil(l/40);for(let i=0;i<n;i++){fwd(l/n,pt);put(x,z,y,side())}};
 go(460);weave(35,220);mark('r2');go(400);weave(-30,220);mark('r3');go(570);o[o.length-1][3]=side();mark('cliff');
 arc(36,165);climb(95);arc(-72,150);mark('hole');climb(40);arc(-17,200);mark('in');pt=0;
 go(420,-125);weave(38,230,-170);mark('heart');turn(-90,230,-95);go(760,-190);mark('mouth');
 go(740,-60);mark('down');turn(-90,200);go(300);weave(42,200);mark('vent');go(1290);mark('squid');
 const top=390,lane=z+720;go(640,40);mark('ride');go(lane-640,430);turn(-90,200,60);const across=-x-400+200;go(across,top+3-y);turn(-90,200,10);mark('leap');go(140,0);go(190,52);go(-z-60,400-y);
 return{o,y:400,y1:400,marks:m}}
/* In Abyss the road lies in and on animals that swim. RID holds how they move right now: a wave that runs through the body, and the place of the squid while it isn't under the jump yet.
   Everything that asks for a place on the road gets the moved one; the shaders do the same with RIDE. It is only for the eye: speed, corners and jumps don't change */
let RID=null;const WVK=.0055;
const ridden=(s,f)=>{const[a,b,c,d]=RID.a,A=RID.w*ss(a,a+350,s)*(1-ss(b-500,b-90,s))+RID.q*ss(c,c+500,s)*(1-ss(d-500,d-120,s)),[e,g,h,k]=RID.b,w=RID.m?ss(e,g,s)*(1-ss(h,k,s)):0;
 if(w>0){const d=RID.hd-s,k=RID.wh*ss(40,720,d)*(1-ss(860,900,d));if(k){f.p.x+=k*95*Math.sin(RID.wp-d*.0062);f.p.y+=k*62*Math.sin(RID.wp*.77-d*.0071+1)}f.p.lerp(f.p.clone().applyMatrix4(RID.m),w);for(const v of[f.t,f.u])v.lerp(v.clone().transformDirection(RID.m),w)}
 if(A){f.p.y+=A*Math.sin(s*WVK+RID.ph);f.t.y+=A*WVK*Math.cos(s*WVK+RID.ph);const q=s*WVK+RID.ph*.7,b=A*.75;f.p.x+=b*Math.sin(q+1);f.p.z+=b*Math.sin(q+2.6);f.t.x+=b*WVK*Math.cos(q+1);f.t.z+=b*WVK*Math.cos(q+2.6)}
 if(w>0||A){f.t.normalize();f.u.addScaledVector(f.t,-f.u.dot(f.t)).normalize();f.r.crossVectors(f.t,f.u)}return f};
// under water: a reef just below the surface, a steep drop-off, and hills on the sea floor. Always below the road
let SEAFLOOR=null;const seabed=(T,vn)=>{const IN=F.filter((f,i)=>i%12==0&&i/N*L>VOL.hole-60&&i/N*L<VOL.mouth+300).map(f=>f.p),floor=(x,z)=>{const n=vn(x*.0024+9,z*.0024+4),f=vn(x*.011,z*.011),e=(vn(x*.006+30,z*.006)-.5)*150;let d=1e9,q=null,cap=1e9;for(const t of T){const l=Math.hypot(t.x-x,t.z-z);if(l<d){d=l;q=t}if(l<190)cap=Math.min(cap,t.y-(t.y>330?17-24*ss(70,185,l):23))}
 const m=ss(-620,-500,x+e)*ss(2490,2370,z+e*.6)*ss(-520,-420,z+e*.5),reef=364+(n-.5)*24+f*14+ss(50,240,d)*(n*46-6),w=IN.reduce((a,t)=>{const l=Math.hypot(t.x-x,t.z-z);if(l<330)cap=Math.min(cap,t.y-270);return a},0);
 const low=q.y<-330,deep=mix(-500+n*70+f*26+ss(200,900,d)*n*130,low?q.y-31+f*9:0,low?ss(330,90,d):0);return Math.min(mix(deep,reef,m),cap)};return SEAFLOOR=floor};
// how far from its middle you still fit into the blowhole
const HOLER=36;
// light, bubbles and water that rushes by
function drawSea(dt){const wh=OWN.uWh.value,out=OWN.uOut.value,dp=OWN.uDp.value;
  // the whale breathes out: a fountain that everybody can see from the reef
  const br=ss(.8,1,ANI.up||0)*(1-ss(VOL.hole-330,VOL.hole-170,S.s)),hx=ANI.ho.value.x;if(br>0)for(let i=0;i<120;i++){const t=(time*.36+.16*((i*.618)%1))%1,c=i*2.4,o=5+(10+44*((i*.5698)%1))*t,y=SEA+30+br*(300*t-235*t*t)*(.65+.35*((i*.29)%1)),b=V(hx+Math.cos(c)*o,y,HOLE[1]+Math.sin(c)*o),e=br*(1-t)*Math.min(1,t*9)*.5;beam(b,b.clone().setY(y+9*(1-t)+2),.7+2.4*t,1.1*e,1.4*e,1.5*e)}
  // shafts of sunlight in the shallows
  const k=(1-ss(0,.45,dp))*(1-wh)*(1-out);if(k>.02)for(let i=0;i<22;i++){const f=cell(S.s+((i*61.8-S.s)%620+620)%620-20),e=k*(.022+.020*Math.sin(time*.5+i*2.1)),q=f.p.clone().addScaledVector(f.r,((i*.5698)%1-.5)*300);if(e<=0)continue;beam(V(q.x-34,SEA-75-50,q.z-36),V(q.x+16,SEA-2,q.z+16),5+9*((i*.29)%1),e*.7,e*1.5,e*1.5)}
  // water rushing along the animal you are in or on, in the rhythm of its strokes
  {const s=mod(S.s),on=ss(VOL.body+60,VOL.body+400,s)*(1-ss(VOL.leap-300,VOL.leap-60,s)),q=(time*.62)%1,e0=Math.exp(-q*2.2)*ss(0,.12,q);ANI.run=(ANI.run||0)+dt*(60+230*e0);if(on>.02)for(let i=0;i<54;i++){const z=((i*61.8-ANI.run-S.s)%420+420)%420-12,sd=i%2?1:-1,f=frame(S.s+z),a=sd*(f.w+5+34*((i*.5698)%1)),h=-14+62*((i*.7548)%1),b=f.p.addScaledVector(f.r,a).addScaledVector(f.u,h),e=on*(.10+.5*e0)*ss(410,250,z)*ss(-12,14,z);beam(b,b.clone().addScaledVector(f.t,-(5+20*e0)),.10+.16*((i*.29)%1),.55*e,1.25*e,1.4*e)}}
  // bubbles from everybody's engines
  if(!out&&wh<.5)for(const c of cars){if(!c.P||c.dead||Math.abs(wrap(c.s-S.s))>260)continue;for(let i=0;i<7;i++){const t=(time*1.4+i*.31+c.id*.17)%1,b=c.P.pos.clone().addScaledVector(c.P.fw,-6-t*34).addScaledVector(c.P.rr,(i%2?2.4:-2.4)+Math.sin(i*5+time*3)*1.3*t).addScaledVector(c.P.up,t*3.4),e=(1-t)*.5;beam(b,b.clone().addScaledVector(c.P.up,.5),.16+.22*t,.5*e,1.2*e,1.3*e)}}}
// under water you hear the animals: a call before the whale swallows you, its heart from the inside, and a splash at the surface
let sea0=null,called={};function seaSounds(){const K=VOL,s=S.s,o=OWN.uOut.value,b=ANI.pulse||0,z={s,o,b};if(sea0&&race.mode!='demo'){const at=x=>sea0.s<x&&s>=x&&s-sea0.s<200;if(at(K.r3+140))say('Aim for the blowhole!');
 // the three calls: once per lap each. They wait for you if you are out, so a crash or a hiccup can't make you miss one
 if(race.mode!='race')called={};else if(!S.dead)for(const[x,n]of[[K.r3+140,'whale'],[K.mouth-430,'roar'],[JUMPS[6].a-FIGHT[1]+215,'whale']])if(s>=x&&s<x+600&&called[x]!==S.lap){called[x]=S.lap;sfx(n)}
 if(at(K.mouth-60))sfx('lift');if(at(K.squid-150))say('Jump onto the squid!');if(OWN.uWh.value>.5&&b<sea0.b)sfx('heart');if(o>.5!=sea0.o>.5&&Math.abs(s-sea0.s)<60&&!(s>K.hole-150&&s<K.in+80))sfx('splash')}sea0=z}
// the voice of something huge: a very low, slowly bending note. Gentle distortion adds soft overtones just above it, so it stays deep but small speakers can play it too.
// f and cut are the pitch and the opening of the throat over time, rough is how much the breath tears at it
function voice(to,{f,cut,dur,vol,rough=0,breath=0,rise=.3,wait=0}){const{ac}=snd,t=ac.currentTime+wait,N=96,at=(a,x)=>{const p=x*(a.length-1),i=Math.min(a.length-2,Math.floor(p));return a[i]*Math.pow(a[i+1]/a[i],ss(0,1,p-i))},curve=fn=>Float32Array.from({length:N},(_,i)=>fn(i/(N-1))),filt=(fq,q,to)=>{const b=ac.createBiquadFilter();b.type='lowpass';b.Q.value=q;b.frequency.value=fq;b.connect(to);return b};
 const g=snd.gain(0,to),am=snd.gain(1,g),soft=filt(620,.5,am),sh=ac.createWaveShaper(),b2=filt(200,.7,sh),b1=filt(200,1.4,b2),src=[];sh.curve=Float32Array.from({length:1025},(_,i)=>{const x=i/512-1;return Math.tanh(x*2.6+.25)-Math.tanh(.25)});sh.connect(soft);
 g.gain.setValueCurveAtTime(curve(x=>vol*ss(0,rise,x)*Math.pow(ss(1,.5,x),1.3)),t,dur);for(const b of[b1,b2])b.frequency.setValueCurveAtTime(curve(x=>at(cut,x)),t,dur);
 for(const[m,d,v]of[[1,-8,.30],[1,7,.30],[.5,3,.22],[1.5,-4,.10]]){const o=ac.createOscillator();o.type='sawtooth';o.detune.value=d;o.frequency.setValueCurveAtTime(curve(x=>at(f,x)*m*(1+.012*Math.sin(x*dur*9+m))),t,dur);o.connect(snd.gain(v,b1));src.push(o)}
 const hiss=(rate,to)=>{const n=ac.createBufferSource();n.buffer=snd.noise;n.loop=true;n.playbackRate.value=rate;n.connect(to);src.push(n)};
 if(rough)hiss(.02,filt(30,.5,snd.gain(rough*2.2,am.gain)));if(breath)hiss(.35,snd.gain(breath,b1));
 for(const o of src){o.start(t);o.stop(t+dur)}snd.live++;src[0].onended=()=>{snd.live--;g.disconnect()}}
// one heart sound: a clean, dull thump, like a hand on a big soft drum. The pitch drops fast at the start, that makes it a thump instead of a tone.
// The quieter copies an octave and more above it are for small speakers, and a bit of muffled noise is the valve closing
function thud(to,f,dur,vol,wait){const{ac}=snd,t=ac.currentTime+wait,out=snd.gain(vol,to),n=ac.createBufferSource(),b=ac.createBiquadFilter(),h=snd.gain(0,out),src=[n];
 for(const[m,v,d]of[[1,1,1],[2.1,.50,.62],[3.3,.26,.42]]){const o=ac.createOscillator(),g=snd.gain(0,out),D=dur*d;o.frequency.setValueAtTime(f*m*1.9,t);o.frequency.exponentialRampToValueAtTime(f*m,t+.055);o.frequency.exponentialRampToValueAtTime(f*m*.86,t+D);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.014);g.gain.setTargetAtTime(0,t+.03,D/4.2);o.connect(g);src.push(o)}
 n.buffer=snd.noise;n.loop=true;b.type='lowpass';b.frequency.value=170;b.Q.value=.5;n.connect(b);b.connect(h);h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(1.1,t+.012);h.gain.setTargetAtTime(0,t+.02,.022);
 for(const o of src){o.start(t);o.stop(t+dur*1.6)}snd.live++;n.onended=()=>{snd.live--;out.disconnect()}}
function raiseSea(){VOL.body=JUMPS[6].e-75;VOL.arm=VOL.body+720;const Z=(m,a,b,c)=>{m.zone=[a,b];m.inside=!!c;return m},K=VOL,H=SEAFLOOR,TAU=6.28318;seed=11;
 const prop=(B,list,a,b)=>list.length&&Z(add(B.geo(list),mat(PROPV,PROPF)),a,b);
 // is this spot free? Nothing may stand in the road
 const free=(x,z,y0,y1,r)=>{for(let i=0;i<N;i+=6){const f=F[i];if(f.p.y>y0-14&&f.p.y<y1+16&&Math.hypot(f.p.x-x,f.p.z-z)<r+f.w+7)return false}return true};
 const near=(s0,s1,step,d0,d1,fn)=>{for(let s=s0;s<s1;s+=step)for(const e of[-1,1]){const f=frame(s+rnd()*step),d=f.w+d0+rnd()*rnd()*d1,h=Math.hypot(f.t.x,f.t.z)||1,x=f.p.x-f.t.z/h*d*e,z=f.p.z+f.t.x/h*d*e;fn(x,z,f,d)}};
 const lively=[[1.0,.30,.22],[1.0,.52,.16],[.95,.24,.55],[.62,.30,.95],[.98,.78,.22],[.30,.85,.62],[1.0,.62,.62],[.35,.55,1.0]],any=a=>a[Math.floor(rnd()*a.length)];
 // ---- the reef
 const reef=[-2300,K.hole],ks=Array.from({length:6},()=>[]);
 // the branching coral comes twice: with all its twigs next to the road, simpler further away
 for(const[id,deep,sg]of[[0,2,4],[5,1,3]]){const b=shape(),c=w=>[.55+.45*w,.55+.45*w,.55+.45*w,.10*w,.012*w],arm=(x,y,z,dx,dz,l,r,n)=>{const X=x+dx*l,Y=y+l*(.75+rnd()*.3),Zz=z+dz*l;b.tube([[x,y,z],[(x+X)/2+dx*l*.12,(y+Y)/2,(z+Zz)/2+dz*l*.12],[X,Y,Zz]],[r,r*.8,r*.55],sg,w=>c((y+w*l)/11));if(n)for(let i=0;i<3;i++){const a=rnd()*TAU;arm(X,Y,Zz,Math.cos(a)*.7,Math.sin(a)*.7,l*.68,r*.6,n-1)}};
  for(let i=0;i<4;i++){const a=i*1.57+rnd();arm(0,0,0,Math.cos(a)*.55,Math.sin(a)*.55,deep>1?4.2:5.4,deep>1?.62:.85,deep)}ks[id].b=b}
 {const b=shape();b.ball(0,1.2,0,5,4,5,7,(x,y,z)=>{const k=.55+.45*Math.sin(x*17+Math.sin(z*13)*2)*Math.cos(z*15+Math.sin(y*11)*2);return[.5+.4*k,.5+.4*k,.5+.4*k,.05,0]});ks[1].b=b}
 {const b=shape(),c=w=>[.45+.55*w,.45+.55*w,.45+.55*w,.06,0];for(const[h,r]of[[2.5,4.2],[4.6,6.4],[6.4,4.6]])b.tube([[0,0,0],[0,h*.8,0],[0,h,0],[0,h+.6,0],[0,h+.2,0]],[.8,.7,r*.5,r,.1],8,c);ks[2].b=b}
 {const b=shape();for(let i=0;i<7;i++){const a=i*.9,d=i?1.7:0,h=3.5+rnd()*5,x=Math.cos(a)*d,z=Math.sin(a)*d;b.tube([[x,0,z],[x*1.3,h*.5,z*1.3],[x*1.5,h,z*1.5],[x*1.5,h-.8,z*1.5]],[.55,.75,.95,.55],7,w=>[.45+.55*w,.45+.55*w,.45+.55*w,w>.9?.5:.08,.006])}ks[3].b=b}
 {const b=shape();for(let i=0;i<9;i++){const a=i*2.4,d=.3+i*.12,h=9+rnd()*8;b.tube([0,.35,.7,1].map(w=>[Math.cos(a)*d*(1+w),h*w,Math.sin(a)*d*(1+w)]),[.28,.42,.34,.05],4,w=>[.35+.4*w,.55+.45*w,.35+.2*w,.03,.10*w])}ks[4].b=b}
 near(-700,K.cliff-20,5.5,6,150,(x,z,f,d)=>{const k=[0,0,1,2,2,3,4][Math.floor(rnd()*7)],g=(k==4?1.2:1.7)+rnd()*(d>60?2.8:1.5),y=H(x,z);if(y<300||!free(x,z,y,y+13*g,4.5*g))return;const h=any(lively);ks[k||d<34?k:5].push([x,y-1.5,z,Math.min(g,(SEA-8-y)/(k==4?17:11)),rnd()*TAU,0,rnd(),0,...(k==4?[.55,.9,.35]:h)])});
 // down the face of the drop-off as well
 for(let i=0;i<420;i++){const x=(rnd()-.5)*1100,z=2320+rnd()*190,y=H(x,z),g=1.2+rnd()*2.2,k=[5,1,2,3][Math.floor(rnd()*4)];if(y>40&&y<366&&free(x,z,y,y+12*g,5*g))ks[k].push([x,y-3,z,g,rnd()*TAU,0,rnd(),0,...any(lively)])}
 // arches of coral over the road
 {const b=shape();for(const s of[120,660,1010,1600,1890]){const f=frame(s),R=f.w+24+rnd()*10,c=any(lively),up=f.p.y-40;b.tube(Array.from({length:64},(_,j)=>{const i=j/3.5,a=-.25+i/18*(Math.PI+.5),w=1+.06*Math.sin(i*2.1);if(j>6&&j<57&&j%2)ks[[5,3,1][j%3]].push([f.p.x-f.r.x*Math.cos(a)*(R+6)*w,f.p.y-4+Math.sin(a)*(R*.72+5)*w,f.p.z-f.r.z*Math.cos(a)*(R+6)*w,.55+rnd()*.5,rnd()*TAU,0,rnd(),0,...any(lively)]);return[f.p.x-f.r.x*Math.cos(a)*R*w,Math.max(up,f.p.y-4+Math.sin(a)*(R*.72)*w),f.p.z-f.r.z*Math.cos(a)*R*w+Math.sin(i*1.3)*4]}),Array.from({length:64},(_,j)=>8.5-3.4*Math.sin(j/63*Math.PI)+Math.sin(j*.77)*1.1+Math.sin(j*2.3)*.6),14,(w,a)=>{const k=.5+.35*Math.sin(a*3+w*40)*Math.sin(w*70);return[c[0]*k*.55+.10,c[1]*k*.55+.08,c[2]*k*.55+.08,.10,0]})}prop(b,[[0,0,0,1,0,0,0,0,1,1,1]],...reef)}
 for(let z=-1500;z<3000;z+=750)ks.forEach(l=>prop(l.b,l.filter(q=>q[2]>=z&&q[2]<z+750),z-(z<700?2300:1500),z+870));
 // schools of fish, and jellyfish in the dark
 const fishy=(()=>{const b=shape();b.tube([[0,0,1.5],[0,.05,.9],[0,.05,0],[0,0,-1],[0,0,-1.35]],[.05,.42,.62,.2,.12],5,(w,a)=>{const k=Math.sin(w*22)>.3?1:.55;return[k,k,k,.12,0]},.42);const i=b.v(0,0,-1.2,[.9,.9,.9,.1,0]);b.v(0,.85,-2.1,[1,1,1,.1,0]);b.v(0,-.85,-2.1,[1,1,1,.1,0]);b.ix.push(i,i+1,i+2);return b})(),fish=[];
 near(-600,K.cliff-30,95,16,90,(x,z,f)=>{const n=16+rnd()*16,c=any([[1,.75,.15],[.25,.55,1],[1,.38,.2],[.8,.9,1],[1,.9,.35]]),R=9+rnd()*14,y=f.p.y+2+rnd()*18,v=(rnd()<.5?-1:1)*(.35+rnd()*.3);if(!free(x,z,y-8,y+8,R+7))return;for(let i=0;i<n;i++)fish.push([x+(rnd()-.5)*7,Math.min(y+(rnd()-.5)*8,SEA-6),z+(rnd()-.5)*7,.9+rnd()*1.1,v,R+(rnd()-.5)*5,rnd()*TAU,1,...c])});prop(fishy,fish,-2000,K.hole);
 const jelly=(()=>{const b=shape();b.tube([[0,2.4,0],[0,2.2,0],[0,1.2,0],[0,0,0],[0,.3,0]],[.05,1.3,2.5,2.9,2.3],12,w=>[1,1,1,.35+.6*(1-w),0]);for(let i=0;i<8;i++){const a=i*.785,x=Math.cos(a)*(i%2?2:1),z=Math.sin(a)*(i%2?2:1);b.tube([0,.35,.7,1].map(w=>[x*(1-w*.3),.3-w*(i%2?8:11),z*(1-w*.3)]),[.16,.13,.09,.03],3,w=>[1,1,1,.8*(1-w),.10*w])}return b})(),jl=[],glowy=[[.25,.75,1],[.85,.3,1],[.3,1,.75],[1,.4,.65]];
 near(K.down,K.arm+700,210,26,170,(x,z,f)=>{const y=Math.max(f.p.y+6+rnd()*90,H(x,z)+20),g=1.1+rnd()*2;if(free(x,z,y-12*g,y+4*g,6*g))jl.push([x,y,z,g,rnd()*TAU,0,rnd(),2,...any(glowy)])});prop(jelly,jl,K.mouth-250,K.arm+1300);
 // ---- the vents: chimneys that glow at the top, and tube worms around them
 const deep=[K.mouth-250,K.arm+300],ch=shape(),wm=shape(),cs=[],ws=[],smoke=[];
 ch.tube(Array.from({length:11},(_,i)=>[Math.sin(i*1.7)*1.3*(i/10),i*4,Math.cos(i*2.1)*1.3*(i/10)]).concat([[0,39.4,0]]),[9.5,7.4,6.2,5.9,4.6,4.9,3.9,4.1,3.1,3.4,2.7,1.2],10,(w,a)=>{const k=.55+.45*Math.sin(a*3+w*24)*Math.sin(w*37+a);return w>.90?[1,.42,.10,3.6,0]:[.085*k+.012+.10*ss(.72,.93,w),.075*k+.012,.070*k+.014,w>.7?5*(w-.7):0,0]});
 for(let i=0;i<3;i++){const a=i*2.1+.4,x=Math.cos(a)*6,z=Math.sin(a)*6,h=13+i*5;ch.tube([[x,0,z],[x*1.1,h*.6,z*1.1],[x*1.15,h,z*1.15],[x*1.15,h-.3,z*1.15]],[3.4,2.1,1.5,.5],7,w=>w>.95?[1,.42,.10,3,0]:[.07,.062,.058,0,0])}
 for(let i=0;i<11;i++){const a=i*2.4,d=.5+i*.32,h=4.5+rnd()*6,x=Math.cos(a)*d,z=Math.sin(a)*d,l=.16;wm.tube([0,.5,1].map(w=>[x*(1+w*.45),h*w,z*(1+w*.45)]),[.34,.40,.42],4,w=>[.34,.32,.27,.04,.028*w]);wm.tube([0,.25,.7,1].map(w=>[x*1.45+(w-.5)*l,h+w*2.5,z*1.45]),[.28,.66,.5,.06],5,w=>[1.15,.07,.06,1.6,.028+.03*w])}
 near(K.down+20,K.squid+20,34,20,120,(x,z,f)=>{const y=H(x,z),g=.75+rnd()*2.1;if(rnd()<.35||f.p.y>-340||!free(x,z,y,y+40*g,10*g))return;cs.push([x,y-2,z,g,rnd()*TAU,0,rnd(),0,1,1,1]);smoke.push([x,y-2+39*g,z,g])});
 // two under the stream of the big jump
 for(const q of AIR)for(const o of[.25,.7]){const p=wpos(q.s+q.len*o,q.u,0),y=H(p.x,p.z);cs.push([p.x,y-2,p.z,.62,0,0,rnd(),0,1,1,1]);smoke.push([p.x,y+23,p.z,.7])}
 near(K.down-30,K.squid+40,8.5,5,70,(x,z,f,d)=>{const y=H(x,z),g=.7+rnd()*(d>40?1.5:.8);if(vnoise(x*.018,z*.018)<.40||f.p.y>-340||!free(x,z,y,y+13*g,3*g))return;ws.push([x,y-.6,z,g,rnd()*TAU,0,rnd(),0,1,1,1])});prop(ch,cs,...deep);prop(wm,ws,...deep);
 {const g=inst(new THREE.PlaneGeometry(2,2),smoke.length*9,[['iA',4],['iB',4]]);smoke.forEach(([x,y,z,k],i)=>{for(let j=0;j<9;j++){g.attributes.iA.setXYZW(i*9+j,x,y,z,k);g.attributes.iB.setXYZW(i*9+j,j/9,rnd(),rnd()*TAU,0)}});g.instanceCount=smoke.length*9;
  const m=add(g,mat(`attribute vec4 iA,iB;varying vec2 q;varying float a,id;varying vec3 P;uniform float uTime;void main(){float t=fract(iB.x+uTime*.09);q=position.xy;id=iB.z;a=smoothstep(0.,.10,t)*(1.-t);vec3 c=iA.xyz+vec3(sin(t*5.+iB.z)*7.*t,t*95.,cos(t*4.+iB.z)*7.*t)*(.6+.4*iA.w);float s=(2.6+t*17.)*iA.w;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);P=c+(r*q.x+u*q.y)*s;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec2 q;varying float a,id;varying vec3 P;void main(){float r=length(q),n=fbm(q*1.6+id*3.+vec2(0.,-uTime*.4));float k=smoothstep(1.,.25,r+(n-.5)*.9)*a*.62;if(k<.01)discard;vec3 v=P-uCam;float t=length(v);v/=t;gl_FragColor=vec4(fog(vec3(.050,.060,.070)*(.5+n)+vec3(.55,.16,.03)*pow(a,5.)*.8,v,t),k*smoothstep(3.,24.,t));}`,{p:{transparent:true,depthWrite:false}}));Z(m,...deep)}
 raiseWhale(Z);raiseSquid(Z);raisePrey();
 // ---- the surface, seen from below and from above
 {const p=[],ix=[],n=40,S=7200;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)p.push((i/n-.5)*S,SEA,(j/n-.5)*S+900);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
  const m=add(geo({position:[p,3]},ix),mat(`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P;uniform vec3 uHo;void main(){if(uHo.z>.5&&length(P.xz-uHo.xy)<82.)discard;vec3 v=P-uCam;float t=length(v);v/=t;float dk=exp(-max(377.-uCam.y,0.)/95.);if(dk<.006)discard;vec2 q=P.xz*.045;float e=.35,k=uTime*.55,f=1.-smoothstep(300.,1500.,t);
   #define WV(p) (fbm((p)+vec2(k,-k*.6))+.5*vn((p)*2.7-k*1.3))
   float h=WV(q);vec3 n=normalize(vec3((h-WV(q+vec2(e,0.)))*1.1*f,1.,(h-WV(q+vec2(0.,e)))*1.1*f));
   if(uCam.y<437.){float up=dot(v,n),win=smoothstep(.55,.80,up+(h-.6)*.25);vec3 c=mix(water(reflect(v,-n))*.9,vec3(1.1,2.5,2.6),win)+vec3(2.6,3.,2.6)*pow(max(dot(refract(v,-n,1.),uSun),0.),60.)*win;gl_FragColor=vec4(mix(sky(v),fog(c,v,t*.8),dk),1.);}
   else{float fr=.05+.95*pow(1.-max(dot(-v,n),0.),5.);vec3 c=mix(vec3(.02,.30,.38)+vec3(.02,.16,.15)*h,water(reflect(v,n)),fr)+vec3(9.,8.,6.)*pow(max(dot(reflect(v,n),uSun),0.),220.);c=mix(c,vec3(1.2),smoothstep(.98,1.15,h)*.35*f);gl_FragColor=vec4(mix(c,water(vec3(v.x,0.,v.z)),1.-exp(-t*.0004)),mix(.72,1.,fr));}}`,{uniforms:{uHo:ANI.ho},p:{transparent:true}}));m.renderOrder=-1;Z(m,K.body-300,K.hole+40)}}
/* The whale and the squid move with your own progress on the lap, so everybody sees the whole story. ANI holds what the shaders need to know:
   wM and qM place the whale and the fleeing squid, jaw opens the mouth from the inside, fl is the light the squid gives off while it fights and fp where that comes from */
const HOLE=[0,2768],ANI={ho:{value:new THREE.Vector3()},fl:{value:0},fp:{value:new THREE.Vector3()},fA:{value:0},bite:V(),free:0,shf:{value:0},wM:{value:new THREE.Matrix4()},wS:{value:new THREE.Vector4()},wT:{value:new THREE.Vector4()},qM:{value:new THREE.Matrix4()},jaw:{value:0},jet:{value:0},tuck:{value:0},grab:{value:0},tg:{value:new THREE.Vector4(0,0,0,100)},sink:{value:0},ink:{value:0},inkP:{value:new THREE.Vector3()}};
function raiseWhale(Z){const K=VOL,A=72,lerp=(T,u)=>{let i=0;while(i<T.length-2&&u>T[i+1][0])i++;const w=ss(T[i][0],T[i+1][0],u);return T[i].slice(1).map((v,k)=>mix(v,T[i+1][k+1],w))},MZ=[];
 const ring=(n,f)=>Array.from({length:n+1},(_,i)=>f(i%n/n*6.28318)),pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
 // several strips of rings [x,y,z,a,b,c,d] in one mesh
 const skin=(groups,mt)=>{if(!Array.isArray(groups[0][0][0]))groups=[groups];const p=[],l=[],ix=[],seam=[];for(const rows of groups){const W=rows[0].length,b=p.length/3;rows.forEach((R,k)=>R.forEach(([x,y,z,a,b0,c,d],i)=>{p.push(x,y,z);l.push(a,b0,c||0,d||0);if(k&&i<W-1){const q=b+k*W+i,o=q-W;ix.push(o,q,o+1,o+1,q,q+1)}if(i==W-1)seam.push(b+k*W)
   }));for(let k=0;k<rows.length;k++)seam[seam.length-rows.length+k]=[b+k*W,b+k*W+W-1]}
  const g=geo({position:[p,3],aL:[l,4]},ix);g.computeVertexNormals();const n=g.attributes.normal;for(const[a,b]of seam){const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b);n.setXYZ(a,x,y,z);n.setXYZ(b,x,y,z)}return add(g,mt)};
 /* The outside: a sperm whale. Local shape: nose towards -z, tail towards +z. [z, half width, top, bottom, how square] */
 const OUT=[[-169,.5,247,246,.9],[-168,16,264,226,.9],[-162,62,308,186,.8],[-140,102,340,146,.7],[-95,128,360,120,.64],[0,147,372,108,.62],[150,162,377,101,.64],[238,172,378,88,.7],[330,184,378,34,.78],[500,197,376,2,.86],[800,205,372,-14,.94],[1100,188,358,2,1],[1400,136,330,62,1],[1700,74,290,132,1],[1950,38,258,176,1],[2085,25,242,196,1],[2150,6,226,212,1]];
 const wall=(z,a)=>{const[w,t,b,e]=lerp(OUT,z),c=Math.cos(a),n=Math.sin(a),m=mix(b,t,.52),up=Math.pow(Math.max(n,0),10);return[w*pw(c,e),(n>0?m+(t-m)*pw(n,e):m+(m-b)*pw(n,e))+up*(40*Math.exp(-(((z-1340)/62)**2))+11*ss(1400,1480,z)*ss(1930,1800,z)*Math.pow(Math.abs(Math.sin(z*.031)),1.5))]};
 const back=(x,z)=>{let lo=.3,hi=1.5708;const q=Math.abs(x);for(let i=0;i<24;i++){const m=(lo+hi)/2;wall(z,m)[0]>q?lo=m:hi=m}return wall(z,lo)[1]};
 const body=[];for(let i=0;i<=108;i++){const u=i/108,z=-169+2319*(u<.12?u*u/.12*.5+u*.5:u);body.push(ring(A,a=>{const[x,y]=wall(z,a);return[x,y,z,0,u,0,0]}));if(!i)body.push(ring(A,a=>[...wall(-168,a),-168,0,0,0,0]))}
 // fins and flukes: thin wings, given by their leading and trailing edge
 const foil=(n,f)=>Array.from({length:n+1},(_,i)=>{const[L0,T0,up,th,k,d]=f(i/n);return ring(18,q=>{const c=(1-Math.cos(q))/2,h=Math.sin(q)*th*(1-.55*c);return[0,1,2].map(j=>mix(L0[j],T0[j],c)+up[j]*h).concat(0,.5,k,d)})});
 const fluke=foil(36,t=>{const x=t*2-1,a=Math.abs(x),lead=2062+212*Math.pow(a,1.25),trail=2062+150+96*ss(0,.42,a)+14*a-(a>.42?52*ss(.42,1,a):0);return[[x*318,222+10*a,lead],[x*318,222+4*a,Math.max(trail,lead+3)],[0,1,0],17*Math.pow(1-a*a,.6)+1.5,0,0]});
 const paddle=e=>foil(18,t=>{const o=Math.sqrt(1-Math.pow(t,3.2)),x=e*(172+215*t),y=66-62*t,z=560+92*t;return[[x,y,z-52*o-4],[x,y-3,z+58*o+4],[e*.28,.96,0],19*(1-.62*t)*o+1,1,t]});
 // the lower jaw, narrow and full of teeth, turns on its hinge under the eye
 const jawR=[];for(let i=0;i<=26;i++){const t=i/26,z=250-385*t,w=mix(66,27,ss(0,.55,t))*Math.sqrt(1-Math.pow(t,9)),h=mix(34,17,ss(0,.6,t))*Math.sqrt(1.001-Math.pow(t,9));jawR.push(ring(22,a=>[w*pw(Math.cos(a),.8),84-h*.5+h*pw(Math.sin(a),.75),z,0,0,2,Math.max(0,Math.sin(a))]))}jawR.reverse();
 // the blowhole: the skin itself rolls inwards, no rim
 const hole=[[112,-2.5,0],[100,.4,0],[90,1.6,0],[82,.2,.05],[76,-5,.2],[71,-16,.5],[68,-40,.85],[66,-74,1],[66,-112,1]].map(([r,y,f])=>ring(48,a=>{const x=Math.cos(a)*r,z=300+Math.sin(a)*r*1.06;return[x,back(x,z)*(f<.6?1:mix(1,1,0))+y,z,0,0,3,f]}));
 const SWIM=`uniform mat4 wM;uniform vec4 wS,wT;uniform float uTime;
// the spine: strokes of the tail that start at the head and grow towards the flukes, sideways bending, and a roll that follows it
vec3 spn(float z){float w=max(z,0.)/2060.,h=max(700.-z,0.)/860.,p=wS.x+.32*sin(wS.x),tp=p-2.0;float y=wS.y*(285.*pow(w,2.1)*sin(p-w*2.)-24.*h*sin(p+.9)-.60*max(z-2045.,0.)*cos(tp-.25));
 float x=wS.w*(340.*pow(w,1.5)*sin(wS.z-w*2.6)-34.*h*sin(wS.z+.6))+wT.x*560.*w*w;return vec3(x,y,wS.w*.34*w*sin(wS.z-w*1.6-.5)+wT.x*.25*w);}
vec3 swim(inout vec3 n,vec3 q,float k,float a){
 if(k>1.5&&k<2.5){float c=cos(wT.y),s=sin(wT.y);vec2 e=q.yz-vec2(100.,240.);q.yz=vec2(100.,240.)+vec2(c*e.x+s*e.y,-s*e.x+c*e.y);n.yz=vec2(c*n.y+s*n.z,-s*n.y+c*n.z);}
 else if(k>.5&&k<1.5){float f=sin(wT.w-a*1.3)*.75+.25*sin(wT.w*.43);q.y+=a*(.35+.65*a)*105.*f;q.z+=a*46.*cos(wT.w-a);n.y+=0.;}
 vec3 c=spn(q.z),d=(spn(q.z+12.)-c)/12.,T=normalize(vec3(d.xy,1.)),X=normalize(cross(vec3(0.,1.,0.),T)),Y=cross(T,X);float r=c.z+wT.z*q.z/2060.,cr=cos(r),sr=sin(r);vec3 X2=X*cr+Y*sr;Y=Y*cr-X*sr;
 n=X2*n.x+Y*n.y+T*n.z;return vec3(c.x,190.+c.y,q.z)+X2*q.x+Y*(q.y-190.);}
`,un={uniforms:{wM:ANI.wM,wS:ANI.wS,wT:ANI.wT,fl:ANI.fl,fp:ANI.fp}};
 MZ.push(skin([body,fluke,paddle(-1),paddle(1),jawR,hole],mat(`attribute vec4 aL;varying vec3 P,n,o;varying vec2 kd;${SWIM}void main(){o=position;kd=aL.zw;vec3 m=normal;P=(wM*vec4(swim(m,position,aL.z,aL.w),1.)).xyz;n=mat3(wM)*m;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P,n,o;varying vec2 kd;uniform float fl;uniform vec3 fp;void main(){bool bd=kd.x<.5&&o.z<2055.;if(uOut>.02&&kd.x>1.5&&kd.x<2.5)discard;if(kd.x<.5&&length((o.xz-vec2(0.,300.))*vec2(1.,.945))<92.&&o.y>250.)discard;vec3 v=P-uCam;float t=length(v);v/=t;if(bd&&dot(n,v)<0.)discard;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;
  float nr=1.-smoothstep(300.,1100.,t),fold=smoothstep(330.,560.,o.z)*smoothstep(1900.,1500.,o.z),w=mix(.45,fbm(vec2(o.z*mix(.010,.034,fold),o.y*mix(.05,.012,fold)+vn(o.xz*.02)*2.)),nr);
  // wrinkles behind the head, long scars and round sucker marks on the head
  float wr=nr*fold*(vn(vec2(o.z*.075+vn(o.yz*.02)*3.,o.y*.010))-.5),sc=nr*smoothstep(.014,.0,abs(vn(vec2(o.z*.010+o.y*.022,o.y*.010+7.))-.5))*step(.62,vn(o.zy*.011+3.));vec2 g=o.zy*.030,gi=floor(g);vec2 gc=fract(g)-.5-.25*(vec2(h12(gi),h12(gi+9.))-.5);float sk=nr*step(.80,h12(gi+3.))*smoothstep(260.,60.,o.z)*smoothstep(.05,.0,abs(length(gc)-.2));
  m=normalize(m+vec3(0.,wr*.25,wr*.9)+vec3(.12,.2,.12)*nr*(w-.5));
  vec3 al=mix(vec3(.062,.074,.086),vec3(.150,.170,.185),w)*(1.+wr*.7);al=mix(al,vec3(.36,.37,.37),max(sc*.6,sk*.5));
  float lip=smoothstep(128.,104.,o.y)*smoothstep(262.,190.,o.z)*step(kd.x,.5);al=mix(al,vec3(.40,.36,.35)*(.7+.5*w),lip*.8);if(kd.x>1.5&&kd.x<2.5)al=mix(al,vec3(.42,.27,.27),smoothstep(.55,.95,kd.y));
  float ey=length((o.zy-vec2(352.,122.))*vec2(.72,1.));if(kd.x<.5&&abs(o.x)>100.)al*=mix(1.,.42+.4*smoothstep(.0,.5,abs(fract(ey*.085)-.5)),smoothstep(46.,14.,ey));
  if(kd.x>2.5)al=mix(al,vec3(.20,.045,.045)*(.6+.6*vn(vec2(atan(o.x,o.z-300.)*7.,o.y*.05))),kd.y);
  vec3 c=lit(al*mix(.48,.95,uDp),m,P,v,t)+water(reflect(v,m))*.08+water(vec3(0.,.8,0.))*.09*pow(1.-max(dot(-v,m),0.),3.);c+=al*vec3(.6,1.2,1.6)*uDp*(.35+.65*pow(1.-max(dot(-v,m),0.),2.))*exp(-t/700.);{vec3 q=fp-P;float e=length(q);c+=al*vec3(2.2,9.,12.)*fl*(.4+.6*max(dot(m,q/e),0.))*exp(-e/520.);}if(uOut>.5){c=c*.62+al*vec3(.3,.36,.42)+vec3(1.)*pow(max(dot(reflect(v,m),uSun),0.),60.)*step(kd.x,2.5);float h=P.y-437.;c=mix(c,vec3(.95,1.08,1.12),step(kd.x,2.5)*smoothstep(17.,0.,abs(h))*smoothstep(.30,.62,fbm(o.xz*.035+vec2(0.,uTime*1.1))));}gl_FragColor=vec4(fog(c,v,t*mix(mix(.6,.8,uDp),.45,min(fl*4.,1.))),1.);}`,un)));
 // teeth, and small dark eyes behind the corner of the mouth
 const whaleV=PROPV.replace('uniform float uTime;',SWIM).replace('P=o+l;n=m;','vec3 nn=normal;P=(wM*vec4(swim(nn,position,aX.y,0.),1.)).xyz;n=mat3(wM)*nn;'),one=[[0,0,0,1,0,0,0,0,1,1,1]];
 {const b=shape();for(let i=0;i<14;i++){const t=.13+i*.058,z=250-385*t,x=(mix(66,27,ss(0,.55,t))-7)*(t>.86?.8:1),h=25-7*Math.abs(t-.5);for(const e of[-1,1])b.tube([[e*x,82,z],[e*x*1.05,82+h*.5,z+1],[e*x*1.04,82+h*.85,z+5],[e*x*1.0,82+h,z+9]],[6.4,5.4,3,.3],8,w=>{const k=.6+.4*w;return[.72*k,.68*k,.56*k,.03,2]})}
  for(const e of[-1,1]){const x=wall(352,-.35)[0];let ex=0;for(let a=-1.4;a<1.2;a+=.01){const[X,Y]=wall(352,a);if(Math.abs(Y-122)<3)ex=X}const q=e*(ex||x);b.ball(q-e*5,122,352,13,11,15,14,(X,Y,Z)=>{const f=X*e;return f>.80?[.004,.004,.005,0,0]:f>.55?[.060,.034,.018,0,0]:[.045,.05,.055,0,0]});b.ball(q-e*3,132,352,12,6,22,10,()=>[.024,.029,.034,0,0]);b.ball(q-e*3,111,352,11,5,20,10,()=>[.024,.029,.034,0,0]);b.ball(q+e*7.2,126,347,1.4,1.8,1.8,5,()=>[.7,.8,.85,.5,0])}
  const q=add(b.geo(one),mat(whaleV,PROPF,un));q.teeth=true;MZ.push(q)}
 for(const m of MZ)m.whale=true;
 /* The inside follows the road. Of every ring we keep how far a point lies above the middle (used to open and close the mouth) and where along the whale it is */
 const s0=K.hole-42,s1=K.mouth+26,chest=K.heart+180,size=x=>{const c=Math.exp(-(((x-chest)/210)**2)),w=mix(53,102,ss(s0+68,K.in+80,x))+118*c-14*ss(s1-420,s1-60,x)+22*ss(s1-40,s1,x);return[w,w*mix(1,.84,ss(s0,K.in,x)),24*ss(K.hole+40,K.in+80,x)+18*c]};
 const mid=x=>{const f=frame(x),u=V(0,1,0).addScaledVector(f.t,-f.t.y).normalize(),q=V().crossVectors(f.t,u),[w,h,o]=size(x);return{f,u,r:q,w,h,c:f.p.clone().addScaledVector(u,o)}},shut=x=>ss(K.mouth-330,K.mouth-40,x),spot=(M,a,k)=>M.c.clone().addScaledVector(M.r,Math.cos(a)*M.w*k).addScaledVector(M.u,Math.sin(a)*M.h*k);
 const inn=[],JAW=RIDE+'uniform float jaw,uTime,uBeat,shf;';for(let x=s0;x<=s1;x+=13){const M=mid(x);inn.push(ring(56,a=>{const b=1+.035*Math.sin(a*7+x*.03)+.02*Math.sin(a*13-x*.05),q=spot(M,a,b);return[q.x,q.y,q.z,a/6.28318,x-s0,shut(x),q.y-M.c.y]}))}
 const inside=[K.cliff+110,K.mouth+90,1],ju={uniforms:{jaw:ANI.jaw,shf:ANI.shf}};
 Z(skin([inn],mat(`attribute vec4 aL;varying vec3 P,n;varying vec2 l;${JAW}void main(){n=normal;l=aL.xy;P=position+n*(3.5*sin(uTime*1.9-l.y*.014)+3.*uBeat);P.y-=aL.w*(1.-jaw)*aL.z*.97;P=ride(P,aL.y+S0,0.);P.x+=shf;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`.replace('S0',s0.toFixed(1)),`varying vec3 P,n;varying vec2 l;void main(){if(uWh<.5&&l.y<140.&&P.y>452.)discard;vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;
  vec2 q=vec2(l.x*46.,l.y*.035);float f=fbm(q*vec2(1.,1.4)),fold=vn(vec2(l.y*.10+f*2.2,l.x*9.)),ve=smoothstep(.030,.0,abs(vn(q*.55+f*1.3)-.5))+.6*smoothstep(.030,.0,abs(vn(q*1.3+f*1.1+20.)-.5));m=normalize(m+vec3((f-.5)*.5,(fold-.5)*.7,(fold-.5)*.9));
  vec3 al=mix(vec3(.060,.011,.014),vec3(.24,.070,.062),fold);al=mix(al,vec3(.085,.018,.060),smoothstep(.45,.7,vn(q*.3+3.)));al*=mix(.22,1.,uWh*uWh*uWh);
  vec3 c=lit(al,m,P,v,t);c+=pow(max(dot(reflect(v,m),-v),0.),18.)*vec3(.9,.62,.55)*exp(-t/160.);c+=vec3(.75,.07,.09)*ve*(.10+.75*uBeat)+al*vec3(.5,.22,.2)*(.4+1.4*uBeat);
  c+=vec3(.05,.55,.42)*smoothstep(-.72,-1.,sin(l.x*6.28318))*.30*smoothstep(260.,420.,l.y);c+=vec3(1.,.8,.75)*smoothstep(180.,50.,l.y)*al*.9;
  // daylight through the skin, streaming past and fading as the whale dives
  {float up=smoothstep(.05,.9,sin(l.x*6.28318)),a=vn(vec2(l.x*22.,l.y*.010+uTime*1.5)),b=vn(vec2(l.x*51.+7.,l.y*.021+uTime*2.6));c+=mix(vec3(.05,.34,.38),vec3(.01,.07,.16),smoothstep(300.,1300.,l.y))*up*smoothstep(1900.,500.,l.y)*smoothstep(230.,560.,l.y)*(.10+2.0*pow(a,3.)+1.1*pow(b,5.))*uWh;}gl_FragColor=vec4(fog(c,v,t),1.);}`,ju)),...inside);
 const jv=(b,off)=>{const g=b.geo(one);g.setAttribute('aJ',new THREE.Float32BufferAttribute(off,3));return g},JV=PROPV.replace('uniform float uTime;','attribute vec3 aJ;'+JAW).replace('P=o+l;','P=o+l;P.y-=aJ.y*(1.-jaw)*aJ.x*.97;P=ride(P,aJ.z,0.);P.x+=shf;');
 // ribs, the spine and the teeth. The teeth keep their length while the lips they stand on open and close
 {const b=shape(),off=[],bone=(w,a)=>{const k=.62+.3*Math.sin(a+1);return[.42*k,.34*k,.25*k,.03,0]},done=(x,y,s)=>{for(let k=0;off.length<b.p.length;k++)off.push(x,y,s(k))};
  for(let x=K.in+90;x<K.mouth-360;x+=66){const M=mid(x);for(const e of[-1,1])b.tube(Array.from({length:15},(_,i)=>{const q=spot(M,1.5708-e*(.07+i/14*2.3),.985);return[q.x,q.y,q.z]}),Array.from({length:15},(_,i)=>5.6-3.2*i/14),7,bone);done(0,0,()=>x)}
  const sp=[];for(let x=K.in+60;x<K.mouth-350;x+=22){const q=spot(mid(x),1.5708,.97);sp.push([q.x,q.y,q.z])}b.tube(sp,sp.map((_,i)=>i%2?6:10),8,bone);done(0,0,k=>K.in+60+22*Math.floor(k/9));
  const tooth=(x,a,h,q)=>{const M=mid(x),e=spot(M,a,.97),g=e.y-M.c.y,k=g>0?-1:1;b.tube([[e.x,e.y-k*4,e.z],[e.x,e.y+k*h*.5,e.z],[e.x+M.f.t.x*-q*.6,e.y+k*h*.86,e.z-M.f.t.z*q*.6],[e.x-M.f.t.x*q*1.4,e.y+k*h,e.z-M.f.t.z*q*1.4]],[q,q*.8,q*.42,.2],8,w=>{const c=.72+.28*w;return[.62*c,.57*c,.45*c,.10,0]});done(shut(x),g,()=>x)};
  for(let i=0;i<11;i++){const a=.32+i*.25;tooth(K.mouth+4,a,30+7*Math.sin(i*2.3),6.5);tooth(K.mouth-6,-a,36+6*Math.sin(i*1.7),7.5)}
  for(let i=1;i<7;i++)for(const a of[-.55,-2.59,.5,2.64])tooth(K.mouth-6-i*34,a,30-i*2,6);
  Z(add(jv(b,off),mat(JV,PROPF,ju)),...inside)}
 // the heart hangs in the inside of the bend
 {const b=shape(),M=mid(chest),hp=M.f.p.clone().addScaledVector(M.r,122).addScaledVector(M.u,30);b.ball(0,0,0,50,58,46,22,(x,y,z)=>{const k=.6+.4*Math.sin(x*9+Math.sin(y*7)*2)*Math.sin(z*8+y*5);return[.30*k+.03,.022*k+.006,.03*k+.008,.55*k,0]});for(const[x,z,q]of[[-14,8,13],[16,-6,15],[4,18,9]])b.tube([[x,40,z],[x*1.5,76,z*1.5],[x*2.6,115,z*2.4],[x*3,190,z*3]],[q,q*.85,q*.8,q],10,(w,a)=>{const k=.7+.3*Math.sin(w*40);return[.20*k,.02*k,.05*k,.35,0]});b.tube([[0,-44,0],[8,-90,6],[-6,-190,0]],[12,10,12],10,()=>[.2,.02,.05,.3,0]);
  Z(add(b.geo([[hp.x,hp.y,hp.z,1,0,0,0,0,1,1,1]]),mat(PROPV.replace('uniform float uTime;',JAW).replace('P=o+l;','P=ride(o+l,CH,0.);'.replace('CH',chest.toFixed(1))).replace('vec3 l=position*iA.w,','vec3 l=position*iA.w*(1.+.10*uBeat*smoothstep(110.,40.,abs(position.y))),'),PROPF.replace('*glowing()','*(.5+2.6*uBeat)'),ju)),...inside)}}
// the skin of the squids: dark red with waves of light running over it
const SQUIDF=`varying vec3 P,n,al;varying float gl,ph;uniform float fl;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float f=vn(P.xz*.11+P.y*.07),sp=smoothstep(.62,.80,vn(P.xz*.22+P.yy*.17)),wave=pow(.5+.5*sin(P.z*.012+P.x*.010-uTime*2.2),4.),big=smoothstep(.55,.72,vn(P.xz*.035+P.y*.03+uTime*.05));
  vec3 c=lit(al*(.25+.75*f)*mix(.8,.55,sp),m,P,v,t);float skin=step(.6,gl)*step(gl,.95);c+=al*vec3(1.9,2.3,2.7)*fl*(.3+.7*max(dot(-v,m),0.))+skin*vec3(.05,.60,.80)*fl*(.12+sp*.9)*(.5+f);c+=skin*(vec3(.06,.85,1.05)*sp*(.10+1.15*wave)+vec3(.95,.12,.55)*big*(.05+.22*wave))*(.25+.75*uDp);c+=(1.-skin)*al*gl*(.4+.6*uDp);c+=water(vec3(0.,1.,0.))*.22*pow(1.-max(dot(-v,m),0.),3.);gl_FragColor=vec4(fog(c,v,t*mix(1.,.45,min(fl*4.,1.))),1.);}`;
const squidSkin=(k,g=0,w=0)=>[.50*k,.085*k,.075*k,g,w];
/* Arms. The shader walks from the base to the tip in small steps and turns a little at each one, so every arm is a real chain:
   closing and opening runs down it as a wave, it curls in its own rhythm, and it can grab: then each piece looks for the head of the whale and bends around it */
const JETF='float pulse(float x){x=fract(x);return smoothstep(0.,.20,x)*(1.-smoothstep(.24,.95,x));}\n';
function tentacles(list,base,axis,un){const p=[],a=[],b=[],d=[],c=[],ix=[],M=46,S=9;list.forEach(q=>{const o=p.length/3;for(let i=0;i<=M;i++)for(let j=0;j<=S;j++){const w=i/M,e=j%S/S*6.28318,su=ss(.1,.8,-Math.sin(e)),bump=.75+.25*Math.cos(i*2.1);p.push(Math.cos(e),Math.sin(e),0);a.push(w,q.long?(w>.84?q.r*.72*Math.sin(Math.min(1,(w-.84)/.15)*Math.PI*.93)+q.r*.3:mix(q.r*.62,q.r*.26,w)):mix(q.r,q.r*.055,Math.pow(w,.72)),q.ph,q.l);b.push(...q.b,q.long?1:0);d.push(...V(...q.d).normalize().toArray(),0);c.push(...mixc([.44,.075,.068],[.86,.50,.44],su*bump));if(i&&j){const k=o+i*(S+1)+j;ix.push(k-S-2,k-S-1,k-1,k-1,k-S-1,k)}}});
 const g=geo({position:[p,3],aA:[a,4],aB:[b,4],aD:[d,4],aC:[c,3]},ix);return add(g,mat(RIDE+JETF+`attribute vec4 aA,aB,aD;attribute vec3 aC;varying vec3 P,n,al;varying float gl,ph;uniform float uTime,sink,fA,jet,tuck,grab;uniform vec4 tg,cor;uniform mat4 qM;
void main(){${base}vec3 d=normalize(B*aD.xyz),ax=normalize(B*${axis}),ot=normalize(d-ax*dot(d,ax)+vec3(1e-4)),r=normalize(cross(d,vec3(.13,1.,.21))),u=cross(r,d);float w=aA.x,q=aA.z,h=aA.w/18.,lg=aB.w,T=uTime*mix(1.,.72,lg);
 vec3 wd=normalize(ax+ot*.42),td=normalize(vec3(sin(q*5.3),cos(q*3.1),.5*sin(q*7.7)));
 for(int i=0;i<18;i++){float f=clamp(w*18.-float(i),0.,1.);if(f<=0.)break;float x=(float(i)+.5)/18.,c1=pulse(jet-x*.30-.04*sin(q*9.));
  // open and close
  vec3 go=normalize(mix(d*1.0+ot*(.10+.16*x),wd,max(c1*.8,tuck)));d=normalize(mix(d,go,.30*(1.-grab*smoothstep(.0,.25,x))));
  // curl
  float A=(.05+.34*x*x+.16*x)*(1.+fA*1.1)*mix(1.,.55,lg)*(1.-.55*max(tuck,c1*.6));d+=r*A*(sin(T*1.7-x*6.2+q*6.)+.6*sin(T*2.9-x*10.+q*11.))+u*A*(sin(T*1.45-x*5.1+q*9.+1.)+.6*sin(T*2.5-x*9.+q*4.));
  // grab
  if(grab>0.){vec3 e=tg.xyz-P;float l=length(e),R=tg.w+aA.y*.5;e/=max(l,1.);vec3 tn=normalize(cross(e,td)),k=e*clamp((l-R)/(R*.55),-1.6,1.3)+tn*1.15*smoothstep(R*2.4,R*1.05,l);d=mix(d,normalize(d*.55+k),grab*smoothstep(.02,.22,x)*mix(.78,.6,lg));}
  // stay off the road
  else{float o2=P.x-cor.x,ry=cor.y+(cor.z-P.z)*cor.w;d.x+=(1.-tuck)*step(1.,cor.w*10.)*(aD.x<0.?-1.:1.)*.8*smoothstep(120.,60.,abs(o2))*smoothstep(-70.,-20.,P.y-ry);}
  d=normalize(d);r=normalize(r-d*dot(r,d));u=cross(r,d);P+=d*h*f;}
 vec3 m=r*position.x+u*position.y;P+=m*aA.y;P.y-=sink;n=m;al=aC;gl=.9;ph=q;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,SQUIDF,{uniforms:{jet:ANI.jet,tuck:{value:0},grab:{value:0},tg:ANI.tg,cor:{value:new THREE.Vector4()},fA:ANI.fA,sink:{value:0},fl:{value:0},...un}}))}
// the squid that the whale is after, and its ink. Local shape: arms towards +z, body towards -z
function raisePrey(){const b=shape(),k=squidSkin;b.tube(Array.from({length:16},(_,i)=>[0,0,-i*24]),Array.from({length:16},(_,i)=>i<3?44+i*6:58*Math.sqrt(Math.max(.001,1-((i-3)/12.2)**2))),24,(w,a)=>k(.75+.25*Math.sin(a*2),.9,0));b.ball(0,0,20,46,42,48,16,()=>k(.9,.9));
 for(const e of[-1,1]){b.ball(e*74,30,30,34,38,34,36,(x,y,z)=>{const g=x*e*.5+z*.86;return g>.93?[.008,.008,.012,0,0]:g>.66?[1,.80,.26,2.6,0]:k(1.05,.9)});const u0=b.p.length/3;for(let i=0;i<=14;i++)for(let j=0;j<=6;j++){const w=i/14,q=j/6,l=Math.sin(w*Math.PI);b.v(e*(30+q*95*l),Math.sin(q*2)*14*l,-190-w*170,k(.7,.9,q*q*22));if(i&&j){const a=u0+i*7+j;b.ix.push(a-8,a-7,a-1,a-1,a-7,a)}}}
 const m=add(b.geo([[0,0,0,1,0,0,.6,0,1,1,1]]),mat(PROPV.replace('uniform float uTime;','uniform float uTime,jet;uniform mat4 qM;'+JETF).replace('P=o+l;n=m;','l.xy*=1.-.07*(.5-.5*cos(6.2832*(jet*.6+l.z*.0005)))*smoothstep(-10.,-90.,l.z);if(aX.y>0.)l.y+=sin(uTime*5.+l.z*.035)*aX.y*.7;P=(qM*vec4(l,1.)).xyz;n=mat3(qM)*m;'),SQUIDF,{uniforms:{qM:ANI.qM,jet:ANI.jet,fl:{value:0}}}));m.prey=true;
 tentacles(Array.from({length:10},(_,i)=>{const a=i*.6283+.3,long=i%5==1,C=Math.cos(a),q=Math.sin(a);return{b:[C*22,q*22,42],d:[C*.75,q*.75,1],l:long?560:330,r:long?13:17,ph:i*.71+.2,long}}),'P=(qM*vec4(aB.xyz,1.)).xyz;mat3 B=mat3(qM);','vec3(0.,0.,1.)',{qM:ANI.qM,tuck:ANI.tuck,fA:{value:.35}}).prey=true;
 const N0=34,g=inst(new THREE.PlaneGeometry(2,2),N0,[['iA',4]]);for(let i=0;i<N0;i++){const a=rnd()*6.283,h=rnd()*2-1,q=Math.sqrt(1-h*h);g.attributes.iA.setXYZW(i,Math.cos(a)*q,h,Math.sin(a)*q,rnd())}g.instanceCount=N0;
 add(g,mat(`attribute vec4 iA;varying vec2 q;varying float id;varying vec3 P;uniform float ink,uTime;uniform vec3 inkP;void main(){q=position.xy;id=iA.w;float k=1.-pow(1.-min(ink,1.),2.);vec3 c=inkP+iA.xyz*vec3(230.,120.,230.)*k*(.3+.7*id);float s=(12.+95.*k)*(.6+.8*id);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);P=c+(r*q.x+u*q.y)*s;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec2 q;varying float id;varying vec3 P;uniform float ink;void main(){float r=length(q),n=fbm(q*1.7+id*9.+uTime*.12),k=smoothstep(1.,.3,r+(n-.5)*1.1)*.8*smoothstep(0.,.06,ink)*smoothstep(2.,1.,ink);if(k<.01)discard;vec3 v=P-uCam;float t=length(v);gl_FragColor=vec4(vec3(.010,.012,.030)*(.6+n*1.6)+vec3(.10,.06,.24)*pow(n,3.)*exp(-t/500.),k*smoothstep(4.,60.,t));}`,{uniforms:{ink:ANI.ink,inkP:ANI.inkP},p:{transparent:true,depthWrite:false}})).ink=true}
/* The squid swims up along the last stretch: its body lies under the road, one arm carries the rest of it, the others wave around */
const SQ={g:null,at:null};
function raiseSquid(Z){const K={...VOL,squid:VOL.body},see=[VOL.vent-330,L-40],off=[],lat=[],done=(f,g)=>{for(let k=0;off.length<b.p.length/3;k++){off.push(f(k));lat.push(...(g?g(k):[0,0,0]))}},b=shape(),skinc=squidSkin,len=K.arm-K.squid+90,P=[],R=[],n=34;
 for(let i=0;i<=n;i++){const w=i/n,s=K.squid-90+w*len,f=frame(s),r=w<.45?mix(14,104,Math.sin(w/.45*Math.PI/2)):mix(104,80,ss(.45,1,w)),g=ground(s)===null?0:0;P.push([f.p.x,frame(Math.max(s,K.squid)).p.y-r-7+g,f.p.z]);R.push(i?r:.3)}
 b.tube(P,R,40,(w,a)=>skinc(.75+.25*Math.sin(a*2),.9,0));done(k=>K.squid-90+Math.floor(k/41)/n*len);
 const e=P[n],tip=P[6];for(const q of[-1,1]){const u0=b.p.length/3;for(let i=0;i<=24;i++)for(let j=0;j<=10;j++){const w=i/24,k=j/10,l=Math.sin(w*Math.PI),x=34+k*165*Math.pow(l,.7);b.v(tip[0]+q*x,tip[1]+R[6]+Math.sin(k*1.9)*52*l+Math.sin(w*19)*9*k*k,tip[2]-170+w*330,skinc(.85-.25*k,.9,k*k*34));if(i&&j){const a=u0+i*11+j;b.ix.push(a-12,a-11,a-1,a-1,a-11,a)}}}
 done(()=>K.squid+80);b.ball(e[0],e[1]-4,e[2]-50,92,80,110,18,()=>skinc(.9,.9,0));
 for(const q of[-1,1]){b.ball(e[0]+q*72,e[1]+88,e[2]+20,34,42,42,60,(x,y,z)=>{const g=-x*q*.45+z*.89;return g>.93?[.008,.008,.012,0,0]:g>.70?[1,.80,.26,1.7,0]:g>.62?[.02,.02,.03,0,0]:skinc(1.05,.9)});b.ball(e[0]+q*88,e[1]+52,e[2]+4,42,46,60,14,()=>skinc(.9,.9));}done(()=>K.arm);
 // the arm under the road
 const AP=[],AR=[],s1=K.leap+128;for(let i=0;i<=120;i++){const w=i/120,s=mix(K.arm-30,s1,w),f=frame(s),r=mix(44,15,Math.pow(w,.8));AP.push([f.p.x-f.u.x*(r+5.5),f.p.y-f.u.y*(r+5.5),f.p.z-f.u.z*(r+5.5)]);AR.push(r)}
 b.tube(AP,AR,18,(w,a)=>skinc(.85,.9,0));done(k=>mix(K.arm-30,s1,Math.floor(k/19)/120));
 for(const q of[-1,1]){const p=[],g=[],n=240;for(let i=0;i<=n;i++){const w=i/n,f=frame(mix(K.arm-60,K.leap-40,w)),k=6.2-3.6*w,o=wpos(mix(K.arm-60,K.leap-40,w),q*(f.w+17+4*Math.sin(i*.33+q)),1.5+3.6*Math.sin(i*.41+q*2));p.push([o.x,o.y,o.z]);g.push(k);
   if(i%2&&i>3&&i<n-3){const t=o.addScaledVector(f.r,-q*k*.75).addScaledVector(f.u,k*.45);b.ball(t.x,t.y,t.z,k*.34,k*.34,k*.34,4,()=>[1.,.62,.55,.97,3.2]);done(()=>mix(K.arm-60,K.leap-40,w))}}b.tube(p,g,10,(w,a)=>skinc(.8+.2*Math.sin(a),.9,3.2));done(k=>mix(K.arm-60,K.leap-40,Math.floor(k/11)/n))}
 // two long arms that beat along with you all the way up
 for(const q of[-1,1]){const p=[],g=[],n=220,at=w=>mix(K.arm+60,K.leap-420,w);for(let i=0;i<=n;i++){const w=i/n,s=at(w),f=frame(s),h=Math.hypot(f.t.x,f.t.z),d=q*(f.w+mix(62,84+14*Math.sin(i*.09+q),ss(0,.12,w)));p.push([f.p.x-f.t.z/h*d,f.p.y+4+10*Math.sin(i*.07+q*2),f.p.z+f.t.x/h*d]);g.push(mix(21,5,Math.pow(w,.7))*(w>.93?1+1.5*Math.sin((w-.93)/.07*Math.PI):1))}
  b.tube(p,g,12,(w,a)=>skinc(.85+.25*Math.sin(a*2),.9,9+21*ss(0,.12,w)));done(k=>at(Math.floor(k/13)/n),k=>{const f=frame(at(Math.floor(k/13)/n)),h=Math.hypot(f.t.x,f.t.z);return[-f.t.z/h*q,0,f.t.x/h*q]})}
 // suckers on both sides of it
 for(let i=2;i<118;i++){const f=frame(mix(K.arm-30,s1,i/120)),r=AR[i];for(const q of[-1,1])b.ball(AP[i][0]+f.r.x*q*r*.96,AP[i][1]+f.r.y*q*r*.96+1,AP[i][2]+f.r.z*q*r*.96,r*.24,r*.24,r*.24,5,()=>[1.,.62,.55,.75,0]);done(()=>mix(K.arm-30,s1,i/120))}
 // seven free arms and two long tentacles
 const O=[e[0],e[1]-10,e[2]-105],free=[[-.95,.30,820,40],[-.70,-.15,860,38],[-.35,-.62,840,38],[.35,-.62,820,38],[.72,-.15,840,38],[.95,.30,800,40],[-1.25,.62,700,34],[-.55,.55,1250,26,1],[.55,.55,1250,26,1]].map(([yaw,pit,l,r,long],k)=>{const d=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];return{b:[O[0]+d[0]*62,O[1]+d[1]*50,O[2]+20],d,l,r,ph:k*.83+.4,long}}),hd=still(K.arm).p;
 Z(tentacles(free,`P=ride(aB.xyz,${K.arm.toFixed(1)},1.);mat3 B=mat3(uRM);`,'vec3(0.,0.,-1.)',{fl:ANI.fl,sink:ANI.sink,grab:ANI.grab,cor:{value:new THREE.Vector4(hd.x,hd.y,hd.z,.30)}}),...see);
 // it swims by pumping water: the body squeezes, the fins roll and the arms close and open again
 const g=b.geo([[0,0,0,1,0,0,.3,0,1,1,1]]);g.setAttribute('aS',new THREE.Float32BufferAttribute(off,1));g.setAttribute('aR',new THREE.Float32BufferAttribute(lat,3));
 // in order of distance along the lap, so that only the stretch around you has to be drawn
 {const I=g.index.array,n=I.length/3,o=Array.from({length:n},(_,i)=>i).sort((a,b)=>off[I[a*3]]-off[I[b*3]]),J=new Uint32Array(n*3);SQ.at=new Float32Array(n);o.forEach((t,i)=>{J[i*3]=I[t*3];J[i*3+1]=I[t*3+1];J[i*3+2]=I[t*3+2];SQ.at[i]=off[I[t*3]]});g.setIndex(new THREE.BufferAttribute(J,1));SQ.g=g}
 Z(add(g,mat(RIDE+JETF+`attribute float aS;attribute vec3 aC,aR;attribute vec2 aX;varying vec3 P,n,al;varying float gl,ph;uniform float uTime,sink,fA,jet;
void main(){vec3 l=position;float w=aX.y,body=1.-smoothstep(${(K.arm-60).toFixed(1)},${(K.arm+40).toFixed(1)},aS);
 if(dot(aR,aR)>.5){ // the two arms beside the road: slow, wide strokes that roll towards the tip, each a little out of step
  float o=aR.x+aR.z>0.?0.:1.9,a=uTime*1.55+aS*.0105+o,c=pulse(jet+aS*.00035+o*.12),v=.75+.25*sin(uTime*.37+aS*.003+o);l+=aR*w*(.95*sin(a)+.40*sin(a*1.73+aS*.006)-.75*c+.25)*v;l.y+=w*(.95*sin(a*.83+1.2+aS*.003)+.35*sin(a*1.9)-.55*c)*v;}
 else if(body>.5&&w>0.){float a=uTime*3.1+l.z*.021;l.y+=w*(.95*sin(a)+.35*sin(a*.47+1.))*(1.+fA*.5);} // fins: a wave rolls along the edge
 else l.y+=sin(uTime*2.1+aS*.03)*w*.5;
 if(body>.01)l-=normal*body*5.*(.5-.5*cos(6.2832*(jet*.5+aS*.0006)))*smoothstep(.75,-.1,normal.y)*step(w,0.);
 P=ride(l,aS,1.-smoothstep(uRb.z,uRb.w,aS));P.y-=sink;n=mat3(uRM)*normal;al=aC;gl=aX.x;ph=.3;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,SQUIDF,{uniforms:{sink:ANI.sink,fl:ANI.fl,fA:ANI.fA,jet:ANI.jet}})),...see)}
// where you are on the lap decides how deep the water looks, where the animals are and which of them have to be drawn
// how the animals under the road move at this moment. Runs before anything is placed on the road
const FIGHT=[175,640],wob=(t,k)=>(Math.sin(t*1.1+k)+.6*Math.sin(t*2.17+k*2.3)+.35*Math.sin(t*3.71+k*5.1))/1.6;
function swim(){const K=VOL,s=mod(S.s),k=calm?.35:1,j=JUMPS[6],a=ANI,t=time,dt=Math.min(.1,Math.max(0,t-(a.lt||0))),r=RID||={a:[K.in-60,K.mouth,j.e-20,K.leap],b:[j.a+40,j.e-30,K.arm,K.arm+900],m:null,hd:K.arm,wh:0,wp:0};a.lt=t;r.w=11*k;r.q=17*k;r.ph=t*1.35;
 // the fight: the squid clings to the head of the whale, high above the vents. It lets go, shoots away in two bursts, and is under you when you land
 const x=(s-(j.a-FIGHT[1]+190))/(FIGHT[0]+FIGHT[1]-190),e=.42*ss(0,.42,x)+.58*ss(.36,1,x),on=s>K.vent-340&&s<j.a+FIGHT[0],f=on?1-e:0,hold=on?1-ss(.02,.16,e):0,H=still(K.arm).p;
 // every second or so one of them gives a jerk: jaw, heads, body and light all follow from that
 a.hp=(a.hp||0)+dt*(.72+.22*Math.sin(t*.7));const q=a.hp%1,side=Math.sin(Math.floor(a.hp)*12.9898)>0?1:-1;a.hit=hold*.85*ss(0,.24,q)*Math.exp(-q*2.2)*(1-ss(.70,1,q))*1.25;a.side=side;a.q=q;
 a.jet.value+=dt*(.50+.10*Math.sin(t*.61)+.15*f+(on?.45*ss(.02,.2,e)*(1-e):0));a.fA.value=f;a.grab.value=hold;
 r.wh=on?.95*f+.55*Math.sin(Math.PI*e)+.35*a.hit:0;r.wp=(r.wp+dt*(3.3+1.6*f+3*a.hit))%(6.283185307*100);
 if(on){const u=Math.sin(Math.PI*e),R=new THREE.Matrix4().makeRotationY(-(1-ss(0,.85,e))*(1.02+.30*wob(t*.9,1))-f*side*a.hit*.34),E=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(f*(-.20+.17*wob(t,3))+a.hit*.13-u*.16,0,f*.55*wob(t*.8,5)+u*.45*Math.sin(e*7)));
  r.m=R.multiply(E);const to=V(mix(-1905,H.x,e)+f*(38*wob(t,2)+side*a.hit*46)-u*70,mix(-60,H.y,e)+f*(30*wob(t*1.1,4)+a.hit*26)+u*20,mix(1400,H.z,e)+f*26*wob(t,6)),h=H.clone();a.bite.copy(to);r.m.setPosition(to.sub(h.applyMatrix4(r.m)))}else r.m=null;
 OWN.uRa.value.set(...r.a);OWN.uRb.value.set(...r.b);OWN.uWv.value.set(r.w,r.q,r.ph%(6.283185307*10));OWN.uWp.value.set(r.wh,r.wp,r.hd,0);r.m?OWN.uRM.value.copy(r.m):OWN.uRM.value.identity();a.free=on?e:1}
// where you are on the lap decides how deep the water looks, where the animals are and which of them have to be drawn
const WSIZE=.62,MOUTH=V(0,150,-150);
function sea(){const K=VOL,s=mod(S.s-8),d=mod(S.s)-K.mouth,o=D.look,v=ANI,gate=K.hole-120,
 // going in: everything follows from how far the camera is down the blowhole, so there is no moment in between
 inn=s<gate||s>K.mouth+200?0:s<K.in?ss(SEA+44,SEA+4,cp.y):1,wh=inn*(1-ss(K.mouth-170,K.mouth+20,s)),air=s>K.leap||s<600||s>K.cliff-60&&s<=gate,out=s>gate&&s<K.in?1-inn:cp.y>SEA&&air?1:0,dp=s<gate?0:s<K.in?inn:1-ss(K.body+300,K.leap-250,s),hid=inn>.5&&s<K.mouth-1000,beat=t=>Math.exp(-(((t-.11)/.05)**2))+.7*Math.exp(-(((t-.29)/.05)**2));
 OWN.uWh.value=wh;OWN.uOut.value=out;OWN.uDp.value=dp;const fast=.5;v.pulse=((v.pulse||0)+Math.min(.1,Math.max(0,time-(v.t||0)))*fast)%1;v.t=time;OWN.uBeat.value=beat(v.pulse);const k=1-ss(0,.85,dp);U.uLt.value.set(...o.light).multiplyScalar((.03+.97*k)*(1-wh));U.uAm.value.set(mix(mix(.16,o.amb[0],k),1.5,wh),mix(mix(.32,o.amb[1],k),.75,wh),mix(mix(.50,o.amb[2],k),.70,wh));
 // the whale: swims along the surface to breathe and crosses your line exactly when you get there, chases the squid when you leave its mouth, and has caught it when you reach the vents
 const put=(M,x,y,z,q)=>M.value.set(0,0,q,x, 0,q,0,y, -q,0,0,z, 0,0,0,1),before=s<K.hole+60&&s>K.r2+350&&inn<=.5,after=d>40&&d<1640,fight=s>K.vent-330&&s<K.arm+100,up=ss(K.r3-150,K.cliff-230,s),left=Math.max(0,K.hole-70-s),go=.20*left+left*left/3200;let far=0;v.shf.value=before?go:0;v.up=before?up:0;v.ho.value.set(HOLE[0]+go,HOLE[1],before&&up>.97?1:0);
 // strokes: the rate and the size wander a little, faster and wilder in the fight
 const wt=time,wd=Math.min(.1,Math.max(0,wt-(v.wt||0)));v.wt=wt;const wild=fight?1-.4*v.free:0;v.p1=(v.p1||0)+wd*(before?1.45+.25*Math.sin(wt*.31):after?2.5:2.1+1.3*wild+.5*wob(wt,1));v.p2=(v.p2||0)+wd*(1.1+1.5*wild+2.5*(v.hit||0));v.p3=(v.p3||0)+wd*(1.0+1.3*wild);
 const pose3=(px,py,pz,yaw,pitch,roll,at)=>{put(v.wM,0,0,0,WSIZE);v.wM.value.premultiply(new THREE.Matrix4().makeRotationY(yaw).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(roll,0,pitch))));const q=at.clone().applyMatrix4(v.wM.value);v.wM.value.setPosition(px-q.x,py-q.y,pz-q.z)};
 if(before){const a=mix(1,.55,up);v.wS.value.set(v.p1,a,v.p2,.10+.10*(1-up));v.wT.value.set(.10*Math.sin(wt*.4),.05+.04*Math.sin(wt*.5),0,v.p3);put(v.wM,HOLE[0]-300*WSIZE+go,SEA+34-378*WSIZE-(1-up)*330+(1-up)*14*Math.sin(v.p1-1),HOLE[1],WSIZE);far=4000*(1-ss(K.r2+350,K.r2+800,s))}
 else if(after){const m=frame(K.mouth).p,a=mix(-170,2100,ss(60,1500,d)),c=ss(80,900,d);v.wS.value.set(v.p1,1,v.p2,.22);v.wT.value.set(.35*Math.sin(d*.0045),.34*(1-ss(150,420,d))+.05,.3*Math.sin(d*.004),v.p3);pose3(m.x-Math.min(d,620)-a+250*WSIZE,m.y+34+mix(-10,115,ss(0,230,d))+105*ss(480,780,d)+100*ss(500,1500,d)+16*Math.sin(v.p1-1),m.z+60*ss(0,500,d)*Math.sin(d*.003),-.10*Math.sin(d*.004),-.16*c,.30*Math.sin(d*.0035),V(0,190,0));far=5000*ss(1200,1600,d)}
 else if(fight){const t=wt,e=v.free,b=v.bite,h=1-e,hit=v.hit,sd=v.side,g=ss(.10,1.75,e+ss(JUMPS[6].a+FIGHT[0],K.arm,s)),chase=ss(.05,.8,e);if(e<.03||!v.wp)v.wp=b.clone();
  // it shakes its head, and the body follows with a delay. Once the squid is loose it snaps after it, turns and swims off over your head
  v.wS.value.set(v.p1,.55+.35*h+.2*g,v.p2,.20+.34*h+.45*hit);v.wT.value.set(.22*wob(t*.7,3)*h-.75*chase*(1-g),.06+.48*ss(.28,.80,v.q)*(1-ss(.86,1,v.q))*(1-ss(.8,1,e)),.35*wob(t*.6,8)*h,v.p3);
  pose3(mix(b.x,v.wp.x,ss(.02,.2,e))+118*h+40+22*wob(t*.9,7)*h-sd*hit*34-700*g,mix(b.y,v.wp.y,ss(.02,.2,e))+66+20*wob(t,9)*h+hit*18-90*chase*(1-g)+330*g*g,mix(b.z,v.wp.z,ss(.02,.2,e))-26-520*chase+120*g,.42+.16*wob(t*.8,2)*h+sd*hit*.24-1.15*chase*(1-.35*g),.05+.12*wob(t*.9,4)*h-hit*.10+.24*chase*(1-g)-.25*g,.42*wob(t*.7,6)*h+sd*hit*.22+.5*chase*(1-g),MOUTH);
  far=5000*(1-ss(K.vent-330,K.vent+120,s))+5000*ss(K.arm-300,K.arm+80,s)}
 {const c=V(0,232,20).applyMatrix4(v.wM.value);v.tg.value.set(c.x,c.y,c.z,104)}
 v.fl.value=fight?(1-.85*v.free)*(.75+.25*Math.sin(time*3.1)+1.9*v.hit):0;v.fp.value.copy(v.bite);
 v.jaw.value=ss(K.mouth-1000,K.mouth-480,s);
 // its prey: hangs in front of the mouth and gets away in a cloud of ink. A second cloud when it tears itself loose
 const prey=d>-1100&&d<1500,Q=v.qM.value,m=frame(K.mouth).p,loose=s-(JUMPS[6].a-FIGHT[1]+215);if(prey){const f=.4*ss(-90,170,d)+.6*ss(120,620,d),g=f*f,w=1-f,t=time;v.tuck.value=ss(0,.25,f)*(1-ss(.8,1,f)*.6);Q.makeRotationFromEuler(new THREE.Euler(.10+.35*f+.16*wob(t,1)*w,Math.PI/2+.34*wob(t*.8,2)*w-.7*f,.30*wob(t*.7,3)+1.1*f*Math.sin(f*5)));Q.setPosition(m.x-450-1000*g+16*wob(t,5)*w,m.y+48+14*wob(t*.9,6)+330*g,m.z-20+420*g+18*wob(t*.8,7)*w)}
 const second=loose>0&&loose<1100;v.ink.value=second?loose/560:d<1500?Math.max(0,(d+70)/520):0;if(second){if(loose<60||!v.ip)v.ip=v.bite.clone();v.inkP.value.copy(v.ip)}else v.inkP.value.set(m.x-470,m.y+85,m.z-10);
 if(SQ.g){const f=x=>{let a=0,b=SQ.at.length;while(a<b){const m=a+b>>1;SQ.at[m]<x?a=m+1:b=m}return a},a=f(s<K.arm+350?0:s-330),b=f(s+(s<K.body?2700:2100+900*ss(K.body+300,K.leap-250,s)));SQ.g.setDrawRange(a*3,Math.max(0,b-a)*3)}
 v.sink.value=160*ss(K.leap+140,K.leap+420,s);
 // nothing appears out of nowhere: what comes into range starts as deep in the haze as the water itself and clears up from there (uFar)
 for(const m of WORLDS[MAP]?.made||[]){const u=m.material.uniforms;if(m.whale){m.visible=(before||after||fight)&&!(m.teeth&&out>.02);u.uFar.value=far}else if(m.prey){m.visible=prey;u.uFar.value=5000*ss(1000,1450,d)}else if(m.ink)m.visible=second||d>-70&&d<1100;else if(m.floor)m.visible=!hid;else if(m.zone){const[a,b]=m.zone,x=mod(s-a);m.visible=(x<=mod(b-a)||b-a>=L)&&(m.inside||!hid);u.uFar.value=m.inside||b-a>=L?0:5000*(1-ss(0,450,x))**2}}}
// on top of the moving road the camera feels the animal swim: long strokes in the whale, a lunge when it attacks, and the pull of the squid
function sway(){if(calm)return;const K=VOL,s=mod(S.s),a=ss(K.in-60,K.in+200,s)*(1-ss(K.mouth-60,K.mouth+60,s)),l=ss(K.mouth-620,K.mouth-420,s)*(1-ss(K.mouth-120,K.mouth+30,s)),b=ss(K.body+80,K.body+350,s)*(1-ss(K.leap-300,K.leap-60,s)),w=time*1.9,q=(time*.62)%1,st=Math.exp(-q*3.2)*ss(0,.12,q);
 cam.rotateZ(a*(.12*Math.sin(w*.5)+.03*Math.sin(w*1.3))+b*.085*Math.sin(time*1.25));cam.rotateX(a*(.032*Math.sin(w)-.012)+l*(-.035+.012*Math.sin(time*31))+b*(.050*st-.012));cam.rotateX(.13*ss(K.vent+480,K.vent+800,s)*(1-ss(JUMPS[6].a-260,JUMPS[6].a-40,s)));cam.fov+=l*7+b*st*6}
return{name:'Abyss',text:'Jump into a whale\'s blowhole, dive to the ocean floor and ride a giant squid back up to the reef.',start:[0,400,0],path:intoAbyss,
 corners:[[0,0,400,150,19]],startWide:[[0,22],[60,22],[420,18]],loops:{},loopCorner:{},rolls:[],spins:[],
 jumps:[[null,345,105,45,2.5,4.5,.92],['r2',140,130,50,3,6,1.18],['r3',150,110,45,2.5,4.5,.92],['cliff',-30,'in',110,6,9,4.6,'pull'],['mouth',0,350,90,6,11,2.2],['vent',190,410,80,8,18,2.45],['squid',150,410,90,8,18,2.55],['leap',130,370,80,8,20,2.5]],
 air:[[5,110,6,7.5,150,11,30]],
 look:{sun:[.35,.86,.37],h:[[.03,.3,.4],[.05,.4,.5],[.03,.3,.4],[.05,.4,.5],[.02,.2,.3],[0,0,0]],light:[.55,1.9,4.2],amb:[1.5,1.8,2],rails:[[.08,1.35,1.25],[1.65,.38,.75]],gate:[2,2.8,3],rays:[.4,.9,1],dust:[.7,1.1,1.2]},
 icon:['#19c6b4','<path d="M12 1.500c-3 3-4 6-3.500 10h7c.5-4-.5-7-3.500-10zM9 11.500c-1 4-5 4-5.500 9M11 11.500c0 4-2 5-2 10M13 11.500c0 4 2 5 2 10M15 11.500c1 4 5 4 5.500 9"/>'],
 music:{key:30,keys:3},
 places:({after,marks})=>spots(marks,after),
 place:(s,f)=>RID?ridden(s,f):f,
 blocks:false,
 build:raiseSea,
 ground:()=>({M:260,S:8200,cx:-500,cz:1500,skip:(q,s)=>s>VOL.cliff+60&&s<VOL.mouth+60,floor:seabed}),
 leave(){RID=null;OWN.uRM.value.identity();OWN.uRb.value.set(1e6,1e6+1,1e6+2,1e6+3);OWN.uWv.value.set(0,0,0);OWN.uWp.value.set(0,0,1e6,0);OWN.uWh.value=OWN.uDp.value=OWN.uOut.value=0},
 move:swim,
 // never so close to the surface that the camera can't see it
 eye(cp){if((S.s>VOL.leap||S.s>VOL.cliff-60&&S.s<VOL.hole-120)&&Math.abs(cp.y-SEA)<.5)cp.y=SEA+(cp.y<SEA?-.5:.5)},
 turn:sway,
 light:sea,
 indoors:()=>OWN.uWh.value,
 airName:'Vent boost!',
 flight(c,dt){
  if(c.air.pull){c.u*=Math.exp(-dt*.12); // the whale breathes in, a little
   if(c.s>=VOL.hole&&c.wind!=='hole'){c.wind='hole';if(Math.hypot(c.u,c.h-15)>HOLER){missed(c);if(c===S)S.why='You missed the blowhole. Aim for the middle of it.';return true}}
   if(c.wind==='hole'&&Math.abs(c.u)>14)c.u-=Math.sign(c.u)*(Math.abs(c.u)-14)*Math.min(1,dt*3)} // the throat narrows down to the road
 },
 draw:drawSea,
 wet:()=>!OWN.uOut.value,
 sound:seaSounds,
 sfx:{
 heart:o=>{thud(o,46,.26,1.25,.16);thud(o,56,.19,.95,.52)},
 whale:o=>{voice(o,{f:[58,66,84,60,41],cut:[130,260,430,240,110],dur:3.6,vol:.62,rough:.12,breath:.10})},
 roar:o=>{voice(o,{f:[62,98,88,58,36],cut:[180,620,520,300,120],dur:2.9,vol:.72,rough:.5,breath:.7,rise:.14});tone(o,'sine',58,28,2.2,.25)},
 splash:o=>{burst(o,'bandpass',900,260,.5,.8,1.9);burst(o,'highpass',3500,1200,.5,.6,.55,.05)}},
 calls:{whale:{hush:3.2},roar:{hush:2.6},heart:{hush:1.1,soft:true,to:'chest'},splash:{to:'chest'}},
 glsl:PIECES,uniforms:OWN}
})());
