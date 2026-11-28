import {useEffect, useRef} from 'react';
import {portraitMask, projectPortraitMask} from './hero-effects';

const colors=['#ff8443','#ffc36c','#f14739'];
const random=(min:number,max:number)=>min+Math.random()*(max-min);
const limit=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));

function makeParticles(){
  return Array.from({length:30},(_,index)=>({
    side:index%2,
    color:index%colors.length,
    near:index%4<2,
    lane:((Math.floor(index/2)*7)%15+random(.2,.8))/15,
    phase:Math.random(),
    size:random(1,3),
    duration:random(7,15),
    rise:random(38,90),
    drift:random(-28,28),
    gap:random(.26,.91),
    brightness:random(.58,.96),
    trail:index%5===0,
  }));
}

function makeGlow(color:string){
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=24;
  const ctx=sprite.getContext('2d')!;
  const gradient=ctx.createRadialGradient(12,12,0,12,12,12);
  gradient.addColorStop(0,color);
  gradient.addColorStop(.32,`${color}80`);
  gradient.addColorStop(1,`${color}00`);
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,24,24);
  return sprite;
}

export function HeroParticles({reducedMotion}:{reducedMotion:boolean}){
  const output=useRef<HTMLCanvasElement>(null);

  useEffect(()=>{
    const canvas=output.current!;
    const visual=canvas.parentElement!;
    const portrait=visual.querySelector<HTMLElement>('.portrait');
    const hero=visual.closest<HTMLElement>('.hero');
    const ctx=canvas.getContext('2d');
    if(!portrait||!hero||!ctx)return;

    const particles=makeParticles();
    const glows=colors.map(makeGlow);
    const image=new Image();
    let mask:ReturnType<typeof projectPortraitMask>|undefined;
    let edges:Array<{left:number;right:number}>= [];
    let width=0,height=0,dpr=1;
    let frame=0,last=0,elapsed=0,mouseX=0,mouseY=0,visible=true;
    let loaded=false;

    const draw=()=>{
      if(!mask||!loaded||!width||!height)return;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,width,height);
      const count=reducedMotion?8:width<580?12:20;

      for(let index=0;index<count;index++){
        const particle=particles[index];
        // Sample across the full vertical range on both desktop and mobile.
        const phase=reducedMotion?.48:(particle.phase+elapsed/particle.duration)%1;
        const depth=particle.near?1:.4;
        const y=height*(.19+.76*particle.lane)-particle.rise*phase+mouseY*depth;
        if(y<7||y>height-7)continue;

        const row=edges[limit(Math.round((y-mask.y)/mask.height*(edges.length-1)),0,edges.length-1)];
        const edge=particle.side?mask.x+row.right*mask.width:mask.x+row.left*mask.width;
        const room=particle.side?width-edge:edge;
        const gap=limit(room*particle.gap,9,particle.near?95:128);
        const x=limit(edge+(particle.side?gap:-gap)+particle.drift*(phase-.5)+mouseX*depth,6,width-6);
        const fade=Math.min(1,phase/.18,(1-phase)/.24);
        const alpha=particle.brightness*fade*(reducedMotion?.65:1);
        const glow=particle.size+3.5;
        const color=colors[particle.color];

        ctx.globalAlpha=alpha*.6;
        ctx.drawImage(glows[particle.color],x-glow,y-glow,glow*2,glow*2);
        if(particle.trail){
          ctx.globalAlpha=alpha*.32;
          ctx.strokeStyle=color;
          ctx.lineWidth=.75;
          ctx.beginPath();
          ctx.moveTo(x-particle.drift*.085,y+particle.rise*.075);
          ctx.lineTo(x,y);
          ctx.stroke();
        }
        ctx.globalAlpha=alpha;
        ctx.fillStyle=color;
        ctx.beginPath();
        ctx.arc(x,y,particle.size*.5,0,Math.PI*2);
        ctx.fill();
      }

      // Clear any particle, glow, or trail that crosses either portrait silhouette.
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='destination-out';
      ctx.drawImage(image,mask.x,mask.y,mask.width,mask.height);
      ctx.globalCompositeOperation='source-over';
    };

    function tick(now:number){
      frame=0;
      if(!visible||document.hidden||reducedMotion)return;
      if(!last||now-last>=31){
        elapsed+=last?Math.min(now-last,70)/1000:0;
        last=now;
        mouseX+=((parseFloat(hero!.style.getPropertyValue('--hero-x'))||0)-mouseX)*.09;
        mouseY+=((parseFloat(hero!.style.getPropertyValue('--hero-y'))||0)-mouseY)*.09;
        draw();
      }
      frame=requestAnimationFrame(tick);
    }

    const wake=()=>{
      if(loaded&&visible&&!document.hidden&&!reducedMotion&&!frame){
        last=0;
        frame=requestAnimationFrame(tick);
      }
    };
    const resize=()=>{
      const stage=canvas.getBoundingClientRect();
      if(!stage.width||!stage.height)return;
      width=stage.width;
      height=stage.height;
      dpr=Math.min(window.devicePixelRatio||1,(navigator.hardwareConcurrency||8)<6?1:1.25);
      canvas.width=Math.round(width*dpr);
      canvas.height=Math.round(height*dpr);
      mask=projectPortraitMask(stage,portrait.getBoundingClientRect());
      draw();
    };
    const load=()=>{
      const sample=document.createElement('canvas');
      const sw=sample.width=166,sh=sample.height=218;
      const pixels=sample.getContext('2d',{willReadFrequently:true});
      if(!pixels)return;
      pixels.drawImage(image,0,0,sw,sh);
      const {data}=pixels.getImageData(0,0,sw,sh);
      edges=Array.from({length:sh},(_,row)=>{
        let left=sw,right=-1;
        for(let col=0;col<sw;col++){
          if(data[(row*sw+col)*4+3]>32){
            left=Math.min(left,col);
            right=Math.max(right,col);
          }
        }
        return right<0?{left:.28,right:.72}:{left:left/sw,right:(right+1)/sw};
      });
      loaded=true;
      resize();
      wake();
    };

    const sizeObserver=new ResizeObserver(resize);
    sizeObserver.observe(visual);
    sizeObserver.observe(portrait);
    const viewportObserver=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)wake();
      else if(frame){cancelAnimationFrame(frame);frame=0;}
    });
    viewportObserver.observe(visual);
    document.addEventListener('visibilitychange',wake);
    image.addEventListener('load',load);
    image.src=portraitMask;
    return ()=>{
      image.removeEventListener('load',load);
      sizeObserver.disconnect();
      viewportObserver.disconnect();
      document.removeEventListener('visibilitychange',wake);
      cancelAnimationFrame(frame);
    };
  },[reducedMotion]);

  return <canvas ref={output} className="hero-particles" aria-hidden="true"/>;
}
