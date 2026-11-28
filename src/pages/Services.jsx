import {useState} from 'react'
import {ArrowUpRight,Plus,Search,Check} from 'lucide-react'
import {services} from '../lib/content.js'
import {Button,GlassCard,Marquee,SectionHeading} from '../ui/Shared.jsx'
import {ContactBand} from '../components/Layout.jsx'
const signs={
 'engine-diagnostics':['An engine warning light stays on','Hesitation or an uneven idle'],
 'routine-maintenance':['An oil or filter service is due','Your service history is incomplete'],
 'brake-service':['A new squeal or vibration when braking','A change in brake pedal feel'],
 'battery-starting':['The engine cranks slowly','Starting is inconsistent'],
 'suspension-steering':['Knocks over bumps or uneven tyre wear','The steering feels different'],
 'engine-overhauling':['Persistent oil consumption or loss of power','A deeper fault remains after initial checks'],
 'throttle-injectors':['Uneven idling or hesitation on acceleration','An unexplained change in fuel use'],
 'catalytic-converter':['An emissions-related warning light','Reduced power or an unusual exhaust noise'],
}
export function Services(){
 const [selected,setSelected]=useState(''),[filter,setFilter]=useState('All services'),[query,setQuery]=useState('')
 const list=services.filter(s=>(filter==='All services'||filter===s.category)&&`${s.name} ${s.label} ${s.description}`.toLowerCase().includes(query.trim().toLowerCase()))
 const tilt=e=>{if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const el=e.currentTarget,r=el.getBoundingClientRect();el.style.setProperty('--tilt',`${((e.clientX-r.left)/r.width-.5)*1.4}deg`)}
 return <div className="ui-page"><SectionHeading hero label="01 / Service directory" title="Care for every" accent="system." description="From a warning light to a deeper repair, find the right starting point for your car." image="engine" caption="FIG. 01 / ENGINE STUDY"/><Marquee items={['Inspect first','Diagnose with evidence','Explain the work','Repair with purpose']}/>
 <section className="container ui-directory" aria-label="Service directory"><div className="directory-tools"><div className="filter-group" aria-label="Filter services">{['All services','Diagnostics','Maintenance','Repair'].map(f=><button className={f===filter?'selected':''} aria-pressed={filter===f} key={f} onClick={()=>setFilter(f)}>{f}</button>)}</div><label className="search-box"><Search size={15}/><input aria-label="Search services" placeholder="Search services" value={query} onChange={e=>setQuery(e.target.value)}/></label></div><div className="ui-directory-index"><span aria-live="polite">{String(list.length).padStart(2,'0')} SYSTEMS</span><span>SELECT TO INSPECT <Plus size={11}/></span></div>
 <div className="ui-service-list">{list.map(s=>{const active=selected===s.id,n=services.indexOf(s)+1;return <GlassCard key={s.id} className={`ui-service ${active?'is-open':''}`} onPointerMove={tilt} onPointerLeave={e=>e.currentTarget.style.setProperty('--tilt','0deg')}><h2><button id={`toggle-${s.id}`} aria-expanded={active} aria-controls={`panel-${s.id}`} onClick={()=>setSelected(active?'':s.id)} className="ui-service-toggle"><span className="ui-number">0{n}</span><span className="ui-system-icon"><s.icon size={24} strokeWidth={1.4}/></span><span className="ui-service-name"><small>{s.label}</small><strong>{s.name}</strong></span><Plus className="ui-expand" size={21}/></button></h2><div id={`panel-${s.id}`} role="region" aria-labelledby={`toggle-${s.id}`} hidden={!active} className="ui-service-body"><p>{s.detail}</p><div className="ui-inspections"><div><h3>What we inspect</h3><ul>{s.checks.map(t=><li key={t}><Check size={13}/>{t}</li>)}</ul></div><div><h3>Signs you need it</h3><ul>{signs[s.id].map(t=><li key={t}><span className="gold-dot"/>{t}</li>)}</ul></div></div><Button to={`/contact/?service=${s.id}`}>Discuss this service <ArrowUpRight size={15}/></Button></div></GlassCard>})}</div>
 {!list.length&&<div className="empty-state"><Search size={24}/><h3>No matching services</h3><Button variant="outline" onClick={()=>{setQuery('');setFilter('All services')}}>Clear filters</Button></div>}</section><ContactBand/></div>
}
