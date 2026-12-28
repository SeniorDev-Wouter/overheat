/* ---------- Monoliths: drawn as meshes and also traced as boxes ---------- */
const addBox=(x,y,z,c,s,hx,hy,hz)=>boxes.push({a:[x,y,z,hx],b:[c,s,hy,hz],r:Math.hypot(hx,hz)});
function buildings(){
if(D.blocks===false){for(let i=0;i<40;i++)addBox(0,-9999-i,0,1,0,1,1,1);return} // no blocks here, these worlds have shapes of their own
for(let s=60;s<L;s+=62)for(const side of[-1,1]){
  if(rnd()<.25)continue;
  const f=frame(s+rnd()*40);if(Math.abs(f.t.y)>.3||f.t.y>.99||f.p.y>200||D.noBlock?.(f))continue;
  const hx=6+rnd()*rnd()*26,hz=7+rnd()*30,r=Math.hypot(hx,hz),d=f.w+9+r+rnd()*rnd()*130+(D.blockGap?.(f)||0),p=f.p.clone().addScaledVector(f.r0||V().crossVectors(f.t,V(0,1,0)).normalize(),side*d);
  let ok=true;for(let i=0;i<N;i+=5)if(Math.hypot(F[i].p.x-p.x,F[i].p.z-p.z)<r+F[i].w+6){ok=false;break}
  if(!ok)continue;
  const top=25+rnd()*rnd()*190*(D.low||1),h=(top+110)/2,y=Math.atan2(f.t.x,f.t.z)+(rnd()-.5)*.7;
  addBox(p.x,f.p.y+top-h,p.z,Math.cos(y),Math.sin(y),hx,h,hz)}
for(let s=1500;s<L-250;s+=610){const f=frame(s),y=Math.atan2(f.t.x,f.t.z),c=Math.cos(y),n=Math.sin(y);if(SPIN.some(q=>s>q[0]-80&&s<q[1]+80)||at(Math.round(s/L*N)).q||D.arches===false||F.some(v=>Math.hypot(v.p.x-f.p.x,v.p.z-f.p.z)<W+48&&v.p.y>f.p.y+25)||Math.abs(f.kx)>.001||Math.abs(frame(s+60).kx)>.001||Math.abs(frame(s-60).kx)>.001)continue;
  addBox(f.p.x,f.p.y+46,f.p.z,c,n,f.w+36,5,9);
  for(const e of[-1,1]){const q=f.p.clone().addScaledVector(V().crossVectors(f.t,V(0,1,0)).normalize(),e*(f.w+27));if(F.some(v=>Math.hypot(v.p.x-q.x,v.p.z-q.z)<v.w+13))continue;addBox(q.x,f.p.y-25,q.z,c,n,8,68,7)}}}

