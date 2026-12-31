MAPS.push((()=>{
// what the materials of this map need to know while you race
const OWN={uWh:{value:0}};
// this map's pieces of the materials, see GLSL in core/light.js
const PIECES={
own:`uniform float uWh;`,
haze:`vec3 haze(vec3 d){return mix(air(d),vec3(.060,.030,.013),uWh);}`,
sky:`vec3 sky(vec3 d){vec3 c=haze(d);float s=dot(d,uSun);
 c+=(vec3(22.,14.,6.)*smoothstep(.9982,.9986,s)+vec3(2.4,1.2,.4)*pow(max(s,0.),300.))*(1.-uWh);if(d.y>.01){vec2 q=d.xz/(d.y+.15);float k=smoothstep(.50,.85,fbm(vec2(q.x*.35+q.y*.2,q.y*1.3)+uTime*.003));c=mix(c,mix(vec3(.55,.36,.32),vec3(2.6,1.35,.55),pow(max(s,0.),3.)),k*.55*smoothstep(.02,.16,d.y)*(1.-smoothstep(.35,.9,d.y))*(1.-uWh));}return ridge(d,c);}`,
lit:`vec3 lit(vec3 al,vec3 n,vec3 P,vec3 v,float t){
 vec3 c=al*(vec3(5.6,2.3,.95)*uLt*max(dot(n,uSun),0.)*.75+vec3(.24,.32,.36)*uAm*(.7+.3*n.y));
 return c+al*mix(vec3(1.5,2.1,2.3),vec3(2.4,1.7,1.4),uWh)*(.25+.75*max(dot(n,-v),0.))*(exp(-t/mix(95.,140.,uWh))*1.4+exp(-t/420.)*mix(.10,.35,uWh))*uWh;}`,
fog:`vec3 fog(vec3 c,vec3 d,float t){return mix(c,haze(vec3(d.x,abs(d.y)*.4,d.z)),1.-exp(-t*mix(.00026,.0014,uWh)));}`};
/* Swarm: out of the oasis, over the dunes, two rounds down into the antlion's pit, a fall into the termite mound, through its chambers, up the shaft and out of the main entrance */
function intoSwarm(){const o=[],m={},Y=60;let x=0,z=0,y=Y,h=0,pt=0;const RAD=Math.PI/180,put=(x,z,y,q)=>o.push([x,z,y-Y,q]),mark=n=>m[n]=o.length-1,side=()=>[-Math.cos(h),Math.sin(h)];
 const go=(l,up=0)=>{const n=Math.max(1,Math.round(l/45)),y0=y;for(let i=1;i<=n;i++)put(x+Math.sin(h)*l*i/n,z+Math.cos(h)*l*i/n,y=y0+up*ss(0,1,i/n));x+=Math.sin(h)*l;z+=Math.cos(h)*l};
 // a bend whose radius may change on the way
 const turn=(deg,R,up=0,R1=R)=>{const a=deg*RAD,g=Math.sign(a),n=Math.ceil(Math.abs(a)*(R+R1)/2/26),y0=y,h0=h;for(let i=1;i<=n;i++){const w=(i-.5)/n,r=mix(R,R1,w),l=Math.abs(a)/n*r,q=h0+a*w;x+=Math.sin(q)*l;z+=Math.cos(q)*l;put(x,z,y=y0+up*(Math.abs(up)>90?even(i/n):ss(0,1,i/n)))}h=h0+a},even=w=>{const e=.1,q=w<e?w*w/2/e:w>1-e?1-e-(1-w)**2/2/e:w-e/2;return q/(1-e)}; // a steady slope with soft ends
 const weave=(a,R,up=0)=>{turn(a,R,up/4);turn(-2*a,R,up/2);turn(a,R,up/4)};
 // a tunnel: four quick corners, left and right in turn. You can hold them at normal speed, but not while boosting
 const snake=(e,up)=>{go(45,up*.1);[72,-58,94,-46].forEach((a,i)=>{turn(a*e,78,up*.15);go(i<3?34:45,up*.075)})};
 const fwd=(l,b)=>{x+=Math.sin(h)*Math.cos(b)*l;z+=Math.cos(h)*Math.cos(b)*l;y+=Math.sin(b)*l},arc=(to,R)=>{const b=to*RAD,n=Math.max(2,Math.ceil(Math.abs(b-pt)*R/24)),d=(b-pt)/n;for(let i=0;i<n;i++){pt+=d;fwd(Math.abs(d)*R,pt-d/2);put(x,z,y,side())}},climb=l=>{const n=Math.ceil(l/40);for(let i=0;i<n;i++){fwd(l/n,pt);put(x,z,y,side())}};
 // round the antlion: a bend to the right around one middle point, that moves outwards on the way
 const ring=(deg,r0,r1,up)=>{const cx=x-Math.cos(h)*r0,cz=z+Math.sin(h)*r0,h0=h,y0=y,n=Math.ceil(deg*RAD*(r0+r1)/2/28);for(let i=1;i<=n;i++){const w=i/n,r=mix(r0,r1,ss(0,1,w));h=h0-deg*RAD*w;x=cx+Math.cos(h)*r;z=cz-Math.sin(h)*r;put(x,z,y=y0+up*even(w))}};
 // a corkscrew along the wall of a tunnel,  starts wide and every roll is shorter and closer to the middle than the last one.
 // m.cork: for every point the middle of the tunnel, how far the road is from it, and how far it has rolled
 const cork=(len,up,rolls)=>{const n=150,y0=y,r0=48,r1=15,rate=w=>ss(0,.20,w)*(1-ss(.84,1,w))*(1+2.2*Math.pow(w,1.4)),A=[0];for(let i=1;i<=4000;i++)A.push(A[i-1]+rate((i-.5)/4000));const i0=o.length,Q=[],S=side();
  for(let i=0;i<=n;i++){const w=i/n,W=w*4000,k=Math.min(3999,Math.floor(W)),f=mix(A[k],A[k+1],W-k)/A[4000]*rolls*2*Math.PI,r=mix(r0,r1,ss(.05,1,w)),X=x+Math.sin(h)*len*w,Z=z+Math.cos(h)*len*w,Y=y0+r0+(up+r1-r0)*ss(0,1,w);Q.push([X,Y,Z,r,f,h,w]);
   if(i){put(X+S[0]*r*Math.sin(f),Z+S[1]*r*Math.sin(f),Y-r*Math.cos(f),S);o[o.length-1].push([-S[0]*Math.sin(f),Math.cos(f),-S[1]*Math.sin(f)])}}x+=Math.sin(h)*len;z+=Math.cos(h)*len;y=y0+up;m.cork=[i0-1,Q]};
 go(420);weave(30,220);mark('water');go(340);turn(55,240,8);go(200,20);turn(-40,240,-12);mark('dune');go(380,14);turn(68,220,6);go(200,8);mark('edge');
 go(240);go(280,-128);turn(67,170,-66);ring(212.3,264.6,600,160);turn(-107.7,140,-112);mark('bottom');go(233,-70);o[o.length-1][3]=side();mark('fall');arc(-80,95);climb(62);arc(-24,170);mark('down');arc(0,170);pt=0;mark('mound');
 go(120);weave(26,200,4);
 // every part of the mound has a turn of its own: wide S-bends, quick corners, one long bend around the babies, a corkscrew that gets tighter and tighter, a horseshoe around the queen, and the climb
 mark('fungus');go(30);weave(32,320,50);go(30);mark('t1');snake(-1,50);mark('nursery');go(50);turn(100,400,70);go(30);mark('t2');cork(880,-150,3);go(30);turn(-124,190);go(230);mark('queen');go(174);turn(-54.2,130,6);turn(232.2,205,10);mark('nest');go(60);turn(-46,200);go(330);mark('shaft');turn(432,132,436);mark('top');go(250,14);mark('gate');
 // home: over the battle, between the towers, and one bend onto the start
 go(560,-12);turn(-40,230,-8);turn(22,230,-10);{const R=240,a=-Math.atan2(Math.sin(h),Math.cos(h));go(-(x+R*(Math.cos(h)-1))/Math.sin(h),60-y);turn(a/RAD,R);h=0}x=0;go(-z-60);
 return{o,y:Y,y1:Y,marks:m}}
// through the mound the road is drawn as one flowing line: no kinks where one bend meets the next, and slopes that begin and end gently
function flow({after,atPoint,marks,from}){const a=after('mound',30),b=after('top',90),d=L/N,i0=Math.floor(a/d),i1=Math.ceil(b/d),cs=after('t2',0),ce=atPoint(from[0]+marks.cork[0]+marks.cork[1].length-1),O=F.map(f=>f.p.clone()),soft=(i,q,k)=>{const n=Math.ceil(q*2.6/d);let v=0,g=0;for(let j=-n;j<=n;j++){const w=Math.exp(-((j*d/q)**2)/2);v+=O[((i+j)%N+N)%N][k]*w;g+=w}return v/g};
  for(let i=i0;i<=i1;i++){const s=i*d,e=ss(a,a+90,s)*(1-ss(b-90,b,s)),h=mix(30,11,ss(cs-40,cs+60,s)*(1-ss(ce-60,ce+40,s))),p=F[i].p;p.x=mix(p.x,soft(i,13,'x'),e);p.z=mix(p.z,soft(i,13,'z'),e);p.y=mix(p.y,soft(i,h,'y'),e)}}
/* The voices of the queen and the antlion never start or stop: they run along with the animal. How loud and how high follows its jaws and body,
   the side and the distance follow its place, and the pitch drops as you fly past.
   seethe: a termite nest that is alarmed, thousands of tiny ticks without any rhythm that together make a crackling hiss (1.4 to 4.5 kHz)
   buzz: a big body that vibrates. hiss: air pressed out of a hard shell, like a cockroach */
const LOOPS={seethe:({x,n,sr,R,ring})=>{for(let i=0;i<n;i++)x[i]=R()*.05;for(let i=0;i<7200;i++){const p=Math.random()*n|0,v=.12+.9*Math.pow(Math.random(),5);for(let j=0;j<14;j++)x[(p+j)%n]+=R()*v}ring(1620,3,1);ring(2200,3,.85);ring(4000,2.6,.75);ring(7200,1.8,.5)},
 buzz:({x,n,sr,R,ring})=>{const N9=186;for(let i=0;i<N9;i++){const p=(i+.035*R())/N9*n|0,v=(.8+.2*R())*(i%2?.72:1);for(let j=0;j<sr*.0035;j++)x[(p+j)%n]+=v*Math.exp(-j/(sr*.0011))*(.55+.45*R())}ring(130,2,.8);ring(410,4,1);ring(930,5,.8);ring(1850,5,.55);ring(3100,4,.35)},
 hiss:({x,n,sr,R,ring})=>{let l=0;for(let i=0;i<n;i++){l+=.5*(R()-l);x[i]=l*(.8+.2*Math.sin(i/n*6.2832*81))}ring(1300,1.6,.7);ring(2700,1.8,1);ring(5200,1.8,.6)}};
function bugVoices(){const v=(kind,to)=>{const o=snd.ac.createBufferSource(),g=snd.gain(0,to);o.buffer=noiseLoop(LOOPS[kind]);o.loop=true;o.connect(g);o.start(0,Math.random()*2);return{g:g.gain,r:o.playbackRate}},body=()=>{const p=snd.ac.createStereoPanner(),f=snd.filt('lowpass',6000,.4,p);p.connect(mapOut('beast'));return{p:p.pan,f:f.frequency,in:f}},q=body(),l=body(),a=body();
 return{q,l,seethe:v('seethe',q.in),buzz:v('buzz',q.in),hiss:v('hiss',l.in),army:v('seethe',a.in),dq:0,dl:0}}
function bugSounds(dt,on){const K=VOL,s=mod(S.s),B=snd.bugs||(snd.bugs=bugVoices()),set=snd.set,now=snd.ac.currentTime,
 // where the animal is as seen from your seat: how near, on which side, and how fast it comes closer
 at=(b,p,near,k)=>{const v=p.clone().applyMatrix4(cam.matrixWorldInverse),d=v.length(),vr=dt>0&&Math.abs(b[k]-d)<40?(b[k]-d)/dt:0;b[k]=d;const e=k+'v';b[e]=(b[e]||0)+(clamp(vr,-400,400)-(b[e]||0))*Math.min(1,dt*7);set(b[k[1]].p,clamp(v.x/Math.max(d,1)*1.1,-.7,.7),.05);set(b[k[1]].f,(v.z>0?3200:7000)*Math.min(1,.35+near/d),.08);return[Math.min(1,Math.pow(near/d,.9)),1+b[e]*.0007]};
 // the queen
 if(s>K.queen-300&&s<K.shaft+120){const W=K.qn,x=W.x??-300,scr=W.u.qnS.value.x,open=W.u.qnS.value.y,[g,p]=at(B,W.jaw(),120,'dq'),kick=ss(40,52,x)*(1-ss(98,112,x)),near=ss(-300,-120,s-K.queen),shiver=1+.10*Math.sin(time*31)*scr;
  set(B.seethe.g,on*g*near*(.30+.36*open+1.02*scr),.05);set(B.seethe.r,p*(.60+.16*scr),.06);
  set(B.buzz.g,on*g*near*(.15+.48*kick*(.6+.4*Math.sin(time*23))+1.15*scr)*shiver,.04);set(B.buzz.r,p*(.78+.10*kick+.42*scr*(1-.35*ss(300,520,x))),.07);
  if(on&&scr>.25){snd.hushK=.6;snd.hush=Math.max(snd.hush,now+.35)}
  // the whole nest answers her, all around you
  set(B.army.g,on*.42*ss(112,190,x)*(1-ss(330,620,s-K.queen)),.12);set(B.army.r,1,.1)}
 else for(const v of[B.seethe,B.buzz,B.army])set(v.g,0,.1);
 // the antlion: only as you dive at it. It hisses as far as its jaws are open, and is silent when they slam shut
 if(s>K.fall-420&&s<K.fall+120){const o=ss(.05,.55,DES.aP.value.x),[g,p]=at(B,V(0,40,120).applyMatrix4(DES.aM.value),150,'dl'),w=ss(K.fall-400,K.fall-250,s)*(1-ss(K.fall-4,K.fall+10,s));
  set(B.hiss.g,on*g*w*o*1.9,.03);set(B.hiss.r,p*(.62+.22*o+.10*w),.05);if(on&&w*o>.3){snd.hushK=.75;snd.hush=Math.max(snd.hush,now+.25)}}
 else set(B.hiss.g,0,.06)}
/* ---------- Everything that lives in Swarm ----------
   DES holds what changes while you race: sk opens the sand under the antlion, aM places it, aP moves its jaws and head. SAND is the height of the desert */
const DES={tA:{value:new THREE.Vector3()},tB:{value:new THREE.Vector3()},tp:{value:-1},wash:{value:0},thr:[],av:{value:Array.from({length:7},()=>new THREE.Vector4())},sl:[],sk:{value:0},aM:{value:new THREE.Matrix4()},aS:{value:28},aP:{value:new THREE.Vector4()},pin:{value:new THREE.Vector3()},pd:{value:new THREE.Vector3()},pout:{value:new THREE.Vector3()},po:{value:new THREE.Vector3()},glue:[]};let SAND=null;
// insects: legs walk in two groups of three, jaws open and close. iA: place and size, iB: the stretch it walks and its speed, iC: which way is up and its own rhythm, iD.x: 0 walks, 1 fights, 2 stands still, 4 lies dead on its back
const BUGV=`attribute vec3 aC;attribute vec2 aX,iD;attribute vec4 iA,iB,iC;varying vec3 P,n,al;varying float gl;uniform float uTime,age;
void main(){float L=length(iB.xyz),ph=iC.w,m=iD.x,t=uTime,own=step(iD.x,-.5),d=own>.5?0.:m<.5?min(1.,age*iB.w/L):0.,sd=iD.y<.5?-1.:1.,fx=fract(t/(1.5+ph*.6)+ph*7.),lk=smoothstep(.27,.33,fx)*(1.-smoothstep(.84,.90,fx)),w=(own>.5?iB.w:m<.5?min(age,L/iB.w)*iB.w*2.1/iA.w:m>3.5?sin(t*1.3+ph*30.)*.25:t*(m<1.5?mix(5.,lk*(sd<0.?24.:9.),step(.27,fx)):7.))+ph*50.;
 vec3 f=iB.xyz/L,u=normalize(iC.xyz-f*dot(iC.xyz,f)),r=cross(u,f),l=position,q=normal;
 if(aX.y>.5){float e=sign(l.x),k=w+aX.y*3.14159,a=.34*sin(k)*e,c=cos(a),z=sin(a),x=l.x-.16*e,y=l.z-aX.x,h=clamp(abs(x)*.9,0.,1.);l.x=.16*e+c*x-z*y;l.z=aX.x+c*y+z*x;q.xz=vec2(c*q.x-z*q.z,z*q.x+c*q.z);l.y+=max(cos(k),0.)*.40*h;l.x-=e*max(cos(k),0.)*.14*h;}else l.y+=.04*sin(w*2.);
 if(aX.y<-.5)l.x*=m>.5&&m<1.5?mix(2.4,.75,lk):1.+(m>1.5&&m<3.5?1.5:.35)*(.5+.5*sin(t*(m>1.5&&m<3.5?13.:m>3.5?.7:4.)+ph*30.));
 if(m>3.5){if(aX.y>.5){float k=clamp(abs(l.x)*.8-.12,0.,1.);l.x*=1.-.52*k;l.y+=k*.55;}}
 else if(m>.5&&m<1.5){float up9=lk*smoothstep(.36,.50,fx)*(1.-smoothstep(.72,.80,fx)),jk=lk*sin(t*17.+ph*9.)*(.5+.5*sin(t*5.));
  // the soldier gets under it and heaves: the ant's front and legs come off the wall
  l.y+=max(l.z+1.2,0.)*(sd<0.?.42:.14)*up9-(1.-lk)*.10*smoothstep(0.,.2,fx);
  // both shake the same way, because they have hold of each other
  l.x+=sd*(l.z-1.7)*.16*jk;
  // back off, jump in, then the soldier drives it backwards
  l.z+=-.80*smoothstep(0.,.18,fx)*(1.-smoothstep(.24,.29,fx))+sd*(.62*smoothstep(.45,.75,fx)*(1.-smoothstep(.88,1.,fx))+.10*lk*sin(t*8.));}
 else l.x+=.07*sin(w+l.z*1.4)*l.z;
 float s=iA.w;P=iA.xyz+iB.xyz*d+(r*l.x+u*l.y+f*l.z)*s;n=r*q.x+u*q.y+f*q.z;al=aC*iD.y;gl=max(own,step(.5,m)*step(50.,iB.w));gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
BUGF=`varying vec3 P,n,al;varying float gl;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float sd=dot(m,uSun);vec3 c=lit(al*(1.+uWh*mix(2.6,.15,smoothstep(.10,.45,al.r))),normalize(m-uSun*max(sd,0.)*.999+vec3(0.,.001,0.)),P,v,t);c+=al*vec3(5.6,2.7,1.35)*uLt*.60*pow(sd*.5+.5,1.7);float fr=pow(1.-max(dot(-v,m),0.),3.);
 c+=vec3(5.,2.8,1.2)*uLt*pow(max(dot(reflect(v,m),uSun),0.),24.)*.35+mix(vec3(.10,.09,.08),vec3(.20,.10,.04),uWh)*fr+vec3(1.,.55,.25)*pow(max(reflect(v,m).y,0.),14.)*.10*uWh+step(.93,al.r)*uWh*vec3(.20,.105,.045)*(.35+1.5*fr);gl_FragColor=vec4(fog(c,v,t),1.-gl);}`,
// the walls inside the mound: pressed earth full of holes, with warm light shining through the thin spots. aT: colour of the light in this chamber
WALLF=`uniform vec3 pin,pd,pout,po,ax;uniform vec4 hc;uniform vec2 he;varying vec3 P,n,T;varying vec2 l;
 #ifdef HOLE
 uniform vec3 mc[2],mt[2],mr[2],mu[2],mw[2];
 #endif
 void main(){
 #ifdef HOLE
 for(int i=0;i<2;i++){vec3 a=P-mc[i];float x=dot(a,mt[i]);vec2 q=vec2(dot(a,mr[i])/mw[i].x,dot(a,mu[i])/mw[i].y);float A=atan(q.y,q.x),s9=mw[i].z+x;if(abs(x)<130.&&length(q)<.985*(1.+.05*sin(A*5.+s9*.021)+.035*sin(A*11.-s9*.047)))discard;}
 #endif
 #ifdef TUN
 {float y=P.y-hc.y;vec2 a=P.xz-hc.xz;float r=length(a);if(y<169.&&r<hc.w*1.05){float th=atan(-dot(a,vec2(he.y,-he.x)),-dot(a,he)),q=asin(clamp((y-40.)/130.,0.,1.)),h=y<40.?.2*clamp((y+10.)/50.,0.,1.):.2+.8*q/1.5708,o=(40.-max(y,-10.))/50.;
  if(r<hc.w*(y<40.?1.-.05*o*o:pow(max(cos(q),0.),.8))*(1.+.018*sin(th*5.)+.009*sin(th*11.+h*7.))-1.5)discard;}}
 if(length(P.xz-ax.xz)<(P.y<0.?184.:150.))discard;
 #endif
 #ifdef CUT
 {vec3 a=P-pin,b=P-pout;float x=dot(a,pd),y=dot(b,po);if(x>-150.&&x<60.&&length((a-pd*x)*vec3(1.,1.3,1.))<38.||y>-30.&&y<190.&&length((b-po*y)*vec3(1.,1.3,1.))<38.)discard;}
 #endif
 vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;vec2 q=l;float g=vn(q*.55),p=vn(q*1.9),b=fbm(q*.05);
 m=normalize(m+vec3(g-.5,p-.5,vn(q*.55+30.)-.5)*.75*exp(-t/260.));
 vec3 al=mix(vec3(.115,.055,.028),vec3(.30,.165,.080),b*.7+g*.3)*(.65+.5*p);
 vec2 c0=q/vec2(17.,14.);c0.x+=.5*mod(floor(c0.y),2.);vec2 id=floor(c0),h=fract(c0)-.5;h+=(vec2(h12(id),h12(id+7.))-.5)*.35;float rr=.16+.14*h12(id+3.),on=step(.52,h12(id+11.)),e=length(h*vec2(1.,.85)),ho=on*smoothstep(rr,rr-.05,e),ri=on*smoothstep(rr+.09,rr,e)*(1.-ho);
 vec3 c=lit(al*(1.+.9*ri),m,P,v,t);float th=smoothstep(.50,.78,fbm(q*.021+4.));c=c*.62+al*T*(.55+.55*g)+vec3(1.5,.52,.11)*th*(.10+.22*b)*(.8+.2*sin(uTime*.7+q.x*.02));
 c=mix(c,vec3(.012,.006,.003)+vec3(2.2,.85,.18)*step(.80,h12(id+19.))*smoothstep(rr,0.,e)*.55,ho);gl_FragColor=vec4(fog(c,v,t),1.);}`,
// sand that flows: q runs along the slope, k how fast
SANDG=`vec3 dune(vec3 al,vec3 n,vec3 P,vec3 v,float t,vec2 q,float k){float a=vn(vec2(q.x*.33,q.y*.045+uTime*k)),b=vn(vec2(q.x*.11+9.,q.y*.022+uTime*k*.7)),r=sin(q.y*.9+vn(q*.13)*7.);vec3 m=normalize(n+vec3(r*.10,0.,r*.06)*exp(-t/140.)+vec3(a-.5,0.,b-.5)*.55*min(k,1.));
 vec3 c=lit(al*(.80+.42*a*min(k*2.,1.)+.16*b),m,P,v,t);c+=vec3(3.,1.9,.9)*uLt*pow(max(dot(reflect(v,m),uSun),0.),9.)*.05;c+=al*vec3(1.6,.75,.30)*uLt*.35*pow(1.-max(dot(-v,m),0.),3.);return c;}
`;
// close the seam along each part, so the light runs smoothly around it
function weld(g){const q=g.attributes.position,m=g.attributes.normal,at={};for(let i=0;i<q.count;i++)(at[[q.getX(i),q.getY(i),q.getZ(i)].map(v=>Math.round(v*2000))]??=[]).push(i);for(const k in at)if(at[k].length>1){const v=V();for(const i of at[k])v.add(V(m.getX(i),m.getY(i),m.getZ(i)));v.normalize();for(const i of at[k])m.setXYZ(i,v.x,v.y,v.z)}return g}
const insect=kind=>{const b=shape(),baby=kind=='baby',qu=kind=='queen',tube=b.tube,ant=kind=='ant',sol=kind=='soldier',body=ant?[.085,.024,.016]:sol?[.66,.36,.13]:qu?[.40,.165,.050]:baby?[.98,.74,.50]:[.80,.60,.36],head=ant?[.12,.030,.018]:sol?[.42,.115,.024]:qu?[.34,.120,.032]:baby?[.97,.62,.36]:[.60,.30,.10],leg=ant?[.10,.030,.018]:baby?[.95,.66,.42]:[.34,.150,.050],c=(k,m=1)=>[k[0]*m,k[1]*m,k[2]*m,0,0];
 // the queen is seen up close: the same shape with four times as many rings
 if(qu)b.tube=(P,Q,seg,col,sq)=>{const c=new THREE.CatmullRomCurve3(P.map(v=>V(...v))),m=(P.length-1)*4,A=[],B=[];for(let i=0;i<=m;i++){const x=i/m*(P.length-1),k=Math.min(P.length-2,Math.floor(x));A.push(c.getPoint(i/m).toArray());B.push(mix(Q[k],Q[k+1],ss(0,1,x-k)))}tube(A,B,seg*2,col,sq)};
 // the abdomen in rings, a waist, and a chest where the legs are attached
 const n=15,z0=ant?-.56:-.22,ln=ant?1.35:1.42,rr=ant?.50:.54;if(!qu){const P=[],Q=[];for(let i=0;i<=n;i++){const w=i/n;P.push([0,.62+.10*Math.sin(w*3.1)-.16*w*w,z0-ln*w]);Q.push(rr*Math.pow(Math.sin(Math.PI*clamp(ant?.04+.95*Math.pow(w,.8):.10+.885*Math.pow(w,1.15),0,1)),ant?.72:.58)*(1-(i%3==0?.035:0)))}b.tube(P,Q,10,(w,a)=>{const d=Math.round(w*n)%3==0;return c(d?(ant?[.17,.055,.03]:[.36,.150,.050]):body,.80+.25*Math.sin(a))},.88)}
 if(ant){b.tube([[0,.60,-.60],[0,.60,-.50],[0,.70,-.42],[0,.60,-.34],[0,.60,-.26]],[.06,.08,.13,.08,.10],6,()=>c(body));b.tube([[0,.60,-.34],[0,.66,-.22],[0,.64,-.04],[0,.62,.08],[0,.70,.26],[0,.70,.42],[0,.66,.56]],[.08,.19,.20,.15,.23,.21,.08],8,()=>c(head,.9))}
 else b.tube([[0,.60,-.34],[0,.62,-.22],[0,.62,-.08],[0,.63,.04],[0,.63,.18],[0,.64,.30],[0,.66,.44],[0,.66,.58]],[.28,.33,.27,.33,.27,.31,.24,.10],8,(w,a)=>c(body,.72+.2*Math.sin(a)),.8);
 // head: the ant's is broad at the back with black eyes, the soldier termite's long and amber
 if(ant){b.tube([[0,.68,.50],[0,.70,.58],[0,.70,.76],[0,.68,.98],[0,.64,1.16],[0,.62,1.24]],[.10,.30,.37,.32,.20,.05],10,()=>c(head,1.1),.72);for(const e of[-1,1])b.ball(e*.31,.76,.90,.055,.08,.10,4,()=>[.004,.003,.003,0,0])}
 else{const l=sol?1:.62;b.tube([[0,.66,.46],[0,.68,.54],[0,.70,.54+.28*l],[0,.69,.54+.62*l],[0,.66,.54+.86*l],[0,.63,.54+.98*l]],sol?[.12,.31,.37,.34,.25,.06]:[.12,.28,.34,.32,.20,.06],10,w=>c(head,1.05-.25*w),.80)}
 if(qu)for(const e of[-1,1])b.ball(e*.275,.76,.84,.050,.065,.075,8,()=>[.010,.006,.004,0,0]);
 const hz=ant?1.16:sol?1.40:1.04,ml=sol?.95:ant?.50:qu?.40:.22;
 for(const e of[-1,1]){// jaws, then feelers: bent like an elbow on the ant, like a string of beads on the termite
  b.tube([[e*.17,.62,hz-.06],[e*(.25+.10*ml),.61,hz+.30*ml],[e*(.24+.04*ml),.60,hz+.66*ml],[e*.05,.60,hz+ml]],[.075,.075,.050,.010],5,w=>[...(ant?head:[.16,.045,.018]).map(v=>v*(1-.4*w)),0,-1]);
  if(ant)b.tube([[e*.13,.80,1.04],[e*.34,1.06,1.14],[e*.52,1.22,1.22],[e*.60,1.12,1.44],[e*.60,.92,1.78]],[.028,.030,.034,.030,.036],4,()=>c(head,1.3));else b.tube([[e*.2,.78,hz-.22],[e*.34,.96,hz-.02],[e*.50,1.02,hz+.24],[e*.62,.98,hz+.52]],[.040,.030,.034,.014],4,()=>[...leg.map(v=>v*1.3),0,qu?-2:0]);
  // legs: hip, thick thigh up to the knee, thin shin down, and a foot flat on the ground. The first pair reaches forward, the last two back
  [[.42,.30,.86],[.12,-.02,-.10],[-.16,-.42,-1.12]].forEach(([z0,zk,zf],i)=>{const k=i==2?1.12:i==1?.96:.92,H=[e*.16,.52,z0],K=[e*.86*k,1.16*k,z0+zk*.75],A=[e*1.34*k,.17,z0*.4+zf*.88],T=[e*1.58*k,.025,z0*.3+zf*1.10],m=(p,q,w,y=0)=>[mix(p[0],q[0],w),mix(p[1],q[1],w)+y,mix(p[2],q[2],w)],id=(i+(e>0?1:0))%2?1:2;
   b.tube([H,m(H,K,.14,-.05),m(H,K,.26),m(H,K,.55,.05),m(H,K,.90,.02),K,m(K,A,.10,-.01),m(K,A,.45,.02),m(K,A,.96),A,m(A,T,.55,-.02),T],[.085,.105,.070,.092,.062,.070,.058,.050,.034,.040,.026,.012],6,w=>[...leg.map(v=>v*(w>.44&&w<.52?.55:1.12-.45*w)),z0,id]);
   for(const g of[-1,1])b.tube([T,[T[0]+e*.09,.015,T[2]+g*.07]],[.014,.004],3,()=>[...leg.map(v=>v*.5),z0,id])})}
 const g=weld(b.geo());b.geo=()=>g;
 return b};
function raiseDesert(){const K=VOL,TAU=6.28318,Y9=V(0,1,0),any=a=>a[Math.floor(rnd()*a.length)];seed=23;DES.glue=[];
 // m.out: only while you are outside. m.zone: the part of the lap where you can see it
 const Z=(m,a,b,out)=>{m.zone=[a,b];m.out=!!out;return m},ff=still(K.fall),yb=ff.p.y-8,H=ff.p.clone().addScaledVector(ff.t,68),ed=still(K.edge),lft=f=>V().crossVectors(Y9,f.t).normalize();
 const C=ed.p.clone().addScaledVector(ed.t.clone().setY(0).normalize(),920),RP=700,yr=ed.p.y+2,hx=still(K.shaft+60),AX=hx.p.clone().addScaledVector(lft(hx),132);AX.y=0;K.ax=AX;
 {const a=still(K.shaft-60),b=still(K.top+60);DES.pin.value.copy(a.p).y+=8;DES.pd.value.copy(a.t);DES.pout.value.copy(b.p).y+=8;DES.po.value.copy(b.t)}
 // ---- the shape of the land
 const T=[];for(let i=0;i<N;i+=5){const s=i/N*L;if(s>K.fall-4&&s<K.top+70)continue;const f=F[i];T.push([f.p.x,f.p.z,f.p.y-(inGap(s)?34:7+Math.abs(f.r.y)*f.w),f.w+12])}
 const lakes=[[0,1035,300,95],[262,330,205,390],[-268,390,215,430],[255,-20,195,330],[-262,-60,190,290]],isles=[[165,470,34],[-150,250,30],[-215,560,38],[215,170,26],[205,-150,30]],lake=(x,z)=>{let k=9;for(const[a,b,p,q]of lakes)k=Math.min(k,Math.hypot((x-a)/p,(z-b)/q)*(1+.10*Math.sin(Math.atan2(z-b,x-a)*5+a)+.05*Math.sin(Math.atan2(z-b,x-a)*11+b)));for(const[a,b,r]of isles)k=Math.max(k,1.8-.8*Math.hypot(x-a,z-b)/r);return k};
 const cap=(x,z,h)=>{for(const[a,b,y,w]of T){const dx=a-x,dz=b-z;if(dx*dx+dz*dz<70000){const e=Math.max(0,Math.hypot(dx,dz)-w),l=y+.66*e*e/(e+62);if(l<h)h=l}}return h};
 const GM=still(K.gate).p.clone().addScaledVector(still(K.gate).t,230);
 const wild=(x,z)=>{const oa=ss(1080,700,Math.hypot(x-30,(z-380)*.86)),q=(x*.55+z*.83)*.0042+vnoise(x*.0021+5,z*.0021)*2.4,f=q-Math.floor(q),r=f<.7?ss(0,.7,f):1-ss(.7,1,f)**.8,d=56+r*(34+95*vnoise(x*.0011+40,z*.0011+8))+vnoise(x*.004,z*.004+70)*26;
  let h=mix(d,55+5*vnoise(x*.02,z*.02),oa);const lk=lake(x,z);h=Math.min(h,mix(22,Math.max(h,52),ss(.80,1.12,lk)));h=mix(h,50+4*vnoise(x*.03,z*.03),ss(560,300,Math.hypot(x-GM.x,z-GM.z)));return mix(h,50,ss(390,250,Math.hypot(x-AX.x,z-AX.z)))};
 const land=(x,z)=>cap(x,z,wild(x,z));
 // the pit is one bowl around the antlion. Close to the road the sand lies exactly under it, also where it tilts, and further out it runs over into the dunes
 const PR=[];for(let i=0;i<N;i+=3){const x=i/N*L;if(x<K.dune+500||x>K.fall)continue;const f=F[i],k=Math.hypot(f.r.x,f.r.z)||1;PR.push([f.p.x,f.p.z,f.p.y-6.5,f.r.x/k,f.r.z/k,f.r.y/k])}
 const bowl=(x,z)=>{const r=Math.hypot(x-C.x,z-C.z);let a=1e-9,b=0,d0=1e9;for(const[u,v,y,rx,rz,sl]of PR){const dx=x-u,dz=z-v,d=dx*dx+dz*dz;if(d>40000)continue;d0=Math.min(d0,d);const w=Math.exp(-d/500);a+=w;b+=w*(y+sl*clamp(dx*rx+dz*rz,-34,34))}
  const cone=yb+(yr-yb)*Math.max(0,r-215)/445;let h=r<660?cone:mix(yr+3,wild(x,z),ss(660,960,r));if(a>1e-6)h=mix(h,b/a,1-ss(26,82,Math.sqrt(d0)));return r>1000?mix(h,land(x,z),ss(1000,1090,r)):h};
 K.C=C;K.bowl=bowl;SAND=land;
 {const M=312,S=4700,p=[],nn=[],ix=[],ax=u=>S*(.36*u+.64*u*u*u),X=[],Zs=[];for(let i=0;i<=M;i++){X.push(500+ax(i/M*2-1));Zs.push(750+ax(i/M*2-1))}
  const gone=(i,j)=>[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].every(([a,b])=>Math.hypot(X[a]-C.x,Zs[b]-C.z)<1020)||[[i,j],[i+1,j+1]].every(([a,b])=>Math.hypot(X[a]-AX.x,Zs[b]-AX.z)<226);
  const h=new Float32Array((M+1)**2);for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){const x=X[i],z=Zs[j];const r=Math.hypot(x-C.x,z-C.z),y=r<1090?bowl(x,z)-7:land(x,z);h[j*(M+1)+i]=y}
  for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){const a=j*(M+1),g=(i0,i1,j0,j1)=>h[j1*(M+1)+i1]-h[j0*(M+1)+i0],i0=Math.max(0,i-1),i1=Math.min(M,i+1),j0=Math.max(0,j-1),j1=Math.min(M,j+1),q=V(-g(i0,i1,j,j)/(X[i1]-X[i0]),1,-g(i,i,j0,j1)/(Zs[j1]-Zs[j0])).normalize();p.push(X[i],h[a+i],Zs[j]);nn.push(q.x,q.y,q.z);if(i<M&&j<M&&!gone(i,j))ix.push(a+i,a+M+1+i,a+i+1,a+i+1,a+M+1+i,a+M+2+i)}
  Z(add(geo({position:[p,3],aN:[nn,3]},ix),mat(`attribute vec3 aN;varying vec3 P,n;void main(){P=position;n=aN;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`uniform vec3 gm;`+SANDG+`varying vec3 P,n;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);vec2 d=normalize(m.xz+vec2(.001));
   float oa=smoothstep(1000.,640.,length((P.xz-vec2(30.,380.))*vec2(1.,.86))+(fbm(P.xz*.012)-.5)*420.),st=smoothstep(.93,.80,m.y),g=vn(P.xz*.8)*.5+vn(P.xz*.23)*.5;
   vec3 al=mix(vec3(.50,.27,.12),vec3(.66,.39,.19),fbm(P.xz*.006));vec3 c=dune(al,m,P,v,t,vec2(dot(P.xz,vec2(-d.y,d.x)),-dot(P.xz,d)),st*1.5);
   c*=mix(vec3(1.),vec3(.40,.30,.27),smoothstep(470.,300.,length((P.xz-gm.xz)*vec2(1.25,1.))+(fbm(P.xz*.02)-.5)*160.));vec3 gr=mix(vec3(.075,.125,.022),vec3(.20,.25,.055),g);gr=mix(gr,al*.55,smoothstep(51.,47.,P.y));c=mix(c,lit(gr,normalize(m+vec3(g-.5,0.,vn(P.xz*.8+9.)-.5)*.6),P,v,t),oa*smoothstep(.75,.9,m.y));gl_FragColor=vec4(fog(c,v,t),1.);}`,{uniforms:{gm:{value:GM}}})),0,L,1)}
 {const A=240,Rn=122,p=[],nn=[],k=[],ix=[],at=j=>j/Rn*1125,W=A+1,P=(j,i)=>{const a=(j*W+i)*3;return[p[a],p[a+1],p[a+2]]};
  for(let j=0;j<=Rn;j++)for(let i=0;i<=A;i++){const a=i%A/A*TAU,r=at(j),x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r;p.push(x,bowl(x,z)-26*ss(1092,1125,r),z);k.push(i/A,r);if(j&&i<A){const b=j*W+i,d=b-W;ix.push(d,b,d+1,d+1,b,b+1)}}
  for(let j=0;j<=Rn;j++)for(let i=0;i<=A;i++){const e=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],u=e(P(Math.min(Rn,j+1),i),P(Math.max(1,j)-1,i)),jj=Math.max(1,j),v=e(P(jj,(i+1)%A),P(jj,(i+A-1)%A)),q=V(...v).cross(V(...u)).normalize();if(q.y<0)q.negate();nn.push(q.x,q.y,q.z)}
  Z(add(geo({position:[p,3],aN:[nn,3],aK:[k,2]},ix),mat(`attribute vec3 aN;attribute vec2 aK;varying vec3 P,n;varying vec2 k;uniform vec4 av[7];
   // av: where around the pit, how wide, how far down the front has come, how strong. x: how much of a sheet lies here, y: how close to its front, z and w: a place in the sheet, that moves along with it
   vec4 slip(vec2 k){vec4 o=vec4(0.);for(int i=0;i<7;i++){vec4 a=av[i];if(a.w<.01)continue;float d=(fract(k.x-a.x+.5)-.5)*6.28318*k.y,u=d/a.y;if(abs(u)>1.3)continue;float w=sin(d*.09+a.x*40.)*.09+sin(d*.21+k.y*.03)*.05,b=k.y-a.z-u*u*80.-w*70.,m=smoothstep(1.02,.80,abs(u)+w)*smoothstep(-4.,7.,b)*smoothstep(330.,120.,b)*a.w;if(m>o.x)o=vec4(m,exp(-max(b,0.)/16.),d,b);}return o;}
   void main(){P=position;n=aN;k=aK;vec4 q=slip(k);P.y+=q.x*(1.+3.6*q.y);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`uniform float sk;uniform vec3 hole;varying vec3 P,n;varying vec2 k;
   uniform vec4 av[7];
   // av: where around the pit, how wide, how far down the front has come, how strong. x: how much of a sheet lies here, y: how close to its front, z and w: a place in the sheet, that moves along with it
   vec4 slip(vec2 k){vec4 o=vec4(0.);for(int i=0;i<7;i++){vec4 a=av[i];if(a.w<.01)continue;float d=(fract(k.x-a.x+.5)-.5)*6.28318*k.y,u=d/a.y;if(abs(u)>1.3)continue;float w=sin(d*.09+a.x*40.)*.09+sin(d*.21+k.y*.03)*.05,b=k.y-a.z-u*u*80.-w*70.,m=smoothstep(1.02,.80,abs(u)+w)*smoothstep(-4.,7.,b)*smoothstep(330.,120.,b)*a.w;if(m>o.x)o=vec4(m,exp(-max(b,0.)/16.),d,b);}return o;}
      float ring(float f,float y,float o){float x=k.x*f;return mix(vn(vec2(x+o,y)),vn(vec2(x-f+o,y)),smoothstep(.85*f,f,x));}
   void main(){if(length(P.xz-hole.xz)<50.*sk)discard;vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);float sl=smoothstep(.997,.95,m.y),T=uTime;
   // the sand runs down to the middle: fine streams, and now and then a broad layer that slips
   float a=ring(230.,k.y*.030+T*1.3,0.),b=ring(70.,k.y*.013+T*.62,40.),w=ring(17.,k.y*.0052+T*.30,90.),e=smoothstep(.52,.70,w);vec2 d=normalize(m.xz+vec2(1e-4));
   vec3 q=normalize(m+vec3(-d.y,0.,d.x)*(a-.5)*.20*sl*exp(-t/500.)+vec3(d.x,0.,d.y)*((b-.5)*.16+(e-.5)*.10)*sl),al=vec3(.60,.35,.165)*(.90+.12*a*sl+.12*e*sl+.06*vn(P.xz*1.3));
   vec4 S=slip(k);if(S.x>.01){float A=vn(S.zw*vec2(.10,.060))*.55+vn(S.zw*vec2(.9,.55))*.45,B=vn(S.zw*vec2(.34,.20)+7.)*.6+vn(S.zw*vec2(2.1,1.3))*.4,g=vn(vec2(S.z*.22,k.y*.02+T*2.2));vec3 u=vec3(d.x,0.,d.y);q=normalize(mix(q,normalize(m+u*(S.y*1.1+(A-.5)*1.1+(B-.5)*.6)+vec3(-d.y,0.,d.x)*((B-.5)*.9+(g-.5)*.7)),S.x));
    al=mix(al,mix(vec3(.27,.125,.045),vec3(.86,.54,.27),clamp((A*.6+B*.4-.5)*1.5+.36+S.y*.55,0.,1.)),S.x);}
   vec3 c=lit(al,q,P,v,t)+al*vec3(1.5,.75,.32)*uLt*.22*pow(1.-max(dot(-v,q),0.),3.);gl_FragColor=vec4(fog(c,v,t),1.);}`,{uniforms:{sk:DES.sk,av:DES.av,hole:{value:H}}})),K.dune+300,K.fall+260,1);
  K.sand=(a,r)=>{const j=clamp(r/1125*Rn,1,Rn-1.01),J=Math.floor(j),i=((a/TAU%1)+1)%1*A,I=Math.floor(i),y=(q,w)=>p[(q*W+w)*3+1];return mix(mix(y(J,I),y(J,I+1),i-I),mix(y(J+1,I),y(J+1,I+1),i-I),j-J)};
  // the edge of the hole that opens at the end
  const q=[],h=[],x2=[];for(let j=0;j<=6;j++)for(let i=0;i<=48;i++){const a=i%48/48*TAU;q.push(Math.cos(a),-j*26,Math.sin(a));h.push(i/48,j);if(j&&i<48){const b=j*49+i,d=b-49;x2.push(d,b,d+1,d+1,b,b+1)}}
  const top=bowl(H.x,H.z)+1;Z(add(geo({position:[q,3],aK:[h,2]},x2),mat(`attribute vec2 aK;varying vec3 P,n;varying vec2 k;uniform float sk;uniform vec3 hole,hd;void main(){k=aK;n=-vec3(position.x,0.,position.z);float dp=-position.y;P=vec3(hole.x,hole.y-dp*min(sk*2.,1.),hole.z)+vec3(position.x,0.,position.z)*(50.+dp*.12)*sk+hd*dp*.28;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`uniform float sk;varying vec3 P,n;varying vec2 k;void main(){if(sk<.02)discard;vec3 v=P-uCam;float t=length(v);v/=t;float f=k.x*40.,a=mix(vn(vec2(f,k.y*.8-uTime*4.)),vn(vec2(f-40.,k.y*.8-uTime*4.)),smoothstep(34.,40.,f));vec3 al=mix(vec3(.22,.11,.05),vec3(.62,.36,.17),a)*mix(1.,.45,k.y/6.);gl_FragColor=vec4(fog(lit(al,normalize(n),P,v,t)+al*vec3(1.6,.9,.45)*.6,v,t),1.);}`,{uniforms:{sk:DES.sk,hole:{value:V(H.x,top,H.z)},hd:{value:ff.t.clone().setY(0).normalize()}}})),K.bottom-400,K.fall+400,1)}
 // ---- the oasis
 const prop=(b,list,a,e,out=1)=>list.length&&Z(add(b.geo(list),mat(PROPV,PROPF)),a,e,out),free=(x,z,r)=>{for(const q of T)if(Math.hypot(q[0]-x,q[1]-z)<q[3]+r)return false;return true},oas=[K.gate-120,K.edge-250];
 {const p=[],q=[-530,-430,520,-430,-530,1165,520,1165];for(let i=0;i<4;i++)p.push(q[i*2],46,q[i*2+1]);Z(add(geo({position:[p,3]},[0,2,1,1,2,3]),mat(`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P;void main(){vec3 v=P-uCam;float t=length(v);v/=t;float f=exp(-t/420.);vec2 q=P.xz*.09,e=vec2(.4,0.);
   #define WV(p) (vn((p)+uTime*vec2(.5,.3))+.5*vn((p)*2.3-uTime*vec2(.6,-.4)))
   float h=WV(q);vec3 n=normalize(vec3((h-WV(q+e))*.34*f,1.,(h-WV(q+e.yx))*.34*f));vec3 r=reflect(v,n);r.y=abs(r.y);float fr=.04+.96*pow(1.-max(dot(-v,n),0.),5.);vec3 c=mix(vec3(.018,.20,.19)+vec3(.02,.10,.07)*h,min(sky(r),vec3(1.5)),fr*.8)+vec3(9.,6.,3.)*pow(max(dot(r,uSun),0.),260.);gl_FragColor=vec4(fog(c,v,t),1.);}`)),...oas,1)}
 {const palm=(b,H,B,nf,LF,tx=0,tz=0,a0=0)=>{const ca=Math.cos(a0),sa=Math.sin(a0),X=w=>tx+B*w*w*ca,Zt=w=>tz+B*w*w*sa,P5=[0,.2,.4,.6,.8,1].map(w=>[X(w),H*w,Zt(w)]);b.tube(P5,[2.7,1.9,1.6,1.45,1.35,1.6].map(r=>r*(.6+H/155)),8,(w,a)=>{const k=.72+.28*Math.sin(w*H*1.5);return[.27*k,.175*k,.095*k,0,.012*w*w]});
   for(let i=0;i<nf;i++){const a=a0+i*2.4,k=i/nf,up=.75-1.05*k,dx=Math.cos(a),dz=Math.sin(a),l=LF*(.82+.3*((i*.618)%1)),pt=w=>[X(1)+dx*l*w*(1-.12*w),H+l*(up*w-.95*w*w),Zt(1)+dz*l*w*(1-.12*w)];
    // a frond: a stem with leaves that hang down on both sides
    for(let j=0;j<11;j++){const w=.06+j/11*.94,A=pt(w),D=pt(Math.min(1,w+.085)),W=l*.30*Math.pow(Math.sin(Math.PI*Math.min(1,w*.80+.17)),.8),c=[.10+.13*w,.19+.10*w,.035,0,.02+.05*w];for(const e of[-1,1]){const i0=b.v(...A,c),i1=b.v(...D,c),i2=b.v(A[0]-dz*W*e+dx*W*.55,A[1]-W*(.42+.3*w),A[2]+dx*W*e+dz*W*.55,[.24,.27,.06,0,.07+.05*w]);b.ix.push(i0,i1,i2)}}}};
  const kinds=[b=>palm(b,72,16,17,27),b=>{palm(b,58,-19,15,25,3,0,.4);palm(b,41,21,14,22,-2,2,.4)},b=>palm(b,15,3,15,23),b=>palm(b,50,30,16,26)].map(f=>{const b=shape();f(b);return[b,[]]}),mid9=[];
  for(let i=0;i<1500&&mid9.length<21;i++){const u=isles[i],x=u?u[0]:-640+rnd()*1240,z=u?u[1]:-330+rnd()*1560,k=lake(x,z);if(!u&&(k<1.08||k>1.9||!free(x,z,30)||mid9.some(q=>Math.hypot(q[0]-x,q[1]-z)<135)))continue;mid9.push([x,z]);const n=2+Math.floor(rnd()*4);for(let j=0;j<n;j++){const a=rnd()*TAU,d=j?13+rnd()*20:0,X=x+Math.cos(a)*d,Y=z+Math.sin(a)*d;if(lake(X,Y)<1.04||!free(X,Y,16))continue;kinds[j==0?Math.floor(rnd()*2):Math.floor(rnd()*4)][1].push([X,land(X,Y)-1.5,Y,.8+rnd()*.5,rnd()*TAU,0,rnd(),0,.85+rnd()*.3,.85+rnd()*.3,.9])}}
  for(const[b,l]of kinds)prop(b,l,...oas)}
 {const b=shape();for(let i=0;i<13;i++){const a=i*2.4,d=.2+i*.13,x=Math.cos(a)*d,z=Math.sin(a)*d,h=5+rnd()*5,w=.32,o=1+h*.10,c=k=>[.12+.16*k,.20+.16*k,.03+.03*k,0,.09*k],i0=b.v(x-Math.sin(a)*w,0,z+Math.cos(a)*w,c(0)),i1=b.v(x+Math.sin(a)*w,0,z-Math.cos(a)*w,c(0)),i2=b.v(x*o+Math.cos(a)*h*.28,h,z*o+Math.sin(a)*h*.28,c(1));b.ix.push(i0,i1,i2)}
  const l=[];for(let i=0;i<5200&&l.length<900;i++){const x=-530+rnd()*1050,z=-420+rnd()*1580,k=lake(x,z);if(k<.95||k>1.16||vnoise(x*.018,z*.018)<.5||!free(x,z,3))continue;l.push([x,land(x,z)-.4,z,.7+rnd()*1.1,rnd()*TAU,0,rnd(),0,.8+rnd()*.5,.85+rnd()*.3,.7+rnd()*.6])}for(const[a,b1]of[[-700,350],[350,1400]])prop(b,l.filter(q=>q[2]>=a&&q[2]<b1),...oas)}
 // rocks, and arches of sandstone over the road in the desert
 {const b=shape();b.ball(0,1.4,0,5,4.4,4,6,(x,y,z)=>{const k=.72+.28*Math.sin(y*13+x*3);return[.46*k,.24*k,.125*k,0,0]});for(let i=0;i<b.p.length;i+=3){const k=1+.22*Math.sin(b.p[i]*1.7+b.p[i+2]*.9)+.12*Math.sin(b.p[i+1]*3+b.p[i]);b.p[i]*=k;b.p[i+2]*=k}
  const l=[];for(let i=0;i<900&&l.length<70;i++){const x=-900+rnd()*3000,z=-900+rnd()*3700,g=1+rnd()*rnd()*7;if(lake(x,z)<1.2||Math.hypot(x-GM.x,z-GM.z)<330||!free(x,z,6*g)||Math.hypot(x-C.x,z-C.z)<1130||Math.hypot(x-AX.x,z-AX.z)<290)continue;l.push([x,land(x,z)-g,z,g,rnd()*TAU,0,0,0,1,1,1])}prop(b,l,0,L);
  const A=shape();for(const s of[K.dune+620]){const f=still(s),l0=lft(f),R0=f.w+40+rnd()*12;A.tube(Array.from({length:40},(_,i)=>{const a=-.2+i/39*(Math.PI+.4),w=1+.05*Math.sin(i*.31+s);return[f.p.x+l0.x*Math.cos(a)*R0*w,f.p.y-10+Math.sin(a)*R0*.95*w,f.p.z+l0.z*Math.cos(a)*R0*w+Math.sin(i*.4)*5]}),Array.from({length:40},(_,i)=>19-9*Math.sin(i/39*Math.PI)+Math.sin(i*.52+s)*2),16,(w,a)=>{const k=.80+.2*Math.sin(w*34+Math.sin(a*2)*1.2);return[.56*k,.30*k,.145*k,0,0]})}prop(A,[[0,0,0,1,0,0,0,0,1,1,1]],K.water-300,K.edge+500)}
 // dragonflies over the water
{const l=[],near=(x,z)=>T.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[3]+260);for(let i=0;i<9000&&l.length<13;i++){const[a,c,p,q]=any(lakes),x=a+(rnd()-.5)*p*1.7,z=c+(rnd()-.5)*q*1.7;if(lake(x,z)>1.1||!free(x,z,122)||!near(x,z)||l.some(e=>Math.hypot(e[0]-x,e[2]-z)<80))continue;l.push([x,66+rnd()*18,z,3.6+rnd()*1.5,rnd(),55,rnd()*9,0,...any([[.03,.30,.78],[.03,.30,.78],[.78,.07,.025],[.10,.48,.10]])])}
  // they hang still in the air, turn, and dart to another spot
  const FLY=`attribute vec3 aC,iC;attribute vec2 aX;attribute vec4 iA,iB;varying vec3 P,n,al;varying vec2 w;uniform float uTime;
vec3 spot(float k){vec3 q=fract(sin(vec3(k*12.989,k*78.23+1.,k*37.71+2.)+iB.x*91.7)*43758.547)*2.-1.;return q*vec3(iB.y,13.,iB.y);}
vec3 body(vec3 l,inout vec3 m){if(iB.w>.5){float a=iB.w-1.,c=cos(a),s=sin(a);l.xy=vec2(c*l.x-s*l.y,s*l.x+c*l.y);m.xy=vec2(c*m.x-s*m.y,s*m.x+c*m.y);c=cos(iB.y);s=sin(iB.y);l.yz=vec2(c*l.y-s*l.z,s*l.y+c*l.z);m.yz=vec2(c*m.y-s*m.z,s*m.y+c*m.z);c=cos(iB.x);s=sin(iB.x);l.xz=vec2(c*l.x+s*l.z,-s*l.x+c*l.z);m.xz=vec2(c*m.x+s*m.z,-s*m.x+c*m.z);return iA.xyz+l*iA.w;}float t=uTime/(1.15+iB.x*.9)+iB.z,k=floor(t),f=t-k,e=1.-pow(1.-clamp((f-.14)/.34,0.,1.),3.),y=e*(1.-e)*4.;vec3 A=spot(k-1.),B=spot(k),C=spot(k+1.),a=B-A,b=C-B;
 float r=atan(a.x,a.z),d=atan(b.x,b.z)-r;d=atan(sin(d),cos(d));r+=d*smoothstep(0.,.13,f);float p=.42*y*(1.-1.6*smoothstep(.55,.95,e)),c=cos(p),s=sin(p);l.yz=vec2(c*l.y-s*l.z,s*l.y+c*l.z);m.yz=vec2(c*m.y-s*m.z,s*m.y+c*m.z);c=cos(r);s=sin(r);l.xz=vec2(c*l.x+s*l.z,-s*l.x+c*l.z);m.xz=vec2(c*m.x+s*m.z,-s*m.x+c*m.z);
 return iA.xyz+mix(B,C,e)+vec3(sin(uTime*1.9+iB.z*7.),sin(uTime*2.7+iB.z*5.),cos(uTime*1.6+iB.z*3.))*.5+l*iA.w;}`,b=shape(),bk=[.018,.016,.016];
  // two huge eyes that touch on top, a heavy striped chest, and a long thin tail in segments
  for(const e of[-1,1]){b.ball(e*.27,.10,1.42,.34,.36,.33,9,(x,y)=>[.030+.025*y,.035+.03*y,.025,1,0]);b.tube([[e*.12,.28,1.62],[e*.24,.42,1.88]],[.02,.006],4,()=>[...bk,0,0])}
  b.tube([[0,-.02,1.35],[0,-.08,1.60],[0,-.16,1.74]],[.24,.20,.05],10,()=>[.45,.40,.16,0,0]);
  b.tube([[0,0,1.22],[0,.02,1.08],[0,.10,.80],[0,.16,.40],[0,.12,0],[0,.02,-.32]],[.10,.27,.45,.52,.42,.17],14,(w,a)=>{const k=ss(.25,.6,Math.sin(w*19+Math.sin(a)*2.6));return k>.5?[...bk,0,0]:[.5,.5,.5,2,0]},1.12);
  {const n=54,P=[],Q=[];for(let i=0;i<=n;i++){const w=i/n;P.push([0,.03-.10*Math.sin(w*2.6)-.12*w*w,-.28-4.5*w]);Q.push((.175-.045*ss(0,.25,w)+.05*ss(.62,.86,w)-.10*ss(.93,1,w))*(1-.16*ss(.80,1,Math.abs((w*9)%1-.5)*2)))}b.tube(P,Q,9,w=>{const f=(w*9)%1;return f<.16||f>.86||w>.95?[...bk,0,0]:[.62,.62,.62,2,0]})}
  for(const e of[-1,1])b.tube([[e*.04,-.17,-4.75],[e*.10,-.16,-5.0]],[.035,.012],4,()=>[...bk,0,0]);
  for(const e of[-1,1])for(const z of[.95,.7,.45])b.tube([[e*.16,-.28,z],[e*.42,-.52,z+.16],[e*.30,-.86,z+.02],[e*.34,-1.0,z-.10]],[.04,.032,.022,.01],4,()=>[...bk,0,0]);
  const own=[];for(let i=0;i<3;i++)own.push([0,-900,0,8,0,0,i*2.3,1,...[[.03,.30,.78],[.78,.07,.025],[.03,.30,.78]][i]]);
  own.push([0,-900,0,4.8,0,0,5.1,1,.08,.50,.10]); // the last one flies along with you
  const bodyM=mat(FLY+`varying float ow;void main(){n=normal;ow=iB.w;P=body(position,n);w=aX;al=aX.x>1.5?aC*iC*1.7:aX.x>.5?aC+iC*.22:aC;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying float ow;varying vec3 P,n,al;varying vec2 w;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float sd=dot(m,uSun);vec3 c=lit(al,normalize(m-uSun*max(sd,0.)*.999+vec3(0.,.001,0.)),P,v,t);c+=al*vec3(5.6,2.7,1.35)*uLt*.62*pow(sd*.5+.5,1.7)+vec3(5.,3.2,1.7)*uLt*pow(max(dot(reflect(v,m),uSun),0.),34.)*.5+vec3(.16,.20,.24)*pow(1.-max(dot(-v,m),0.),3.);gl_FragColor=vec4(fog(c,v,t),step(ow,.4));}`);Z(add(weld(b.geo(l)),bodyM),...oas,1);
  // four long glassy wings with veins. aX: along the wing, and across it (hind wings +2)
  const g=shape();for(const e of[-1,1])for(const h of[0,1]){const o=g.p.length/3,n=16,m=4;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,c=j/m,ch=(h?1.12:.86)*Math.pow(Math.sin(Math.PI*clamp(h?.16+u*.80:.10+u*.84,0,1)),.55),x=e*(.18+u*(h?3.75:4.05)),z=(h?.10:.62)+.30*u*(1-u)*(h?1:2)-(h?.10:-.18)*u*u*1.2-c*ch;g.v(x,.52+.06*Math.sin(c*3),z,[1,1,1,u,c+h*2]);if(i&&j){const k=o+i*(m+1)+j;g.ix.push(k-m-2,k-1,k-m-1,k-m-1,k-1,k)}}}
  const wingM=mat(FLY+`void main(){n=normal;w=aX;vec3 l=position;float h=step(1.5,aX.y),e=sign(l.x),a=(.10+.42*sin(uTime*78.+iB.z*9.+h*2.6))*e,c=cos(a),s=sin(a),x=l.x-.18*e;float y=l.y-.52;l.x=.18*e+c*x-s*y;l.y=.52+s*x+c*y;n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);P=body(l,n);al=iC;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P,n,al;varying vec2 w;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float u=w.x,c=mod(w.y,2.),q=c*5.+u*1.5,a=u*(15.+4.*floor(q)*.3)+floor(q)*.37,far=exp(-t/170.);
   float ve=max(smoothstep(.12,.03,abs(fract(q)-.5)*-1.+.5),smoothstep(.12,.03,.5-abs(fract(a)-.5)))*far;ve=max(ve,max(smoothstep(.09,.02,c),smoothstep(.95,.99,c)*.6));float st=step(.80,u)*step(u,.89)*step(c,.20);
   float fr=pow(1.-abs(dot(v,m)),2.5);vec3 ir=.5+.5*cos(6.283*(vec3(0.,.33,.67)+fr*1.3+u*.7+c*.25));vec3 g=mix(vec3(.55,.62,.66)+ir*.35,vec3(.03,.025,.02),max(ve*.85,st));g+=vec3(5.,3.2,1.8)*uLt*pow(max(dot(reflect(v,m),uSun),0.),26.)*.6;gl_FragColor=vec4(fog(g,v,t),clamp(.20+.45*ve+.7*st+.35*fr,0.,.95));}`,{p:{transparent:true,depthWrite:false}});Z(add(g.geo(l),wingM),...oas,1);
  const G1=weld(b.geo(own)),G2=g.geo(own);G2.setAttribute('iA',G1.attributes.iA);G2.setAttribute('iB',G1.attributes.iB);Z(add(G1,bodyM),L-1500,K.water+900,1);Z(add(G2,wingM),L-1500,K.water+900,1);
  // what they hunt: big pale butterflies. aX.x: how far out on the wing. A caught one folds its wings (iB.z below zero)
  const h=shape();h.tube([[0,.05,.95],[0,.05,.6],[0,0,.1],[0,-.05,-.9]],[.05,.17,.15,.05],7,()=>[.10,.06,.035,0,0]);
  for(const e of[-1,1])for(const[A,z0,c]of[[[[.1,.5],[1.0,1.35],[2.3,1.75],[2.75,1.35],[2.3,.45],[1.2,-.05],[.1,-.1]],.2,[1,.62,.10]],[[[.1,.05],[1.3,-.05],[1.95,-.6],[1.75,-1.45],[1.0,-1.75],[.35,-1.0],[.1,-.35]],.0,[1,.42,.05]]]){const o=h.p.length/3;h.v(e*.9,0,A[0][1]*.4+(A[3][1]*.3),[...c,.9,1]);A.forEach(([x,z],i)=>{const k=i>1&&i<5?.05:.95;h.v(e*x,0,z,[...c.map(v=>v*k),x,1]);if(i)h.ix.push(o,o+i,o+i+1)})}
  const prey=own.slice(0,3).map(o=>[0,-900,0,7,0,0,1,1,1,1,1]),G3=h.geo(prey);Z(add(G3,mat(FLY+`varying float ow;void main(){n=normal;w=aX;vec3 l=position;float e=sign(l.x),a=(iB.z<0.?1.25:.35+.95*sin(uTime*17.+iA.w))*e*aX.y,c=cos(a),s=sin(a);l.xy=vec2(c*l.x-s*l.y,s*l.x+c*l.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);P=body(l,n);al=aC;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P,n,al;varying vec2 w;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;vec3 c=lit(al,m,P,v,t)+al*vec3(5.,2.8,1.5)*uLt*.36+al*.12;gl_FragColor=vec4(fog(c,v,t),0.);}`)),L-1500,K.water+900,1);
  // where: over the water beside the road ahead of you. at: the place on the track where you see the catch
  K.land=land;K.hunt={G:G1,H:G3,q:[-300,250,960].map((at,i)=>{const f=still(mod(at)),t=f.t.clone().setY(0).normalize(),r=V(-t.z,0,t.x);let best=null;
    // beside the road, well clear of it, and as near the middle of your view as that allows
    for(let a=190;a<=300;a+=10)for(let e=75;e<=170;e+=5)for(const d of[1,-1]){const x=f.p.x+t.x*a+r.x*e*d,z=f.p.z+t.z*a+r.z*e*d;if(!free(x,z,72))continue;const c=e/a+Math.abs(a-230)/400+(d<0?.25:0);if(!best||c<best.c)best={c,x,z,t,side:r.clone().multiplyScalar(d),out:t.clone().multiplyScalar(.85).addScaledVector(r,d*.5).normalize()}}
    best??={x:f.p.x+t.x*230+r.x*150,z:f.p.z+t.z*230+r.z*150,out:r,t,side:r};const{x,z,out,side}=best;return{x,z,out,side,t9:t,at:at+45,y:Math.max(land(x,z)+40,f.p.y+34),ph:i*7.3,t:0,p:null,yaw:0,roll:0}})}}
 raiseAntlion(Z);raiseMound(Z,{prop,land,yb,AX,free,lake});raiseSpider(Z)}
