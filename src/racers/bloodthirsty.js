/* ---------- The Bloodthirsty: burns its own health for speed and drains it back from others ---------- */
{const TIME=1,KICK=550/3.6,COST=70,TURBOCD=20,  // turbo: seconds, speed on top of what you have, health it costs, seconds to recharge
 REACH=9,LASTS=4,HARM=25,BITE=50,SIPHONCD=12;          // siphon: metres to each side from middle to middle (the energy around your wings reaches the other ship; two ships bump at 6.4), seconds, health they lose, health you get, seconds to recharge
const can=c=>c.turboT<=0&&c.jam<=0&&c.hp>COST+4;
// A stealth bomber shaped like a bat: one flat wing from the nose to the engines at its tips, and a pointed tail. Nothing else.
// All places are [right, up, back] in metres, twice: where they are, and swung out. Only boosting uses the second place, to go a bit the other way: the wings sweep back
const FRONT=[[1.10,.24,-3.05],[1.10,.24,-3.3]],BACK=[[.36,.20,2.3],[.36,.20,2.3]],MID=[[2.0,.92,.35],[3.0,.27,-.5]],
 // the engine: its point, where it is widest, where the nozzle starts and where the fire comes out
 POD=[[[3.05,1.46,-1.7],[5.45,.27,-3.7]],[[3.2,1.54,.7],[5.6,.27,-1.5]],[[3.3,1.60,2.4],[5.75,.27,.1]],[[3.32,1.61,2.85],[5.78,.27,.55]]],
 // the back edge: points and the hollows between them
 EDGE=[POD[2],[[2.8,1.30,2.0],[4.8,.25,.6]],[[2.45,1.10,3.2],[4.35,.24,2.0]],[[1.95,.80,2.1],[3.3,.23,1.4]],[[1.55,.56,2.9],[2.55,.22,2.7]],[[.95,.36,2.35],[1.40,.21,2.25]],BACK];
const PARTS=5,tailAt=t=>[0,.20+.10*t*t,2.3+2.7*t];
// with the siphon each wing goes on a little past its engine, as energy: the same straight front edge and the same slope, and one more point at the back
const AURA=(()=>{const path=(q,t)=>{const k=Math.min(t,.9999)*(q.length-1),n=Math.floor(k);return q[n].map((v,d)=>v+(q[n+1][d]-v)*(k-n))},
  F=[FRONT[0],POD[1][0]],T=[5.0,2.58,2.0],B=[POD[1][0],[3.3,1.60,1.6],[3.4,1.62,2.4]],C=[T,[4.45,2.28,1.75],[4.15,2.10,2.75],[3.4,1.62,2.4]],out=[];
 for(let i=0;i<=12;i++){const a=path(F,i/12);out.push([a,a,path([FRONT[0],T],i/12)])}
 for(let i=1;i<=12;i++){const a=path(B,i/12);out.push([a,a,path(C,i/12)])}return out})();
const ship=({tri:flat,sec,loft,both,rib,link})=>{
 // the middle: a sharp ridge that rises behind the nose and narrows towards the tail
 const N=[0,.02,-5.1],R1=[0,.58,-2.7],R2=[0,1.02,-.5],R3=[0,.52,2.3],K1=[0,-.26,-1.6],K3=[0,-.02,2.3];
 loft([sec(-3.2,.05,.42,.25,.5),sec(-2.3,.27,.74,.4,.5),sec(-1.3,.30,1.0,.55,.5),sec(-.3,.05,1.02,.7,.5)],1);
 // a row of spikes over the ridge, that goes on over the tail
 const spike=(z,y,w,l,h,m)=>{const a=[-w,y-.12,z],b=[0,y+.02,z-l*.35],c=[w,y-.12,z],d=[0,y-.05,z+l*.45],t=[0,y+h,z+l];for(const[p,q]of[[a,b],[b,c],[c,d],[d,a]])flat(p,q,t,m)};
 [[.15,.94,.19,1.15,.62],[.95,.80,.16,1.0,.50],[1.68,.65,.13,.85,.40]].forEach(q=>spike(...q,4));
 for(const s of[-1,1]){const F=[FRONT[0][0]*s,...FRONT[0].slice(1)],B=[BACK[0][0]*s,...BACK[0].slice(1)],Q=[.52*s,.62,-1.0];
  for(const t of[[N,F,Q],[N,Q,R1],[R1,Q,R2],[Q,R3,R2],[Q,F,B],[Q,B,R3],[N,K1,F],[F,K1,B],[K1,K3,B]])flat(...t,0);
  const two=(q,d=0)=>q.map(p=>[p[0]*s,p[1]+d,p[2]]),tri=(a,b,c)=>both(3,k=>[a[k],b[k],c[k]],9),E=EDGE.map(q=>two(q)),P=POD.map(q=>two(q)),rim=[two(FRONT),P[1],...E],nose=[N,N];
  // the wing is thick in the middle and sharp all around
  for(const d of[.15,-.13])rim.forEach((q,i)=>tri(two(MID,d).map((p,k)=>k?[p[0],p[1]-d*.45,p[2]]:p),q,rim[(i+1)%rim.length]));
  // a light along the whole edge: the front, around the engine and the back
  const out=P.map(q=>q.map(p=>[p[0]+.31*s,p[1],p[2]]));
  rib(nose,rim[0],.02,7,2.5);rib(rim[0],P[1],.05,7,1);rib(P[0],out[1],.035,7,1.4);rib(out[1],out[2],.05,7,1);for(let i=0;i<E.length-1;i++)rib(E[i],E[i+1],.05,7,1);
  rib(P[0],P[1],.03,0,10,6);rib(P[1],P[2],.30,0,.94,6);rib(P[2],P[3],.27,2,.9,6);rib(P[3],P[3].map(p=>[p[0],p[1],p[2]+.03]),.22,3,.01,6)}
 // the tail goes on where the body stops, at the same angle, and ends in a point. Five pieces of twenty health
 for(let i=0;i<PARTS;i++){const a=tailAt(i/PARTS),b=tailAt((i+1)/PARTS);link(i+1,a);
  const cut=(q,z,t)=>{const w=.36*(1-t)+.005,h=1-t;return[[-w,q[1],z],[0,q[1]+.32*h,z],[w,q[1],z],[0,q[1]-.22*h,z]]},c=cut(a,a[2]+(i?.05:0),i/PARTS),d=cut(b,b[2],(i+1)/PARTS),m=i<3?0:4;
  for(let k=0;k<4;k++){const n=(k+1)%4;flat(c[k],c[n],d[k],m);flat(c[n],d[n],d[k],m)}for(const q of[c,d]){flat(q[0],q[1],q[2],2);flat(q[0],q[2],q[3],2)}
  // the row of spikes goes on, smaller and smaller
  if(i<3)spike(a[2]+.20,a[1]+.32*(1-(i+.35)/PARTS),.115-.02*i,.74-.13*i,.34-.07*i,4)}
 link(0);
 return{aura:AURA,tips:[12,16,20].map(i=>[AURA[i][0],AURA[i][2]]),flames:[{a:POD[3][0],b:POD[3][1],w:.23,h:.21,l:1.25}],tail:tailAt,parts:PARTS,back:1.3,joint:FRONT[0].slice(0,2),wing:[POD[3],POD[1],EDGE[2],EDGE[4],POD[0]]}};
// its scene in the menu: the pedestal is waiting without light. Far behind it a nose lights up red. The siphon switches on: its light races from the nose over the whole ship. The turbo kicks in, it rushes over, and that sets the pedestal alight
const show={time:4.750,turn:2.930,at(t,s){const T=1.900,FAR=-38,k=t-T,u=clamp((t-3.150)/1.400,0,1),go=k<0?FAR-1.500*ss(1.450,T,t):t<3.150?FAR-1.500+90*Math.min(1.300,k/.42)**1.500:-40*(1-u)**3,hit=ss(.27,.34,k),lit=.18*ss(-1,-.80,k)+.57*clamp((k+.85)/.78,0,1)+.25*ss(-.12,0,k);
 return{go,dark:1-lit,lamp:1,stand:.38+.62*hit,ring:hit*(1+2.200*Math.exp(-Math.max(k-.34,0)*4)),boost:k<-.04?-1:1-ss(.45,1,u),wing:1-ss(.68,.90,u),nose:ss(.20,.90,t)*1.100*(1-ss(.3,1,lit)),
  draw(beam){const v=k<0?0:1-ss(.40,.95,k);if(v){const f=Math.min(go-4,30);for(const r of[-3.200,3.200])beam([r,.3,Math.max(FAR,f-40)],[r*.9,.5,f],.13,[8,.10,.16],v,0);beam([0,-.1,Math.max(FAR,f-40)],[0,.1,f],.20,[8,.25,.20],v,0)}}}}};
racer('bloodthirsty',{show,icon:['#ff2b3c','<path fill="currentColor" stroke-width="1" d="M12 9.500l.8-3 1.200 2L15.300 5l.7 4C18 6.800 20.300 6.300 23 7c-1.600 1.600-2.200 3.600-2.200 6-1.900-1-3.300-.7-4.400.9-1.400-.7-2.600-.2-3.200 1.200L12 19l-1.200-3.900c-.6-1.400-1.800-1.900-3.200-1.200-1.100-1.600-2.500-1.900-4.400-.9 0-2.400-.6-4.400-2.200-6 2.700-.7 5-.2 7 2l.7-4L10 8.500l1.200-2z"/>'],hull:ship,name:'The Bloodthirsty',text:'Burns its own health for insane speed, and drains it back from others.',
// turbo needs nearly all of its health, so before the last lap a bot doesn't overboost
keeps:()=>101,items:{
// what the menu shows of it: the tail tears off, and that burst of energy shoots it away
turbo:{demo:{time:3.700,at(t,s){const T=.45,B=1.600,k=t-T,u=clamp((t-B)/1.250,0,1),go=dash(t,T,B);return{go,hp:k<0||u>=1?100:30,wing:-ss(T-.12,T+.03,t)*(1-ss(.5,1,u)),boost:k<0?0:1-ss(.45,1,u),ring:1+1.500*(k<0?0:Math.exp(-k*6)),
 draw(beam){const v=k<0?0:1-ss(.22,.62,k);if(!v)return;const H=s.ship.hull,[,h,b]=H.tail(.3),a=go-b-H.back,f=Math.min(a,30);beam([0,h,f-75*Math.min(1,k*4)],[0,h,f],.10,[1.400,2.600,4.600],v,0);if(a<30){beam([0,h,a-14],[0,h,a],.36,[2.600,4.600,8],v,0);beam([0,h,a-7],[0,h,a],.20,[11,13,16],v,0)}}}}},name:'Turbo',icon:'M3 4l8 8-8 8V4zm9 0l9 8-9 8V4z',text:'A hard kick: '+Math.round(KICK*3.6)+' km/h on top of the speed you have. Costs '+COST+' of your 100 health.',
 TIME,state:{turbo:0,turboT:0,tb:0,kick:0},off:{turbo:0},ready:c=>c.turboT<=0&&c.hp>COST+4,
 use(c){if(!can(c)){if(c===S&&!c.turbo)say(c.turboT>0?'Turbo is recharging':c.jam>0?'Systems jammed':'Turbo needs more than '+(COST+4)+' health');return}
  c.hp-=COST;c.quiet=0;c.turbo=TIME;c.kick=KICK*c.pace;c.turboT=TURBOCD;c.shake=1.4;sfx('turbo',c)},
 tick(c,dt){c.turbo=Math.max(0,c.turbo-dt);c.turboT=Math.max(0,c.turboT-dt)},
 hud:c=>[c.turbo>0?'Hold on':c.turboT>0?c.turboT.toFixed(1)+' s':c.hp<=COST+4?'Too little health':'Costs '+COST+' health',c.turbo>0?c.turbo/TIME:1-c.turboT/TURBOCD],
 bot:(c,see)=>can(c)&&(see.homing||c.quiet>1.5&&see.flat()&&Math.random()<.12),
 draw(c,{pos,rr,up:u,fw}){if(c.tb<=.05)return;const k=c.tb,H=c.grp.hull,z=c.turbo>0?1:k,[,h,b]=H.tail(clamp(c.tail,0,1)),jet=(a,l,w,...q)=>beam(a,a.clone().addScaledVector(fw,-l),w,...q);
  // out of the wound where the tail was: blue like boost, but almost white, and only here. The engines just burn as with boost
  const a=pos.clone().addScaledVector(u,h).addScaledVector(fw,-b-H.back);const L=c===S?Math.max(2,cp.distanceTo(a)-3):99; // your own ends just before the camera
  jet(a,Math.min(L,13+Math.random()*5)*k,.36,2.6*k,4.6*k,8*k);jet(a,Math.min(L*.6,6+Math.random()*3)*k,.20,11*k,13*k,16*k);jet(a,75*k*z,.1,1.4*k,2.6*k,4.6*k);}},
// it drains the light out of the ring under it
siphon:{demo:{time:3.800,at(t){const on=ss(.2,.4,t)*(1-ss(2.900,3.200,t));return{wing:on,ring:1-.92*ss(.5,2.300,t)*(1-ss(3,3.600,t)),draw(beam){for(let i=0;i<14;i++){const p=(t-.45)*1.250-(i*.618)%1,q=p%1;if(p<0||t-.45-q/1.250>1.900)continue;const a=i*2.400,w=x=>[Math.cos(a)*(4.120*(1-x)+Math.sin(x*3.140)*1.100),-2.550*(1-x)-.05+Math.sin(x*3.140)*.5,Math.sin(a)*(4.120*(1-x)+Math.sin(x*3.140)*1.100)],e=Math.min(1,q+.09),m=Math.min(1,q+.18);beam(w(q),w(e),.09,[9,.12,.20],1,.1);beam(w(e),w(m),.09,[9,.12,.20],.3,1)}}}}},name:'Siphon',icon:'M12 2c4 5 7 8.500 7 12.500a7 7 0 0 1-14 0C5 10.500 8 7 12 2zm-3.500 12a3.500 3.500 0 0 0 3.500 3.500v2A5.500 5.500 0 0 1 6.500 14z',text:'For '+LASTS+' seconds, everyone you pass closely loses '+HARM+' health, and you get '+BITE+'.',
 state:{siphon:0,siphonT:0,had:null,bites:[],wing:0},off:{siphon:0},ready:c=>c.siphonT<=0,
 use(c){if(c.siphonT>0||c.jam>0){if(c===S&&!(c.siphon>0))say(c.jam>0?'Systems jammed':'Siphon is recharging');return}c.siphon=LASTS;c.siphonT=SIPHONCD;c.had=new Set();sfx('siphon',c)},
 tick(c,dt){c.siphonT=Math.max(0,c.siphonT-dt);if(!(c.siphon>0))return;c.siphon=c.fin?0:Math.max(0,c.siphon-dt);
  // everyone only once each time you use it
  for(const o of cars)if(o!==c&&!c.had.has(o)&&!o.dead&&!o.fin&&!(o.inv>0)&&Math.abs(wrap(o.s-c.s))<10&&Math.abs(o.u-c.u)<REACH&&Math.abs(o.h-c.h)<7){c.had.add(o);NET.ev(5,c.id,o.id);c.hp=Math.min(100,c.hp+BITE);if(c===S)say('Drained '+o.name+': +'+BITE+' health');this.bite(c,o)}},
 // whoever flies the hunter decides that it hit, whoever flies the victim takes the health
 bite(c,o){c.bites=[...c.bites.filter(b=>b.t<.5),{o,t:0}];sfx('bite',c);if(o===S)say(c.name+' drained you');hurt(o,HARM,c,'Siphon',{raw:true})},
 hud:c=>[c.siphon>0?'Pass someone!':c.siphonT>0?c.siphonT.toFixed(1)+' s':'Ready',c.siphon>0?c.siphon/LASTS:1-c.siphonT/SIPHONCD],
 bot:(c,see)=>c.siphonT<=0&&c.jam<=0&&(c.tb>.3&&!!see.ahead||c.hp<70&&see.near(40)>0)&&Math.random()<.1-see.q*.02,
 draw(c,{pos,rr,up:u,fw},dt){// boosting folds the wings back a bit, the turbo all the way
  c.wing+=((c.siphon>0?1:c.turbo>0?-1:-.22*(c.boost||0))-c.wing)*Math.min(1,dt*(c.siphon>0||c.turbo>0?14:7));// the wings themselves light up, see the ship
  // what it takes rips out of the other ship and into this one
  c.bites=c.bites.filter(b=>{if((b.t+=dt)>.5||!b.o.P)return false;const e=b.o.P.pos,q=b.t/.5,g=(1-q)*(1-q);bubble(e,3+3*q,2.2*g,.1*g,.15*g,1);
   for(let i=0;i<9;i++){const t0=clamp(q*1.9-i*.09,0,1),t1=clamp(t0+.16,0,1);if(t0>=1)continue;const w=(t,h)=>e.clone().lerp(pos,t).addScaledVector(u,Math.sin(t*Math.PI)*(1.2+1.5*Math.sin(i*2.4))).addScaledVector(fw,Math.sin(t*Math.PI)*2.5*Math.cos(i*2.4));beam(w(t0),w(t1),.62,20*(1-q*.6),1*(1-q),1.3*(1-q))}return true})}}},
sfx:{siphon:o=>{tone(o,'sine',46,96,.7,.9);tone(o,'sawtooth',70,140,.6,.1);burst(o,'bandpass',240,1100,1.2,.7,.5)},
 bite:o=>{tone(o,'sine',120,34,.42,1.7);burst(o,'lowpass',1500,140,.8,.22,1.1);burst(o,'bandpass',420,1900,1.4,.34,.55,.06)}}})}
