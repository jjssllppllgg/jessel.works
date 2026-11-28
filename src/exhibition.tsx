import {assetUrl} from './asset-url';
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useReducedMotion} from 'motion/react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './exhibition.css';

const projects = {
  design: [
    {id:'snowden-os',title:'Edward Snowden Uses This OS Every Day!',type:'Cybersecurity',description:"A technology thumbnail introducing the operating system associated with Edward Snowden."},
    {id:'become-a-hacker',title:'Fastest Way to Become a Hacker in 2025… and Get Hired!',type:'Cybersecurity',description:"A career-focused cybersecurity thumbnail presenting a path into ethical hacking."},
    {id:'how-satellites-get-hacked',title:'How Satellites Get Hacked',type:'Cybersecurity',description:"A cybersecurity thumbnail introducing the topic of satellite security."},
    {id:'how-to-learn-ai',title:'How to Learn AI in 2025 (If I Started Over)',type:'Technology Education',description:"An educational thumbnail about getting started with artificial intelligence."},
    {id:'drop-the-mask',title:'Drop the Mask',type:'Concept Thumbnail',description:"A concept thumbnail built around the theme of revealing an authentic identity."},
    {id:'recognizing-relapse',title:'Recognizing Relapse',type:'Recovery',description:"A recovery-focused thumbnail introducing the topic of recognizing relapse."},
    {id:'when-family-sabotages-recovery',title:'When Family Sabotages Recovery',type:'Recovery',description:"A recovery-focused thumbnail exploring difficult family dynamics."},
    {id:'your-needs-vs-their-needs',title:'Your Needs vs. Their Needs',type:'Personal Wellbeing',description:"A wellbeing thumbnail exploring personal needs and boundaries."},
  ],
  motion: [
    {id:'frame',title:'Frame / Sequence',type:'Atmosphere study',description:'A fictional night sequence that uses warm reflected light and a slow push to draw attention to a distant figure.',techniques:['Slow push-in','Warm highlight grade','Ambient sound bed']},
    {id:'redshift',title:'Red Shift',type:'Title sequence',description:'A fictional title cue built around a silhouette, a lateral move, and a shift from neutral shadows to deep red.',techniques:['Lateral reframing','Contrast shaping','Rhythmic sound accent']},
    {id:'cutpoint',title:'Cut Point',type:'Editing study',description:'A fictional desert sequence that alternates between a wide establishing frame and a closer view of a lone monolith.',techniques:['Match framing','Hard cut','Warm–cool separation']},
  ],
  development: [
    {id:'relay',title:'Relay Console',type:'Monitoring system',description:'A fictional operations console for monitoring distributed stations. Operators can filter the feed to isolate stations that need attention.',features:['Status filters','Expandable station details','Responsive interface']},
    {id:'atlas',title:'Module Atlas',type:'Directory system',description:'A fictional component directory that lets teams browse modules by category and inspect what each module is for.',features:['Category filters','Expandable module records','Responsive interface']},
    {id:'orbit',title:'Orbit Schedule',type:'Scheduling system',description:'A fictional studio schedule for coordinating production windows and reviews across a small team.',features:['Schedule filters','Expandable session details','Responsive interface']},
  ],
} as const;

type Kind = keyof typeof projects;
type Study<K extends Kind = Kind> = typeof projects[K][number];
type Selection = {[K in Kind]: {kind:K; study:Study<K>; source:HTMLButtonElement}}[Kind];
const designImage = (id:string,preview=false)=>assetUrl(`design/${id}${preview?'-preview':''}.webp`);
const demoData = {
  relay:{filters:['All','Online','Attention'], rows:[['North relay','Online','Normal response · 22 ms'],['Harbor relay','Attention','Intermittent signal · 148 ms'],['Uplink 03','Online','Normal response · 31 ms']]},
  atlas:{filters:['All','Interface','Data'], rows:[['Navigation rail','Interface','Keyboard-accessible section navigation'],['Status indicator','Interface','Three display states with text labels'],['Event feed','Data','Chronological view of recent updates']]},
  orbit:{filters:['All','Production','Review'], rows:[['09:00 · Studio capture','Production','Studio A · Lighting setup and camera tests'],['13:30 · Rough cut','Review','Editing suite · Review opening sequence'],['16:00 · Sound pass','Production','Studio B · Record room tone and spot effects']]},
} as const;

