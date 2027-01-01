/* ---------- Weapons. What every racer has: the machine gun and the rocket. Everything else lives in src/racers, one file per racer.
   Shots live in track space: s along the track, u across it ---------- */
const FUSE=1,STRIKE=28,DMG={b:1,r:70},UNLOCK=10,HITS=15,REACH=110,RECOVER=5; // RECOVER: health per second that comes back after 5 seconds without damage.
// HITS: bullets that have to hit before you get a rocket. They wear someone down a bit, the rocket finishes them off. REACH: metres a bullet flies
// An item is what a ship can use. All of these are optional, except the name, icon, text, use and hud:
//  state   what a ship needs to remember for it        off     what changes when it is knocked out by a shockwave or when the ship is destroyed
//  use     the player or bot uses it                   held    use keeps being called while its key is down
//  tick    every step, for a ship flown here           ghost   the same for a ship flown on another computer
//  lock    metres in which it can aim at someone        ready   true when it is charged, for the sound
//  hud     [text, how full the bar is]                 draw    what you see of it
//  bot     does a bot use it now? It gets the ship and what it sees (see botArms)
//  shot    someone hurt the ship                       catches does it stop this shot?
const WEAPONS={gun:{demo:{time:1.200,at:t=>({go:-.07*(t<.75?Math.abs(Math.sin(t*45)):0),draw(beam){for(let i=0;i<11;i++){const k=t-.05-i*.065,f=3+95*k,r=i%2?1.900:-1.900;if(k>0&&k<.4)beam([r,0,f-5],[r,0,f],.075,[9,5,1.300],1,.1);if(k>0&&k<.05)beam([r,0,2.500],[r,0,4.600],.22,[9,5,1.300],.8,.2)}}})},name:'Machine gun',icon:'M2 9h12V6h4v3h4v4H10l-2 5H4l1-5H2z',text:'Hardly hurts, but stops others from healing. '+HITS+' hits earn you a rocket.',held:true,lock:REACH+8,
 use(c,dt){if((c.gunT-=dt)>0)return;c.gunT=.1;c.side*=-1;const o=c===S?target(c,this):null,d=o?Math.max(8,wrap(o.s-c.s)):0;fire(c,'b',{u:c.side*1.9,yaw:(d?leadYaw(c,o,d,480)-c.yaw-c.side*1.9/d:0)+(Math.random()-.5)*(c===S?.008:.03+(c.sk||0)*.012),aim:o,to:c===S?o:findLock(c,REACH+8)})},
 hud:()=>['Ready',1],bot:(c,see)=>see.ahead&&see.gap<REACH-8&&see.off<2.2+see.q*.6&&!crowded(see.ahead,c)&&Math.random()<.4},
rocket:{demo:{time:2,at(t){const k=t-.25,f=3+7*k+150*k*k;return{go:k>0?-.9*Math.exp(-k*5)*Math.min(1,k*20):0,rocket:k>0&&k<.8?[0,-.75,f]:null,draw(beam){if(k<=0||k>.8)return;beam([0,-.75,f-5-3*Math.min(1,k*5)],[0,-.75,f-1.300],.40,[9,3.200,.6],1,0);beam([0,-.75,Math.max(3,f-26)],[0,-.75,f-5],.16,[1.600,.6,.25],1,0)}}}},name:'Rocket',icon:'M3 10h11c4 0 6 1 8 2-2 1-4 2-8 2H3l-2 3V7z',text:'Homes in and hits hard. You earn one with '+HITS+' hits, or by destroying someone.',lock:220,
 state:{hits:0},ready:c=>c.hits>=HITS,
 use(c){if(c.hits<HITS){if(c===S)say('No rocket yet: '+c.hits+' of '+HITS+' hits');return}c.hits=0;fire(c,'r',{lock:c===S?target(c,this):findLock(c,180)})},
 hud:c=>[c.hits>=HITS?'Ready':c.hits+' of '+HITS+' hits',c.hits/HITS],
 bot:(c,see)=>c.hits>=HITS&&see.ahead&&see.gap>20&&see.off<6&&!chased(findLock(c,180))&&Math.random()<.22-see.q*.04}};
