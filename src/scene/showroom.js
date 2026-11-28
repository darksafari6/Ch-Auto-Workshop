import * as THREE from 'three';
import { gsap } from 'gsap';
import { sceneConfig as config } from './assembly.config.js';
import { partsManifest } from './parts.manifest.js';

const materialsOf = mesh => Array.isArray(mesh.material) ? mesh.material : [mesh.material];
const visibleInTree = node => { for (let item=node; item; item=item.parent) if (!item.visible) return false; return true; };

export function findServiceMeshes(scene, ids) {
  const result = new Map();
  if (!scene.model) return result;
  scene.model.updateMatrixWorld(true);
  const add = (mesh, material) => {
    if (!mesh.isMesh || !visibleInTree(mesh) || !material?.emissive || material.opacity < 0.05) return;
    if (!result.has(mesh)) result.set(mesh,new Set());
    result.get(mesh).add(material);
  };
  for (const id of ids) {
    const part=partsManifest.find(item=>item.id===id);
    if (!part) continue;
    for (const root of scene.parts?.get(id) || []) root.traverse(mesh=>{ if (mesh.isMesh) materialsOf(mesh).forEach(material=>add(mesh,material)); });
    // A material name can identify a part even when the surrounding nodes are generic.
    scene.model.traverse(mesh => { if (mesh.isMesh) materialsOf(mesh).forEach(material => { if (part.pattern.test(material?.name || '')) add(mesh,material); }); });
  }
  return result;
}

export class Showroom {
  constructor(scene) { this.owner=scene; this.modified=new Map(); }
  enter() {
    if (this.owner.showroomActive) return;
    this.owner.setProgress(1);
    this.owner.showroomActive=true;
    this.basePosition=this.owner.camera.position.clone();
    this.baseTarget=new THREE.Vector3().fromArray(config.cameraKeys.at(-1).target);
  }
  clear() {
    this.tween?.kill(); this.tween=null;
    for (const [material,state] of this.modified) {
      if (state.emissive) material.emissive.copy(state.emissive);
      if (state.intensity !== undefined) material.emissiveIntensity=state.intensity;
      if (material.transparent !== state.transparent) material.needsUpdate=true;
      material.opacity=state.opacity; material.transparent=state.transparent; material.depthWrite=state.depthWrite;
    }
    this.modified.clear(); this.selectionKey=null; this.lastSelection=null;
  }
  remember(material) {
    if (!this.modified.has(material)) this.modified.set(material,{emissive:material.emissive?.clone(),intensity:material.emissiveIntensity,opacity:material.opacity,transparent:material.transparent,depthWrite:material.depthWrite});
  }
  select(ids) {
    if (!this.owner.showroomActive) return {matched:false};
    const selectionKey=ids.join('|');
    if (this.selectionKey===selectionKey) return this.lastSelection;
    this.clear();
    this.selectionKey=selectionKey;
    const meshes=findServiceMeshes(this.owner,ids);
    const box=new THREE.Box3();
    for (const [mesh, materials] of meshes) {
      box.union(new THREE.Box3().setFromObject(mesh));
      for (const material of materials) {
        this.remember(material);
        material.emissive.set(config.colors.edge); material.emissiveIntensity=config.showroom.highlightIntensity;
      }
    }
    if (meshes.size) {
      const selectedMaterials=new Set([...meshes.values()].flatMap(materials=>[...materials]));
      this.owner.model.traverse(mesh=>{
        if (!mesh.isMesh || !visibleInTree(mesh)) return;
        for (const material of materialsOf(mesh)) {
          if (!material || selectedMaterials.has(material)) continue;
          this.remember(material);
          material.opacity *= config.showroom.ghostOpacity;
          if (!material.transparent) material.needsUpdate=true;
          material.transparent=true; material.depthWrite=false;
        }
      });
    }
    let target=this.baseTarget.clone(), position=this.basePosition.clone();
    if (!box.isEmpty()) {
      target=box.getCenter(new THREE.Vector3());
      const distance=Math.max(config.showroom.focusMinDistance,box.getSize(new THREE.Vector3()).length()*config.showroom.focusSizeFactor);
      const direction=this.basePosition.clone().sub(this.baseTarget).normalize();
      position=target.clone().addScaledVector(direction,distance);
      position.y=Math.max(position.y,config.showroom.focusMinHeight);
    }
    const camera=this.owner.camera;
    const fromTarget=this.currentTarget?.clone() || this.baseTarget.clone();
    const state={x:camera.position.x,y:camera.position.y,z:camera.position.z,tx:fromTarget.x,ty:fromTarget.y,tz:fromTarget.z};
    const update=()=>{ camera.position.set(state.x,state.y,state.z); this.currentTarget=new THREE.Vector3(state.tx,state.ty,state.tz); camera.lookAt(this.currentTarget); this.owner.render(); };
    if (this.owner.reducedMotion) { Object.assign(state,{x:position.x,y:position.y,z:position.z,tx:target.x,ty:target.y,tz:target.z}); update(); }
    else this.tween=gsap.to(state,{x:position.x,y:position.y,z:position.z,tx:target.x,ty:target.y,tz:target.z,duration:config.showroom.focusDuration,ease:'power2.inOut',onUpdate:update});
    this.owner.render();
    this.lastSelection={matched:meshes.size>0};
    return this.lastSelection;
  }
  exit() { this.clear(); this.currentTarget=null; this.owner.showroomActive=false; }
  dispose() { this.exit(); }
}
