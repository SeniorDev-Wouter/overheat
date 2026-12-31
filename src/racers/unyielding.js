/* ---------- The Unyielding: wears what you fire at it, and vents its heat ---------- */
{const HEAL=15,JAMMED=5,                                 // vent: health per second, seconds it is out after a hit while it is on
 PULL=18,HOLD=2.5,RECHARGE=14,PIECES=5,EVERY=.35; // magnet: metres, seconds it works, seconds to recharge, how many pieces of rail it tears off, seconds between them
// The head and gills of an axolotl under the shell of a sea turtle. What the magnet tears off the rails lands on the plates of that shell (carapace, scute and tileAt in ships.js). The gills are cooling fins.
// The engines are two curved slits along its rear edge
const UP=.20,ship=({sec,loft,both,tri})=>{
 // the shell: a dark one with grooves that light up, white plates on it, and a ridge in the driver's colour
 const T=14,A=[0,.1,.2,.3,.4,.5,.6,.7,.8,.88,.95,1],MID=[0,-.05,2.7];for(const e of[-1,1]){for(let i=0;i<T;i++){const t=i/T,q=(i+1)/T;for(let k=0;k<A.length-1;k++){const a=carapace(e,A[k],t,-.05),b=carapace(e,A[k+1],t,-.05),c=carapace(e,A[k],q,-.05),d=carapace(e,A[k+1],q,-.05);tri(a,b,c,17);tri(b,d,c,17)}
   const r=carapace(e,1,t,-.05),s=carapace(e,1,q,-.05),low=p=>[p[0]*.55,-.34,p[2]];tri(r,s,low(r),14);tri(s,low(s),low(r),14);
   const k=(f,o)=>carapace(e,o?0:.05,f,o?.18:.04);tri(k(t,1),k(q,1),k(t,0),4);tri(k(q,1),k(q,0),k(t,0),4)}
  for(const q of SCUTES)scute(e,q,.07,.12,.89,(a,b,c,s)=>tri(a,b,c,s==2?14:10));
  // the rear edge, and under it the slit: thin near the tail, thicker where it curves down
  const edge=a=>carapace(e,a,1.045,-.04),inner=a=>{const p=edge(a),k=clamp((a-.10)/.25,0,1);return[p[0]*(1-.13*k),p[1]*(1-.16*k)-.15*k,p[2]-.05*k]};
  for(let k=0;k<A.length-1;k++){const a=A[k],b=A[k+1],p=carapace(e,a,1,-.05),q=carapace(e,b,1,-.05),r=edge(a),s=edge(b),m=inner(a),n=inner(b);tri(p,q,r,18);tri(q,s,r,18);tri(r,s,m,3);tri(s,n,m,3);tri(m,n,MID,14)}
  const r=inner(1),l=[r[0]*.55,-.34,r[2]-.3];tri(r,l,MID,14);tri(l,[0,-.34,2.7],MID,14)}
 loft([sec(-4.75,.70,.16+UP,-.10+UP,.75),sec(-4.45,1.18,.36+UP,-.24+UP,.72),sec(-3.6,1.52,.60+UP,-.32+UP,.66),sec(-2.8,1.34,.74+UP,-.32+UP,.6),sec(-1.9,1.0,.60+UP,-.28,.6)],10);
 loft([sec(-4.05,.55,.46+UP,.30,.8),sec(-3.35,.74,.82+UP,.4,.7),sec(-2.4,.52,.94+UP,.5,.6)],1);
 loft([sec(-2.1,.94,.55,-.30,.6),sec(-1.0,1.35,.55,-.36,.62),sec(1.2,1.5,.5,-.38,.7),sec(2.6,1.2,.4,-.34,.7)],14);
 for(const s of[-1,1]){
  // a gill: a spine with four teeth along its upper edge. Folded back along the neck, or fanned out
  for(let g=0;g<3;g++){const up=[.75,.32,-.06][g],root=[s*(1.12+.08*g),(.56+UP)-.26*g,-2.75+.12*g],place=k=>{const d=(k?V(s,up*1.15,.12):V(s*.62,up*.80+.12,.80)).normalize(),L=(k?2.85:1.65)*(1-.08*g),w=V(0,1,0).addScaledVector(d,-d.y).normalize(),n=V().crossVectors(d,w);return(t,h,o)=>V(...root).addScaledVector(d,t*L).addScaledVector(w,h).addScaledVector(n,o).toArray()};
   for(let j=0;j<4;j++){const t0=j/4,t1=(j+1)/4,W=(k=>.58*(k?1.3:1)*(1-.42*t0)),low=.20*(1-.8*t0),low1=j==3?0:.20*(1-.8*t1);
    for(const o of[.05,-.05])both(12,k=>{const f=place(k),a=f(t0,-.10*(1-t0),0),b=f(t1,-.10*(1-t1),0),c=f(t0,low,o),d=f(t1,low1,o*.5),T=f(t0+.30,W(k),0);return[a,b,c,b,d,c,c,d,T,a,b,d]},16)}}}
 return{flames:[.34,.44,.54,.64,.74,.83,.91,.97].map(a=>{const p=carapace(1,a,1.045,-.04);return{a:[p[0]*.935,p[1]*.92-.075,p[2]-.03],w:.40-.22*a,h:.13+.10*a,l:.70+.45*a}}),pods:[1.5,1.9,1.2,.3],tip:[1.75,.05,3.25],gills:true,shell:true}};
// its scene in the menu: it tears the glowing ring of its pedestal to pieces and wears them as its shell. Then it lets go of everything at once and is gone
const show={time:6.300,at(t,s){const OFF=3.700,GO=3.980,k=t-GO,u=clamp((t-4.950)/1.250,0,1),on=i=>clamp((t-.6-i*.21)/.45,0,1),off=i=>clamp((t-OFF-(i>>1)*.035)/.6,0,1);let load=0;for(let i=0;i<10;i++)load+=(on(i)>=1?1:0)*(1-off(i));
  return{lamp:1,ring:1,boost:k<0?.7*ss(OFF,GO,t):1-ss(.5,1,u),pull:t>.35&&t<3.100,piece:i=>[on(i),off(i)],
  go:k<0?-1.100*ss(OFF+.05,GO,t):t<4.950?-1.100+52*(k/.45)**1.900:-40*(1-u)**3,y:-.045*load,
  draw(beam){const v=k<0?0:1-ss(.3,.85,k);if(v)for(const r of[-1.600,1.600])beam([r,-.1,-1.500],[r,.2,Math.min(52*(Math.min(k,.45)/.45)**1.900-4,34)],.12,[1,3.400,7],v,0)}}}};
racer('unyielding',{hull:ship,show,icon:['#2f9dff','<path fill="currentColor" stroke="none" d="M11 2.500C6.500 3.600 3.500 7.600 3.500 12c0 1.200.2 2.200.5 3.200L11 11zM13 2.500c4.500 1.100 7.500 5.100 7.500 9.500 0 1.200-.2 2.200-.5 3.200L13 11zM11 13.400l-6.200 3.700C6.200 19.600 8.400 21.200 11 21.800zM13 13.400l6.200 3.700c-1.400 2.500-3.600 4.100-6.200 4.700z"/>'],name:'The Unyielding',text:'Hard to stop: wears what you fire at it and vents its heat to recover.',
// a bot burns more health than others, because it gets it back
keeps:()=>28,bold:true,items:{
// what the menu shows of it: glowing hot, and the heat streams out of its fins until it has cooled down
repair:{demo:{time:5.600,at(t,s){const c=s.c;return{hp:t<1?10:Math.min(100,10+(t-1)*30),rep:t>.8&&t<4.200,draw(beam){const g=clamp(c.gill||0,0,1)*(.25+.75*(c.heat||0));if(g<.03)return;for(const e of[-1,1])for(let i=0;i<3;i++){const n=[.75,.32,-.06][i],q=Math.hypot(1,n*1.150,.12),L=2.850*(1-.08*i),at=k=>[e*(1.120+L*.62/q+k*.5),.76-.26*i+n*1.150*L*.62/q+.2+k*.35+Math.sin(time*15-k*5+i*2)*.16*k,2.750-k*6.500];for(let k=0;k<9;k++){const f=x=>(1-x/9)**2*Math.min(1,x*.7)*g;beam(at(k/9),at((k+1)/9),.42,[1.500,.32,.05],f(k+1),f(k))}}}}}},name:'Vent',icon:'M10 22L1.500 10.500l3.500-2.500 7 13zM10.500 18V2h3v16zM14 22l8.500-11.500L19 8l-7 13z',text:'Opens your cooling fins: the heat streams out and your health comes back. No boosting while they are open. A hit jams them for '+JAMMED+' seconds.',
 state:{rep:false,repT:0},off:{rep:false},
 use(c){if(!c.rep&&(c.repT>0||c.jam>0)){if(c===S)say('Your fins are jammed');return}if(!c.rep&&c.hp>=100)return;c.rep=!c.rep;sfx(c.rep?'repOn':'repOff',c)},
 tick(c,dt){c.repT=Math.max(0,c.repT-dt);if(c.rep){c.hp=Math.min(100,c.hp+HEAL*dt);if(c.hp>=100){c.rep=false;sfx('repOff',c)}}},
 shot(c){if(!c.rep)return;c.repT=JAMMED;c.rep=false;sfx('repOff',c);if(c===S)say('Fins jammed')},
 hud:c=>[c.repT>0?'Jammed '+c.repT.toFixed(1)+' s':c.rep?'Cooling, no boost':c.hp>=100?'Health is full':'Ready',c.hp/100],
 // only when it has burned what it can spare: repairing costs it its boost
 bot:(c,see)=>!c.rep&&c.repT<=0&&c.jam<=0&&!(c.lap>=LAPS&&c.s>L*.7)&&c.hp<34+see.q*5&&c.en<.35&&Math.random()<.4,
 draw(c,{pos,rr,up:u,fw}){if(!c.rep)return;
  // the heat streams off the fins, less and less while they cool down
  const g=(c.gill||0)*(.25+.75*(c.heat||0));for(const e of[-1,1])for(let i=0;i<3;i++){const n=[.75,.32,-.06][i],q=Math.hypot(1,n*1.15,.12),L=2.85*(1-.08*i),at=k=>pos.clone().addScaledVector(rr,e*(1.12+L*.62/q+k*.5)).addScaledVector(u,.76-.26*i+n*1.15*L*.62/q+.2+k*.35+Math.sin(time*15-k*5+i*2)*.16*k).addScaledVector(fw,2.75-k*6.5);
   // wider and fainter the further it gets
   for(let k=0;k<7;k++){const f=(1-k/7)**2*g;beam(at((k-.35)/7),at((k+1.35)/7),.34+.09*k,.95*f,.20*f,.03*f)}}}},
// it tears the ring under it to pieces and wears them, and they come off again
shield:{demo:{time:5.200,at:t=>({pull:t>.1&&t<2.500,piece:i=>[clamp((t-.3-i*.2)/.45,0,1),clamp((t-3.700-(9-i)*.08)/.5,0,1)]})},name:'Magnet shield',icon:'M5 3h5v9a2 2 0 0 0 4 0V3h5v9a7 7 0 0 1-14 0z',text:'Tears pieces off the rails and catches bullets and rockets. All of it sticks to your ship as extra health, up to '+SHELL+'.',
 state:{mag:1,magOn:false,torn9:0},off:{magOn:false},ready:c=>c.mag>=1,
 // one press: it runs until it is empty, and only works again when it is completely full.
 use(c){if(!c.magOn&&c.jam<=0&&c.mag>=1){c.magOn=true;c.torn9=0}else if(c===S&&!c.magOn)say(c.jam>0?'Systems jammed':'Magnet is recharging')},
 tick(c,dt){this.clang(c);
  if(c.magOn&&c.torn9<PIECES&&(1-c.mag)*HOLD>=c.torn9*EVERY){const n=k=>c.armour.filter(a=>a.k==k).length,d=n('l')-n('m');c.torn9++;stick(c,(d||c.id%2-.5)>0?'m':'l')};
  if(!c.magOn)c.mag=Math.min(1,c.mag+dt/RECHARGE);else if(c.jam>0||(c.mag-=dt/HOLD)<=0){c.magOn=false;c.mag=Math.max(0,c.mag)}},
 // a piece of rail slams onto the hull
 clang(c){for(const a of c.armour)if(a.t>=1&&!a.on){a.on=true;if('lm'.includes(a.k)){if(c===S)sfx('grab',null,'r');c.shake=Math.max(c.shake,.3)}}},
 ghost(c){this.clang(c)},
 catches:(c,q)=>c.magOn&&Math.abs(wrap(q.s-c.s))<PULL&&Math.abs(q.u-c.u)<PULL*.8,
 hud:c=>{const n=c.armour.length;return[(c.magOn?'Pulling':c.mag<1?((1-c.mag)*RECHARGE).toFixed(1)+' s':'Ready')+(n?', +'+Math.ceil(bonus(c))+' health':''),c.mag]},
 bot:(c,see)=>(see.danger||c.hp<75&&Math.random()<.2)&&c.mag>=1&&!c.magOn&&c.jam<=0&&Math.random()<.85-see.q*.2,
 draw(c,{pos,rr,up:u,fw},dt){if(c.loose)c.loose=c.loose.filter(q=>{q.t+=dt;if(q.t>=.9)return false;tileOff(shellM,q.k,q.spot,Math.max(q.t,0),1,pos,rr,u,fw);return true});if(c.magOn){const k=c===S?.22:1;bubble(pos,7.6+Math.sin(time*22)*.15,.35*k,1.9*k,2.6*k,1);for(let i=0;i<5;i++){const a=time*5+i*1.257,R=9+((time*-2+i*.4)%1+1)%1*9,b=V().addScaledVector(rr,Math.cos(a)).addScaledVector(fw,Math.sin(a));beam(pos.clone().addScaledVector(b,R),pos.clone().addScaledVector(b,R-3.5),.1,.5,2.2,3)}}
  c.armour.forEach((a,i)=>{if('lm'.includes(a.k)){
   // a piece of rail flies from its rail to its plate of the shell
   const e=a.k=='l'?-1:1,w=cell(c.s).w;
   // half used up: it already comes loose
   if(a.t>=1&&a.v<WORTH[a.k]*.6)return tileOff(shellM,a.k,a.spot||0,0,1-a.v/(WORTH[a.k]*.6),pos,rr,u,fw);
   tileAt(shellM[a.k],a.spot||0,a.t,pos,rr,u,fw,wpos(c.s+12*(1-a.t),e*w,1.2));return}
  const ang=a.a+time*(2.4+a.e*.5),R=mix(24,a.k=='b'?5.6:6.6,a.t)+a.e*.5,p=pos.clone().addScaledVector(rr,Math.cos(ang)*R).addScaledVector(fw,Math.sin(ang)*R*.95).addScaledVector(u,.5+a.e*1.3+Math.sin(ang*2+i)*.25),d=rr.clone().multiplyScalar(-Math.sin(ang)).addScaledVector(fw,Math.cos(ang));
   if(a.k=='b')beam(p.clone().addScaledVector(d,-1.1),p,.09,6,3.4,.9);else if(a.k=='r'&&nR<90)put3(rocketM,nR++,p,V().crossVectors(d,u),d,u.clone().negate(),.8)})}}}})}
