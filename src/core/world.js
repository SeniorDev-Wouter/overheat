/* sky */
{const g=new THREE.PlaneGeometry(2,2);const m=mat(`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,`varying vec2 q;uniform mat4 uIP,uCW;void main(){vec3 d=normalize(mat3(uCW)*(uIP*vec4(q,1.,1.)).xyz);gl_FragColor=vec4(sky(d),1.);}`,{uniforms:{uIP:{value:cam.projectionMatrixInverse},uCW:{value:cam.matrixWorld}},p:{depthWrite:false}});add(g,m).renderOrder=5}

// road height at grid row i; the row where a gap starts still belongs to the ramp
const rise=i=>{const j=inGap((i+.02)/N*L);return j?(inGap((i-1)/N*L)?0:j.lip):ground(i/N*L)};
function tiles(p,ix,M,k,m){const pos=new THREE.Float32BufferAttribute(p,3);for(let z=0;z<M;z+=k)for(let x=0;x<M;x+=k){const I=[];for(let j=z;j<Math.min(M,z+k);j++)for(let i=x;i<Math.min(M,x+k);i++){const o=(j*M+i)*6;for(let q=0;q<6;q++)I.push(ix[o+q])}
 const g=new THREE.BufferGeometry(),b=new THREE.Box3(),v=V();for(const i of I)b.expandByPoint(v.fromBufferAttribute(pos,i));g.setAttribute('position',pos);g.setIndex(I);g.boundingBox=b;g.boundingSphere=b.getBoundingSphere(new THREE.Sphere());const t=add(g,m);t.frustumCulled=true;t.floor=true;t.renderOrder=3}}
function raiseWorld(){
/* track surface. seam: the piece in front of a part of the road that breaks loose. It comes last, so that the map can leave it out from then on */
{const seam=[],p=[],r=[],u=[],l=[],k=[],ix=[],X=[-1,-.5,0,.5,1];
for(let i=0;i<=N;i++){const f=at(i),h=rise(i),n=f.u.clone().addScaledVector(f.t,-slope(i/N*L)).normalize();for(const xx of X){const x=xx*f.w,q=f.p.clone().addScaledVector(f.r,x).addScaledVector(f.u,h);p.push(q.x,q.y,q.z);r.push(...f.r);u.push(...n);l.push(x,i/N*L);k.push(f.kx,f.ky,f.w,f.ws)}
 if(i<N&&!inGap((i+.5)/N*L))for(let j=0;j<4;j++){const a=i*5+j;(i===VOL?.slab?.k0?seam:ix).push(a,a+1,a+5,a+1,a+6,a+5)}}
add(geo({position:[p,3],aR:[r,3],aU:[u,3],aL:[l,2],aK:[k,4]},ix.concat(seam)),mat(RIDE+`//@roadTurn
attribute vec3 aR,aU;attribute vec2 aL;attribute vec4 aK;varying vec3 P,R,N;varying vec2 l,K,w2;void main(){float w=rw(aL.y);P=ride(position,aL.y,w);R=aR;N=aU;roadTurn(aL.y,w,R,N);l=aL;K=aK.xy;w2=aK.zw;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`
varying vec3 P,R,N;varying vec2 l,K,w2;
//@roadGrid
//@wetness
//@roadColour
//@roadSun
//@roadLight
void under(inout vec3 c,mat4 M,float bo){vec3 sp=(M*vec4(P,1.)).xyz;if(abs(sp.y)>6.||dot(sp.xz,sp.xz)>500.)return;c*=1.-.75*exp(-dot(sp.xz/vec2(2.6,4.6),sp.xz/vec2(2.6,4.6))*1.4);
 vec3 gl=mix(vec3(1.9,.55,.1),vec3(.4,1.5,2.1),bo);vec2 eg=(sp.xz-vec2(0.,6.5))/vec2(3.,4.+bo*4.);c+=gl*(.10+bo*.10)*exp(-dot(eg,eg));}
void main(){if(roadHidden(l.y))discard;roadAt(l.y);W=w2.x;Ws=w2.y;vec3 n=normalize(N),r=normalize(R),t=cross(n,r),v=P-uCam;float dist=length(v);v/=dist;
 float fade=exp(-dist*.006);
 vec2 lb=roadGrid(l);
 float wet=wetness(smoothstep(.34,.62,fbm(lb*vec2(.09,.035)+3.)));
 vec2 cell=lb/vec2(7.,14.);vec2 g=abs(fract(cell)-.5);float seam=smoothstep(.492,.499,max(g.x,g.y*1.004))*fade;
 float pid=h12(floor(cell));
 vec2 mic=(vec2(vn(lb*vec2(5.,1.7)),vn(lb*vec2(5.,1.7)+40.))-.5)*mix(.05,.010,wet)*fade;
 vec3 nn=normalize(n+r*(mic.x+(pid-.5)*.006)+t*mic.y);
 if(dot(v,n)>0.){gl_FragColor=vec4(fog(vec3(.02,.016,.018),v,dist),1.);return;}
 vec3 al=vec3(.030,.026,.030)*(.7+.6*pid)*(1.-.7*seam)*mix(1.,.5,wet);al=roadColour(al,l,fade);
 float nl=max(dot(nn,uSun),0.)*roadSun(),sh=0.;
 vec3 o=P+n*.03;float q=gl_FragCoord.x+gl_FragCoord.y*.37;
 if(uQ>0&&(nl<=0.||uLt.y<.06))sh=0.;else if(uQ>0){vec3 j=uQ>1?hash3(gl_FragCoord.xy+uFr*17.3)*.012:vec3(0.);sh=shadow(o,normalize(uSun+j),true);}else sh=1.;
 vec3 c=al*(vec3(9.,3.6,1.4)*uLt*nl*sh+vec3(.35,.42,.46)*uAm);
 c+=roadLight(P,nn,al,wet);
 float e=W-abs(l.x);c+=railGlow(sign(l.x))*(.085*exp(-e*.55)+.5*exp(-e*4.));
 float fr=mix(.16,1.,pow(1.-clamp(dot(-v,nn),0.,1.),5.))*mix(.62,1.,wet)*(1.-.5*seam);
 vec3 rc=vec3(0.);
 if(uQ==0){vec3 d=reflect(v,nn);rc=trace(o,d,vec3(l.x,.03,l.y),vec3(dot(d,r),dot(d,n),dot(d,t)*sign(1.)),K,true);}
 else{int ns=uQ>1?4:1;float ro=mix(.045,.004,wet);
  for(int i=0;i<4;i++){if(i>=ns)break;vec3 d=reflect(v,normalize(nn+hash3(gl_FragCoord.xy+vec2(uFr*7.7,float(i)*61.))*ro*(uQ>1?1.:.35)));
   if(dot(d,n)<.002)d=normalize(d+n*(.004-dot(d,n)));
   vec3 s=trace(o,d,vec3(l.x,.03,l.y),vec3(dot(d,r),dot(d,n),dot(d,t)),K,true);rc+=min(s,vec3(14.));}
  rc/=float(ns);}
 c+=rc*fr;
 float ln=smoothstep(.10,.06,abs(abs(l.x)-W*.62))*step(.35,fract(l.y/16.));c=mix(c,vec3(.55,.5,.45)*(.4+nl*2.*sh),ln*.55);
 float pz=-1.;for(int i=0;i<9;i++)if(abs(l.y-uPad[i])<22.)pz=l.y-uPad[i]+22.;if(pz>0.&&pz<44.&&abs(l.x)<4.5){float a=fract((pz+abs(l.x)*1.3)/8.-uTime*2.2);c+=vec3(1.7,.5,.08)*3.*smoothstep(.55,.6,a)*smoothstep(4.5,4.2,abs(l.x));}
 for(int i=0;i<${NJ};i++){vec4 j=uJ[i];if(l.y>j.x-30.&&l.y<j.y){float z=l.y-j.x,a=fract((z+abs(l.x)*.9)/14.-uTime*1.8);c+=vec3(1.5,1.05,.68)*(.2+.75*smoothstep(-30.,20.,z))*smoothstep(.76,.80,a)*smoothstep(1.,.97,a)*smoothstep(W-1.,W-1.6,abs(l.x));c+=vec3(9.,3.,.5)*smoothstep(1.7,1.3,j.y-l.y);}
  if(l.y>j.z&&l.y<j.z+30.){float z=l.y-j.z;c+=vec3(.4,4.6,5.4)*smoothstep(1.9,1.5,z)+vec3(.1,1.15,1.35)*step(.5,fract((l.x+z)/6.))*smoothstep(30.,4.,z)*.8;}}
 float sl=l.y<LEN*.5?l.y:l.y-LEN;if(abs(sl)<3.){float k=mod(floor(l.x/1.5)+floor(sl/1.5),2.);c=mix(c,vec3(1.1,1.,.92)*k,.7);}
 under(c,uSI,uBoost);for(int i=0;i<${NR};i++){if(i>=uRv)break;under(c,uSR[i],uBR[i]);}
 gl_FragColor=vec4(fog(c,v,dist),1.);}`)).seam=seam.length}

