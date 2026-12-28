// node compare.js <old.json ...> -- <new.json ...>   says what differs per map
const fs=require('fs'),a=process.argv.slice(2),i=a.indexOf('--'),read=f=>JSON.parse(f.endsWith('.gz')?require('zlib').gunzipSync(fs.readFileSync(f)):fs.readFileSync(f)),load=l=>{const o={};for(const f of l)for(const[k,v]of Object.entries(read(f))){const q=o[k]||={pictures:[]};q.pictures=[...q.pictures,...(v.pictures||[])].sort((a,b)=>a[0]-b[0]);const{pictures,...rest}=v;Object.assign(q,rest)}return o},A=load(a.slice(0,i)),B=load(a.slice(i+1));let bad=0;
for(const k in B){const x=A[k],y=B[k],d=[];if(!x){console.log('map',k,'is new');continue}
 if(y.track)for(const q of['name','track','jumps','pads','air','boxes','spin','places','falls'])if(JSON.stringify(x[q])!==JSON.stringify(y[q]))d.push(q+' differ');
 if(y.shapes){const l=x.shapes.slice(),n=y.shapes.filter(s=>{const j=l.indexOf(s);if(j<0)return true;l.splice(j,1)});if(l.length||n.length)d.push('shapes: '+l.length+' gone, '+n.length+' new')}
 if(y.race)for(const q of['race','sounds']){const j=x[q].findIndex((v,j)=>v!==y[q][j]);if(j>=0)d.push(q+' differs from second '+(j+1)*5+'\n     old '+x[q][j].slice(0,160)+'\n     new '+String(y[q][j]).slice(0,160))}
 if(y.menu&&JSON.stringify(x.menu)!==JSON.stringify(y.menu))d.push('menu differs');
 if(y.after)y.after.forEach(([s,p],j)=>{const u=Buffer.from(p,'base64'),v=Buffer.from(x.after[j][1],'base64');let n=0;for(let q=0;q<u.length;q++)if(Math.abs(u[q]-v[q])>1)n++;if(n>30)d.push('after visiting other maps it looks different at '+s+' m')});
 if(!y.pictures.length)y.pictures=x.pictures;
 let worst=0,at=0,far=0;const pic=new Map(y.pictures);if(y.pictures.length&&!y.pictures.every(([s])=>x.pictures.some(q=>q[0]==s)))d.push('pictures are of other places');x.pictures.forEach(([s,p])=>{if(!pic.has(s))return;const u=Buffer.from(p,'base64'),v=Buffer.from(pic.get(s),'base64');let n=0,m=0;for(let q=0;q<u.length;q++){const e=Math.abs(u[q]-v[q]);if(e>m)m=e;if(!(e<=1))n++}if(m>worst){worst=m;at=s}if(n>30)far++});
 if(far)d.push('pictures: '+far+' of '+x.pictures.length+' look different, most at '+at+' m');
 console.log((d.length?'DIFFERENT ':'same      ')+y.name+'  (largest colour difference '+worst+' of 255)'+d.map(s=>'\n   '+s).join(''));if(d.length)bad=1}
process.exit(bad)
