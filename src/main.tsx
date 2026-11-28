import {assetUrl} from './asset-url';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {motion, useReducedMotion} from 'motion/react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './style.css';
import {Exhibition, SystemDemo, getDemo} from './exhibition';
import {CinematicPassage} from './cinematic';
import {CinematicEntrance} from './cinematic-entrance';
import {ContactSocials} from './contact-socials';
import {HeroParticles} from './hero-particles';
import {AdaptiveCursor} from './adaptive-cursor';
import {usePortraitSweep} from './portrait-sweep';
import './portrait-sweep.css';
import {HeroAtmosphere, HeroBackdrop, ContactTitle, useHeroEffects} from './hero-effects';

gsap.registerPlugin(ScrollTrigger);

const worlds = [
  {id:'design', number:'01', nav:'Graphic Design', title:'Graphic design.', word:'FORM', role:'Visual design', skills:['Branding and visual identity','Social media graphics','Marketing materials','Digital illustration','Layout and composition','Creative advertising']},
  {id:'motion', number:'02', nav:'Video Editing', title:'Video & motion.', word:'FRAME', role:'Video editing and motion graphics', skills:['Promotional video','Social media reels','Video storytelling','Motion graphics','Transitions and visual effects','Short-form content']},
  {id:'development', number:'03', nav:'Web & System Development', title:'Web & systems.', word:'SYSTEM', role:'Frontend and interface design', skills:['Portfolio websites','Responsive web design','Frontend development','Interactive web experiences','System interfaces','Dashboard design']},
] as const;

function Mark(){return <span className="mark" aria-hidden="true"><i/><i/><i/><i/></span>}

