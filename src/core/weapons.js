/* ---------- Weapons. Shots live in track space: s along the track, u across it ---------- */
const WEAPONS={gun:{name:'Machine gun',icon:'M2 9h12V6h4v3h4v4H10l-2 5H4l1-5H2z'},rocket:{name:'Rocket',icon:'M3 10h11c4 0 6 1 8 2-2 1-4 2-8 2H3l-2 3V7z'},pulse:{name:'Shockwave',icon:'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM11 0h2v3h-2zM11 21h2v3h-2zM0 11h3v2H0zM21 11h3v2h-3z'},shield:{name:'Magnet shield',icon:'M5 3h5v9a2 2 0 0 0 4 0V3h5v9a7 7 0 0 1-14 0z'},repair:{name:'Repair',icon:'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z'},hook:{name:'Grappling hook',icon:'M11 2h2v13.5c2.500-.5 4-2.500 4-4.500h-2l3.500-5L22 11h-2a8 8 0 0 1-16 0H2l3.500-5L9 11H7c0 2 1.500 4 4 4.500z'},turbo:{name:'Turbo',icon:'M3 4l8 8-8 8V4zm9 0l9 8-9 8V4z'}},SLOTS=3;
const HEAL=15,HOOKM=150,HOOKCD=10,TURBO=3,TURBOCD=20,BAR=65,MAXBULLETS=18;
const FUSE=1,STRIKE=28,DMG={b:5,r:70},PULSE=35,PULSEDMG=25,CHARGE=.35,PULSECD=7,JAM=2,UNLOCK=10,MAXARMOUR=30,PULL=18,HOLD=2.5,RECHARGE=14;
let armed=true,myLoad=['gun','rocket','shield'],shots=[],rings=[],booms=[],bits=[],mouse=false,launchReq=false,feed=['',0];
const arm=(c,load)=>Object.assign(c,{hp:100,quiet:9,dead:0,inv:0,load,sel:0,gunT:0,side:1,rock:0,pulse:0,chg:0,rep:false,hook:null,hookT:0,turbo:0,turboT:0,waveT:0,foes:new Map(),dmg:[],whyT:0,sore:0,jam:0,repT:0,tb:0,full:0,mag:1,magOn:false,armour:[],kills:0,think:Math.random(),trig:false,was:false,hitT:0,shock:0});
const cell=x=>at(Math.round((((x%L)+L)%L)/L*N));function wpos(x,u,h){const f=frame(x);return f.p.addScaledVector(f.r,u).addScaledVector(f.u,h)}
const say=t=>{feed=[t,2.6]};
function boom(x,u,size,col,h=0){sfx('boom',{s:x,u},size);booms.push({p:wpos(x,u,h+1.4),t:0,size,col});for(let i=0;i<size*2.2;i++)bits.push({p:wpos(x,u,h+1.4),v:V(Math.random()-.5,Math.random()-.3,Math.random()-.5).multiplyScalar(size*9),l:.4+Math.random()*.5,col})}
// what wore you down since you were last at full health, for the message after you are destroyed
function whyDead(){const g=new Map();for(const x of S.dmg){const o=g.get(x.k)||{d:0,by:new Set()};o.d+=x.d;if(x.by)o.by.add(x.by.name);g.set(x.k,o)}
 return[...g].sort((a,b)=>b[1].d-a[1].d).map(([k,o])=>k+' '+Math.round(o.d)+(o.by.size?' ('+[...o.by].slice(0,3).join(', ')+(o.by.size>3?' and others':'')+')':'')).join(', ')}
function felt(d,by,k){S.dmg.push({k,d,by});if(!by)return;const ds=wrap(by.s-S.s),du=by.u-S.u,side=Math.abs(du)>Math.abs(ds)*.6;S.sore=Math.min(1,(S.sore||0)*.6+.35+d/90);$('sore').style.setProperty('--x',(side?(du>0?100:0):50+clamp(du*2,-25,25))+'%');$('sore').style.setProperty('--y',(side?60:ds>0?0:100)+'%')}
function hurt(c,d,by,big,raw,gun){if(c.dead||c.inv>0||c.fin)return;
 if(c.net){if(by)by.hitT=.18;if(by===S)sfx('tick');return} // someone else's ship: their own computer decides
 // armour first: each caught item blocks its own damage once. Take the smallest one that is enough
 while(!raw&&d>0&&c.armour.length){c.armour.sort((a,b)=>a.v-b.v);let i=c.armour.findIndex(a=>a.v>=d);if(i<0)i=c.armour.length-1;d-=c.armour[i].v;c.armour.splice(i,1);c.shock=.25}
 if(by)by.hitT=.18;if(by===S)sfx('tick');if(c===S)sfx(d<=0?'clang':'hit');if(d<=0)return;
 if(by){c.foes.set(by,race.t);if(c.air||raw||big)c.thrown={by,t:race.t}}if(c===S)felt(Math.min(d,c.hp),by,raw?'Shockwave':big?'Rocket':gun?'Machine gun':'Rocket blast');
 c.hp-=d;c.quiet=0;if(big){if(!c.air){c.v*=.72;c.yaw+=(Math.random()-.5)*.3} /* in the air you keep your line and your speed, or you would fall short of the landing */c.shake=Math.max(c.shake,.9)}else c.shake=Math.max(c.shake,.12);
 if(c.hp<=0)destroy(c,by)}
