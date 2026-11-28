import {useEffect,useLayoutEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ScanLine,ShieldCheck,MapPin,Phone,MessageCircle,ArrowUpRight,Camera,Clock3} from 'lucide-react'
import {Kicker} from './Layout.jsx'
import {address,mapLink,phone,tel,services} from '../lib/content.js'
import {assembly as cfg} from '../scene/assembly.config.js'
const whatsapp=`https://wa.me/92${phone.replace(/\D/g,'').slice(1)}?text=${encodeURIComponent('Hello CH Auto Workshop, I would like to discuss a service for my car.')}`
const values=[[ScanLine,'Diagnostic-first care','Checks before replacement.'],[ShieldCheck,'Safety-focused service','Brakes, steering and suspension deserve careful attention.'],[MapPin,'Locally grounded','An independent workshop in Sahiwal.']]
const photos=[['Workshop floor','workshop'],['Engine inspection','engine'],['Brake inspection','brakes']]
function Count({value}){
  const ref=useRef(null)
  useEffect(()=>{const el=ref.current,mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{let tween;const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;observer.disconnect();const state={n:0};tween=gsap.to(state,{n:value,duration:cfg.showroom.counterSeconds,ease:'power2.out',onUpdate:()=>{el.textContent=String(Math.round(state.n)).padStart(2,'0')}})});observer.observe(el);return()=>{observer.disconnect();tween?.kill();el.textContent=String(value).padStart(2,'0')}});return()=>mm.revert()},[value])
  return <strong ref={ref} aria-label={String(value)}>{String(value).padStart(2,'0')}</strong>
}
export function TrustBand(){return <section className="trust-section container"><Kicker>03 / Workshop standards</Kicker><h2>Less guessing. <em>More understanding.</em></h2><div className="trust-values">{values.map(([Icon,title,copy])=><article key={title}><Icon size={23} strokeWidth={1.4}/><h3>{title}</h3><p>{copy}</p></article>)}</div><div className="trust-metrics"><div><Count value={services.length}/><span>Service areas</span></div><div><Count value={4}/><span>Process steps</span></div><div><strong>—</strong><span>Years in operation<small>Not provided by owner</small></span></div></div></section>}
export function WorkshopGallery({horizontal=false}){
  const section=useRef(null),viewport=useRef(null),rail=useRef(null),pin=useRef(null)
  useLayoutEffect(()=>{
    if(!horizontal)return
    gsap.registerPlugin(ScrollTrigger)
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const travel=()=>Math.max(1,rail.current.scrollWidth-viewport.current.clientWidth)
      viewport.current.scrollLeft=0
      const animation=gsap.to(rail.current,{x:()=>-travel(),ease:'none',scrollTrigger:{trigger:section.current,start:'top top',end:()=>`+=${travel()}`,pin:true,scrub:cfg.showroom.processScrub,invalidateOnRefresh:true}})
      pin.current=animation.scrollTrigger
      return()=>{pin.current=null}
    })
    return()=>media.revert()
  },[horizontal])
  function keyPan(e){
    if(!horizontal||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault();const t=pin.current,el=viewport.current,max=Math.max(1,rail.current.scrollWidth-el.clientWidth),p=t?t.progress:el.scrollLeft/max
    const next=e.key==='Home'?0:e.key==='End'?1:Math.max(0,Math.min(1,p+(e.key==='ArrowRight'?1:-1)/(photos.length-1)))
    if(t)window.scrollTo({top:t.start+(t.end-t.start)*next,behavior:'instant'});else el.scrollTo({left:max*next,behavior:'instant'})
  }
  const gallery=<section ref={section} className={`ch-gallery container${horizontal?' ui-gallery-pin':''}`}><Kicker>04 / Workshop journal</Kicker><div className="section-heading"><h2>Workshop gallery<span className="green-period">.</span></h2><span className="micro">FIELD NOTES / 001—003</span></div><p className="ch-lead">Spaces for photographs from our workshop. Reference images are shown until the workshop supplies its own.</p><div ref={viewport} className={horizontal?'ui-gallery-window':undefined} tabIndex={horizontal?0:undefined} role={horizontal?'region':undefined} aria-label={horizontal?'Workshop gallery. Use the left and right arrow keys to browse photographs.':undefined} onKeyDown={horizontal?keyPan:undefined}><div ref={rail} className="gallery-masonry">{photos.map(([title,img],i)=><figure key={title}><img loading="lazy" decoding="async" src={`/images/${img}.webp`} alt={`Reference photograph: ${title.toLowerCase()}, not a photograph of CH Auto Workshop`}/><span className="gallery-index">FIG. 0{i+1}</span><figcaption><span><Camera size={12}/> PHOTO PLACEHOLDER</span><strong>{title}</strong></figcaption></figure>)}</div></div></section>
  return horizontal?<div className="ui-gallery-mount">{gallery}</div>:gallery
}
function ContactButtons(){return <><a className="btn dark" href={tel}><Phone size={15}/>Call workshop</a><a className="btn outline" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16}/>WhatsApp <ArrowUpRight size={13}/></a></>}
export function HomeContact(){return <><section className="ch-final"><div className="container"><div><Kicker>05 / Get in touch</Kicker><h2>Need a mechanic,<br/><em>not a maze?</em></h2><p>Tell us what your car is doing. We’ll help you find the next step.</p></div><div className="ch-final-actions"><ContactButtons/></div></div></section><section className="ch-contact-strip container" aria-label="Workshop contact details"><a href={tel}><Phone size={17}/><span><small>DIRECT LINE</small>{phone}</span></a><a href={mapLink} target="_blank" rel="noreferrer"><MapPin size={18}/><span><small>LOCATION</small>{address}</span><ArrowUpRight size={13}/></a><div><Clock3 size={18}/><span><small>VISITING</small>By appointment or enquiry</span></div></section><nav className="ch-mobile-contact" aria-label="Quick workshop contact"><ContactButtons/></nav></>}
