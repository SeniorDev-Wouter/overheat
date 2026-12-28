/* ---------- Track: a closed curve with a moving frame (right, up, tangent) ---------- */
const W=14, WH=1.7, N=4400;
/* Maps. Corners are [x, z, height, radius in metres, half width, height at the end if it differs]; straights run between them, starting at "start" (x, height, z) heading for the first corner.
   loops: {after corner: [[gap before it, radius, sideways shift], ...]}   loopCorner: a corner that is itself a loop, coming out 90 degrees turned
   rolls: corkscrews through two corners [first, last, turns]              spins: [after corner, metres, after corner, metres, turns], -1 is the start
   jumps: [after corner (null: metres from the start), metres, gap, ramp length, ramp height, how high you fly above it, air time in seconds without the ramp]
   air: hot air above a gap: [jump, metres into the gap, sideways, half width, length, lift, push]
   look: colours for sky, light, rails, gates */
