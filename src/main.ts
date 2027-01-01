import {parkSprite} from './game/lots';
import { controlsMarkup } from './controls';
import Phaser from 'phaser';
import { City } from './core/city';
import { BUILDINGS } from './core/catalog';
import { CityScene, type Tool } from './game/cityScene';
import { SoundEffects } from './game/sfx';
import './style.css';

const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML=`
  <header class="topbar">
    <div class="brand"><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><h1>GRIDLOCK<span>.</span></h1><p>Build a city. Keep it moving.</p></div></div>
    <div class="top-actions"><div class="region"><span class="region-dot"></span> Greenfield <small>· Foundation</small></div><button id="help" class="icon-button" aria-haspopup="dialog" aria-controls="controls">Controls</button><button id="mute" class="icon-button" aria-label="Mute sound" title="Mute sound">Sound on</button></div>
  </header>
  <main class="workspace">
    <section class="game-panel">
      <div class="board-head"><div><h2>Greenfield</h2><p id="board-summary">16 × 16 · Empty city</p></div><div class="camera-controls"><button id="ccw" aria-label="Turn left">↶</button><b id="bearing" title="Direction at top">N</b><button id="cw" aria-label="Turn right">↷</button><button id="zoom-out" aria-label="Zoom out">−</button><button id="center" aria-label="Reset camera">◎</button><button id="zoom-in" aria-label="Zoom in">+</button></div></div>
      <div id="board" aria-label="City building grid"></div>
      <div class="board-foot"><span><span class="key">WASD</span> or right-drag to pan · Q / E to turn</span><span id="status" role="status">Select a building card or road to start.</span></div>
      <div class="hand-heading"><div><h3>Building hand</h3><p id="hand-count">7 available</p></div><span class="hint">Select a card, then choose a tile.</span></div>
      <div id="hand" class="hand" aria-label="Building cards"></div>
    </section>
    <aside class="side-panel">
      <section class="phase-box"><div class="eyebrow">TURN <span id="turn">01</span></div><h2 id="phase-title">Building phase</h2><div class="phase-track"><span id="phase-building" class="active">Build</span><span id="phase-simulation">Simulate</span><span id="phase-evaluation">Evaluate</span></div><p id="phase-description">Arrange your city before checking its infrastructure.</p></section>
      <section class="tools-box"><h3>Infrastructure</h3><button class="tool-button" id="road"><span class="tool-icon road-icon"><i></i></span><span><strong>Road</strong><small>Connect your buildings</small></span><b id="road-count">24</b></button>
      <div class="secondary-tools"><button id="demolish">Demolish</button><button id="undo">Undo</button></div></section>
      <section class="numbers-box"><h3>City overview</h3><div class="stat-grid"><div><span>Buildings</span><strong id="buildings">0</strong></div><div><span>Road tiles</span><strong id="roads">0</strong></div><div><span>Road access</span><strong id="access">—</strong></div><div><span>Synergy pairs</span><strong id="synergies">0</strong></div></div></section>
      <section class="detail-box" id="detail"><h3>Selected piece</h3><p>Select a card to see its purpose and placement guidance.</p></section>
      <section id="evaluation" class="evaluation" hidden></section>
      <div class="turn-bottom"><button id="advance" class="primary">Run simulation <span>→</span></button><p id="advance-hint">Foundation build: checks road access and potential synergies.</p><button id="restart" class="text-button">Restart city</button></div>
    </aside>
  </main>
  <footer><span>GRIDLOCK · v0.1.3 Foundation prototype</span><span>Greenfield · structural review only</span></footer>${controlsMarkup}`;
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
let city=new City();
let tool:Tool=null;
const audio=new SoundEffects();
let scene:CityScene;
let supportRestart=false;
const bridge={
  get city(){return city;},audio,getTool:()=>tool,
  message:(message:string)=>{$('status').textContent=message;},
  afterPlacement:(placed:Tool)=>{if(placed?.kind==='card')tool=null;},
  onChange:()=>render()
};
scene=new CityScene(bridge);
const game=new Phaser.Game({
  type:Phaser.CANVAS,
  parent:'board',width:640,height:640,
  backgroundColor:'#446a44',pixelArt:true,roundPixels:true,
  scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.CENTER_BOTH},
  scene:[scene],
  input:{touch:{capture:true}},
  render:{antialias:false,pixelArt:true,roundPixels:true}
});

