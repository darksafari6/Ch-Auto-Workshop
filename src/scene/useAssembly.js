import { useLayoutEffect,useRef,useState } from 'react'
import { assembly as cfg, clamp, targetFor } from './assembly.config.js'
import { connectHandoff } from './handoff.js'

export function useAssembly(shell,host,bridge){
  const [mode,setMode]=useState('loading'),[progress,setProgress]=useState(0),control=useRef(null)
  useLayoutEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let stop=()=>{}
    const start=()=>{
      stop();const abort=new AbortController();let trigger,studio,inertia,handoff,last=-1,cleanup=()=>{}
      const publish=p=>{const n=Math.round(p*1000);if(last!==n&&!abort.signal.aborted){last=n;setProgress(n/1000)}}
      const release=()=>{control.current=null;if(bridge)bridge.current.jump=null;cleanup();handoff?.();handoff=null;inertia?.dispose();trigger?.kill(true);abort.abort();studio?.dispose()}
      stop=release;setProgress(0)
      if(motion.matches){setMode('reduced');return}
      if(!cfg.enabled){setMode('disabled');return}
      setMode('loading')
      const run=async()=>{
        try {
          const [{mountStudio},{gsap},{ScrollTrigger},{connectScroll}]=await Promise.all([import('./studio.js'),import('gsap'),import('gsap/ScrollTrigger'),import('./smooth-scroll.js')]);if(abort.signal.aborted)return
          const fallback=()=>{if(!abort.signal.aborted){release();setMode('static');setProgress(0)}}
          studio=await mountStudio(host.current,abort.signal,publish,fallback);if(abort.signal.aborted)return
          gsap.registerPlugin(ScrollTrigger)
          inertia=connectScroll(gsap,ScrollTrigger)
          if(bridge)bridge.current.jump=inertia.jump
          const pinDistance=()=>{
            const screens=innerWidth<=cfg.viewport.mobile?cfg.scrollScreens.mobile:cfg.scrollScreens.desktop
            return `+=${Math.max(1,innerHeight*screens-shell.current.offsetHeight)}`
          }
          trigger=ScrollTrigger.create({trigger:shell.current,start:'top top',end:pinDistance,pin:true,scrub:cfg.scrub,animation:studio.timeline,anticipatePin:1,refreshPriority:2})
          if(bridge?.current.dock)handoff=connectHandoff({bridge,studio,trigger,host:host.current,shell:shell.current,ScrollTrigger})
          const seek=p=>{p=clamp(p);inertia.jump(trigger.start+p*(trigger.end-trigger.start));trigger.update();trigger.getTween()?.progress(1);studio.timeline.progress(p)}
          control.current={seek,jump:inertia.jump};setMode('live');ScrollTrigger.refresh();inertia.resize()
          const area=host.current;let pinch=null
          const distance=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)
          const begin=e=>{if(e.touches.length===2)pinch={distance:distance(e),progress:trigger.progress}}
          const move=e=>{if(e.touches.length!==2||!pinch)return;e.preventDefault();seek(pinch.progress+(distance(e)-pinch.distance)*cfg.zoomSensitivity)}
          const end=()=>{pinch=null}
          const wheel=e=>{if(e.ctrlKey){e.preventDefault();seek(trigger.progress-e.deltaY*cfg.zoomSensitivity)}}
          area.addEventListener('touchstart',begin,{passive:true});area.addEventListener('touchmove',move,{passive:false});area.addEventListener('touchend',end);area.addEventListener('touchcancel',end);area.addEventListener('wheel',wheel,{passive:false})
          cleanup=()=>{area.removeEventListener('touchstart',begin);area.removeEventListener('touchmove',move);area.removeEventListener('touchend',end);area.removeEventListener('touchcancel',end);area.removeEventListener('wheel',wheel)}
        }catch{if(!abort.signal.aborted){release();setMode('static');setProgress(0)}}
      };run()
    }
    start();motion.addEventListener('change',start)
    return()=>{motion.removeEventListener('change',start);stop()}
  },[shell,host,bridge])
  function seek(i){if(control.current)control.current.seek(targetFor(i));else if(mode!=='loading')setProgress(targetFor(i))}
  function jumpTo(element){if(control.current)control.current.jump(element);else element.scrollIntoView({behavior:'instant'})}
  return {mode,progress,seek,jumpTo}
}
