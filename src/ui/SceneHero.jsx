import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { CarScene } from '../scene/CarScene.js';
import ServiceXray from './ServiceXray.jsx';
import { sceneConfig as config } from '../scene/assembly.config.js';
import './scene-hero.css';

gsap.registerPlugin(ScrollTrigger);

export default function SceneHero() {
  const section = useRef(null), wrapper = useRef(null), stage = useRef(null), xray = useRef(null), mount = useRef(null), seek = useRef(() => {}), selectRef = useRef(() => {});
  const selectedRef = useRef(config.showroom.services[0]);
  const [build, setBuild] = useState({percent:0, chapter:0, log:[]});
  const [load, setLoad] = useState(null);
  const [failed, setFailed] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [reduced, setReduced] = useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [modelReady, setModelReady] = useState(false);
  const [selected, setSelected] = useState(selectedRef.current.slug);
  const [xrayStatus, setXrayStatus] = useState('Select a service to inspect the available model parts.');
  useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
  useLayoutEffect(() => {
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let scene, timeline, lenis, tick, observer, stageTween, showroomTrigger, disposed=false, lastKey='', visible=true, normalizer, sceneFailed=false;
    setModelReady(false); setFailed(false); setLoadError('');
    if (reduced) {
      setBuild({percent:0,chapter:0,log:[]});
      setXrayStatus('Static view: explore each service using the links below.');
      selectRef.current=service=>{if(service)setSelected(service.slug);};
      seek.current=value=>{const chapter=config.chapters.reduce((current,item,index)=>value>=item.start?index:current,0);setBuild({percent:Math.round(value*100),chapter,log:[]});};
      return()=>{seek.current=()=>{};selectRef.current=()=>{};};
    }
    const choose = service => {
      if (!service) return; selectedRef.current=service; setSelected(service.slug);
      if (!scene) { setXrayStatus('3D view unavailable. You can still explore every service.'); return; }
      if (!scene.showroomActive) return;
      if (!scene.model) { setXrayStatus('The 3D vehicle is still loading or unavailable.'); return; }
      const result=scene.showroom.select(service.parts);
      setXrayStatus(result.matched ? 'Matching parts highlighted in the model.' : 'These parts are not separately identifiable in this model.');
    };
    selectRef.current=choose;
    const enterShowroom = () => { if (scene) { if (motion.matches && stage.current) gsap.set(stage.current,{scale:config.showroom.scale,opacity:config.showroom.opacity,xPercent:innerWidth<=config.mobileBreakpoint ? config.showroom.mobileShift : config.showroom.desktopShift,yPercent:innerWidth<=config.mobileBreakpoint ? config.showroom.mobileShiftY : 0}); scene.showroom.enter(); choose(selectedRef.current); } };
    const leaveShowroom = () => { if (scene?.showroomActive) { if (motion.matches && stage.current) gsap.set(stage.current,{clearProps:'transform,opacity'}); scene.showroom.exit(); scene.setProgress(motion.matches ? 1 : timeline?.progress() ?? 1); } };
    const scrollToProgress = (value, immediate=false) => {
      if (!timeline?.scrollTrigger) { scene?.setProgress(value); return; }
      const trigger=timeline.scrollTrigger;
      const y=trigger.start+(trigger.end-trigger.start)*value;
      if (lenis) lenis.scrollTo(y,{immediate, duration:config.scroll.lenisDuration, force:true});
      else window.scrollTo({top:y,behavior:immediate?'instant':'smooth'});
      if (immediate) { trigger.update(); trigger.getTween()?.progress(1); timeline.progress(value); scene?.setProgress(value); }
    };
    seek.current = scrollToProgress;
    const cleanupMotion = () => {
      showroomTrigger?.kill(); showroomTrigger=null; stageTween?.scrollTrigger?.kill(); stageTween?.kill(); stageTween=null;
      if (stage.current) gsap.set(stage.current,{clearProps:'transform,opacity'});
      leaveShowroom();
      timeline?.scrollTrigger?.kill(); timeline?.kill(); timeline=null;
      if (tick) { gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500,33); } tick=null;
      lenis?.destroy(); lenis=null;
      if (normalizer) { ScrollTrigger.normalizeScroll(false); normalizer=null; }
    };
    const setupMotion = () => {
      cleanupMotion();
      {
      if (innerWidth<=config.mobileBreakpoint) normalizer=ScrollTrigger.normalizeScroll({allowNestedScroll:true});
      else {
        lenis=new Lenis({duration:config.scroll.lenisDuration, autoRaf:false});
        lenis.on('scroll', ScrollTrigger.update);
        tick=time=>lenis?.raf(time*1000);
        gsap.ticker.lagSmoothing(0);
        gsap.ticker.add(tick);
      }
      const state={progress:0};
      timeline=gsap.timeline({scrollTrigger:{trigger:section.current,start:'top top',end:()=>`+=${section.current.clientHeight*((innerWidth<=config.mobileBreakpoint ? config.scroll.mobileVh : config.scroll.desktopVh)/100-1)}`,pin:true,scrub:config.scroll.scrub,invalidateOnRefresh:true}});
      timeline.to(state,{progress:1,duration:1,ease:'none',onUpdate:()=>scene?.setProgress(state.progress)},0);
      stageTween=gsap.to(stage.current,{scale:config.showroom.scale,opacity:config.showroom.opacity,xPercent:()=>innerWidth<=config.mobileBreakpoint ? config.showroom.mobileShift : config.showroom.desktopShift,yPercent:()=>innerWidth<=config.mobileBreakpoint ? config.showroom.mobileShiftY : 0,ease:'none',scrollTrigger:{trigger:xray.current,start:'top bottom',end:'top top',scrub:config.showroom.transitionScrub,invalidateOnRefresh:true}});
      }
      showroomTrigger=ScrollTrigger.create({trigger:xray.current,start:'top 60%',end:'bottom top',onEnter:enterShowroom,onEnterBack:enterShowroom,onLeave:leaveShowroom,onLeaveBack:leaveShowroom});
      ScrollTrigger.refresh();
    };
    const onVisibility=()=>{if(visible && !document.hidden && !sceneFailed)scene?.start();else scene?.stop();};
    try {
      scene=new CarScene(mount.current,{
        onStatus:text=>{ if (/unavailable|no visible geometry|must be local/i.test(text) && !disposed) {sceneFailed=true;setLoadError('Vehicle model unavailable; showing the engine poster.');setFailed(true);setBuild({percent:0,chapter:0,log:[]});setXrayStatus('3D view unavailable. You can still explore every service.');cleanupMotion();scene?.dispose();scene=null;seek.current=()=>{};} },
        onProgress:value=>{ if (!disposed) setLoad(value); },
        onDebugSeek:value=>scrollToProgress(value,true),
        onModelReady:()=>{ if(!disposed)setModelReady(true); if(scene?.showroomActive) choose(selectedRef.current); },
        onBuild:(progress,log)=>{
          if (disposed) return;
          const percent=Math.round(progress*100);
          const chapter=config.chapters.reduce((current,item,index)=>progress>=item.start?index:current,0);
          const key=`${percent}/${chapter}/${log.map(item=>item.label).join('|')}`;
          if(key!==lastKey){lastKey=key;setBuild({percent,chapter,log});}
        },
      });
      scene.init().start();
      observer = new IntersectionObserver(entries => { visible=entries[0].isIntersecting; if (visible && !document.hidden && !sceneFailed) scene?.start(); else scene?.stop(); });
      observer.observe(wrapper.current);
      setupMotion();
      document.addEventListener('visibilitychange',onVisibility);
    } catch(error) {
      scene?.dispose(); scene=null; setFailed(true); setXrayStatus('3D view unavailable. You can still explore every service.'); setBuild({percent:0,chapter:0,log:[]});
    }
    return () => { disposed=true; observer?.disconnect(); document.removeEventListener('visibilitychange',onVisibility); cleanupMotion(); scene?.dispose(); seek.current=()=>{}; selectRef.current=()=>{}; };
  }, [reduced]);
  const isStatic=failed || reduced;
  useEffect(()=>{
    const keydown=event=>{
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return;
      const delta=event.key==='ArrowDown'||event.key==='PageDown'?1:event.key==='ArrowUp'||event.key==='PageUp'?-1:0;
      if (!delta || !section.current) return; const bounds=section.current.getBoundingClientRect();
      if (bounds.top>=innerHeight || bounds.bottom<=0) return;
      event.preventDefault();const next=Math.max(0,Math.min(config.chapters.length-1,build.chapter+delta));
      seek.current(next===0?0:Math.min(config.chapters[next].start+config.scroll.tickOffset,config.chapters[next].end),true);
    };window.addEventListener('keydown',keydown);return()=>window.removeEventListener('keydown',keydown);
  },[build.chapter]);
  const percent=load?.total ? Math.round(load.loaded/load.total*100) : null;
  return <div ref={wrapper} className="showroom-experience">
    <div ref={stage} className="showroom-stage"><img className="scene-poster" src="/images/engine-poster.webp" alt="" fetchPriority="high"/><div className={`scene-canvas${modelReady && !isStatic?' is-ready':''}`} ref={mount}/></div>
    <section ref={section} className={`assembly-hero${isStatic?' is-static':''}`} aria-label="How a car comes together">
    <div className="scene-shade" aria-hidden="true"/>
    <div className="scene-frame">
      <a className="skip-animation" href="#home-after-animation" data-no-router>Skip animation</a>
      <span className="sr-only" aria-live="polite" aria-atomic="true">Chapter {build.chapter+1} of {config.chapters.length}: {config.chapters[build.chapter].title}</span>
      <div className="scene-meta"><span>CH AUTO / SAHIWAL</span><span>THE BUILD EXPERIENCE</span></div>
      <div className="scene-chapters">
        {config.chapters.map((chapter,index)=><div key={chapter.id} className={`scene-chapter${build.chapter===index?' is-active':''}`} aria-hidden={build.chapter!==index}>
          <div className="scene-counter"><span>{String(index+1).padStart(2,'0')} / {String(config.chapters.length).padStart(2,'0')}</span><i/> {chapter.id.toUpperCase()}</div>
          <h1>{chapter.title}</h1><p>{chapter.copy}</p>
          {chapter.id==='intro' && !isStatic && <span className="scene-scroll-hint">↓ &nbsp; SCROLL TO BUILD</span>}
          {chapter.links.length>0 && <div className="scene-links">{chapter.links.map(([label,id])=><a key={id} tabIndex={build.chapter===index?0:-1} href={`/services/#${id}`}>{label} <span>↗</span></a>)}</div>}
          {(chapter.id==='intro' || chapter.id==='reveal' || isStatic) && <div className="scene-actions"><a tabIndex={build.chapter===index?0:-1} href="/services/">Explore services ↗</a><a tabIndex={build.chapter===index?0:-1} href="/contact/">Request a Service ↗</a><a tabIndex={build.chapter===index?0:-1} href="tel:03016105452">Call 0301-6105452</a></div>}
        </div>)}
      </div>
      {!isStatic && <aside className="scene-log" aria-label="Build log"><div className="scene-log-title"><span>LIVE BUILD LOG</span><span>●</span></div>{build.log.length ? <ol>{build.log.map((entry,index)=><li key={entry.label} style={{opacity:1-index*0.17}}>+ {entry.label}</li>)}</ol> : <p>AWAITING ASSEMBLY_</p>}</aside>}
      <div className="scene-bottom">
        {failed && <p className="scene-fallback" role="status">3D view unavailable. You can still explore our services or call the workshop.</p>}
        {loadError && <p className="scene-fallback" role="status">{loadError}</p>}
        {percent!==null && <span className="scene-loading" role="status">LOADING VEHICLE {percent}% {load.unit==='files'?'(FILES)':''}</span>}
        {!isStatic && <><div className="scene-progress-header"><span>ASSEMBLY PROGRESS</span><strong>{String(build.percent).padStart(2,'0')}%</strong></div><div className="scene-progress-track"><div style={{width:`${build.percent}%`}}/></div><div className="scene-ticks">{config.chapters.map((chapter,index)=><button key={chapter.id} type="button" className={build.chapter===index?'active':''} onClick={()=>seek.current(index === 0 ? 0 : Math.min(chapter.start + config.scroll.tickOffset, chapter.end),true)} aria-label={`Go to ${chapter.id} chapter`} aria-current={build.chapter===index?'step':undefined}><span>{String(index+1).padStart(2,'0')}</span><small>{chapter.id}</small></button>)}</div></>}
        {reduced && <div className="static-chapters" aria-label="Static chapters">{config.chapters.map((chapter,index)=><button key={chapter.id} type="button" aria-pressed={build.chapter===index} onClick={()=>seek.current(index===0?0:chapter.start+config.scroll.tickOffset,true)}>{index+1}<span className="sr-only"> {chapter.title}</span></button>)}</div>}
      </div>
    </div>
    </section>
    <ServiceXray sectionRef={xray} selected={selected} status={xrayStatus} onSelect={service=>selectRef.current(service)}/>
  </div>;
}
