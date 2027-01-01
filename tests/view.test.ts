import {expect,it} from 'vitest';
import {rotate,orientMask} from '../src/game/view';
it('can pick all 256 city tiles from every cardinal view',()=>{
 for(let i=0;i<256;i++)for(let n=0;n<4;n++){
   const p={x:i%16,y:Math.floor(i/16)};
   expect(rotate(rotate(p,n),-n)).toEqual(p);
 }
});
it('rotates corners and road links together',()=>{
 expect(rotate({x:0,y:0},1)).toEqual({x:15,y:0});
 expect(orientMask(9,1)).toBe(3);
 for(let i=0;i<16;i++)expect(orientMask(orientMask(i,1),3)).toBe(i);
});
