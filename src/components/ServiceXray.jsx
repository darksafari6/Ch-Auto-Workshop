import {useState} from 'react'
import {ArrowUpRight,Box,RotateCcw,ScanLine,Crosshair} from 'lucide-react'
import {Kicker} from './Layout.jsx'
import {Link} from '../navigation.jsx'
import {services} from '../lib/content.js'
import {assembly as cfg} from '../scene/assembly.config.js'
const num=n=>String(n).padStart(2,'0')
export function ServiceXray({bridge,onDetail}){
  const [id,setId]=useState(null),service=services.find(s=>s.id===id),system=cfg.showroom.systems[id]
  const select=key=>{if(bridge.current.selection===key)return;bridge.current.selection=key;setId(key);bridge.current.focus?.(key)}
  return <section className="services-preview xr-section container" aria-labelledby="xr-title"><Kicker>01 / Our expertise</Kicker>
    <div className="section-heading"><h2 id="xr-title">Service X-ray<span className="green-period">.</span></h2><Link className="text-link" to="/services/">View all services <ArrowUpRight size={15}/></Link></div>
    <p className="ch-lead">Explore the systems we service. Select a service to see where we look.</p>
    <div className="xr-layout"><div className="xr-list" aria-label="Workshop services">{services.map((s,i)=><button key={s.id} className={`xr-card ${s.id===id?'is-selected':''}`} aria-pressed={s.id===id} onFocus={()=>select(s.id)} onPointerEnter={e=>{if(e.pointerType==='mouse')select(s.id)}} onClick={()=>select(s.id)}><span className="xr-no">{num(i+1)}</span><s.icon size={21} strokeWidth={1.4}/><span><small>{s.label}</small><strong>{s.name}</strong></span><ArrowUpRight size={15}/></button>)}</div>
    <div className="xr-panel"><div className="xr-frame"><div className="xr-head micro"><span><i className="signal"/> SYSTEM EXPLORER</span><span>BMW M4 / 01</span></div>
      <div className="xr-viewport" ref={el=>{bridge.current.dock=el}} role="img" aria-label={service?`${service.name}: ${system.label}. Illustrative service location.`:'Assembled BMW M4 in the service showroom'}><div className="xr-fallback"><img loading="lazy" src="/images/assembly-stage-06.webp" alt=""/>{system&&<span className="xr-locator" style={{left:`${system.still[0]}%`,top:`${system.still[1]}%`}}><Crosshair size={24}/></span>}</div></div>
      <div className="xr-baseline"><span><ScanLine size={12}/> {system?'SYSTEM FOCUS':'VEHICLE OVERVIEW'}</span><span>ILLUSTRATIVE STUDY</span></div></div>
      <div className="xr-caption" aria-live="polite"><div className="xr-caption-top"><span className="micro">{service?`SVC / ${num(services.indexOf(service)+1)}`:'STUDIO / OVERVIEW'}</span>{service&&<button onClick={()=>select(null)} aria-label="Reset vehicle view"><RotateCcw size={12}/> Reset</button>}</div><h3>{system?.label||'One car. Connected systems.'}</h3><p>{service?.description||'Choose a service for a closer look at the part or system involved.'}</p>{service?<button className="text-link" onClick={()=>onDetail(service)}>Service details <ArrowUpRight size={14}/></button>:<span className="xr-ready"><Box size={13}/> Completed assembly</span>}</div>
    </div></div></section>
}
