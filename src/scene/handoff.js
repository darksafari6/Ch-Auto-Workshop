import { assembly as cfg } from './assembly.config.js'

// The two slots have their own layout. Only the existing canvas travels between them.
export function connectHandoff({bridge,studio,trigger,host,shell,ScrollTrigger}){
  const dock=bridge.current.dock,canvas=studio.canvas,layer=document.createElement('div');layer.className='ch-canvas-transfer'
  document.body.append(layer);let state='hero'
  function sync(p){
    if(p<=0){
      if(state!=='hero'){studio.showroom.leave();studio.moveTo(host);canvas.style.opacity='';dock.removeAttribute('data-docked');delete dock.dataset.moving;state='hero';studio.draw()}
      return
    }
    if(p>=1){
      if(state!=='docked'){studio.timeline.progress(1);studio.moveTo(dock);canvas.style.opacity='';dock.dataset.docked='true';delete dock.dataset.moving;state='docked';studio.showroom.enter();if(bridge.current.selection)studio.showroom.focus(bridge.current.selection)}
      return
    }
    if(state!=='moving'){studio.showroom.leave();studio.timeline.progress(1);dock.removeAttribute('data-docked');dock.dataset.moving='true';state='moving'}
    const a=host.getBoundingClientRect(),b=dock.getBoundingClientRect(),fromTop=a.top-shell.getBoundingClientRect().top,t=p*p*(3-2*p),lerp=(x,y)=>x+(y-x)*t
    layer.style.left=`${lerp(a.left,b.left)}px`;layer.style.top=`${lerp(fromTop,b.top)}px`;layer.style.width=`${lerp(a.width,b.width)}px`;layer.style.height=`${lerp(a.height,b.height)}px`
    canvas.style.opacity=String(1-Math.sin(Math.PI*t)*cfg.showroom.transitionFade);if(canvas.parentElement!==layer)studio.moveTo(layer)
  }
  const scroll=ScrollTrigger.create({trigger:shell,start:()=>trigger.end,end:()=>trigger.end+innerHeight*cfg.showroom.handoffScreens,refreshPriority:1,onUpdate:s=>sync(s.progress),onRefresh:s=>sync(s.progress)})
  const select=id=>{if(state==='docked')studio.showroom.focus(id)};bridge.current.focus=select
  return ()=>{scroll.kill();bridge.current.focus=null;delete dock.dataset.docked;delete dock.dataset.moving;studio.showroom.leave();studio.moveTo(host);canvas.style.opacity='';layer.remove()}
}