function Portrait({full,onToggle,reduce}:{full:boolean,onToggle:()=>void,reduce:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const frame=useRef<HTMLDivElement>(null);
  const active=useRef(full);
  const refresh=useRef<()=>void>(()=>{});
  const sweep=useRef<HTMLDivElement>(null);
  const wakeReveal=useCallback(()=>refresh.current(),[]);
  const sweeping=usePortraitSweep(sweep,full,reduce,wakeReveal);

  useEffect(()=>{
    const layer=canvas.current!, host=frame.current!, ctx=layer.getContext('2d');
    if(!ctx)return;
    const robot=new Image();
    let pointer:{x:number;y:number}|null=null;
    let location:{x:number;y:number}|null=null;
    let raf=0,last=0,alpha=0,settleUntil=0;

    function wake(){
      if(!raf)raf=requestAnimationFrame(draw);
    }
    function resize(){
      const density=Math.min(window.devicePixelRatio||1,(navigator.hardwareConcurrency||8)<6?1:1.25);
      layer.width=Math.round(host.clientWidth*density);
      layer.height=Math.round(host.clientHeight*density);
      wake();
    }
    function move(event:PointerEvent){
      if(event.pointerType!=='mouse'||reduce)return;
      pointer=location={x:event.clientX,y:event.clientY};
      const bounds=host.getBoundingClientRect();
      host.style.setProperty('--px',`${((event.clientX-bounds.left)/bounds.width-.5)*12}px`);
      host.style.setProperty('--py',`${((event.clientY-bounds.top)/bounds.height-.5)*9}px`);
      settleUntil=performance.now()+275;
      wake();
    }
    function leave(){
      pointer=null;
      host.style.setProperty('--px','0px');
      host.style.setProperty('--py','0px');
      wake();
    }
    function scroll(){
      if(pointer&&!host.contains(document.elementFromPoint(pointer.x,pointer.y)))leave();
      else if(pointer)wake();
    }

    function draw(now:number){
      raf=0;
      const elapsed=Math.min(now-(last||now-16),160);
      last=now;
      if(!ctx||!robot.naturalWidth||!layer.width||!layer.height)return;

      const showing=!!pointer&&!active.current&&!sweeping.current;
      const goal=showing?1:0;
      alpha=reduce?goal:alpha+(goal-alpha)*(1-Math.exp(-elapsed/42));
      if(Math.abs(alpha-goal)<.009)alpha=goal;

      const w=layer.width,h=layer.height;
      ctx.clearRect(0,0,w,h);
      if(alpha){
        const box=layer.getBoundingClientRect();
        if(!box.width||!box.height)return;
        // Resolve the pointer against the moving image layer, not its stationary hover box.
        const point=pointer??location;
        const x=point?(point.x-box.left)/box.width*w:w*.5;
        const y=point?(point.y-box.top)/box.height*h:h*.34;
        const radius=Math.min(w,h)*.19;
        const scale=Math.max(w/robot.naturalWidth,h/robot.naturalHeight);
        const iw=robot.naturalWidth*scale,ih=robot.naturalHeight*scale;

        ctx.save();
        ctx.beginPath();
        ctx.arc(x,y,radius,0,Math.PI*2);
        ctx.clip();
        ctx.drawImage(robot,(w-iw)*.5,(h-ih)*.4,iw,ih);
        const mask=ctx.createRadialGradient(x,y,radius*.68,x,y,radius);
        mask.addColorStop(0,`rgba(255,255,255,${alpha})`);
        mask.addColorStop(1,'transparent');
        ctx.globalCompositeOperation='destination-in';
        ctx.fillStyle=mask;
        ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
        ctx.restore();
      }else if(!pointer)location=null;
      if(alpha!==goal||(pointer&&now<settleUntil))wake();
      else last=0;
    }

    refresh.current=wake;
    const observer=new ResizeObserver(resize);
    observer.observe(host);
    resize();
    host.addEventListener('pointermove',move);
    host.addEventListener('pointerleave',leave);
    host.addEventListener('pointercancel',leave);
    window.addEventListener('blur',leave);
    window.addEventListener('scroll',scroll,{passive:true});
    robot.addEventListener('load',wake);
    robot.src=assetUrl('cyber-full.webp');
    return ()=>{
      cancelAnimationFrame(raf);
      observer.disconnect();
      host.removeEventListener('pointermove',move);
      host.removeEventListener('pointerleave',leave);
      host.removeEventListener('pointercancel',leave);
      window.removeEventListener('blur',leave);
      window.removeEventListener('scroll',scroll);
      robot.removeEventListener('load',wake);
      refresh.current=()=>{};
    };
  },[reduce,sweeping]);
  useEffect(()=>{
    active.current=full;
    refresh.current();
  },[full]);

  return <div ref={frame} className="portrait" data-cursor="SCAN"
    onMouseDown={event=>event.preventDefault()}
    onDragStart={event=>event.preventDefault()}
    onPointerUp={event=>{if(event.pointerType==='touch')onToggle()}}>
    <div className="portrait-layer">
      <img src={assetUrl('human.webp')} draggable={false} fetchPriority="high" alt="Jessel Plaga in orange-lit black techwear"/>
      <canvas ref={canvas} aria-hidden="true"/>
      <div ref={sweep} className="portrait-sweep" aria-hidden="true">
        <img className="portrait-cyber-sweep" src={assetUrl('cyber-full.webp')} alt="" draggable={false}/>
        <i className="portrait-sweep-beam"/><i className="portrait-activation-pulse"/>
      </div>
    </div>
  </div>;
}

const navigation = [['home','Home'],['about','About'],['works','Works'],['services','Services'],['toolkit','Toolkit'],['contact','Connect']] as const;

function App(){
  const reduce=!!useReducedMotion();
  const hero=useRef<HTMLElement>(null);
  useHeroEffects(hero,reduce);
  const [intro,setIntro]=useState(()=>(new URLSearchParams(location.search).get('intro')==='1'||!sessionStorage.getItem('nexus-intro'))&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [cyber,setCyber]=useState(false);
  const [audio,setAudio]=useState(false);
  const [diagnostics,setDiagnostics]=useState(false);
  const [menu,setMenu]=useState(false);
  const [activeSection,setActiveSection]=useState('home');
  const [dimension,setDimension]=useState('');
  const signal=dimension||({home:'HUMAN',about:'PROFILE',works:'WORKS',services:'SERVICES',toolkit:'TOOLKIT',contact:'CONNECT'} as Record<string,string>)[activeSection];
  const [draft,setDraft]=useState('');
  const [copied,setCopied]=useState(false);
  const context=useRef<AudioContext|null>(null);
  const modal=useRef<HTMLDialogElement>(null);
  const draftField=useRef<HTMLTextAreaElement>(null);
  useEffect(()=>{if(draft)draftField.current?.focus()},[draft]);
  const closeIntro=useCallback(()=>{
    sessionStorage.setItem('nexus-intro','1');
    setIntro(false);
  },[]);
  useEffect(()=>{
    if(diagnostics){if(!modal.current?.open)modal.current?.showModal()}
    else modal.current?.close();
  },[diagnostics]);
  const tone=async(force=false)=>{
    if(!audio&&!force)return;
    try{
      const ctx=context.current??=new AudioContext();
      await ctx.resume();
      const oscillator=ctx.createOscillator(),gain=ctx.createGain();
      oscillator.type='sine';oscillator.frequency.setValueAtTime(155,ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(61,ctx.currentTime+.24);
      gain.gain.setValueAtTime(.045,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.25);
      oscillator.connect(gain).connect(ctx.destination);oscillator.start();oscillator.stop(ctx.currentTime+.26);
    }catch{setAudio(false)}
  };
  const toggle=()=>{setCyber(value=>!value);void tone()};
  useEffect(()=>{
    const ctx=gsap.context(()=>{
      if(!reduce){
        gsap.fromTo('.universe-art',{yPercent:-9},{yPercent:9,scrollTrigger:{trigger:'.universe-entry',start:'top bottom',end:'bottom top',scrub:true}});
        gsap.fromTo('.contact-word',{opacity:.64,y:5},{opacity:1,y:0,scrollTrigger:{trigger:'.contact',start:'top 85%',end:'top 50%',scrub:true}});
        gsap.fromTo('.contact-title',{letterSpacing:'.10em',opacity:.32},{letterSpacing:'-.065em',opacity:1,scrollTrigger:{trigger:'.contact',start:'top 85%',end:'center 60%',scrub:true}});
      }
      navigation.slice(1).forEach(([id],index)=>ScrollTrigger.create({trigger:`#${id}`,start:'top 46%',onEnter:()=>setActiveSection(id),onLeaveBack:()=>setActiveSection(navigation[index][0])}));
      worlds.forEach((world,index)=>ScrollTrigger.create({
        trigger:`#${world.id}`,start:'top 46%',end:'bottom 46%',
        onEnter:()=>setDimension(world.word),onEnterBack:()=>setDimension(world.word),
        onLeave:()=>setDimension(worlds[index+1]?.word??''),onLeaveBack:()=>setDimension(worlds[index-1]?.word??''),
      }));
    });
    return ()=>ctx.revert();
  },[reduce]);
  const close=()=>setDiagnostics(false);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <AdaptiveCursor/>
    {intro&&<CinematicEntrance onComplete={closeIntro}/>}
    <div inert={intro||undefined}>
    <header className="header">
      <a className="brand" href="#home" aria-label="Nexus, home"><Mark/><span>NEXUS</span></a>
      <button className="mobile-menu outline" aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>{menu?'Close':'Menu'}</button>
      <nav className={menu?'open':''} id="navigation" aria-label="Main navigation">
        {navigation.map(([id,label])=><a key={id} href={`#${id}`} onClick={()=>setMenu(false)} aria-current={id===activeSection?'location':undefined} className={id===activeSection?'current':''}>{label}</a>)}
      </nav>
      <button className="sound" onClick={()=>{setAudio(!audio);if(!audio)void tone(true)}} aria-pressed={audio}><span className="wave" aria-hidden="true"><i/><i/><i/><i/></span><span>Sound {audio?'on':'off'}</span></button>
    </header>
    <main id="main">
      <section ref={hero} id="home" className="hero" aria-labelledby="hero-title">
        <HeroBackdrop/>
        <div className="visual">
          <div className="hero-word" aria-hidden="true"><span>NEXUS</span></div>
          <HeroAtmosphere/>
          <HeroParticles reducedMotion={reduce}/>
          <Portrait full={cyber} onToggle={toggle} reduce={reduce}/>
          <button className="visual-node" aria-label="Open system diagnostics" title="System diagnostics" onClick={()=>{setDiagnostics(true);void tone()}}>◈</button>
          <div className="spec spec-top"><i/> NEXUS INTERFACE<br/><span>HUMAN / CYBERNETIC</span></div>
          <button className="scan outline" onClick={toggle} aria-pressed={cyber} data-cursor="SCAN"><span className="scan-icon">⌖</span>{cyber?'Restore human':'Activate scan'}</button>
        </div>
        <motion.div className="hero-copy" initial={reduce?false:{opacity:0,y:18}} animate={intro?{opacity:0,y:18}:{opacity:1,y:0}} transition={{duration:.55}}>
          <div className="hero-kicker"><span/> PROJECT NEXUS <b>/</b> BEYOND HUMAN</div>
          <h1 id="hero-title">JESSEL<br/><em>PLAGA</em><span>.</span></h1>
          <p className="roles">Creative Designer. Digital Creator. Developer.</p>
          <h2>Creating beyond<br/>the digital limit.</h2>
          <p className="hero-description">Transforming ideas into visual experiences through design, motion, and technology.</p>
          <div className="actions"><a className="solid" href="#works" data-cursor="EXPLORE">Explore my work</a><a className="outline" href="#contact">Let’s connect</a></div>
        </motion.div>
        <div className="hero-footer">
          <span className="available"><i/>Available for creative projects</span>
          <a href="#about" className="scroll-cue"><span/> Scroll to explore</a>
          <span className="state"><i/> SYSTEM MODE <b>{cyber?'CYBERNETIC':signal}</b></span>
        </div>
      </section>
      <section className="about content" id="about">
        <p className="eyebrow"><span/> About Jessel</p>
        <div className="about-layout"><h2>The mind behind<br/>the <em>creation.</em></h2><p>I’m Jessel Plaga, a multidisciplinary creative working across visual communication, digital media, and technology. I design identities and layouts, shape stories through editing and motion, and build responsive websites and digital systems.</p></div>
        <div className="discipline-list">{worlds.map(world=><a key={world.id} href={`#${world.id}`} data-cursor="ENTER"><span>{world.number}</span>{world.nav}<span aria-hidden="true">+</span></a>)}</div>
      </section>
      <CinematicPassage direction="entry"/>
      <section className="universe" id="works" aria-labelledby="works-title">
        <div className="universe-entry">
          <div className="universe-art" aria-hidden="true"/>
          <div className="content universe-intro">
            <p className="eyebrow"><span/> Works</p>
            <h2 id="works-title">The Creative<br/><em>Universe.</em></h2>
            <p>Explore three interconnected dimensions through fictional project studies.</p>
          </div>
          <div className="content portals">
            {worlds.map(world=><a key={world.id} className={`portal portal-${world.id}`} href={`#${world.id}`} data-cursor="ENTER"><span>Dimension {world.number}</span><strong>{world.nav}</strong></a>)}
          </div>
        </div>
        <nav className="universe-nav" aria-label="Creative dimensions">
          {worlds.map(world=><a key={world.id} href={`#${world.id}`} aria-current={dimension===world.word?'location':undefined}>{world.nav}</a>)}
        </nav>
        <Exhibition onInteract={()=>void tone()}/>
      </section>
      <CinematicPassage direction="exit"/>
      <section className="services content" id="services" aria-labelledby="services-title">
        <p className="eyebrow"><span/> Services</p>
        <h2 id="services-title">What I <em>create.</em></h2>
        <div className="services-list">{worlds.map(world=><article key={world.id}><h3>{world.nav}</h3><ul>{world.skills.map(skill=><li key={skill}>{skill}</li>)}</ul><a className="outline" href={`#${world.id}`}>Explore {world.nav} work</a></article>)}</div>
      </section>
      <section className="toolkit content" id="toolkit">
        <p className="eyebrow"><span/> Creative toolkit</p><h2>Tools of the <em>trade.</em></h2>
        <div className="tool-grid">{[
          ['◫','Design','Vector illustration','Layout and composition','Image editing'],
          ['▷','Video','Timeline editing','Motion graphics','Color and compositing'],
          ['⌘','Development','HTML · CSS · JavaScript','React · TypeScript','Responsive interfaces'],
          ['✳','Additional skills','AI-assisted workflows','Quality assurance','Creative problem-solving'],
        ].map(([icon,title,...items])=><details key={title} open><summary><span aria-hidden="true">{icon}</span>{title}</summary><ul>{items.map(item=><li key={item}>{item}</li>)}</ul></details>)}</div>
      </section>
      <section className="contact" id="contact">
        <div className="contact-grid" aria-hidden="true"/>
        <div className="content contact-layout">
          <div><p className="eyebrow"><span/> Contact</p><ContactTitle/><p>Have an idea, a project, or a creative challenge? Let’s turn it into something remarkable.</p><a className="outline" href="#inquiry" data-cursor="CONNECT">Portfolio inquiry</a><ContactSocials/></div>
          <form id="inquiry" onSubmit={event=>{event.preventDefault();const fields=new FormData(event.currentTarget);setCopied(false);setDraft(`Portfolio inquiry from ${fields.get('name')}\nReply to: ${fields.get('email')}\n\n${fields.get('message')}`)}}>
            <label>Name<input name="name" autoComplete="name" required/></label>
            <label>Email<input name="email" type="email" autoComplete="email" required/></label>
            <label>Project details<textarea name="message" rows={4} required/></label>
            <p className="form-note">You can prepare and copy an inquiry below.</p>
            <button className="solid" type="submit">Prepare inquiry</button>
            {draft&&<div className="draft"><label>Inquiry draft<textarea ref={draftField} readOnly rows={4} value={draft}/></label><button className="outline" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(draft);setCopied(true)}catch{setCopied(false)}}}>{copied?'Copied':'Copy inquiry'}</button></div>}
          </form>
        </div>
      </section>
    </main>
    <footer className="footer"><a className="brand" href="#home"><Mark/><span>NEXUS</span></a><span>Jessel Plaga / Beyond Human</span><a href="#home">Back to top</a></footer>
    </div>
    <dialog ref={modal} className="dialog" aria-labelledby="dialog-title" onClose={close} onClick={event=>{if(event.target===event.currentTarget)close()}}>
      <div className="dialog-inner">
        <button type="button" className="outline dialog-close" onClick={close} autoFocus>Close</button>
        {diagnostics&&<><p className="eyebrow"><span/> Hidden interface</p><h2 id="dialog-title">System diagnostics</h2><p>Current mode · {cyber?'Cybernetic':signal}</p><p>Motion preference · {reduce?'Reduced':'Standard'}</p><button className="solid" onClick={toggle}>{cyber?'Restore human':'Activate scan'}</button></>}
      </div>
    </dialog>
  </>;
}

const query=new URLSearchParams(window.location.search);
const demo=getDemo(query.get('demo'));
createRoot(document.getElementById('root')!).render(demo?<SystemDemo id={demo} embedded={query.has('embedded')}/>:<App/>);
