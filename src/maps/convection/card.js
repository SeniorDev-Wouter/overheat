(()=>{const CONE=y=>7.4-.66*(y+6); // radius of the volcano at a height
return{name:'Convection',c:['#ffc23a','#ff4a1a'],tint:'#ffc23a',w:.8,lw:.17,cam:{e:[0,3.4,-24],yaw:0,pitch:.13,f:182,cx:70,cy:104},crop:42,in:.05,out:.06,
 // up around the volcano, faster and faster, and out of the crater
 road:road([...seq(150,k=>{const a=k*TAU*2.25-PI*.5,y=-4.3+6.3*k,r=CONE(y)+.9;return[r*cos(a),y,r*sin(a)]}),...spline([[CONE(2)+.9,2,0],[2.6,2.5,.8],[.9,3.6,.6],[0,6,0],[0,14,0]],14).slice(1)],(t,u,p)=>{const up=step(.25,.7,t[1]);return add([p[0]*(1-up),0,p[2]*(1-up)],[1,0,0],up*2)},260),
 head:t=>{const k=t%3.3/2.6;return[k<.72?.86*(k/.72)**1.6:.86+(k-.72)*1.5,.13]},hide:p=>p[2]>.3&&p[1]<2.4,
 back(g,t){g.fillStyle='#1a0709';g.fillRect(0,0,140,196);g.beginPath();g.ellipse(70,62,64,46,0,0,TAU);const G=g.createRadialGradient(70,66,4,70,66,64);G.addColorStop(0,'#ff6a1ea0');G.addColorStop(1,'#ff3a1200');g.fillStyle=G;g.fillRect(0,0,140,196)},
 mid(g,t){const h=this.head(t)[0],b=step(.80,1,h)*step(1.32,1.0,h);g.beginPath();g.ellipse(70,80,24+6*b,15+20*b,0,0,TAU);const G=g.createRadialGradient(70,80,2,70,80,30+8*b);G.addColorStop(0,'#ffe08a');G.addColorStop(.4,'#ff7a1e90');G.addColorStop(1,'#ff4a1200');g.fillStyle=G;g.fill();
  for(let i=0;i<11;i++){const u=(t*(.22+.05*(i%4))+i*.37)%1,x=70+(i*37%23-11)*(.8+2.6*u),y=80-u*(34+i*13%26)*(1+.5*b),r=(1-u)*(1.3+i%3*.6);g.beginPath();g.moveTo(x,y-r*1.6);g.lineTo(x+r,y);g.lineTo(x,y+r*1.6);g.lineTo(x-r,y);g.fillStyle='#ffb43a';g.fill()}
  const rim=[[51,84],[56,77],[61,83],[67,80],[72,86],[78,81],[84,76],[89,84]];
  shape(g,[...rim,[97,102],[103,107],[113,134],[125,146],[140,170],[140,196],[0,196],[0,168],[13,148],[24,138],[34,112],[42,104]]);ink(g,76,170,'#4a1a1a','#10060a');
  shape(g,[[72,86],[78,81],[84,76],[89,84],[97,102],[103,107],[113,134],[125,146],[140,170],[140,196],[84,196],[92,160],[82,138],[86,116],[76,102]]);ink(g,76,165,'#260d12','#0c0508');
  shape(g,[[51,84],[56,77],[59,96],[50,116],[52,132],[36,160],[0,190],[0,168],[13,148],[24,138],[34,112],[42,104]]);ink(g,76,170,'#7a2c22','#1a090c');
  g.lineJoin='miter';g.lineCap='butt';for(const[p,w]of[[[[68,82],[72,95],[66,107],[73,121],[68,134],[74,152]],1],[[[66,107],[57,117],[54,131],[45,143]],.7],[[[73,121],[84,131],[86,146]],.7],[rim,.8]])for(const[c,k]of[['#ff3f0c',3],['#ffc65a',1.2]]){shape(g,p);g.strokeStyle=c;g.lineWidth=k*w;g.stroke()}g.lineJoin=g.lineCap='round'}}})(),
