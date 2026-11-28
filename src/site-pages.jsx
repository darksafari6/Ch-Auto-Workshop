import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {Header} from './ui/Header.jsx';
import {Footer} from './ui/Footer.jsx';
import {Button} from './ui/Button.jsx';
import {HomeSections,MobileContactBar} from './ui/HomeSections.jsx';
import {services,serviceSlug} from './data/services.js';
const ServicesPage=React.lazy(()=>import('./pages/ServicesPage.jsx').then(m=>({default:m.ServicesPage})));
const AboutPage=React.lazy(()=>import('./pages/AboutPage.jsx').then(m=>({default:m.AboutPage})));
const WorkshopPage=React.lazy(()=>import('./pages/WorkshopPage.jsx').then(m=>({default:m.WorkshopPage})));
const ContactPage=React.lazy(()=>import('./pages/ContactPage.jsx').then(m=>({default:m.ContactPage})));
import {navigate,shouldHandleLink} from './navigation.js';
import {routeData,canonicalUrl} from './routes.js';
import './ui/pages.css';
export {navigate};
gsap.registerPlugin(ScrollTrigger);

const pageLoaders={'/services/':()=>import('./pages/ServicesPage.jsx'),'/about/':()=>import('./pages/AboutPage.jsx'),'/workshop/':()=>import('./pages/WorkshopPage.jsx'),'/contact/':()=>import('./pages/ContactPage.jsx')};
const loadHero=()=>import('./ui/SceneHero.jsx');
const SceneHero=React.lazy(()=>new Promise(resolve=>setTimeout(resolve,2500)).then(loadHero));
class SceneBoundary extends React.Component {
  constructor(props){super(props);this.state={failed:false};}
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error){console.warn('Car scene unavailable:',error);document.getElementById('boot-screen')?.classList.add('ready');}
  render(){return this.state.failed?<StaticHero withServices/>:this.props.children;}
}
function StaticHero({withServices=false}){return <><section className="static-hero"><h1 tabIndex="-1">Every great car starts here.</h1><p>A closer look at what makes a car move.</p><p><a href="/contact/">Request a Service</a> · <a href="tel:03016105452">Call 0301-6105452</a></p></section>{withServices&&<section className="static-services" aria-labelledby="static-services-title"><span className="hud-label">OUR SERVICES</span><h2 id="static-services-title">Care for every moving part.</h2><p>The 3D view is unavailable. Explore our services below.</p><div>{services.map(([name,,Icon])=><a key={name} href={`/services/#${serviceSlug(name)}`}><Icon aria-hidden="true"/><span>{name}</span><span aria-hidden="true">↗</span></a>)}</div></section>}</>}
function HeroVisual(){return new URLSearchParams(location.search).get('scene')==='0'?<StaticHero withServices/>:<SceneBoundary><React.Suspense fallback={<StaticHero/>}><SceneHero/></React.Suspense></SceneBoundary>;}
export function HomePage(){return <><HeroVisual/><HomeSections/></>;}
function NotFound(){return <section className="not-found inner-section"><span className="hud-label">404 / WRONG TURN</span><h1 id="page-heading" tabIndex="-1">This page is<br/><em>off the road.</em></h1><p>The page you are looking for could not be found.</p><Button href="/">Back to home ↗</Button></section>;}

function updateMetadata(route){
  document.title=route.meta.title;
  const set=(selector,value)=>{const tag=document.querySelector(selector);if(tag)tag.setAttribute('content',value);};
  set('meta[name="description"]',route.meta.description);set('meta[property="og:title"]',route.meta.title);set('meta[property="og:description"]',route.meta.description);set('meta[name="twitter:title"]',route.meta.title);set('meta[name="twitter:description"]',route.meta.description);
  const url=canonicalUrl(route.path);set('meta[property="og:url"]',url);
  const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=url;
  set('meta[name="robots"]',route.path?'index,follow':'noindex,follow');
}