function destroy(c,by){NET.ev(3,c.id,by?by.id:-1);if(c===S){S.why=whyDead();S.whyT=5;S.killer=by?'Destroyed by '+by.name:'You overboosted';S.dmg=[]}boom(c.s,c.u,13,[9,3,.7],c.h);Object.assign(c,{hp:0,dead:2.2+(safe(c.s)-c.s)/205,thrown:null,burn:false,blown:false,v:0,boost:0,draft:0,armour:[],magOn:false,trig:false,chg:0,rep:false,hook:null,turbo:0,tb:0,jam:0});if(by){by.kills++;by.en=1;if(by===S){say('You took out '+c.name+'. Boost refilled!');sfx('kill')}}}
function fire(c,k,o={}){const a=o.u??0;if(!o.mute&&!c.net){if(k=='b'){c.gunAt=race.t;c.gunTo=c.lock?c.lock.id:-1}else NET.ev(0,c.id,Math.round(c.s*10),Math.round(c.u*100),Math.round(c.yaw*1000),Math.round(c.v),o.lock?o.lock.id:-1)}if(!o.mute)sfx(k=='b'?'gun':'rocket',c);
 shots.push({k,by:c,s:c.s+6,u:c.u+a,yaw:c.yaw+(o.yaw||0),v:k=='b'?Math.max(c.v,60)+480:Math.max(c.v,120)+25,life:k=='b'?.32:9,h:(o.h??1.4)+c.h,to:o.to,lock:o.lock})}
// where a straight shot from c must point to reach o, including the target's own movement. Shots follow the bend of the track
const leadYaw=(c,o,d,speed)=>(o.u+o.v*Math.sin(o.yaw)*Math.min(.35,d/speed)-c.u)/d;
function findLock(c,range){let best=null,score=1;for(const o of cars){if(o===c||o.dead||o.fin||o.inv>0)continue;const d=wrap(o.s-c.s);if(d<7||d>range)continue;
  const y=leadYaw(c,o,d,480),off=Math.abs(y-c.yaw)/(.13+4/d)+d/range*.35-(c.lock===o?.25:0);if(off<score){score=off;best=o}}return best}
// everything that circles the ship is fired at whoever is behind you, all at once
function launch(c,aim){const n=c.armour.length,to=!n?null:aim===undefined?findBack(c):aim;if(!n)return;if(!c.net){const b=c.armour.filter(a=>a.k=='b').length;NET.ev(2,c.id,b,n-b,to?to.id:-1)}c.armour.forEach((a,i)=>fireBack(c,a.k,n>1?i/(n-1)*2-1:0,to));c.armour=[];c.shake=Math.max(c.shake,.35);sfx('launch',c)}
// who to shoot at behind you: close, in line, and rather someone who just hit you
function findBack(c){let best=null,score=1.6;for(const o of cars){if(o===c||o.dead||o.fin||o.inv>0)continue;const d=wrap(c.s-o.s);if(d<7||d>170)continue;const off=Math.abs(o.u-c.u)/14+d/340-(race.t-(c.foes.get(o)??-9)<2.5?.6:0);if(off<score){score=off;best=o}}return best}
// a shot backwards has its own speed along (vs) and across (lat) the track. Bullets fly as fast as forwards, seen from the ship. A rocket drops back and always takes about 1.5 s, so you can react to it
function fireBack(c,k,w,to){const d=to?Math.max(8,wrap(c.s-to.s)):0,u=c.u+w*(k=='b'?3.4:5),t=d/480,q={k,by:c,back:true,s:mod(c.s-6),u,h:c.h+(k=='b'?.7+Math.random()*2:1.4),yaw:0,v:0};
 shots.push(k=='b'?{...q,life:.32,vs:c.v-480,lat:to?(to.u-u+to.v*Math.sin(to.yaw)*t)/t+w*9:w*15,to}:{...q,life:to?5:1.6,vs:Math.max(0,c.v-110),lat:0,lock:to,tg:to,tt:0,cl:clamp((d-11)/1.5,14,85),go:false})}
