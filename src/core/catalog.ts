export type BuildingId = 'cottage' | 'market' | 'workshop' | 'power' | 'water' | 'park';
export type Category = 'Residential' | 'Commercial' | 'Industrial' | 'Utilities' | 'Recreation';
export interface BuildingDefinition {
  id: BuildingId; name: string; category: Category; summary: string;
  width: number; height: number; color: string; sprite: string;
}
export const BUILDINGS: Record<BuildingId, BuildingDefinition> = {
  cottage: { id:'cottage', name:'Cottage', category:'Residential', summary:'Homes for future residents', width:1, height:1, color:'#d9ac82', sprite:'cottage' },
  market: { id:'market', name:'Corner Market', category:'Commercial', summary:'Everyday neighborhood shopping', width:1, height:1, color:'#92b7ba', sprite:'market' },
  workshop: { id:'workshop', name:'Workshop', category:'Industrial', summary:'Local employment and production', width:1, height:1, color:'#b9a18d', sprite:'workshop' },
  power: { id:'power', name:'Power Station', category:'Utilities', summary:'Future electricity supply', width:1, height:1, color:'#dec381', sprite:'power' },
  water: { id:'water', name:'Water Tower', category:'Utilities', summary:'Future freshwater supply', width:1, height:1, color:'#92b5d3', sprite:'water' },
  park: { id:'park', name:'Public Park', category:'Recreation', summary:'A little breathing room', width:1, height:1, color:'#91ba80', sprite:'park' }
};
export const STARTING_HAND: BuildingId[] = ['cottage','cottage','market','workshop','power','water','park'];
export const SYNERGIES: { a:BuildingId; b:BuildingId; label:string }[] = [
  {a:'cottage',b:'market',label:'Walkable shopping'},
  {a:'cottage',b:'park',label:'Neighborhood green space'},
  {a:'workshop',b:'market',label:'Local supply relationship'}
];
