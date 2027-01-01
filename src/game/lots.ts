import type Phaser from 'phaser';
import type { City, Point } from '../core/city';
import type { BuildingId } from '../core/catalog';
import {orientMask} from './view';

const directions = [[0,-1],[1,0],[0,1],[-1,0]] as const;
export function edges(city:City,p:Point,rotation:number){
  let roads=0, neighbors=0, crossings=0;
  directions.forEach(([dx,dy],i)=>{
    const q={x:p.x+dx,y:p.y+dy};
    const cell=city.get(q);
    if(cell?.kind==='building')neighbors |= 1<<i;
    if(cell?.kind==='road'){
      roads |= 1<<i;
      const next=city.roadMask(q);
      if(next===5||next===10)crossings |= 1<<i;
    }
  });
  const turn=(n:number)=>orientMask(n,rotation);
  return {roads:turn(roads),neighbors:turn(neighbors),crossings:turn(crossings)};
}

export const sizes:Record<BuildingId,number>={
  cottage:.59, market:.74, workshop:.66, power:.58, water:.6, park:1
};

// A ground-level park with an open south gate. The original draft stays in the project.
export function parkSprite(){
  const canvas=document.createElement('canvas');
  canvas.width=32;canvas.height=48;
  const ctx=canvas.getContext('2d')!;
  function box(x:number,y:number,w:number,h:number,c:string){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  }
  function tree(x:number,y:number,palette:string[]){
    box(x-4,y+9,10,2,'#526d3b');
    box(x-1,y+4,3,6,'#543c2a');box(x,y+4,1,5,'#a16b46');
    [3,5,6,6,7,7,7,6,5,3].forEach((r,k)=>{
      box(x-r,y-5+k,r*2,1,palette[0]!);
      if(k>0&&k<9)box(x-r+1,y-5+k,2*r-2,1,palette[k>6?1:2]!);
      if(k>0&&k<6)box(x-r+2,y-5+k,r-1,1,palette[3]!);
    });
    box(x-3,y-3,3,2,palette[4]!);
  }
  tree(9,26,['#364b2a','#5e792b','#91aa37','#bdd451','#e3e987']);
  tree(22,24,['#683726','#af4e2a','#df7627','#f79f35','#ffdc83']);
  box(18,35,9,4,'#5a3d2e');box(19,35,7,1,'#f0b568');
  box(18,37,9,1,'#dd8c45');box(19,39,1,2,'#4c382a');box(25,39,1,2,'#4c382a');
  return canvas.toDataURL();
}

export function drawLot(g:Phaser.GameObjects.Graphics,x:number,y:number,id:BuildingId,links:ReturnType<typeof edges>){
  const {roads,neighbors}=links;
  const paved=['power','water','workshop'].includes(id);
  const shop=id==='market';
  const path=paved?0xb5b7a8:0xead5a1;
  const r=(a:number,b:number,w:number,h:number,c:number)=>g.fillStyle(c).fillRect(x+a,y+b,w,h);
  r(0,0,32,32,paved?0x859081:shop?0xb19b73:0x678e43);
  r(1,1,30,30,paved?0x9da496:shop?0xd9c097:0x98bf57);
  if(paved){
    for(const i of [8,16,24]){r(1,i,30,1,0x90998c);r(i,1,1,30,0x90998c);}
  }
  // A common pavement strip, with paired gates connecting adjacent lots.
  r(1,24,30,5,0xb49b71);r(1,24,30,4,path);
  r(13,20,6,6,path);
  for(const bit of [1,2,4,8]){
    if(!((roads|neighbors)&bit))continue;
    const d=roads&bit?5:0;
    if(bit===4)r(13,25,6,7+d,path);
    if(bit===1){
      r(13,-d,6,5+d,path);r(3,1,14,4,path);r(2,1,4,25,path);
    }
    if(bit===2||bit===8){
      const right=bit===2;
      r(right?26:0,14,6,4,path);
      r(right?26:2,14,4,13,path);
      if(d)r(right?32:-d,14,d,4,path);
    }
  }
  if(!paved&&!shop){
    for(const a of [1,7,21,26]){
      r(a,29,5,3,0x486533);r(a,29,4,2,0x7aa437);
      r(a,29,2,1,0xbad35c);
    }
    r(4,29,1,1,0xffca64);r(23,29,1,1,0xfff2c5);
  }else{
    for(const a of [2,8,21,27])r(a,29,2,1,0xd9d2bb);
  }
  g.fillStyle(0x27392a,.33).fillEllipse(x+17,y+22,22,5);
}
