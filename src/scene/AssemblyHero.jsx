import { useRef } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Box, ChevronLeft, ChevronRight, Orbit, Mouse } from 'lucide-react'
import { Link } from '../navigation.jsx'
import { assembly as cfg, stageAt } from './assembly.config.js'
import { useAssembly } from './useAssembly.js'

const number=n=>String(n).padStart(2,'0')
export function AssemblyHero({bridge}){
  const shell=useRef(null),host=useRef(null)
  const {mode,progress,seek,jumpTo}=useAssembly(shell,host,bridge),index=stageAt(progress),live=mode==='live',staticView=mode!=='loading'&&!live
  const skip=()=>{const next=document.querySelector('.services-preview');if(!next)return;next.setAttribute('tabindex','-1');next.focus({preventScroll:true});jumpTo(next)}
  return <div className="assembly-mount"><section ref={shell} className="assembly-shell" aria-label="Interactive automotive assembly" data-mode={mode}>
    <div className="assembly-wrap container">
      <div className="scene-topline"><span><i className="signal"/>SAHIWAL, PAKISTAN</span><span className="live-status"><i/>{live?'WEBGL STUDIO':staticView?'STUDIO STILL':'STUDIO INITIALISING'}<b>/</b> EXP. 001</span></div>
      <div className="assembly-main">
        <div className="assembly-copy"><div className="lab-label"><i/> THE ASSEMBLY EXPERIENCE</div>
          <h1>Precision.<br/><span>Part by part.</span></h1>
          <p>Diagnostic-first automotive care, from the engine out.<br className="copy-break"/> Your independent workshop in Sahiwal.</p>
          <div className="assembly-actions"><Link className="btn dark" to="/contact/">Request a service <ArrowUpRight size={16}/></Link><Link className="quiet-link" to="/services/">Our services <ArrowRight size={15}/></Link></div>
        </div>
        <div className="engine-bay">
          <div className="bay-grid" aria-hidden="true"/><div className="scan-ring" aria-hidden="true"/>
          <div className="engine-platform" aria-hidden="true"><i/><b/></div>
          <div className="engine-host" ref={host} role="img" aria-label={`${live?'3D':'Still'} vehicle study: ${cfg.stages[index].title}`}>
            {mode!=='live'&&<img className="engine-poster" src={index===0?cfg.poster:cfg.stillPattern.replace('{stage}',number(index+1))} alt="" fetchPriority="high"/>}
          </div>
          <span className="engine-tag"><i/> {index===0?'POWERTRAIN UNIT':cfg.stages[index].title.toUpperCase()}</span>
          <div className="bay-readout"><span className="axis-cross">⌖</span> FIG. {number(index+1)} <b>/</b> COMPONENT STUDY</div>
        </div>
      </div>
      <div className="assembly-console">
        <div className="console-heading"><div className="console-icon"><Box size={22} strokeWidth={1.4}/></div><div><div className="micro">ASSEMBLY SEQUENCE</div><strong>{number(index+1)} <i>/</i> {cfg.stages[index].title}</strong></div></div>
        <div className="sequence-steps" aria-label="Assembly stages">{cfg.stages.map((s,i)=><button type="button" key={s.name} className={i===index?'current':i<index?'passed':''} disabled={mode==='loading'} aria-label={`Show stage ${i+1}: ${s.title}`} aria-current={i===index?'step':undefined} onClick={()=>seek(i)}><i/><span>{number(i+1)}</span><b>{s.name}</b></button>)}</div>
        <div className="sequence-arrows"><button type="button" disabled={mode==='loading'||index===0} aria-label="Previous assembly stage" onClick={()=>seek(Math.max(0,index-1))}><ChevronLeft size={16}/></button><button type="button" disabled={mode==='loading'||progress>=.999} aria-label="Next assembly stage" onClick={()=>seek(Math.min(cfg.stages.length-1,index+1))}><ChevronRight size={16}/></button></div>
      </div>
      <div className="scene-foot"><span><Mouse size={14}/>{staticView?(mode==='reduced'?'REDUCED MOTION · STILL VIEW':'STILL VIEW · SELECT A STAGE'):'SCROLL TO ASSEMBLE'}<ArrowDown size={11}/></span><button onClick={skip}>Skip to services <ArrowRight size={12}/></button><span className="orbit-readout"><Orbit size={14}/> {Math.round(progress*360)}° <b>/</b> 360° ORBIT</span></div>
    </div>
  </section></div>
}
