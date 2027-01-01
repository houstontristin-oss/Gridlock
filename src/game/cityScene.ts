import {crossing,nearDen,Raccoon} from './woodland';
import {drawLot,edges,sizes,parkSprite} from './lots';
import {rotate,orientMask} from './view';
import {landscape,river} from './valley';
import Phaser from 'phaser';
import { BUILDINGS, type BuildingId } from '../core/catalog';
import { City, TILE_SIZE, type Point, type PlacementResult } from '../core/city';
import { SoundEffects } from './sfx';
export type Tool={kind:'card';cardId:number}|{kind:'road'}|{kind:'demolish'}|null;
interface Bridge {city:City; audio:SoundEffects; getTool:()=>Tool; onChange:()=>void; message:(text:string)=>void; afterPlacement:(tool:Tool)=>void;}
const GRID=16*TILE_SIZE, OFFSET=64;
export class CityScene extends Phaser.Scene {
  private orientation=0;
  private raccoon!:Raccoon;
  private turning=false;
  private wind!:Phaser.GameObjects.Graphics;
  private trees:ReturnType<typeof landscape>=[];
  private lastFrame=0;
  private world!:Phaser.Textures.CanvasTexture;
  private baseZoom=1;
  private viewportSize="";
  private reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  private fit(){
    const camera=this.cameras.main;
    const size=camera.width+"x"+camera.height;
    if(this.viewportSize===size)return;
    this.viewportSize=size;
    this.baseZoom=Math.min(camera.width,camera.height)/620;
    camera.setBounds(-704,-704,2048,2048);
    this.resetCamera();
  }
  turn(direction:number){
    if(!this.world||this.bridge.city.phase==='simulation')return;
    const cam=this.cameras.main;
    const next=rotate(cam.getWorldPoint(cam.width/2,cam.height/2),direction,640);
    this.orientation=(this.orientation+direction+4)%4;
    cam.centerOn(next.x,next.y);
    document.getElementById('bearing')!.textContent=['N','W','S','E'][this.orientation]!;
    this.drawTerrain();this.redraw();
    this.wind.clear();this.overlay.clear();this.preview.setVisible(false);
  }
  private roads!:Phaser.GameObjects.Graphics;
  private overlay!:Phaser.GameObjects.Graphics;
  private buildings:Phaser.GameObjects.Image[]=[];
  private preview!:Phaser.GameObjects.Image;
  private cursors!:Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!:Record<string,Phaser.Input.Keyboard.Key>;
  private dragging=false;
  private lastPointer={x:0,y:0};
  private lastRoad='';
  private inspectTween?:Phaser.Tweens.Tween;
  constructor(private bridge:Bridge){super('City');}
  preload():void {for(const id of [...Object.keys(BUILDINGS),"fir","maple","bridge","leaf"])this.load.image(id,id==='park'?parkSprite():import.meta.env.BASE_URL+'assets/sprites/'+id+'.png');}
  create():void {
    this.cameras.main.setBackgroundColor('#446a44');
    this.cameras.main.centerOn(OFFSET+GRID/2,OFFSET+GRID/2);
    this.world=this.textures.createCanvas('valley',2048,2048)!;
    this.add.image(320,320,'valley').setDepth(0);
    this.raccoon=new Raccoon(this.add.graphics().setDepth(902),this.add.image(0,0,'leaf').setDisplaySize(10,12).setDepth(903).setVisible(false));
    this.wind=this.add.graphics().setDepth(900);
    this.fit();this.scale.on('resize',()=>this.fit());
    this.roads=this.add.graphics().setDepth(1);
    this.overlay=this.add.graphics().setDepth(1000);
    this.preview=this.add.image(0,0,'cottage').setOrigin(.5,1).setDepth(1001).setAlpha(.65).setVisible(false);
    this.drawTerrain();this.redraw();
    this.input.mouse?.disableContextMenu();
    this.cursors=this.input.keyboard!.createCursorKeys();
    this.wasd=this.input.keyboard!.addKeys('W,A,S,D') as Record<string,Phaser.Input.Keyboard.Key>;
    this.input.on('pointerdown',(pointer:Phaser.Input.Pointer)=>{
      if(pointer.rightButtonDown()||pointer.middleButtonDown()){
        this.turning=pointer.middleButtonDown();this.dragging=true;this.lastPointer={x:pointer.x,y:pointer.y};return;
      }
      if(pointer.leftButtonDown()){
        const point=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
        if(nearDen(point.x,point.y,this.orientation)){
          const reaction=this.raccoon.tap();
          if(reaction)void this.bridge.audio.unlock().then(()=>this.bridge.audio.critter(reaction));
          return;
        }
        this.lastRoad='';this.tryAction(this.tile(pointer));}
    });
    this.input.on('pointermove',(pointer:Phaser.Input.Pointer)=>{
      if(this.dragging){
        if(this.turning){
          const dx=pointer.x-this.lastPointer.x;
          if(Math.abs(dx)>58){this.turn(Math.sign(dx));this.lastPointer.x=pointer.x;}
          return;
        }
        const cam=this.cameras.main;cam.scrollX-=(pointer.x-this.lastPointer.x)/cam.zoom;cam.scrollY-=(pointer.y-this.lastPointer.y)/cam.zoom;
        this.lastPointer={x:pointer.x,y:pointer.y};return;
      }
      if(pointer.isDown&&pointer.leftButtonDown()&&this.bridge.getTool()?.kind==='road'){
        const p=this.tile(pointer);const key=p.x+','+p.y;if(key!==this.lastRoad)this.tryAction(p,true);
      }
      this.refreshPreview(pointer);
    });
    this.input.on('pointerup',()=>{this.dragging=false;this.lastRoad='';});
    this.input.on('pointerupoutside',()=>{this.dragging=false;});
    this.input.on('gameout',()=>{this.overlay.clear();this.preview.setVisible(false);this.dragging=false;});
    this.input.on('wheel',(_p:Phaser.Input.Pointer,_objects:unknown, _dx:number,dy:number)=>this.zoom(dy>0?-.12:.12));
  }
  private tile(pointer:Phaser.Input.Pointer):Point{
    const world=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
    return rotate({x:Math.floor((world.x-OFFSET)/TILE_SIZE),y:Math.floor((world.y-OFFSET)/TILE_SIZE)},-this.orientation);
  }
  private pixel(p:Point){p=rotate(p,this.orientation);return {x:OFFSET+p.x*TILE_SIZE,y:OFFSET+p.y*TILE_SIZE};}
  private drawTerrain(){
    const art=Object.fromEntries(['maple','fir','bridge'].map(key=>[key,this.textures.get(key).getSourceImage() as HTMLImageElement]));
    this.trees=landscape(this.world.context,this.orientation,art);
    this.world.refresh();
  }
  private animateValley(t:number){
    const g=this.wind.clear(),cam=this.cameras.main;
    for(let i=0;i<130;i++){
      const y=(i*37+t*6)%1024-200;
      if(Math.abs(y-crossing.y)<59)continue;
      const p=rotate({x:river(y)+10+i*7%33,y},this.orientation,640);
      if(cam.worldView.contains(p.x,p.y))
        g.fillStyle(0xceffeb,.33+.24*Math.sin(t*2+i)).fillRect(Math.round(p.x),Math.round(p.y),this.orientation%2?1:5,this.orientation%2?5:1);
    }
    for(let i=0;i<this.trees.length;i+=5){
      const tree=this.trees[i]!;
      if(!cam.worldView.contains(tree.x,tree.y))continue;
      const phase=(t*.18+i*.413)%1;
      const x=tree.x+Math.round(4*Math.sin(phase*7+i)+phase*12);
      const y=tree.y-tree.size*2+Math.floor(phase*tree.size*2.4);
      g.fillStyle(tree.type===2||tree.type===3?0xffb448:0xdbe77c,.7*Math.sin(phase*3.14)).fillRect(x,y,2,2);
    }
    for(const piece of this.bridge.city.buildings()){
      const {x,y}=this.pixel(piece.origin);
      if(piece.building==='power'||piece.building==='workshop'){
        const power=piece.building==='power';
        for(let i=0;i<5;i++){
          const f=(t*.43+i*.2+x*.011)%1;
          const size=Math.floor(2+f*5);
          g.fillStyle(0xf4f1d5,.55*(1-f)).fillRect(Math.round(x+(power?13:20)+f*11+Math.sin(t+i)),Math.round(y-(power?3:0)-f*20),size,size);
        }
      }
      if(piece.building==='park'){
        const a=t*1.7+x;
        g.fillStyle(0xfff29a,.9).fillRect(x+15+Math.round(9*Math.sin(a)),y+Math.round(5*Math.cos(a*2)),3,2);
      }
    }
  }
  redraw():void{
    if(!this.roads)return;
    this.roads.clear();
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const p={x,y};if(this.bridge.city.get(p)?.kind!=='road')continue;
      const pos=this.pixel(p),mask=orientMask(this.bridge.city.roadMask(p),this.orientation);
      const {x:left,y:top}=pos;
      for(const [inset,color] of [[1,0x7e816c],[2,0xc0b79a],[5,0x40494e],[6,0x515962]] as const){
        const w=32-2*inset;
        this.roads.fillStyle(color).fillRect(left+inset,top+inset,w,w);
        if(mask&1)this.roads.fillRect(left+inset,top,w,inset);
        if(mask&2)this.roads.fillRect(left+32-inset,top+inset,inset,w);
        if(mask&4)this.roads.fillRect(left+inset,top+32-inset,w,inset);
        if(mask&8)this.roads.fillRect(left,top+inset,inset,w);
      }
      const junction=[7,11,13,14,15].includes(mask);
      const stripes=junction?edges(this.bridge.city,p,this.orientation).crossings:0;
      this.roads.fillStyle(0xffdb83);
      if(!junction){
      if(mask&1)this.roads.fillRect(left+15,top+2,2,7);
      if(mask&2)this.roads.fillRect(left+23,top+15,7,2);
      if(mask&4)this.roads.fillRect(left+15,top+23,2,7);
      if(mask&8)this.roads.fillRect(left+2,top+15,7,2);
      }else{
        for(let k=8;k<=23;k+=4){
          this.roads.fillStyle(0xe9e6cd);
          if(stripes&1)this.roads.fillRect(left+k,top+2,2,4);
          if(stripes&4)this.roads.fillRect(left+k,top+26,2,4);
          if(stripes&2)this.roads.fillRect(left+26,top+k,4,2);
          if(stripes&8)this.roads.fillRect(left+2,top+k,4,2);
        }
      }
    }
    this.wind.clear();
    this.buildings.forEach(s=>s.destroy());this.buildings=[];
    for(const p of this.bridge.city.buildings()){
      const pos=this.pixel(p.origin);
      drawLot(this.roads,pos.x,pos.y,p.building,edges(this.bridge.city,p.origin,this.orientation));
      const s=this.add.image(pos.x+16,pos.y+23,p.building).setOrigin(.5,this.anchor(p.building)).setScale(sizes[p.building]).setDepth(10+pos.y+pos.x*.001);
      this.buildings.push(s);
    }
    this.refreshPreview();
  }
  private anchor(id:BuildingId){return ({market:41,park:41,workshop:43,cottage:48,power:47,water:48})[id]/48;}
  private refreshPreview(pointer=this.input.activePointer):void{
    if(!this.overlay)return;
    this.overlay.clear();this.preview.setVisible(false);
    if(!pointer||this.dragging||this.bridge.city.phase!=='building')return;
    // ActivePointer may initially be off the canvas.
    if(pointer.x<0||pointer.y<0||pointer.x>this.scale.width||pointer.y>this.scale.height)return;
    const p=this.tile(pointer);if(!this.bridge.city.inBounds(p))return;
    const tool=this.bridge.getTool();if(!tool)return;
    let validation:PlacementResult;
    let building:BuildingId|undefined;
    if(tool.kind==='card'){
      const card=this.bridge.city.hand.find(c=>c.id===tool.cardId);if(!card)return;
      validation=this.bridge.city.canPlaceBuilding(card.id,p);building=card.building;
    }else if(tool.kind==='road')validation=this.bridge.city.canPlaceRoad(p);
    else validation=this.bridge.city.get(p)?{ok:true}:{ok:false,reason:'Empty tile'};
    const color=validation.ok?(tool.kind==='demolish'?0xf3ae6e:0xeff9cf):0xe46660;
    const tiles=building?this.bridge.city.footprint(building,p):[p];
    for(const t of tiles){const pos=this.pixel(t);this.overlay.fillStyle(color,.28).fillRect(pos.x,pos.y,32,32).lineStyle(2,color,.95).strokeRect(pos.x+1,pos.y+1,30,30);}
    if(building){
      const pos=this.pixel(p);this.preview.setTexture(building).setOrigin(.5,this.anchor(building)).setScale(sizes[building]).setPosition(pos.x+16,pos.y+23).setTint(validation.ok?0xffffff:0xf0a2a0).setVisible(true);
      if(validation.ok)for(const {piece} of this.bridge.city.potentialSynergies(building,p)){
        const target=this.pixel(piece.origin);this.overlay.lineStyle(2,0xf5ed9b).strokeRect(target.x+2,target.y+2,28,28);
      }
    }
  }
  suspendInteraction():void{
    this.dragging=false;
    this.lastRoad='';
    this.input.enabled=false;
    this.input.keyboard?.resetKeys();
    if(this.input.keyboard)this.input.keyboard.enabled=false;
  }
  resumeInteraction():void{
    this.input.enabled=true;
    if(this.input.keyboard)this.input.keyboard.enabled=true;
    this.input.keyboard?.resetKeys();
  }
  refresh():void{this.redraw();}
  private tryAction(p:Point,silent=false):void{
    const tool=this.bridge.getTool();if(!tool)return;
    if(tool.kind==='road')this.lastRoad=p.x+','+p.y;
    let result:PlacementResult;
    let building:BuildingId|undefined;
    if(tool.kind==='card'){
      building=this.bridge.city.hand.find(c=>c.id===tool.cardId)?.building;
      result=this.bridge.city.placeBuilding(tool.cardId,p);
    }else if(tool.kind==='road')result=this.bridge.city.placeRoad(p);
    else result=this.bridge.city.demolish(p);
    if(!result.ok){if(!silent){this.bridge.audio.play('invalid');this.bridge.message(result.reason);}return;}
    this.bridge.audio.play(tool.kind==='card'?'place':tool.kind==='road'?'road':'undo');
    this.redraw();
    if(building){
      const pos=this.pixel(p),image=this.buildings.find(s=>s.x===pos.x+16&&s.y===pos.y+23);
      if(image&&!this.reduced){
        image.setY(image.y-10).setScale(sizes[building],sizes[building]*.94);
        this.tweens.add({targets:image,y:pos.y+23,scaleX:sizes[building],scaleY:sizes[building],duration:175,ease:'Back.Out'});
      }
      for(let i=0;!this.reduced&&i<7;i++){
        const dust=this.add.rectangle(pos.x+16,pos.y+28,2,2,0xeee2ba,.9).setDepth(950);
        const angle=i/7*Math.PI*2;
        this.tweens.add({targets:dust,x:dust.x+Math.cos(angle)*15,y:dust.y+Math.sin(angle)*8,alpha:0,duration:300,ease:'Quad.Out',onComplete:()=>dust.destroy()});
      }
      const synergies=this.bridge.city.potentialSynergies(building,p);
      if(synergies.length){
        this.bridge.audio.play('synergy');
        for(const {piece} of synergies){
          const t=this.pixel(piece.origin),ring=this.add.rectangle(t.x+16,t.y+16,29,29,0xeef0a4,.25).setStrokeStyle(2,0xfff1a1).setDepth(940);
          this.tweens.add({targets:ring,alpha:0,duration:850,onComplete:()=>ring.destroy()});
        }
        this.bridge.message(synergies.map(s=>s.label).join(' · '));
      }else this.bridge.message(BUILDINGS[building].name+' placed.');
    }else this.bridge.message(tool.kind==='road'?'Road placed.':'Tile cleared; piece refunded.');
    this.bridge.afterPlacement(tool);
    this.bridge.onChange();
  }
  zoom(delta:number):void {const cam=this.cameras.main;cam.setZoom(Phaser.Math.Clamp(cam.zoom+delta,Math.max(cam.width/2048,cam.height/2048,this.baseZoom*.72),this.baseZoom*3));}
  resetCamera():void {const cam=this.cameras.main;cam.setZoom(Math.max(this.baseZoom,cam.width/2048,cam.height/2048)).centerOn(OFFSET+GRID/2,OFFSET+GRID/2);}
  startInspection(onComplete:()=>void):void{
    // Explicit structural review, not a traffic simulation.
    const city=this.bridge.city, pieces=city.buildings();
    const marker=this.add.graphics().setDepth(1000);
    const counter={pct:0};
    this.inspectTween=this.tweens.add({targets:counter,pct:1,duration:1600,ease:'Linear',
      onUpdate:()=>{
        marker.clear();
        for(const piece of pieces){
          const pos=this.pixel(piece.origin),color=city.hasRoadAccess(piece)?0x8fe2a0:0xffb16d;
          marker.lineStyle(2,color,.9).strokeRect(pos.x+2,pos.y+2,28,28);
        }
        const y=OFFSET+GRID*counter.pct;
        marker.lineStyle(2,0xf4facf,.9).lineBetween(OFFSET,y,OFFSET+GRID,y);
      },
      onComplete:()=>{marker.destroy();this.inspectTween=undefined;onComplete();}
    });
  }
  skipInspection():void{this.inspectTween?.complete();}
  update(_time:number,delta:number):void{
    if(!this.cursors||!this.wasd)return;
    this.raccoon.draw(delta,this.orientation,this.reduced);
    if(!this.reduced&&_time-this.lastFrame>75){this.lastFrame=_time;this.animateValley(_time/1000);}
    const cam=this.cameras.main,speed=.27*delta/cam.zoom;
    if(this.cursors.left.isDown||this.wasd['A']!.isDown)cam.scrollX-=speed;
    if(this.cursors.right.isDown||this.wasd['D']!.isDown)cam.scrollX+=speed;
    if(this.cursors.up.isDown||this.wasd['W']!.isDown)cam.scrollY-=speed;
    if(this.cursors.down.isDown||this.wasd['S']!.isDown)cam.scrollY+=speed;
  }
}
