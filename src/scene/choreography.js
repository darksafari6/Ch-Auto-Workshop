import { gsap } from 'gsap'
import { MathUtils, Vector3, Group } from 'three'
import { assembly as cfg } from './assembly.config.js'

export function createChoreography(scene,camera,car,render,onProgress){
  const timeline=gsap.timeline({paused:true}),keys=cfg.camera,eye={...keys[0]},clock={p:0}
  const engine=new Vector3(...cfg.studio.engineMount),target=new Vector3(),body=new Vector3(0,cfg.studio.engineMount[1],0)
  timeline.to(clock,{p:1,duration:1,ease:'none'},0)
  for(let i=1;i<keys.length;i++){
    const {at,...key}=keys[i];timeline.to(eye,{...key,duration:at-keys[i-1].at,ease:'sine.inOut'},keys[i-1].at)
  }
  const entries=[]
  for(const [i,stage] of cfg.stages.entries()){
    if(!i)continue
    stage.objects.forEach((id,n)=>{
      const mesh=car.parts.find(part=>part.name===`Object_${id}`);if(!mesh)return
      const holder=new Group();scene.add(holder);holder.attach(mesh)
      const v=new Vector3(...stage.offset),start=stage.at+n*cfg.stagger
      if(stage.name==='Wheels'&&n%2)v.x*=-1
      holder.position.copy(v);holder.visible=false;entries.push({holder,start})
      const arrival={duration:Math.min(cfg.flightDuration,1-start),ease:cfg.easing}
      holder.rotation.y=(n%2?-1:1)*cfg.entryTilt
      timeline.to(holder.position,{x:0,y:0,z:0,...arrival},start)
      timeline.to(holder.rotation,{y:0,...arrival},start)
    })
  }
  function draw(){
    const p=clock.p,angle=MathUtils.degToRad(eye.angle),h=MathUtils.degToRad(eye.elevation)
    const distance=eye.distance*Math.max(1,cfg.viewport.narrowAspect/camera.aspect)
    target.copy(body).lerp(engine,eye.focus)
    camera.position.set(Math.sin(angle)*Math.cos(h)*distance,Math.sin(h)*distance,Math.cos(angle)*Math.cos(h)*distance).add(target);camera.lookAt(target)
    for(const {holder,start} of entries)holder.visible=p>start
    render();onProgress(p)
  }
  timeline.eventCallback('onUpdate',draw);draw()
  return {timeline,draw,dispose:()=>timeline.kill()}
}