/* walls, underside and keel */
{const prof=[[-W,0],[-W,WH],[-W-.9,WH+.1],[-W-1.6,-.6],[-W*.5,-2.6],[0,-3.2],[W*.5,-2.6],[W+1.6,-.6],[W+.9,WH+.1],[W,WH],[W,0]];
const seam=[],p=[],l=[],ix=[],n=prof.length;
for(let i=0;i<=N;i++){const f=at(i);for(const[x,y]of prof){const q=f.p.clone().addScaledVector(f.r,Math.abs(x)<W?x*f.w/W:x+Math.sign(x)*(f.w-W)).addScaledVector(f.u,y+rise(i));p.push(q.x,q.y,q.z);l.push(x,y,i/N*L)}
 if(i<N&&!inGap((i+.5)/N*L))for(let j=0;j<n-1;j++){const a=i*n+j;(i===VOL?.slab?.k0?seam:ix).push(a,a+1,a+n,a+1,a+n+1,a+n)}}
add(geo({position:[p,3],aL:[l,3]},ix.concat(seam)),mat(RIDE+`attribute vec3 aL;varying vec3 P,l;void main(){P=ride(position,aL.z,rw(aL.z));l=aL;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`
varying vec3 P,l;void main(){if(roadHidden(l.z))discard;roadAt(l.z);vec3 v=P-uCam;float t=length(v);v/=t;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,v)>0.)n=-n;vec3 c;
 if(abs(l.x)<W+.02&&l.y>=0.)c=rail(sign(l.x),l.y,l.z);
 else{float s=smoothstep(.47,.5,abs(fract(l.z/12.)-.5));c=vec3(.055,.034,.034)*(1.-.6*s)*(vec3(6.,2.4,1.)*uLt*max(dot(n,uSun),0.)+vec3(.3,.36,.4));c+=railGlow(sign(l.x))*2.6*smoothstep(.12,.05,abs(l.y+2.2))*step(.3,fract(l.z/24.));}
 c+=haze(reflect(v,n))*.10;gl_FragColor=vec4(fog(c,v,t),1.);}`)).seam=seam.length}

/* the cut ends of the road on both sides of a gap, with a glowing edge */
{const p=[],l=[],ix=[];for(const j of JUMPS)for(const e of[0,1]){const i=Math.round((e?j.e:j.a)/L*N),f=at(i),h=e?0:j.lip,b=p.length/3;for(const[x,y]of[[0,-1.2],[-1,0],[-1.12,-.6],[-.5,-2.6],[0,-3.2],[.5,-2.6],[1.12,-.6],[1,0],[-1,0]]){const q=f.p.clone().addScaledVector(f.r,x*f.w).addScaledVector(f.u,y+h).addScaledVector(f.t,e?-.02:.02);p.push(q.x,q.y,q.z);l.push(x*f.w,y,e?j.e:j.a)}for(let k=1;k<8;k++)ix.push(b,b+k,b+k+1)}
add(geo({position:[p,3],aL:[l,3]},ix),mat(RIDE+`attribute vec3 aL;varying vec3 P,l;void main(){P=ride(position,aL.z,rw(aL.z));l=aL;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P,l;void main(){if(roadHidden(l.z))discard;roadAt(l.z);vec3 v=P-uCam;float t=length(v);v/=t;vec3 c=vec3(.03,.02,.02)+vec3(3.6,1.05,.16)*smoothstep(-.75,-.35,l.y)+vec3(1.7,.27,.05)*.9*step(.5,fract((l.x+l.y)/3.))*step(l.y,-.8);gl_FragColor=vec4(fog(c,v,t),1.);}`))}

/* gates */
{const p=[],l=[],gs=[],ix=[];const ring=(o,X)=>[[-X-o,-1],[-X-o,12.5-5+o*.4],[-X+5-o*.4,12.5+o],[X-5+o*.4,12.5+o],[X+o,7.5+o*.4],[X+o,-1]];
const C=Math.round(L/G);
for(let g=0,m=0;g<C;g++){if(noGate(g*G)||D.noGate?.(g*G))continue;const f=frame(g*G),A=ring(0,f.w+2.2),B=ring(1.3,f.w+2.2);for(const z of[-1.1,1.1])for(const[R,o]of[[A,0],[B,1]])for(const[x,y]of R){const q=f.p.clone().addScaledVector(f.r,x).addScaledVector(f.u,y).addScaledVector(f.t,z);p.push(q.x,q.y,q.z);l.push(x,y,o);gs.push(g*G)}
 const b=24*m++;for(let j=0;j<5;j++)for(const[m,n]of[[0,6],[12,18],[0,12],[6,18]]){const a=b+m+j,d=b+n+j;ix.push(a,a+1,d,a+1,d+1,d)}}
add(geo({position:[p,3],aL:[l,3],aS:[gs,1]},ix),mat(RIDE+`attribute vec3 aL;attribute float aS;varying float sS;varying vec3 P,l;void main(){P=ride(position,aS,rw(aS));l=aL;sS=aS;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying float sS;varying vec3 P,l;void main(){if(roadHidden(sS))discard;roadAt(sS);vec3 v=P-uCam;float t=length(v);v/=t;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,v)>0.)n=-n;vec3 c=gate(l.z*1.3)+vec3(.06,.04,.04)*vec3(6.,2.4,1.)*uLt*max(dot(n,uSun),0.)+haze(reflect(v,n))*.12;gl_FragColor=vec4(fog(c,v,t),1.);}`))}

/* monolith meshes */
if(D.blocks!==false){const b=new THREE.BoxGeometry(2,2,2),g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);
g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(boxes.flatMap(x=>x.a)),4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(new Float32Array(boxes.flatMap(x=>x.b)),4));g.instanceCount=boxes.length;
add(g,mat(`attribute vec4 iA,iB;varying vec3 P,l;flat varying vec3 n,wn,h;flat varying float id;vec3 rti(vec3 v,vec2 c){return vec3(c.x*v.x+c.y*v.z,v.y,-c.y*v.x+c.x*v.z);}
void main(){h=vec3(iA.w,iB.zw);l=position*h;n=normal;wn=rti(normal,iB.xy);P=rti(l,iB.xy)+iA.xyz;id=fract(iA.x*.0137+iA.z*.0071);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`
varying vec3 P,l;flat varying vec3 n,wn,h;flat varying float id;void main(){vec3 v=P-uCam;float t=length(v);v/=t;float sh=1.;if(uQ>0&&t<2600.&&dot(wn,uSun)>0.)sh=shadow(P+wn*.1,uSun,false);
vec3 c=mono(l,n,wn,h,id,sh);float f=pow(1.-clamp(dot(-v,wn),0.,1.),5.);c+=(uQ>1?sky(reflect(v,wn)):haze(reflect(v,wn)))*(.04+.5*f);gl_FragColor=vec4(fog(c,v,t),1.);}`,{side:THREE.FrontSide}))}

