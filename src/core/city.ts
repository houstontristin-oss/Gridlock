import { BUILDINGS, STARTING_HAND, SYNERGIES, type BuildingId } from './catalog';

export const GRID_SIZE = 16;
export const TILE_SIZE = 32;
export type Phase = 'building' | 'simulation' | 'evaluation';
export type Point = { x:number; y:number };
export type Card = { id:number; building:BuildingId };
export type Cell = {kind:'road'} | {kind:'building'; building:BuildingId; origin:Point} | null;
export type Piece = {building:BuildingId; origin:Point};
export type Evaluation = { buildings:number; roads:number; connected:number; disconnected:number; synergies:number; placedThisTurn:number };
type PlanningSnapshot = { cells:Cell[]; hand:Card[]; roadTiles:number; placements:number };
export type PlacementResult = {ok:true} | {ok:false; reason:string};

export class City {
  readonly size=GRID_SIZE;
  cells:Cell[] = Array.from({length:GRID_SIZE*GRID_SIZE},()=>null);
  phase:Phase='building';
  turn=1;
  hand:Card[]=[];
  roadTiles=24;
  lastEvaluation:Evaluation|null=null;
  placements=0;
  private history:PlanningSnapshot[]=[];
  private serial=0;
  private randomState:number;
  constructor(seed=2027) {
    this.randomState=seed>>>0;
    this.hand=STARTING_HAND.map(b=>this.card(b));
  }
  private card(building:BuildingId):Card {return {id:++this.serial,building};}
  private rand():number {
    this.randomState=(Math.imul(this.randomState,1664525)+1013904223)>>>0;
    return this.randomState/4294967296;
  }
  inBounds(p:Point):boolean {
    return Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<this.size&&p.y<this.size;
  }
  get(p:Point):Cell {return this.inBounds(p)?this.cells[p.y*this.size+p.x]??null:null;}
  neighbors(p:Point):Point[] {
    return [{x:p.x+1,y:p.y},{x:p.x-1,y:p.y},{x:p.x,y:p.y+1},{x:p.x,y:p.y-1}].filter(q=>this.inBounds(q));
  }
  footprint(building:BuildingId,p:Point):Point[] {
    const b=BUILDINGS[building];
    return Array.from({length:b.width*b.height},(_,i)=>({x:p.x+i%b.width,y:p.y+Math.floor(i/b.width)}));
  }
  private remember():void {
    this.history.push({cells:structuredClone(this.cells),hand:structuredClone(this.hand),roadTiles:this.roadTiles,placements:this.placements});
  }
  private write(p:Point,cell:Cell):void {this.cells[p.y*this.size+p.x]=cell;}
  canPlaceBuilding(cardId:number,p:Point):PlacementResult {
    if(this.phase!=='building')return {ok:false,reason:'Build during the building phase.'};
    const card=this.hand.find(c=>c.id===cardId);
    if(!card)return {ok:false,reason:'That card is no longer in your hand.'};
    for(const tile of this.footprint(card.building,p)) {
      if(!this.inBounds(tile))return {ok:false,reason:'Outside the city grid.'};
      if(this.get(tile))return {ok:false,reason:'This tile is occupied.'};
    }
    return {ok:true};
  }
  placeBuilding(cardId:number,p:Point):PlacementResult {
    const validation=this.canPlaceBuilding(cardId,p);
    if(!validation.ok)return validation;
    const card=this.hand.find(c=>c.id===cardId)!;
    this.remember();
    for(const tile of this.footprint(card.building,p))this.write(tile,{kind:'building',building:card.building,origin:{...p}});
    this.hand=this.hand.filter(c=>c.id!==cardId);
    this.placements++;
    return {ok:true};
  }
  canPlaceRoad(p:Point):PlacementResult {
    if(this.phase!=='building')return {ok:false,reason:'Build during the building phase.'};
    if(!this.inBounds(p))return {ok:false,reason:'Outside the city grid.'};
    if(this.get(p))return {ok:false,reason:'This tile is occupied.'};
    if(this.roadTiles<=0)return {ok:false,reason:'No road tiles remaining.'};
    return {ok:true};
  }
  placeRoad(p:Point):PlacementResult {
    const validation=this.canPlaceRoad(p);
    if(!validation.ok)return validation;
    this.remember();this.write(p,{kind:'road'});this.roadTiles--;this.placements++;return {ok:true};
  }
  demolish(p:Point):PlacementResult {
    if(this.phase!=='building')return {ok:false,reason:'Demolish during the building phase.'};
    const cell=this.get(p);
    if(!cell)return {ok:false,reason:'There is nothing here to remove.'};
    this.remember();
    if(cell.kind==='road'){this.write(p,null);this.roadTiles++;}
    else{
      for(const tile of this.footprint(cell.building,cell.origin))this.write(tile,null);
      this.hand.push(this.card(cell.building));
    }
    return {ok:true};
  }
  get canUndo():boolean{return this.phase==='building'&&this.history.length>0;}
  undo():boolean {
    if(!this.canUndo)return false;
    const old=this.history.pop()!;
    this.cells=old.cells;this.hand=old.hand;this.roadTiles=old.roadTiles;this.placements=old.placements;return true;
  }
  buildings():Piece[] {
    const pieces:Piece[]=[];
    this.cells.forEach((c,i)=>{if(c?.kind==='building'&&c.origin.x===i%this.size&&c.origin.y===Math.floor(i/this.size))pieces.push({building:c.building,origin:c.origin});});
    return pieces;
  }
  roadMask(p:Point):number {
    // N E S W bits; each connection is reciprocal by construction.
    return [{x:p.x,y:p.y-1},{x:p.x+1,y:p.y},{x:p.x,y:p.y+1},{x:p.x-1,y:p.y}]
      .reduce((mask,q,i)=>this.get(q)?.kind==='road'?mask|(1<<i):mask,0);
  }
  hasRoadAccess(piece:Piece):boolean {
    return this.footprint(piece.building,piece.origin).some(p=>this.neighbors(p).some(q=>this.get(q)?.kind==='road'));
  }
  potentialSynergies(building:BuildingId,p:Point):{piece:Piece;label:string}[] {
    const output:{piece:Piece;label:string}[]=[];
    for(const piece of this.buildings()){
      const distance=Math.abs(p.x-piece.origin.x)+Math.abs(p.y-piece.origin.y);
      if(distance<1||distance>2)continue;
      const synergy=SYNERGIES.find(s=>(s.a===building&&s.b===piece.building)||(s.b===building&&s.a===piece.building));
      if(synergy)output.push({piece,label:synergy.label});
    }
    return output;
  }
  evaluate():Evaluation {
    const pieces=this.buildings();
    const connected=pieces.filter(p=>this.hasRoadAccess(p)).length;
    return {buildings:pieces.length,roads:this.cells.filter(c=>c?.kind==='road').length,connected,disconnected:pieces.length-connected,
      synergies:pieces.reduce((sum,p)=>sum+this.potentialSynergies(p.building,p.origin).length,0)/2,placedThisTurn:this.placements};
  }
  beginSimulation():boolean {
    if(this.phase!=='building')return false;
    this.phase='simulation';this.history=[];return true;
  }
  finishSimulation():boolean {
    if(this.phase!=='simulation')return false;
    this.lastEvaluation=this.evaluate();this.phase='evaluation';return true;
  }
  nextTurn():boolean {
    if(this.phase!=='evaluation')return false;
    this.turn++;this.phase='building';this.lastEvaluation=null;this.placements=0;this.history=[];
    const options=Object.keys(BUILDINGS) as BuildingId[];
    for(let i=0;i<3;i++)this.hand.push(this.card(options[Math.floor(this.rand()*options.length)]!));
    this.roadTiles+=8;return true;
  }
}
