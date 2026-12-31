/* ---------- Choosing your racer in the menu ---------- */
const picked=()=>RACERS.find(r=>r.id==myRacer)||RACERS[0];
function drawLoad(){const g=guest(),on=g?NET.hostArms:armed,r=picked();$('armed').textContent=on?'On':'Off';$('armed').setAttribute('aria-pressed',on);$('armed').disabled=g;for(const b of $('racers').children)b.setAttribute('aria-pressed',b.dataset.r===r.id);$('racerT').textContent=r.text;
 $('load').innerHTML=[...r.own,'gun','rocket'].map(k=>`<div data-k="${k}">${keyCap(['gun','rocket',...r.own].indexOf(k))}<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${WEAPONS[k].icon}"/></svg><span>${WEAPONS[k].name}</span><small>${WEAPONS[k].text}</small></div>`).join('');
 $('loadE').textContent=on?'':'Weapons are off in this race.'+(g?'':' You can turn them on under Race.');drawSide();try{localStorage.setItem('overheat-load',JSON.stringify([NET.mine,r.id]))}catch(_){ }}
// choosing a racer plays its scene, and choosing it again plays it once more
$('racers').replaceChildren(...RACERS.map(r=>{const b=document.createElement('button');b.dataset.r=r.id;b.style.setProperty('--m',r.icon[0]);b.innerHTML=racerIcon(r)+r.name;b.onclick=()=>{if(myRacer==r.id)STAGE.begin();myRacer=r.id;drawLoad();b.blur()};return b}));
$('armed').onclick=()=>{armed=NET.mine=!armed;drawLoad()};
