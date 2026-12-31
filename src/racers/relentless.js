/* ---------- The Relentless: burns itself up, pulls itself into the pack, and blasts part of its health back ---------- */
{const REACH=180,HOOKCD=12,PULLS=110,BREAK=12,LONGEST=3.5, // hook: how far it grabs, seconds to recharge, metres per second faster than the other, metres from the other where it breaks off, longest pull in seconds
 WIDE=35,HARM=20,PULSECD=10,JAM=2,CHARGE=.35, // discharge: metres, damage, seconds to recharge, seconds that systems are jammed, seconds before it goes off
 NEED=300/7,GIVE=.5;                          // its battery: lost health it needs before it can go off (three of the seven lights), the part of it that you get back
// all health that is lost, in whatever way, goes into the battery
const store=c=>{c.bat=(c.bat||0)+Math.max(0,(c.hp0??c.hp)-c.hp);c.hp0=c.hp};
// electricity from a to b: a jagged line that keeps its shape for a moment and then jumps
const arc=(a,b,n,wide,seed,r=.07)=>{const r1=i=>{const x=Math.sin((i+seed*17.3+Math.floor(time*14)*7.1)*12.9898)*43758.5453;return x-Math.floor(x)-.5};let p=a;for(let i=1;i<=n;i++){const q=a.clone().lerp(b,i/n);if(i<n){q.x+=r1(i)*wide;q.y+=r1(i+50)*wide;q.z+=r1(i+90)*wide}beam(p,q,r,2.5,11,5);p=q}};
/* Its ship. The head of a chameleon with its crest, the long body and fin of an eel, and a frill of six plates that lie flat along the neck. When the battery fills they come loose, fan out and float around it. All places are [right, up, back] in metres */
const SIZE=[1.15,1.15,1.1]; // how much bigger the ship is than the measures below: wide, high, long
const RISE=.2; // and how much higher it flies, so the lowest plates stay off the road
const MID=.45,NECK=-2.2,ROOT=.75,LIE=.15, // where the plates start: how far back, how far from the middle, and how far they stand out when the battery is empty
 LONG=[2.0,3.1,1.5],TURN=[1.05,.55,-.5],OFF=[.7,.7,.4], // the plates from top to bottom: how long, at what angle around the neck, and how far they float off
 // a point on plate i with the frill open by e: f along the plate, w across it, h above it. The same as in the shader of the ship
 blade=(i,f,e,w=0,h=0)=>{const n=i>>1,s=i%2?1:-1,a=TURN[n],t=LIE+e*1.12,L=f*LONG[n],o=ROOT+OFF[n]*e+L*Math.sin(t)+h*Math.cos(t),z=NECK+L*Math.cos(t)-h*Math.sin(t);return[s*(Math.cos(a)*o-Math.sin(a)*w),MID+Math.sin(a)*o+Math.cos(a)*w,z]};
const eel=engines=>({tri,sec,loft,piece})=>{const quad=(a,b,c,d,m)=>{tri(a,b,c,m);tri(b,d,c,m)};
 // the frill: dark on the outside, the driver's colour on the inside, which shows when it opens. A vein of electricity runs along the middle
 const EDGE=[[0,.06],[.12,.24],[.35,.46],[.55,.62],[.58,.44],[.78,.40],[.81,.24],[1,0]];
 for(let i=0;i<6;i++){piece(i);const p=(q,m,h)=>blade(i,q[0],0,q[1]*m,h);
  for(let n=0;n<EDGE.length-1;n++){const a=EDGE[n],b=EDGE[n+1],H=q=>.12*Math.min(1,q[0]*6)*(1-q[0]*.8)+.02,v=q=>[q[0],Math.min(.07,q[1])];
   for(const m of[-1,1]){quad([...p([a[0],0],m,H(a))],p(a,m,.02),p([b[0],0],m,H(b)),p(b,m,.02),14);quad(p(v(a),m,-.05),p(a,m,-.02),p(v(b),m,-.05),p(b,m,-.02),15);quad(p(a,m,.02),p(a,m,-.02),p(b,m,.02),p(b,m,-.02),4)}
   quad(p(v(a),-1,-.055),p(v(a),1,-.055),p(v(b),-1,-.055),p(v(b),1,-.055),11)}}
 // the head, in two halves. Per row: how far back, half as wide, then the height of the crest, of the foot of the crest, of the cheek and of the jaw
 const HEAD=[[-6.1,.03,.03,.02,-.02,-.04],[-5.1,.42,.24,.19,-.02,-.17],[-4.2,.76,.50,.36,.02,-.30],[-3.4,1.0,.84,.48,.05,-.38],[-2.6,1.14,1.18,.54,.08,-.40],[-1.9,.82,1.44,.54,.08,-.38]];
 for(const s of[-1,1]){piece(s<0?6:7);const row=([z,w,t,m,c,b])=>[[0,t,z],[w*.42,m,z],[w,c,z],[w*.62,b,z],[0,b-.04,z]].map(q=>[q[0]*s,q[1]+MID,q[2]]);
  for(let i=0;i<HEAD.length-1;i++){const a=row(HEAD[i]),b=row(HEAD[i+1]);for(let j=0;j<4;j++)quad(a[j],a[j+1],b[j],b[j+1],j==0||i==0?4:14);quad(a[0],a[4],b[0],b[4],12)}
  // the crest runs out into a point at the back, and so do the cheeks
  const e=row(HEAD[5]),P=[0,MID+1.68,-1.0],Q=[0,MID+.60,-1.5];tri(e[0],e[1],P,4);tri(e[1],Q,P,4);
  const c=row(HEAD[4]),B=[s*1.5,MID+.12,-1.5];tri(c[2],B,e[1],4);tri(c[2],B,e[3],14);tri(e[1],B,e[3],14);}
 // the tongue lies folded up in the head. It ends in a thick sticky tip
 piece(28);{const N=20,R=t=>t<.86?mix(.36,.27,t/.86):.27+.46*Math.sin((t-.86)/.14*2.6),ring=(t,j)=>{const a=j/8*6.28319;return[Math.cos(a)*R(t),MID+Math.sin(a)*R(t),-2.9-1.4*t]};
  for(let i=0;i<N;i++)for(let j=0;j<8;j++){const a=i<14?i/14*.86:.86+(i-14)/6*.14,b=i<13?(i+1)/14*.86:.86+(i-13)/6*.14,A=[a,0,0],B=[b,0,0],m=i<14?13:4;tri(ring(a,j),ring(a,j+1),ring(b,j),m,[A,A,B]);tri(ring(a,j+1),ring(b,j+1),ring(b,j),m,[A,B,B])}
  for(let j=0;j<8;j++)tri(ring(1,j),ring(1,j+1),[0,MID,-4.42],4,[[1,0,0],[1,0,0],[1,0,0]])}
 piece();
 // the body: one long line that gets flatter towards the tip, like an eel, with a fin above and below that meet there. Electricity runs along the sides and over the back
 {const line=[],N=34;for(let i=0;i<=N;i++){const k=i/N;line.push({o:[0,MID,-2.5+6.6*k],side:[1,0,0],up:[0,1,0],w:mix(.80,.04,k**.8),h:mix(.76,.10,k**.95),fin:.56*Math.min(1,k/.2)*Math.min(1,(1-k)/.35)**.7,low:.40*clamp((k-.38)/.25,0,1)*Math.min(1,(1-k)/.35)**.7})}
  const at=(q,a,b)=>q.o.map((v,i)=>v+q.side[i]*a+q.up[i]*b),ring=(q,j)=>{const a=j/8*6.28319+.3927;return at(q,Math.cos(a)*q.w,Math.sin(a)*q.h)};
  for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1];for(let j=0;j<8;j++)quad(ring(a,j),ring(a,j+1),ring(b,j),ring(b,j+1),j<4&&j!=1||j==7?11:14);
   for(const s of[-1,1]){quad(at(a,s*.06,a.h*.85),at(a,0,a.h*.9+a.fin),at(b,s*.06,b.h*.85),at(b,0,b.h*.9+b.fin),15);if(a.low+b.low>0)quad(at(a,s*.05,-a.h*.85),at(a,0,-a.h*.9-a.low),at(b,s*.05,-b.h*.85),at(b,0,-b.h*.9-b.low),15)}}
  const e=line[line.length-1];for(let j=1;j<7;j++)tri(ring(e,0),ring(e,j),ring(e,j+1),4)}
 return{...engines({tri,quad,sec,loft,piece}),spread:1,rest:.1,flex:.7,size:SIZE,rise:RISE,nose:[0,MID,-4.3],blade}};
