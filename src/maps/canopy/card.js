{name:'Canopy',c:['#2fe878','#ff9a2a'],tint:'#3fe08a',w:1.45,lw:.2,cam:{e:[0,5.6,0],yaw:0,pitch:.10,f:112,cx:70,cy:98},crop:22,in:.16,out:.16,
 // the road runs over the forest floor to the boa, passes behind its head and goes up over its neck. at: the place that is seen at x, y in the drawing, d away
 road:(()=>{const at=(x,y,d)=>{const X=(x-70)/112*d,Y=(98-y)/112*d;return[X,5.6+Y*cos(.1)-d*sin(.1),d*cos(.1)+Y*sin(.1)]};return road(spline([[1.2,0,6.6],[-1.2,0,9.4],[-2.5,0,12.4],[-1.5,0,16],[.6,.1,20],[2.8,.7,23.5],at(88,100,26),at(93,85,27),at(91,67,27),at(87,49,27),at(90,32,27),at(100,18,26),at(112,8,25),at(123,-3,24)]),(t,u)=>{const k=step(.36,.80,u),a=hat(cross([0,1,0],t)),b=hat(cross(t,[0,0,1]));return add(a.map(x=>x*(1-k)),b,k)},240)})(),
 head:t=>{const k=t%1.8/.95;return[k*.32+k*k*.72,.3]},rush:true,hide:p=>p[1]>3.4,
 back(g,t,lit){const G=g.createLinearGradient(0,0,0,196);G.addColorStop(0,'#050d0c');G.addColorStop(1,'#020605');g.fillStyle=G;g.fillRect(0,0,140,196);
  // the lamps of the bulldozers, far behind the trees, and the mist they light up
  const k=.5+.5*lit;for(const[x,y,q,b]of[[22,80,74,.34],[22,80,26,.42]]){const L=g.createRadialGradient(x,y,0,x,y,q);L.addColorStop(0,`rgba(205,230,216,${b*k})`);L.addColorStop(.45,`rgba(130,170,150,${b*.34*k})`);L.addColorStop(1,'rgba(90,130,112,0)');g.fillStyle=L;g.fillRect(0,0,140,196)}
  for(const x of[14.5,19.5,24.5,29.5]){g.beginPath();g.arc(x,80,1.25,0,TAU);g.fillStyle=`rgba(255,255,248,${k})`;g.fill()}
  const M=g.createLinearGradient(0,82,0,112);M.addColorStop(0,'#03080700');M.addColorStop(1,'#030807');g.fillStyle=M;g.fillRect(0,82,140,114);
  for(const[x,w,c]of[[3,6,'#030706'],[11,2,'#0b1613'],[35,2.4,'#0a1412'],[45,4.5,'#040a08'],[57,2,'#0a1512'],[68,3,'#060d0b'],[134,8,'#030706']]){shape(g,[[x-w*.42,-2],[x-w*.5,60],[x-w*.6,86],[x-w*1.1,95],[x+w*1.1,95],[x+w*.6,86],[x+w*.5,60],[x+w*.42,-2]]);g.fillStyle=c;g.fill()}
  // the neck comes down out of the tree
  const N=[[136,-14],[123,-3],[112,8],[100,19],[87,31],[76,43],[69,54]];arm(g,N,31,27);ink(g,-10,84,'#1a261f','#0a110d');arm(g,N.map(([x,y])=>[x-3,y-2]),21,17);ink(g,-10,84,'#2a3a2f','#111a15')},
 mid(g,t,lit){const wake=.4+.6*lit,cy=t%3.4,fl=lit*step(.25,.5,cy)*step(1.15,.9,cy);g.translate(60,68);g.rotate(.26+.035*sin(t*.9));g.scale(1.12,1.12);const H=[[0,-25],[8,-25.500],[17,-23],[23,-15.500],[22.500,-7],[17,3],[12.500,13],[9.800,23],[6.500,31],[0,33.500]],half=(q,m)=>q.map(([x,y])=>[x*m,y]),trace=(q,m,c,w)=>{g.beginPath();spline(half(q,m).map(a=>[...a,0])).forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]));g.lineWidth=w;g.strokeStyle=c;g.stroke()};
  if(fl>.02){const s=1.4*sin(t*13),l=15*fl;g.strokeStyle='#a82a2c';g.lineWidth=1.500;g.beginPath();g.moveTo(0,31);g.quadraticCurveTo(0,33+l*.4,s*.5,33+l*.6);g.stroke();g.lineWidth=1;for(const m of[-1,1]){g.beginPath();g.moveTo(s*.5,33+l*.58);g.quadraticCurveTo(s*.6+m*.5,33+l*.8,s+m*2.6*fl,33+l);g.stroke()}}
  // the head seen from above, like an arrow that points at you: nearly black, only its edges catch some light
  shape(g,[...H,...half(H,-1).reverse()],true);ink(g,-25,34,'#141e18','#070c09');
  for(const m of[-1,1]){shape(g,[[0,-24],[m*6,-21],[m*9.500,-9],[m*8,5],[m*5.500,18],[m*3.800,28],[0,31]],true);ink(g,-24,31,m<0?'#26352c':'#1a261f','#0c130f')}
  trace(H.slice(1),-1,`rgba(196,226,210,${.72*wake})`,1.2);trace(H.slice(1),1,`rgba(120,190,150,${.26*wake})`,.9);
  // a dark stripe from the eye to the corner of the jaw
  for(const m of[-1,1]){shape(g,[[m*11.500,8],[m*16,1],[m*22,-9],[m*20.500,-17],[m*14,-6],[m*10.200,3]],true);g.fillStyle='#050908';g.fill()}
  // the eyes: narrow, along the sides of the head
  for(const m of[-1,1]){const x=m*11.200,y=9,G=g.createRadialGradient(x,y,0,x,y,16);G.addColorStop(0,`rgba(255,184,56,${.60*wake})`);G.addColorStop(.4,`rgba(255,150,36,${.18*wake})`);G.addColorStop(1,'rgba(255,130,20,0)');g.fillStyle=G;g.beginPath();g.arc(x,y,16,0,TAU);g.fill();
   g.save();g.translate(x,y);g.rotate(m*.30);g.beginPath();g.ellipse(0,0,2.300,4,0,0,TAU);g.fillStyle=`rgba(255,${(196+30*lit)|0},96,${.6+.4*lit})`;g.fill();g.beginPath();g.ellipse(0,0,.55,3.200,0,0,TAU);g.fillStyle='#120803';g.fill();g.restore()}}},