// what turbo costs in health: nothing with a full bar, 65 with an empty one
const turboCost=c=>c.en>=.99?0:(1-c.en)*BAR,canTurbo=c=>c.turboT<=0&&c.jam<=0&&!c.rep&&c.hp-turboCost(c)>5;
// fire once: repair switches on or off, the hook grabs whoever is locked, turbo trades a full boost bar for speed
function ability(c,w){
 if(w=='repair'){if(c.turbo>0){if(c===S)say('No repair during turbo');return}if(!c.rep&&(c.repT>0||c.jam>0)){if(c===S)say('Repair is jammed');return}if(!c.rep&&c.hp>=100)return;c.rep=!c.rep;sfx(c.rep?'repOn':'repOff',c)}
 if(w=='hook'){const o=c===S?c.lock:findLock(c,HOOKM);if(c.jam>0||c.hookT>0||!o||wrap(o.s-c.s)<18)return;c.hook={o,t:0};c.hookT=HOOKCD;NET.ev(4,c.id,o.id);sfx('hook',c);if(o===S)say(c.name+' hooked onto you')}
 if(w=='turbo'){if(!canTurbo(c)){if(c===S&&!c.turbo)say(c.turboT>0?'Turbo is recharging':c.jam>0?'Systems jammed':c.rep?'Turn off repair first':'Not enough boost and health');return}
  const cost=turboCost(c);if(cost){c.hp-=cost;c.quiet=0}
  c.turbo=TURBO;c.turboT=TURBOCD;c.en=0;c.shake=1;sfx('turbo',c)}}
function abilities(c,dt){c.hookT=Math.max(0,c.hookT-dt);c.jam=Math.max(0,c.jam-dt);c.repT=Math.max(0,c.repT-dt);c.turbo=Math.max(0,c.turbo-dt);c.turboT=Math.max(0,c.turboT-dt);
 if(c.rep){c.hp=Math.min(100,c.hp+HEAL*dt);if(c.hp>=100){c.rep=false;sfx('repOff',c)}}
 const h=c.hook;if(h){const o=h.o,d=wrap(o.s-c.s);h.t+=dt;if(o.dead||o.fin||c.fin||d<13||d>HOOKM+60||h.t>3.5){c.hook=null;if(d<13&&d>0)c.v=Math.min(c.v,o.v+8)}
  else{c.v+=(o.v+clamp((d-11)*2.2,14,110)-c.v)*Math.min(1,dt*6);c.u+=clamp((o.u-c.u)*1.4,-16,16)*dt}}}
// a ring around the ship: throws everyone within 25 m aside, goes straight through shields and sends rockets off course
function pulse(c){if(!c.net)NET.ev(1,c.id);rings.push({c,t:0});c.shake=Math.max(c.shake,.6);sfx('pulse',c);
 for(const o of cars)if(o.hook&&(o.hook.o===c||o===c||Math.hypot(wrap(o.s-c.s),o.u-c.u)<PULSE)){if(o.hook.o===c||o!==c)o.hook=null}
 for(const o of cars){if(o===c||o.dead||o.fin||o.inv>0)continue;const ds=wrap(o.s-c.s),du=o.u-c.u,d=Math.hypot(ds,du);if(d>PULSE||o.waveT>race.t)continue;o.waveT=race.t+4;if(o.net){c.hitT=.18;if(c===S)sfx('tick');continue}
  const side=Math.abs(du)<1?(Math.random()<.5?-1:1):Math.sign(du),k=1-d/PULSE*.5;hurt(o,PULSEDMG,c,false,true);if(o.dead)continue;o.yaw=clamp(o.yaw+side*.6*k,-.65,.65);Object.assign(o,{jam:JAM,rep:false,turbo:0,hook:null,magOn:false,bo:false});if(o===S){say('Systems jammed by '+c.name);sfx('jam')}o.v*=1-.14*k;o.shake=Math.max(o.shake,.9)}
 for(const q of shots)if(q.k=='r'&&q.by!==c&&!q.dud&&Math.hypot(wrap(q.s-c.s),q.u-c.u)<PULSE+12){q.dud=true;q.lock=q.tg=null;q.yaw=(q.u<c.u?-1:1)*.7;q.life=.45;if(c===S)say('Rocket deflected')}}
