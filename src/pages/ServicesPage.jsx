import React,{useEffect,useState} from 'react';
import {ArrowUpRight,Plus,Check} from 'lucide-react';
import {services,serviceSlug} from '../data/services.js';
import {serviceDetails} from '../data/service-details.js';
import {PageIntro,PageCTA} from './PageParts.jsx';
import {Button} from '../ui/Button.jsx';
import {Reveal} from '../ui/Reveal.jsx';
import {Marquee} from '../ui/Marquee.jsx';

const hashService=hash=>{try{return decodeURIComponent(hash.slice(1)) || null;}catch{return null;}};
export function ServicesPage({routeKey}) {
  const [open,setOpen]=useState(()=>hashService(location.hash));
  useEffect(()=>{setOpen(hashService(routeKey));},[routeKey]);
  const tilt=e=>{if(!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)return;const box=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--panel-x',`${((e.clientX-box.left)/box.width-.5)*4}deg`);e.currentTarget.style.setProperty('--panel-y',`${(.5-(e.clientY-box.top)/box.height)*4}deg`);};
  const reset=e=>{e.currentTarget.style.setProperty('--panel-x','0deg');e.currentTarget.style.setProperty('--panel-y','0deg');};
  return <><PageIntro kicker="01 / SERVICES" title={<>Service depth for <em>real-world driving.</em></>} lead="From a warning light to a full engine overhaul, explore the work CH Auto is built around — with clear explanations instead of a wall of jargon."/><Marquee items={['Diagnostics','Maintenance','Brakes','Steering','Engine care']}/><section className="services-section" aria-label="Workshop services"><div className="services-section__head"><span className="hud-label">EXPLORE THE SYSTEMS</span><span className="hud-label">08 / SERVICES</span></div><div className="service-accordion">{services.map(([name,description,Icon],i)=>{const slug=serviceSlug(name),details=serviceDetails[slug],isOpen=open===slug;return <article key={slug} id={slug} className={`service-panel glass-panel${isOpen?' is-open':''}`} onPointerMove={tilt} onPointerLeave={reset}><button className="service-panel__trigger" type="button" aria-expanded={isOpen} aria-controls={`${slug}-details`} onClick={()=>setOpen(isOpen?null:slug)}><span className="service-panel__index">{String(i+1).padStart(2,'0')}</span><span className="service-panel__icon"><Icon size={24}/></span><span className="service-panel__title"><small>SYSTEM / {String(i+1).padStart(2,'0')}</small><strong>{name}</strong><span>{description}</span></span><span className="service-panel__plus"><Plus/></span></button><div className="service-panel__details" id={`${slug}-details`} hidden={!isOpen}><div><span className="hud-label">WHAT WE INSPECT</span><ul>{details.inspect.map(item=><li key={item}><Check size={15}/>{item}</li>)}</ul></div><div><span className="hud-label">SIGNS YOU MAY NEED IT</span><ul>{details.signs.map(item=><li key={item}><span>↗</span>{item}</li>)}</ul></div><Button href={`/contact/?service=${encodeURIComponent(name)}`} variant="ghost">Discuss this service <ArrowUpRight size={16}/></Button></div></article>;})}</div><Reveal className="service-note"><span className="hud-label">NOT SURE WHERE TO START?</span><p>Describe the symptom. You do not need to know the technical name.</p><a href="tel:03016105452">Call 0301-6105452 ↗</a></Reveal></section><PageCTA title="Find the right next step."/></>;
}