// The antlion. aX.y says which part a point belongs to: 1 head, 2 and 3 the jaws, 4 legs. It looks along +z
function raiseAntlion(Z){const K=VOL,b=shape(),sm=(a,b,x)=>ss(a,b,x),br=(k,p=0)=>[.185*k,.118*k,.070*k,0,p];
 // a fat, flat body in rings, with dark spots in rows
 {const P=[],Rr=[],n=54;for(let i=0;i<=n;i++){const w=i/n;P.push([0,-6-10*w,-14-176*w]);Rr.push(68*Math.pow(Math.sin(Math.PI*clamp(.13+w*.86,0,1)),.62)*(1-.085*Math.pow(Math.abs(Math.cos(w*Math.PI*9)),6)))}b.tube(P,Rr,40,(w,a)=>{const r=Math.sin(w*Math.PI*9)**2,sp=Math.exp(-(((Math.abs(Math.cos(a))-.42)/.13)**2))*r,ed=Math.exp(-((Math.sin(a)/.25)**2));return br(.70+.26*r-.46*sp-.16*ed)},.60)}
 // a small neck, and in front of it a wide, flat head
 b.tube([[0,-2,-24],[0,8,-6],[0,17,8],[0,24,20]],[38,30,20,17],18,()=>br(.62),.7);
 b.tube([[0,24,12],[0,25,17],[0,26,28],[0,27,44],[0,27,58],[0,26,68],[0,25,73]],[9,25,37,43,42,33,8],28,(w,a)=>{const x=Math.cos(a),top=Math.sin(a)>0;return br(top?.86-.50*Math.exp(-(((Math.abs(x)-.38)/.15)**2))*sm(.2,.45,w)-.25*sm(.8,1,w):.40,1)},.40);
 for(const e of[-1,1]){b.ball(e*39,31,57,6.5,6,7.5,8,()=>br(.45,1));for(const[x,y,z,r]of[[43,34,62,2.6],[39,36,63,2.3],[45,32,57,2.2]])b.ball(e*x,y,z,r*1.5,r*1.5,r*1.5,8,()=>[1,.42,.06,3.2,1]);
  // the jaws: long thin sickles with three teeth
  const c=e<0?2:3,J=[[30,25,62],[39,26,86],[46,27.5,114],[46,29,142],[38,30,168],[23,30,188],[5,29.5,199]],jc=w=>[mix(.21,.045,w),mix(.092,.018,w),mix(.034,.009,w),0,c],CR=new THREE.CatmullRomCurve3(J.map(q=>V(q[0]*e,q[1],q[2]))).getPoints(30).map(v=>v.toArray());b.tube(CR,CR.map((_,i)=>8.2*Math.pow(1-i/30,.62)+.35),10,jc,.8);
  for(const[x,z,l,y]of[[40,99,25,27],[43,121,30,28],[41,147,24,29]])b.tube([[x*e,y,z],[(x-l*.55)*e,y+.5,z+4],[(x-l)*e,y,z+11]],[3.4,2.2,.25],7,()=>[.085,.034,.014,0,c]);
  b.tube([[e*12,20,70],[e*15,19,84],[e*12,18,95]],[2.6,2,.6],6,()=>br(.6,1));
  [[4,74,9,48],[-14,92,13,6],[-34,86,10,-48]].forEach(([z,x,y,z2])=>b.tube([[e*24,20,z],[e*x*.60,18+y,(z+z2)/2],[e*x,-10,z2],[e*(x+9),-16,z2+7]],[7.5,5,3,1],8,w=>br(.75-.3*w,4)))}
 // stiff hairs: tufts along both sides of the body, and at the corners of the head
 for(let i=0;i<9;i++)for(const e of[-1,1])for(let k=0;k<13;k++){const w=(i+.5)/9,R0=68*Math.pow(Math.sin(Math.PI*clamp(.13+w*.86,0,1)),.62),a=(rnd()-.35)*.9,x=e*R0*Math.cos(a)*.97,y=-10+R0*.6*Math.sin(a),z=-14-176*w+(rnd()-.5)*9,l=15+rnd()*17;b.tube([[x,y,z],[x+e*l*.75,y+l*.35*(1+a),z+l*(.25-w*.9)]],[.95,.12],3,()=>br(.28))}
 for(const e of[-1,1])for(let k=0;k<26;k++){const z=20+rnd()*40,l=9+rnd()*11;b.tube([[e*39,26+rnd()*5,z],[e*(39+l),30+rnd()*9,z+(rnd()-.2)*12]],[.75,.1],3,()=>br(.25,1))}
 Z(add(b.geo(),mat(`attribute vec3 aC;attribute vec2 aX;varying vec3 P,n,al;varying float gl;varying float hs;uniform float aS;uniform mat4 aM;uniform vec4 aP;uniform float uTime;void main(){vec3 l=position,m=normal;float k=aX.y;
  if(k>1.5&&k<3.5){float e=k<2.5?-1.:1.,a=aP.x*e,c=cos(a),s=sin(a);vec3 o=vec3(30.*e,25.,64.);l-=o;l.xz=vec2(c*l.x+s*l.z,-s*l.x+c*l.z);m.xz=vec2(c*m.x+s*m.z,-s*m.x+c*m.z);l+=o;}
  if(k>.5&&k<3.5){float a=aP.y,c=cos(a),s=sin(a);vec3 o=vec3(0.,24.,20.);l-=o;l.yz=vec2(c*l.y-s*l.z,s*l.y+c*l.z);m.yz=vec2(c*m.y-s*m.z,s*m.y+c*m.z);float b=aP.z,d=cos(b),q=sin(b);l.xz=vec2(d*l.x+q*l.z,-q*l.x+d*l.z);m.xz=vec2(d*m.x+q*m.z,-q*m.x+d*m.z);l+=o;}
  else if(k>3.5){float a=sin(uTime*5.+l.z*.09+sign(l.x)*1.4)*aP.w;l.y+=a*14.*smoothstep(20.,80.,abs(l.x));l.z+=cos(uTime*5.+l.z*.09+sign(l.x)*1.4)*aP.w*12.*smoothstep(20.,80.,abs(l.x));}
  else l+=m*1.6*sin(uTime*2.4-l.z*.05);
  hs=l.y-aS;P=(aM*vec4(l,1.)).xyz;n=mat3(aM)*m;al=aC;gl=aX.x;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying float hs;varying vec3 P,n,al;varying float gl;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float g=vn(P.xz*.5+P.y*.4)*.6+vn(P.xy*1.4)*.4;m=normalize(m+vec3(g-.5,0.,vn(P.zy*.9)-.5)*.35);vec3 a=al*(.6+.75*g);a=mix(a,vec3(.62,.36,.17),step(gl,.1)*max(smoothstep(.35,.9,m.y+(g-.5)*.9)*.80*step(.09,al.x),smoothstep(9.,1.,hs+(g-.5)*9.)));
  vec3 c=lit(a,m,P,v,t)+a*vec3(1.5,.85,.45)*.55+al*gl;c+=vec3(4.,2.4,1.1)*uLt*pow(max(dot(reflect(v,m),uSun),0.),20.)*.4+vec3(.35,.20,.10)*pow(1.-max(dot(-v,m),0.),3.);gl_FragColor=vec4(fog(c,v,t),1.);}`,{uniforms:{aM:DES.aM,aP:DES.aP,aS:DES.aS}})),K.dune+300,K.fall+260,1);
 // a load of sand that it throws: one cloud of clods and dust from A to B. tp: 0 to 1 in the air, 1 to 2 it hits the ground
 {const n=150,g=inst(new THREE.PlaneGeometry(2,2),n,[['iA',4]]);for(let i=0;i<n;i++)g.attributes.iA.setXYZW(i,rnd()*6.283,rnd(),rnd()*2-1,rnd());g.instanceCount=n;
  Z(add(g,mat(`attribute vec4 iA;varying vec2 q;varying float a,id,big;varying vec3 P;uniform vec3 tA,tB;uniform float tp,uTime;void main(){float d=step(.45,iA.w),lag=iA.y*mix(.16,.30,d),w=clamp((tp-lag*.6)/(1.-lag*.6),0.,1.),e=clamp(tp-1.,0.,1.);q=position.xy;id=iA.x;big=d;
   vec3 o=vec3(cos(iA.x)*sqrt(1.-iA.z*iA.z),iA.z,sin(iA.x)*sqrt(1.-iA.z*iA.z)),c=mix(tA,tB,w);c.y+=w*(1.-w)*4.*mix(70.,54.,iA.y);c+=o*(3.+17.*w)*(.3+iA.y);c+=vec3(o.x*46.,abs(o.y)*42.*(1.-e*.8)-e*e*14.,o.z*46.)*pow(e,.6);
   a=smoothstep(0.,.05,w)*(1.-smoothstep(.15,1.,e));float s=mix(1.5+1.9*iA.w,7.+9.*w+20.*e,d);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);P=c+(r*q.x+u*q.y)*s;gl_Position=tp<=0.||tp>=2.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec2 q;varying float a,id,big;varying vec3 P;void main(){float r=length(q),n=fbm(q*1.6+id*3.),k=big>.5?smoothstep(1.,.1,r+(n-.5)*1.2)*a*.62:smoothstep(1.,.8,r+(n-.5)*.7)*a;if(k<.01)discard;vec3 v=P-uCam;float t=length(v);v/=t;gl_FragColor=vec4(fog(vec3(.98,.55,.24)*(.40+.8*n+.25*q.y)*mix(.75,1.15,big)*(.8+uLt*.5),v,t),k*smoothstep(6.,34.,t));}`,{uniforms:{tA:DES.tA,tB:DES.tB,tp:DES.tp},p:{transparent:true,depthWrite:false}})),K.edge-100,K.fall,1)}
 // dust and clods that tumble along with the front of a sheet
 {const n=7*46,g=inst(new THREE.PlaneGeometry(2,2),n,[['iA',4],['iB',4]]);g.instanceCount=n;K.dust={a:g.attributes.iA,b:g.attributes.iB,n:46,r:Array.from({length:n},()=>[rnd()*2-1,rnd(),rnd(),rnd()])};K.dust.a.setUsage(THREE.DynamicDrawUsage);
  K.dust.r.forEach((q,i)=>g.attributes.iB.setXYZW(i,q[1]*40,q[2]>.42?1:0,q[3],0));
  Z(add(g,mat(`attribute vec4 iA,iB;varying vec2 q;varying float a,id,big;varying vec3 P;void main(){q=position.xy;a=iA.w;id=iB.x;big=iB.y;float s=mix(1.+1.5*iB.z,11.+13.*iB.z,big);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);P=iA.xyz+(r*q.x+u*q.y)*s;gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec2 q;varying float a,id,big;varying vec3 P;void main(){float r=length(q),n=fbm(q*1.6+id*3.),k=big>.5?smoothstep(1.,.1,r+(n-.5)*1.2)*a*.60:smoothstep(1.,.8,r+(n-.5)*.7)*a;if(k<.01)discard;vec3 v=P-uCam;float t=length(v);v/=t;gl_FragColor=vec4(fog(vec3(.98,.55,.24)*(.42+.7*n+.22*q.y)*mix(.7,1.1,big)*(.8+uLt*.5),v,t),k*smoothstep(10.,50.,t));}`,{p:{transparent:true,depthWrite:false}})),K.edge+1000,K.fall+100,1).frustumCulled=false}
 // one throw hits you: sand slides over the screen for a moment
 {const m=Z(add(new THREE.PlaneGeometry(2,2),mat(`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,`uniform float wash;varying vec2 q;void main(){if(wash<.01)discard;float a=vn(vec2(q.x*7.,q.y*1.6+uTime*5.)),b=vn(vec2(q.x*34.,q.y*7.+uTime*13.)),g=vn(q*90.+uTime*30.),e=length(q*vec2(.8,1.))*.52;float k=smoothstep(1.26-wash*.56,1.52-wash*.38,a*.62+b*.30+e+.1*g);if(k<.01)discard;gl_FragColor=vec4(vec3(.98,.58,.27)*(.55+.45*a+.25*g),k*.80);}`,{uniforms:{wash:DES.wash},p:{transparent:true,depthWrite:false,depthTest:false}})),K.edge,K.fall,1);m.renderOrder=99}
 // when it throws and when it bites. Every throw: where on the road, which side (-1 is the inside), and whether it is meant for you
 DES.thr=[[K.edge+430,1.7,0],[K.edge+850,0,1],[K.edge+2090,1.6,0],[K.edge+2700,1.5,0]].map(([s,k,you])=>{const f=still(s),l=V().crossVectors(V(0,1,0),f.t).normalize(),B=f.p.clone().addScaledVector(l,k*(f.w+14));B.y=K.bowl(B.x,B.z);return{s,you,B}});
 {const f=still(K.edge+1395),d=f.p.clone().sub(K.C).setY(0),r=d.length();K.bite=K.edge+1330;K.bd=d.normalize();K.br=r-f.w-262;
  // after its miss it kicks the slope loose under you, more often the deeper you get. Every sheet: where on the road, and how wide it is
  DES.sl=[[250,95],[520,120],[760,105],[950,125],[1110,110],[1240,125],[1350,115]].map(([d,w],i)=>{const f=still(K.bite+d),x=f.p.x-K.C.x,z=f.p.z-K.C.z;return{s:K.bite+d,w,a:Math.atan2(z,x),r:Math.hypot(x,z),t:-1,i}})}}
let SP9=0; // turns the bulges in the wall of the climb so that none sits at the exit
function raiseMound(Z,{prop,land,yb,AX,free,lake}){{const p=still(VOL.top).p;SP9=.004-Math.atan2(p.z-AX.z,p.x-AX.x)}const K=VOL,TAU=6.28318,Y9=V(0,1,0),roll9=s=>s<K.cork.a?0:s<K.cork.b?K.cork.at(s).f:K.cork.at(K.cork.b-.01).f,any=a=>a[Math.floor(rnd()*a.length)],bump=(s,a,b,e=80)=>ss(a,a+e,s)*(1-ss(b-e,b,s)),
 inn=[K.fall-260,K.gate+90],
  // from, to, extra to the left, to the right, up, floor, colour, how fast it closes at the end
  rooms=[[K.fungus+5,K.t1-5,95,95,78,40,[.06,.62,.48],80],[K.nursery+5,K.t2-5,125,70,66,34,[1.15,.72,.22],110]];
 /* the queen's hall: one big round room with a dome. The road comes in, goes around her and leaves again on the same side.
    qo: a place just before her, qe: the way you come in, ql: across, to the left. Ch: the middle of the hall. An angle th runs along the wall in the same direction as you drive, 0 is where you come from; h goes from the floor (0) to the top (1) */
 const q8=still(K.queen+146),qe=V(q8.t.x,0,q8.t.z).normalize(),qo={p:q8.p.clone().addScaledVector(qe,120),t:qe},ql=V().crossVectors(Y9,qe),HR=350,
  Cq=qo.p.clone().addScaledVector(qe,180).addScaledVector(ql,66),Ch=Cq.clone().addScaledVector(qe,-70),HN=(th,h)=>1+.018*Math.sin(th*5)+.009*Math.sin(th*11+h*7),HRy=y=>y<40?HR*(1-.05*((40-Math.max(y,-10))/50)**2):HR*Math.pow(Math.cos(Math.asin(clamp((y-40)/130,0,1))),.8),
  HP=(th,h)=>{const y=h<.2?mix(-10,40,h/.2):40+130*Math.sin((h-.2)/.8*Math.PI/2),r=HRy(y)*HN(th,h);return Ch.clone().addScaledVector(qe,-Math.cos(th)*r).addScaledVector(ql,-Math.sin(th)*r).setY(qo.p.y+y)},
  HU=(th,h)=>{const u=HP(th+.02,h).sub(HP(th-.02,h)).cross(HP(th,Math.min(h+.03,1)).sub(HP(th,Math.max(h-.03,0)))).normalize(),c=Ch.clone().setY(qo.p.y+30).sub(HP(th,h));return u.dot(c)<0?u.negate():u},
  Hth=p=>{const x=p.x-Ch.x,z=p.z-Ch.z;return Math.atan2(-(x*ql.x+z*ql.z),-(x*qe.x+z*qe.z))},Hr=p=>Math.hypot(p.x-Ch.x,p.z-Ch.z),Hh=y=>y<40?.2*clamp((y+10)/50,0,1):.2+.8*Math.asin(clamp((y-40)/130,0,1))/(Math.PI/2),
  hf=(x,z)=>qo.p.y-46+24*ss(148,190,Math.hypot(x-Cq.x,z-Cq.z))+1.2*Math.sin(x*.05+z*.03)*Math.sin(z*.06)+12*ss(HR-45,HR-4,Math.hypot(x-Ch.x,z-Ch.z));
 let sIn=K.queen-150,sOut=K.nest;while(Hr(still(sIn).p)>HR)sIn+=3;while(Hr(still(sOut).p)<HR)sOut+=3;K.hall=[sIn,sOut];K.hin=p=>{const y=p.y-qo.p.y;return y<169&&Hr(p)<HRy(y)*HN(Hth(p),Hh(y))-1.5};
 const size=s=>{let l=41,q9=41,h=34,o=8,c=[.46,.18,.05];const w0=12*(1-ss(K.down,K.mound+80,s));l+=w0;q9+=w0;h+=8*(1-ss(K.down,K.mound+60,s));for(const[a,b,x0,x1,y,z,q,e]of rooms){const k=ss(a,a+(e>200?140:80),s)*(1-ss(b-e,b,s));l+=x0*k;q9+=x1*k;h+=y*k;o+=z*k;c=mixc(c,q,k)}
  c=mixc(c,[1.0,.13,.06],bump(s,sIn-190,sOut+190,140));
  for(const[a,b]of[[K.t1,K.nursery],[K.t2,K.queen]]){const k=bump(s,a-50,b+20);l-=13*k;q9-=13*k;h-=10*k;o-=1.5*k}
  {const e=still(s).w+18;l=Math.max(l,e);q9=Math.max(q9,e)}
  return[(l+q9)/2,h,o,c,(q9-l)/2,1]};
 const mid=s=>{const f=still(s);
  // in the corkscrew the tunnel runs around the middle of the spiral, so it starts wide and ends narrow
  if(s>K.cork.a&&s<K.cork.b){const q=K.cork.at(s),k=ss(0,.13,q.w)*(1-ss(.86,1,q.w)),t=V(Math.sin(q.h),0,Math.cos(q.h)),u=Y9,r=V().crossVectors(t,u),w=Math.max(41,q.r+33),[a,b,o,c]=size(s);return{f,u,r,w:mix(a,w,k),h:mix(b,w,k),e:1,c:f.p.clone().addScaledVector(u,o).lerp(q.c,k),col:c}}
  const u=Math.abs(f.t.y)>.4?f.u.clone():Y9.clone().addScaledVector(f.t,-f.t.y).normalize(),r=V().crossVectors(f.t,u),[w,h,o,c,sh,e]=size(s);return{f,u,r,w,h,e,c:f.p.clone().addScaledVector(u,o).addScaledVector(r,sh),col:c}};
 // a point on the wall, k of the way out from the middle; a=0 is right, a quarter turn is the ceiling
 const wall=(s,a,k=1)=>{const M=mid(s),b=k*(1+.05*Math.sin(a*5+s*.021)+.035*Math.sin(a*11-s*.047)),x=Math.cos(a),y=Math.sin(a),p=v=>Math.sign(v)*Math.pow(Math.abs(v),M.e);return M.c.addScaledVector(M.r,p(x)*M.w*b).addScaledVector(M.u,p(y)*M.h*b)};
 const PU={uniforms:{ax:{value:AX},pin:DES.pin,pd:DES.pd,pout:DES.pout,po:DES.po,hc:{value:new THREE.Vector4(Ch.x,qo.p.y,Ch.z,HR)},he:{value:new THREE.Vector2(qe.x,qe.z)}}},WV=`attribute vec3 aT;attribute vec2 aL;varying vec3 P,n,T;varying vec2 l;void main(){P=position;n=normal;T=aT;l=aL;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
 const tube=(a,b,k9=1,f='#define TUN\n'+WALLF)=>{const p=[],t=[],l=[],ix=[],n=44;let r=0;for(let s=a;s<=b;s+=9,r++){const c=size(s)[3];for(let i=0;i<=n;i++){const A=(i%n/n-.25)*TAU,q=wall(s,A,k9);p.push(q.x,q.y,q.z);t.push(...c);l.push(i/n*(260),s);if(r&&i<n){const e=r*(n+1)+i,d=e-n-1;ix.push(d,e,d+1,d+1,e,e+1)}}}const g=geo({position:[p,3],aT:[t,3],aL:[l,2]},ix);g.computeVertexNormals();return add(g,mat(WV,f,PU))};
 // the fall: sand pours down along the walls with you
 let s0=K.fall+40;while(still(s0).p.y>yb-72)s0+=3;
 Z(tube(s0,K.down+70,.972,SANDG+`varying vec3 P,n,T;varying vec2 l;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float a=vn(vec2(l.x*.55,l.y*.030-uTime*4.6)),b=vn(vec2(l.x*.17+5.,l.y*.014-uTime*2.7)),k=smoothstep(.34,.72,a*.6+b*.5);if(a*.6+b*.5<smoothstep(${(K.down-150).toFixed(1)},${(K.down+66).toFixed(1)},l.y)*1.1)discard;vec3 al=mix(vec3(.14,.07,.034),vec3(.70,.41,.19),k);
  vec3 c=lit(al,normalize(m+vec3(a-.5,0.,b-.5)*.8),P,v,t);c+=al*(vec3(2.6,1.5,.7)*smoothstep(-330.,-110.,P.y)+vec3(.55,.27,.10));gl_FragColor=vec4(fog(c,v,t),1.);}`),K.fall-120,K.fungus);
 Z(tube(K.down-160,K.shaft-35),...inn);Z(tube(K.top+35,K.gate+8),K.shaft-60,K.gate+90);
 // ---- the shaft
 const in9=y=>y<62?mix(172,196,ss(62,-60,y)):172*Math.pow(clamp(1-(y-62)/400,0,1),.75)+4,lo=still(K.shaft).p.y-64,hi=450;
 {const p=[],t=[],l=[],ix=[],n=90;let r=0;const row=(y,R)=>{for(let i=0;i<=n;i++){const a=i%n/n*TAU,q=R*(1+.035*Math.sin((a+SP9)*7+y*.03)+.02*Math.sin((a+SP9)*17-y*.05));p.push(AX.x+Math.cos(a)*q,y,AX.z+Math.sin(a)*q);t.push(...mixc([.60,.24,.07],[2.1,1.25,.55],ss(-260,240,y)));l.push(i/n*1190,y);if(r&&i<n){const e=r*(n+1)+i,d=e-n-1;ix.push(d,e,d+1,d+1,e,e+1)}}r++};row(lo,0);row(lo,90);for(let y=lo;y<=hi;y+=11)row(y,in9(y));
  const g=geo({position:[p,3],aT:[t,3],aL:[l,2]},ix);g.computeVertexNormals();Z(add(g,mat(WV,'#define CUT\n'+WALLF,PU)),K.queen-160,K.gate+40);
  }
 // ---- the tower outside
 {const p=[],l=[],ix=[],n=120,m=46;for(let j=0;j<=m;j++){const y=14+j/m*560,k=j/m;for(let i=0;i<=n;i++){const a=i%n/n*TAU,c=Math.cos(a),s=Math.sin(a),v=vnoise(c*3+9,s*3+y*.006+9),R=(214*Math.pow(1-k,.60)+46*Math.exp(-k*16))*(1+.13*Math.sin(a*6+Math.sin(y*.008)*1.5)*(1-k*.5)+.20*(v-.5)+.05*Math.sin(a*19+y*.03));p.push(AX.x+c*R,y+26*(v-.5)*k,AX.z+s*R);l.push(i/n*900,y);if(j&&i<n){const e=j*(n+1)+i,d=e-n-1;ix.push(d,e,d+1,d+1,e,e+1)}}}
  // smaller towers lean against it, but not where the road comes out
  const po=DES.po.value,away=Math.atan2(po.z,po.x);for(let q=0;q<7;q++){const A=away+.95+q*.73,R1=165+rnd()*60,h=150+rnd()*210,x=AX.x+Math.cos(A)*R1,z=AX.z+Math.sin(A)*R1,b=p.length/3;for(let j=0;j<=14;j++)for(let i=0;i<=18;i++){const a=i%18/18*TAU,k=j/14,R=(62*Math.pow(1-k,.7)+1)*(1+.16*Math.sin(a*4+q)+.1*Math.sin(a*9+k*9));p.push(x+Math.cos(a)*R,16+h*k,z+Math.sin(a)*R);l.push(i/18*300+q*70,16+h*k);if(j&&i<18){const e=b+j*19+i,d=e-19;ix.push(d,e,d+1,d+1,e,e+1)}}}
  const g=geo({position:[p,3],aL:[l,2]},ix);g.computeVertexNormals();Z(add(g,mat(`attribute vec2 aL;varying vec3 P,n;varying vec2 l;void main(){P=position;n=normal;l=aL;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`uniform vec3 pout,po;varying vec3 P,n;varying vec2 l;void main(){{vec3 b=P-pout;float y=dot(b,po);if(y>20.&&length((b-po*y)*vec3(1.,1.15,1.))<39.)discard;}vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float g=vn(l*.33),q=vn(l*vec2(.9,1.1)),b=fbm(l*vec2(.03,.05));m=normalize(m+vec3(g-.5,q-.5,vn(l*.33+20.)-.5)*.7*exp(-t/500.));
   vec3 al=mix(vec3(.29,.125,.055),vec3(.56,.285,.135),b*.75+g*.25)*(.75+.35*q);vec2 c0=l/vec2(26.,21.);vec2 id=floor(c0),h=fract(c0)-.5;al*=1.-.85*step(.80,h12(id))*smoothstep(.20,.13,length(h));gl_FragColor=vec4(fog(lit(al,m,P,v,t),v,t),1.);}`,PU)),K.gate-60,K.fall,1);
  const f=still(K.gate+4),b=shape(),l0=V().crossVectors(Y9,f.t).normalize();b.tube(Array.from({length:30},(_,i)=>{const a=-.55+i/29*(Math.PI+1.1),w=1+.06*Math.sin(i*1.7);return[f.p.x+l0.x*Math.cos(a)*47*w,f.p.y+8+Math.sin(a)*42*w,f.p.z+l0.z*Math.cos(a)*47*w]}),Array.from({length:30},(_,i)=>11+2.4*Math.sin(i*1.9)),9,(w,a)=>{const k=.7+.3*Math.sin(w*50+a*2);return[.50*k,.25*k,.115*k,0,0]});prop(b,[[0,0,0,1,0,0,0,0,1,1,1]],K.gate-260,K.water,0)}
 // ---- on the way home you race between the towers of other nests: every one with ribs, a lean and smaller tops of its own
 {const kinds=[1,2,3,4].map(q=>{const b=shape(),n=26,m=17,cone=(cx,cz,R0,H,ph)=>{const o=b.p.length/3;for(let j=0;j<=m;j++){const k=j/m;for(let i=0;i<=n;i++){const a=i%n/n*TAU,r=R0*(Math.pow(1-k,.62)+.35*Math.exp(-k*14))*(1+.15*Math.sin(a*(4+q%3)+ph+k*2)*(1-k*.4)+.07*Math.sin(a*11+k*13+ph)+.05*Math.sin(k*31+a*3))+.15,g=.72+.20*Math.sin(a*(4+q%3)+ph+k*2)+.12*Math.sin(a*17+k*40);b.v(cx+Math.cos(a)*r+k*k*H*.10*Math.sin(ph*3),H*k-3,cz+Math.sin(a)*r+k*k*H*.10*Math.cos(ph*3),[.52*g,.255*g,.115*g,0,0]);if(i&&j){const e=o+j*(n+1)+i,d=e-n-1;b.ix.push(d-1,e-1,d,d,e-1,e)}}}};
   cone(0,0,17,92,q);for(let i=0;i<2+q%3;i++){const a=q*1.9+i*2.2;cone(Math.cos(a)*13,Math.sin(a)*13,9+i%2*3,34+13*((i*q)%3),q+i*2.1)}return[b,[]]});let k=0;
  for(let s=K.gate+640;s<K.gate+1700;s+=46)for(const e of[-1,1])for(const[d0,d1,g0]of[[26,30,.62],[95,120,1.05]]){const f=still(s+rnd()*30),l=V().crossVectors(Y9,f.t).normalize(),g=g0+rnd()*.75,p=f.p.clone().addScaledVector(l,e*(f.w+24*g+d0+rnd()*d1));if(!free(p.x,p.z,27*g)||lake(p.x,p.z)<1.35||kinds.some(q=>q[1].some(o=>Math.hypot(o[0]-p.x,o[2]-p.z)<22*(o[3]+g))))continue;const v=.85+rnd()*.3;kinds[k++%4][1].push([p.x,land(p.x,p.z),p.z,g,rnd()*TAU,0,0,0,v,v,v])}
  for(const[b,l]of kinds)prop(b,l,K.top,K.water)}
 // ---- what stands in the chambers
 const floor=(s,a)=>{const q=wall(s,a,.97);return q},road=(q,r)=>{for(let s=K.down;s<K.shaft+40;s+=16){const e=F[Math.round(s/L*N)],f=e.p;if(Math.hypot(f.x-q.x,f.z-q.z)<e.w+3+r&&q.y+r*1.7>f.y-9-Math.max(0,e.w-19)*1.3)return true}return false};
 {const b=shape();b.ball(0,3.2,0,5,4.6,5,11,(x,y,z)=>{const k=.5+.5*Math.sin(x*15+Math.sin(z*11)*2.2)*Math.cos(z*14+Math.sin(y*10)*2.2);return[.20+.14*k,.25+.22*k,.17+.17*k,.03+.20*k,0]});for(let i=0;i<b.p.length;i+=3){const k=1+.10*Math.sin(b.p[i]*3+Math.sin(b.p[i+2]*2.4)*2)*Math.cos(b.p[i+2]*3);b.p[i]*=k;b.p[i+1]*=k;b.p[i+2]*=k}
  for(let i=0;i<22;i++){const a=i*2.4,q=.25+.7*Math.sqrt(i/22),x=Math.cos(a)*5*q,z=Math.sin(a)*5*q,y=3.2+4.6*Math.sqrt(Math.max(.02,1-q*q)),h=.8+rnd()*1.3;b.tube([[x,y-.4,z],[x*1.05,y+h,z*1.05]],[.14,.12],4,()=>[.30,.80,.62,.7,0]);b.ball(x*1.05,y+h,z*1.05,.55,.42,.55,3,()=>[.16,.95,.70,2.1,0])}
  const l=[];for(let i=0;i<2600&&l.length<190;i++){const s=K.fungus+35+rnd()*(K.t1-K.fungus-70),a=-Math.PI/2+(rnd()-.5)*2.5,g=1.6+rnd()*rnd()*7,q=floor(s,a);if(road(q,5*g)||l.some(e=>Math.hypot(e[0]-q.x,e[2]-q.z)<(e[3]+g)*3.6))continue;l.push([q.x,q.y-1.5*g,q.z,g,rnd()*TAU,0,rnd(),0,1,1,1])}prop(b,l,K.down,K.t1+340,0);
  // pillars of fungus up to the ceiling
  const c=shape();for(let i=0;i<14;i++){const s=K.fungus+70+i*46,e=i%2?1:-1,A=wall(s,-Math.PI/2+e*(.62+.1*(i%3)),.98),B=wall(s+12,Math.PI/2-e*(.45+.1*(i%3)),.98);c.tube(Array.from({length:15},(_,k)=>{const w=k/14;return[mix(A.x,B.x,w)+4*Math.sin(w*5+i),mix(A.y,B.y,w),mix(A.z,B.z,w)+4*Math.cos(w*4+i)]}),Array.from({length:15},(_,k)=>6.5+9*(Math.abs(k/7-1))**2.2+1.2*Math.sin(k*2.1)),9,(w,a)=>{const k=.5+.5*Math.sin(w*55+a*4);return[.20+.10*k,.24+.24*k,.17+.19*k,.03+.30*k*k,0]})}prop(c,[[0,0,0,1,0,0,0,0,1,1,1]],K.down,K.t1+340,0)}
 {const mk=(rows,f,def,u)=>{const p=[],t=[],l=[],ix=[],n=168;for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){const[q,b]=f(i%n/n*TAU,j/rows,i/n*TAU);p.push(q.x,q.y,q.z);t.push(1.0,.13,.06);l.push(...b);if(j&&i){const e=j*(n+1)+i,d=e-n-1;ix.push(d-1,e-1,d,d,e-1,e)}}const g=geo({position:[p,3],aT:[t,3],aL:[l,2]},ix);g.computeVertexNormals();Z(add(g,mat(WV,def+WALLF,{uniforms:{...PU.uniforms,...u}})),K.queen-600,K.shaft-60)};
  const M=[mid(sIn),mid(sOut)],a=k=>({value:M.map(k)});mk(34,(th,h,q)=>[HP(th,h),[q*HR,40+h*330]],'#define HOLE\n',{mc:a(m=>m.c),mt:a(m=>m.f.t.clone().addScaledVector(m.u,-m.f.t.dot(m.u)).normalize()),mr:a(m=>m.r),mu:a(m=>m.u),mw:{value:[sIn,sOut].map((s,i)=>V(M[i].w,M[i].h,s))}});
  mk(40,(th,h)=>{const q=HP(th,0),x=mix(Ch.x,q.x,h),z=mix(Ch.z,q.z,h);return[V(x,h==1?q.y:hf(x,z),z),[x-Ch.x+900,z-Ch.z+900]]},'',{})}
 // a forest of the mushrooms that termites grow
 {const b=shape(),n=16;b.tube([[0,-1,0],[.15,1,0],[.35,3.5,.1],[.30,6.5,.2],[0,9.2,.1]],[1.0,.72,.55,.50,.62],9,w=>[.62-.1*w,.44-.05*w,.26,.05+.25*w,w*.04]);
  // the cap: a rounded top, and glowing gills underneath
  const o=b.p.length/3,Q=[[.5,8.7,1],[2.2,8.5,1],[3.7,8.15,1],[4.15,8.35,0],[3.9,9.2,0],[3.0,10.2,0],[1.7,10.9,0],[.6,11.15,0],[0,11.2,0]],m=28;Q.forEach(([r,y,u],i)=>{for(let j=0;j<=m;j++){const a=j/m*TAU,g=j%2,q=r*(1+(u?0:.03*Math.sin(a*5)));b.v(Math.cos(a)*q,y+(u?g*.22:0),Math.sin(a)*q,u?[1,.62+.2*g,.22,.55+.75*g,.04]:[.56+.05*i,.24+.03*i,.085+.012*i,.02,.04]);if(i&&j){const k=o+i*(m+1)+j;b.ix.push(k-m-2,k-m-1,k-1,k-m-1,k,k-1)}}});
  for(let i=0;i<26;i++){const a=i*2.4,r=3.3*Math.sqrt((i+.5)/26),y=11.2-.21*r*r;b.ball(Math.cos(a)*r,y,Math.sin(a)*r,.22,.12,.22,3,()=>[.92,.74,.48,.10,.04])}
  const l=[];for(let i=0;i<3000&&l.length<120;i++){const s=K.nursery+50+rnd()*(K.t2-K.nursery-25),a=-Math.PI/2+(rnd()-.5)*2.5,g=1.1+3.6*rnd()**2.2,q=floor(s,a);if(road(q,4.4*g)||l.some(e=>Math.hypot(e[0]-q.x,e[2]-q.z)<(e[3]+g)*2.6))continue;const k=.8+rnd()*.35;l.push([q.x,q.y-.5,q.z,g,rnd()*TAU,0,rnd(),0,1,k,k*.95])}prop(b,l,K.t1+120,K.t2+500,0)}
 // the queen lies straight ahead of you, facing you, where the road bends away to the right. Her enormous body pumps slowly
 const at9=(a,x=0,y=0)=>qo.p.clone().addScaledVector(qe,a).addScaledVector(ql,66+a*.10+x).setY(qo.p.y+42+y),qR=a=>62*Math.pow(Math.sin(Math.PI*clamp((a-52)/250*.93+.05,0,1)),.45);K.qa=at9(60,0,60);
 {const b=shape(),n=150,P=[],Rr=[],ay=w=>6*Math.sin(w*3)-15*(1-ss(0,.4,w))-20*ss(.55,1,w),ar=(a,w)=>qR(Math.max(56,a))*Math.sqrt(1-(1-Math.min(1,w/.11))**2)*Math.sqrt(Math.max(0,1-Math.max(0,(w-.86)/.14)**2)),bar=w=>ss(.13,.07,Math.abs((w*9+.35)%1-.5));for(let i=0;i<=n;i++){const w=(i/n)**1.35,a=mix(38,302,w);P.push(at9(a,0,ay(w)).toArray());Rr.push(Math.max(i==n?.01:.5,ar(a,w)*(1-.035*bar(w))))}
  // her swollen body: pale skin stretched tight, with the old dark plates as narrow bars across her back
  b.tube(P,Rr,44,(w,a)=>{const top=ss(.10,.42,Math.sin(a)),k=bar(w)*top,v=.92+.08*Math.sin(a*9+w*40);return[...mixc([.84*v,.60*v,.36*v],[.12,.035,.012],k),.09*(1-k),w*.99]});
  // head, chest and legs: the same animal as her workers, only far bigger. On the side of the road she keeps her legs close
  const h=insect('queen'),o=b.p.length/3,G9=54,aL=Array(b.p.length).fill(0),aK=Array(b.p.length).fill(0);for(let i=0;i<h.p.length;i+=3){let x=h.p[i],m=Math.abs(x);if(x<0&&m>.4)x=-(.4+(m-.4)*.30);const p=at9(54-(h.p[i+2]+.34)*G9,x*G9,h.p[i+1]*G9-46),q=i/3*5;aL.push(x,h.p[i+1],h.p[i+2]);aK.push(h.c[q+4],h.c[q+3],h.c[q+4]>.5?clamp((m-.16)/1.2,0,1):0);b.v(p.x,p.y,p.z,[h.c[q],h.c[q+1],h.c[q+2],0,1])}for(const i of h.ix)b.ix.push(o+i)
  const qg=weld(b.geo()),qu9={qnQ:{value:new THREE.Vector4()},qnS:{value:new THREE.Vector2()},qnO:{value:qo.p.clone()},qnE:{value:qe.clone()},qnF:{value:ql.clone()}};qg.setAttribute('aL',new THREE.Float32BufferAttribute(aL,3));qg.setAttribute('aK',new THREE.Float32BufferAttribute(aK,3));
  // qnQ: how far she lunges, rears up, lifts her head and turns it. qnS: how hard she screams, how wide her jaws are. aL: the place on her body, aK: which part (legs, jaws -1, feelers -2), where that leg starts and how far down the leg
  Z(add(qg,mat(`attribute vec3 aC,aL,aK;attribute vec2 aX;varying vec3 P,n,al;varying float gl;uniform float uTime;uniform vec4 qnQ;uniform vec2 qnS;uniform vec3 qnO,qnE,qnF;
void turn(inout vec3 l,inout vec3 m,float a,float y,float z){float c=cos(a),s=sin(a);l.yz=vec2(y+(l.y-y)*c+(l.z-z)*s,z+(l.z-z)*c-(l.y-y)*s);m.yz=vec2(m.y*c+m.z*s,m.z*c-m.y*s);}
void main(){n=normal;al=aC;gl=aX.x;float w=aX.y,t=uTime;if(w<.999){float br=1.+1.1*qnS.x;P=position+normal*smoothstep(.985,.90,w)*((3.6*sin(t*2.1-w*15.)+1.6*sin(t*3.7-w*27.))*br+2.*sin(t*1.3));}
 else{vec3 l=aL,m=vec3(dot(n,qnF),n.y,-dot(n,qnE));float id=aK.x,z0=aK.y,hw=aK.z,e=sign(l.x),leg=step(.5,id),hd=(1.-leg)*smoothstep(.42,.56,l.z),k=leg>.5?(z0>.3?1.:z0>0.?1.-hw:.5*(1.-hw)):smoothstep(-.34,-.06,l.z);
  if(id<-.5&&id>-1.5){float a=e*(qnS.y*.75+.05*sin(t*2.6)),c=cos(a),s=sin(a),x=l.x-.17*e,z=l.z-.98;l.x=.17*e+c*x+s*z;l.z=.98+c*z-s*x;m.xz=vec2(c*m.x+s*m.z,c*m.z-s*m.x);}
  if(id<-1.5){float f=max(abs(l.x)-.2,0.);l.y+=f*(.42*sin(t*2.3+e*1.1)+.5*qnS.x*sin(t*17.+e));l.z+=f*.45*sin(t*1.7+e*2.);l.x+=f*.25*sin(t*1.9+e*.7);}
  if(hd>0.){float a=qnQ.w*hd,c=cos(a),s=sin(a),z=l.z-.48,x=l.x;l.x=c*x+s*z;l.z=.48+c*z-s*x;float q=m.x;m.x=c*q+s*m.z;m.z=c*m.z-s*q;turn(l,m,qnQ.z*hd,.66,.48);l.x+=qnS.x*.016*hd*sin(t*53.);l.y+=qnS.x*.012*hd*sin(t*67.);}
  if(leg>.5){float st=pow(max(sin(t*.8+z0*9.+id*2.6),0.),10.);l.y+=hw*st*.16;l.z+=hw*st*.08;if(z0>.3)turn(l,m,hw*qnQ.y*(.30+.26*sin(t*8.+id*2.4)),.52,.42);}
  turn(l,m,(qnQ.y*.36-qnQ.x*.05+.018*sin(t*1.7))*k,.55,-.32);l.z+=qnQ.x*.42*k;l.y+=(.012*sin(t*2.1)-qnQ.x*.08)*k;
  float a=54.-(l.z+.34)*54.;P=qnO+qnE*a+qnF*(66.+a*.1+l.x*54.)+vec3(0.,l.y*54.-4.,0.);n=qnF*m.x-qnE*m.z+vec3(0.,m.y,0.);}
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P,n,al;varying float gl;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float g=vn(P.xz*.22+P.y*.2)*.6+vn(P.zy*.9)*.4;vec3 a=al*(.72+.45*g),c=lit(a,m,P,v,t)*1.2+a*gl*vec3(1.,.8,.6)+a*vec3(1.5,1.,.6)*pow(max(m.y*.5+.5,0.),2.)*1.1;c+=vec3(1.,.66,.36)*(pow(max(dot(reflect(v,m),normalize(vec3(.2,1.,.1))),0.),24.)*.5+pow(1.-max(dot(-v,m),0.),3.)*.35);gl_FragColor=vec4(fog(c,v,t),0.);}`,{uniforms:qu9})),K.queen-600,K.shaft+60);
  // where her jaws are right now: the same turns as in the drawing
  const W=K.qn={u:qu9,ql,qe,run:0,jaw:()=>{const{x:lu,y:re,z:ti,w:tu}=qu9.qnQ.value,T=(y,z,a,p,q)=>[p+(y-p)*Math.cos(a)+(z-q)*Math.sin(a),q+(z-q)*Math.cos(a)-(y-p)*Math.sin(a)];let x=Math.sin(tu)*.84,[y,z]=T(.60,.48+Math.cos(tu)*.84,ti,.66,.48);[y,z]=T(y,z,re*.36-lu*.05,.55,-.32);z+=lu*.42;y-=lu*.08;const a=54-(z+.34)*54;return qo.p.clone().addScaledVector(qe,a).addScaledVector(ql,66+a*.1+x*54).add(V(0,y*54-4,0))}};
  // where the ant broke in: a heap of fresh earth with a dark hole in it, just beside her
  const HA=-62,HL=118,fy=hf(qo.p.x+qe.x*HA+ql.x*HL,qo.p.z+qe.z*HA+ql.z*HL),HH=qo.p.y+25-fy,hp=(a,l)=>{const r=Math.hypot((a-HA)/52,(l-HL)/74);return fy+HH*(r<1?Math.pow(Math.cos(r*1.5708),.8):0)},at8=(a,l)=>qo.p.clone().addScaledVector(qe,a).addScaledVector(ql,l);
  {const d=shape(),n=30,m=48;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const r=i/n*1.02,t=j%m/m*TAU,u=1+.07*Math.sin(t*5)+.05*Math.sin(t*11+i*.6),a=HA+Math.cos(t)*52*r*u,l=HL+Math.sin(t)*74*r*u,p=at8(a,l),k=.75+.25*Math.sin(i*2.1+t*9)*Math.sin(t*17-i);d.v(p.x,hp(HA+Math.cos(t)*52*r,HL+Math.sin(t)*74*r)+1.6*Math.sin(t*13+i*1.7)-(i==n?8:0),p.z,[.24*k,.115*k,.050*k,.03,0]);if(i&&j){const q=i*(m+1)+j;d.ix.push(q-m-2,q-1,q-m-1,q-m-1,q-1,q)}}
   const c=at8(HA-6,HL+22).setY(hp(HA-6,HL+22));d.ball(c.x,c.y-1,c.z,15,7,15,8,()=>[.006,.003,.002,0,0]);for(let i=0;i<26;i++){const t=i*2.4,r=15+(i%5)*3.2,p=at8(HA-6+Math.cos(t)*r,HL+22+Math.sin(t)*r),g=2.2+(i*.618%1)*3.4;p.y=hp(HA-6+Math.cos(t)*r,HL+22+Math.sin(t)*r);d.ball(p.x,p.y,p.z,g,g*.8,g*1.1,3,(x,y,z)=>{const k=.8+.25*y;return[.30*k,.145*k,.062*k,.03,0]})}
   prop(d,[[0,0,0,1,0,0,0,0,1,1,1]],K.queen-600,K.shaft+60,0)}
  W.path=w=>{const a=mix(HA-6,HA-3,w),l=mix(HL+20,64,w);return at8(a,l).setY(Math.max(hp(a,l),qo.p.y+8)-8*(1-ss(0,.14,w)))};
  // the nest of earth she lies in: flat under her feet, and pressed up against her body on all sides
  const d=shape(),na=130,nl=84,top9=(a,l)=>{const w=clamp((a-38)/264,0,1),r=ar(a,w),cy=42+ay(w),k=ss(52,92,a),half=mix(86,Math.max(16,r*.84),k),top=mix(-4,cy-.60*r,k),out=Math.hypot(Math.max(0,Math.abs(l)-half),Math.max(0,-26-a,a-294)),n=Math.sin(a*.09+l*.05)*Math.sin(l*.11-a*.03);return[top,ss(0,mix(38,62,k)*(1+.10*n),out),n]};
  for(let i=0;i<=na;i++)for(let j=0;j<=nl;j++){const a=mix(-84,368,i/na),l=mix(-150,150,j/nl),p=at9(a,l),fl=hf(p.x,p.z)-qo.p.y,[top,e,n]=top9(a,l),k=.8+.2*Math.sin(a*.21+l*.13)+.12*n;d.v(p.x,qo.p.y+mix(top,Math.min(fl-3,top),e)+1.2*n*(1-e)*ss(60,100,a),p.z,[.20*k,.088*k,.040*k,.02,0]);if(i&&j){const q=i*(nl+1)+j;d.ix.push(q-nl-2,q-1,q-nl-1,q-nl-1,q-1,q)}}
  prop(d,[[0,0,0,1,0,0,0,0,1,1,1]],K.queen-600,K.shaft+60,0)}
 // her eggs, in heaps all around her
 {const b=shape();for(let i=0;i<17;i++){const a=i*2.4,d=.75*Math.sqrt(i);b.ball(Math.cos(a)*d*1.25,.9+(i<6?1.25:0)+.2*Math.sin(i),Math.sin(a)*d*1.25,.8,.8,1.3,4,(x,y,z)=>[.86,.70+.08*y,.46+.10*y,.22+.14*y,0])}
  const l=[],YG=K.young=[],inQ=(q,r)=>{const da=(q.x-qo.p.x)*qe.x+(q.z-qo.p.z)*qe.z,dl=(q.x-qo.p.x)*ql.x+(q.z-qo.p.z)*ql.z;return da>-80-r&&da<352+r&&Math.abs(dl-66-da*.10)<104+r||Math.hypot((da+62)/(66+r),(dl-118)/(90+r))<1};
  for(let s=sIn+70,i=0;s<sOut-60;s+=52,i++){const f=still(s),e=i%3==2?1:-1,q=f.p.clone().addScaledVector(V(f.r.x,0,f.r.z).normalize(),e*(f.w+30+6*Math.sin(i*2.3)));q.y=hf(q.x,q.z);if(Hr(q)<HR-40&&!inQ(q,14)&&!road(q,8)&&!YG.some(p=>p.distanceTo(q)<50))YG.push(q)}
  for(let i=0;i<9000&&l.length<170;i++){const a=rnd()*TAU,r=(HR-26)*Math.sqrt(rnd()),x=Ch.x+Math.cos(a)*r,z=Ch.z+Math.sin(a)*r,g=1.9+rnd()*2.6,q=V(x,hf(x,z),z);if(vnoise(x*.021+3,z*.021)<.47||inQ(q,6)||YG.some(p=>p.distanceTo(q)<33+3*g)||road(q,4*g)||l.some(e=>Math.hypot(e[0]-q.x,e[2]-q.z)<(e[3]+g)*2.3))continue;l.push([q.x,q.y-.3,q.z,g,rnd()*TAU,0,rnd(),0,1,1,1])}prop(b,l,K.queen-600,K.shaft+60,0)}
 // ---- termites and ants. Every group belongs to its own stretch, so only what is near gets drawn
 const G={worker:insect('worker'),soldier:insect('soldier'),ant:insect('ant'),baby:insect('baby')},crowd=(kind,list,a,b,out)=>{if(!list.length)return;const g0=G[kind].geo(),g=new THREE.InstancedBufferGeometry();g.index=g0.index;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);[['iA',4],['iB',4],['iC',4],['iD',2]].forEach(([k,n],j)=>g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(q=>q[j])),n)));g.instanceCount=list.length;Z(add(g,mat(BUGV,BUGF,{uniforms:{age:{value:0}}})),a,b,out).bug=true};
 const bug=(A,B,u,g,v,mode=0)=>[[A.x,A.y,A.z,g],[B.x-A.x,B.y-A.y,B.z-A.z,v],[u.x,u.y,u.z,rnd()],[mode,.75+rnd()*.5]],inward=(s,a)=>{const M=mid(s);return M.r.multiplyScalar(-Math.cos(a)/M.w).addScaledVector(M.u,-Math.sin(a)/M.h).normalize()};
 // two that hold on to each other, on the wall
 const duel=(W,A,s,a,g)=>{const p=wall(s,a,.985),q=wall(s+5,a,.985),d=q.clone().sub(p).normalize(),u=inward(s,a),c=d.clone().applyAxisAngle(u,rnd()*TAU),e=g*2.05;W.push(bug(p.clone().addScaledVector(c,-e),p.clone().addScaledVector(c,-e+3),u,g,1,1));A.push(bug(p.clone().addScaledVector(c,e),p.clone().addScaledVector(c,e-3),u,g*.95,1,1));return[p,u]};
 const free9=a=>{const q=((a%TAU)+TAU)%TAU;return q>Math.PI*1.36&&q<Math.PI*1.64}; // right under the road nobody sees them
 // the wall exactly as it is drawn, in flat facets. Paths over it keep the whole body of the animal above it
 const skin9=(s,a)=>{const s0=K.down-160,n=44,x=(s-s0)/9,k=Math.floor(x),y=((a/TAU%1)+1)%1*n,i=Math.floor(y),u=x-k,v=y-i,at=(p,q)=>wall(s0+(k+p)*9,(i+q)%n/n*TAU);return u+v<=1?at(0,0).multiplyScalar(1-u-v).addScaledVector(at(1,0),u).addScaledVector(at(0,1),v):at(1,1).multiplyScalar(u+v-1).addScaledVector(at(0,1),1-u).addScaledVector(at(1,0),1-v)},
  walk9=(a,s0,s1,st,g)=>{const P=[],U=[];for(let s=s0;s<=s1;s+=st){const th=a(s),R0=mid(s).w,h=g*1.5/R0,w=g*1.7,p=skin9(s,th),A=skin9(s+w,th),B=skin9(s-w,th),C=skin9(s,th+h),E=skin9(s,th-h),u=A.clone().sub(B).cross(C.clone().sub(E)).normalize();if(u.dot(inward(s,th))<0)u.negate();let up=0;for(const q of[A,B,C,E,skin9(s+w*.6,th+h*.7),skin9(s+w*.6,th-h*.7),skin9(s-w*.6,th+h*.7),skin9(s-w*.6,th-h*.7)])up=Math.max(up,q.sub(p).dot(u));P.push(p.addScaledVector(u,up*.85+.3));U.push(u)}
   return P.map((p,i)=>{const u=V();for(let j=-2;j<=2;j++)u.add(U[clamp(i+j,0,U.length-1)]);return[p,u.normalize()]})};
 // a burrow: a dark hole with a rim of loose earth. on(a,b,y) gives the point a along and b across, y above the wall
 const burrow9=(h,on,r)=>{const w=(a,k,y)=>on(Math.cos(a)*r*k*1.25,Math.sin(a)*r*k,y).toArray(),k0=h.p.length/3;h.v(...w(0,0,1),[.004,.002,.001,0,0]);for(const[k,c]of[[.55,[.005,.002,.001,0,0]],[1,[.012,.006,.003,0,0]]])for(let i=0;i<24;i++)h.v(...w(i/24*TAU,k,1),c);for(let i=0;i<24;i++){const j=(i+1)%24,a=k0+1+i,b=k0+1+j;h.ix.push(k0,a,b,a,a+24,b,b,a+24,b+24)}
  h.tube(Array.from({length:33},(_,i)=>w(i%32/32*TAU,1.06,.5)),Array.from({length:33},(_,i)=>r*(.20+.07*Math.sin(i%32*2.4)+.04*Math.sin(i%32*5.1))),8,(w,a)=>{const k=.8+.25*Math.sin(w*60+a*3);return[.25*k,.125*k,.056*k,.06,0]})};
 {const A=[],B=[];K.young.forEach((p,k)=>{const at=(a,r)=>{const x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;return V(x,hf(x,z)+.3,z)};B.push(bug(at(k,2),at(k+3.14,3),Y9,8,1,2));for(let i=0;i<6;i++){const a=i/6*TAU+k*.7,q=bug(at(a,19),at(a+.4*Math.sin(i*7+k),9),Y9,3.2+.7*(i*.618%1),1,2);q[3][1]=1.02;A.push(q)}});crowd('baby',A,K.queen-600,K.shaft);crowd('worker',B,K.queen-600,K.shaft)}
 // in the tunnels it is still calm: two lines of termites on their way up to the fight
 {const l=[],n9=300,o=[[0,-900,0,5],[0,0,1,0],[0,1,0,.4],[-1,1]];for(let k=0;k<2;k++){const st=6,an=s=>Math.PI*(k?mix(.80,.44,ss(sIn-230,sIn-60,s)*(1-ss(sOut+60,sOut+170,s))):.18)+.15*Math.sin(s*.011+k*2)*(1-ss(sIn-230,sIn-60,s)*(1-ss(sOut+60,sOut+170,s)))+roll9(s),mk=(a,b)=>walk9(an,a,b,st,5.4).map((q,i)=>[...q,a+i*st]),inH=q=>{const y=q[0].y-qo.p.y;return Hr(q[0])<HRy(y)*HN(Hth(q[0]),Hh(y))+3},A=mk(K.down+90,sIn+90),B=mk(sOut-90,K.shaft-(k?215:112));
   const ia=A.findIndex(q=>q[2]>sIn-140&&inH(q)),ib=B.length-[...B].reverse().findIndex(q=>q[2]<sOut+140&&inH(q)),a=A.slice(0,ia),b=B.slice(ib),e0=a.at(-1)[0],e1=b[0][0];let t0=Hth(e0),t1=Hth(e1);while(t1<t0)t1+=TAU;
   const h0=Hh(e0.y-qo.p.y),h1=Hh(e1.y-qo.p.y),n=Math.ceil(Math.abs(t1-t0)*HR/st),W=[];for(let i=1;i<n;i++){const w=i/n,t=mix(t0,t1,w),h=mix(mix(h0,h1,w),k?.20:.13,ss(0,16,i)*(1-ss(n-16,n,i))),u=HU(t,h);W.push([HP(t,h).addScaledVector(u,1.3),u,mix(a.at(-1)[2],b[0][2],w)])}
   const T=[...a,...W,...b];K.hall[2]=Math.min(K.hall[2]||1e9,a.length*6-240);K.hall[3]=Math.max(K.hall[3]||0,(a.length+W.length)*6+240);const m=[a.length,a.length+W.length];T.forEach((q,i)=>{const c=Math.max(...m.map(z=>1-Math.abs(i-z)/5));if(c>0){const u=V();for(let j=-4;j<=4;j++)u.add(T[clamp(i+j,0,T.length-1)][1]);q[3]=u.normalize();q[4]=c}});T.forEach(q=>{if(q[3]){q[0].addScaledVector(q[3],4.5*q[4]);q[1]=q[3]}});const len=(T.length-1)*6;for(let i=0,x=9*k;x<len;i++,x+=22+13*(i*.618%1))l.push({T,len,o:x,g:4.6+1.2*(i*.381%1),z:(i*.755%1)<.35?1:0})}
  crowd('worker',Array(n9).fill(o),K.down-530,K.shaft);const a=made.at(-1);crowd('soldier',Array(n9).fill(o),K.down-530,K.shaft);K.lines={l,n9,m:[a,made.at(-1)]};seed=4065456933}
 // the queen's servants
 {const l=[];for(let i=0;i<16;i++){const a=75+rnd()*170,g=Math.PI*(.25+.5*rnd()),f=x=>at9(x,Math.cos(g)*qR(x),Math.sin(g)*qR(x)*.98),p=f(a),q=f(a+30);l.push(bug(p,q,at9(a,Math.cos(g),Math.sin(g)).sub(at9(a)).normalize(),4+rnd(),6))}crowd('worker',l,K.queen-600,K.shaft)}
 // the ant that got in, and the soldiers around her that answer her call. Both get their place every frame
 {const W=K.qn,o=(g,p,c=2.3)=>[[0,-900,0,g],[0,0,1,0],[0,1,0,p],[-1,c]];crowd('ant',[o(15,.3,.14)],K.queen-600,K.shaft);W.ant=made.at(-1);const n=12;crowd('soldier',Array.from({length:n},(_,i)=>o(15+(i*.618%1)*1.6,i*.37%1)),K.queen-600,K.shaft+60);W.sol=made.at(-1);
  // they run into a burrow in the wall of her own chamber, well before it narrows
  const tH=1.86,hH=.45,at=(t,h,g)=>{const u=HU(t,h);return[HP(t,h).addScaledVector(u,g*.2+.4),u]};W.l=Array.from({length:n},(_,i)=>{const g=15+(i*.618%1)*1.6,t0=1.08+(i%4)*.165+(i>>2)*.075+.05*Math.sin(i*4.7),h0=[.37,.51,.65][i>>2]+.035*Math.sin(i*2.9),m=Math.ceil((tH-t0)*HR/6),T=Array.from({length:m+1},(_,j)=>{const w=j/m;return at(mix(t0,tH,w),mix(h0,hH,ss(.25,.96,w)),g)});return{T,g,v:.9+(i*.37%1)*.2,w:i*.05}});
  {const h=shape();burrow9(h,(a,b,y)=>HP(tH+a/HR,hH+b/330).addScaledVector(HU(tH+a/HR,hH+b/330),y),25);prop(h,[[0,0,0,1,0,0,0,0,1,1,1]],K.queen-600,K.shaft+60,0)}}
 // the shaft: everybody hurries up along the wall, to the fight outside
 K.br3=[];{const W=[],S9=[],open=p=>[[DES.pin.value,DES.pd.value],[DES.pout.value,DES.po.value]].some(([o,d])=>{const q=p.clone().sub(o),a=q.dot(d);return Math.abs(a)<200&&q.addScaledVector(d,-a).length()<56}),pt=(a,y,k=2.5)=>V(AX.x+Math.cos(a)*(in9(y)-k),y,AX.z+Math.sin(a)*(in9(y)-k)),up9=a=>V(-Math.cos(a),0,-Math.sin(a));
  // a stream of termites follows the track up along the wall, out through the exit, and joins the line outside
  // look from the road to the side until you meet earth: that is where they walk, so they can never be behind a wall
  const inS=p=>{const x=p.x-AX.x,z=p.z-AX.z,a=Math.atan2(z,x);return p.y<hi&&Math.hypot(x,z)<in9(p.y)*(1+.035*Math.sin((a+SP9)*7+p.y*.03)+.02*Math.sin((a+SP9)*17-p.y*.05))},
   inT=(M,p)=>{const q=p.clone().sub(M.c),x=q.dot(M.r)/M.w,y=q.dot(M.u)/M.h,a=Math.atan2(y,x);return Math.hypot(x,y)<1+.05*Math.sin(a*5+M.s*.021)+.035*Math.sin(a*11-M.s*.047)},
   g9=still(K.gate),gd=V(g9.t.x,0,g9.t.z).normalize(),gr=V().crossVectors(gd,Y9),
   smooth=(d,r,f)=>d.map((_,i)=>{let v=f?0:1e9,c=0;for(let j=-r;j<=r;j++){const q=d[clamp(i+j,0,d.length-1)];if(f){v+=q;c++}else v=Math.min(v,q)}return f?v/c:v}),
   lane=(th,lat,b9,D0)=>{const x0=K.shaft-86,st=5,n=Math.ceil((K.gate+2-x0)/st),O=[],D=[],E=[];
    for(let i=0;i<=n;i++){const x=x0+i*st,f=still(x),M=mid(x);M.s=x;const tun=x>K.top+30,o=f.p.clone().addScaledVector(f.u,6),row=[0,.09].map(da=>{const a=-.10+(D0?th*11.5/D0[i]:0)+.03*Math.sin(i*.17+th*2)+da,d=f.r.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.u,Math.sin(a));let e=14;for(;e<190;e+=.7){const p=o.clone().addScaledVector(d,e);if(!(inS(p)||tun&&inT(M,p)))break}return[d,e-6.5*ss(K.gate-24,K.gate-4,x)]});O.push(o);D.push(row.map(q=>q[0]));E.push(row.map(q=>q[1]))}
    const fit=k=>smooth(smooth(E.map(q=>q[k]),3),3,1),e=fit(0);if(!D0)return smooth(e,5,1);const e2=fit(1),P=O.map((o,i)=>o.clone().addScaledVector(D[i][0],e[i])),P2=O.map((o,i)=>o.clone().addScaledVector(D[i][1],e2[i])),U=P.map((p,i)=>{const t=P[Math.min(i+1,n)].clone().sub(P[Math.max(i-1,0)]),u=t.cross(P2[i].clone().sub(p)).normalize();return u.dot(D[i][0])>0?u.negate():u});P.forEach((p,i)=>p.addScaledVector(U[i],1.4));
    // at the exit they go around the rim, out of sight, and below they come out from under it and run on over the ground
    const p0=P.at(-1),at9=(a,b,y)=>g9.p.clone().addScaledVector(gd,a).addScaledVector(gr,b).setY(y),b0=p0.clone().sub(g9.p).dot(gr),L9=[[p0,U.at(-1)],[at9(15,Math.max(b0+7,40),p0.y),gd],[at9(17,56,p0.y-3),gd],[at9(8,69,p0.y-6),gr],[at9(-14,74,p0.y-10),gr]];
    for(let k=0;k<=10;k++){const w=k/10,q=at9(-14+166*w,mix(lat+14,b9+14,w),0);q.y=land(q.x,q.z)+.2;L9.push([q,Y9])}
    let left=st;for(let k=1;k<L9.length;k++){const[a,ua]=L9[k-1],[b,ub]=L9[k],w=a.distanceTo(b);let x=left;for(;x<=w;x+=st){P.push(a.clone().lerp(b,x/w));U.push(ua.clone().lerp(ub,x/w).normalize())}left=x-w}
    return[P,U.map((_,i)=>{const v=V();for(let j=-3;j<=3;j++)v.add(U[clamp(i+j,0,U.length-1)]);return v.normalize()})]};
  {const st=5,D0=lane(0),raw=[[0,60,40],[1,68,60],[2,76,80],[3,84,100]].map(q=>lane(...q,D0)),n=Math.min(...raw.map(r=>r[0].length)),x0=0,x1=(n-1)*st,lanes=raw.map(([P,U])=>{const T=new Float32Array(n*6);for(let i=0;i<n;i++)T.set([P[i].x,P[i].y,P[i].z,U[i].x,U[i].y,U[i].z],i*6);return T}),l=[];
   {const A=[],B=[];K.spit=[];const h=shape();for(const x of[250,520,790,655]){const e9=still(K.shaft+x).p,h9=Math.atan2(e9.z-AX.z,e9.x-AX.x)-1.7244,c=V(Math.cos(h9),0,Math.sin(h9)).multiplyScalar(172).add(V(AX.x,e9.y+24.8,AX.z)),R9=(a,y)=>in9(y)*(1+.035*Math.sin((a+SP9)*7+y*.03)+.02*Math.sin((a+SP9)*17-y*.05)),W9=(a,y)=>V(AX.x+Math.cos(a)*R9(a,y),y,AX.z+Math.sin(a)*R9(a,y)),a0=Math.atan2(c.z-AX.z,c.x-AX.x),N9=(a,y)=>{const n=W9(a+.05,y).sub(W9(a-.05,y)).cross(W9(a,y+8).sub(W9(a,y-8))).normalize();return n.dot(V(AX.x-W9(a,y).x,0,AX.z-W9(a,y).z))<0?n.negate():n},
      u=N9(a0,c.y),t=V(0,1,0).cross(u).normalize(),q=V().crossVectors(u,t).normalize(),ay=(a,b)=>{const p=W9(a0,c.y).addScaledVector(t,a).addScaledVector(q,b);return[Math.atan2(p.z-AX.z,p.x-AX.x),p.y]},on=(a,b,y=0)=>{const k=ay(a,b);return W9(...k).addScaledVector(N9(...k),y)},
      put=(L,a,b,w,g,c9,m,ph=(x*.01+L.length*.37)%1)=>{const v=N9(...ay(a,b)),d=t.clone().multiplyScalar(Math.cos(w)).addScaledVector(q,Math.sin(w));d.addScaledVector(v,-d.dot(v)).normalize();const p=on(a,b),e=V().crossVectors(v,d);let up=0;for(let j=0;j<8;j++){const z=p.clone().addScaledVector(d,Math.cos(j*.785)*g*1.6).addScaledVector(e,Math.sin(j*.785)*g*1.5);up=Math.max(up,W9(Math.atan2(z.z-AX.z,z.x-AX.x),z.y).sub(z).dot(v))}p.addScaledVector(v,m==4?g*.92:up*.25);L.push([[p.x,p.y,p.z,g],[d.x*3,d.y*3,d.z*3,99],m==4?[-v.x,-v.y,-v.z,ph]:[v.x,v.y,v.z,ph],[m,c9]])};
     // between two fights an ant stands on its own. In the last lap it isn't alone
     if(x==655){put(B,68,2,.35,17,.13,2);K.sp={on,n:(a,b)=>N9(...ay(a,b)),t};continue}
     // three pairs that hold on to each other, and one more ant that comes out of the hole
     [[-66,-12,.5],[0,28,-.6],[64,-8,.2]].forEach(([a,b,w],i)=>{const ph=(x*.0013+i*.31)%1,e=34,C=Math.cos(w)*e,Q=Math.sin(w)*e;put(A,a-C,b-Q,w,18.5,2.6,1,ph);put(B,a+C,b+Q,w+Math.PI,17.5,.13,1,ph)});put(B,2,-32,2.75,15,.13,2);put(B,-40,42,.9,15,.13,4);put(A,-22,-58,2.2,14,1.7,4);put(B,88,34,-1.2,15,.13,4);
     for(const[a,b,c,d]of[[-88,18,2,-30],[56,38,84,-15],[-30,44,30,20]])K.spit.push([K.shaft+x,on(a,b,9),on(c,d,5),u]);
     burrow9(h,(a,b,y)=>on(32+a,-46+b,y),16)}
    crowd('soldier',A,K.shaft-620,K.gate);crowd('ant',B,K.shaft-620,K.gate);prop(h,[[0,0,0,1,0,0,0,0,1,1,1]],K.shaft-620,K.gate,0)}
   const per=Math.floor((x1-x0)/29);for(let k=0;k<4;k++)for(let i=0;i<per;i++)l.push({T:lanes[k],o:(i+k*.27)*(x1-x0)/per+(rnd()-.5)*9,g:7+rnd()*1.7});
   K.flow={x0,len:x1-x0,st,n,l,d:0,lanes:raw.map(([P])=>P.slice(0,n).filter(p=>p.clone().sub(still(K.gate).p).setY(0).dot(still(K.gate).t)>-10))};crowd('soldier',l.filter((_,i)=>i%3).map(q=>bug(V(0,-900,0),V(0,-900,1),Y9,q.g,0,-1)),K.shaft-620,K.gate+500);const a=made.at(-1);crowd('worker',l.filter((_,i)=>i%3==0).map(q=>bug(V(0,-900,0),V(0,-900,1),Y9,q.g,0,-1)),K.shaft-620,K.gate+500);K.flow.m=[made.at(-1),a]}}
 /* ---- the battlefield, straight ahead when you come out: first the backs of the termites, shoulder to shoulder, then the line where they fight, then the ants that keep coming */
 {const used=[],seg=(a,b,c,d)=>{let m=1e9;for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)m=Math.min(m,Math.hypot(a.x+(b.x-a.x)*i/8-c.x-(d.x-c.x)*j/8,a.z+(b.z-a.z)*i/8-c.z-(d.z-c.z)*j/8));return m},
  // the ground an animal needs: from its tail at the start to its feelers at the end of its walk
  own=q=>{const g=q[0][3],p=V(...q[0]),e=V(...q[1].slice(0,3)),n=e.clone().normalize(),go=q[3][0]==0?e.length():0;return[p.clone().addScaledVector(n,-1.7*g),p.clone().addScaledVector(n,go+1.5*g),g*.95]},fits=(q,pal)=>{const[a,b,w]=own(q);for(let s=K.gate+425;s<K.gate+1100;s+=14){const c=still(s);if([0,.33,.66,1].some(k=>Math.hypot(mix(a.x,b.x,k)-c.p.x,mix(a.z,b.z,k)-c.p.z)<c.w+14+w*1.7))return false}return used.every(([c,d,v,o])=>o===pal&&pal||seg(a,b,c,d)>w+v)},keep=(q,pal)=>{const o=own(q);o.push(pal);used.push(o)},
  // tries a few spots around the one it was given. If there is no room it stays home
  put=(L,f,n=60)=>{for(let i=0;i<n;i++){const r=i*.9,t=i*2.4,q=f(Math.cos(t)*r,Math.sin(t)*r);if(fits(q)){keep(q);L.push(q);return}}};
  for(const q of K.flow.lanes)for(let i=0;i<q.length-3;i+=3)used.push([q[i],q[i+3],8]);
  const f=still(K.gate),d=V(f.t.x,0,f.t.z).normalize(),r=V().crossVectors(d,Y9),A=[],S9=[],at=(a,b)=>{const q=f.p.clone().addScaledVector(d,a).addScaledVector(r,b);q.y=land(q.x,q.z)-.2;return q},dark=q=>{q[3][1]=.30+rnd()*.12;return q},FA=285;
  for(let i=0;i<7;i++){const b=(i-3)*78+(rnd()-.5)*8,p=at(FA+(rnd()-.5)*10,b),c=d.clone().applyAxisAngle(Y9,(rnd()-.5)*.5),g=25+rnd()*4,e=g*2,q=x=>p.clone().addScaledVector(c,x);{const a=bug(q(-e),q(-e+3),Y9,g,1,1),b=dark(bug(q(e),q(e-3),Y9,g,1,1));b[2][3]=a[2][3];keep(a,i+1);keep(b,i+1);S9.push(a);A.push(b)}}
  for(let k=0;k<2;k++)for(let i=0;i<9;i++){const g=17+rnd()*3;put(S9,(x,y)=>{const b=(i-4+k*.5)*46+y,a=FA-112-k*88+x;return bug(at(a,b),at(a+(k?14:9),b),Y9,g,k?9:4)})}
  for(let k=0;k<5;k++)for(let i=0;i<9;i++){const g=16+rnd()*4,v=14+rnd()*4,j=rnd();put(A,(x,y)=>{const b=(i-4+(k%2)*.5)*(50+k*4)+(j-.5)*8+y,a=FA+150+k*82+x;return dark(a>385&&Math.abs(b)<66?bug(at(a,b<0?-90:90),at(a-22,b<0?-90:90),Y9,g,v):bug(at(a,b),at(a-24,b*.98),Y9,g,v))})}
  for(let i=0;i<14;i++){const b=(i-6.5)*27,p=at(FA-48,b).add(V(0,13,0)),q=at(FA+95+rnd()*70,b+(rnd()-.5)*46).add(V(0,6,0));DES.glue.push([p,q])}
  crowd('ant',A,K.top-40,K.gate+760);crowd('soldier',S9,K.top-40,K.gate+760)}}
/* There are jumping spiders that pretend to be ants: they walk on six legs and hold up the front two as if they were feelers. This one waits on the wall of the climb, in the last lap only.
   SPI.m places it. v: how far it has dropped the act (0 to 1), how far its legs have walked, how hard it bites, how far the legs are pulled in for the jump */
const SPI={m:{value:new THREE.Matrix4()},v:{value:new THREE.Vector4()}};
function raiseSpider(Z){const K=VOL,b=shape(),red=[.34,.075,.030],dk=[.055,.020,.014],pale=[1.0,.74,.42];
 // slim like an ant: a narrow waist, and a pale band across the back
 b.tube([[0,.62,-.42],[0,.66,-.56],[0,.78,-.90],[0,.82,-1.35],[0,.74,-1.80],[0,.62,-2.15],[0,.56,-2.28]],[.07,.20,.40,.50,.42,.20,.04],18,(w,a)=>[...(w>.30&&w<.42||w>.62&&w<.68?pale:w>.42?dk:red),0,0]);
 b.tube([[0,.60,-.50],[0,.62,-.34],[0,.68,-.12],[0,.66,.12],[0,.74,.34],[0,.82,.62],[0,.82,.92],[0,.78,1.10],[0,.74,1.16]],[.07,.12,.25,.22,.33,.46,.47,.40,.12],18,(w,a)=>[...(w>.42&&w<.50?pale:red),0,0],1.04);
 // the big front eyes of a jumping spider, and smaller ones beside and behind them
 for(const e of[-1,1]){for(const[x,y,z,r]of[[.185,.90,1.05,.175],[.39,.95,.93,.095],[.34,1.14,.62,.07],[.36,1.10,.36,.09]]){b.ball(e*x,y,z,r,r,r,10,()=>[.010,.012,.010,0,0]);b.ball(e*(x+r*.1),y+r*.30,z+r*.80,r*.34,r*.34,r*.28,5,()=>[.55,1.5,.85,1.6,0])}
  b.tube([[e*.15,.66,1.02],[e*.19,.50,1.22],[e*.17,.32,1.30],[e*.06,.20,1.26]],[.13,.14,.08,.015],8,w=>[...(w<.6?[.20,.42,.24]:dk),0,5]);b.tube([[e*.32,.62,1.02],[e*.40,.44,1.34],[e*.30,.34,1.52]],[.07,.06,.05],6,()=>[...pale,0,5]);
  // eight legs. The first pair (3) is held up like feelers until it drops the act
  [[.66,1.55,3],[.42,.80,1],[.16,-.55,2],[-.06,-1.55,1]].forEach(([z0,zf,id],i)=>{const k=[1.05,.98,1,1.18][i],H=[e*.30,.62,z0],N=[e*.95*k,1.32*k,mix(z0,zf,.42)],A=[e*1.42*k,.34,mix(z0,zf,.86)],T=[e*1.62*k,.02,zf],J=(id+(e>0?0:1))%2?1:2;b.tube([H,[mix(H[0],N[0],.5),mix(H[1],N[1],.55),mix(H[2],N[2],.5)],N,[mix(N[0],A[0],.5),mix(N[1],A[1],.46),mix(N[2],A[2],.5)],A,T],i?[.10,.13,.085,.075,.055,.02]:[.13,.19,.13,.12,.075,.025],8,w=>[...(w>.36&&w<.44||w>.74&&w<.82?pale:w>.55?dk:red),z0,id==3?3:J])})}
 const m=Z(add(weld(b.geo()),mat(`attribute vec3 aC;attribute vec2 aX;varying vec3 P,n,al;varying float gl;uniform float uTime;uniform mat4 sM;uniform vec4 sV;
void rot(inout vec2 p,float a){float c=cos(a),s=sin(a);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void main(){vec3 l=position,m=normal;float id=aX.y,e=l.x<0.?-1.:1.;gl=0.;
 if(id>.5&&id<3.5){vec3 o=vec3(.30*e,.62,aX.x);l-=o;float hw=clamp(length(l)*.6,0.,1.);
  if(id>2.5){float up=1.-sV.x,a=.62*up+.10*sin(uTime*11.+e)*up+.55*sin(3.14159*clamp(sV.x,0.,1.));l.x*=1.-.52*up;rot(l.yz,-a*1.35);rot(m.yz,-a*1.35);l.y+=up*.35*hw;}
  else{float k=sV.y+id*3.14159,a=.26*sin(k)*e;rot(l.xz,a);rot(m.xz,a);l.y+=max(cos(k),0.)*.30*hw*step(.001,abs(sV.y));}
  l.xz*=1.-.45*sV.w*hw;l.y-=sV.w*.55*hw;l+=o;}
 else if(id>4.5){l.z+=.12*sV.z*sin(uTime*21.);l.y-=.10*sV.z;}
 else{gl=aX.x;l.y+=.05*sin(uTime*9.+l.z)*sV.z;}
 P=(sM*vec4(l,1.)).xyz;n=normalize(mat3(sM)*m);al=aC;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P,n,al;varying float gl;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;vec3 c=lit(al*(1.+uWh*.35),m,P,v,t)+al*vec3(1.4,.9,.55)*.22+al*gl+vec3(.42,.20,.08)*pow(1.-max(dot(-v,m),0.),3.)*.7+vec3(1.,.75,.5)*pow(max(reflect(v,m).y,0.),16.)*.3;gl_FragColor=vec4(fog(c,v,t),0.);}`,{uniforms:{sM:SPI.m,sV:SPI.v}})),K.shaft-40,K.top);m.bug=false;K.sp.mesh=m}
function drawSpider(){const K=VOL,s=mod(S.s),W=K.sp,x=s-K.shaft-655,on=x>-400&&x<330&&race.mode!='demo'&&S.lap>=LAPS;if(!on){W.mesh.visible=false;return}W.mesh.visible=true;
 // it strolls along, stops, turns to its prey, drops the act, jumps and bites
 const walk=clamp((x+120)/108,0,1),turn=ss(-30,0,x),act=ss(-34,-6,x),crouch=win9(-14,2,4,12,x),j=clamp((x-6)/34,0,1),bite=ss(38,46,x),G=19,a=mix(mix(0,24,walk),54,j),b=mix(-6,2,j),p=W.on(a,b),u=W.n(a,b),side=V().crossVectors(W.t,u).normalize(),y=j*(1-j)*4;
 const f=W.t.clone().multiplyScalar(Math.cos((1-turn)*.6)).addScaledVector(side,Math.sin((1-turn)*.6));f.addScaledVector(u,.55*(1-2*j)*(y>0?1:0)-.18*bite+.16*crouch);f.normalize();const r=V().crossVectors(u,f).normalize(),U9=V().crossVectors(f,r);
 p.addScaledVector(u,y*26+bite*7-crouch*4+2);SPI.m.value.makeBasis(r,U9,f).scale(V(G,G,G)).setPosition(p);SPI.v.value.set(act,walk<1?walk*30+.01:0,bite,.8*crouch+.55*y)}
function desert(){const K=VOL,s=mod(S.s),o=D.look,wh=ss(K.fall+70,K.fall+250,s)*(1-ss(K.gate-250,K.gate-40,s)),hid=s>K.fall+290&&s<K.gate-300;OWN.uWh.value=wh;U.uLt.value.set(...o.light).multiplyScalar(1-wh);U.uAm.value.set(mix(o.amb[0],.62,wh),mix(o.amb[1],.42,wh),mix(o.amb[2],.30,wh));
 for(const m of WORLDS[MAP]?.made||[])if(m.zone){const[a,b]=m.zone,x=mod(s-a);const on=(b-a>=L||x<=mod(b-a))&&!(m.out&&hid);if(m.bug){if(on&&!m.visible)m.t0=time;m.material.uniforms.age.value=time-(m.t0||0)}m.visible=on}
 if(s<K.dune+350||s>K.fall+300)return;
 /* The antlion sits in the middle and keeps turning towards you. It throws three loads of sand, lunges once and misses, and waits at the end with open jaws:
    you jump in between them, into the hole, and they slam shut around you */
 const t=time,ff=still(K.fall),me=still(Math.min(s+40,K.fall)).p,ang=v=>Math.atan2(v.x,v.z),turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k,Bt=K.bite,win=(a,b,c,d)=>ss(a,b,s)*(1-ss(c,d,s));
 const go=ss(K.bottom-330,K.bottom-60,s),end=ss(K.fall-330,K.fall-250,s),out=win(Bt-400,Bt-150,Bt-25,Bt+260),aim=win(Bt-470,Bt-330,Bt+20,Bt+300);
 let dip=0,flick=0,T=null;for(const q of DES.thr){const a=q.s-450;dip=Math.max(dip,win(a-170,a-40,a-25,a+35));flick=Math.max(flick,win(a-25,a+40,a+60,a+230));if(s>a&&s<q.s+260)T=q}
 for(const q of DES.sl.slice(0,5)){const a=q.s-430;dip=Math.max(dip,.8*win(a-120,a-30,a-15,a+30));flick=Math.max(flick,.8*win(a-15,a+45,a+60,a+190))}
 slides(s,t);
 let a=ang(V().subVectors(me,K.C));a=turnTo(a,ang(K.bd),aim);a=turnTo(a,ang(ff.t)+Math.PI,go);
 const z=V(Math.sin(a),0,Math.cos(a)),x=V().crossVectors(V(0,1,0),z),root=K.C.clone().addScaledVector(z,out*K.br*(1-go));root.lerp(ff.p.clone().addScaledVector(ff.t,238-6*end),go);
 const base=out>.01?K.bowl(root.x,root.z):ff.p.y-8;const up9=-35+11*Math.max(out,flick,end)+(calm?0:1.2*Math.sin(t*1.6));DES.aS.value=-up9/1.25;root.y=mix(base,ff.p.y-8,go)+up9;const tl=(1-go)*Math.max(out,.0)*(K.bowl(root.x+z.x*225,root.z+z.z*225)-K.bowl(root.x+z.x*30,root.z+z.z*30))/195;z.y=tl;z.normalize();DES.aM.value.makeBasis(x,V().crossVectors(z,x),z).scale(V(1.25,1.25,1.25)).setPosition(root);
 const snap=win(Bt-118,Bt-92,Bt-20,Bt+80),shut=ss(K.fall-14,K.fall+14,s),slow=0,near9=Math.max(win(K.fall-258,K.fall-228,K.fall-208,K.fall-166),win(K.fall-132,K.fall-104,K.fall-88,K.fall-36));
 DES.aP.value.set(mix(mix(mix(mix(.30+.07*Math.sin(t*1.9),.30,out),.62,end),.40,slow),-.05,Math.max(snap,shut,near9)),.20*dip-.42*flick-.34*out*(1-ss(Bt-215,Bt-125,s))+.03*out-.24*end*(1-shut*.7)+.10*near9-.05*Math.sin(t*1.3),.10*Math.sin(t*.9)*(1-Math.max(out,go)),.25+.9*Math.max(out,flick,end));
 DES.sk.value=ss(K.fall-190,K.fall-60,s);
 // the sand in the air
 let tp=-1;if(T){const d=s-(T.s-450);tp=d<380?d/380:1+(d-380)/(T.you?55:230);if(d<30)DES.tA.value.set(0,48,96).applyMatrix4(DES.aM.value);DES.tB.value.copy(T.B);if(T.you){const f=still(s+26);DES.tB.value.copy(f.p).addScaledVector(f.u,15)}}DES.tp.value=tp;
 const Y=DES.thr[1];DES.wash.value=S.dead?0:win(Y.s-92,Y.s-45,Y.s-20,Y.s+75);
 if(!S.dead&&race.mode!='demo'&&!calm)S.shake=Math.max(S.shake,win(Bt-112,Bt-92,Bt-60,Bt+40)*.40,win(Y.s-90,Y.s-60,Y.s-40,Y.s+30)*.20,win(K.fall+4,K.fall+16,K.fall+80,K.fall+170)*.6,near9*.22)}
// the sheets of sand that slide down: they start high up on the slope, pass under the road just before you get there and pour on towards the middle
function slides(s,t){const K=VOL,D9=K.dust,R9=D9.r;for(const q of DES.sl){const v=DES.av.value[q.i],on=s>q.s-430&&s<q.s+700;if(!on)q.t=-1;else if(q.t<0){q.t=t;if(s<q.s-200&&race.mode=='race'&&!S.dead)sfx('slide')}
  const e=q.t<0?0:t-q.t,down=Math.min(e,4.2),fr=Math.max(60,q.r+215-120*down-22*down*down),a=on?ss(0,.35,e)*(1-ss(2.6,4.2,e)):0;v.set(q.a/6.28318,q.w,fr,a);
  for(let j=0;j<D9.n;j++){const k=q.i*D9.n+j,r=R9[k];if(a<.01){D9.a.setW(k,0);continue}const u=r[0]*.92,life=(e*(.7+.5*r[1])+r[2]*5)%1,big=r[2]>.42,back=big?life*55:-6*life,rr=fr+u*u*80+back+2,A=q.a+u*q.w/rr;D9.a.setXYZW(k,K.C.x+Math.cos(A)*rr,K.sand(A,rr)+(big?3+life*13:1+9*life*(1-life)*(1+r[3])*1.6),K.C.z+Math.sin(A)*rr,a*Math.min(1,life*7)*(1-life))}}
 D9.a.needsUpdate=true}
// less motion blur where there is something to look at: the antlion, the queen and the battle
function clear9(){const K=VOL,s=mod(S.s),w=(a,b)=>ss(a-80,a,s)*(1-ss(b,b+80,s));return 1-.45*w(K.edge+260,K.fall)-.30*w(K.nursery+60,K.t2-60)-.40*w(K.queen,K.nest)-.82*w(K.shaft-90,K.gate+400)}
const win9=(a,b,c,d,s)=>ss(a,b,s)*(1-ss(c,d,s));
function drawDesert(dt){if(VOL.sp)drawSpider(dt);const K=VOL,s=mod(S.s);
 // dragonflies hunt in the background: hang still and watch, dash to a new spot, closer every time, and then the strike, just when you come past
 {const x=s>L/2?s-L:s,W=K.hunt;if(x>-1500&&x<K.water+900){const A=W.G.attributes,B=W.H.attributes;W.q.forEach((q,i)=>{
   const path=t=>{t+=q.ph;return V(q.x+22*Math.sin(t*.83)+9*Math.sin(t*2.6+1),q.y+8*Math.sin(t*1.3+2)+4*Math.sin(t*4.1),q.z+22*Math.cos(t*.71+.6)+9*Math.cos(t*2.9))},got=x>=q.at&&x<q.at+1300;
   let p,b=path(time),e,dir;const TD=.62,k=Math.floor((time+q.ph)/TD),f=(time+q.ph)/TD-k,dash=f=>1-Math.pow(1-clamp(f,0,1),3);
   const spot=k=>{const h=n=>{const v=Math.sin(k*n+i*9.1)*43758.5;return v-Math.floor(v)},g=mix(24,52,ss(q.at-70,q.at-420,x)),a=(h(12.99)-.5)*2.6;return path(time+TD*.6).addScaledVector(q.side,Math.cos(a)*g).addScaledVector(q.t9,Math.sin(a)*g).add(V(0,-9+h(78.2)*16,0))};
   if(!got){q.t=0;if(!q.b||!q.p||q.p.distanceTo(b)>160){q.a=spot(k-1);q.b=spot(k);q.k=k;q.p=q.a.clone();q.sa=null}else if(q.k!==k){q.k=k;q.a=q.p.clone();q.b=spot(k)}
    const w=clamp((x-q.at+46)/46,0,1);
    if(w>0){q.sa??=q.p.clone();e=w*w;p=q.sa.clone().lerp(b,e);dir=b.clone().sub(q.sa)}
    else{q.sa=null;e=dash(f/.5);p=q.a.clone().lerp(q.b,e);dir=e<.97?q.b.clone().sub(q.a):b.clone().sub(p)}}
   // with its catch it hangs there for a moment, and then goes off in dashes, away over the water
   else{if(!q.t){q.t=time;q.u=b.clone()}const c=time-q.t,n=Math.max(0,c-.32)/.7,m=Math.floor(n);e=dash((n-m)/.6);const D=62*(m+(c>.32?e:0));p=q.u.clone().addScaledVector(q.out,D).addScaledVector(q.side,14*mix(Math.sin(m*2.1),Math.sin((m+1)*2.1),e)).add(V(0,D*.2-3*Math.exp(-c*3)*Math.sin(Math.min(c*9,3.14)),0));if(c<=.32){e=1;p=q.u.clone().add(V(0,-3*Math.sin(c/.32*3.14),0))}dir=q.out;b=p.clone()}
   p.add(V(Math.sin(time*2.3+i),Math.sin(time*3.1+i*2),Math.cos(time*1.9+i)).multiplyScalar(.35));
   const yaw=dir.lengthSq()>1?Math.atan2(dir.x,dir.z):got?Math.atan2(q.out.x,q.out.z):q.yaw,dy=Math.atan2(Math.sin(yaw-q.yaw),Math.cos(yaw-q.yaw));q.yaw+=dy*(1-Math.exp(-dt*15));q.roll=mix(q.roll,clamp(-dy*.6,-.45,.45),1-Math.exp(-dt*12));const pit=.26*4*e*(1-e)*(1-1.6*ss(.55,.95,e));q.p=p;
   A.iA.setXYZ(i,p.x,p.y,p.z);A.iB.setXYZW(i,q.yaw,pit,i*2.3,1+q.roll);
   if(got)b.add(V(Math.sin(q.yaw)*6,-6.5,Math.cos(q.yaw)*6));const w=path(time+.05).sub(path(time));B.iA.setXYZ(i,b.x,b.y,b.z);B.iB.setXYZW(i,got?q.yaw+.5:Math.atan2(w.x,w.z),got?.3:0,got?-1:1,1);
   // a puff of scales from its wings when it gets caught
   const c=time-q.t;if(got&&c<1.1)for(let k=0;k<12;k++){const a=k*2.4,r=(5+k%4*2.5)*Math.sqrt(c+.02),e=1.3*(1-c/1.1),h=q.u.clone().add(V(Math.cos(a)*r*2,Math.sin(a*1.7)*r-9*c*c,Math.sin(a)*r*2));beam(h,h.clone().add(V(0,.9,0)),.55,e,e*.8,e*.4)}});
   // one dragonfly races along on your right, beside the road: it holds its place next to you and then shoots to another one. It comes in over the lake and turns away at the desert
   {const TD=1.05,k=Math.floor(time/TD),f=time/TD-k,h=n=>{const v=Math.sin(n)*43758.5;return v-Math.floor(v)},slot=k=>[50+30*h(k*12.99),21+13*h(k*78.23),13+14*h(k*37.7)],a=slot(k-1),b=slot(k),e=1-Math.pow(1-clamp(f/.36,0,1),3),o=a.map((v,i)=>mix(v,b[i],e)),y=4*e*(1-e),far=1-ss(-1000,-520,x)+ss(K.water+180,K.water+720,x),
    low=Math.max(...W.q.map(q=>ss(q.at-230,q.at-90,x)*(1-ss(q.at+190,q.at+330,x)))),g=still(mod(s+o[0])),t=g.t.clone().setY(0).normalize(),l=V(-t.z,0,t.x),p=g.p.clone().addScaledVector(l,g.w+o[1]+far*far*340);p.y=Math.max(g.p.y+Math.abs(g.r.y)*g.w*.6+o[2]-low*12,K.land(p.x,p.z)+13)+far*80;
    const i=3,ti=time;p.add(V(Math.sin(ti*2.3),Math.sin(ti*3.1),Math.cos(ti*1.9)).multiplyScalar(.4));const side=-(b[1]-a[1])/13,out=far>.01&&far<.99?(x>0?-.7:.7)*4*far*(1-far):0;
    A.iA.setXYZ(i,p.x,p.y,p.z);A.iB.setXYZW(i,Math.atan2(t.x,t.z)+side*y*.45+out,clamp((b[0]-a[0])/30,-1,1)*y*.22-(b[2]-a[2])/15*y*.2,5.1,1+clamp(-side*y*.5-out*.4,-.45,.45))}
   A.iA.needsUpdate=A.iB.needsUpdate=B.iA.needsUpdate=B.iB.needsUpdate=true}}
 // the stream runs a little slower than you, so you gradually pass it
 if(s>K.shaft-620&&s<K.gate+500){const W=K.flow,at=[0,0];W.d+=dt*(S.dead?70:Math.max(70,S.v*.86));for(let i=0;i<W.l.length;i++){const q=W.l[i],k=i%3?1:0,G9=W.m[k].geometry.attributes,j=at[k]++,x=(q.o+W.d)%W.len,y=x/W.st,a=Math.min(W.n-2,y|0),w=y-a,A=a*6,B=A+6,T=q.T,m=c=>T[A+c]+(T[B+c]-T[A+c])*w,ux=m(3),uy=m(4),uz=m(5),h=-2.2*q.g*(1-ss(W.len,W.len-26,x)),fx=T[B]-T[A],fy=T[B+1]-T[A+1],fz=T[B+2]-T[A+2],fl=Math.hypot(fx,fy,fz)||1;
   G9.iA.setXYZW(j,m(0)+ux*h,m(1)+uy*h,m(2)+uz*h,q.g*ss(0,9,x));G9.iB.setXYZW(j,fx/fl,fy/fl,fz/fl,(q.o+W.d)*.95/q.g%6283.18);G9.iC.setXYZ(j,ux,uy,uz)}for(const o of W.m)for(const k of['iA','iB','iC'])o.geometry.attributes[k].needsUpdate=true}
 // some sand falls down with you into the mound
 if(s>K.fall-20&&s<K.down+60)for(let i=0;i<44;i++){const x=s-14+(((i*37.7-S.s*.35+time*150)%330)+330)%330;if(x<K.fall+34||x>K.down+30)continue;const f=still(x),a=i*2.4,r=30+12*((i*.618)%1),b=f.p.addScaledVector(f.r,Math.cos(a)*r).addScaledVector(f.u,8+Math.sin(a)*r),e=.6*ss(330,200,x-s);beam(b,b.clone().addScaledVector(f.t,7+9*((i*.29)%1)),.25+.5*((i*.755)%1),1.0*e,.56*e,.24*e)}
 // the two lines in the tunnels: only the ones near you are drawn
 if(s>K.down-530&&s<K.shaft){const W=K.lines,at=[0,0];for(const q of W.l){const x=(q.o+time*12)%q.len,d=q.T[x/6|0][2]-s,k=q.z;if((d<-90||d>900)&&!(s>K.queen-420&&s<K.shaft-60&&x>K.hall[2]&&x<K.hall[3])||at[k]>=W.n9)continue;const G9=W.m[k].geometry.attributes,j=at[k]++,y=x/6,a=Math.min(q.T.length-2,y|0),f=y-a,[p0,u0]=q.T[a],[p1,u1]=q.T[a+1],p=p0.clone().lerp(p1,f),u=u0.clone().lerp(u1,f).normalize(),v=p1.clone().sub(p0).normalize();p.addScaledVector(u,-2.2*q.g*(1-ss(0,24,x)*ss(q.len,q.len-24,x)));G9.iA.setXYZW(j,p.x,p.y,p.z,q.g);G9.iB.setXYZW(j,v.x,v.y,v.z,(x*2.1/q.g+q.o)%6283.18);G9.iC.setXYZ(j,u.x,u.y,u.z)}
  for(const k of[0,1]){const g=W.m[k].geometry;g.instanceCount=at[k];for(const n of['iA','iB','iC'])g.attributes[n].needsUpdate=true}}
 // an ant has got into the queen's chamber. She grabs it, rears up and screams, and her soldiers set off to the war
 if(s>K.queen-620&&s<K.shaft+60){const W=K.qn,x9=s-K.queen,Q=W.u.qnQ.value,S9=W.u.qnS.value,k=1-Math.exp(-dt*16),far=W.x0===undefined||Math.abs(x9-W.x0)>90;W.x0=x9;
  // the faster you go, the earlier it starts, so there is always about a second left to see her with the ant up in the air
  const e9=x9>257?x9:257-(257-x9)*clamp(150/Math.max(S.v,1),.45,1.1),x=W.x=far?e9:Math.max(W.x,e9);const go=(o,c,v)=>{o[c]=far?v:o[c]+(v-o[c])*k},scr=ss(98,116,x)*(1-ss(420,560,x)),lun=ss(12,42,x)*(1-ss(52,98,x));
  go(Q,'x',lun);go(Q,'y',ss(54,104,x));go(Q,'z',-.16*lun-.10*ss(-160,-60,x)*(1-ss(40,80,x))+.13*scr+.05*Math.sin(time*.9));go(Q,'w',.34*ss(-260,-160,x)*(1-ss(-70,20,x))+.07*Math.sin(time*.7)+.10*scr*Math.sin(time*7));go(S9,'x',scr);go(S9,'y',.10+.85*ss(-50,5,x)*(1-ss(40,50,x))+.12*scr*(1+Math.sin(time*19)));
  // the ant: it creeps up to her over the heap, and then it hangs kicking in her jaws
  {const A=W.ant.geometry.attributes,w=clamp((x+230)/262,0,1),p=W.path(w),q=W.path(Math.min(1,w+.02)),d=(w<.98?q.sub(p):W.qe.clone().add(V(0,0,0))).normalize(),h=ss(38,50,x),j=W.jaw(),u=V(0,1,0);if(h>0){const z=Math.sin(time*13)*.22,f=W.ql.clone().multiplyScalar(-1).add(V(0,z,0)).normalize();d.lerp(f,h).normalize();u.addScaledVector(W.qe,-.5*h).addScaledVector(d,-z*h).normalize();p.lerp(j.addScaledVector(u,-9.2),h)}
   A.iA.setXYZW(0,p.x,p.y,p.z,15);A.iB.setXYZW(0,d.x,d.y,d.z,h>.5?time*26%6283.18:w*78);A.iC.setXYZ(0,u.x,u.y,u.z);for(const k of['iA','iB','iC'])A[k].needsUpdate=true}
  // her soldiers stand guard with their faces to her. When she screams they turn round and run
  {const A=W.sol.geometry.attributes;if(x<96||far)W.run=W.t=0;else if(x>112){W.t+=dt;W.run+=dt*Math.max(30,S.v*.27)*ss(.12,.5,W.t)}W.l.forEach((q,i)=>{const n=q.T.length-1,y=clamp(W.run*q.v/6,0,n-.01),a=y|0,f=y-a,[p0,u0]=q.T[a],[p1,u1]=q.T[a+1],p=p0.clone().lerp(p1,f),u=u0.clone().lerp(u1,f).normalize(),d=p1.clone().sub(p0).normalize(),r=V().crossVectors(u,d),e=Math.PI*(1-ss(.02+q.w*.4,.24+q.w*.4,W.t));d.multiplyScalar(Math.cos(e)).addScaledVector(r,Math.sin(e)).normalize();{const k=ss(n-4.5,n-.3,y);p.addScaledVector(u,-2.6*q.g*k);d.addScaledVector(u,-1.1*k).normalize();u.addScaledVector(d,-u.dot(d)).normalize();if(y>=n-.02)p.y=-900}
   A.iA.setXYZW(i,p.x,p.y,p.z,q.g);A.iB.setXYZW(i,d.x,d.y,d.z,(W.run*q.v*.95/q.g+(e>0&&e<3.1?W.t*14:0))%6283.18);A.iC.setXYZ(i,u.x,u.y,u.z)});for(const k of['iA','iB','iC'])A[k].needsUpdate=true}
  // her scream shakes dust from the ceiling
  if(scr>.02){if(!S.dead&&race.mode!='demo')S.shake=Math.max(S.shake,.22*scr*(1-ss(300,420,x)));for(let i=0;i<26;i++){const f=still(s+50+(i*47)%260),y=((time*.8+i*.618)%1),b=f.p.addScaledVector(f.r,((i*.381%1)-.5)*190).add(V(0,100-120*y,0)),e=.5*scr*(1-y)*ss(0,.1,y);beam(b,b.clone().add(V(0,5+6*(i*.29%1),0)),.3+.4*(i*.755%1),e,e*.55,e*.22)}}}
 // warm light on the queen
 if(s>K.queen-60&&s<K.queen+640){const k=ss(K.queen-60,K.queen+60,s);for(let i=0;i<4;i++){const a=i*62-20,e=k*(.050+.012*Math.sin(time*.7+i*2)),q=K.qa.clone().addScaledVector(K.qn.qe,a);beam(q.clone().setY(q.y+75),q.clone().setY(q.y-85),13+4*(i%2),e*1.5,e*.85,e*.40)}}
 // the same white glue in the small fights on the climb
 if(s>K.shaft&&s<K.top)K.spit.forEach(([x,a,b,u],i)=>{if(x<s-40||x>s+420)return;const q=(time*.9+i*.37)%1;for(let j=0;j<7;j++){const w=q*1.35-j*.05,y=w-.05;if(y<0||w>1)continue;const h=w=>a.clone().lerp(b,w).addScaledVector(u,w*(1-w)*70),e=1.5*(1-j/8);beam(h(w),h(y),1.15-j*.09,e,e*.97,e*.86)}});
 // the termites shoot white glue over the front, in high arcs
 if(s>K.top&&s<K.gate+430)for(let i=0;i<DES.glue.length;i++){const[a,b]=DES.glue[i],q=(time*.55+(i*.618)%1)%1;for(let j=0;j<9;j++){const w=q*1.35-j*.035,x=w-.035;if(x<0||w>1)continue;const h=w=>a.clone().lerp(b,w).add(V(0,w*(1-w)*150,0)),e=1.7*(1-j/10);beam(h(w),h(x),1.5-j*.10,e,e*.97,e*.86)}}}
let dsk={};
/* One main sound per part: wind in the desert, the antlion in its pit, falling sand, thousands of feet in the mound, and then the fight */
function desertSounds(dt){const K=VOL,s=mod(S.s),race9=race.mode=='race',{ac}=snd,set=snd.set;
 if(!snd.feet){const n=ac.sampleRate*3|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<1500;i++){const p=Math.random()*n|0,v=(.2+.8*Math.random()**3),l=ac.sampleRate*(.002+.004*Math.random())|0;for(let j=0;j<l*4;j++)d[(p+j)%n]+=(Math.random()*2-1)*v*Math.exp(-j/l)}
  const lp=(buf,type,f,q,to)=>{const o=ac.createBufferSource(),e=ac.createBiquadFilter(),g=snd.gain(0,to);o.buffer=buf;o.loop=true;e.type=type;e.frequency.value=f;e.Q.value=q;o.connect(e);e.connect(g);o.start();return{g:g.gain,f:e.frequency}};snd.feet=lp(b,'bandpass',1150,.5,mapOut('mixer'));snd.crawl=lp(b,'lowpass',420,.6,mapOut('mixer'));snd.desert=lp(snd.noise,'bandpass',380,.9,mapOut('mixer'));snd.pour=lp(snd.noise,'highpass',1500,.3,mapOut('mixer'))}
 const on=race9&&!S.dead?1:0,sw=time;set(snd.desert.g,on*.75*ss(K.water+250,K.dune,s)*(1-ss(K.edge-60,K.edge+260,s))*(.7+.3*Math.sin(sw*.9)),.3);set(snd.desert.f,360+140*Math.sin(sw*.55)+70*Math.sin(sw*1.7),.3);
 set(snd.pour.g,on*.14*ss(K.fall-90,K.fall+40,s)*(1-ss(K.fall+150,K.down,s)),.12);
 const cr=on*ss(K.mound-40,K.mound+260,s)*(1-ss(K.gate-40,K.gate+260,s)),q=.75+.25*Math.sin(sw*2.3)*Math.sin(sw*1.1);set(snd.feet.g,cr*q*.15,.4);set(snd.crawl.g,cr*q*.22,.4);
 bugSounds(dt,on);
 if(!race9){dsk={};return}if(S.dead)return;const once=(x,n,k)=>{if(s>=x&&s<x+260&&dsk[k]!==S.lap){dsk[k]=S.lap;sfx(n)}};
 DES.thr.forEach((q,i)=>{once(q.s-450,'fling','f'+i);once(q.s-72,'spatter','p'+i)});once(K.bite-100,'snap','b');once(K.fall-234,'snap','n1');once(K.fall-110,'snap','n2');once(K.fall+6,'snap','sn');{const x=K.qn.x;if(s>K.queen-260&&s<K.queen+330)for(const[a,n,k]of[[44,'snap','q1']])if(x>=a&&x<a+260&&dsk[k]!==S.lap){dsk[k]=S.lap;sfx(n)}}
 if(s>K.top&&s<K.gate+430&&(dsk.c=(dsk.c||0)-dt)<=0){dsk.c=.45+Math.random()*.55;sfx('clash')}}
return{name:'Swarm',text:'From an oasis into the dunes, down an antlion\'s pit, and straight through a termite mound at war.',start:[0,60,0],path:intoSwarm,strip:27,
 corners:[[0,0,60,150,19]],startWide:[[0,22],[60,22],[420,18]],loops:{},loopCorner:{},rolls:[],spins:[],
 jumps:[['water',90,140,50,3,6,1.1],['dune',120,130,50,3,6,1.1],['fall',0,'down',45,3,8,4,'launch'],['gate',20,430,80,8,18,2.4]],air:[],
 look:{sun:[.50,.20,.84],h:[[.60,.36,.26],[2.0,.95,.36],[.20,.30,.38],[.85,.55,.36],[.035,.13,.26],[2.2,1.2,.42]],light:[.82,1.35,1.85],amb:[1.7,1.5,1.45],rails:[[.30,1.25,2.1],[1.9,1.30,.08]],gate:[2.9,2.4,1.7],rays:[1,.72,.42],dust:[1.5,1.0,.55]},
 icon:['#f2c14a','<path d="M9 2L3 21.500M15 2l6 19.500M12 3.500c0 3-2.500 2.500-1.500 4.500s4.500 1.500 4 4-6.500 1.500-6.500 4 6 1.500 8 3.500"/>'],
 music:{key:27,keys:3},
 // [mark, metres, half width]
 widths:[['fungus',-60,24],['fungus',110,37],['t1',-170,37],['t1',10,11],['nursery',-10,11],['nursery',130,31],['t2',-130,31],['t2',90,17],['queen',-300,15],['queen',-60,15],['queen',130,30],['nest',-60,29],['shaft',-60,19]],
 flow,
 // how far the road leans in a bend
 lean:after=>{const nu=[after('nursery',0),after('t2',0)]; // the nursery is one big banked bend
 const lean9=w=>Math.min(1,(20/w)**1.5)*(1-.55*ss(17,12,w)),thin=[[after('t1',-170),after('t1',10),37,11],[after('nursery',-10),after('nursery',130),11,31]],lean=(s,w)=>{for(const[a,b,u,v]of thin)if(s>a&&s<b)return mix(lean9(u),lean9(v),ss(a,b,s));return lean9(w)}; // where a room narrows into a tunnel it goes straight from the one lean to the other
  return(bank,s,w)=>bank*lean(s,w)*(1+.35*ss(nu[0],nu[0]+160,s)*(1-ss(nu[1]-160,nu[1],s)))},
 noPad:(c,after)=>PADS.some(p=>Math.abs(p-c)<300)||['t1','t2'].some((k,n)=>c>after(k,-320)&&c<after(['nursery','queen'][n],30)),
 places:({after,atPoint,marks,from})=>{const{cork,...rest}=marks,K=spots(rest,after);const[i0,Q]=cork,X=Q.map((_,i)=>atPoint(from[0]+i0+i));K.cork={a:X[0],b:X.at(-1),at:s=>{let i=0;while(i<X.length-2&&s>=X[i+1])i++;const w=clamp((s-X[i])/(X[i+1]-X[i]),0,1),m=k=>mix(Q[i][k],Q[i+1][k],w);return{c:V(m(0),m(1)+D.start[1]*0,m(2)),r:m(3),f:m(4),h:m(5),w:m(6)}}};return K},
 blocks:false,
 build:raiseDesert,
 ground:false,
 leave(){OWN.uWh.value=0;if(snd?.feet){const B=snd.bugs;for(const v of[snd.feet,snd.crawl,snd.desert,snd.pour,...B?[B.seethe,B.buzz,B.hiss,B.army]:[]])snd.set(v.g,0,.2)}},
 // the camera looks round at the queen
 turn(){const q=mod(S.s),K=VOL;cam.rotateY(.24*ss(K.queen+270,K.queen+430,q)*(1-ss(K.nest-150,K.nest+40,q)))},
 light:desert,
 sharp:clear9,
 indoors:()=>OWN.uWh.value,
 flight(c){
  // the shaft down into the mound has walls
  if(c.air.launch&&Math.abs(c.u)>47&&cell(c.s).p.y<cell(VOL.fall).p.y-12){missed(c);if(c===S){S.killer=S.killer.replace('threw you off the track','threw you into the wall').replace('You missed the landing','You hit the wall');S.why='You hit the wall of the shaft. Stay in the middle while you fall.'}return true}
 },
 draw:drawDesert,
 sound:desertSounds,
 sfx:{
 slide:o=>{for(const[w,v]of[[0,.50],[.12,.80],[.30,.72],[.55,.58]])burst(o,'lowpass',420,120,.5,1.5,v,w);burst(o,'bandpass',1500,500,.4,1.6,.15,.15)},
 fling:o=>{burst(o,'lowpass',260,900,.7,.5,1.1);burst(o,'bandpass',900,2600,.7,.55,.45,.12)},
 spatter:o=>{burst(o,'lowpass',420,70,.7,.45,1.5);burst(o,'highpass',1800,3600,.4,.8,.5,.03)},
 clash:o=>{const f=.8+Math.random()*.5;burst(o,'bandpass',2100*f,700*f,2.2,.09,1.1);burst(o,'lowpass',900,120,.8,.13,.9,.02);if(Math.random()<.45)tone(o,'sawtooth',(620+Math.random()*300),260,.16,.10)},
 snap:o=>{burst(o,'lowpass',2600,120,.8,.22,1.7);tone(o,'triangle',420,70,.13,1.1);tone(o,'sine',90,30,.5,1.3)}},
 calls:{snap:{}},
 glsl:PIECES,uniforms:OWN}
})());
