const pv=new THREE.Matrix4(),vp=new THREE.Matrix4(),cu=V(0,1,0),cp=V(),look=V();let time=0,fr=0,fov=75,first=true;
const EYE={look:0,v:0,h:0,l:0,a:0,g:0};
function place(S,dt,ph){if(first)S.vy=S.yaw;S.vy+=(S.yaw-S.vy)*(1-Math.exp(-dt*12));const f=frame(S.s),h=S.h+1.45+Math.sin(time*2.3+ph)*.07+Math.sin(time*5.1+ph)*.03,cp1=Math.cos(S.pt),sp1=Math.sin(S.pt);
 const fw=f.t.clone().multiplyScalar(Math.cos(S.vy*1.5)).addScaledVector(f.r,Math.sin(S.vy*1.5)).normalize();
 const rg=V().crossVectors(fw,f.u).normalize();fw.multiplyScalar(cp1).addScaledVector(f.u,sp1).normalize();const up=V().crossVectors(rg,fw).multiplyScalar(Math.cos(S.roll)).addScaledVector(rg,Math.sin(S.roll)),rr=V().crossVectors(fw,up);
 const pos=f.p.clone().addScaledVector(f.r,S.u).addScaledVector(f.u,h),G=S.grp,at=G.hull.back?pos.clone().addScaledVector(fw,-G.hull.back):pos; // at: a ship can sit a bit further back than the racer it belongs to

 G.matrixAutoUpdate=false;G.matrix.makeBasis(rr,up,fw.clone().negate()).setPosition(at);if(G.hull.size)G.matrix.setPosition(at.clone().addScaledVector(up,G.hull.rise)).scale(V(...G.hull.size));G.updateMatrixWorld(true);S.si.value.copy(G.matrix).invert();S.ub.value=S.boost;liftWings(S,{pos:at,rr,up,fw},h,dt);moveParts(G,S,dt);S.trail.red.value=clamp(S.wing||0,0,1);S.trail.push(G.matrix,up.clone(),G.hull.wing?m=>wingAt(S,G.hull.wing[0],m):G.hull.tip&&(m=>[G.hull.tip[0]*m,G.hull.tip[1],G.hull.tip[2]]));S.tag=pos.clone().addScaledVector(up,2.9);S.P={pos,rr,up,fw};const seen=!S.dead&&!D.hidden?.(S.s)&&!(S.inv>0&&Math.sin(time*40)>.3);G.visible=seen;S.trail.mesh.visible=!S.dead&&!D.hidden?.(S.s);if(S.dead)S.si.value.makeTranslation(0,9999,0);
 const d=G.userData;d.fR.value.copy(f.r);d.fU.value.copy(f.u);d.fT.value.copy(f.t);d.fL.value.copy(f.p);d.uS.value=S.s;d.uKK.value.set(f.kx,f.ky);d.uWW.value.set(f.w,f.ws);
 return{f,fw,up,rr,pos}}
