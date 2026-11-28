import React, {useEffect, useLayoutEffect, useRef} from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Phone, MessageCircle, ArrowUpRight, ScanSearch, ShieldCheck, MapPin } from 'lucide-react';
import { sceneConfig as config } from '../scene/assembly.config.js';
import {business} from '../site.config.js';
import './home-sections.css';

gsap.registerPlugin(ScrollTrigger);
const WHATSAPP='https://wa.me/923016105452';
const steps=[
  ['Inspect','We listen to the symptoms and check the vehicle.'],
  ['Diagnose','We use the inspection and available diagnostics to narrow the problem.'],
  ['Repair','We explain the work and carry out the agreed service.'],
  ['Deliver','We review what was done and discuss the next steps.'],
];

export function ProcessStrip() {
  const section=useRef(null), track=useRef(null), viewport=useRef(null);
  useLayoutEffect(()=>{
    const media=gsap.matchMedia();
    const trackNode=track.current, viewportNode=viewport.current;
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const distance=()=>Math.max(0,trackNode.scrollWidth-viewportNode.clientWidth);
      const tween=gsap.to(track.current,{x:()=>-distance(),ease:'none',scrollTrigger:{trigger:section.current,start:'top top',end:()=>`+=${distance()}`,pin:true,scrub:config.home.processScrub,invalidateOnRefresh:true}});
      ScrollTrigger.refresh();
      return()=>{tween.scrollTrigger?.kill();tween.kill();};
    });
    return()=>media.revert();
  },[]);
  return <div id="home-after-animation" className="process-shell" tabIndex="-1"><section className="home-process" ref={section} aria-labelledby="process-title"><div className="process-top"><div><span className="hud-label">02 / THE CH AUTO METHOD</span><h2 id="process-title">Inspect first.<br/><em>Repair with purpose.</em></h2></div><p>A clear process, from the first conversation to the final check.</p></div><div className="process-viewport" ref={viewport}><div className="process-track" ref={track}>{steps.map(([title,copy],index)=><article className="process-card" key={title}><span className="process-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><div><span className="hud-label">THE PROCESS / {String(index+1).padStart(2,'0')}</span><h3>{title}</h3><p>{copy}</p></div><span className="process-end">↗</span></article>)}</div></div></section></div>;
}

function TrustBand() {
  const section=useRef(null), count=useRef(null);
  useEffect(()=>{
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const state={value:0};
      const trigger=ScrollTrigger.create({trigger:section.current,start:'top 85%',once:true,onEnter:()=>gsap.to(state,{value:8,duration:config.home.counterDuration,ease:'power2.out',onUpdate:()=>{if(count.current)count.current.textContent=String(Math.round(state.value)).padStart(2,'0');}})});
      return()=>{trigger.kill();gsap.killTweensOf(state);};
    });
    return()=>media.revert();
  },[]);
  return <section ref={section} className="trust-band" aria-labelledby="trust-title"><div className="trust-intro"><span className="hud-label">03 / WHAT MATTERS</span><h2 id="trust-title">Good work starts<br/><em>with good judgment.</em></h2><p>Clear explanations, practical checks and care for the roads of Sahiwal.</p></div><div className="trust-principles"><article><ScanSearch/><h3>Diagnostic-first</h3><p>Look for the cause before replacing parts.</p></article><article><ShieldCheck/><h3>Safety-focused</h3><p>Give critical systems the attention they deserve.</p></article><article><MapPin/><h3>Local workshop</h3><p>Automotive care rooted in Sahiwal.</p></article></div><div className="trust-stats"><div><strong ref={count} aria-hidden="true">08</strong><span>Service areas <span className="sr-only">8</span></span></div><div><strong>—</strong><span>Years in business<br/><small>Number to be confirmed</small></span></div><div><strong>—</strong><span>Vehicles serviced<br/><small>Number to be confirmed</small></span></div></div></section>;
}

export function WorkshopGallery() {
  return <section className="home-gallery" aria-labelledby="gallery-title"><div className="gallery-heading"><div><span className="hud-label">04 / INSIDE THE WORKSHOP</span><h2 id="gallery-title">Real work.<br/><em>Real workshop.</em></h2></div><p>Workshop photographs will be added here when available.</p></div><div className="gallery-grid">{config.home.gallery.map((item,index)=><figure key={index} className={`gallery-slot slot-${index+1}`}>{item.src ? <img src={item.src} alt={item.alt} loading="lazy" decoding="async"/> : <div className="gallery-placeholder" role="img" aria-label={item.alt}><span>PHOTO SLOT / {String(index+1).padStart(2,'0')}</span><strong>Workshop photo<br/>coming soon.</strong><i>+</i></div>}<figcaption>{item.src ? item.alt : 'Placeholder — real workshop photo to be supplied'}</figcaption></figure>)}</div></section>;
}

function FinalContact() {
  return <><section className="home-final"><div><span className="hud-label">05 / READY WHEN YOU ARE</span><h2>Need a mechanic,<br/><em>not a maze?</em></h2><p>Tell us what the vehicle is doing. We will help you choose the right next step.</p><div className="home-final-actions"><a href="tel:03016105452"><Phone size={18}/> Call 0301-6105452 <ArrowUpRight size={18}/></a><a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/> WhatsApp <ArrowUpRight size={18}/></a></div></div><div className="final-mark" aria-hidden="true">CH<span>AUTO WORKSHOP</span></div></section><div className="home-contact-strip"><div><span>CALL THE WORKSHOP</span><a href="tel:03016105452">0301-6105452 ↗</a></div><div><span>FIND US</span><p>{business.address || 'Sahiwal, Pakistan · Exact address to be confirmed'}</p></div><div><span>DIRECT MESSAGE</span><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div></div></>;
}

export function HomeSections(){return <><ProcessStrip/><TrustBand/><WorkshopGallery/><FinalContact/></>;}
export function MobileContactBar(){return <div className="mobile-contact-bar" aria-label="Quick contact"><a href="tel:03016105452"><Phone size={17}/> Call</a><a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp</a></div>;}
