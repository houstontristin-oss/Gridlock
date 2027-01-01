// Original procedural, non-musical playtest cues. Replace with recorded/generated
// production SFX after the interaction timing is confirmed.
type Cue='hover'|'select'|'place'|'road'|'invalid'|'synergy'|'turn'|'undo';
export class SoundEffects {
  muted=false;
  private context:AudioContext|null=null;
  private lastHover=0;
  async unlock():Promise<void>{
    try {this.context??=new AudioContext();if(this.context.state==='suspended')await this.context.resume();}catch{/* Playable without audio */}
  }
  critter(stage:number):void {
    const ctx=this.context;
    if(!ctx||this.muted||ctx.state!=='running')return;
    const puff=stage===4;
    const length=puff?.34:.10;
    const clip=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate);
    const samples=clip.getChannelData(0);
    let phase=0;
    for(let i=0;i<samples.length;i++){
      const t=i/samples.length;
      phase+=2*Math.PI*(puff?105-53*t+9*Math.sin(40*t):530+stage*65+200*Math.sin(t*4))/ctx.sampleRate;
      samples[i]=Math.sin(t*Math.PI)*(Math.sin(phase)+.31*Math.sin(phase*2)+.17*(Math.random()-.5))*(puff?.6+.4*Math.sin(100*t):1);
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=clip;gain.gain.value=puff?.075:.036;
    source.connect(gain).connect(ctx.destination);source.start();
  }
  play(cue:Cue):void {
    if(this.muted||!this.context||this.context.state!=='running')return;
    const ctx=this.context,t=ctx.currentTime;
    if(cue==='hover'){if(t-this.lastHover<.12)return;this.lastHover=t;}
    // Brief filtered noise with a rounded resonant transient, all at low gain.
    const settings:Record<Cue,[number,number,number]>={hover:[1800,.028,.017],select:[1000,.045,.04],place:[470,.10,.08],road:[720,.055,.045],invalid:[175,.07,.045],synergy:[1050,.12,.028],turn:[680,.14,.035],undo:[320,.06,.04]};
    const [freq,duration,volume]=settings[cue];
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(data.length*.18));
    const source=ctx.createBufferSource();source.buffer=buffer;
    const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=1.2;
    const gain=ctx.createGain();gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    source.connect(filter).connect(gain).connect(ctx.destination);source.start(t);
    if(cue==='place'||cue==='synergy'||cue==='turn'){
      const tone=ctx.createOscillator();const envelope=ctx.createGain();tone.type='sine';tone.frequency.setValueAtTime(freq*.65,t);tone.frequency.exponentialRampToValueAtTime(freq*.4,t+duration);
      envelope.gain.setValueAtTime(volume*.4,t);envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
      tone.connect(envelope).connect(ctx.destination);tone.start(t);tone.stop(t+duration);
    }
  }
}
