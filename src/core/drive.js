function drive(dt){
 if(race.mode=='count'){race.c=NET.on?-NET.t():race.c-dt;if(race.c<=0){race.mode='race';race.c=0}return}
 if(race.mode!='demo')race.t+=dt;
 // catching up, same rule for everyone: the further behind the leader, the faster boost refills (2.5 times from 840 m, about 4 s)
 const lead=Math.max(...cars.filter(c=>!c.fin).map(total));for(const c of cars){c.behind=race.mode=='demo'?0:clamp((lead-total(c)-60)/780,0,1);slipstream(c,dt)}
 const inp=cars.map(c=>c.net?null:c===S&&play?human():brain(c,dt));cars.forEach((c,i)=>c.net?ghost(c,dt):c.dead?dying(c,dt):step(c,inp[i],dt));weapons(dt);
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++)bump(cars[i],cars[j],dt);
 S.touch=Math.max(0,(S.touch||0)-dt);
 for(const c of cars)if(!c.net&&!c.fin&&(race.mode=='race'||race.mode=='done')&&c.lap>LAPS){c.fin=race.t;c.armour=[];c.magOn=false}
 if(race.mode=='race'&&S.fin)finish()}
// slipstream: flying close behind someone gives up to 5% extra speed. It fades slowly, so there is time to pull out and pass
const DRAFT=.05,TOW=70;
function slipstream(c,dt){let k=0;for(const o of cars){if(o===c||o.dead)continue;const d=wrap(o.s-c.s);if(d<7||d>TOW+15)continue;k=Math.max(k,ss(5.5,2.5,Math.abs(o.u-c.u))*ss(TOW+15,TOW-25,d)*ss(60,120,o.v))}
 c.draft+=(k-c.draft)*(1-Math.exp(-dt*(k>c.draft?4:.9)))}
// ships push each other aside; running into the back of someone slows you down.
// In the air you can't correct a push, so there you barely feel one: it moves you a little, but never turns or slows you. On a ramp it doesn't turn you either. Only a shockwave throws you off course
const onRamp=c=>JUMPS.some(j=>{const d=wrap(j.a-c.s);return d>-2&&d<Math.max(45,j.a-j.r0)});
function bump(A,B,dt){if(A.dead||B.dead)return;const d=wrap(A.s-B.s),e=A.u-B.u,o=6.4-Math.abs(e);if(Math.abs(A.h-B.h)>2.5||Math.abs(d)>9||o<=0)return;
 const g=e<0?-1:1,soft=A.net||B.net?.6:1,p=g*o*.5*Math.min(1,dt*12)*soft,push=(c,k)=>{if(c.net)return;c.u+=k*p*(c.air?.12:1);if(!c.air&&!onRamp(c))c.yaw+=k*g*dt*.9*soft};push(A,1);push(B,-1);
 if(Math.abs(d)>5&&Math.abs(e)<4){const[b,a]=d<0?[A,B]:[B,A];if(b.v>a.v&&!b.net&&!b.air&&!(b.zip>0))b.v+=(a.v-b.v)*Math.min(1,dt*6)}
 if(A===S||B===S){if(!S.touch)S.shake=Math.max(S.shake,S.air?.1:.3);S.touch=.4}}
const ord=n=>n+(n%10==1&&n!=11?'st':n%10==2&&n!=12?'nd':n%10==3&&n!=13?'rd':'th');
function results(){$('res').replaceChildren(...rank().map((c,i)=>{const l=document.createElement('li'),n=document.createElement('span'),t=document.createElement('span');l.style.setProperty('--c',c.col);if(c===S)l.className='me';n.textContent=(i+1)+'. '+c.name;t.textContent=c.fin?fmt(c.fin):'racing';l.append(n,t);return l}))}
function finish(){race.mode='done';play=false;const n=rank().indexOf(S)+1;sfx('end',null,n);$('title').textContent=n==1?'You won':ord(n)+' place';$('s-res').textContent=$('title').textContent;
 $('msg').textContent='';$('rmsg').textContent='Your time is '+fmt(S.fin)+' and your best lap '+fmt(S.best)+'.';results();$('res').hidden=cars.length<2;$('go').textContent='Race again';$('tab-res').hidden=$('start').hidden=false;$('hud').hidden=true;show('res');NET.draw()}