const chased=o=>!o||shots.some(q=>q.k=='r'&&!q.dud&&q.lock===o),crowded=(o,c)=>{let n=0;for(const[b,t]of o.foes)if(b!==c&&race.t-t<1.2)n++;return n>1};
function botArms(c,dt){c.think-=dt;if(c.think>0)return{fire:c.trig,launch:false};const q=c.sk||0;c.think=.12+q*.11+Math.random()*.15;
 const has=k=>c.load.includes(k),use=k=>{c.sel=c.load.indexOf(k);c.trig=true;if(k!='gun')c.was=false;return{fire:true,launch:false}};let ahead=null,ad=150,close=0;
 for(const o of cars){if(o===c||o.dead||o.fin||o.inv>0)continue;const d=wrap(o.s-c.s);if(d>8&&d<ad&&Math.abs(o.u-c.u)<9){ad=d;ahead=o}if(Math.hypot(d,o.u-c.u)<PULSE*.8)close++}
 const off=ahead?Math.abs(ahead.u-c.u-Math.tan(c.yaw)*ad):99,danger=c.quiet<.6||shots.some(b=>b.tg===c&&Math.abs(wrap(b.s-c.s))<Math.max(30,(b.cl||0))),homing=shots.some(b=>b.tg===c&&Math.abs(wrap(b.s-c.s))<Math.max(34,(b.cl||0)*1.1)-q*3);
 c.trig=false;
 if(c.armour.length>5&&Math.random()<.3-q*.06){const b=findBack(c);if(b&&wrap(c.s-b.s)<130&&Math.abs(b.u-c.u)<7)return{fire:false,launch:true}}
 const flat=()=>[.2,.6,1,1.5,2].every(k=>Math.abs(cell(c.s+c.v*k).kx)<.0032);
 if(has('turbo')&&canTurbo(c)&&(homing||turboCost(c)<(c.hp>80?22:1)&&flat()))return use('turbo');
 if(has('repair')&&!c.rep&&c.repT<=0&&c.jam<=0&&c.hp<65-q*8&&!c.turbo&&Math.random()<.4)return use('repair');
 if(has('hook')&&c.hookT<=0&&c.jam<=0&&!c.turbo&&ahead&&ad>40&&Math.random()<.14-q*.02)return use('hook');
 if(has('pulse')&&c.pulse<=0&&(homing&&Math.random()<.7-q*.15||close&&Math.random()<.05+.05*close-q*.01))return use('pulse');
 if(has('shield')&&danger&&c.mag>=1&&!c.magOn&&c.jam<=0&&Math.random()<.85-q*.2)return use('shield');
 if(has('rocket')&&c.rock<=0&&ahead&&ad>20&&off<6&&!chased(findLock(c,180))&&Math.random()<.22-q*.04)return use('rocket');
 if(has('gun')&&ahead&&ad<110&&off<2.2+q*.6&&!crowded(ahead,c)&&Math.random()<.4)return use('gun');
 return{fire:false,launch:false}}