const art=(id:string)=>assetUrl(`exhibit-${id}.webp`);
const clip=(id:string)=>assetUrl(`exhibit-${id}.mp4`);

function BrowserMock({id}:{id:keyof typeof demoData}){
  const study=projects.development.find(item=>item.id===id)!;
  const {rows}=demoData[id];
  return <div className={`assembly-mock mock-${id}`} aria-hidden="true">
    <div className="mock-desktop">
      <div className="mock-chrome"><span>● ● ●</span><span>jessel / {id}</span></div>
      <div className="mock-body"><span className="mock-sidebar"><i/><i/><i/><i/></span><div className="mock-content"><strong>{study.title}</strong><div className="mock-chart">{[35,64,48,87,56,76,91,62,82,48,69,88].map((n,i)=><i key={i} style={{height:`${n}%`}} />)}</div>{rows.slice(0,2).map(([name,status])=><div className="mock-row" key={name}><span>{name}</span><span>{status}</span></div>)}</div></div>
    </div>
    <div className="mock-phone"><div className="mock-chrome"><span>●</span><span>{id}</span></div><strong>{study.title}</strong>{rows.map(([name,status])=><div className="mock-row" key={name}><span>{name}</span><span>{status}</span></div>)}</div>
  </div>;
}

function Art({study,kind}:{study:Study;kind:Kind}){
  return kind==='development'
    ? <BrowserMock id={study.id as keyof typeof demoData}/>
    : <img src={art(study.id)} loading="lazy" decoding="async" alt=""/>;
}

function FilmPreview({id,title}:{id:string;title:string}){
  const reduce=useReducedMotion();
  const video=useRef<HTMLVideoElement>(null);
  const [loaded,setLoaded]=useState(false);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    const player=video.current!;
    if(playing&&loaded){player.muted=true;void player.play().catch(()=>undefined)}
    else player.pause();
  },[playing,loaded]);
  return <div className="exhibit-art film-art" onPointerEnter={event=>{if(event.pointerType==='mouse'&&!reduce){setLoaded(true);setPlaying(true)}}} onPointerLeave={()=>setPlaying(false)}>
    <img src={art(id)} alt="" loading="lazy" decoding="async"/>
    <video ref={video} src={loaded?clip(id):undefined} muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1}/>
    <span className="film-preview-label" aria-hidden="true">{playing?'Playing muted':'Preview'} <b>·</b> {title}</span>
  </div>;
}

function TransitionBridge({kind}:{kind:'film'|'browser'|'interface'}){
  return <div className={`exhibit-bridge bridge-${kind}`} aria-hidden="true"><div className="bridge-object"><div className="bridge-origin"/><div className="bridge-target"><i/><i/><i/><i/><span/></div></div></div>;
}