// in the air: gravity, less grip on the steering, no walls. You land if there is road below you, otherwise you fall into the canyon
// nose down falls a bit faster than level flight. Nose up carries you, as long as there is speed. With road below you, you slam down unless you hold the nose up
const pull9=(c,road)=>{const n=c.np||0,k=n>0?.88-.32*n*ss(110,200,c.v):.88-.12*n;return c.fall?GR:(D.dips?Math.max(1,c.v/185):1)*(road?GR*(n<.3||c.air.need?1.7:k):c.air.g*k)};
function fly(c,dt){const g=ground(c.s);let to=slope(c.s);
 if(!c.air){if(g!==null)c.h=g;else{c.air=inGap(c.s);c.wind=null;c.cold=false;c.vh=c.air.up;c.dip9=undefined;c.h=Math.max(c.h,0);c.oops=c!==S&&Math.random()<skill('miss',c.sk||0)?(Math.random()<.5?-1:1):0;
   // now and then a bot takes off crooked
   if(c.oops)c.yaw=c.oops*clamp((cell(c.air.e).w+9-c.u*c.oops)/((c.air.e-c.air.a)*1.3),.1,.4);sfx('jump',c,c.air.big)}}
 else{if(c.air.launch&&!c.fall&&c.wind!=='free'){c.wind='free';if(c===S)say('Aim for the road!')}
  if(!c.fall)for(const q of AIR)if(q.j===c.air){const d=c.s-q.s;if(d>0&&d<q.len&&Math.abs(c.u-q.u)<q.r+1.5){const k=c.v*dt/q.len;c.vh+=q.lift*k*(q.need?Math.min(1,215/c.v)**1.7:1);c.v+=q.push*k;if(c.wind!==q){c.wind=q;sfx('lift',c);if(c===S)say(D.airName||'Hot air!')}}}
  // flying on over the next gap counts as taking that jump
  if(g===null&&!c.fall){const j=inGap(c.s);if(j&&j!==c.air){c.air=j;c.wind=null;c.cold=false;c.vh=Math.max(c.vh,j.up*.8)}}
  // some jumps can't be made without the hot air
  if(c.air.need&&!c.fall){const q=AIR.find(q=>q.j===c.air);if(c.s>q.s+q.len&&c.wind!==q){c.cold=true;c.vh-=90*dt}}
  if(c.air.launch&&!c.fall&&c.v<170)c.v+=(170-c.v)*dt*2;
  // what else can happen in the air on this map. True: this flight is over
  if(!c.fall&&D.flight?.(c,dt))return;
  c.vh-=pull9(c,g!==null)*dt;if(D.dips&&c.air.launch&&!c.fall){const w9=still(c.s).t.y*c.v;c.vh-=c.dip9===undefined?0:w9-c.dip9;c.dip9=w9}c.h+=c.vh*dt;if(!D.dips&&c.air.launch&&!c.fall&&g===null&&c.h<1){c.h=1;c.vh=Math.max(c.vh,0)}const w=cell(c.s).w,out=Math.abs(c.u)>w+2.5;
  if(!c.fall){if(g!==null&&c.h<=g){if(out)c.fall=1;else if(c.h>g-3.5){const k=clamp(-c.vh/33,.4,1);c.h=g;c.vh=0;c.air=null;c.oops=0;c.shake=Math.max(c.shake,k);sfx('land',c,k);
     if(Math.abs(wrap(c.s-S.s))<250)for(let i=0;i<10+k*14;i++)bits.push({s:c.s,p:wpos(c.s-3+Math.random()*4,c.u+(Math.random()-.5)*5,.3),v:cell(c.s).t.clone().multiplyScalar(c.v*(.3+Math.random()*.4)).addScaledVector(cell(c.s).r,(Math.random()-.5)*50).addScaledVector(cell(c.s).u,Math.random()*22),l:.25+Math.random()*.35,col:[8,3.4,.8]})}
    else c.fall=2}else if(c.h<-4)c.fall=2}
  if(c.fall&&(c.h<-32||c.fall==2&&g!==null&&!out))return missed(c);
  if(c.air)to=c.fall?-.5:Math.atan2(c.vh,Math.max(c.v,80))+(c.np||0)*(c.np>0?.30:.16)}
 c.pt+=(to-c.pt)*Math.min(1,dt*7)}
