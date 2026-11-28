import { gsap } from 'gsap'
import { Vector3,Group,BoxGeometry,EdgesGeometry,LineSegments,LineBasicMaterial,MeshBasicMaterial,BufferGeometry,Line,EllipseCurve } from 'three'
import { assembly as cfg } from './assembly.config.js'

// Outlines describe service regions, not additional factory-spec mechanical meshes.
export function createShowroom(scene,camera,car,engine,render){
  const settings=cfg.showroom,markers=new Group(),target=new Vector3(),eye=new Vector3(),objects=new Set(),materials=new Map()
  const surfaces=new Map(car.parts.map(o=>[o,o.material])),shellNames=new Set(settings.shellMeshes.map(n=>`Object_${n}`))
  const ghost=new MeshBasicMaterial({color:cfg.colors.fill,transparent:true,opacity:settings.shellOpacity,depthWrite:false})
  scene.add(markers);engine.traverse(o=>{if(o.isMesh)objects.add(o.material)})
  for(const m of [...objects,...car.parts.map(o=>o.material)])materials.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite,glow:m.emissive.clone(),intensity:m.emissiveIntensity})
  let active=false,selection=null,tween,blend=0
  const overview=new Vector3(0,cfg.studio.engineMount[1],0),last=cfg.camera.at(-1)
  const neutral=()=>{const a=last.angle*Math.PI/180,h=last.elevation*Math.PI/180,r=last.distance*Math.max(1,cfg.viewport.narrowAspect/camera.aspect);return new Vector3(Math.sin(a)*Math.cos(h)*r,Math.sin(h)*r,Math.cos(a)*Math.cos(h)*r).add(overview)}
  const clear=()=>{for(const line of [...markers.children]){line.geometry.dispose();line.material.dispose();markers.remove(line)}}
  const restore=()=>{engine.visible=true;for(const [o,m] of surfaces){o.visible=true;o.material=m}for(const [m,s] of materials){m.opacity=s.opacity;m.transparent=s.transparent;m.depthWrite=s.depthWrite;m.emissive.copy(s.glow);m.emissiveIntensity=s.intensity}}
  const lineMaterial=()=>new LineBasicMaterial({color:cfg.colors.accent,transparent:true,opacity:.9,depthTest:false,depthWrite:false})
  function outline(item){
    if(!item)return
    const p=new Vector3(...item.target),size=item.size
    if(item.shape==='discs'){
      for(const x of [-1,1])for(const z of [1,-1]){
        const points=new EllipseCurve(0,0,size[1],size[1],0,Math.PI*2).getPoints(64).map(v=>new Vector3(x*p.x,p.y+v.y,z*p.z+v.x));markers.add(new Line(new BufferGeometry().setFromPoints(points),lineMaterial()))
      }
    } else if(item.shape==='exhaust'){
      const points=settings.exhaustPath.map(v=>new Vector3(...v));markers.add(new Line(new BufferGeometry().setFromPoints(points),lineMaterial()))
    }
    if(item.shape!=='discs'){const box=new BoxGeometry(...size),edges=new EdgesGeometry(box);box.dispose();const wire=new LineSegments(edges,lineMaterial());wire.position.copy(p);markers.add(wire)}
    markers.children.forEach(o=>o.renderOrder=20)
  }
  function draw(){
    if(!active)return
    camera.position.copy(eye);camera.lookAt(target)
    const item=settings.systems[selection]
    ghost.opacity=settings.shellOpacity+(1-blend)*.15
    for(const [m,s] of materials){
      const highlight=item&&(item.engine&&objects.has(m)||item.materials?.includes(m.name))
      if(highlight){m.emissive.copy(s.glow).lerp(markers.children[0].material.color,blend);m.emissiveIntensity=settings.glow*blend}
    }
    render()
  }
  function focus(id){
    if(!active)return
    tween?.kill();clear();restore();selection=id
    const item=settings.systems[id],destination=item?new Vector3(...item.target):overview,view=item?new Vector3(...item.camera).add(destination):neutral()
    if(item){
      engine.visible=!!item.engine
      for(const [mesh,material] of surfaces){const lit=item.materials?.includes(material.name);mesh.visible=!!lit||shellNames.has(mesh.name);if(!lit&&mesh.visible)mesh.material=ghost}
    }
    outline(item);const state={weight:blend};tween=gsap.timeline({defaults:{duration:settings.focusSeconds,ease:'power2.inOut'},onUpdate:()=>{blend=state.weight;draw()}})
    tween.to(eye,{x:view.x,y:view.y,z:view.z},0).to(target,{x:destination.x,y:destination.y,z:destination.z},0).to(state,{weight:item?1:0},0)
  }
  function enter(){if(active)return;active=true;eye.copy(neutral());target.copy(overview);draw()}
  function leave(){active=false;tween?.kill();clear();restore();selection=null;blend=0}
  return {enter,leave,focus,draw,get active(){return active},dispose(){leave();ghost.dispose();scene.remove(markers)}}
}