// A racer is a character with two items of its own. name, text and items are needed. keeps: how much health its bots hold on to. bold: they also overboost under fire. heals: health per second that always comes back, also under fire, but not while overboosting. icon: its small symbol. show: its scene in the menu, see stage.js. noBots: only for players
// hull: builds its ship (see hull in ships.js); without one it flies the standard ship
const RACERS=[],racer=(id,o)=>{RACERS.push({id,...o,hull:o.hull?typeof o.hull=='function'?hull(o.hull):o.hull:STANDARD,own:Object.keys(o.items)});Object.assign(WEAPONS,o.items);Object.assign(SFX,o.sfx)};
// the small symbol of a racer. icon: its colour and its drawing
const racerIcon=r=>`<svg class="ri" style="--m:${r.icon[0]}" viewBox="0 0 24 24" aria-hidden="true">${r.icon[1]}</svg>`,
 marked=(e,c)=>{if(e.who===c&&e.is===c.racer)return;e.who=c;e.is=c.racer;e.innerHTML=armed?racerIcon(c.racer)+'<span></span>':'<span></span>'}; // e shows the symbol of c, and has room for text in a span
const each=(c,f)=>{for(const k of c.load)f(WEAPONS[k])},all=k=>Object.assign({},...Object.values(WEAPONS).map(w=>w[k])),switchOff=c=>Object.assign(c,all('off'));
const equip=(c,r)=>(c.grp?.wear(r.hull),Object.assign(c,{racer:r,load:['gun','rocket',...r.own]})),shuffled=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const forBots=()=>RACERS.filter(r=>!r.noBots),deal=n=>shuffled([...Array(n)].map((_,i)=>i)).map(i=>forBots()[i%forBots().length]); // deal: as many of each as possible
let armed=true,myRacer='relentless',shots=[],rings=[],booms=[],bits=[],feed=['',0];
// the keys of a racer's four items, in the order of its load: machine gun, rocket, speed, utility
const BIND=[['KeyF','Mouse0'],['KeyR','Mouse2'],['KeyQ'],['KeyE']],pressed=()=>S.load.filter((k,i)=>BIND[i].some(b=>keys[b]||taps.has(b)));
const arm=(c,r)=>Object.assign(equip(c,r),{hp:100,quiet:9,dead:0,inv:0,gunT:0,side:1,waveT:0,foes:new Map(),dmg:[],whyT:0,sore:0,jam:0,armour:[],kills:0,think:Math.random(),go:[],down:[],hitT:0,shock:0,tail:1,torn:null,wing:0},all('state'));
const cell=x=>at(Math.round((((x%L)+L)%L)/L*N));function wpos(x,u,h){const f=frame(x);return f.p.addScaledVector(f.r,u).addScaledVector(f.u,h)}
const say=t=>{feed=[t,2.6]};
function boom(x,u,size,col,h=0){sfx('boom',{s:x,u},size);booms.push({s:x,p:wpos(x,u,h+1.4),t:0,size,col});for(let i=0;i<size*2.2;i++)bits.push({s:x,p:wpos(x,u,h+1.4),v:V(Math.random()-.5,Math.random()-.3,Math.random()-.5).multiplyScalar(size*9),l:.4+Math.random()*.5,col})}
// what wore you down since you were last at full health, for the message after you are destroyed
function whyDead(){const g=new Map();for(const x of S.dmg){const o=g.get(x.k)||{d:0,by:new Set()};o.d+=x.d;if(x.by)o.by.add(x.by.name);g.set(x.k,o)}
 return[...g].sort((a,b)=>b[1].d-a[1].d).map(([k,o])=>k+' '+Math.round(o.d)+(o.by.size?' ('+[...o.by].slice(0,3).join(', ')+(o.by.size>3?' and others':'')+')':'')).join(', ')}