// The engines sit at the back of the head, where its cheeks end in a point. They belong to the head, so the frill opens freely around them
const cheeks=({sec,loft,piece})=>{const Y=MID+.11,X=1.5;
  for(const s of[-1,1]){piece(s<0?6:7);const c=(z,x,w,h)=>sec(z,w,h,-h,.6,s*x,Y);
   loft([c(-3.2,.84,.05,.04),c(-2.4,1.18,.13,.11),c(-1.6,1.47,.20,.17),c(-1.2,X,.21,.17)],14);loft([c(-1.2,X,.20,.155),c(-.9,X,.185,.14)],2);loft([c(-.9,X,.15,.11),c(-.88,X,.15,.11)],3)}
  piece();return{flames:[{a:[X,Y,-.9],w:.2,h:.15,l:1.3}],pods:[-2.4,-.9,X,Y],tip:[1.68,Y,-1]}};
// its scene in the menu: it charges up, launches itself away and leaves its lightning behind
const show={time:4.300,at(t,s){const T=1.350,k=t-T,u=clamp((t-2.950)/1.250,0,1),pull=ss(.75,1.250,t),zap=k<0?0:1-ss(.7,1.500,k);return{lamp:k<0?1-.80*ss(.1,.9,t):.20+.80*ss(.6,1.500,k),ring:k<0?1-.7*ss(.1,.9,t):.30+.70*ss(.8,1.500,k)+zap*(.7+.5*Math.sin(t*33)),boost:k<0?.6*pull:1-ss(.5,1,u),bat:k<0?100*ss(.1,1.150,t):100*ss(.55,1,u),
  go:k<0?-1.300*pull:t<2.950?-1.300+54*(k/.38)**1.700:-40*(1-u)**3,y:k<0?.03*pull*Math.sin(t*63):0,
  draw(beam){if(!zap)return;const rnd=n=>{const x=Math.sin(n*127.1+3.7)*43758.500;return x-Math.floor(x)};for(let i=0;i<5;i++){const n=Math.floor(t*(8+i)+i*.4)*7.300+i*31,f0=-3.500+i*2.600+rnd(n+1)*2,len=4+4*rnd(n+2),v=zap*(.35+.65*rnd(n+3)),r=(rnd(n+4)-.5)*4,h=-.9+rnd(n+5)*1.800;if(f0>52*k/.38)continue;
   // jagged and thin, and it leaves the ends dim
   let a=[r,h,f0];for(let j=1;j<=9;j++){const m=Math.sin(j/9*Math.PI),b=[r+(rnd(n+j+10)-.5)*2*m,h+(rnd(n+j+20)-.5)*1.900*m,f0+len*(j+(rnd(n+j+30)-.5)*.6)/9];beam(a,b,.040,[1,6.500,3.400],v*(.3+.7*m),v*(.3+.7*Math.sin((j-1)/9*Math.PI)));a=b}}}}}};
