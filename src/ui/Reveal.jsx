import React, {useEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export function Reveal({children,className='',as:Tag='div'}) {
  const ref=useRef(null);
  useEffect(()=>{const media=gsap.matchMedia();media.add('(prefers-reduced-motion: no-preference)',()=>{const animation=gsap.fromTo(ref.current,{y:24,opacity:0},{y:0,opacity:1,duration:.7,ease:'power2.out',immediateRender:false,scrollTrigger:{trigger:ref.current,start:'top 88%',once:true}});return()=>{animation.scrollTrigger?.kill();animation.kill();};});return()=>media.revert();},[]);
  return <Tag ref={ref} className={className}>{children}</Tag>;
}
