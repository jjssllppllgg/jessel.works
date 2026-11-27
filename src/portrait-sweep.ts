import {useEffect,useRef,type RefObject} from 'react';

const scanDuration=6000;
const initialization=1000;
const sweepDuration=4000;
const landmarks=[0,.35,.48,.68,1];

function bodyProgress(progress:number){
  if(progress>=1)return 1;
  const segment=progress*(landmarks.length-1);
  const index=Math.floor(segment);
  const local=segment-index;
  return landmarks[index]+(landmarks[index+1]-landmarks[index])*local;
}

export function usePortraitSweep(layer:RefObject<HTMLDivElement|null>,full:boolean,reducedMotion:boolean,onRefresh:()=>void){
  const level=useRef(0);
  const busy=useRef(false);

  useEffect(()=>{
    const element=layer.current!;
    const target=full?1:0;
    const origin=level.current;
    let animation=0;

    function paint(progress:number,beam:number,pulse:number){
      level.current=progress;
      element.style.setProperty('--scan-mask',`${progress*106-3}%`);
      element.style.setProperty('--scan-beam-y',`${Math.max(3.6,Math.min(99.6,progress*106-3))}%`);
      element.style.setProperty('--scan-beam-opacity',String(beam));
      element.style.setProperty('--scan-pulse-opacity',String(pulse));
    }
    function done(){
      paint(target,0,0);
      element.dataset.scanState=full?'cybernetic':'human';
      busy.current=false;
      onRefresh();
    }
    if(reducedMotion||origin===target){
      done();
      return;
    }

    busy.current=true;
    element.dataset.scanState=full?'activating':'restoring';
    onRefresh();
    const started=performance.now();
    function tick(now:number){
      const time=Math.max(0,now-started);
      if(time>=scanDuration){done();return;}
      const fraction=Math.max(0,Math.min(1,(time-initialization)/sweepDuration));
      const travel=full?bodyProgress(fraction):1-bodyProgress(1-fraction);
      const progress=origin+(target-origin)*travel;
      const beam=time<initialization?Math.sin(Math.min(1,time/700)*Math.PI/2)*.74:
        time<5000?.92:Math.max(0,1-(time-5000)/220)*.92;
      const pulse=full&&time>=5000?Math.sin((time-5000)/1000*Math.PI)*.12:0;
      paint(progress,beam,pulse);
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(animation);
  },[layer,full,reducedMotion,onRefresh]);

  return busy;
}