function weapons(dt){const open=armed&&race.mode!='demo'&&race.t>UNLOCK;
 for(const c of cars){if(c.dead)continue;if(c.net){ghostArms(c,dt);continue}c.inv=Math.max(0,c.inv-dt);c.hitT-=dt;c.shock-=dt;c.quiet+=dt;if(c===S&&c.hp>=100&&S.dmg.length)S.dmg=[];if(c.quiet>5)c.hp=Math.min(100,c.hp+8*dt);
  c.rock=Math.max(0,c.rock-dt);c.pulse=Math.max(0,c.pulse-dt);if(c.chg>0&&(c.chg-=dt)<=0){c.chg=0;pulse(c)}
  let i={fire:false,launch:false};if(open&&!c.fin&&c.load.length)i=c===S?(play?{fire:mouse||!!keys.KeyF,launch:launchReq}:i):botArms(c,dt);
  const w=c.load[c.sel];if(c.magOn&&(!open||c.jam>0||(c.mag-=dt/HOLD)<=0)){c.magOn=false;c.mag=Math.max(0,c.mag)}c.lock=c===S&&play&&open&&(w=='gun'||w=='rocket'||w=='hook')?findLock(c,w=='gun'?165:w=='hook'?HOOKM:220):null;
  if(i.launch)launch(c);
  if(i.fire){if(w=='gun'){if((c.gunT-=dt)<=0){c.gunT=.1;c.side*=-1;const d=c.lock?Math.max(8,wrap(c.lock.s-c.s)):0;fire(c,'b',{u:c.side*1.9,yaw:(d?leadYaw(c,c.lock,d,480)-c.yaw-c.side*1.9/d:0)+(Math.random()-.5)*(c===S?.008:.03+(c.sk||0)*.012),to:c.lock||(c===S?null:findLock(c,165))})}}
   else if(w=='rocket'&&c.rock<=0){c.rock=8;fire(c,'r',{lock:c.lock||(c===S?null:findLock(c,180))})}
   else if(w=='pulse'&&!c.was&&c.pulse<=0){c.pulse=PULSECD;c.chg=CHARGE;sfx('charge',c)}
   else if(w=='shield'&&!c.was&&!c.magOn){ // one press: it runs until it is empty, and only works again when it is completely full
    if(c.jam<=0&&c.mag>=1)c.magOn=true;else if(c===S)say(c.jam>0?'Systems jammed':'Magnet is recharging')}}
  if(i.fire&&!c.was&&(w=='repair'||w=='hook'||w=='turbo'))ability(c,w);abilities(c,dt);
  if(!c.magOn)c.mag=Math.min(1,c.mag+dt/RECHARGE);c.was=i.fire;
  for(const a of c.armour)a.t=Math.min(1,a.t+dt*3)}
 launchReq=false;
 const grab=(q,k)=>{for(const c of cars)if(c.magOn&&c!==q.by&&c.armour.length<MAXARMOUR&&(k!='b'||c.armour.filter(a=>a.k=='b').length<MAXBULLETS)&&Math.abs(wrap(q.s-c.s))<PULL&&Math.abs(q.u-c.u)<PULL*.8){c.armour.push({k,v:DMG[k],t:0,a:Math.random()*6.283,e:Math.random()*2-1});if(c===S)sfx('grab',null,k);return true}return false};
 // a bullet does full damage up to 40 m from the gun and half at 150 m, so a shooter has to come close
 const strike=(q,c)=>{if(q.k=='r')return blast(q,c);const h0=c.hp;hurt(c,DMG.b*(1-.5*clamp(((.32-q.life)*480-40)/110,0,1)),q.by,false,false,true);if(c.hp<h0){c.repT=2;if(c.rep){c.rep=false;sfx('repOff',c);if(c===S)say('Repair knocked out')}}bits.push({p:wpos(c.s+(q.back?3:-3),c.u+(Math.random()-.5)*3,c.h+1.8),v:V(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(26),l:.3,col:[6,3.4,1]})};
 shots=shots.filter(q=>{if((q.life-=dt)<=0){if(q.k=='r')q.dud?boom(q.s,q.u,6,[2,5,7]):blast(q);return false}const f=cell(q.s),aimed=q.k=='r'?q.tg:q.to;q.h+=((aimed&&!aimed.dead?aimed.h:ground(q.s)||0)+1.4-q.h)*Math.min(1,dt*(q.k=='b'?12:5)); // shots climb and drop with their target
  if(q.back){if(q.k=='r'){if(q.dud)q.lat=Math.sign(q.yaw)*60;else if(q.tg&&(q.tg.dead||q.tg.fin||wrap(q.s-q.tg.s)<-7)){q.tg=q.lock=null;q.life=Math.min(q.life,.5)}const o=q.tg;if(o){q.tt+=dt;q.vs=o.v-(q.tt<FUSE&&wrap(q.s-o.s)<8?0:q.cl);q.go=wrap(q.s-o.s)-5<q.cl*.6;q.lat+=clamp(o.v*Math.sin(o.yaw)+clamp((o.u-q.u)*4,-30,30)-q.lat,-1,1)*dt*(q.go?12:160)}}
   q.s=mod(q.s+q.vs*dt);q.u+=q.lat*dt;if(!q.dud&&grab(q,q.k))return false;
   if(Math.abs(q.u)>f.w-.4){if(q.k=='r')q.dud?boom(q.s,q.u,6,[2,5,7]):blast(q);return false}
   if(!q.dud)for(const c of cars){if(c===q.by||c.dead||c.fin||q.tg&&q.tt<FUSE)continue;const r=(q.vs-c.v)*dt;if(Math.abs(wrap(c.s-q.s)+r/2)<5.4+Math.abs(r)/2&&Math.abs(c.u-q.u)<3.4){strike(q,c);return false}}
   return true}
  // rockets close in slowly. Whoever is chased gets at least FUSE seconds of warning: until then the rocket hangs back. They fly a fixed pace faster than their target, so nobody outruns them, and arrive about 3 s after launch.
  // In the last .6 s they barely steer, so a late swerve, the shield or a shockwave all work against them
  if(q.k=='r'&&!q.dud){let tg=null,td=130;if(q.lock&&!q.lock.dead&&!q.lock.fin){const d=wrap(q.lock.s-q.s);if(d>-3){tg=q.lock;td=Math.max(d,5);q.near=Math.min(q.near??d,d);if(tg.turbo>0&&d>q.near+25){if(tg===S)say('You outran the rocket');tg=null}}}else if(!q.miss)for(const c of cars){if(c===q.by||c.dead||c.fin)continue;const d=wrap(c.s-q.s);if(d>4&&d<td&&Math.abs(c.u-q.u)<11){td=d;tg=c}}
   if(q.tg&&!tg){q.miss=true;q.life=Math.min(q.life,1.2)}if(tg){q.lock=tg;q.cl??=clamp((td-5)/3,12,80);q.tt=q.tg===tg?q.tt+dt:0;q.go=q.tt>FUSE-.35&&td<5.4+Math.max(q.cl,STRIKE)*.63}q.tg=tg;q.v+=((tg?(tg.turbo>0?Math.min(q.v,tg.v+q.cl):q.tt<FUSE?tg.v+Math.min(q.cl,(wrap(tg.s-q.s)-9)/Math.max(FUSE-q.tt,.25)):tg.v+(q.go?Math.max(q.cl,STRIKE):q.cl)):280)-q.v)*Math.min(1,dt*(tg?14:2));{const turn=dt*(q.go?.15:.6);
    // steer towards the target's line and slow the sideways movement in time, so it doesn't overshoot
    const e=tg?tg.u-q.u:0,side=tg?tg.v*Math.sin(tg.yaw)+Math.sign(e)*Math.min(Math.abs(e)*4,Math.sqrt(120*Math.abs(e))):0;q.yaw+=clamp(Math.asin(clamp(side/q.v,-.35,.35))-q.yaw,-turn,turn)};if(tg)q.u=clamp(q.u,-f.w+1,f.w-1)}
  q.s=(q.s+q.v*Math.cos(q.yaw)*dt)%L;q.u+=q.v*Math.sin(q.yaw)*dt;
  if(!q.dud&&grab(q,q.k))return false;
  if(Math.abs(q.u)>f.w-.4){if(q.k=='r')q.dud?boom(q.s,q.u,6,[2,5,7]):blast(q);else if(Math.random()<.4)bits.push({p:wpos(q.s,q.u,q.h),v:V(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(30),l:.25,col:[5,3,1]});return false}
  for(const c of cars){if(c===q.by||c.dead||c.fin||q.dud||q.k=='r'&&(q.tg!==c||q.tt<FUSE))continue;const adv=Math.max(0,q.v-c.v)*dt;if(Math.abs(wrap(c.s-q.s)+adv/2)<5.4+adv/2&&Math.abs(c.u-q.u)<3.4){strike(q,c);return false}}
  return true});
 // who is being chased, for the warning on screen
 S.threat=null;for(const q of shots)if(q.tg===S&&!S.dead){const d=wrap(S.s-q.s)*(q.back?-1:1);if(!S.threat||d<S.threat.d)S.threat={d,u:q.u-S.u,q}}}
// a rocket does full damage to whoever it hits and up to 20 to others within 14 m
function blast(q,hit){boom(q.s,q.u,9,[9,4,1],q.h-1.4);if(hit)hurt(hit,DMG.r,q.by,true);for(const c of cars){if(c===hit||c===q.by)continue;const d=Math.hypot(wrap(c.s-q.s),c.u-q.u);if(d<14)hurt(c,20*(1-d/14),q.by,false)}}
function dying(c,dt){c.t+=dt;c.v=0;if((c.dead-=dt)<=0){Object.assign(c,{dead:0,hp:100,quiet:9,inv:2,v:190,en:c.blown?0:1,yaw:0,vy:0,s:safe(c.s),h:0,vh:0,pt:0,air:null,fall:0,roll:0,shake:0});c.u=clamp(c.u*.5,5-cell(c.s).w,cell(c.s).w-5);Object.assign(c,{h:ground(c.s)||0});c.trail.clear()}}
function drawWeapons(dt){nBeam=nBub=nR=0;const X=V(),up=V(0,1,0);
 for(const q of shots){const f=frame(q.s),d=q.back?f.t.clone().multiplyScalar(-1).addScaledVector(f.r,q.lat/(q.k=='b'?480:120)).normalize():f.t.clone().multiplyScalar(Math.cos(q.yaw)).addScaledVector(f.r,Math.sin(q.yaw)),p=f.p.clone().addScaledVector(f.r,q.u).addScaledVector(f.u,q.h);
  if(q.k=='b')beam(p.clone().addScaledVector(d,-7),p,.13,9,5,1.3);
  else{X.crossVectors(d,f.u).normalize();if(nR<90)put3(rocketM,nR++,p,X,d,V().crossVectors(X,d));beam(p.clone().addScaledVector(d,-1.4),p.clone().addScaledVector(d,-7-Math.random()*2),.6,9,3.2,.6);beam(p.clone().addScaledVector(d,-7),p.clone().addScaledVector(d,-26),.3,1.6,.6,.25)}}
 if(S.air&&!S.fall&&!S.dead&&play){let pq=0,t=0,x=S.s,h=S.h,w=S.vh;const dp=S.air.launch?.5:1.6,vx=S.v*Math.cos(S.yaw);for(;t<9;t+=.03){const g=ground(x);if(S.air.launch&&D.dips){const q9=still(x).t.y*S.v;if(t)w-=q9-pq;pq=q9}else if(S.air.launch&&g===null&&h<1){h=1;w=Math.max(w,0)}if(g!==null?h<=g:h<-4)break;w-=pull9(S,g!==null)*.03;h+=w*.03;x+=vx*.03}const u=S.u+S.v*Math.sin(S.yaw)*(1-Math.exp(-dp*t))/dp,ok=ground(x)!==null&&Math.abs(u)<cell(x).w+2.5,col=ok?[.8,7,8.5]:[14,1,.3],k=1+S.v*t/170;let a=null;S.off=!ok; // where you will come down: blue on the road, red next to it
  for(let i=0;i<=16;i++){const w=i/16*6.2832,b=wpos(x+Math.cos(w)*14*k,u+Math.sin(w)*4.5,.5);if(a)beam(a,b,.35*k,...col);a=b}beam(wpos(x,u,0),wpos(x,u,14*k),.7*k,...col)}
 rings=rings.filter(g=>{if((g.t+=dt)>.42)return false;const P=g.c.P;if(!P)return true;const k=g.t/.42,R=3+(PULSE-1)*(1-(1-k)*(1-k)),e=(1-k)*(1-k);for(let j=0;j<3;j++){const rad=R-j*2.4;if(rad<2)continue;let a=null;for(let i=0;i<=30;i++){const w=i/30*6.2832,b=P.pos.clone().addScaledVector(P.rr,Math.cos(w)*rad).addScaledVector(P.fw,Math.sin(w)*rad).addScaledVector(P.up,-.6+j*.3);if(a)beam(a,b,.5-j*.13,2.6*e,9*e,13*e);a=b}}return true});
 for(const c of cars){if(!c.P||c.dead)continue;const{pos,rr,up:u,fw}=c.P;if(Math.abs(wrap(c.s-S.s))>600)continue;
  if(c.jam>0)for(let i=0;i<7;i++){const a=Math.random()*6.283,b=a+(Math.random()-.5)*1.4,q=(x,R,h)=>pos.clone().addScaledVector(rr,Math.cos(x)*R).addScaledVector(fw,Math.sin(x)*R).addScaledVector(u,h),h=Math.random()*3-1;let m=q((a+b)/2,4.6+Math.random()*2,h+Math.random()*2-1);beam(q(a,4.2,h),m,.13,2,6,11);beam(m,q(b,4.2,h+.5),.1,2,6,11)}
  if(c.rep){const k=c===S?.09:.8;bubble(pos,5.8+Math.sin(time*6)*.3,.3*k,2.2*k,.9*k,1);for(let i=0;i<4;i++){const a=i*1.571+time*1.5,h=(time*1.3+i*.25)%1,b=pos.clone().addScaledVector(rr,Math.cos(a)*4.4).addScaledVector(fw,Math.sin(a)*4.4).addScaledVector(u,h*4-1);beam(b,b.clone().addScaledVector(u,.9),.12,.5*(1-h),4*(1-h),1.6*(1-h))}}
  if(c.hook&&c.hook.o.P){const e=c.hook.o.P.pos,a=pos.clone().addScaledVector(fw,3.5);beam(a,e,.16,1.5,6,2.2);for(let i=0;i<3;i++){const k=(time*2.2+i/3)%1,b=e.clone().lerp(a,k);beam(b,e.clone().lerp(a,Math.min(1,k+.05)),.42,3,9,4)}bubble(e,5.2,.3,1.6,.6,1)}
  if(c.tb>.05)for(const x of[-2.6,0,2.6]){const a=pos.clone().addScaledVector(rr,x).addScaledVector(fw,-4.5);beam(a,a.clone().addScaledVector(fw,-(14+Math.random()*7)*c.tb),.34,3.2*c.tb,5*c.tb,11*c.tb)}
  if(c.chg>0){const k=c.chg/CHARGE;bubble(pos,3+k*7,.6,2.4,3.6,1)}
  if(c.magOn){const k=c===S?.22:1;bubble(pos,7.6+Math.sin(time*22)*.15,.35*k,1.9*k,2.6*k,1);for(let i=0;i<5;i++){const a=time*5+i*1.257,R=9+((time*-2+i*.4)%1+1)%1*9,b=V().addScaledVector(rr,Math.cos(a)).addScaledVector(fw,Math.sin(a));beam(pos.clone().addScaledVector(b,R),pos.clone().addScaledVector(b,R-3.5),.1,.5,2.2,3)}}
  else if(c.shock>0)bubble(pos,6.6,2.4*c.shock*4,1.3*c.shock*4,.4,1);
  c.armour.forEach((a,i)=>{const ang=a.a+time*(2.4+a.e*.5),R=mix(24,a.k=='b'?5.6:6.6,a.t)+a.e*.5,p=pos.clone().addScaledVector(rr,Math.cos(ang)*R).addScaledVector(fw,Math.sin(ang)*R*.95).addScaledVector(u,.5+a.e*1.3+Math.sin(ang*2+i)*.25),d=rr.clone().multiplyScalar(-Math.sin(ang)).addScaledVector(fw,Math.cos(ang));
   if(a.k=='b')beam(p.clone().addScaledVector(d,-1.1),p,.09,6,3.4,.9);else if(a.k=='r'){if(nR<90)put3(rocketM,nR++,p,V().crossVectors(d,u),d,u.clone().negate(),.8)}})}
 for(const q of AIR){const d=wrap(q.s-S.s);if(d<-q.len-30||d>950)continue;const far=ss(950,600,d),f0=frame(q.s),base=-50;
  for(let i=0;i<26;i++){const sp=.30+.22*((i*.618)%1),t=(time*sp+i*.377)%1,x=((i*.7548)%1)*q.len,w=(((i*.5698)%1)*2-1)*q.r,f=cell(q.s+x),tw=i*2.4,len=46+26*((i*.29)%1),e=Math.sin(t*Math.PI)*far*(.030+.026*((i*.81)%1))*(q.need?3.2:1);let a=null;
   for(let j=0;j<=8;j++){const h=base+t*105+j*len/8,c=tw+h*.062+time*.9,o=3+1.6*Math.sin(tw+j*.4),b=f.p.clone().addScaledVector(f.r,q.u+w+Math.cos(c)*o).addScaledVector(f.t,Math.sin(c)*o*1.5).addScaledVector(f.u,h),g=e*Math.sin((j-.5)/8*Math.PI);if(a)beam(a,b,.75+.75*j/8,g,g*(q.need?.72:1.03),g*(q.need?.42:1.08));a=b}}
  if(q.need)for(let i=0;i<34;i++){const t=(time*(.5+.4*((i*.618)%1))+i*.377)%1,c=i*2.4+t*4,o=q.r*Math.sqrt((i*.5698)%1),b=wpos(q.s+((i*.7548)%1)*q.len,q.u+Math.cos(c)*o,base+t*130),e=far*(1-t)*Math.min(1,t*8);beam(b,b.clone().addScaledVector(f0.u,4.5),.2,7*e,2.2*e,.35*e)}}
 D.draw?.(dt);
 booms=booms.filter(b=>{if((b.t+=dt)>.55)return false;const k=b.t/.55,i=(1-k)*(1-k);bubble(b.p,b.size*(.25+.75*Math.sqrt(k)),b.col[0]*i*.5,b.col[1]*i*.5,b.col[2]*i*.5,0);bubble(b.p,b.size*1.7*Math.sqrt(k),b.col[0]*i*.12,b.col[1]*i*.12,b.col[2]*i*.12,1);return true});
 bits=bits.filter(b=>{if((b.l-=dt)<=0)return false;b.p.addScaledVector(b.v,dt);const k=Math.min(1,b.l*3);beam(b.p.clone().addScaledVector(b.v,-.02),b.p,.09,b.col[0]*k,b.col[1]*k,b.col[2]*k);return true});if(bits.length>400)bits.splice(0,bits.length-400);
 beams.instanceCount=nBeam;bubbles.instanceCount=nBub;for(const g of[beams,bubbles])for(const k in g.attributes)if(k[0]=='i')g.attributes[k].needsUpdate=true;
 rocketM.count=nR;rocketM.instanceMatrix.needsUpdate=true}
function drawLoad(){const g=guest(),on=g?NET.hostArms:armed;$('armed').textContent=on?'On':'Off';$('armed').setAttribute('aria-pressed',on);$('armed').disabled=g;for(const k in WEAPONS){const b=$('w-'+k),i=myLoad.indexOf(k);b.setAttribute('aria-pressed',i>=0);b.disabled=!on&&!NET.joined||i<0&&myLoad.length>=SLOTS;b.querySelector('em').textContent=i>=0?i+1:''}$('loadE').textContent=on?'':'Weapons are off in this race.'+(g?'':' You can turn them on under Race.');drawSide();try{localStorage.setItem('overheat-load',JSON.stringify([NET.mine,myLoad]))}catch(_){ }}
const ABOUT={gun:'Fires straight ahead. Little damage, but it never stops.',rocket:'Homes in and hits hard. Slow to reload.',pulse:'Knocks away everyone within 35 m.',shield:'Catches bullets and rockets, then fires them at whoever is behind you.',repair:'Restores your health while it is on. No boosting meanwhile.',hook:'Pulls you towards the racer in front of you.',turbo:'Extreme speed for three seconds. Costs a full boost bar.'};
$('load').innerHTML=Object.entries(WEAPONS).map(([k,w])=>`<button id="w-${k}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${w.icon}"/></svg><span>${w.name}</span><em></em><small>${ABOUT[k]}</small></button>`).join('');
$('load').onclick=e=>{const k=e.target.closest('button')?.id.slice(2);if(!k)return;const i=myLoad.indexOf(k);if(i>=0)myLoad.splice(i,1);else if(myLoad.length<SLOTS)myLoad.push(k);drawLoad()};$('armed').onclick=()=>{armed=NET.mine=!armed;drawLoad()};
