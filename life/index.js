// What a shore does. places.js says what a shore is; a life says what happens when a person is there.
// Every life is one file, one export: life(ctx) => hooks. Nothing here knows what any shore contains.
import * as T from 'three'
import terminal from './terminal.js'
import archive from './archive.js'
import observatory from './observatory.js'
import garden from './garden.js'
import exchange from './exchange.js'
import pool from './pool.js'
import cathedral from './cathedral.js'
import waiting from './waiting.js'
const makers=[terminal,archive,observatory,garden,exchange,pool,cathedral,waiting]
/* ctx, given to each life once:
   i, room      shore index and its Group. Room space: x right, y up, -z away from the lagoon. The person arrives at z 8.55.
   far          a Group in the same space that is never hidden. Only the sign of an awake shore goes here.
   parts        what places.js returned for this shore (handles to meshes), or {}
   player       world position of the eye. Read only, except through carry().
   touch(p)     a coral front leaves this world point and crosses every surface
   say(text)    one short line on screen. Rare.
   sound        note(freq,delay,volume,length) and whatever sound.js adds
   carry(c)     c takes the body: c.move(dt,input) returns {eye:V, frame?:Quaternion, hand?:V} in world space, or null to let go
   wake()       this shore is awake, for good
   awake        live array of eight booleans
   toWorld(v), toRoom(v)
   hooks, all optional:
   ground(x,z,feet)   room space. Height of a floor under this point, or null. feet is the current foot height, so floors can stack.
   wall(x,z,feet)     true where a body cannot go
   prompts()          [{x,y,z,r,verb,act}] in room space. The nearest within r is offered. Keep clear of the beacon at pos[i], r 4.
   tick(t,dt,me)      every frame. me={x,y,z,feet,here,far}. dt is null when the clock jumps: go straight to the settled state.
   reset()            back to asleep, for a new dream
*/
export function buildLives({rooms,scene,parts,player,touch,say,sound,carry,under}){
 const awake=Array(8).fill(false)
 const lives=makers.map((make,i)=>{
  const room=rooms[i],far=new T.Group();far.position.copy(room.position);far.quaternion.copy(room.quaternion);scene.add(far);far.updateMatrixWorld()
  const ctx={i,room,far,parts:parts[i]||{},player,touch,say,sound,carry,under,awake,wake(){if(!awake[i])sound.wake(i);awake[i]=true},toWorld:v=>room.localToWorld(v.clone()),toRoom:v=>room.worldToLocal(v.clone())}
  return make(ctx)||{}
 })
 const q=new T.Vector3(),me={x:0,y:0,z:0,feet:0,here:false,far:0}
 return {awake,lives,under,
  tick(t,dt,here,feet){lives.forEach((l,i)=>{if(!l.tick)return;q.copy(player);rooms[i].worldToLocal(q);me.x=q.x;me.y=q.y;me.z=q.z;me.feet=feet;me.here=here===i;me.far=Math.hypot(q.x,q.z);l.tick(t,dt,me)})},
  ground:(i,x,z,feet)=>lives[i].ground?.(x,z,feet)??-99,
  wall:(i,x,z,feet)=>!!lives[i].wall?.(x,z,feet),
  prompt(i,x,y,z){let best=null,d=1e9;for(const p of lives[i].prompts?.()||[]){const k=Math.hypot(x-p.x,y-p.y,z-p.z);if(k<p.r&&k<d){best=p;d=k}}return best},
  reset(){under.reset();awake.fill(false);lives.forEach(l=>l.reset?.())}
 }
}