function Filmstrip({onSelect}:{onSelect:(selection:Selection)=>void}){
  const section=useRef<HTMLElement>(null);
  const viewport=useRef<HTMLDivElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const rail=useRef<HTMLDivElement>(null);
  const pin=useRef<ScrollTrigger|null>(null);
  useLayoutEffect(()=>{
    const media=gsap.matchMedia();
    media.add('(min-width: 860px) and (prefers-reduced-motion: no-preference)',()=>{
      const root=section.current!, holder=viewport.current!, strip=track.current!;
      const distance=()=>Math.max(1,strip.scrollWidth-holder.clientWidth);
      const animation=gsap.to(strip,{x:()=>-distance(),ease:'none',scrollTrigger:{
        trigger:root,pin:root.querySelector('.film-stage'),start:()=>`top ${document.querySelector('.header')!.clientHeight+document.querySelector('.universe-nav')!.clientHeight}px`,
        end:()=>`+=${distance()+160}`,scrub:.55,invalidateOnRefresh:true,
        onUpdate:({progress})=>rail.current?.style.setProperty('--film-progress',String(progress)),
      }});
      pin.current=animation.scrollTrigger??null;
      return ()=>{pin.current=null;rail.current?.style.removeProperty('--film-progress')};
    });
    return ()=>media.revert();
  },[]);
  const seek=(index:number)=>{
    const slide=track.current?.children[index] as HTMLElement|undefined;
    const holder=viewport.current;
    if(!slide||!holder)return;
    const trigger=pin.current;
    const offset=Math.max(0,slide.offsetLeft-(holder.clientWidth-slide.clientWidth)/2);
    if(trigger){
      const distance=Math.max(1,track.current!.scrollWidth-holder.clientWidth);
      window.scrollTo({top:trigger.start+(trigger.end-trigger.start)*Math.min(1,offset/distance),behavior:'instant'});
    }else holder.scrollTo({left:offset,behavior:'auto'});
  };
  return <section className="exhibit exhibit-motion" id="motion" ref={section} aria-labelledby="motion-title">
    <div className="film-stage">
      <header className="content exhibit-heading"><p className="eyebrow"><span/> Video Editing</p><h3 id="motion-title">The cutting room.</h3><p>Scroll through the reel or select a frame below.</p></header>
      <div className="film-viewport" ref={viewport}>
        <div className="film-track" ref={track}>
          {projects.motion.map((study,index)=><button className="film-cell exhibit-trigger" key={study.id} data-cursor="VIEW FILM" onFocus={event=>{const rect=event.currentTarget.getBoundingClientRect();if(rect.left<0||rect.right>window.innerWidth)seek(index)}} onClick={event=>onSelect({kind:'motion',study,source:event.currentTarget})}>
            <FilmPreview id={study.id} title={study.title}/><span className="exhibit-caption"><strong>{study.title}</strong><span>{study.type}</span></span>
          </button>)}
        </div>
      </div>
      <div className="content film-scrubber" ref={rail}>
        <div className="film-progress" aria-hidden="true"/>
        <div role="group" aria-label="Jump to a frame">{projects.motion.map((item,index)=><button key={item.id} onClick={()=>seek(index)}>{item.title}</button>)}</div>
      </div>
    </div>
  </section>;
}

