import type Phaser from 'phaser';
import {rotate} from './view';

export const crossing={x:-34,y:283};
export const den={x:30,y:341};
export function nearDen(x:number,y:number,turn:number){
  const pos=rotate(den,turn,640);
  return Math.abs(pos.x-x)<=17 && Math.abs(pos.y-y)<=16;
}
export function drawBridge(ctx:CanvasRenderingContext2D,turn:number,sprite:HTMLImageElement){
  const {x,y}=rotate(crossing,turn,640);
  ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=false;
  function rect(x:number,y:number,w:number,h:number,c:string){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  }
  if(turn%2===0){
    // The base follows the uploaded bridge's diagonal deck.
    for(let i=-57;i<=57;i++){
      const top=Math.round(-i*.45);
      const ramp=Math.abs(i)>37;
      rect(i,top-5,1,11,ramp?'#aa8d55':'#354a4c');
      rect(i,top-4,1,8,ramp?'#d2b574':'#584334');
    }
    for(const i of [-41,32]){
      const h=Math.round(-i*.45);
      rect(i,h,10,8,'#59605d');rect(i,h,10,3,'#b4aea0');
    }
    ctx.drawImage(sprite,-48,-44);
  }else{
    // Narrow gable elevation when looking along the covered span.
    rect(-7,-56,14,112,'#af925a');rect(-5,-56,10,112,'#cfb67d');
    rect(-13,-45,26,87,'#4d3630');rect(-12,-43,24,82,'#ab4233');
    for(let i=-14;i<=14;i++){
      const offset=Math.abs(i);
      rect(i,-56+offset,1,80,'#302d36');
      rect(i,-54+offset,1,76,i<0?'#707681':'#464951');
      for(let j=0;j<10;j++)rect(i,-52+offset+j*8,1,1,'#303440');
      rect(i,24+offset,1,5,'#973a32');
    }
    rect(-8,31,16,12,'#211e26');rect(-7,41,14,2,'#715039');
    rect(-14,41,6,4,'#ada494');rect(8,41,6,4,'#ada494');
  }
  ctx.restore();
}

export class Raccoon {
  private count=0;
  private last=-10000;
  private now=0;
  constructor(private ink:Phaser.GameObjects.Graphics,private leaf:Phaser.GameObjects.Image){}
  tap(){
    if(this.now-this.last<220)return;
    if(this.now-this.last>4800||this.count===4)this.count=0;
    this.count++;this.last=this.now;
    return this.count;
  }
  draw(delta:number,turn:number,reduced:boolean){
    this.now+=delta;
    const elapsed=this.now-this.last;
    const stage=elapsed>4800?0:this.count;
    const {x,y}=rotate(den,turn,640);
    const g=this.ink.clear();
    const lift=stage===4&&elapsed>900?0:stage?6:0;
    const bounce=reduced?0:Math.round(3*Math.max(0,1-elapsed/300)*Math.sin(elapsed/90));
    const box=(a:number,b:number,w:number,h:number,c:number)=>g.fillStyle(c).fillRect(x+a,y+b,w,h);
    box(-13,7,29,4,0x44673c);
    for(const i of [-12,-6,1,7]){
      box(i,-1,7,9,0x304b34);box(i+1,-3,5,7,0x527e36);box(i+1,-3,3,2,0x9dbc47);
    }
    const dy=1-lift-bounce;
    if(stage&&lift){
      for(let k=0;k<4;k++)box(5+k*2,dy+5-k,4,5,k%2?0x959690:0x343337);
      box(-5,dy+2,11,9,0x444344);box(-4,dy+2,9,7,0x8f9490);
    }
    for(const a of [-7,3]){
      box(a,dy-8,4,5,0x282732);box(a+1,dy-7,2,3,0xc39d89);
    }
    box(-7,dy-5,14,8,0x292831);box(-5,dy-6,10,2,0x9c9b94);
    box(-6,dy-4,12,7,0xe2d7bc);
    for(const a of [-6,1]){
      box(a,dy-3,5,4,0x262430);
      if(reduced||this.now%3600>125)box(a+2,dy-2,1,2,0xffffff);
    }
    box(-1,dy+1,2,2,0x181820);
    box(-10,4,19,5,0x557b37);box(-8,3,4,2,0xa4c653);box(4,4,4,2,0xb6c54a);
    this.leaf.setVisible(stage===2||stage===3).setPosition(x+(stage===2?6:0),y+dy-(stage===2?0:9));
    if(stage===1||stage===3){
      box(11,-15,2,5,0xfff2a3);box(11,-9,2,2,0xfff2a3);
    }
    if(stage===4&&elapsed<850){
      const d=reduced?0:Math.floor(elapsed/90);
      for(let i=0;i<3;i++)box(14+d+i*2,-3-d-i*3,4-i,4-i,0xd5df80);
    }
  }
}
