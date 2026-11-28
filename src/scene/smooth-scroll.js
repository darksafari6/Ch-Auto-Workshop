import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { assembly as cfg } from './assembly.config.js'

export function connectScroll(gsap,ScrollTrigger){
  const scroll=new Lenis({
    ...cfg.inertia,
    prevent:node=>node.tagName==='DIALOG',
    virtualScroll:({event})=>!event.ctrlKey&&!(event.touches?.length>1),
  })
  // Use GSAP's clock; a second animation loop would drift during long frames.
  const tick=seconds=>scroll.raf(seconds*1000)
  const update=()=>ScrollTrigger.update(),resize=()=>scroll.resize()
  scroll.on('scroll',update)
  gsap.ticker.add(tick)
  ScrollTrigger.addEventListener('refresh',resize)
  return {
    jump:target=>scroll.scrollTo(target,{immediate:true,force:true}),
    resize,
    dispose(){
      gsap.ticker.remove(tick)
      ScrollTrigger.removeEventListener('refresh',resize)
      scroll.off('scroll',update)
      scroll.destroy()
    },
  }
}
