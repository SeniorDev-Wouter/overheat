let MAP=0,D=null,L=1,G=1,F=[],SPIN=[],JUMPS=[],PADS=[],AIR=[],boxes=[],ref=[],curve=null,VOL=null;
const at=i=>F[(i%N+N)%N],WORLDS=[];
// the marks of a track, in metres along the lap
const spots=(marks,after)=>Object.fromEntries(Object.keys(marks).map(k=>[k,after(k,0)]));
// One heavy gravity for every jump; only the leap into the whale and the flight out of the volcano follow a curve of their own.
// The ramp is as steep as the take-off needs
const GR=50;
function layTrack(k){D=MAPS[k];let marks={},side=null;const n=D.corners.length,wkeys=[],rolls=[],from={},to={};seed=7;ref=[];F=[];boxes=[];
 curve=(()=>{const P=[],put=(p,q)=>{P.push(p);ref.push(q||null)};
 const dir=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/l,(q[1]-p[1])/l]};
 // teardrop loop heading along u, turning by t radians, moving "shift" metres sideways
 const loop=(u,t,shift,LR)=>{const o=[[0,0,0,[-u[1],u[0]]]],M=600;let x=0,y=0,z=0;for(let i=0;i<M;i++){const w=(i+.5)/M,th=w*Math.PI*2,q=t*ss(0,1,w),h=[u[0]*Math.cos(q)-u[1]*Math.sin(q),u[0]*Math.sin(q)+u[1]*Math.cos(q)],e=LR*(1+.4*Math.cos(th))*Math.PI*2/M,k=shift*6*w*(1-w)/M;
  x+=h[0]*Math.cos(th)*e-h[1]*k;z+=h[1]*Math.cos(th)*e+h[0]*k;y+=Math.sin(th)*e;if((i+1)%25==0)o.push([x,z,y,[-h[1],h[0]]])}return o};
 const S0=[D.start[0],D.start[2]],C=D.corners;
 const A=C.map(([x,z,y,R,,y1=y],i)=>{if(D.path&&!i){const a=D.path();marks=a.marks;return a}const u=dir(i?C[i-1]:D.ring?C[n-1]:S0,[x,z]),v=dir([x,z],i<n-1?C[i+1]:D.ring?C[0]:S0),c=u[0]*v[1]-u[1]*v[0],t=Math.atan2(c,u[0]*v[0]+u[1]*v[1]);
  if(D.loopCorner[i]){const o=loop(u,t,D.loopCorner[i]*Math.sign(t),112),e=o[o.length-1],a=(e[0]*v[1]-e[1]*v[0])/c;return{o:o.map(q=>[q[0]+x-u[0]*a,q[1]+z-u[1]*a,q[2],q[3]]),y,y1}}
  const T=R*Math.tan(Math.abs(t)/2),m=Math.ceil(Math.abs(t)*R/30),o=[],sx=x-u[0]*T,sz=z-u[1]*T,g=Math.sign(t),cx=sx-u[1]*g*R,cz=sz+u[0]*g*R;
  for(let j=0;j<=m;j++){const q=t*j/m,X=sx-cx,Z=sz-cz;o.push([cx+X*Math.cos(q)-Z*Math.sin(q),cz+X*Math.sin(q)+Z*Math.cos(q),(y1-y)*j/m])}return{o,y,y1}});
 // straights. "off" eases a sideways offset back to zero
 const line=(p,q,y0,y1,off=0)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.max(2,Math.round(l/45)),d=dir(p,q);for(let j=1;j<m;j++){const w=j/m,e=off*(1-ss(0,1,w));put(V(mix(p[0],q[0],w)-d[1]*e,mix(y0,y1,ss(0,1,w)),mix(p[1],q[1],w)+d[0]*e))}};
 put(V(...D.start));line(S0,A[0].o[0],D.start[1],A[0].y);
 A.forEach((a,i)=>{from[i]=P.length;for(const q of a.o){const r=q[3]&&V(q[3][0],0,q[3][1]);if(r&&q[4])r.up=V(...q[4]);put(V(q[0],a.y+q[2],q[1]),r)};to[i]=P.length-1;wkeys.push([from[i],C[i][4]],[P.length-1,C[i][4]]);let e=a.o[a.o.length-1];
  for(const R of D.rolls)if(R[1]==i)rolls.push([from[R[0]],P.length-1,R[2]]);
  if(i==n-1){line(e,S0,a.y1,D.start[1]);return}
  const b=A[i+1];if(!D.loops[i]){line(e,b.o[0],a.y1,b.y);return}
  // one or more loops in a row: each starts where the last one ended, including its sideways shift
  const u=dir(e,b.o[0]);let off=0;for(const[gap,LR,shift,turns]of D.loops[i]){
   // a tight coil: the sideways speed is the same all the way through, and every loop comes back to where it began, so each lies exactly one road's width next to the last. It eases in before the first and out after the last
   if(turns){const o0=off,v=shift/(2.4*Math.PI*LR),E=110,ref=V(-u[1],0,u[0]),pt=(a,y,x)=>put(V(e[0]+u[0]*(gap+a)-u[1]*(o0+x),A[i].y1+y,e[1]+u[1]*(gap+a)+u[0]*(o0+x)),ref.clone()),x0=v*E/2,M=600*turns;let a=0,y=0;const i0=P.length;wkeys.push([i0,13]);
    for(let d=E;d>0;d-=22)pt(-d,0,v*(E-d)**2/2/E);pt(0,0,x0);for(let j=0;j<M;j++){const th=(j+.5)/600*Math.PI*2,l=LR*(1+.2*Math.cos(2*th))*Math.PI*2/600;a+=Math.cos(th)*l;y+=Math.sin(th)*l;if((j+1)%25==0)pt(a,y,x0+shift*(j+1)/600)}
    const o1=x0*2+shift*turns;for(let d=22;d<=E;d+=22)pt(a+d,0,o1-v*(E-d)**2/2/E);off+=o1;wkeys.push([P.length-1,13]);side=[i0+5,P.length-6];e=[e[0]+u[0]*(gap+a+E),e[1]+u[1]*(gap+a+E)];continue}
const q=[e[0]+u[0]*gap,e[1]+u[1]*gap],o=loop(u,0,shift,LR),f=o[o.length-1],al=f[0]*u[0]+f[1]*u[1],sx=-u[1]*off,sz=u[0]*off;
   put(V(e[0]+u[0]*gap/2+sx,a.y,e[1]+u[1]*gap/2+sz));wkeys.push([P.length,13]);for(const g of o)put(V(q[0]+g[0]+sx,a.y+g[2],q[1]+g[1]+sz),V(g[3][0],0,g[3][1]));wkeys.push([P.length-1,13]);e=[q[0]+u[0]*al,q[1]+u[1]*al];off+=shift}
  line(e,b.o[0],a.y,b.y,off)});
 return new THREE.CatmullRomCurve3(P,true,'centripetal')})();
 curve.arcLengthDivisions=9000;const gap9=marks.slab?from[0]+marks.up:-1,gapC=marks.cut?from[0]+marks.cut:-1;
 for(const gap9 of[gapC,marks.slab?from[0]+marks.up:-1])if(gap9>0){const l=curve.getLengths(),a=Math.floor(gap9/ref.length*9000),b=Math.ceil((gap9+1)/ref.length*9000),d=l[b]-l[a];for(let i=a+1;i<=9000;i++)l[i]=i<b?l[a]+(i-a)*1e-6:l[i]-d} // the jump from the slab to its tip costs no distance
 L=curve.getLength();G=L/Math.round(L/260);
 const NP=ref.length,atPoint=i=>curve.getLengths()[Math.round(i/NP*9000)],after=(c,m)=>(typeof c=='string'?atPoint(from[0]+marks[c]):c===null||c<0?0:atPoint(to[c]))+m;
 SPIN=[...D.spins.map(([a,m,b,o,t])=>[after(a,m),after(b,o),t]),...rolls.map(([a,b,d])=>[atPoint(a),atPoint(b),d])];
 for(let i=0;i<N;i++){const t=curve.getUtoTmapping(i/N),x=t*NP,k=Math.floor(x),a=ref[k%NP],b=ref[(k+1)%NP];F.push({p:curve.getPoint(t),q:a&&b?a.clone().lerp(b,x-k):null,up:a&&b&&a.up&&b.up?a.up.clone().lerp(b.up,x-k):null})}
 D.flow?.({after,atPoint,marks,from});
 // on both sides of that jump the road is straight, and neither side looks at the other
 const k1=gap9>0?Math.floor(atPoint(gap9)/L*N+1e-4):-9,k0=k1>0?Math.round(after('slab',0)/L*N):-9,k2=gapC>0?Math.floor(atPoint(gapC)/L*N+1e-4):-9,nx=i=>i===k1||i===k2?i:i+1,pv=i=>i===k1+1||i===k2+1?i:i-1;
 for(const k1 of[k2,gap9>0?Math.floor(atPoint(gap9)/L*N+1e-4):-9])if(k1>0)for(const[i,a,b]of[[k1-1,k1-3,k1-2],[k1,k1-2,k1-1],[k1+2,k1+4,k1+3],[k1+1,k1+3,k1+2]])F[i].p.copy(F[b].p).multiplyScalar(2).sub(F[a].p);
 for(let i=0;i<N;i++){const f=F[i];f.t=at(nx(i)).p.clone().sub(at(pv(i)).p).normalize();f.r0=f.q?f.q.addScaledVector(f.t,-f.q.dot(f.t)).normalize():V().crossVectors(f.t,V(0,1,0)).normalize();f.u0=V().crossVectors(f.r0,f.t)}
 const WK=[...D.startWide,...wkeys.map(([i,w])=>[atPoint(i),w]),...(D.strip?[[-260,19],[-30,D.strip],[330,D.strip]].map(([m,w])=>[after('down',m),w]):[]),...(D.widths||[]).map(([k,m,w])=>[after(k,m),w]),[L,22]].sort((a,b)=>a[0]-b[0]);
 F.forEach((f,i)=>{const s=i/N*L;let k=0;while(k<WK.length-2&&s>=WK[k+1][0])k++;f.w=mix(WK[k][1],WK[k+1][1],ss(WK[k][0],WK[k+1][0],s))});

 F.forEach((f,i)=>f.ws=(at(i+1).w-at(i-1).w)*N/(2*L));
 for(let i=0;i<N;i++)F[i].c=at(nx(i)).t.clone().sub(at(pv(i)).t).multiplyScalar(N/(2*L));

 const lean=D.lean?D.lean(after):bank=>bank;
 for(let i=0;i<N;i++){let k=0;for(let j=-20;j<=20;j++)k+=at(i+j).c.dot(at(i+j).r0)/41;const f=F[i],s=i/N*L,bank=clamp(k*150,-.9,.9);
  let a=0;for(const[b,e,d]of SPIN)a+=d*ss(b,e,s)*Math.PI*2;a+=lean(bank,s,f.w,a);
  f.u=f.u0.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.r0,Math.sin(a));
  if(f.up&&D.ownUp)f.u=f.up.clone().addScaledVector(f.t,-f.up.dot(f.t)).normalize();else if(f.up){const c=marks.cork,s0=atPoint(from[0]+c[0]),s1=atPoint(from[0]+c[0]+c[1].length-1);f.u.lerp(f.up.clone().multiplyScalar(.02).add(f.c).normalize(),ss(s0,s0+150,s)*(1-ss(s1-150,s1,s)));f.u.addScaledVector(f.t,-f.u.dot(f.t)).normalize()}
  f.r=V().crossVectors(f.t,f.u).normalize()}
 for(const f of F){f.kx=f.c.dot(f.r);f.ky=f.c.dot(f.u)}
 // jumps: a ramp, a gap without road, and the landing on the other side. Gates that would be in the way are left out
 JUMPS=D.jumps.map(([c,m,gap,ramp,lip,top,T,kind],n)=>{const launch=kind=='launch',s=c=='up'?k1/N*L:after(c,m);if(typeof gap=='string')gap=after(gap,0)-s;const q=x=>Math.round(x/L*N)*L/N,big=gap>200,e=q(s+gap);const own=launch||kind=='pull',air=T*(big?.93:1),up=own?4*top/T:GR*air/2;return{pull:kind=='pull',need:D.air.some(a=>a[0]==n&&a[7]),a:q(s),e,r0:q(s-ramp),lip:own?lip:Math.max(lip,+(up*ramp/410).toFixed(1)),g:launch?D.dips?GR:3.4:own?8*top/T/T:GR,up,big,launch,ng:big?D.ring?L+1:e+450:e+5}});
 AIR=D.air.map(([j,m,u,r,len,lift,push,need])=>({j:JUMPS[j],s:JUMPS[j].a+m,u,r,len,lift,push,need}));
 // boost pads are spread evenly, but never on a ramp or a gap
 PADS=[];for(let i=0;i<9;i++){let c=i*L/9+142;while(JUMPS.some(j=>c>j.r0-70&&c<j.e+50)||D.noPad?.(c,after))c+=20;if(c<L-(D.padEnd??-1e9))PADS.push(c)}
 VOL=D.places?D.places({after,atPoint,marks,from,k0,k1,k2}):side?{side:side.map(atPoint)}:null;
 buildings()}