function felt(d,by,k){S.dmg.push({k,d,by});if(!by)return;const ds=wrap(by.s-S.s),du=by.u-S.u,side=Math.abs(du)>Math.abs(ds)*.6;S.sore=Math.min(1,(S.sore||0)*.6+.35+d/90);$('sore').style.setProperty('--x',(side?(du>0?100:0):50+clamp(du*2,-25,25))+'%');$('sore').style.setProperty('--y',(side?60:ds>0?0:100)+'%')}
// why: the name of what hit you. raw: goes through armour. big: a rocket. throws: gets the credit when you fall off.
// The shell: everything the magnet stuck to a ship is extra health on top of its own. b: bullet, r: rocket, l and m: a piece of the left and the right rail.
// Damage and overboost use it up first, piece by piece, the smallest first
const WORTH={b:3,r:30,l:10,m:10},SHELL=100,bonus=c=>c.armour.reduce((a,b)=>a+b.v,0);
const stick=(c,k,t=0)=>{const v=Math.min(WORTH[k],SHELL-bonus(c)),same=c.armour.filter(a=>a.k==k);
 // there is room for five pieces of each rail. After that a new one makes a damaged one whole
 if('lm'.includes(k)&&same.length>4){const a=same.reduce((x,y)=>y.v<x.v?y:x);a.v=Math.min(WORTH[k],a.v+v);return}
 if(v>.5){const spot=[0,1,2,3,4,5,6,7,8,9].find(i=>!c.armour.some(a=>a.k==k&&a.spot==i));c.armour.push({k,v,t,spot,a:Math.random()*6.283,e:Math.random()*2-1})}};
// a used up piece of rail comes off the ship: see draw of the shield. Several at once go one after the other
const shed=(c,a)=>{if('lm'.includes(a.k)&&c.grp?.hull.shell){const l=c.loose??=[];l.push({k:a.k,spot:a.spot||0,t:-.07*l.filter(q=>q.t<0).length-.001})}};
function soak(c,d){while(d>0&&c.armour.length){const a=c.armour.reduce((x,y)=>y.v<x.v-.01||y.v<x.v+.01&&y.spot>x.spot?y:x),k=Math.min(a.v,d);a.v-=k;d-=k;if(a.v>.01)continue;c.armour.splice(c.armour.indexOf(a),1);shed(c,a)}
 return d}
function hurt(c,d,by,why,{raw,big,throws}={}){if(c.dead||c.inv>0||c.fin)return;const tick=()=>{if(by===S)sfx('tick')};
 if(c.net){if(by)by.hitT=.18;tick();return} // someone else's ship: their own computer decides
 if(!raw&&d>0&&c.armour.length){d=soak(c,d);c.shock=.25}
 if(by)by.hitT=.18;tick();if(c===S)sfx(d<=0?'clang':'hit');if(d<=0)return;if(by)each(c,w=>w.shot?.(c));
 if(by){c.foes.set(by,race.t);if(c.air||throws||big)c.thrown={by,t:race.t}}if(c===S)felt(Math.min(d,c.hp),by,why);
 c.hp-=d;c.quiet=0;if(big){if(!c.air){c.v*=.72;c.yaw+=(Math.random()-.5)*.3} /* in the air you keep your line and your speed, or you would fall short of the landing */c.shake=Math.max(c.shake,.9)}else c.shake=Math.max(c.shake,.12);
 if(c.hp<=0)destroy(c,by)}
// a kill earns a rocket
const reward=(by,c)=>{by.kills++;if(by.net)return;by.hits=HITS;if(by===S){say('You took out '+c.name+'. Rocket ready!');sfx('kill')}};
function destroy(c,by){NET.ev(3,c.id,by?by.id:-1);if(c===S){S.why=whyDead();S.whyT=5;S.killer=by?'Destroyed by '+by.name:'You overboosted';S.dmg=[]}boom(c.s,c.u,13,[9,3,.7],c.h);switchOff(c);Object.assign(c,{hp:0,loose:null,dead:2.2+(safe(c.s)-c.s)/205,thrown:null,burn:false,blown:false,v:0,boost:0,draft:0,armour:[],go:[],chg:0,tb:0,jam:0,bat:0});if(by)reward(by,c)}
function fire(c,k,o={}){const a=o.u??0;if(!o.mute&&!c.net){if(k=='b'){c.gunAt=race.t;c.gunTo=o.aim?o.aim.id:-1}else NET.ev(0,c.id,Math.round(c.s*10),Math.round(c.u*100),Math.round(c.yaw*1000),Math.round(c.v),o.lock?o.lock.id:-1)}if(!o.mute)sfx(k=='b'?'gun':'rocket',c);
 shots.push({k,by:c,s:c.s+6,u:c.u+a,yaw:c.yaw+(o.yaw||0),v:k=='b'?Math.max(c.v,60)+480:Math.max(c.v,120)+25,life:k=='b'?REACH/480:9,h:(o.h??1.4)+c.h,to:o.to,lock:o.lock})}
