import { Box3, Group, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { assembly as cfg } from './assembly.config.js'

export function disposeTree(root) {
  const geometries=new Set(),materials=new Set(),textures=new Set()
  root?.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);for(const m of [].concat(o.material)){materials.add(m);for(const t of Object.values(m))if(t?.isTexture)textures.add(t)}})
  for(const t of textures){t.source?.data?.close?.();t.dispose()}
  for(const m of materials)m.dispose()
  for(const g of geometries)g.dispose()
}
export async function loadAsset(url,signal) {
  const r=await fetch(url,{signal});if(!r.ok)throw new Error('Model is unavailable')
  const data=await r.arrayBuffer();signal.throwIfAborted()
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,'/models/')
  if(signal.aborted){disposeTree(gltf.scene);signal.throwIfAborted()}
  return gltf.scene
}
export function normalize(root,length,ground=false){
  const box=new Box3().setFromObject(root,true),size=box.getSize(new Vector3()),center=box.getCenter(new Vector3())
  const scale=length/Math.max(size.x,size.y,size.z),out=new Group();out.scale.setScalar(scale)
  const origin=new Group();origin.position.set(-center.x,-(ground?box.min.y:center.y),-center.z);origin.add(root);out.add(origin);return out
}
export function prepareCar(root){
  const group=normalize(root,cfg.studio.length,true);group.updateMatrixWorld(true)
  const parts=[];root.traverse(o=>{if(o.isMesh)parts.push(o)})
  for(const m of parts){
    const name=m.material.name.toLowerCase()
    if(/body15|zx1|white4/.test(name)){m.material.color.set(cfg.colors.paint);Object.assign(m.material,cfg.finishes.paint)}
    if(name.includes('windows')){m.material.color.set(cfg.colors.glass);Object.assign(m.material,cfg.finishes.glass)}
    if(name.includes('rim')){m.material.color.set(cfg.colors.metal);Object.assign(m.material,cfg.finishes.rim)}
    if(name.includes('pillars')){m.material.color.set(cfg.colors.rubber);Object.assign(m.material,cfg.finishes.rubber)}
  }
  return {group,parts}
}
