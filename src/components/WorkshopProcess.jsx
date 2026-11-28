import {useLayoutEffect,useRef,useState} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ChevronLeft,ChevronRight,ScanLine,Activity,Wrench,CheckCheck} from 'lucide-react'
import {Kicker} from './Layout.jsx'
import {assembly as cfg} from '../scene/assembly.config.js'
const steps=[
  ['Inspect','Listen before lifting the bonnet.','Tell us what you noticed. We check the vehicle and its service history.',ScanLine],
  ['Diagnose','Find the cause, not just the code.','Targeted checks and scanning help us narrow down the problem.',Activity],
  ['Repair','Agree on the work first.','We explain what needs attention and carry out the work you approve.',Wrench],
  ['Deliver','Know what comes next.','We check the result and talk you through the work and future maintenance.',CheckCheck],
]
export function WorkshopProcess({bridge}){
  const section=useRef(null),rail=useRef(null),windowRef=useRef(null),trigger=useRef(null),[step,setStep]=useState(0)
  useLayoutEffect(()=>{
    gsap.registerPlugin(ScrollTrigger);const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const distance=()=>Math.max(0,rail.current.scrollWidth-windowRef.current.clientWidth)
      const tween=gsap.to(rail.current,{x:()=>-distance(),ease:'none',scrollTrigger:{trigger:section.current,start:'top top',end:()=>`+=${distance()}`,pin:true,scrub:cfg.showroom.processScrub,invalidateOnRefresh:true,onUpdate:s=>setStep(Math.round(s.progress*(steps.length-1)))}})
      trigger.current=tween.scrollTrigger;return()=>{trigger.current=null}
    });return()=>mm.revert()
  },[])
  function seek(i){const t=trigger.current;if(t){const y=t.start+(t.end-t.start)*i/(steps.length-1);if(bridge.current.jump)bridge.current.jump(y);else window.scrollTo({top:y,behavior:'instant'})}else{const box=windowRef.current;box.scrollTo({left:(box.scrollWidth-box.clientWidth)*i/(steps.length-1),behavior:'instant'});setStep(i)}}
  return <div className="ch-process-mount"><section ref={section} className="ch-process"><div className="container"><Kicker>02 / Workshop process</Kicker><div className="section-heading"><h2>Inspect first. Repair with purpose<span className="green-period">.</span></h2><div className="ch-pager"><button aria-label="Previous process step" disabled={step===0} onClick={()=>seek(step-1)}><ChevronLeft size={16}/></button><button aria-label="Next process step" disabled={step===steps.length-1} onClick={()=>seek(step+1)}><ChevronRight size={16}/></button></div></div>
    <div className="process-window" ref={windowRef} onScroll={()=>{if(!trigger.current){const b=windowRef.current;setStep(Math.round(b.scrollLeft/Math.max(1,b.scrollWidth-b.clientWidth)*3))}}}><ol ref={rail} className="process-rail">{steps.map(([name,title,copy,Icon],i)=><li key={name}><div className="process-meta"><span className="micro">WORK ORDER / 0{i+1}</span><Icon size={22} strokeWidth={1.4}/></div><strong className="process-numeral">0{i+1}</strong><span className="process-label">{name.toUpperCase()}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol></div><div className="process-index"><span className="micro">STEP 0{step+1} / 04</span><div>{steps.map(([s],i)=><i key={s} className={i<=step?'lit':''}/>)}</div></div>
  </div></section></div>
}
