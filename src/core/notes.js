const NOTES=[
['2.1','2027-01-01','Wider wings',['The Bloodthirsty: with the siphon its wings grow a little wider with red energy. The siphon now reaches 9 metres to each side instead of 7.']],['2.0','2026-12-31','Four racers',['Pick a racer instead of separate weapons. There are four, each with its own character, and three of them have their own ship and two abilities.','The Bloodthirsty burns its own health for insane speed. Turbo is one hard kick now: at once you go 550 km/h faster than you were going, for one second, for 70 health instead of boost. Siphon: for 4 seconds everyone you pass closely loses 25 health and you get 50. Its tail is its health: every hit costs a piece.','The Relentless stores all health it burns or loses. Discharge gives half of it back, knocks everyone nearby away and jams them for 2 seconds. The grappling hook pulls you to the racer in front, breaks off when you arrive, and you keep your speed.','The Unyielding is hard to stop. Vent opens its fins: the heat streams out and your health comes back, but a hit jams them for 5 seconds. The magnet shield tears pieces off the rails and catches what is fired at you, and all of it sticks to your ship as extra health, up to 100.','The Unimpressed has no fancy gadgets, just the machine gun and the rocket. But it always restores 5 health per second, even under fire. Only overboosting stops it.','Every ship stands on a pedestal under Loadout and shows you what it is like. Point at an ability to see what it does. During a race, the small symbol next to a name shows you which racer that is.','Every weapon has its own key, so there is no more switching: F or left mouse for the machine gun, R or right mouse for the rocket, Q and E for your abilities. Restarting a solo race is now Backspace.','Everyone has the machine gun. It hardly does damage and reaches less far, but every 15 hits earn you a rocket, and so does destroying someone. That replaces the boost refill.','Health comes back slower by itself: 5 per second instead of 8.','Without boost the track carries you, with boost you are on your own: you turn less sharply and go wide in corners.','Leaning on the air cushion along a wall now costs speed, and with boost the cushion lets go. Hit the wall and you slide along it: the longer you are against it, the harder it drags you down.','Bots overboost in every lap when they have health to spare. Expect a tougher race.','Canopy: the road swings from side to side much less in the quick turns through the forest.','Canopy: the rain and the bulldozers no longer keep playing in the menu after a race.','Playing together: everyone needs the same version. If yours is different, the game tells you to refresh the page.']],
['1.26','2026-12-28','All the way',['The loading screen always finishes: the ship races on to the end of its road before the game appears.','The Swarm card has a ship on its road too, instead of a row of lights.','The ships on the cards of Vertigo, Swarm and Canopy are as fast as the others.']],
['1.25','2026-12-28','Quicker start',['The very first time you open the game it is ready much sooner. Every map now only prepares what it needs itself.','Swarm: the puff of scales is back when a dragonfly catches its prey.','Convection: no more gap in the road at the bottom of the crater before the volcano erupts.','Everything else looks, sounds and drives the same.']],
['1.24','2026-12-27','Ready, set',['A loading screen: the road on the sign of the map lights up while the map is being prepared. The menu keeps working in the meantime.','Playing together: the race now waits until everyone has loaded the map, for at most 30 seconds. If you are still loading by then, your ship waits on the grid until you are ready.','The lobby shows who is ready.']],
['1.23','2026-12-27','Macaws',['Canopy: when you break through the leaf roof you scare up a group of macaws. They fly along with you over the leaves and then turn away.','Canopy: the boa warns you now. It flicks its tongue and hisses before it lunges, always at the same spot.','The Canopy card in the menu shows the boa in the dark.']],
['1.22','2026-12-27','A real leap',['Canopy: the last jump, off the falling tree, is a real jump now. You are thrown up and come down hard, instead of floating over the dirt.','Canopy: the eyes of the boa glow softly in the dark.']],
['1.21','2026-12-27','Canopy',['New map: Canopy. Weave past three huge bulldozers and around giant trunks into the dark forest, where a boa strikes at you right before a jump. A bulldozer breaks through the trees, and its lamps make the boa look away. Race under its throat, up along its body and around its branch, upside down.','Canopy: jump from tree to tree in the dark under the leaves, while bulldozers push over trees below and let the evening light in. Break through the leaf roof and jump into a hole in the biggest tree. Miss a branch and you fall. Then the bulldozers bring that tree down while you race along it. Jump off just before it hits the ground.']],
['1.20','2026-12-25','Deeper into the mound',['Swarm has a new route. You spend much longer inside the termite mound, and every part has a turn of its own: wide S-bends, quick corners, one long bend and a corkscrew that starts wide and gets tighter and tighter.','Swarm: the queen has a round hall of her own and the road goes all the way around her. Between her eggs you can see her young.','Swarm: after the antlion misses you it kicks the slope loose, and sheets of sand slide down all around you.','Swarm: the shaft down into the mound has real walls now. Hit one while you fall and you die, so a shockwave there is deadly.','Swarm: the skittering in the mound is a lot softer, and you hear the queen better.','Swarm: the way back to the oasis is much shorter and leads through the war and a field of termite towers.']],
['1.19','2026-12-25','New menu',['The menu now has tabs, so you no longer have to scroll: Race, Online, Loadout and Settings. What you picked and the start button always stay in view.','Every map has its own neon card with a piece of its track. The one you choose comes to life.','Every weapon says what it does.','All controls are listed under Settings.','In someone else\'s lobby you can see which bots and weapons rule the host picked.']],
['1.18','2026-12-24','Quiet lobby',['Fixed: you no longer hear wind in the menu when you host or join a lobby.']],
['1.17','2026-12-24','Lobbies',['Open lobbies now show up in the menu. Click one to join, no more links to send.','Host a public lobby for everyone to see, or a private one that only opens with a code.','The host can remove players from the lobby.','Every map has its own icon and colour.']],
['1.16','2026-12-24','Tight tunnels, wide chambers',['Swarm: the tunnels in the termite mound are longer and much narrower, with four quick left-right corners each.','Swarm: the chambers are up to twice as wide, so that is the place to overtake and fight.','All maps: the air cushion along the walls only helps you at normal speed. Boost into a wall and you hit it.','Swarm: the light beams in the shaft are gone again.']],
['1.15','2026-12-24','Light in the mound',['Swarm: beams of sunlight fall through the exit into the dark shaft. The higher you climb, the lighter it gets.','Swarm: no more stray orange streaks across the screen while you climb the shaft.']],
['1.14','2026-12-24','Steady in the air',['Bumping into someone in the air or on a ramp no longer sends you off course.','A rocket that hits you in the air still hurts, but no longer turns or slows you. Only a shockwave can throw you off your jump.']],
['1.13','2026-12-24','Howling wind',['Real wind instead of static: it swells while you fly and dies down after you land. The longer and faster the jump, the more it howls.','Patch notes: added everything from before the first release.']],
['1.12','2026-12-24','Swarm',[
 'New map: Swarm. Start in an oasis, race through the dunes and dive into an antlion\'s pit. You fall into a termite mound at war with the ants, climb its shaft and jump out over the battle.',
 'The antlion throws sand at you, lunges at the track and slams its jaws shut around you as you drop in.',
 'The termite queen catches an ant that broke into her chamber and calls her soldiers to war.',
 'A stream of termites climbs the shaft beside you to the battle outside, past small fights on the wall.',
 'The queen and the antlion have sounds of their own, coming from where they are.',
 'Patch notes: you are reading them.']],
['1.11','2026-12-24','Four loops side by side',['Vertigo: four loops right next to each other after the big loop, so you can see the racers beside you.']],
['1.10','2026-12-24','The volcano erupts',[
 'Convection: when you reach the bottom of the crater, the volcano erupts and blasts the track up with you on it. Jump off the ramp on the way up.',
 'Convection: a new big jump before the crater. Catch the hot air to get high enough.']],
['1.9','2026-12-24','Magnet shield and machine gun',[
 'Magnet shield: one press runs it until it is empty. It has to recharge fully before you can use it again.',
 'Shots caught by the magnet always launch backwards, so you can hit back at someone behind you.',
 'Machine gun: does less damage from far away.']],
['1.8','2026-12-24','Whale fixes',['Abyss: a deeper, slower heartbeat inside the whale.','Abyss: you no longer see through the whale when it swims over you.','Abyss: the calls of the whale now always play.']],
['1.7','2026-12-24','Free flying',[
 'You steer your own jumps: throttle pushes the nose down for speed, brake pulls it up so you hang longer. Landing never costs speed, but missing the track does kill you.',
 'Convection: the hot air goes straight up and you aim for the landing yourself. The landing strip is wider and lava lakes surround the volcano.',
 'Abyss: the whale and the squid move much more naturally and have deep new sounds.',
 'The game runs more smoothly, and tells you if you are playing on your slower graphics chip.']],
['1.6','2026-12-24','Into the blowhole',['Abyss: jump into the whale\'s blowhole, ride it down to the ocean floor and leave through its mouth.','Abyss: watch the whale and the squid fight, then land on the squid as it swims back up.']],
['1.5','2026-12-24','A darker deep sea',['Abyss: darker in the deep, with fewer jellyfish.']],
['1.4','2026-12-23','Abyss',['New map: Abyss. An underwater race with a coral reef, a whale, deep-sea vents and a giant squid.','The earlier drum and bass is back.']],
['1.3','2026-12-23','New music',['Reworked music with a running bass and a synth line.']],
['1.2','2026-12-23','A real volcano',['Convection rebuilt: race to the volcano on the horizon, circle down into its crater and get shot back out.','More drum and bass in the music.']],
['1.1','2026-12-23','Vertigo and Convection',['New map: Vertigo. Polar night with loops, slippery ice and long stretches upside down.','New map: Convection. A volcano that is all about jumping.','Pick your map in the menu.']],
['1.0','2026-12-23','Live races',['Race up to three friends live through a link, with bots filling the rest of the grid.','Overheat gets its own website.']],
['0.10','2026-12-23','Jumps',['Four small jumps and one giant jump over the finish. Miss the landing and you fall.']],
['0.9','2026-12-23','Balancing',[
 'Machine gun: more damage, and a hit knocks out repair.',
 'Shockwave: everyone it hits loses boost and abilities for 2 seconds.',
 'Turbo: tops out at 1,250 km/h and costs a full boost bar. Health pays for what is missing.',
 'Rockets: you always get at least a second of warning before one hits.',
 'You can see where shots come from and what destroyed you.',
 'Bots react more like people, so even the fast ones can be beaten.',
 'Boost pads finally point the right way.']],
['0.8','2026-12-23','Repair, grappling hook and turbo',[
 'Three new abilities: repair, grappling hook and turbo.',
 'You now pick three weapons and abilities instead of four.',
 'Turbo recharges in 20 seconds, and you can\'t repair while it runs.',
 'One volume slider for everything.']],
['0.7','2026-12-23','Shockwave replaces mines',[
 'Mines are gone. The shockwave takes their place: it throws everyone around you aside and knocks rockets off course.',
 'Rockets home in on their target, and you get a warning when one is after you.',
 'Rockets: 70 damage, up from 45.',
 'Calmer music.']],
['0.6','2026-12-23','Sound, music and overboosting',[
 'Sound for engines, weapons and passing rivals, and drum and bass that builds up with your race.',
 'Destroy someone and your boost refills completely.',
 'Overboosting: keep boosting on an empty bar, at the cost of health.']],
['0.5','2026-12-23','Weapons',[
 'Four weapons: machine gun, rocket, mines and magnet shield.',
 'The magnet shield catches shots, and you can launch them all at once.',
 'Lock-on aiming, a machine gun that never overheats and a weaker magnet shield.',
 'Boost refills faster when you are behind.']],
['0.4','2026-12-23','A full grid',[
 'Up to 16 racers, with bots in four skill levels. Every ship is equally fast.',
 'Slipstream: tuck in behind someone to gain speed.',
 'Names above the other racers.']],
['0.3','2026-12-23','The first rival',['Race against a bot over three laps, with a countdown and bumping.']],
['0.2','2026-12-23','Loops and tight corners',[
 'A new track with sharp corners, two loops, more corkscrews and a varying width.',
 'Walls no longer pull you in, and the camera stays calm when you hit one.']],
['0.1','2026-12-23','First flight',['One hover racer, alone in a canyon at sunset.']]];
{const el=(t,x,...k)=>{const e=document.createElement(t);if(x)e.textContent=x;e.append(...k);return e},d=$('notes');
 for(const[v,day,title,list]of NOTES){const t=el('time',new Date(day+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}));t.dateTime=day;$('noteL').append(el('section','',el('h3','',el('b',v),el('span',title),t),el('ul','',...list.map(x=>el('li',x)))))}
 $('noteB').textContent='Patch notes '+NOTES[0][0];$('noteB').hidden=false;$('noteB').onclick=()=>{d.showModal();$('noteL').scrollTop=0};$('noteX').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}}
