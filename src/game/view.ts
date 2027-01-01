import {GRID_SIZE, type Point} from '../core/city';
export function rotate(p:Point, turns:number, edge=GRID_SIZE-1):Point {
  let {x,y}=p;
  for(let i=0;i<((turns%4)+4)%4;i++) [x,y]=[edge-y,x];
  return {x,y};
}
export function orientMask(mask:number,turns:number){
  const n=((turns%4)+4)%4;
  return ((mask<<n)|(mask>>(4-n)))&15;
}
