import { Scene, WebGLRenderer, PerspectiveCamera, HemisphereLight, DirectionalLight, PMREMGenerator, ACESFilmicToneMapping } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { assembly as cfg } from './assembly.config.js'
import { loadAsset,normalize,prepareCar,disposeTree } from './assets.js'
import { createChoreography } from './choreography.js'
import { createShowroom } from './showroom.js'

export async function mountStudio(host,signal,onProgress,onLost){
  const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
  if(!gl)throw new Error('WebGL unavailable')
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,cfg.pixelRatio));renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=cfg.studio.exposure
  const scene=new Scene(),camera=new PerspectiveCamera(cfg.viewport.fov,1,cfg.viewport.near,cfg.viewport.far)
  const room=new RoomEnvironment(),pmrem=new PMREMGenerator(renderer)
  room.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.material.color.set(cfg.colors.background)})
  const env=pmrem.fromScene(room,cfg.studio.environmentBlur);scene.environment=env.texture;scene.environmentIntensity=cfg.studio.environmentIntensity;room.dispose();pmrem.dispose()
  const hemi=new HemisphereLight(cfg.colors.light,cfg.colors.rubber,cfg.studio.ambient);scene.add(hemi)
  for(const [key,color] of [['key','light'],['fill','fill'],['rim','rim']]){const light=new DirectionalLight(cfg.colors[color],cfg.studio[key]);light.position.set(...cfg.studio[`${key}Position`]);scene.add(light)}
  let animation,observer,showroom,slot=host,disposed=false
  const dispose=()=>{if(disposed)return;disposed=true;observer?.disconnect();animation?.dispose();showroom?.dispose();canvas.removeEventListener('webglcontextlost',onLost);disposeTree(scene);env.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  signal.addEventListener('abort',dispose,{once:true})
  try{
    const engineRoot=await loadAsset(cfg.engine,signal);scene.add(engineRoot)
    const carRoot=await loadAsset(cfg.model,signal);scene.add(carRoot);signal.throwIfAborted()
    const engine=normalize(engineRoot,cfg.studio.engineSize);engine.position.set(...cfg.studio.engineMount);engine.rotation.y=cfg.studio.engineRotation;scene.add(engine)
    engine.traverse(o=>{if(o.isMesh){o.material.color.set(cfg.colors.metal);o.material.metalness=cfg.studio.engineMetalness;o.material.roughness=cfg.studio.engineRoughness}})
    const car=prepareCar(carRoot);scene.add(car.group);scene.updateMatrixWorld(true)
    const draw=()=>showroom?.active?showroom.draw():animation?.draw()
    const size=()=>{if(disposed)return;const w=Math.max(1,slot.clientWidth),h=Math.max(1,slot.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
    const moveTo=element=>{if(disposed||slot===element)return;observer.disconnect();slot=element;slot.append(canvas);observer.observe(slot);size()}
    const render=()=>renderer.render(scene,camera)
    host.append(canvas);size();animation=createChoreography(scene,camera,car,()=>showroom?.active?showroom.draw():render(),onProgress)
    showroom=createShowroom(scene,camera,car,engine,render)
    observer=new ResizeObserver(size);observer.observe(host);canvas.addEventListener('webglcontextlost',onLost)
    return {timeline:animation.timeline,dispose,canvas,moveTo,draw,showroom}
  }catch(error){dispose();throw error}
}