// where a straight shot from c must point to reach o, including the target's own movement. Shots follow the bend of the track
const leadYaw=(c,o,d,speed)=>(o.u+o.v*Math.sin(o.yaw)*Math.min(.35,d/speed)-c.u)/d;
function findLock(c,range){let best=null,score=1;for(const o of cars){if(o===c||o.dead||o.fin||o.inv>0)continue;const d=wrap(o.s-c.s);if(d<7||d>range)continue;
  const y=leadYaw(c,o,d,480),off=Math.abs(y-c.yaw)/(.13+4/d)+d/range*.35-(c.lock===o?.25:0);if(off<score){score=off;best=o}}return best}
// who the player hits with item w: the one the marker is on, or if that one is too far away for w, someone closer
const target=(c,w)=>c.lock&&wrap(c.lock.s-c.s)<=w.lock?c.lock:findLock(c,w.lock);
const chased=o=>!o||shots.some(q=>q.k=='r'&&!q.dud&&q.lock===o),crowded=(o,c)=>{let n=0;for(const[b,t]of o.foes)if(b!==c&&race.t-t<1.2)n++;return n>1};
// what a bot does with its items. It looks at them in this order: its own two, then the rocket, then the machine gun
// Gives back the items it holds the key of
function botArms(c,dt){c.think-=dt;if(c.think>0)return c.go;const q=c.sk||0;c.think=.12+q*.11+Math.random()*.15;c.go=[];
 let ahead=null,gap=150;for(const o of cars){if(o===c||o.dead||o.fin||o.inv>0)continue;const d=wrap(o.s-c.s);if(d>8&&d<gap&&Math.abs(o.u-c.u)<9){gap=d;ahead=o}}
 const comes=k=>shots.some(b=>b.tg===c&&Math.abs(wrap(b.s-c.s))<k(b.cl||0)),see={q,ahead,gap,off:ahead?Math.abs(ahead.u-c.u-Math.tan(c.yaw)*gap):99,hurt:attacked(c,3),
  danger:c.quiet<.6||comes(v=>Math.max(30,v)),homing:comes(v=>Math.max(34,v*1.1)-q*3),
  near:m=>cars.filter(o=>o!==c&&!o.dead&&!o.fin&&!(o.inv>0)&&Math.hypot(wrap(o.s-c.s),o.u-c.u)<m).length,flat:()=>[40,120,220,330,450,580].every(d=>Math.abs(cell(c.s+d).kx)<.0032)};
 for(const k of[...c.load.slice(2),'rocket','gun'])if(WEAPONS[k].bot(c,see)){c.go=[k];c.down=[];break}
 return c.go}