function setTool(next:Tool):void {
  if(city.phase!=='building')return;
  tool=next;audio.play('select');render();scene?.refresh();
  if(tool?.kind==='road')bridge.message('Click or drag across empty tiles to lay roads.');
  if(tool?.kind==='demolish')bridge.message('Click a piece to remove it and recover its card or road.');
  if(tool?.kind==='card')bridge.message('Choose an empty tile. Nearby potential synergies are highlighted.');
  if(!tool)bridge.message('Select a piece to keep building.');
}
function render(){
  const ev=city.evaluate(),buildingPhase=city.phase==='building';
  $('turn').textContent=String(city.turn).padStart(2,'0');
  ($('undo') as HTMLButtonElement).disabled=!city.canUndo;
  ($('road') as HTMLButtonElement).disabled=!buildingPhase||city.roadTiles===0;
  ($('demolish') as HTMLButtonElement).disabled=!buildingPhase;
  $('road').classList.toggle('selected',tool?.kind==='road');
  $('demolish').classList.toggle('selected',tool?.kind==='demolish');
  $('road-count').textContent=String(city.roadTiles);
  $('buildings').textContent=String(ev.buildings);
  $('roads').textContent=String(ev.roads);
  $('access').textContent=ev.buildings?String(ev.connected)+'/'+ev.buildings:'—';
  $('synergies').textContent=String(ev.synergies);
  $('board-summary').textContent='16 × 16 · '+ev.buildings+' building'+(ev.buildings===1?'':'s')+' · '+(256-ev.buildings-ev.roads)+' free tiles';
  $('hand-count').textContent=city.hand.length+' available';
  for(const phase of ['building','simulation','evaluation'])$('phase-'+phase).classList.toggle('active',city.phase===phase);
  const descriptions={building:['Building phase','Arrange your city before checking its infrastructure.'],simulation:['Simulation phase','Inspecting building access and potential synergies. Traffic and utility flow arrive in later versions.'],evaluation:['Evaluation phase','Review this turn before receiving your new cards.']};
  $('phase-title').textContent=descriptions[city.phase][0]!;
  $('phase-description').textContent=descriptions[city.phase][1]!;
  const advance=$<HTMLButtonElement>('advance');
  advance.innerHTML=city.phase==='building'?'Run simulation <span>→</span>':city.phase==='simulation'?'Skip review <span>»</span>':'Begin next turn <span>→</span>';
  $('advance-hint').textContent=city.phase==='building'?'Foundation build: checks road access and potential synergies.':city.phase==='simulation'?'Structural inspection, not vehicle simulation.':'Receive 3 new building cards and 8 road tiles.';
  const h=$('hand');const previous=new Set(Array.from(h.querySelectorAll('button'),b=>b.dataset.card));const oldScroll=h.scrollLeft;
  h.replaceChildren();
  for(const card of city.hand){
    const def=BUILDINGS[card.building],b=document.createElement('button');
    b.className='building-card'+(tool?.kind==='card'&&tool.cardId===card.id?' selected':'');
    b.style.setProperty('--card-color',def.color);b.dataset.card=String(card.id);b.disabled=!buildingPhase;
    b.setAttribute('aria-pressed',String(tool?.kind==='card'&&tool.cardId===card.id));
    b.innerHTML=`<span class="card-type">${def.category}</span><span class="sprite-field"><img src="${import.meta.env.BASE_URL}assets/sprites/${def.sprite}.png" alt=""></span><strong>${def.name}</strong><span class="card-meta">1 tile</span>`;
    if(card.building==='park')b.querySelector('img')!.src=parkSprite();
    b.addEventListener('pointerenter',()=>audio.play('hover'));b.addEventListener('click',()=>setTool(tool?.kind==='card'&&tool.cardId===card.id?null:{kind:'card',cardId:card.id}));
    if(!previous.has(String(card.id))&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      b.animate([{opacity:0,transform:'translateY(14px) rotate(4deg)'},{opacity:1,transform:'none'}],{duration:230,delay:45*(h.children.length%7),fill:'backwards'});
    h.appendChild(b);
  }
  if(!city.hand.length){const empty=document.createElement('p');empty.className='empty-hand';empty.textContent='Your hand is empty. Review your city to receive new cards.';h.appendChild(empty);}
  h.scrollLeft=oldScroll;
  const detail=$('detail');
  if(tool?.kind==='card'){
    const selectedId=tool.cardId;const card=city.hand.find(c=>c.id===selectedId);
    if(card){const def=BUILDINGS[card.building];detail.innerHTML=`<h3>${def.name}</h3><p>${def.summary}. Needs an empty tile. Potential synergies highlight within two tiles.</p><p class="detail-note">Operational effects are planned, not active in this prototype.</p>`;}
  }else if(tool?.kind==='road'){detail.innerHTML='<h3>Road</h3><p>Roads connect automatically to adjacent segments. Each placement uses one road tile. Buildings are road-accessible when directly adjacent.</p>';}
  else if(tool?.kind==='demolish'){detail.innerHTML='<h3>Demolition</h3><p>Remove a building or road to recover the piece. Undo is available during this turn.</p>';}
  else detail.innerHTML='<h3>Selected piece</h3><p>Select a card to see its purpose and placement guidance.</p>';
  const evaluation=$('evaluation');evaluation.hidden=city.phase!=='evaluation';
  if(city.phase==='evaluation'&&city.lastEvaluation){
    const e=city.lastEvaluation;
    evaluation.innerHTML=`<h3>Turn ${city.turn} review</h3><div class="review-line"><span>Road-accessible buildings</span><b>${e.connected}/${e.buildings}</b></div><div class="review-line"><span>Potential synergy pairs</span><b>${e.synergies}</b></div><p>${e.disconnected?e.disconnected+' building'+(e.disconnected===1?' is':'s are')+' missing adjacent roads. Try connecting them next turn.':e.buildings?'Every building has adjacent road access.':'Try placing a few buildings and connecting them with roads.'}</p><p class="detail-note">No economic score yet: population, water, electricity and actual traffic are future systems.</p>`;
  }
  $('restart').classList.toggle('confirm',supportRestart);
}
function advance():void {
  if(city.phase==='building'){
    city.beginSimulation();tool=null;audio.play('turn');render();scene.refresh();
    bridge.message('Reviewing road access and potential synergies…');
    scene.startInspection(()=>{city.finishSimulation();render();bridge.message('Review complete.');audio.play('turn');});
  }else if(city.phase==='simulation'){scene.skipInspection();}
  else{city.nextTurn();tool=null;audio.play('turn');render();$('hand').scrollLeft=$('hand').scrollWidth;scene.refresh();bridge.message('New cards and road tiles received.');}
}
$('road').addEventListener('click',()=>setTool(tool?.kind==='road'?null:{kind:'road'}));
$('demolish').addEventListener('click',()=>setTool(tool?.kind==='demolish'?null:{kind:'demolish'}));
$('undo').addEventListener('click',()=>{if(city.undo()){if(tool?.kind==='card'){const id=tool.cardId;if(!city.hand.some(c=>c.id===id))tool=null;}audio.play('undo');render();scene.refresh();bridge.message('Last construction action undone.');}});
$('advance').addEventListener('click',advance);
$('ccw').onclick=()=>scene.turn(-1);
$('cw').onclick=()=>scene.turn(1);
$('zoom-in').addEventListener('click',()=>scene.zoom(.15));
$('zoom-out').addEventListener('click',()=>scene.zoom(-.15));
$('center').addEventListener('click',()=>scene.resetCamera());
$('mute').addEventListener('click',()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'Sound off':'Sound on';$('mute').setAttribute('aria-label',audio.muted?'Unmute sound':'Mute sound');});
$('restart').addEventListener('click',()=>{
  if(city.phase==='simulation')return;
  if(!supportRestart){supportRestart=true;$('restart').textContent='Confirm restart';render();setTimeout(()=>{supportRestart=false;$('restart').textContent='Restart city';render();},3000);return;}
  city=new City();supportRestart=false;tool=null;$('restart').textContent='Restart city';render();scene.refresh();scene.resetCamera();bridge.message('A fresh city awaits.');
});
document.addEventListener('pointerdown',()=>void audio.unlock(),{capture:true});
const controls=$<HTMLDialogElement>('controls');
function openControls(){
  if(!game.isBooted || controls.open)return;
  scene.suspendInteraction();
  game.pause();
  controls.showModal();
}
$('help').addEventListener('click',openControls);
controls.addEventListener('close',()=>{
  game.resume();
  scene.resumeInteraction();
});
document.addEventListener('keydown',(e)=>{
  if(e.repeat || e.isComposing)return;
  if(controls.open){
    if(e.key==='?'||e.key==='Escape'){e.preventDefault();controls.close();}
    return;
  }
  if(e.ctrlKey||e.metaKey||e.altKey){
    if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='z'){
      e.preventDefault();$('undo').click();
    }
    return;
  }
  if(e.key==='Escape'){
    e.preventDefault();
    if(tool)setTool(null);
    else openControls();
  }
  if(e.key==='?')openControls();
  if(e.key.toLowerCase()==='r')$('road').click();
  if(e.key.toLowerCase()==='x')$('demolish').click();
  if(e.key==='+'||e.key==='=')$('zoom-in').click();
  if(e.key==='-')$('zoom-out').click();
  if(e.key.toLowerCase()==='q')scene.turn(-1);
  if(e.key.toLowerCase()==='e')scene.turn(1);
  if(e.key==='0')$('center').click();
});
render();