function CaseStudy({selection,onClose}:{selection:Selection;onClose:()=>void}){
  const reduce=useReducedMotion();
  const dialog=useRef<HTMLDialogElement>(null);
  const hero=useRef<HTMLDivElement>(null);
  const video=useRef<HTMLVideoElement>(null);
  const transition=useRef<gsap.core.Timeline|null>(null);
  const closing=useRef(false);
  const [ready,setReady]=useState(false);
  const [comparison,setComparison]=useState(false);
  const {kind,study,source}=selection;
  const [artIndex,setArtIndex]=useState(()=>selection.kind==='design'?projects.design.indexOf(selection.study):0);
  const artwork=projects.design[artIndex];
  const moveArtwork=(direction:number)=>setArtIndex(index=>(index+direction+projects.design.length)%projects.design.length);

  function fit(){
    const start=source.querySelector('.exhibit-art')!.getBoundingClientRect();
    const end=hero.current!.getBoundingClientRect();
    return {x:start.left-end.left,y:start.top-end.top,scaleX:start.width/Math.max(1,end.width),scaleY:start.height/Math.max(1,end.height)};
  }
  useLayoutEffect(()=>{
    const pane=dialog.current!, frame=hero.current!;
    const y=window.scrollY;
    const x=window.scrollX;
    const strip=source.closest<HTMLElement>('.film-viewport');
    const stripOffset=strip?.scrollLeft;
    const root=document.documentElement;
    root.classList.add('case-open');
    pane.showModal();
    pane.querySelector<HTMLButtonElement>('.case-close')?.focus({preventScroll:true});
    const show=()=>{if(!closing.current)setReady(true)};
    if(reduce) show();
    else transition.current=gsap.timeline({onComplete:show})
      .fromTo(pane,{'--case-opacity':0,'--case-copy':0},{'--case-opacity':1,duration:.46},0)
      .fromTo(frame,{...fit(),transformOrigin:'top left'},{x:0,y:0,scaleX:1,scaleY:1,duration:.62,ease:'power3.inOut',clearProps:'transform'},0)
      .to(pane,{'--case-copy':1,duration:.26},.36);
    return ()=>{
      transition.current?.kill();
      pane.close();
      root.classList.remove('case-open');
      source.focus({preventScroll:true});
      if(strip&&stripOffset!==undefined)strip.scrollLeft=stripOffset;
      window.scrollTo({left:x,top:y,behavior:'instant'});
    };
  },[source,reduce]);

  function dismiss(){
    if(closing.current)return;
    closing.current=true;
    video.current?.pause();
    setReady(false);
    setComparison(false);
    transition.current?.kill();
    if(reduce){onClose();return}
    const pane=dialog.current!, frame=hero.current!;
    const returnToSource=()=>{
      const visual=frame.getBoundingClientRect();
      gsap.set(frame,{clearProps:'transform'});
      const target=fit();
      const base=frame.getBoundingClientRect();
      gsap.set(frame,{x:visual.left-base.left,y:visual.top-base.top,scaleX:visual.width/Math.max(1,base.width),scaleY:visual.height/Math.max(1,base.height)});
      transition.current=gsap.timeline({onComplete:onClose})
        .to(pane,{'--case-opacity':0,'--case-copy':0,duration:.42},0)
        .to(frame,{...target,transformOrigin:'top left',duration:.52,ease:'power3.inOut'},0);
    };
    if(pane.scrollTop>1){
      const position={top:pane.scrollTop};
      transition.current=gsap.timeline({onComplete:returnToSource})
        .to(position,{top:0,duration:.24,onUpdate:()=>{pane.scrollTop=position.top}},0)
        .to(pane,{'--case-copy':0,duration:.18},0);
    }else returnToSource();
  }

  if(kind==='design')return <dialog className="case-dialog case-design" ref={dialog} data-opening={!ready&&!closing.current?'true':undefined} aria-labelledby="case-title"
    onCancel={event=>{event.preventDefault();dismiss()}} onKeyDown={event=>{
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
      event.preventDefault();
      moveArtwork(event.key==='ArrowLeft'?-1:1);
    }}>
    <div className="case-top"><button className="outline case-close" onClick={dismiss}>Close case study</button></div>
    <div className="case-shell">
      <div className="case-hero exhibit-art" ref={hero}>
        <img src={designImage(artwork.id)} alt={artwork.title} width={1920} height={1080} decoding="async"/>
      </div>
      <div className="case-copy" style={{maxWidth:'min(100%, 1100px)',margin:'1.25rem auto 2rem'}}>
        <p className="eyebrow"><span/> Graphic Design · {artwork.type}</p>
        <h3 id="case-title">{artwork.title}</h3>
        <p>{artwork.description}</p>
        <h4>Design concept</h4>
        <p>Digital thumbnail artwork focused on communicating the subject at a glance.</p>
        <figure style={{marginTop:'1.5rem',maxWidth:'540px'}}><img src={designImage(artwork.id,true)} alt={`${artwork.title} thumbnail preview`} loading="lazy" style={{height:'auto',objectFit:'contain'}}/><figcaption>Thumbnail preview</figcaption></figure>
      </div>
      <div className="case-copy design-controls">
        <button className="outline" onClick={()=>moveArtwork(-1)}>Previous</button>
        <div className="design-current" aria-live="polite">
          <strong>{artwork.title}</strong>
          <span>{artIndex+1} / {projects.design.length}</span>
        </div>
        <button className="outline" onClick={()=>moveArtwork(1)}>Next</button>
      </div>
    </div>
  </dialog>;

  return <dialog className={`case-dialog case-${kind}`} ref={dialog} data-opening={!ready&&!closing.current?'true':undefined} aria-labelledby="case-title" onCancel={event=>{event.preventDefault();dismiss()}}>
    <div className="case-top"><button className="outline case-close" onClick={dismiss}>Close case study</button></div>
    <div className="case-shell">
      <div className="case-hero exhibit-art" ref={hero}>
        <Art study={study} kind={kind}/>
        {kind==='motion'&&ready&&<video ref={video} controls playsInline preload="metadata" poster={art(study.id)} src={clip(study.id)} aria-label={`${study.title} film`}/>}
      </div>
      <div className="case-copy">
        <p className="eyebrow"><span/> {study.type} · Fictional project</p>
        <h3 id="case-title">{study.title}</h3><p>{study.description}</p>
        {'techniques' in study&&<>
          <h4>Editing techniques</h4><p>Demonstration clips animated from generated stills, with an original synthesized sound bed.</p><ul>{study.techniques.map(item=><li key={item}>{item}</li>)}</ul>
          <button className="outline" aria-expanded={comparison} aria-controls="case-comparison" onClick={()=>setComparison(value=>!value)}>{comparison?'Hide grade comparison':'Compare source and grade'}</button>
          <div id="case-comparison" className="case-comparison" hidden={!comparison}>
            {comparison&&<><figure><img src={art(study.id)} alt="Source plate before the demonstration grade"/><figcaption>Source plate</figcaption></figure>
            <figure><img src={assetUrl(`exhibit-${study.id}-grade.webp`)} alt="Still from the color-graded demonstration"/><figcaption>Graded frame</figcaption></figure></>}
          </div>
        </>}
        {'features' in study&&<>
          <h4>Technologies</h4><p>React · TypeScript · CSS</p>
          <h4>System features</h4><ul>{study.features.map(item=><li key={item}>{item}</li>)}</ul>
          <a className="outline" href={`?demo=${study.id}`} target="_blank" rel="noopener">Open live demo in new tab</a>
          {ready&&<iframe title={`Interactive ${study.title} demo`} loading="lazy" src={`?demo=${study.id}&embedded=1`}/>}
        </>}
      </div>
    </div>
  </dialog>;
}