const attacked=(c,t)=>[...c.foes.values()].some(x=>race.t-x<t);
function weapons(dt){const open=armed&&race.mode!='demo'&&race.t>UNLOCK;
 for(const c of cars){if(c.dead)continue;if(c.net){ghostArms(c,dt);continue}c.inv=Math.max(0,c.inv-dt);c.hitT-=dt;c.shock-=dt;c.quiet+=dt;if(c===S&&c.hp>=100&&S.dmg.length)S.dmg=[];{const heal=armed&&c.racer.heals?(c.burn?0:c.racer.heals):c.quiet>5&&!c.rep?RECOVER:0;if(heal)c.hp=Math.min(100,c.hp+heal*dt)}
  c.jam=Math.max(0,c.jam-dt);
  const jam=c.jam>0,go=!open||c.fin?[]:c!==S?botArms(c,dt):play?pressed():[];
  // the marker looks as far as the furthest item that is ready
  c.lock=c===S&&play&&open&&!jam?findLock(c,Math.max(...c.load.map(k=>WEAPONS[k]).filter(w=>w.lock&&w.ready?.(c)!==false).map(w=>w.lock))):null;
  // jammed: nothing works, weapons included
  for(const k of go){const w=WEAPONS[k],first=c===S?BIND[c.load.indexOf(k)].some(b=>taps.has(b)):!c.down.includes(k);if(jam&&!w.jamproof){if(first&&c===S)say('Systems jammed')}else if(w.held||first)w.use(c,dt)}each(c,w=>w.tick?.(c,dt));c.down=go;
  for(const a of c.armour)a.t=Math.min(1,a.t+dt*3)}
 taps.clear();
 const grab=(q,k)=>{for(const c of cars)if(c!==q.by&&!c.dead&&(c.net?WEAPONS.shield.catches(c,q):c.load.some(w=>WEAPONS[w].catches?.(c,q)))){stick(c,k);if(c===S)sfx('grab',null,k);return true}return false};
 const strike=(q,c)=>{if(q.k=='r')return blast(q,c);
  if(!(c.inv>0))q.by.hits=Math.min(HITS,q.by.hits+1);hurt(c,DMG.b,q.by,'Machine gun');bits.push({s:c.s,p:wpos(c.s+-3,c.u+(Math.random()-.5)*3,c.h+1.8),v:V(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(26),l:.3,col:[6,3.4,1]})};
 shots=shots.filter(q=>{if((q.life-=dt)<=0){if(q.k=='r')q.dud?boom(q.s,q.u,6,[2,5,7]):blast(q);return false}const f=cell(q.s),aimed=q.k=='r'?q.tg:q.to;q.h+=((aimed&&!aimed.dead?aimed.h:ground(q.s)||0)+1.4-q.h)*Math.min(1,dt*(q.k=='b'?12:5)); // shots climb and drop with their target
  // rockets close in slowly. Whoever is chased gets at least FUSE seconds of warning: until then the rocket hangs back. They fly a fixed pace faster than their target, so nobody outruns them, and arrive about 3 s after launch.
  // In the last .6 s they barely steer, so a late swerve, the shield or a shockwave all work against them
  if(q.k=='r'&&!q.dud){let tg=null,td=130;if(q.lock&&!q.lock.dead&&!q.lock.fin){const d=wrap(q.lock.s-q.s);if(d>-3){tg=q.lock;td=Math.max(d,5);q.near=Math.min(q.near??d,d);if(tg.turbo>0&&d>q.near+25){if(tg===S)say('You outran the rocket');tg=null}}}else if(!q.miss)for(const c of cars){if(c===q.by||c.dead||c.fin)continue;const d=wrap(c.s-q.s);if(d>4&&d<td&&Math.abs(c.u-q.u)<11){td=d;tg=c}}
   if(q.tg&&!tg){q.miss=true;q.life=Math.min(q.life,1.2)}if(tg){q.lock=tg;q.cl??=clamp((td-5)/3,12,80);q.tt=q.tg===tg?q.tt+dt:0;q.go=q.tt>FUSE-.35&&td<5.4+Math.max(q.cl,STRIKE)*.63}q.tg=tg;q.v+=((tg?(tg.turbo>0?Math.min(q.v,tg.v+q.cl):q.tt<FUSE?tg.v+Math.min(q.cl,(wrap(tg.s-q.s)-9)/Math.max(FUSE-q.tt,.25)):tg.v+(q.go?Math.max(q.cl,STRIKE):q.cl)):280)-q.v)*Math.min(1,dt*(tg?14:2));{const turn=dt*(q.go?.15:.6);
    // steer towards the target's line and slow the sideways movement in time, so it doesn't overshoot
    const e=tg?tg.u-q.u:0,side=tg?tg.v*Math.sin(tg.yaw)+Math.sign(e)*Math.min(Math.abs(e)*4,Math.sqrt(120*Math.abs(e))):0;q.yaw+=clamp(Math.asin(clamp(side/q.v,-.35,.35))-q.yaw,-turn,turn)};if(tg)q.u=clamp(q.u,-f.w+1,f.w-1)}
  q.s=(q.s+q.v*Math.cos(q.yaw)*dt)%L;q.u+=q.v*Math.sin(q.yaw)*dt;
  if(!q.dud&&grab(q,q.k))return false;
  if(Math.abs(q.u)>f.w-.4){if(q.k=='r')q.dud?boom(q.s,q.u,6,[2,5,7]):blast(q);else if(Math.random()<.4)bits.push({s:q.s,p:wpos(q.s,q.u,q.h),v:V(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(30),l:.25,col:[5,3,1]});return false}
  for(const c of cars){if(c===q.by||c.dead||c.fin||q.dud||q.k=='r'&&(q.tg!==c||q.tt<FUSE))continue;const adv=Math.max(0,q.v-c.v)*dt;if(Math.abs(wrap(c.s-q.s)+adv/2)<5.4+adv/2&&Math.abs(c.u-q.u)<3.4){strike(q,c);return false}}
  return true});
 // who is being chased, for the warning on screen
 S.threat=null;for(const q of shots)if(q.tg===S&&!S.dead){const d=wrap(S.s-q.s);if(!S.threat||d<S.threat.d)S.threat={d,u:q.u-S.u,q}}}
// a rocket does full damage to whoever it hits and up to 20 to others within 14 m
function blast(q,hit){boom(q.s,q.u,9,[9,4,1],q.h-1.4);if(hit)hurt(hit,DMG.r,q.by,'Rocket',{big:true});for(const c of cars){if(c===hit||c===q.by)continue;const d=Math.hypot(wrap(c.s-q.s),c.u-q.u);if(d<14)hurt(c,20*(1-d/14),q.by,'Rocket blast')}}
function dying(c,dt){c.t+=dt;c.v=0;if((c.dead-=dt)<=0){Object.assign(c,{dead:0,hp:100,quiet:9,inv:2,v:190,en:c.blown?0:1,yaw:0,vy:0,s:safe(c.s),h:0,vh:0,pt:0,air:null,fall:0,roll:0,shake:0});c.u=clamp(c.u*.5,5-cell(c.s).w,cell(c.s).w-5);Object.assign(c,{h:ground(c.s)||0});c.trail.clear()}}
function drawWeapons(dt){nBeam=nBub=nR=0;startTiles(shellM);const X=V(),up=V(0,1,0);
 const gone=s=>s!==undefined&&!!D.hidden?.(s); // on a piece of road that isn't there for you now: nothing of it is drawn
 for(const q of shots){if(gone(q.s))continue;const f=frame(q.s),d=f.t.clone().multiplyScalar(Math.cos(q.yaw)).addScaledVector(f.r,Math.sin(q.yaw)),p=f.p.clone().addScaledVector(f.r,q.u).addScaledVector(f.u,q.h);
  if(q.k=='b')beam(p.clone().addScaledVector(d,-7),p,.13,9,5,1.3);
  else{X.crossVectors(d,f.u).normalize();if(nR<90)put3(rocketM,nR++,p,X,d,V().crossVectors(X,d));beam(p.clone().addScaledVector(d,-1.4),p.clone().addScaledVector(d,-7-Math.random()*2),.6,9,3.2,.6);beam(p.clone().addScaledVector(d,-7),p.clone().addScaledVector(d,-26),.3,1.6,.6,.25)}}
 if(S.air&&!S.fall&&!S.dead&&play){let pq=0,t=0,x=S.s,h=S.h,w=S.vh;const dp=S.air.launch?.5:1.6,vx=S.v*Math.cos(S.yaw);for(;t<9;t+=.03){const g=ground(x);if(S.air.launch&&D.dips){const q9=still(x).t.y*S.v;if(t)w-=q9-pq;pq=q9}else if(S.air.launch&&g===null&&h<1){h=1;w=Math.max(w,0)}if(g!==null?h<=g:h<-4)break;w-=pull9(S,g!==null)*.03;h+=w*.03;x+=vx*.03}const u=S.u+S.v*Math.sin(S.yaw)*(1-Math.exp(-dp*t))/dp,ok=ground(x)!==null&&Math.abs(u)<cell(x).w+2.5,col=ok?[.8,7,8.5]:[14,1,.3],k=1+S.v*t/170;let a=null;S.off=!ok; // where you will come down: blue on the road, red next to it
  for(let i=0;i<=16;i++){const w=i/16*6.2832,b=wpos(x+Math.cos(w)*14*k,u+Math.sin(w)*4.5,.5);if(a)beam(a,b,.35*k,...col);a=b}beam(wpos(x,u,0),wpos(x,u,14*k),.7*k,...col)}
 rings=rings.filter(g=>{if((g.t+=dt)>.42)return false;const P=g.c.P;if(!P||gone(g.c.s))return true;const k=g.t/.42,R=3+(g.wide-1)*(1-(1-k)*(1-k)),e=(1-k)*(1-k);for(let j=0;j<3;j++){const rad=R-j*2.4;if(rad<2)continue;let a=null;for(let i=0;i<=30;i++){const w=i/30*6.2832,b=P.pos.clone().addScaledVector(P.rr,Math.cos(w)*rad).addScaledVector(P.fw,Math.sin(w)*rad).addScaledVector(P.up,-.6+j*.3);if(a)beam(a,b,.5-j*.13,2*e,13*e,4.5*e);a=b}}return true});
 for(const c of cars){if(!c.P||c.dead)continue;const{pos,rr,up:u,fw}=c.P;if(Math.abs(wrap(c.s-S.s))>600)continue;const off=gone(c.s)&&[nBeam,nBub,...Object.values(shellM).flat().map(m=>m.count)];
  if(c.jam>0)for(let i=0;i<7;i++){const a=Math.random()*6.283,b=a+(Math.random()-.5)*1.4,q=(x,R,h)=>pos.clone().addScaledVector(rr,Math.cos(x)*R).addScaledVector(fw,Math.sin(x)*R).addScaledVector(u,h),h=Math.random()*3-1;let m=q((a+b)/2,4.6+Math.random()*2,h+Math.random()*2-1);beam(q(a,4.2,h),m,.13,2,6,11);beam(m,q(b,4.2,h+.5),.1,2,6,11)}
  if(c.shock>0&&!c.magOn)bubble(pos,6.6,2.4*c.shock*4,1.3*c.shock*4,.4,1);
  for(const k in WEAPONS)WEAPONS[k].draw?.(c,c.P,dt);
  if(off){nBeam=off[0];nBub=off[1];Object.values(shellM).flat().forEach((m,i)=>m.count=off[i+2])}}
 for(const q of AIR){const d=wrap(q.s-S.s);if(d<-q.len-30||d>950)continue;const far=ss(950,600,d),f0=frame(q.s),base=-50;
  for(let i=0;i<26;i++){const sp=.30+.22*((i*.618)%1),t=(time*sp+i*.377)%1,x=((i*.7548)%1)*q.len,w=(((i*.5698)%1)*2-1)*q.r,f=cell(q.s+x),tw=i*2.4,len=46+26*((i*.29)%1),e=Math.sin(t*Math.PI)*far*(.030+.026*((i*.81)%1))*(q.need?3.2:1);let a=null;
   for(let j=0;j<=8;j++){const h=base+t*105+j*len/8,c=tw+h*.062+time*.9,o=3+1.6*Math.sin(tw+j*.4),b=f.p.clone().addScaledVector(f.r,q.u+w+Math.cos(c)*o).addScaledVector(f.t,Math.sin(c)*o*1.5).addScaledVector(f.u,h),g=e*Math.sin((j-.5)/8*Math.PI);if(a)beam(a,b,.75+.75*j/8,g,g*(q.need?.72:1.03),g*(q.need?.42:1.08));a=b}}
  if(q.need)for(let i=0;i<34;i++){const t=(time*(.5+.4*((i*.618)%1))+i*.377)%1,c=i*2.4+t*4,o=q.r*Math.sqrt((i*.5698)%1),b=wpos(q.s+((i*.7548)%1)*q.len,q.u+Math.cos(c)*o,base+t*130),e=far*(1-t)*Math.min(1,t*8);beam(b,b.clone().addScaledVector(f0.u,4.5),.2,7*e,2.2*e,.35*e)}}
 D.draw?.(dt);
 booms=booms.filter(b=>{if((b.t+=dt)>.55)return false;if(gone(b.s))return true;const k=b.t/.55,i=(1-k)*(1-k);bubble(b.p,b.size*(.25+.75*Math.sqrt(k)),b.col[0]*i*.5,b.col[1]*i*.5,b.col[2]*i*.5,0);bubble(b.p,b.size*1.7*Math.sqrt(k),b.col[0]*i*.12,b.col[1]*i*.12,b.col[2]*i*.12,1);return true});
 bits=bits.filter(b=>{if((b.l-=dt)<=0)return false;if(gone(b.s))return true;b.p.addScaledVector(b.v,dt);const k=Math.min(1,b.l*3);beam(b.p.clone().addScaledVector(b.v,-.02),b.p,.09,b.col[0]*k,b.col[1]*k,b.col[2]*k);return true});if(bits.length>400)bits.splice(0,bits.length-400);
 beams.instanceCount=nBeam;bubbles.instanceCount=nBub;for(const g of[beams,bubbles])for(const k in g.attributes)if(k[0]=='i')g.attributes[k].needsUpdate=true;
 rocketM.count=nR;rocketM.instanceMatrix.needsUpdate=true;endTiles(shellM)}
