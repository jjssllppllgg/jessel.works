import {assetUrl} from './asset-url';
import {useEffect, useLayoutEffect, useRef, type RefObject} from 'react';
import gsap from 'gsap';
import './hero-effects.css';

export function useHeroEffects(hero:RefObject<HTMLElement|null>, reducedMotion:boolean){
  useEffect(()=>{
    const root=hero.current!;
    if(reducedMotion)return;

    const context=gsap.context(()=>{
      const depth=gsap.timeline({
        defaults:{ease:'none'},
        scrollTrigger:{trigger:root,start:'top top',end:'bottom top',scrub:true},
      });
      depth.to('.hero-grid-plane',{scale:1.21,rotation:-5,yPercent:10,opacity:.28},0)
        .to('.hero-energy',{scale:1.23,rotation:6,yPercent:15,opacity:.12},0)
        .to('.hero-word',{yPercent:-34,scale:1.11,rotation:-3,opacity:.14},0);
    },root);

    const pointer=matchMedia('(any-pointer: fine)');
    const reset=()=>{
      root.style.removeProperty('--hero-x');
      root.style.removeProperty('--hero-y');
      root.style.removeProperty('--hero-light-x');
      root.style.removeProperty('--hero-light-y');
    };
    const move=(event:PointerEvent)=>{
      if(event.pointerType!=='mouse'||!pointer.matches)return;
      const bounds=root.getBoundingClientRect();
      const x=(event.clientX-bounds.left)/bounds.width;
      const y=(event.clientY-bounds.top)/bounds.height;
      root.style.setProperty('--hero-x',`${(x-.5)*24}px`);
      root.style.setProperty('--hero-y',`${(y-.5)*18}px`);
      root.style.setProperty('--hero-light-x',`${(x-.5)*110}px`);
      root.style.setProperty('--hero-light-y',`${(y-.5)*75}px`);
    };
    root.addEventListener('pointermove',move,{passive:true});
    root.addEventListener('pointerleave',reset);

    const observer=new IntersectionObserver(([entry])=>{
      root.toggleAttribute('data-effects-idle',!entry.isIntersecting);
    });
    observer.observe(root);

    return ()=>{
      context.revert();
      root.removeEventListener('pointermove',move);
      root.removeEventListener('pointerleave',reset);
      root.removeAttribute('data-effects-idle');
      observer.disconnect();
      reset();
    };
  },[hero,reducedMotion]);
}

export function HeroBackdrop(){
  return <div className="hero-backdrop" aria-hidden="true">
    <div className="hero-grid-plane"><div className="hero-grid"/><div className="hero-grid-nodes"/></div>
    <div className="hero-glow"/>
    <div className="hero-energy"><i/><i/></div>
    <div className="hero-word"><span>NEXUS</span></div>
  </div>;
}

export const portraitMask=assetUrl('hero-portrait-exclusion.png');
const maskPadding=32;

export function projectPortraitMask(stage:DOMRect,subject:DOMRect){
  const scale=Math.max(subject.width/768,subject.height/1024);
  return {
    x:subject.left-stage.left+(subject.width-768*scale)*.5-maskPadding*scale,
    y:subject.top-stage.top+(subject.height-1024*scale)*.4-maskPadding*scale,
    width:832*scale,
    height:1088*scale,
  };
}

export function HeroAtmosphere(){
  const surface=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const layer=surface.current!;
    const portrait=layer.parentElement?.querySelector<HTMLElement>('.portrait');
    if(!portrait)return;

    function align(){
      const stage=layer.getBoundingClientRect();
      const subject=portrait!.getBoundingClientRect();
      if(!subject.width||!subject.height)return;
      const mask=projectPortraitMask(stage,subject);
      layer.style.setProperty('--subject-mask-position',`${mask.x}px ${mask.y}px`);
      layer.style.setProperty('--subject-mask-size',`${mask.width}px ${mask.height}px`);
    }
    const observer=new ResizeObserver(align);
    observer.observe(layer);
    observer.observe(portrait);
    align();

    const image=new Image();
    const show=()=>layer.setAttribute('data-mask-ready','');
    image.addEventListener('load',show);
    image.src=portraitMask;
    if(image.complete&&image.naturalWidth)show();

    return ()=>{
      observer.disconnect();
      image.removeEventListener('load',show);
    };
  },[]);

  return <div ref={surface} className="hero-atmosphere" aria-hidden="true">
    <div className="hero-scan-beam"/>
    <span className="reticle reticle-top">+</span><span className="reticle reticle-bottom">+</span>

  </div>;
}

export function ContactTitle(){
  const heading=useRef<HTMLHeadingElement>(null);
  const probe=useRef<HTMLSpanElement>(null);
  const word=useRef<HTMLElement>(null);

  useLayoutEffect(()=>{
    const title=heading.current!, reference=probe.current!, line=word.current!;
    let live=true;
    function fit(){
      if(!live)return;
      const available=title.clientWidth;
      const width=reference.getBoundingClientRect().width;
      if(!available||!width)return;

      // The heading's animated tracking is inherited as a fixed length.
      const tracking=(parseFloat(getComputedStyle(reference).letterSpacing)||0)*reference.textContent!.length;
      const ink=width-tracking;
      const scale=ink>0?Math.min(1,Math.max(0,(available-1-tracking)/ink)):1;
      line.style.setProperty('--contact-fit',`${scale*100}%`);
    }
    const observer=new ResizeObserver(fit);
    observer.observe(title);
    observer.observe(reference);
    fit();
    void document.fonts?.ready.then(fit);
    return ()=>{live=false;observer.disconnect()};
  },[]);

  return <h2 ref={heading} className="contact-title">
    Let’s build<br/> something
    <span className="contact-word-row">
      <em ref={word} className="contact-word">extraordinary.</em>
      <span className="contact-probe-holder" aria-hidden="true"><span ref={probe} className="contact-word-probe">extraordinary.</span></span>
    </span>
  </h2>;
}
