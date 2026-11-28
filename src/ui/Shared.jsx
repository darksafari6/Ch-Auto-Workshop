import {useLayoutEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {Plus} from 'lucide-react'
import {Link} from '../navigation.jsx'

gsap.registerPlugin(ScrollTrigger)
export function Button({to,href,variant='dark',className='',children,...props}){
  const c=`btn ${variant} ui-button ${className}`
  if(to)return <Link to={to} className={c} {...props}>{children}</Link>
  if(href)return <a href={href} className={c} {...props}>{children}</a>
  return <button type="button" className={c} {...props}>{children}</button>
}
export function GlassCard({as:Tag='article',className='',children,...props}){return <Tag className={`ui-glass ${className}`} {...props}>{children}</Tag>}
export function Reveal({children,className='',parallax=false}){
  const el=useRef(null)
  useLayoutEffect(()=>{const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{
    const node=el.current,line=node.querySelector('.ui-rule');const tl=gsap.timeline({scrollTrigger:{trigger:node,start:'top 97%',once:true}})
    tl.fromTo(node,{y:12,opacity:.35},{y:0,opacity:1,duration:.42,ease:'power2.out',clearProps:'transform,opacity'})
    if(line)tl.fromTo(line,{scaleX:0},{scaleX:1,duration:.5,ease:'power2.out'},0)
    if(parallax){const img=node.querySelector('img');if(img)gsap.fromTo(img,{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:node,start:'top bottom',end:'bottom top',scrub:true}})}
  });return()=>mm.revert()},[parallax])
  return <div className={`ui-reveal ${className}`} ref={el}>{children}</div>
}
export function SectionHeading({label,title,accent,description,hero=false,image,caption}){
  const Heading=hero?'h1':'h2'
  const content=<Reveal><div className="ui-eyebrow"><i className="ui-rule"/>{label}</div><Heading>{title} {accent&&<em>{accent}</em>}</Heading>{description&&<p>{description}</p>}</Reveal>
  if(!hero)return <header className="ui-section-title">{content}</header>
  return <section className="ui-hero"><div className="container ui-hero-inner"><div className="ui-hero-copy">{content}</div>{image&&<div className="ui-hero-visual"><img src={`/images/${image}.webp`} alt="" fetchPriority="high"/><span className="ui-fig"><Plus size={13}/>{caption}</span></div>}</div></section>
}
export function Marquee({items}){
  return <div className="ui-marquee" aria-label={items.join(' · ')}><div aria-hidden="true">{[0,1,2,3].map(i=><span key={i}>{items.map(t=><b key={t}><i/>{t}</b>)}</span>)}</div></div>
}
