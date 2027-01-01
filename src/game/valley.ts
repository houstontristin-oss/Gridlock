import {crossing,den,drawBridge} from './woodland';
import {rotate} from './view';
type Tree={x:number;y:number;type:number;size:number};
const palettes=[
 ['#183f38','#245a45','#387653','#609856','#92bb63'],
 ['#364a32','#6c8038','#93a33b','#b5c64d','#d5dc74'],
 ['#643d2d','#a54b2a','#d97127','#f39e32','#ffca57'],
 ['#512e2c','#933735','#c54a31','#e86b39','#ffa64c'],
 ['#193e38','#215747','#33745a','#509461','#7db25f']
];
export function river(y:number){return -65+Math.round(27*Math.sin(y/85)+15*Math.sin(y/39)+5*Math.cos(y/12));}
export function landscape(ctx:CanvasRenderingContext2D,orientation:number,art:Record<string,HTMLImageElement>){
 let seed=971;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const int=(n:number)=>Math.floor(random()*n);
 const rect=(x:number,y:number,w:number,h:number,c:string)=>{
   ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h);
 };
 const trees:Tree[]=[];
 const pt=(x:number,y:number)=>rotate({x,y},orientation,640);
 const span=2048;
 ctx.save();ctx.translate(704,704);ctx.imageSmoothingEnabled=false;
 ctx.save();ctx.translate(320,320);ctx.rotate(orientation*Math.PI/2);ctx.translate(-320,-320);
 rect(-704,-704,span,span,'#719b53');
 for(let y=-704;y<1344;y+=4){
  for(let x=-704;x<1344;x+=4){
   const meadow=x>=64&&x<576&&y>=64&&y<576;
   const n=Math.sin(x/47+y/62)+Math.cos(y/27-x/75)+Math.sin(x/19+y/45)*.45+random()*.55;
   const band=n<-.8?0:n<0?1:n<.9?2:3;
   rect(x,y,4,4,(meadow?['#88b961','#8abc63','#8ec066','#91c368']:['#537f45','#628e49','#71a14e','#82ac53'])[band]!);
   if(random()<.047)rect(x,y,2,1,random()<.6?'#c5d87380':'#42784255');
  }
  const rx=river(y),w=56+Math.round(10*Math.sin(y/62));
  for(const [d,color] of [[13,'#3e714d'],[9,'#b1ae6c'],[6,'#e5c885'],[3,'#87c9b4'],[0,'#4ca9aa'],[-6,'#368ba0'],[-13,'#2b7b93']] as const)
    rect(rx-d,y,w+2*d,4,color);
  rect(rx+int(w-12)+4,y,int(8)+2,1,'#ace3c8aa');
 }
 for(let i=0;i<11500;i++){
  const x=int(span)-704,y=int(span)-704;
  if(x>53&&x<587&&y>53&&y<587)continue;
  if(x>river(y)-11&&x<river(y)+79)continue;
  const r=int(100);
  if(r<44){
   rect(x-3,y,8,3,'#466944');rect(x-2,y-2,6,4,'#818d76');rect(x-1,y-2,4,1,'#c2c09b');
  }else{
   rect(x,y,1,4,'#406c3f');rect(x-1,y-1,3,2,r<63?'#f3e6ac':r<88?'#ffd356':'#e68f63');
  }
 }
 // Raised sod border and survey stakes.
 for(const [pad,color] of [[5,'#46663d'],[3,'#bc995c'],[1,'#e4ce86']] as const){
   ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(64-pad,64-pad,512+2*pad,512+2*pad);
 }
 for(let i=0;i<=16;i++){
  const p=64+i*32;
  rect(p,64,1,512,'#365f423d');rect(64,p,512,1,'#365f423d');
  if(i%4===0)for(const edge of [60,580])for(const [x,y] of [[edge,p],[p,edge]] as const){
   rect(x-2,y-3,5,7,'#775135');rect(x-2,y-4,5,3,'#f5db97');
  }
 }
 ctx.restore();
 for(let i=0;i<6900;i++){
  const x=int(span)-704,y=int(span)-704;
  if(x>river(y)-8&&x<river(y)+75)continue;
  if(Math.abs(x-crossing.x)<69&&Math.abs(y-crossing.y)<68)continue;
  if(Math.abs(x-den.x)<26&&Math.abs(y-den.y)<30)continue;
  const a=pt(x,y);
  if(a.x>42&&a.x<598&&a.y>48&&a.y<620)continue;
  const density=Math.sin(x/51)+Math.sin(y/61)+Math.cos((x+y)/36);
  if(density<-.45&&random()<.83)continue;
  trees.push({...a,type:[0,0,4,4,1,1,2,3][int(8)]!,size:8+int(9)});
 }
 drawBridge(ctx,orientation,art.bridge!);
 trees.sort((a,b)=>a.y-b.y);
 for(const {x,y,type,size:s} of trees){
  const pal=palettes[type]!;
  rect(x-s+3,y-3,s*2,5,'#1f503b66');rect(x-2,y-s,5,s,'#513f2c');rect(x-1,y-s,2,s-1,'#966941');
  const width=Math.round(1.85*s);
  const height=Math.round(1.25*width);
  if(type===0||type===4||type===2||type===3){
    const fir=type===0||type===4;
    ctx.drawImage(fir?art.fir!:art.maple!,x-Math.floor(width/2),y-height,width,height);
  }else{
    for(const [dx,dy,r] of [[0,-1,1],[-.48,-1.45,.65],[.42,-1.41,.65],[0,-1.91,.69]] as const){
      const radius=Math.floor(s*r);
      for(let k=-radius;k<=radius;k+=2){
        const w=Math.floor(Math.sqrt(radius*radius-k*k));
        const xx=x+dx*s,yy=y+dy*s+k;
        rect(xx-w-1,yy,2*w+2,3,pal[0]!);
        rect(xx-w,yy,2*w,2,pal[k>radius*.5?1:2]!);
        if(k<radius*.4)rect(xx-w,yy,Math.floor(w*1.2),2,pal[k<-radius*.45?4:3]!);
      }
    }
  }
 }
 ctx.restore();
 return trees.filter(t=>t.x>-400&&t.x<1040&&t.y>-400&&t.y<1040);
}