export function SiteRouter(){
  const [route,setRoute]=useState(()=>({...routeData(new URL(location.href)),id:0}));
  const curtain=useRef(null),active=useRef(false),queued=useRef(null),animation=useRef(null),requestRef=useRef(null),initial=useRef(true),counter=useRef(0);
  useEffect(()=>{
    let disposed=false;
    const request=(target,push=true)=>{
      let url;try{url=new URL(target,location.href);}catch{return;}
      if(url.origin!==location.origin){location.href=url.href;return;}
      if(active.current){queued.current={target:url.href,push};return;}
      const next=routeData(url);
      if(push && url.href===location.href)return;
      active.current=true;
      const commit=async()=>{
        try{if(next.path==='/' && new URLSearchParams(next.search).get('scene')!=='0') await loadHero(); else if(pageLoaders[next.path]) await pageLoaders[next.path]();}catch{}
        if(disposed)return;
        if(push)history.pushState({},'',url.pathname+url.search+url.hash);
        setRoute({...next,id:++counter.current});
      };
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){commit();return;}
      gsap.set(curtain.current,{transformOrigin:'top',scaleY:0});
      animation.current=gsap.to(curtain.current,{scaleY:1,duration:.35,ease:'power2.inOut',onComplete:commit});
    };
    requestRef.current=request;
    const onNavigate=e=>request(e.detail,true);
    const onPop=()=>request(location.href,false);
    const onClick=e=>{const anchor=e.target instanceof Element?e.target.closest('a'):null;if(!shouldHandleLink(e,anchor))return;e.preventDefault();request(anchor.href,true);};
    const previousRestoration=history.scrollRestoration;history.scrollRestoration='manual';
    window.addEventListener('ch:navigate',onNavigate);window.addEventListener('popstate',onPop);document.addEventListener('click',onClick);
    return()=>{disposed=true;animation.current?.kill();active.current=false;queued.current=null;window.removeEventListener('ch:navigate',onNavigate);window.removeEventListener('popstate',onPop);document.removeEventListener('click',onClick);history.scrollRestoration=previousRestoration;};
  },[]);
  useLayoutEffect(()=>{
    updateMetadata(route);
    const isInitial=initial.current;initial.current=false;let hashObserver,hashTimeout;
    const frame=requestAnimationFrame(()=>{
      if(route.hash){let id=route.hash.slice(1);try{id=decodeURIComponent(id);}catch{}const scrollToHash=()=>{const target=document.getElementById(id);if(!target)return false;target.scrollIntoView({behavior:'instant',block:'start'});return true;};if(!scrollToHash()){hashObserver=new MutationObserver(()=>{if(scrollToHash())hashObserver.disconnect();});hashObserver.observe(document.querySelector('main'),{childList:true,subtree:true});hashTimeout=setTimeout(()=>hashObserver.disconnect(),5000);}}
      else if(!isInitial)window.scrollTo({top:0,behavior:'instant'});
      if(!isInitial){const focusHeading=()=>{const heading=document.querySelector('main .scene-chapter.is-active h1, main #page-heading, main h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});return true;}return false;};if(!focusHeading()){const observer=new MutationObserver(()=>{if(focusHeading())observer.disconnect();});observer.observe(document.querySelector('main'),{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),5000);}}
      ScrollTrigger.refresh();
      const finish=()=>{active.current=false;const next=queued.current;queued.current=null;if(next)requestRef.current?.(next.target,next.push);};
      if(isInitial){active.current=false;return;}
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){gsap.set(curtain.current,{scaleY:0});finish();}
      else{gsap.set(curtain.current,{transformOrigin:'bottom',scaleY:1});animation.current=gsap.to(curtain.current,{scaleY:0,duration:.45,ease:'power2.inOut',onComplete:finish});}
    });
    return()=>{cancelAnimationFrame(frame);hashObserver?.disconnect();clearTimeout(hashTimeout);};
  },[route.id]);
  let page;if(route.path==='/')page=<HomePage/>;else if(route.path==='/services/')page=<ServicesPage routeKey={route.hash}/>;else if(route.path==='/about/')page=<AboutPage/>;else if(route.path==='/workshop/')page=<WorkshopPage/>;else if(route.path==='/contact/')page=<ContactPage key={route.search}/>;else page=<NotFound/>;
  return <><a href="#main-content" data-no-router className="skip-link">Skip to content</a><Header path={route.path}/><main id="main-content" className="page-main" key={route.path || '404'}><React.Suspense fallback={<section className="inner-section" aria-live="polite">Loading page…</section>}>{page}</React.Suspense></main><Footer/>{route.path==='/'&&<MobileContactBar/>}<div ref={curtain} className="route-curtain" aria-hidden="true"/></>;
}