// whoever hit you just before gets the credit. Otherwise you come back with an empty boost bar
function missed(c){const short=c.fall==2,by=c.thrown&&race.t-c.thrown.t<4?c.thrown.by:null,rest=c.air?.launch?Math.max(0,c.air.e-c.s)/330:0;destroy(c,by);if(c.dead)c.dead+=rest;if(!by)c.blown=true;
 if(c===S){S.killer=by?by.name+' threw you off the track':'You missed the landing';S.why=c.cold?'You missed the hot air. Steer into the rising air to get high enough.':short?'You were too slow to reach the other side. Keep the throttle down: nose down gives you speed.':'You came down next to the track. Take off straight, and keep steering in the air.'}}
// Without boost the track carries you, with boost you are on your own. tooFast goes from 0 to 1 between 850 and 990 km/h
const tooFast=v=>ss(235,275,v),grip=v=>1-WIDE*tooFast(v),corner=()=>D.slip?.7:.65; // corner: the part of a corner you have to steer yourself, the game does the rest
const WIDE=.25,LEAN=.15,GRIND=111; // how much less sharply you turn at boost speed, and the part of your speed that leaning on the air cushion costs per second. GRIND: the speed (400 km/h) that grinding along a wall drags you down to, boost or not
const BURN=20; // health per second for boosting on an empty tank
function step(S,{st,th,br,bo},dt){const f=frame(S.s);
 const tur=S.turbo>0;bo=bo&&S.v>30&&!S.rep&&!tur&&!(S.jam>0);S.burn=bo&&S.en<=.001&&(S.burn||S.hp>5||S.armour.length>0)&&race.mode=='race'&&!S.fin;if(S.en<=.001&&!S.burn)bo=false;
 if(S.burn){S.hp-=soak(S,BURN*dt);if(S===cars[cars.length-1]){const l=S.dmg[S.dmg.length-1];if(l&&l.k=='Overboosting')l.d+=BURN*dt;else S.dmg.push({k:'Overboosting',d:BURN*dt})}S.quiet=0;S.shake=Math.max(S.shake,.14);if(S.air?.launch)S.hp=Math.max(S.hp,1);if(S.hp<=0){destroy(S,null);S.blown=true;return}}
 S.tb+=((tur?1:0)-S.tb)*Math.min(1,dt*(tur?16:3));S.en=clamp(S.en+(bo?-.3:tur?0:.11*(1+1.5*(S.behind||0)))*dt,0,1);const lit=bo||tur||S.pad>0;if(lit&&!S.lit&&S.boost<.2)S.shake=Math.max(S.shake,.45);S.lit=lit;S.boost+=((lit?1:0)-S.boost)*Math.min(1,dt*(lit?10:7));
 if(PADS.some(p=>Math.abs(S.s-p)<22)&&!S.air&&Math.abs(S.u)<6){if(S.pad<=0)sfx('pad',S);S.pad=.7}S.pad-=dt;
 const fly9=S.air&&!S.fall;if(fly9&&br)th=0;const top=(th*205+S.boost*95)*S.pace*(1+DRAFT*S.draft*th);S.np=(S.np||0)+((fly9?br?1:th?-1:0:0)-(S.np||0))*Math.min(1,dt*6);
 // turbo is a kick on top of the speed you have. While it lasts you keep that speed, afterwards it glides away
 if(tur&&S.kick>0){const k=S.kick*(1-Math.exp(-dt*13));S.v+=k;S.kick-=k}
 if(tur)S.rush=true;else if(S.v<320)S.rush=false;
 if(fly9){S.v+=top>S.v?(top-S.v)*dt*(.55+S.boost*.6+S.draft*.5):-(S.v-top)*dt*(br?.17:th?.12:.06);S.v+=Math.max(0,-S.np)*16*dt;if(S.rush&&S.v>347&&!tur)S.v-=(S.v-347)*dt*.9;if(S.air.pull||S.air.launch)S.v-=40*f.t.y*dt}
 else S.v+=(top-S.v)*dt*(top>S.v?.55+S.boost*.6+S.draft*.5:.28*(1-S.tb)+br*1.2);if(S.rush&&!S.air&&S.v>320)S.v-=(S.v-320)*dt*.35*(1-S.tb);
 S.st=mix(S.st,st,Math.min(1,dt*9));
 const bend=f.kx*S.v;S.yaw+=S.air?((S.fall?0:S.st)-bend*.65-S.yaw*(S.air.launch?.5:1.6-Math.abs(S.st)*.8))*dt:((S.st*1.15+Math.max(0,S.st*Math.sign(bend))*Math.sign(bend)*Math.abs(bend)*.2)*grip(S.v)-bend*corner()-S.yaw*(D.slip?1.35:1.6))*dt;
 const lim=f.w-3.7,fast=Math.max(tooFast(S.v),ss(.1,.6,S.boost)); // the cushion lets go as soon as you boost
 // air cushion: near a wall the outward slide fades to nothing, unless the player steers into it. Leaning on it costs speed, more the closer you are, and with boost it can't hold you
 if(!(S.jam>0)&&!S.air)for(const d of[-1,1])if(S.st*d<.25){const m=Math.asin(clamp(((lim-S.u*d)*7+f.ws*S.v)/Math.max(S.v,20),-.5,1));if(S.yaw*d>m){S.yaw=mix(m*d,S.yaw,fast);S.v*=1-dt*LEAN*(1-fast)*clamp(1-(lim-S.u*d)/4,0,1)}}
 S.u+=S.v*Math.sin(S.yaw)*dt;S.grind=false;
 // the wall. The ship turns along it and slides, for as long as the corner or the player pushes it there. The longer, the more speed that costs; on: seconds against the wall. A hit at 30 degrees costs another 25%
 if(!S.air){if(Math.abs(S.u)>lim){const d=Math.sign(S.u),x=S.yaw*d;S.u=d*lim;
  if(x>-.01){if(x>.04&&!(S.on>0)){sfx('wall',S,x);S.v*=1-.25*clamp((x-.26)/.26,0,1);if(x>.26)S.shake=Math.max(S.shake,Math.min(1,x*3))}
   S.on=(S.on||0)+dt;S.grind=true;if(x>0)S.yaw*=Math.exp(-dt*30);S.v-=Math.max(0,S.v-GRIND)*dt*3*Math.min(1,S.on/.15)}
  for(let n=S.on>.1?0:3;n<4;n++){const q=sparks.find(q=>q.l<=0);if(q){q.l=.35+Math.random()*.35;q.p.copy(f.p).addScaledVector(f.r,d*(f.w-.3)).addScaledVector(f.u,.5+Math.random());q.v.copy(f.t).multiplyScalar(S.v*(.45+Math.random()*.4)).addScaledVector(f.r,-d*Math.random()*22).addScaledVector(f.u,Math.random()*18)}}}else S.on=Math.max(0,(S.on||0)-dt*2)}
 S.s+=S.v*Math.cos(S.yaw)/(1-S.u*f.kx)*dt;S.t+=dt;S.shake*=Math.exp(-dt*5);
 if(S.s>=L){S.s-=L;S.lap++;if(S.lap>1&&race.mode=='race'&&(!S.best||S.t<S.best))S.best=S.t;S.t=0}
 fly(S,dt);if(S.dead)return;
 S.roll+=((S.st*.55+S.yaw*.5)-S.roll)*Math.min(1,dt*6)}
