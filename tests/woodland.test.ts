import {expect,it} from 'vitest';
import {den,nearDen,Raccoon} from '../src/game/woodland';
import {rotate} from '../src/game/view';
it('keeps the raccoon clickable outside the city in each camera view',()=>{
 for(let turn=0;turn<4;turn++){
   const p=rotate(den,turn,640);
   expect(nearDen(p.x,p.y,turn)).toBe(true);
   expect(nearDen(320,320,turn)).toBe(false);
   expect(Math.max(Math.abs(p.x-320),Math.abs(p.y-320))).toBeGreaterThan(272);
 }
});
it('debounces quick taps, plays four reactions and resets after inactivity',()=>{
 const fake=new Proxy({},{get:()=>()=>fake});
 const animal=new Raccoon(fake as never,fake as never);
 expect(animal.tap()).toBe(1);expect(animal.tap()).toBeUndefined();
 for(const n of [2,3,4,1]){
   animal.draw(350,0,false);expect(animal.tap()).toBe(n);
 }
 animal.draw(5000,1,true);expect(animal.tap()).toBe(1);
});
