import React,{useEffect,useRef,useState} from 'react';
import {Phone} from 'lucide-react';
const nav=[['Home','/'],['Services','/services/'],['About','/about/'],['Workshop','/workshop/'],['Contact','/contact/']];
export function Header({path}) {
  const [open,setOpen]=useState(false),[hidden,setHidden]=useState(false),menu=useRef(false);
  useEffect(()=>{setOpen(false);setHidden(false);},[path]);
  useEffect(()=>{menu.current=open;},[open]);
  useEffect(()=>{let last=window.scrollY,frame=0;const handle=()=>{if(frame)return;frame=requestAnimationFrame(()=>{const next=window.scrollY,diff=next-last;if(next<90||menu.current)setHidden(false);else if(Math.abs(diff)>6)setHidden(diff>0);last=next;frame=0;});};window.addEventListener('scroll',handle,{passive:true});return()=>{window.removeEventListener('scroll',handle);cancelAnimationFrame(frame);};},[]);
  return <header className={`site-header${hidden?' is-hidden':''}`}><a className="site-brand" href="/" aria-label="Chaudhry Auto Workshop home"><img src="/ch-auto-logo-exact.svg" alt="" width="58" height="58"/><span>CH AUTO<small>SAHIWAL / PAKISTAN</small></span></a><button type="button" className="site-menu-toggle" aria-expanded={open} aria-controls="primary-navigation" onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}</button><nav id="primary-navigation" className={open?'is-open':''} aria-label="Main navigation">{nav.map(([label,href])=><a key={href} href={href} aria-current={path===href?'page':undefined} onClick={()=>setOpen(false)}>{label}</a>)}</nav><a href="tel:03016105452" className="site-header-call" aria-label="Call the workshop at 0301-6105452"><Phone size={15}/><span>Call Workshop</span></a></header>;
}
