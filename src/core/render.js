/* ---------- Renderer and post effects ---------- */
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance',alpha:false})}catch(e){fail('This browser has no 3D graphics (WebGL 2) available. Turn on hardware acceleration and reload.');throw e}
R.autoClear=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(1);
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});
const qs=new THREE.Scene(),qc=new THREE.Camera(),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const pp=(u,f,p={})=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;varying vec2 q;'+f,depthTest:false,depthWrite:false,...p});
const blit=(m,t)=>{qm.material=m;R.setRenderTarget(t);R.render(qs,qc)};
const mBlur=pp({nr:0,ey:V(),Q:new THREE.Matrix4(),a:null,z:null,I:new THREE.Matrix4(),B:new THREE.Matrix4(),k:1,fr:0},`uniform sampler2D a,z;uniform mat4 I,B,Q;uniform vec3 ey;uniform float k,fr,nr;
void main(){vec4 c=texture2D(a,q);c.rgb=clamp(c.rgb,0.,60.);if(c.a<.5||k<=0.){gl_FragColor=c;return;}
 vec4 w=I*vec4(vec3(q,texture2D(z,q).r)*2.-1.,1.);w/=w.w;if(nr>0.&&distance(w.xyz,ey)<nr)w=Q*w;vec4 p=B*w;vec2 v=(q-(p.xy/p.w*.5+.5))*k;float l=length(v);if(p.w<=0.||l<.0006){gl_FragColor=c;return;}v*=min(1.,.07/l);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+fr*.618));vec4 s=vec4(c.rgb,1.);
 for(int i=0;i<10;i++){vec4 e=texture2D(a,q+v*((float(i)+j)/10.-.5));e.rgb=clamp(e.rgb,0.,60.);float g=step(.5,e.a);s+=vec4(e.rgb*g,g);}gl_FragColor=vec4(s.rgb/s.a,1.);}`);
const mDn=pp({a:null,t:new THREE.Vector2(),f:0},`uniform sampler2D a;uniform vec2 t;uniform float f;vec3 g(vec2 o){vec3 c=min(texture2D(a,q+o*t).rgb,vec3(24.));if(f>.5){float m=max(c.r,max(c.g,c.b));c*=max(m-.9,0.)/max(m,.001);c/=1.+m*.04;}return c;}
void main(){gl_FragColor=vec4(g(vec2(0))*.25+(g(vec2(1,1))+g(vec2(-1,1))+g(vec2(1,-1))+g(vec2(-1,-1)))*.125+(g(vec2(2,0))+g(vec2(-2,0))+g(vec2(0,2))+g(vec2(0,-2)))*.0625,1.);}`);
const mUp=pp({a:null,t:new THREE.Vector2(),w:1},`uniform sampler2D a;uniform vec2 t;uniform float w;void main(){vec3 c=texture2D(a,q).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?1.:-1.,i==0||i==2?1.:-1.);c+=texture2D(a,q+o*t).rgb*1.+texture2D(a,q+vec2(o.x+o.y,o.x-o.y)*.5*t*1.4).rgb*2.;}gl_FragColor=vec4(c/16.*w,1.);}`,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
const mRay=pp({a:null,s:new THREE.Vector2(),k:0,fr:0},`uniform sampler2D a;uniform vec2 s;uniform float k,fr;void main(){vec3 c=vec3(0.);if(k>0.){vec2 d=(s-q)/24.*.8;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+fr*.618)),w=1.;vec2 p=q+d*j;for(int i=0;i<24;i++){c+=texture2D(a,p).rgb*w;w*=.94;p+=d;}}gl_FragColor=vec4(c/24.*k,1.);}`);
const mOut=pp({a:null,b:null,g:null,t:0,v:0,bo:0,tu:0,as:1,ray:new THREE.Vector3(1,.72,.5),hot:[new THREE.Vector4(),new THREE.Vector4()]},`uniform sampler2D a,b,g;uniform float t,v,bo,tu,as;uniform vec3 ray;uniform vec4 hot[2];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);}
void main(){vec2 d=q-.5;float r=dot(d,d);vec2 o=d*r*(.012+.03*v),z=q;
 // turbo: the whole picture is pulled straight outwards into streaks, and shakes very fast and very little. Nothing sways. Only a small spot far ahead stays sharp
 float e=smoothstep(.07,.46,sqrt(r))*tu,len=1.;if(tu>.01){float g=(atan(d.y,d.x)+3.1416)*38.,f=floor(g),w=floor(t*30.);len=.35+1.3*mix(h(vec2(f,w)),h(vec2(f+1.,w)),smoothstep(0.,1.,g-f));z-=d*e*(.08+.02*(h(vec2(floor(t*60.),7.))-.5));o*=1.+2.*tu;}
 // rising hot air bends the light behind it
 for(int i=0;i<2;i++){vec4 k=hot[i];if(k.w>0.){float x=(q.x-k.x)/k.z,m=exp(-x*x*1.6)*smoothstep(k.y+k.z*5.,k.y,q.y)*k.w;z+=vec2(sin(q.y*70.-t*17.+sin(x*5.+t*3.)*2.),cos(q.y*43.-t*12.+x*4.))*vec2(.0042,.003)*m;}}
 vec3 c=vec3(texture2D(a,z+o).r,texture2D(a,z).g,texture2D(a,z-o).b);
 if(e>.01){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=vec4(c,1.);for(int i=0;i<24;i++){vec2 p=z-d*e*.25*len*(float(i)+j)/24.;s+=vec4(min(texture2D(a,p).rgb,vec3(9.)),1.);}c=mix(c,s.rgb/s.a,min(1.,e*4.));}
 c+=texture2D(b,q).rgb*(.17+.05*bo)+texture2D(g,q).rgb*ray*.55;
 float an=atan(d.y,d.x*as),k=h(vec2(floor(an*70.),floor(t*24.)));c+=vec3(.5,.85,1.)*step(.955,k)*smoothstep(.13,.42,r)*bo*.9;
 c*=1.-r*.85;c=aces(c*1.12);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
 gl_FragColor=vec4(c+(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.022,1.);}`);
let RS,RM,RG,RB=[],scale=1,quality=1,cw=0,ch=0;
function size(){const W0=innerWidth,H0=innerHeight,dp=Math.min(devicePixelRatio||1,quality>1?2:1.5);cw=Math.max(2,Math.round(W0*dp));ch=Math.max(2,Math.round(H0*dp));R.setSize(cw,ch,false);cam.aspect=W0/H0;
 [RS,RM,RG,...RB].forEach(x=>{x&&(x.depthTexture&&x.depthTexture.dispose(),x.dispose())});
 const w=Math.max(8,Math.round(cw*scale)),h=Math.max(8,Math.round(ch*scale));
 RS=rt(w,h,{depthBuffer:true,samples:quality?4:0});RS.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);RM=rt(w,h);RB=[];for(let i=1;i<=6;i++)RB.push(rt(Math.max(2,w>>i),Math.max(2,h>>i)));RG=rt(Math.max(2,w>>2),Math.max(2,h>>2))}
function nBox(){U.uNB.value=D.blocks===false?0:[8,24,32][U.uQ.value]}function setQ(q){quality=q;if(window.menuUp)drawSide();U.uQ.value=q;nBox();scale=[.7,1,1][q];size();slow=0;settle=0;ceil=9}
let slow=0,settle=0;