function DesignCarousel({onSelect}:{onSelect:(selection:Selection)=>void}){
  const rail=useRef<HTMLDivElement>(null);
  const drag=useRef<{x:number;left:number;moved:boolean}|null>(null);
  const suppress=useRef(false);
  const [active,setActive]=useState(0);
  const reduce=useReducedMotion();
  const seek=(index:number)=>{
    const el=rail.current, card=el?.children[Math.max(0,Math.min(projects.design.length-1,index))] as HTMLElement|undefined;
    if(el&&card)el.scrollTo({left:card.offsetLeft-(el.clientWidth-card.clientWidth)/2,behavior:reduce?'instant':'smooth'});
  };
  useEffect(()=>{
    const el=rail.current!;
    const wheel=(event:WheelEvent)=>{
      if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
      const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?el.clientWidth:1);
      if((delta<0&&el.scrollLeft<=1)||(delta>0&&el.scrollLeft>=el.scrollWidth-el.clientWidth-2))return;
      event.preventDefault();el.scrollLeft+=delta;
    };
    el.addEventListener('wheel',wheel,{passive:false});
    return ()=>el.removeEventListener('wheel',wheel);
  },[]);
  return <div className="design-cinema" style={{margin:'1.5rem 0',position:'relative'}}>
    <div aria-hidden="true" style={{position:'absolute',top:'48%',left:'4%',right:'4%',height:'clamp(65px,12vw,150px)',border:'1px solid #ff6b22',borderRadius:'50%',boxShadow:'0 0 24px #ff590055,inset 0 0 24px #ff590033',background:'radial-gradient(ellipse,#ff590022,transparent 70%)',pointerEvents:'none'}}/>
    <div ref={rail} tabIndex={0} aria-label="Graphic design exhibition. Scroll or drag to browse." style={{display:'flex',gap:'clamp(12px,2vw,28px)',overflowX:'auto',position:'relative',scrollSnapType:'x proximity',padding:'32px max(12%, calc((100% - min(62vw, 720px))/2)) 40px',perspective:'1100px',scrollbarWidth:'none',cursor:'grab',overscrollBehaviorX:'contain',touchAction:'pan-x pan-y'}}
      onScroll={()=>{const el=rail.current!;const center=el.scrollLeft+el.clientWidth/2;let nearest=0,best=Infinity;Array.from(el.children).forEach((child,i)=>{const c=child as HTMLElement;const d=Math.abs(c.offsetLeft+c.clientWidth/2-center);if(d<best){best=d;nearest=i}});setActive(nearest)}}
      onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(active+(e.key==='ArrowLeft'?-1:1))}}}
      onPointerDown={e=>{if(e.pointerType!=='mouse'||e.button!==0)return;suppress.current=false;drag.current={x:e.clientX,left:e.currentTarget.scrollLeft,moved:false}}}
      onPointerMove={e=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>6&&!d.moved){d.moved=true;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.style.scrollSnapType='none';e.currentTarget.style.cursor='grabbing'}if(d.moved){e.preventDefault();e.currentTarget.scrollLeft=d.left-dx}}}
      onPointerUp={e=>{if(!drag.current)return;suppress.current=drag.current.moved;drag.current=null;e.currentTarget.style.scrollSnapType='x proximity';e.currentTarget.style.cursor='grab';if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}
      onPointerCancel={e=>{drag.current=null;e.currentTarget.style.scrollSnapType='x proximity';e.currentTarget.style.cursor='grab'}}
      onPointerLeave={()=>{if(!drag.current?.moved)drag.current=null}}
      onClickCapture={e=>{if(suppress.current){e.preventDefault();e.stopPropagation();suppress.current=false}}}>
      {projects.design.map((study,i)=><button key={study.id} className="exhibit-trigger" data-cursor="VIEW ARTWORK" style={{flex:'0 0 min(62vw, 720px)',minWidth:0,scrollSnapAlign:'center',userSelect:'none',opacity:i===active?1:.72,transform:reduce?'none':i===active?'translateZ(0) scale(1)':'perspective(1000px) rotateY('+ (i<active?24:-24)+'deg) scale(.88)',transition:reduce?'none':'opacity .35s, transform .45s cubic-bezier(.2,.8,.2,1)',zIndex:i===active?2:1,position:'relative'}} onClick={event=>onSelect({kind:'design',study,source:event.currentTarget})}>
        <div className="exhibit-art" style={{aspectRatio:'16 / 9',borderRadius:'12px',overflow:'hidden',border:i===active?'1px solid #ff995a':'1px solid #75412b',boxShadow:i===active?'0 0 24px #ff590066,0 18px 40px #0009':'0 12px 30px #0008',transition:reduce?'none':'box-shadow .35s,border-color .35s'}}><img src={designImage(study.id)} draggable={false} width={1920} height={1080} loading="lazy" decoding="async" alt={study.title} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
        <span className="exhibit-caption"><strong>{study.title}</strong><span>{study.type}</span></span>
      </button>)}
    </div>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'12px',margin:'12px 0',flexWrap:'wrap'}}>
      <button className="outline" onClick={()=>seek(active-1)} disabled={active===0}>← Previous</button>
      <span aria-live="polite">{String(active+1).padStart(2,'0')} / {String(projects.design.length).padStart(2,'0')} · Scroll / Drag / Swipe</span>
      <button className="outline" onClick={()=>seek(active+1)} disabled={active===projects.design.length-1}>Next →</button>
    </div>
  </div>;
}

