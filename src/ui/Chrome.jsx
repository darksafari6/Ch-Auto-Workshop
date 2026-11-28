import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,MapPin,Menu,Phone,X} from 'lucide-react'
import {Link,NavLink} from '../navigation.jsx'
import {phone,tel} from '../lib/content.js'
import {Button} from './Shared.jsx'
const links=[['Home','/'],['Services','/services/'],['About','/about/'],['Workshop','/workshop/'],['Contact','/contact/']]
export function Brand(){return <Link className="brand" to="/" aria-label="CH Auto Workshop home"><svg className="brand-mark" viewBox="0 0 60 42" aria-hidden="true"><path d="M14 5h21l-3 8H18l-6 16h15l-3 8H8c-5 0-7-3-5-8l7-19c1-3 2-5 4-5Z" fill="currentColor"/><path d="M38 5h9l-5 12h9l4-12h8L51 37h-9l6-13h-9l-5 13h-9Z" fill="currentColor"/></svg><span className="brand-text"><strong>CH AUTO</strong><span>WORKSHOP</span></span></Link>}
export function Header(){
  const [open,setOpen]=useState(false),ref=useRef(null)
  useEffect(()=>{const header=ref.current;let last=scrollY
    const scroll=()=>{const y=Math.max(0,scrollY);if(Math.abs(y-last)<6&&y>80)return;header.dataset.hidden=String(y>90&&y>last&&!open);last=y}
    const reset=()=>{setOpen(false);header.dataset.hidden='false';last=0}
    const key=e=>{if(e.key==='Escape'){setOpen(false);header.querySelector('.menu-toggle')?.focus()}}
    if(open)header.dataset.hidden='false';addEventListener('scroll',scroll,{passive:true});addEventListener('ch:route',reset);if(open)addEventListener('keydown',key)
    return()=>{removeEventListener('scroll',scroll);removeEventListener('ch:route',reset);removeEventListener('keydown',key)}
  },[open])
  return <header ref={ref} className="header ui-header"><div className="container header-inner"><Brand/><nav className="desktop-nav" aria-label="Main navigation">{links.map(([n,p])=><NavLink to={p} key={p}>{n}</NavLink>)}</nav><div className="header-actions"><Button href={tel} className="header-call"><Phone size={15}/>Call workshop</Button><button className="menu-toggle" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="mobile-nav" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div></div>{open&&<nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">{links.map(([n,p])=><NavLink to={p} key={p} onClick={()=>setOpen(false)}>{n}<ArrowUpRight size={15}/></NavLink>)}</nav>}</header>
}
export function Footer(){return <footer className="footer"><div className="container"><div className="footer-main"><div><Brand/><p>Diagnostic-first automotive care.<br/>Built for the roads of Sahiwal.</p></div><div><span className="eyebrow">Explore</span>{links.slice(1).map(([n,p])=><Link to={p} key={p}>{n}</Link>)}</div><div className="footer-contact"><span className="eyebrow">The workshop</span><a href={tel}><Phone size={15}/>{phone}</a><Link to="/contact/"><MapPin size={16}/>Sahiwal, Pakistan</Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} CH Auto Workshop</span><span className="asset-credit">BMW M4: SRT Performance · Engine: caduceus_lane · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></span><span>SAHIWAL, PAKISTAN <span className="footer-dot">●</span></span></div></div></footer>}
