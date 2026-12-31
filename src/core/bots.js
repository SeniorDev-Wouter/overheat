const human=()=>({st:(K('ArrowRight','KeyD')?1:0)-(K('ArrowLeft','KeyA')?1:0)+touch,th:K('ArrowUp','KeyW')||touchUser?1:0,br:K('ArrowDown','KeyS')?1:0,bo:K('ShiftLeft','ShiftRight','Space')});
// the AI looks ahead, takes the inside of corners, boosts on straighter parts and steers around the other ship
function brain(c,dt){const q=c.sk||0;const f=frame(c.s),a=(frame(c.s+c.v*.3).kx+frame(c.s+c.v*.6).kx)/2,m=f.w-5;let aim=clamp(a*160,-1,1)*m*.72*skill('line',q)+(c.lane||0)*m/22+Math.sin(c.s*.004+(c.ph||0))*1.5+(Math.sin(c.s*.011+(c.ph||0)*3)+Math.sin(c.s*.0173+(c.ph||0)*5))*skill('sway',q)*.7,lo=-m,hi=m,block=null,need9=null,bd=55,tow=null,td=62,th=1-skill('lift',q)*Math.min(1,Math.abs(a)/.006);
 // decide once per boost pad whether to go for it
 let pn=PADS.findIndex(p=>p+22>c.s);const pd=pn<0?PADS[0]+L-c.s:PADS[pn]-c.s;if(pn<0)pn=0;if(c.pad9!==pn){c.pad9=pn;c.luck+=skill('pads',q);c.goPad=c.luck>=1;if(c.goPad)c.luck-=1}if(c.goPad&&pd<230)aim=clamp(aim,-4.5,4.5);
 // hot air above the next gap: line up for it before the ramp already
 if(AIR.length){const q=AIR.find(q=>{const d=q.s+q.len*.7-c.s;return d>0&&d<q.s-q.j.r0+q.len+(q.need?430:190)});if(c.airJ!==q){c.airJ=q;c.goAir=q?.need||Math.random()<skill('wind',c.sk||0)}if(q&&c.goAir){aim=clamp(aim,q.u-3,q.u+3);if(q.need){need9=q;lo=Math.max(lo,q.u-9);hi=Math.min(hi,q.u+9)}}}
 // now and then it misjudges a corner and runs wide into the wall
 if(c.slip>0)c.slip-=dt;else if(Math.abs(a)>.003&&(c.err+=dt*2.2/skill('slip',q))>=1){c.err=Math.random()*.3-.15;c.slip=.6+Math.random()*.3}
 for(const o of cars){if(o===c||o.dead)continue;const d=wrap(o.s-c.s),e=o.u-c.u;
  if(d>12&&d<td&&Math.abs(e)<10){td=d;tow=o}
  if(Math.abs(d)<10&&Math.abs(e)<13){if(e>0)hi=Math.min(hi,o.u-7.6);else lo=Math.max(lo,o.u+7.6)}         // someone alongside: leave room
  else if(d>=10&&d<bd&&o.v<c.v+4&&Math.abs(o.u-aim)<7.6){bd=d;block=o}}                                    // someone slower in the way
 const sit=tow&&td>17+q*2&&c.v<tow.v+9&&!(c.slip>0);if(sit)aim=mix(aim,tow.u,.9-q*.2);
 if(block&&!sit){const l=block.u-8.2,h=block.u+8.2,okL=l>=lo,okH=h<=hi;if(okL&&(!okH||Math.abs(l-c.u)<Math.abs(h-c.u)))aim=l;else if(okH)aim=h;else if(bd<17&&c.v>block.v)th=Math.min(th,.8)}
 aim=lo>hi?(lo+hi)/2:clamp(aim,lo,hi);if(need9)aim=clamp(aim,need9.u-7,need9.u+7);const wide=c.slip>0&&lo<=-m&&hi>=m;if(wide)aim=-Math.sign(a)*(f.w+6);if(c.air&&c.oops)aim=c.oops*(f.w+16);
 if(c.bo)c.wait=skill('wait',q)*(.85+Math.random()*.3);else if(c.en>.55)c.wait-=dt;
 // overboosting: in the last lap a bot gives almost everything, before that only while it has health to spare and nobody is hurting it
 const bold=armed&&c.racer.bold,hp=c.hp+bonus(c),spare=race.mode=='race'&&!c.fin&&(c.lap>=LAPS?hp>40+q*8:hp>(armed&&c.racer.keeps?c.racer.keeps(c):62)+q*9&&(bold||!attacked(c,3)));
 if((c.en>.55&&!(c.wait>0)||bold&&spare&&hp>42+q*10)&&!c.rep&&Math.abs(a)<.0045)c.bo=true;if(c.en<.06&&!spare||Math.abs(a)>.0075||th<=.8)c.bo=false;
 // hands are slower than eyes: the steering comes out a moment late
 const h=c.hands??=[],now=c.clock=(c.clock||0)+dt,late=skill('late',q);h.push([now,clamp((aim-c.u)*(wide?.12:.06)-c.yaw*2.7+f.kx*c.v*corner()/(1.15+.2*Math.abs(f.kx*c.v))/grip(c.v),-1,1)]);while(h.length>1&&h[1][0]<=now-late)h.shift();
 if(c.air?.launch)return{st:clamp((clamp(c.lane||0,-5,5)-c.u)*.05-c.yaw*2.2,-1,1),th:1,br:0,bo:c.bo};
 return{st:h[0][1],th,br:0,bo:c.bo}}