racer('relentless',{show,icon:['#2bff88','<circle cx="12" cy="4.500" r="2"/><path d="M12 6.500V21M12 19c-4.500 0-7.500-2.800-7.500-7.500l-2 3.500M4.500 11.500l3.200 2.500M12 19c4.500 0 7.500-2.800 7.500-7.500l2 3.500M19.500 11.500L16.300 14"/>'],hull:eel(cheeks),name:'The Relentless',text:'Stores all health it burns or loses, and blasts part of it back. Hooks past whoever is in front.',items:{
// what the menu shows of it: the hook shoots out of view, holds on to something, and the ship goes after it
hook:{demo:{time:3.500,at(t,s){const A=.40,T=.78,B=1.900,go=dash(t,T,B),z=4.400,tip=go+z+70*clamp((t-A)/.20,0,1),v=t<A?0:1-ss(T+.15,T+.55,t),u=clamp((t-B)/1.250,0,1);return{go,open:t>A-.12&&t<T+.6,boost:t<T?0:t<B?1:1-ss(.3,1,u),ring:1+1.200*(t<T?0:Math.exp(-(t-T)*6)),
 // a thin cable of lightning, tight as soon as it holds
 draw(beam){if(!v)return;const y=s.ship.hull.nose[1]*SIZE[1],n=Math.floor(t*24),L=Math.min(tip,34)-go-z;if(L<=0)return;for(let c=0;c<2;c++){const r=i=>{const x=Math.sin((n*31+i+c*57)*127.100)*43758.500;return x-Math.floor(x)-.5},w=(c?1.100:.45)*(t<T-.12?1:.5),N=18;let a=[0,y,go+z];for(let j=1;j<=N;j++){const e=j<N?w:0,b=[r(j)*e,y+r(j+40)*e,go+z+L*(j+(j<N?r(j+80)*.6:0))/N];beam(a,b,c?.022:.050,[1,6.500,3.400],v*(c?.6:1));a=b}}}}}},name:'Grappling hook',icon:'M11 2h2v13.5c2.500-.5 4-2.500 4-4.500h-2l3.500-5L22 11h-2a8 8 0 0 1-16 0H2l3.500-5L9 11H7c0 2 1.500 4 4 4.500z',text:'Pulls you towards the racer in front of you. It breaks off when you get there, and you keep your speed.',lock:REACH,
 state:{hook:null,hookT:0,zip:0},off:{hook:null},ready:c=>c.hookT<=0,
 use(c){const o=c===S?target(c,this):findLock(c,REACH);if(c.jam>0||c.hookT>0||!o||wrap(o.s-c.s)<18){if(c===S&&!c.hook)say(c.hookT>0?'Hook is recharging':o?'Too close to hook':'Nobody to hook');return}c.hook={o,t:0};c.hookT=HOOKCD;NET.ev(4,c.id,o.id);sfx('hook',c);if(o===S)say(c.name+' hooked onto you')},
 // zip: for a moment afterwards you don't get stuck behind anyone
 tick(c,dt){c.hookT=Math.max(0,c.hookT-dt);c.zip-=dt;const h=c.hook;if(!h)return;const o=h.o,d=wrap(o.s-c.s);h.t+=dt;c.zip=1.5;
  if(o.dead||o.fin||c.fin||d<BREAK||d>REACH+60||h.t>LONGEST){c.hook=null;return}
  c.v=Math.max(c.v,c.v+(o.v+PULLS-c.v)*Math.min(1,dt*6));c.u+=clamp((o.u-c.u)*1.4,-16,16)*dt},
 hud:c=>[c.hook?'Pulling':c.hookT>0?c.hookT.toFixed(1)+' s':'Ready',1-c.hookT/HOOKCD],
 bot:(c,see)=>c.hookT<=0&&c.jam<=0&&see.ahead&&see.gap>40&&Math.random()<.015-see.q*.003,
 draw(c,{pos,rr,up:u,fw},dt){const H=c.grp.hull,on=c.hook&&c.hook.o.P;
  // the hook is a tongue: the head opens, it shoots out, sticks to the other ship and snaps back
  if(H.nose){if(on)c.stuck=c.hook.o;const o=c.stuck;c.tongue=clamp((c.tongue||0)+(on?dt/.10:-dt/.16),0,1);const D=c.grp.userData.uDart.value;if(!o||!o.P||c.tongue<=0){c.stuck=null;D.set(0,0,0);return}
   const z=H.nose[2]*SIZE[2],a=pos.clone().addScaledVector(u,H.nose[1]*SIZE[1]+RISE).addScaledVector(fw,-z),v=o.P.pos.clone().addScaledVector(o.P.fw,-3).addScaledVector(o.P.up,.6).sub(a).multiplyScalar(c.tongue),e=a.clone().add(v);D.set(v.dot(rr)/SIZE[0],v.dot(u)/SIZE[1],-v.dot(fw)/SIZE[2]);
   if(o===S)a.sub(e).clampLength(0,6).add(e); // only the last bit when it holds you: the rest would run through your view
   arc(a,e,10,.9,3,.05);return}
  if(!on)return;const e=c.hook.o.P.pos,a=pos.clone().addScaledVector(fw,3.5);beam(a,e,.16,1.5,6,2.2);for(let i=0;i<3;i++){const k=(time*2.2+i/3)%1,b=e.clone().lerp(a,k);beam(b,e.clone().lerp(a,Math.min(1,k+.05)),.42,3,9,4)}bubble(e,5.2,.3,1.6,.6,1)}},
// it is full, lets go of everything, and slowly charges again
pulse:{demo:{time:4.400,at(t,s){const A=.7,T=A+CHARGE,k=t-T,q=clamp(k/.6,0,1);return{bat:t<A?100:100*ss(2.200,3.900,t),chg:t>A&&k<0?-k:0,ring:k<0?1-.7*ss(A,T,t):.15+.85*ss(1.200,3,k)+3*Math.exp(-k*7),y:k<0?-.25*ss(A,T,t):.7*Math.exp(-k*4)*Math.sin(Math.min(k*9,3.140)),
 draw(beam){if(k>0&&q<1){const R=3+(WIDE-1)*(1-(1-q)**2),e=(1-q)**1.500;for(let j=0;j<3;j++){const d=R-j*2.400;if(d<2)continue;let a=null;for(let i=0;i<=48;i++){const w=i/48*6.2832,b=[Math.cos(w)*d,-.8+j*.3,Math.sin(w)*d];if(a)beam(a,b,.17-j*.045,[.7,4.600,1.700],e);a=b}}}
  // lightning between its plates while it is full
  const H=s.ship.hull,v=t<T?1:0;if(v&&!calm)for(let j=0;j<6;j++){const n=Math.floor(t*(6+j*.7)+j*.37),r=x=>{const y=Math.sin(n*12.990+j*78.200+x*37.700)*43758.500;return y-Math.floor(y)};if(r(0)>.75)continue;const at=([x,y,z])=>[x*SIZE[0],y*SIZE[1],-z*SIZE[2]],m=Math.floor(r(1)*4),A0=at(H.blade(m,.3+.6*r(2),s.c.spread||0)),B0=at(H.blade(m+2,.3+.6*r(3),s.c.spread||0));let a=A0;for(let i=1;i<=6;i++){const b=A0.map((x,g)=>mix(x,B0[g],i/6)+(i<6?(r(i*3+g+5)-.5)*.5:0));beam(a,b,.03,[1,6.500,3.400],1);a=b}}}}}},name:'Discharge',icon:'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM11 0h2v3h-2zM11 21h2v3h-2zM0 11h3v2H0zM21 11h3v2h-3z',text:'All health you lose is stored in your ship. Let it go: it knocks away everyone within '+WIDE+' m, jams them for '+JAM+' seconds, and gives you '+GIVE*100+'% of that health back. Needs '+Math.round(NEED)+' lost health.',
 CHARGE,WIDE,PULSECD,jamproof:true,state:{pulse:0,chg:0,bat:0,back:0,hp0:100},off:{},ready:c=>c.pulse<=0&&c.bat>=NEED,
 use(c){if(c.chg>0)return;if(!this.ready(c)){if(c===S)say(c.pulse>0?'Discharge is recharging':'Not enough lost health');return}c.pulse=PULSECD;c.back=c.bat*GIVE;c.bat=0;c.chg=CHARGE;sfx('charge',c)},
 tick(c,dt){c.pulse=Math.max(0,c.pulse-dt);store(c);if(c.chg>0&&(c.chg-=dt)<=0){c.chg=0;this.blast(c);const was=c.hp;c.hp=c.hp0=Math.min(100,c.hp+c.back);if(c===S)say('+'+Math.round(c.hp-was)+' health')}},
 // someone else's ship: its battery follows from the health it sends
 ghost(c,dt){c.pulse=Math.max(0,c.pulse-dt);c.chg=Math.max(0,c.chg-dt);if(c.dead||c.chg>0){c.bat=0;c.hp0=c.hp}else store(c)},
 // a ring around the ship: throws everyone nearby aside, goes straight through shields and sends rockets off course
 blast(c){if(!c.net)NET.ev(1,c.id);rings.push({c,t:0,wide:WIDE});c.shake=Math.max(c.shake,.6);sfx('pulse',c);
  for(const o of cars){if(o===c||o.dead||o.fin||o.inv>0)continue;const ds=wrap(o.s-c.s),du=o.u-c.u,d=Math.hypot(ds,du);if(d>WIDE||o.waveT>race.t)continue;o.waveT=race.t+4;if(o.net){c.hitT=.18;if(c===S)sfx('tick');continue}
   const side=Math.abs(du)<1?(Math.random()<.5?-1:1):Math.sign(du),k=1-d/WIDE*.5;hurt(o,HARM,c,'Shockwave',{raw:true,throws:true});if(o.dead)continue;o.yaw=clamp(o.yaw+side*.6*k,-.65,.65);switchOff(o);o.jam=JAM;o.bo=false;if(o===S){say('Systems jammed by '+c.name);sfx('jam')}o.v*=1-.14*k;o.shake=Math.max(o.shake,.9)}
  for(const q of shots)if(q.k=='r'&&q.by!==c&&!q.dud&&Math.hypot(wrap(q.s-c.s),q.u-c.u)<WIDE+12){q.dud=true;q.lock=q.tg=null;q.yaw=(q.u<c.u?-1:1)*.7;q.life=.45;if(c===S)say('Rocket deflected')}},
 hud:c=>[c.pulse>0?c.pulse.toFixed(1)+' s':c.bat>=NEED?'+'+Math.round(c.bat*GIVE)+' health':Math.round(c.bat)+' of '+Math.round(NEED)+' lost',c.pulse>0?1-c.pulse/PULSECD:Math.min(1,c.bat/NEED)],
 // a bot saves it for when it needs it. With both items used as often as possible it would win nearly every race
 bot(c,see){return this.ready(c)&&(see.homing&&Math.random()<.7-see.q*.15||c.hp<40&&Math.random()<.4)},
 draw(c,{pos,rr,up:u,fw}){if(c.chg>0){const k=c.chg/CHARGE;bubble(pos,3+k*7,.12,1.1,.35,1)}
  // electricity jumps between the loose pieces of the ship: a spark now and then at first, and wild when it can go off
  const H=c.grp.hull,k=chargeOf(c);if(!H.blade||k<.08||c.chg>0||calm)return;const e=c.spread||0,n=this.ready(c)?8:3,at=(x,y,z)=>pos.clone().addScaledVector(rr,x*SIZE[0]).addScaledVector(u,y*SIZE[1]+RISE).addScaledVector(fw,-z*SIZE[2]);
  for(let j=0;j<n;j++){const f=time*(5+j*.7)+j*.37,i=Math.floor(f),r=q=>{const x=Math.sin(i*12.9898+j*78.233+q*37.719+c.id*4.1)*43758.5453;return x-Math.floor(x)};if(f-i>.7||r(0)>.25+k)continue;
   // from one plate of the frill to the next, or from the neck to a plate
   const[b,b2]=[[0,2],[1,3],[2,4],[3,5],[0,1]][Math.floor(r(1)*5)],f1=mix(.2,1,Math.sqrt(r(2))),f2=clamp(f1+(r(3)-.5)*.5,.15,1);arc(j%3==2?at(0,H.nose[1]+.2,-1.6):at(...H.blade(b,f1,e)),at(...H.blade(b2,f2,e)),7,.18+e*.35,i+j*9,.022+.014*k)}}}}})}
