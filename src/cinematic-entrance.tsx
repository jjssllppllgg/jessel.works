import {assetUrl} from './asset-url';
import {useLayoutEffect, useRef, useState, type CSSProperties} from 'react';
import gsap from 'gsap';
import './cinematic-entrance.css';

const paths=[
  [6,32],[4,46],[9,60],[17,73],[26,21],[42,15],[67,22],[83,28],
  [94,37],[96,50],[92,62],[83,76],[65,80],[37,79],[12,42],[89,54],
];
const duration=12;

const phases=[
  {at:0,label:'01 // SYSTEM BOOT',status:'SYSTEM OFFLINE',lines:[]},
  {at:.65,label:'01 // SYSTEM BOOT',status:'INITIALIZING CORE',lines:['BOOT SEQUENCE STARTED','LOADING CORE MODULES']},
  {at:2,label:'02 // HOLOGRAPHIC SCAN',status:'NEURAL LINK ESTABLISHED',lines:['CORE MODULES [OK]','NEURAL NETWORK [OK]','VISUAL SYSTEM [SYNC]']},
  {at:4,label:'03 // ENERGY ASSEMBLY',status:'NEURAL LINK ESTABLISHED',lines:['CORE MODULES [OK]','NEURAL NETWORK [OK]','VISUAL SYSTEM [SYNC]']},
  {at:6,label:'04 // IDENTITY REVEAL',status:'PROJECT // 001',lines:['IDENTITY VERIFIED','JESSEL PLAGA PROTOCOL ACTIVE']},
  {at:8,label:'05 // SYSTEM ACTIVATION',status:'SYSTEM ONLINE',lines:[]},
  {at:10,label:'ACCESS GRANTED // ENTER PORTFOLIO',status:'SYSTEM ONLINE',lines:[]},
] as const;

export function CinematicEntrance({onComplete}:{onComplete:()=>void}){
  const [run,setRun]=useState(0);
  return <EntranceRun key={run} onComplete={onComplete} onReplay={()=>setRun(value=>value+1)}/>;
}

function EntranceRun({onComplete,onReplay}:{onComplete:()=>void;onReplay:()=>void}){
  const [stage,setStage]=useState(0);
  const skip=useRef<HTMLButtonElement>(null);
  const replay=useRef<HTMLButtonElement>(null);
  const percent=useRef<HTMLSpanElement>(null);
  const portrait=useRef<HTMLDivElement>(null);
  const phase=phases[stage];

  useLayoutEffect(()=>{
    const frame=portrait.current!;
    const destination=document.querySelector<HTMLElement>('.hero .portrait-layer');
    if(!destination){onComplete();return;}

    document.body.classList.add('intro-active');
    skip.current?.focus({preventScroll:true});
    const progress={settle:0,handoff:0};
    let bounds=destination.getBoundingClientRect();

    function place(){
      if(!bounds.width||!bounds.height)return;
      const scale=Math.min(innerWidth*.82/bounds.width,innerHeight*.72/bounds.height)*(1+.045*(1-progress.settle));
      const x=(innerWidth-bounds.width)/2-bounds.left;
      const y=(innerHeight-bounds.height)/2-bounds.top;
      const remaining=1-progress.handoff;
      frame.style.transform=`translate3d(${x*remaining}px,${y*remaining}px,0) scale(${1+(scale-1)*remaining})`;
    }
    function align(){
      bounds=destination!.getBoundingClientRect();
      Object.assign(frame.style,{left:`${bounds.left}px`,top:`${bounds.top}px`,width:`${bounds.width}px`,height:`${bounds.height}px`});
      place();
    }
    align();

    const observer=new ResizeObserver(align);
    observer.observe(destination);
    const readout=percent.current!;
    const sequence=gsap.timeline({
      onComplete,
      onUpdate(){
        const value=`${Math.round(sequence.progress()*100)}%`;
        if(readout.textContent!==value)readout.textContent=value;
      },
    });
    phases.slice(1).forEach(({at},index)=>sequence.call(()=>setStage(index+1),[],at));
    sequence
      .to(progress,{settle:1,duration:2,ease:'power2.out',onUpdate:place},6)
      .to(progress,{handoff:1,duration:duration-10,ease:'power3.inOut',onUpdate:place},10);
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')onComplete()};
    window.addEventListener('keydown',escape);
    window.addEventListener('resize',align);
    window.addEventListener('scroll',align,{passive:true});

    return ()=>{
      sequence.kill();
      observer.disconnect();
      document.body.classList.remove('intro-active');
      window.removeEventListener('keydown',escape);
      window.removeEventListener('resize',align);
      window.removeEventListener('scroll',align);
    };
  },[onComplete]);

  return <>
    <div className="intro" role="dialog" aria-modal="true" aria-label="Jessel Plaga introduction"
      onKeyDown={event=>{
        if(event.key!=='Tab')return;
        event.preventDefault();
        (document.activeElement===skip.current?replay.current:skip.current)?.focus();
      }}>
      <div className="intro-scene" aria-hidden="true">
        <div className="intro-grid"/>
        <div className="intro-diagnostics">
          <span>JESSEL PLAGA // SYSTEM 01</span>
          <div className="intro-log" key={phase.lines[0]}>
            {phase.lines.map(line=><span key={line}>&gt; {line}</span>)}
          </div>
        </div>
        <div className="intro-system-message" data-over-portrait={stage>=4} key={phase.status}>{phase.status}</div>
        <div className="intro-scan"/>
        <div className="intro-ambient">
          {paths.slice(0,9).map(([x,y],index)=><i key={index} style={{left:`${x}%`,top:`${y}%`,'--float-delay':`${index*70}ms`} as CSSProperties}/>)}
        </div>
        <div className="intro-convergence">
          {paths.map(([x,y],index)=>{
            const style={
              '--origin-x':`${x}vw`,
              '--origin-y':`${y}vh`,
              '--beam-angle':`${Math.atan2(50-y,50-x)*180/Math.PI}deg`,
              '--travel':`${1.18+(index%5)*.11}s`,
              '--energy-delay':`${4+(index%4)*.085}s`,
              '--streak-length':`${24+(index%5)*17}px`,
            } as CSSProperties;
            return <i key={index} className={index%3===0?'intro-energy-point':'intro-energy-streak'} style={style}/>;
          })}
        </div>
        <div className="intro-pulse"/>
      </div>
      <div className="intro-text"><strong>JESSEL PLAGA</strong><small>BEYOND HUMAN</small><small className="intro-status">ACCESS GRANTED</small></div>
      <div className="intro-console">
        <div className="intro-progress-label" aria-hidden="true"><span>{phase.label}</span><span ref={percent}>0%</span></div>
        <div className="intro-progress" aria-hidden="true"><i/></div>
        <div className="intro-controls">
          <button ref={replay} className="outline" onClick={onReplay}>Replay entrance</button>
          <button ref={skip} className="outline intro-skip" onClick={onComplete}>Skip intro</button>
        </div>
      </div>
    </div>
    <div ref={portrait} className="intro-portrait" aria-hidden="true">
      <img src={assetUrl('human.webp')} alt="" draggable={false}/>
      <img className="intro-cyber" src={assetUrl('cyber.webp')} alt="" draggable={false}/>
    </div>
  </>;
}