function pose(dt){D.move?.();if(first){EYE.look=S.yaw;EYE.v=S.v;EYE.h=EYE.l=S.h;EYE.a=0}const ease=k=>1-Math.exp(-dt*k);EYE.look+=(S.yaw-EYE.look)*ease(4.5);EYE.v+=(S.v-EYE.v)*ease(3);EYE.g+=((S.grind&&!S.dead?1:0)-EYE.g)*ease(6);if(!S.dead){EYE.h+=(Math.max(S.h,-5)-EYE.h)*ease(S.air?(S.vh<0?24:14):16);EYE.a+=((S.air&&!S.fall?1:0)-EYE.a)*ease(S.air?5:4);EYE.l+=(mix(Math.max(S.h,-24)*.72,S.h+1,EYE.a)-EYE.l)*ease(S.vh<-30?15:9)}else if(S.dead<.1)EYE.h=EYE.l=0;const lift=Math.max(EYE.h,ground(S.s-11)||0);
 for(const c of cars)if(c!==S)place(c,dt,c.ph);
 // only the rivals closest to the player take part in reflections and shadows
 const near=cars.filter(c=>c!==S&&!c.dead&&!D.hidden?.(c.s)).map(c=>[wrap(c.s-S.s),c]).filter(q=>q[0]>-45&&q[0]<260).sort((a,b)=>Math.abs(a[0])-Math.abs(b[0])).slice(0,[1,3,5][quality]);
 U.uRv.value=near.length;near.forEach(([,c],i)=>{U.uSR.value[i].copy(c.si.value);U.uBR.value[i]=c.boost;U.uCB.value[i].set(...c.body);U.uCL.value[i].set(...c.liv);U.uPR.value[i].set(...podsOf(c))});U.uPI.value.set(...podsOf(S));
 const{f,fw,up,rr,pos}=place(S,dt,0);
 // turbo: the camera is left behind for a moment, then shoots after you
 const t9=S.turbo>0?WEAPONS.turbo.TIME-S.turbo:9,back=calm?0:9*ss(0,.14,t9)*ss(.85,.22,t9),sp=Math.min(EYE.v/300,1.25),g=frame(S.s-(11.2+S.boost*1.6-sp*1.2+back)),k=first?1:1-Math.exp(-dt*9);
 if(nose){cp.copy(pos).addScaledVector(fw,5.9).addScaledVector(up,.35);cu.copy(up);look.copy(cp).add(fw)}
 else{cp.copy(g.p).addScaledVector(g.r,S.u*.84).addScaledVector(g.u,4.5+lift+EYE.a*2.2+(D.lens?.up||0));cu.lerp(g.u.clone().addScaledVector(g.r,S.roll*.16),k).normalize();const a=frame(S.s+26);look.copy(a.p).addScaledVector(a.r,S.u*.7+EYE.look*9).addScaledVector(a.u,1.7+EYE.l+0)}
 if(!calm){const q=S.boost*.035+sp*.012,z=S.shake*.16;cp.addScaledVector(rr,(Math.random()-.5)*q+Math.sin(time*47)*z).addScaledVector(up,(Math.random()-.5)*q+Math.sin(time*61)*z)}
 const tf=(cam.aspect<1?84:66)+(calm?6:sp*sp*22+S.boost*15+S.tb*19+S.draft*2.5)-EYE.g*3+(D.lens?.wide||0);fov=first?tf:mix(fov,tf,Math.min(1,dt*(tf>fov?8:4)));D.eye?.(cp);cam.fov=fov;cam.position.copy(cp);cam.up.copy(cu);cam.lookAt(look);D.turn?.();cam.updateProjectionMatrix();cam.updateMatrixWorld(true);U.uCam.value.copy(cp);D.light?.();
 // nearest monoliths, favouring those ahead
 const a=V().subVectors(look,cp).normalize();for(const b of boxes){const x=b.a[0]-cp.x,y=b.a[2]-cp.z,l=Math.hypot(x,y);b.d=l-b.r-(x*a.x+y*a.z)*.45}
 boxes.sort((x,y)=>x.d-y.d);for(let i=0;i<NB;i++){U.uA.value[i].fromArray(boxes[i].a);U.uBx.value[i].fromArray(boxes[i].b)}
 // dust and sparks
 const X=lg.attributes.position,C=lg.attributes.aC;let n=0;const ln=(p,q,r,gg,b)=>{X.setXYZ(n,p.x,p.y,p.z);X.setXYZ(n+1,q.x,q.y,q.z);C.setXYZ(n,r,gg,b);C.setXYZ(n+1,0,0,0);n+=2};
 for(const q of dust){q.d-=S.v*dt;if(q.d<-12){q.d+=240;q.u=(Math.random()-.5)*64;q.h=Math.random()*22+.3}const c=frame(S.s+q.d),o=c.p.clone().addScaledVector(c.r,q.u).addScaledVector(c.u,q.h),i=(.1+.35*sp)*ss(235,120,q.d);if(!D.look.dust){ln(o,o,0,0,0);continue}ln(o,o.clone().addScaledVector(c.t,.4+S.v*.016),i*D.look.dust[0],i*D.look.dust[1],i*D.look.dust[2])}
 for(const q of sparks){if(q.l>0){q.l-=dt;q.v.addScaledVector(f.u,-50*dt);q.p.addScaledVector(q.v,dt);const i=q.l*14;ln(q.p,q.p.clone().addScaledVector(q.v,-.018),i,i*.45,i*.1)}else ln(q.p,q.p,0,0,0)}
 for(const q of air){q.z-=(S.v*.55+20)*dt;if(q.z<-14){q.z+=60;q.a=Math.random()*6.283;q.r=3.6+Math.random()*3.2}
  const i=Math.max(S.draft*S.draft,calm?0:S.tb*S.tb*.8)*9*ss(46,30,q.z)*ss(-14,-4,q.z),sq=mix(.35,1,ss(30,2,q.z)),o=pos.clone().addScaledVector(rr,Math.cos(q.a)*q.r*sq).addScaledVector(up,Math.abs(Math.sin(q.a))*q.r*.6*sq+.1).addScaledVector(f.t,q.z);ln(o,o.clone().addScaledVector(f.t,15),i*.7,i*1.05,i*1.3)}
 X.needsUpdate=C.needsUpdate=true;drawWeapons(dt)}
