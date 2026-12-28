const $=i=>document.getElementById(i);
const fail=m=>{SPLASH.hide(true);$('msg').textContent=m;$('go').hidden=true};
window.addEventListener('error',e=>fail('The game could not start: '+e.message));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};

