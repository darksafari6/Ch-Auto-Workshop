import {useLayoutEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {installTransition} from '../navigation.jsx'
export function Curtain(){
 const ref=useRef(null)
 useLayoutEffect(()=>{let tween;const el=ref.current
  const remove=installTransition(commit=>{
   tween?.kill();if(matchMedia('(prefers-reduced-motion: reduce)').matches){gsap.set(el,{autoAlpha:0});commit();return}
   gsap.set(el,{autoAlpha:1,transformOrigin:'top',scaleY:0});tween=gsap.timeline({onComplete:()=>gsap.set(el,{autoAlpha:0})}).to(el,{scaleY:1,duration:.2,ease:'power2.inOut'}).call(commit).set(el,{transformOrigin:'bottom'}).to(el,{scaleY:0,duration:.25,ease:'power2.inOut'})
  });return()=>{remove();tween?.kill()}
 },[])
 return <div className="ui-curtain" aria-hidden="true" ref={ref}><span>CH AUTO <i>/</i> WORKSHOP</span></div>
}
