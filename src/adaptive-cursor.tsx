import {useEffect, useRef} from 'react';
import './adaptive-cursor.css';

type Point = {x:number;y:number};
type Sample = Point & {at:number};
type Mode = 'energy'|'target'|'brackets';

const trailLife=128;
const interactive='a[href],button:not([disabled]),summary,[role="button"],[data-cursor]:not(.portrait)';
const nativePointer='input,textarea,select,video,iframe,[contenteditable="true"],dialog[open],[aria-modal=true]';
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
const distance=(from:Point,to:Point)=>Math.hypot(to.x-from.x,to.y-from.y);

function strokeCurve(ctx:CanvasRenderingContext2D,points:Point[]){
  ctx.beginPath();
  ctx.moveTo(points[0].x,points[0].y);
  for(let index=1;index<points.length-1;index++){
    const point=points[index],next=points[index+1];
    ctx.quadraticCurveTo(point.x,point.y,(point.x+next.x)/2,(point.y+next.y)/2);
  }
  const end=points.at(-1)!;
  ctx.lineTo(end.x,end.y);
  ctx.stroke();
}

export function AdaptiveCursor(){
  const marker=useRef<HTMLDivElement>(null);
  const center=useRef<HTMLDivElement>(null);
  const surface=useRef<HTMLCanvasElement>(null);

  useEffect(()=>{
    const ring=marker.current!,dot=center.current!,canvas=surface.current!;
    const ctx=canvas.getContext('2d');
    const media=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const html=document.documentElement;
    let width=0,height=0,pixelRatio=1,frame=0,visible=false,last=0,pressed=-Infinity;
    let raw:Point={x:0,y:0},position={...raw},attraction={x:0,y:0};
    let speed=0,trailIntensity=1;
    let mode:Mode='energy';
    let trail:Sample[]=[];
    let ripples:Sample[]=[];
    let portraitBounds:DOMRect|undefined;
    let paintPending=false;

    function resize(){
      if(!media.matches||!ctx)return;
      width=window.innerWidth;
      height=window.innerHeight;
      const cores=navigator.hardwareConcurrency||8;
      pixelRatio=Math.min(window.devicePixelRatio||1,cores<6?1:1.25);
      canvas.width=Math.round(width*pixelRatio);
      canvas.height=Math.round(height*pixelRatio);
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      updatePortraitBounds();
    }
    function updatePortraitBounds(){
      portraitBounds=document.querySelector('.portrait')?.getBoundingClientRect();
    }

    function renderLiquid(now:number){
      if(!ctx)return;
      ctx.clearRect(0,0,width,height);
      const recent=trail.filter(point=>now-point.at<trailLife);
      trail=recent;
      ripples=ripples.filter(point=>now-point.at<380);
      if(recent.length<2&&!ripples.length)return;

      ctx.save();
      if(portraitBounds){
        // Keep the decorative canvas outside the entire portrait, including the feathered reveal.
        ctx.beginPath();
        ctx.rect(0,0,width,height);
        ctx.rect(portraitBounds.left,portraitBounds.top,portraitBounds.width,portraitBounds.height);
        ctx.clip('evenodd');
      }
      const head=recent.at(-1);
      if(head&&recent.length>1){
        const fade=clamp(1-(now-head.at)/trailLife,0,1);
        const reach=24+speed*43;
        const path:Point[]=[head];
        let used=0;
        for(let index=recent.length-2;index>=0&&used<reach;index--){
          const point=recent[index],previous=path.at(-1)!;
          const length=distance(point,previous);
          if(length<.3)continue;
          const fraction=Math.min(1,(reach-used)/length);
          path.push({x:previous.x+(point.x-previous.x)*fraction,y:previous.y+(point.y-previous.y)*fraction});
          used+=length;
        }
        if(path.length>1){
          const tail=path.at(-1)!;
          const paint=ctx.createLinearGradient(head.x,head.y,tail.x,tail.y);
          paint.addColorStop(0,'#ffd393a8');
          paint.addColorStop(.22,'#ff782f91');
          paint.addColorStop(.65,'#f0482470');
          paint.addColorStop(1,'#b91b1700');
          const pressure=clamp(1-(now-pressed)/170,0,1);
          const thickness=1.15+speed*1.45+pressure*.5;
          const intensity=fade*trailIntensity*(.31+speed*.48);
          ctx.strokeStyle=paint;
          ctx.lineCap=ctx.lineJoin='round';
          ctx.globalAlpha=intensity*.25;
          ctx.lineWidth=thickness+5;
          ctx.shadowColor='#ff4f1b';
          ctx.shadowBlur=6;
          strokeCurve(ctx,path);
          ctx.globalAlpha=intensity;
          ctx.lineWidth=thickness;
          ctx.shadowBlur=0;
          strokeCurve(ctx,path);
        }
      }
      for(const ripple of ripples){
        const progress=(now-ripple.at)/380;
        ctx.globalAlpha=(1-progress)**2*.63;
        ctx.strokeStyle='#ff823e';
        ctx.lineWidth=1.05;
        ctx.beginPath();
        ctx.arc(ripple.x,ripple.y,5+19*(1-(1-progress)**2),0,Math.PI*2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function step(now:number){
      frame=0;
      if(!visible)return;
      const delta=Math.min(now-(last||now-16),50);
      last=now;
      const target={x:raw.x+attraction.x,y:raw.y+attraction.y};
      const blend=mode==='target'?1:1-Math.exp(-delta/33);
      const trailTarget=mode==='target'?.16:1;
      trailIntensity+=(trailTarget-trailIntensity)*(1-Math.exp(-delta/40));
      position.x+=(target.x-position.x)*blend;
      position.y+=(target.y-position.y)*blend;
      ring.style.transform=`translate3d(${position.x}px,${position.y}px,0)`;
      dot.style.transform=`translate3d(${raw.x}px,${raw.y}px,0)`;
      if(trail.length||ripples.length||paintPending){
        renderLiquid(now);
        paintPending=trail.length>1||ripples.length>0;
      }
      if(distance(position,target)>.15||paintPending)wake();
    }
    function wake(){
      if(!frame)frame=requestAnimationFrame(step);
    }
    function hide(){
      visible=false;
      last=0;
      trail=[];
      speed=0;
      trailIntensity=1;
      ripples=[];
      paintPending=false;
      cancelAnimationFrame(frame);
      frame=0;
      html.classList.remove('adaptive-pointer');
      ring.removeAttribute('data-visible');
      dot.removeAttribute('data-visible');
      ctx?.clearRect(0,0,width,height);
    }
    function positionFromEvent(event:PointerEvent, target:EventTarget|null=event.target){
      if(!media.matches||event.pointerType!=='mouse'){hide();return}
      const element=target instanceof Element?target:null;
      if(!element||element.closest(nativePointer)){hide();return}
      const portrait=element.closest('.portrait');
      const control=portrait?null:element.closest<HTMLElement>(interactive);
      const nextMode:Mode=portrait?'target':control?'brackets':'energy';
      raw={x:event.clientX,y:event.clientY};

      if(!visible){
        if(!width)resize();
        position={...raw};
        updatePortraitBounds();
        visible=true;
        html.classList.add('adaptive-pointer');
        ring.setAttribute('data-visible','');
        dot.setAttribute('data-visible','');
      }
      if(nextMode!==mode){
        mode=nextMode;
        ring.dataset.mode=mode;
        dot.dataset.mode=mode;
      }
      if(control){
        const bounds=control.getBoundingClientRect();
        attraction={
          x:clamp((bounds.left+bounds.width/2-raw.x)*.12,-4,4),
          y:clamp((bounds.top+bounds.height/2-raw.y)*.12,-4,4),
        };
        ring.style.setProperty('--bracket-width',`${clamp(bounds.width*.39,28,44)}px`);
        ring.style.setProperty('--bracket-height',`${clamp(bounds.height*.74,25,36)}px`);
      }else attraction={x:0,y:0};
      const tail=trail.at(-1);
      const now=performance.now();
      if(!tail||distance(tail,raw)>=.65){
        const elapsed=tail?now-tail.at:Infinity;
        if(tail&&elapsed<trailLife){
          const measured=clamp(distance(tail,raw)/Math.max(8,elapsed)/1.2,0,1);
          speed+= (measured-speed)*.46;
        }else speed=0;
        trail.push({...raw,at:now});
        if(trail.length>20)trail.shift();
      }
      wake();
    }
    function click(event:PointerEvent){
      if(!visible||event.pointerType!=='mouse'||event.button!==0)return;
      pressed=performance.now();
      if(mode!=='target')ripples=[...ripples.slice(-2),{x:event.clientX,y:event.clientY,at:pressed}];
      ring.firstElementChild?.animate([
        {scale:'1',offset:0},{scale:mode==='target'?'.93':'.8',offset:.27},{scale:'1',offset:1},
      ],{duration:235,easing:'cubic-bezier(.2,.66,.3,1)'});
      wake();
    }
    function onScroll(){
      if(!visible)return;
      updatePortraitBounds();
      // Scrolling can move a different interactive element under a stationary pointer.
      const target=document.elementFromPoint(raw.x,raw.y);
      if(target)positionFromEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:raw.x,clientY:raw.y}),target);
      else hide();
    }
    function onMediaChange(){
      hide();
      width=0;
      if(media.matches)resize();
    }

    resize();
    media.addEventListener('change',onMediaChange);
    window.addEventListener('pointermove',positionFromEvent,{passive:true});
    window.addEventListener('pointerdown',click,{passive:true});
    document.documentElement.addEventListener('pointerleave',hide);
    window.addEventListener('blur',hide);
    window.addEventListener('resize',resize);
    window.addEventListener('scroll',onScroll,{passive:true});
    document.addEventListener('visibilitychange',hide);
    return ()=>{
      hide();
      media.removeEventListener('change',onMediaChange);
      window.removeEventListener('pointermove',positionFromEvent);
      window.removeEventListener('pointerdown',click);
      document.documentElement.removeEventListener('pointerleave',hide);
      window.removeEventListener('blur',hide);
      window.removeEventListener('resize',resize);
      window.removeEventListener('scroll',onScroll);
      document.removeEventListener('visibilitychange',hide);
    };
  },[]);

  return <div className="adaptive-cursor-layer" aria-hidden="true">
    <canvas ref={surface} className="cursor-liquid"/>
    <div ref={marker} className="adaptive-ring" data-mode="energy">
      <div className="adaptive-shape">
        <i className="neon-ring"/><i className="target-ring"/><i className="target-ticks"/>
        <div className="cursor-brackets"><i/><i/><i/><i/></div>
      </div>
    </div>
    <div ref={center} className="cursor-dot" data-mode="energy"/>
  </div>;
}
