import {describe,it,expect} from 'vitest';
import {City,GRID_SIZE} from '../src/core/city';
const p=(x:number,y:number)=>({x,y});
describe('grid and placement',()=>{
  it('starts with a 16 × 16 empty map, seven cards, and 24 roads',()=>{const c=new City();expect(c.cells).toHaveLength(GRID_SIZE**2);expect(c.hand).toHaveLength(7);expect(c.roadTiles).toBe(24);});
  it('places a building and consumes exactly its card',()=>{const c=new City();const card=c.hand[0]!;expect(c.placeBuilding(card.id,p(2,2)).ok).toBe(true);expect(c.get(p(2,2))).toMatchObject({kind:'building',building:'cottage'});expect(c.hand).toHaveLength(6);});
  it('rejects overlapping buildings and roads without consuming resources',()=>{const c=new City();c.placeBuilding(c.hand[0]!.id,p(2,2));expect(c.placeBuilding(c.hand[0]!.id,p(2,2)).ok).toBe(false);expect(c.placeRoad(p(2,2)).ok).toBe(false);expect(c.hand).toHaveLength(6);expect(c.roadTiles).toBe(24);});
  it('rejects out of bounds and fractional coordinates',()=>{const c=new City();expect(c.placeRoad(p(16,0)).ok).toBe(false);expect(c.placeRoad(p(-1,0)).ok).toBe(false);expect(c.placeRoad(p(1.5,2)).ok).toBe(false);});
  it('rejects unknown card IDs',()=>{expect(new City().placeBuilding(999,p(1,1)).ok).toBe(false);});
  it('spends one road tile and maintains reciprocal road masks',()=>{const c=new City();c.placeRoad(p(4,4));c.placeRoad(p(5,4));expect(c.roadTiles).toBe(22);expect(c.roadMask(p(4,4))).toBe(2);expect(c.roadMask(p(5,4))).toBe(8);});
  it('does not allow roads after the supply runs out',()=>{const c=new City();c.roadTiles=0;expect(c.placeRoad(p(1,1)).ok).toBe(false);});
  it('demolishes and refunds buildings and roads distinctly',()=>{const c=new City();c.placeBuilding(c.hand[0]!.id,p(1,1));c.placeRoad(p(2,1));expect(c.demolish(p(1,1)).ok).toBe(true);expect(c.hand).toHaveLength(7);c.demolish(p(2,1));expect(c.roadTiles).toBe(24);});
  it('undo restores the exact planning state',()=>{const c=new City();const before=structuredClone(c.hand);c.placeBuilding(c.hand[0]!.id,p(1,1));expect(c.undo()).toBe(true);expect(c.hand).toEqual(before);expect(c.get(p(1,1))).toBeNull();expect(c.placements).toBe(0);});
  it('undo restores a removed road and its budget',()=>{const c=new City();c.placeRoad(p(1,1));c.demolish(p(1,1));c.undo();expect(c.get(p(1,1))).toEqual({kind:'road'});expect(c.roadTiles).toBe(23);});
});
describe('turn flow and evaluation',()=>{
  it('prohibits skipped phases',()=>{const c=new City();expect(c.nextTurn()).toBe(false);expect(c.finishSimulation()).toBe(false);});
  it('locks planning and undo during the simulation',()=>{const c=new City();c.placeRoad(p(1,1));c.beginSimulation();expect(c.placeRoad(p(2,1)).ok).toBe(false);expect(c.demolish(p(1,1)).ok).toBe(false);expect(c.undo()).toBe(false);});
  it('evaluates road adjacency, not citywide transportation',()=>{const c=new City();c.placeBuilding(c.hand[0]!.id,p(1,1));c.placeBuilding(c.hand[0]!.id,p(8,8));c.placeRoad(p(2,1));expect(c.evaluate()).toMatchObject({buildings:2,roads:1,connected:1,disconnected:1});});
  it('counts each synergy pair exactly once',()=>{const c=new City();c.placeBuilding(c.hand.find(a=>a.building==='cottage')!.id,p(1,1));c.placeBuilding(c.hand.find(a=>a.building==='park')!.id,p(2,1));expect(c.evaluate().synergies).toBe(1);});
  it('awards three cards and eight road pieces on the next turn',()=>{const c=new City();c.beginSimulation();c.finishSimulation();expect(c.lastEvaluation).not.toBeNull();c.nextTurn();expect(c.phase).toBe('building');expect(c.turn).toBe(2);expect(c.hand).toHaveLength(10);expect(c.roadTiles).toBe(32);expect(c.lastEvaluation).toBeNull();});
  it('draws reproducibly for identical seeds',()=>{const a=new City(99),b=new City(99);for(const c of [a,b]){c.beginSimulation();c.finishSimulation();c.nextTurn();}expect(a.hand).toEqual(b.hand);});
});
