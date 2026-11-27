import {useLayoutEffect, useRef} from 'react';
import gsap from 'gsap';
import './cinematic.css';

export function CinematicPassage({direction}:{direction:'entry'|'exit'}){
  const passage=useRef<HTMLDivElement>(null);
  const entry=direction==='entry';

  useLayoutEffect(()=>{
    const root=passage.current!;
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const stage=root.querySelector<HTMLElement>('.passage-stage')!;
      const camera=root.querySelector('.passage-camera');
      const plane=root.querySelector('.passage-image');
      const frames=[...root.querySelectorAll('.passage-frame')];
      const panels=root.querySelectorAll('.passage-panel');
      const light=root.querySelector('.passage-light');
      const timeline=gsap.timeline({
        defaults:{ease:'none'},
        scrollTrigger:{
          trigger:root,
          start:'top 86%',
          end:()=>`bottom ${Math.round(stage.clientHeight*.22)}px`,
          scrub:.45,
          invalidateOnRefresh:true,
        },
      });

      if(entry){
        timeline
          .fromTo(camera,{z:-380,rotationY:-15,rotationX:9,xPercent:-8,yPercent:4},{z:85,rotationY:0,rotationX:0,xPercent:0,yPercent:0,duration:1},0)
          .fromTo(plane,{clipPath:'inset(26% 39% round 18px)',opacity:.35},{clipPath:'inset(0% round 0px)',opacity:.9,duration:.78},.1)
          .fromTo(frames,{z:index=>-110-index*145,scale:.76,opacity:.6},{z:index=>370-index*145,scale:1.19,opacity:0,stagger:.07,duration:.73},.18)
          .fromTo(panels,{xPercent:index=>index===0?-2:2},{xPercent:index=>index===0?-86:86,duration:.75},.23)
          .fromTo(light,{scaleX:.45,opacity:.2},{scaleX:1.3,opacity:.95,duration:.6},.28);
      }else{
        timeline
          .fromTo(camera,{z:110,rotationX:-10,rotationY:10,yPercent:-4},{z:-320,rotationX:0,rotationY:0,yPercent:4,duration:1},0)
          .fromTo(plane,{clipPath:'inset(2% round 0px)',opacity:.72},{clipPath:'inset(37% 22% round 9px)',opacity:.28,duration:.86},.04)
          .fromTo(frames,{z:index=>230-index*150,scale:1.18,opacity:0},{z:index=>-90-index*160,scale:.78,opacity:.65,stagger:.045,duration:.73},.07)
          .fromTo(panels,{xPercent:index=>index===0?-90:90},{xPercent:0,duration:.64},.34)
          .fromTo(light,{scaleX:1.3,opacity:.85},{scaleX:.4,opacity:.22,duration:.8},.17);
      }
    });
    return ()=>media.revert();
  },[entry]);

  return <div ref={passage} className={`cinematic-passage passage-${direction}`} aria-hidden="true">
    <div className="passage-stage">
      <div className="passage-camera">
        <div className="passage-image"/>
        <div className="passage-frame"/><div className="passage-frame"/><div className="passage-frame"/>
        <div className="passage-panel"/><div className="passage-panel"/>
      </div>
      <div className="passage-light"/>
    </div>
  </div>;
}
