import Phaser from 'phaser';
import { BUILDINGS, type BuildingId } from '../core/catalog';
import { City, TILE_SIZE, type Point, type PlacementResult } from '../core/city';
import { SoundEffects } from './sfx';
export type Tool={kind:'card';cardId:number}|{kind:'road'}|{kind:'demolish'}|null;
interface Bridge {city:City; audio:SoundEffects; getTool:()=>Tool; onChange:()=>void; message:(text:string)=>void; afterPlacement:(tool:Tool)=>void;}
const GRID=16*TILE_SIZE, OFFSET=64;
export class CityScene extends Phaser.Scene {
  private terrain!:Phaser.GameObjects.Graphics;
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
  preload():void {for(const id of Object.keys(BUILDINGS))this.load.image(id,import.meta.env.BASE_URL+'assets/sprites/'+id+'.png');}
  create():void {
    this.cameras.main.setBackgroundColor('#c4d4ac');
    this.cameras.main.centerOn(OFFSET+GRID/2,OFFSET+GRID/2);
    this.terrain=this.add.graphics().setDepth(0);
    this.roads=this.add.graphics().setDepth(1);
    this.overlay=this.add.graphics().setDepth(1000);
    this.preview=this.add.image(0,0,'cottage').setOrigin(.5,1).setDepth(1001).setAlpha(.65).setVisible(false);
    this.drawTerrain();this.redraw();
    this.input.mouse?.disableContextMenu();
    this.cursors=this.input.keyboard!.createCursorKeys();
    this.wasd=this.input.keyboard!.addKeys('W,A,S,D') as Record<string,Phaser.Input.Keyboard.Key>;
    this.input.on('pointerdown',(pointer:Phaser.Input.Pointer)=>{
      if(pointer.rightButtonDown()||pointer.middleButtonDown()){
        this.dragging=true;this.lastPointer={x:pointer.x,y:pointer.y};return;
      }
      if(pointer.leftButtonDown()){this.lastRoad='';this.tryAction(this.tile(pointer));}
    });
    this.input.on('pointermove',(pointer:Phaser.Input.Pointer)=>{
      if(this.dragging){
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
    return {x:Math.floor((world.x-OFFSET)/TILE_SIZE),y:Math.floor((world.y-OFFSET)/TILE_SIZE)};
  }
  private pixel(p:Point){return {x:OFFSET+p.x*TILE_SIZE,y:OFFSET+p.y*TILE_SIZE};}
  private drawTerrain(){
    this.terrain.clear();
    this.terrain.fillStyle(0x75916a,.45).fillRect(OFFSET-4,OFFSET-4,GRID+8,GRID+8);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const p=this.pixel({x,y}), shade=[0xacc496,0xb3c99e,0xa9c091,0xb0c69a][(x*7+y*13)%4]!;
      this.terrain.fillStyle(shade).fillRect(p.x,p.y,32,32);
      this.terrain.lineStyle(1,0x78936a,.35).strokeRect(p.x+.5,p.y+.5,31,31);
      if((x*19+y*11)%7===0){this.terrain.fillStyle(0x91ac7c,.65).fillRect(p.x+5,p.y+7,2,2).fillRect(p.x+8,p.y+5,1,2);}
    }
    this.terrain.lineStyle(2,0x6e8962,.8).strokeRect(OFFSET,OFFSET,GRID,GRID);
  }
  redraw():void{
    if(!this.roads)return;
    this.roads.clear();
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const p={x,y};if(this.bridge.city.get(p)?.kind!=='road')continue;
      const pos=this.pixel(p),mask=this.bridge.city.roadMask(p);
      this.roads.fillStyle(0x888e7d).fillRect(pos.x+2,pos.y+2,28,28);
      this.roads.fillStyle(0x4c5554).fillRect(pos.x+4,pos.y+4,24,24);
      const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
      // Extend the paved center towards each neighboring road.
      for(let i=0;i<4;i++)if(mask&(1<<i)){
        const [dx,dy]=dirs[i]!;
        this.roads.fillStyle(0x888e7d).fillRect(pos.x+2+Math.min(dx!*4,0),pos.y+2+Math.min(dy!*4,0),28+Math.abs(dx!*4),28+Math.abs(dy!*4));
        this.roads.fillStyle(0x4c5554).fillRect(pos.x+4+Math.min(dx!*4,0),pos.y+4+Math.min(dy!*4,0),24+Math.abs(dx!*4),24+Math.abs(dy!*4));
      }
      this.roads.fillStyle(0xe4d8aa);
      if((mask&5)===5&&!(mask&10)){this.roads.fillRect(pos.x+15,pos.y+5,2,7).fillRect(pos.x+15,pos.y+20,2,7);}
      if((mask&10)===10&&!(mask&5)){this.roads.fillRect(pos.x+5,pos.y+15,7,2).fillRect(pos.x+20,pos.y+15,7,2);}
    }
    this.buildings.forEach(s=>s.destroy());this.buildings=[];
    for(const p of this.bridge.city.buildings()){
      const pos=this.pixel(p.origin);
      const s=this.add.image(pos.x+16,pos.y+32,p.building).setOrigin(.5,1).setDepth(10+p.origin.y*16+p.origin.x*.01);
      this.buildings.push(s);
    }
    this.refreshPreview();
  }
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
      const pos=this.pixel(p);this.preview.setTexture(building).setPosition(pos.x+16,pos.y+32).setTint(validation.ok?0xffffff:0xf0a2a0).setVisible(true);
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
      const pos=this.pixel(p),image=this.buildings.find(s=>s.x===pos.x+16&&s.y===pos.y+32);
      if(image){
        image.setY(image.y-10).setScale(1,.94);
        this.tweens.add({targets:image,y:pos.y+32,scaleX:1,scaleY:1,duration:175,ease:'Back.Out'});
      }
      for(let i=0;i<7;i++){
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
  zoom(delta:number):void {const cam=this.cameras.main;cam.setZoom(Phaser.Math.Clamp(cam.zoom+delta,.65,2.25));}
  resetCamera():void {const cam=this.cameras.main;cam.setZoom(1).centerOn(OFFSET+GRID/2,OFFSET+GRID/2);}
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
    if(!this.cursors||!this.wasd)return;const cam=this.cameras.main,speed=.27*delta/cam.zoom;
    if(this.cursors.left.isDown||this.wasd['A']!.isDown)cam.scrollX-=speed;
    if(this.cursors.right.isDown||this.wasd['D']!.isDown)cam.scrollX+=speed;
    if(this.cursors.up.isDown||this.wasd['W']!.isDown)cam.scrollY-=speed;
    if(this.cursors.down.isDown||this.wasd['S']!.isDown)cam.scrollY+=speed;
  }
}
