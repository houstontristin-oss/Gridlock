import {it,expect} from 'vitest';
import {City} from '../src/core/city';
import {edges} from '../src/game/lots';
it('connects yards without granting indirect street access',()=>{
 const c=new City(),p={x:1,y:1};
 c.placeBuilding(1,p);c.placeBuilding(2,{x:2,y:1});c.placeRoad({x:3,y:1});
 expect(edges(c,p,0)).toMatchObject({neighbors:2,roads:0});
 expect(c.evaluate().connected).toBe(1);
 expect(edges(c,{x:2,y:1},1)).toMatchObject({neighbors:1,roads:4});
});
it('removes driveway links on demolition and restores them on undo',()=>{
 const c=new City(),p={x:0,y:0},q={x:0,y:1};
 c.placeBuilding(1,p);c.placeRoad(q);c.demolish(q);
 expect(edges(c,p,0).roads).toBe(0);c.undo();expect(edges(c,p,0).roads).toBe(4);
});
it('skips zebra markings between adjacent junctions',()=>{
 const c=new City();
 for(const y of [1,2])for(const x of [0,1,2,3])c.placeRoad({x,y});
 expect(edges(c,{x:1,y:1},0).crossings).toBe(0);
 c.placeRoad({x:1,y:0});c.placeRoad({x:1,y:3});
 expect(edges(c,{x:1,y:1},0).crossings).toBe(0);
});