// a place on the road: still is where it was built, frame is where it is now. Everything that asks for a place on a road that moves gets the moved one, the shaders do the same with ride()
function frame(s){const f=still(s);return D.place?D.place(((s%L)+L)%L,f):f}
function still(s){s=((s%L)+L)%L;const x=s/L*N+(VOL?.slab?1e-7:0),i=Math.floor(x),w=x-i,b=at(i+1),a=i===VOL?.slab?.k1||VOL&&i===VOL.k2?{...b,p:b.p.clone().addScaledVector(b.t,-L/N)}:at(i),l=k=>a[k].clone().lerp(b[k],w);
  const t=l('t').normalize(),u=l('u');u.addScaledVector(t,-u.dot(t)).normalize();
  return{p:l('p'),t,u,r:V().crossVectors(t,u),kx:mix(a.kx,b.kx,w),ky:mix(a.ky,b.ky,w),w:mix(a.w,b.w,w),ws:mix(a.ws,b.ws,w)}}
const mod=s=>((s%L)+L)%L,inGap=s=>{s=mod(s);return JUMPS.find(j=>s>=j.a-.01&&s<j.e-.01)};
// height of the road above the plain track: a ramp rises, null means there is no road
const ground=s=>{s=mod(s);for(const j of JUMPS){if(s>=j.a-.01&&s<j.e-.01)return null;if(s>j.r0&&s<j.a){const x=(s-j.r0)/(j.a-j.r0);return j.lip*x*x}}return 0};
const slope=s=>{s=mod(s);for(const j of JUMPS)if(s>j.r0&&s<j.a)return 2*j.lip*(s-j.r0)/(j.a-j.r0)**2;return 0};
// the first safe place to come back when you go down in or right before a gap
const safe=s=>{const m=mod(s),j=JUMPS.find(j=>m>j.r0-5&&m<j.e+5);return j?s+j.e+15-m:s};
const noGate=s=>{s=mod(s);const q=VOL?.side;return !!q&&s>q[0]-40&&s<q[1]+40||JUMPS.some(j=>s>j.r0-5&&s<j.ng||s+L<j.ng)};