// names float above the other racers; when two overlap, the closest one stays
const tagEl=new Map(),beside=c=>{const q=VOL?.side,a=mod(c.s),b=mod(S.s);return!!q&&Math.abs(a-b)>200&&a>q[0]-60&&a<q[1]+60&&b>q[0]-60&&b<q[1]+60&&c.tag.distanceTo(cp)<190};
function tags(){const used=[],vis=new Set();if(play)for(const[d,c]of cars.filter(c=>c!==S&&!c.dead&&c.tag&&!D.hidden?.(c.s)).map(c=>{const d=wrap(c.s-S.s);return[beside(c)?c.tag.distanceTo(cp):d,c]}).filter(q=>q[0]>-14&&q[0]<330).sort((a,b)=>a[0]-b[0])){
  const p=c.tag.clone().applyMatrix4(cam.matrixWorldInverse);if(p.z>-3)continue;p.applyMatrix4(cam.projectionMatrix);const x=(p.x*.5+.5)*innerWidth,y=(.5-p.y*.5)*innerHeight,k=clamp(1.15-d/420,.72,1.15),w=(c.name.length*8+34)*k,h=24*k;
  if(x<0||x>innerWidth||y<20||y>innerHeight||used.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2&&Math.abs(q[1]-y)<(q[3]+h)/2))continue;used.push([x,y,w,h]);vis.add(c);
  let e=tagEl.get(c);if(!e){e=document.createElement('span');e.style.setProperty('--c',c.col);const n=document.createElement('b');e.append(n,document.createElement('i'));$('tags').append(e);tagEl.set(c,e)}
  marked(e.firstChild,c);e.firstChild.lastChild.textContent=c.name;
  e.lastChild.style.transform='scaleX('+clamp(c.hp/100,0,1).toFixed(2)+')';
  e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(3)})`;e.style.opacity=ss(330,250,d).toFixed(2)}
 for(const[c,e]of tagEl)e.hidden=!vis.has(c)}
function render(dt){tags();reticle();U.uTime.value=time;U.uFr.value=fr++%64;vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(first)pv.copy(vp);
 if(warm&&!TEST)warm=null;if(warm){const l=warm.made.map(m=>[m,m.visible,m.frustumCulled]);warm=null;for(const[m]of l){m.visible=true;m.frustumCulled=false}R.setRenderTarget(RS);R.render(scene,cam);for(const[m,v,f]of l){m.visible=v;m.frustumCulled=f}settle=-1}
 R.setRenderTarget(RS);R.clear();R.render(scene,cam);
 let u=mBlur.uniforms;u.a.value=RS.texture;u.z.value=RS.depthTexture;u.I.value.copy(vp).invert();u.B.value.copy(pv);u.nr.value=0;D.blur?.(u);u.k.value=calm?0:clamp(.0115/Math.max(dt,.004),0,1.2)*(D.sharp?D.sharp():1);u.fr.value=fr%64;blit(mBlur,RM);pv.copy(vp);
 let src=RM;for(let i=0;i<RB.length;i++){u=mDn.uniforms;u.a.value=src.texture;u.t.value.set(1/src.width,1/src.height);u.f.value=i?0:1;blit(mDn,RB[i]);src=RB[i]}
 const sp=cp.clone().addScaledVector(SUN,5000).applyMatrix4(cam.matrixWorldInverse),vis=sp.z<0;sp.applyMatrix4(cam.projectionMatrix);u=mRay.uniforms;u.a.value=RB[1].texture;u.s.value.set(sp.x*.5+.5,sp.y*.5+.5);u.k.value=vis&&quality?ss(1.9,.7,Math.max(Math.abs(sp.x),Math.abs(sp.y)))*(1-clamp(D.indoors?.()||0,0,1)):0; /* no sun rays indoors, where you can't see the sun */u.fr.value=fr%64;blit(mRay,RG);
 for(let i=RB.length-1;i>0;i--){u=mUp.uniforms;u.a.value=RB[i].texture;u.t.value.set(1/RB[i].width,1/RB[i].height);u.w.value=.95;blit(mUp,RB[i-1])}
 u=mOut.uniforms;u.ray.value.set(...D.look.rays).multiplyScalar(D.rays?.()||1);{const near=AIR.map(q=>[wrap(q.s+q.len/2-S.s),q]).filter(e=>e[0]>12&&e[0]<800).sort((x,y)=>x[0]-y[0]);for(let i=0;i<2;i++){const h=u.hot.value[i];h.w=0;const e=near[i];if(!e)continue;const p=wpos(e[1].s+e[1].len/2,e[1].u,8).applyMatrix4(cam.matrixWorldInverse),z=-p.z;if(z<6)continue;p.applyMatrix4(cam.projectionMatrix);h.set(p.x*.5+.5,p.y*.5+.5,Math.max(.012,(e[1].r+4)*cam.projectionMatrix.elements[0]/z*.5),calm?0:ss(800,450,e[0]))}}u.a.value=RM.texture;u.b.value=RB[0].texture;u.g.value=RG.texture;u.t.value=time%60;u.v.value=calm?0:Math.min(S.v/300,1.25);u.bo.value=calm?0:S.boost;u.tu.value=calm||S.dead?0:S.tb*(S.turbo>0?mix(1.25,.7,ss(.1,.8,WEAPONS.turbo.TIME-S.turbo)):.7);u.as.value=cam.aspect;blit(mOut,null);first=false}