export function Exhibition({onInteract}:{onInteract:()=>void}){
  const root=useRef<HTMLDivElement>(null);
  const [selection,setSelection]=useState<Selection|null>(null);
  const open=(next:Selection)=>{setSelection(next);onInteract()};
  useLayoutEffect(()=>{
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const context=gsap.context(()=>{
        const entrances=[{xPercent:-24,rotation:-10},{yPercent:28,rotation:12},{xPercent:20,yPercent:-20,rotation:8}];
        gsap.utils.toArray<HTMLElement>('.float-art').forEach(item=>{
          const row=item.closest('.floating-exhibition')!;
          const index=Array.from(row.children).indexOf(item);
          gsap.fromTo(item,{...entrances[index],clipPath:'inset(10% 22% 12% 12%)',opacity:.3},{xPercent:0,yPercent:0,rotation:0,clipPath:'inset(0%)',opacity:1,scrollTrigger:{trigger:item,start:'top 97%',end:`top ${67-index*7}%`,scrub:true}});
          gsap.to(item,{yPercent:-16-index*4,rotation:index===1?5:-4,scrollTrigger:{trigger:row,start:'bottom 54%',end:'bottom top',scrub:true}});
        });
        gsap.utils.toArray<HTMLElement>('.assembly-piece').forEach((item,index)=>{
          gsap.fromTo(item,{y:100,z:-260,rotationX:28,rotationY:index%2===0?-22:21,opacity:.28},{y:0,z:0,rotationX:0,rotationY:0,opacity:1,scrollTrigger:{trigger:item,start:'top 95%',end:'top 51%',scrub:true}});
          gsap.fromTo(item.querySelector('.mock-phone'),{x:90,y:55,z:-100},{x:0,y:0,z:0,scrollTrigger:{trigger:item,start:'top 80%',end:'top 40%',scrub:true}});
          gsap.to(item.querySelector('.mock-desktop'),{rotationX:-16,y:-40,scrollTrigger:{trigger:item,start:'bottom 65%',end:'bottom top',scrub:true}});
        });
        gsap.utils.toArray<HTMLElement>('.exhibit-bridge').forEach(bridge=>{
          const motion={trigger:bridge,start:'top 95%',end:'bottom 18%',scrub:true};
          gsap.fromTo(bridge.querySelector('.bridge-object'),{scaleX:.65,scaleY:1.28,rotation:-12,borderRadius:'35%'},{scaleX:1.2,scaleY:.65,rotation:0,borderRadius:'2%',scrollTrigger:motion});
          gsap.fromTo(bridge.querySelector('.bridge-origin'),{opacity:1,clipPath:'inset(0%)'},{opacity:.12,clipPath:'inset(38% 0)',scrollTrigger:motion});
          gsap.fromTo(bridge.querySelector('.bridge-target'),{opacity:.12,clipPath:'inset(37% 0)'},{opacity:1,clipPath:'inset(0%)',scrollTrigger:motion});
          gsap.fromTo(bridge.querySelectorAll('i'),{scaleX:0,opacity:0},{scaleX:1,opacity:1,stagger:.08,scrollTrigger:motion});
        });
      },root);
      return ()=>context.revert();
    });
    return ()=>media.revert();
  },[]);

  return <div ref={root} className="exhibition">
    <section className="exhibit exhibit-design" id="design" aria-labelledby="design-title">
      <div className="content">
        <header className="exhibit-heading"><p className="eyebrow"><span/> Graphic Design</p><h3 id="design-title">Form in freefall.</h3><p>Thumbnail designs for technology, recovery, and wellbeing topics.</p></header>
        <DesignCarousel onSelect={open}/>
        <a className="outline" href="https://drive.google.com/drive/folders/1VQRkpxxVM2YBWpfnsrd2By-QmUPUACpR" target="_blank" rel="noopener noreferrer">View full collection</a>
      </div>
    </section>
    <TransitionBridge kind="film"/>
    <Filmstrip onSelect={open}/>
    <TransitionBridge kind="browser"/>
    <section className="exhibit exhibit-web" id="development" aria-labelledby="web-title">
      <div className="content">
        <header className="exhibit-heading"><p className="eyebrow"><span/> Web &amp; System Development</p><h3 id="web-title">Digital assembly.</h3><p>Explore working systems in desktop and mobile frames.</p></header>
        <div className="assembly-gallery">
          {projects.development.map(study=><button key={study.id} className={`assembly-piece piece-${study.id} exhibit-trigger`} data-cursor="OPEN SYSTEM" onClick={event=>open({kind:'development',study,source:event.currentTarget})}>
            <div className="exhibit-art"><Art kind="development" study={study}/></div>
            <span className="exhibit-caption"><strong>{study.title}</strong><span>{study.type}</span></span>
          </button>)}
        </div>
      </div>
    </section>
    <TransitionBridge kind="interface"/>
    {selection&&<CaseStudy selection={selection} onClose={()=>setSelection(null)}/>}
  </div>;
}

export function SystemDemo({id,embedded}:{id:keyof typeof demoData;embedded:boolean}){
  const info=demoData[id];
  const study=projects.development.find(item=>item.id===id)!;
  const [filter,setFilter]=useState<string>('All');
  useEffect(()=>{document.title=`${study.title} — Jessel Plaga demo`},[study.title]);
  return <main className={`live-demo live-${id}`}>
    <header><p className="eyebrow"><span/> Jessel Plaga · Fictional demo</p><h1>{study.title}</h1><p>{study.description}</p></header>
    <div className="demo-filters" role="group" aria-label="Filter records">{info.filters.map(value=><button className="outline" key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{value}</button>)}</div>
    <div className="demo-rows">{info.rows.filter(([,group])=>filter==='All'||filter===group).map(([name,group,details])=><details key={name}><summary><strong>{name}</strong><span>{group}</span></summary><p>{details}</p></details>)}</div>
    {!embedded&&<a className="outline" href={`${import.meta.env.BASE_URL}#development`}>Back to The Creative Universe</a>}
  </main>;
}

export function getDemo(value:string|null):keyof typeof demoData|null{
  return value&&Object.hasOwn(demoData,value)?value as keyof typeof demoData:null;
}