/* canyon floor and mesas, always below the track */
if(D.ground!==false){const{M=240,S=9600,cx=800,cz=-800,deep=1,skip,floor,lower}=D.ground?.()||{},p=[],ix=[];
const hs=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
const T=F.map((f,i)=>{const s=i/N*L,j=JUMPS.find(j=>s>j.a-20&&s<j.e+20);return j?f.p.clone().setY(f.p.y-(j.big?95:45)*deep):f.p}).filter((q,i)=>i%12==0&&!skip?.(q,i/N*L)); // the canyon is deeper under a gap
const own=floor?.(T,vn);
for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){const x=cx+(i/M-.5)*S+(hs(i,j)-.5)*22,z=cz+(j/M-.5)*S+(hs(j,i+9)-.5)*22,n=vn(x*.0021+9,z*.0021+4)*.7+vn(x*.008,z*.008)*.3;let h=1e9;
 if(own){p.push(x,own(x,z),z);continue}
 for(const q of T){const d=Math.hypot(q.x-x,q.z-z),e=q.y-42+ss(80,520,d)*n*(D.walls||430)+Math.max(0,d-520)*.05;if(e<h)h=e}
 h+=(hs(i+3,j+5)-.5)*9;const st=48,k=h/st,fl=Math.floor(k);h=(fl+ss(.25,.8,k-fl))*st*.6+h*.4;
 let mn=1e9;for(const q of T){if(Math.hypot(q.x-x,q.z-z)<95)mn=Math.min(mn,q.y-24)}h=Math.min(h,mn);if(lower)h=lower(x,z,h);p.push(x,h,z)}
for(let j=0;j<M;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i;ix.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2)}
tiles(p,ix,M,20,mat(`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec3 P;
// land in the sun, with the shadows of the blocks
vec3 land(vec3 al,vec3 P,vec3 n,float t){float sh=uQ>0&&t<2600.&&dot(n,uSun)>0.?shadow(P+n*.5,uSun,false):1.;return al*(vec3(5.2,2.0,.8)*uLt*max(dot(n,uSun),0.)*sh+vec3(.20,.27,.32)*uAm*(.5+.5*n.y));}
//@ground
void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<0.)n=-n;
 gl_FragColor=vec4(fog(ground(P,n,v,t),v,t),1.);}`))}
D.build?.()}
