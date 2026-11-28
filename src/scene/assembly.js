import * as THREE from 'three';
import { gsap } from 'gsap';
import { sceneConfig as config } from './assembly.config.js';
import { partsManifest } from './parts.manifest.js';

const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;
const flyEase = gsap.parseEase('power3.out');
const settleEase = gsap.parseEase('back.out(1.2)');
const ratio = (value, start, end) => start === end ? (value >= end ? 1 : 0) : clamp((value - start) / (end - start), 0, 1);
const random = seed => { const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return value - Math.floor(value); };
const materialsOf = node => Array.isArray(node.material) ? node.material : [node.material];

function enginePart(name) {
  if (name === 'Block') return 'engine-block';
  if (/Cylinder head/i.test(name)) return 'cylinder-head';
  if (/Cylinder|Piston/i.test(name)) return 'pistons';
  if (/Intake/i.test(name)) return 'intake';
  if (/Turbo/i.test(name)) return 'turbo';
  if (/pulley/i.test(name)) return 'belts';
  return 'engine-block';
}

export class Assembly {
  constructor(scene) {
    this.scene = scene;
    this.tracks = [];
    this.lastLog = '';
    this.curve = new THREE.CatmullRomCurve3(config.cameraKeys.map(k => {
      const angle = config.cameraStartAngle + Math.PI * 2 * k.at;
      return new THREE.Vector3(Math.sin(angle)*k.radius, k.height, Math.cos(angle)*k.radius);
    }));
    this.fovCurve = new THREE.CatmullRomCurve3(config.cameraKeys.map(k => new THREE.Vector3(k.fov,0,0)));
    this.buildTracks();
  }
  buildTracks() {
    const counts = new Map();
    const add = (node, id, index, procedural = false) => {
      const def = partsManifest.find(part => part.id === id);
      const baseWindow = config.assembly.partWindows[id] || config.assembly.partWindows.unmapped;
      const count = counts.get(id) || 0; counts.set(id,count + 1);
      const stagger = Math.min(count * config.assembly.stagger, (baseWindow[1] - baseWindow[0]) * 0.4);
      const start = baseWindow[0] + stagger, end = Math.min(baseWindow[1] + stagger, config.chapters.find(c => c.start <= baseWindow[0] && c.end >= baseWindow[1])?.end ?? 1);
      node.updateWorldMatrix(true, false);
      const center = new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3());
      const direction = center.sub(new THREE.Vector3(0, 0.6, 0));
      direction.add(new THREE.Vector3(random(index+1)-0.5, random(index+2)-0.25, random(index+3)-0.5));
      if (direction.lengthSq() < 0.001) direction.set(0,1,0);
      direction.normalize().multiplyScalar(mix(config.assembly.offsetMin,config.assembly.offsetMax,random(index+4)));
      if (id === 'chassis') direction.set(0,-Math.abs(direction.length()),0);
      const parent = node.parent;
      const worldOrigin = parent.getWorldPosition(new THREE.Vector3());
      const localDelta = parent.worldToLocal(worldOrigin.clone().add(direction)).sub(parent.worldToLocal(worldOrigin.clone()));
      const startPosition = node.position.clone().add(localDelta);
      const startRotation = node.rotation.clone();
      startRotation.x += (random(index+5)-0.5)*config.assembly.rotation;
      startRotation.y += (random(index+6)-0.5)*config.assembly.rotation;
      startRotation.z += (random(index+7)-0.5)*config.assembly.rotation;
      if (id === 'wheels' || id === 'tyres') startRotation.z += Math.PI * 2 * config.assembly.wheelRollTurns;
      const materials = materialsOf(node).filter(Boolean).map(material => ({material, opacity:material.opacity, transparent:material.transparent, depthWrite:material.depthWrite, emissive:material.emissive?.clone(), intensity:material.emissiveIntensity ?? 0}));
      this.tracks.push({node,id,label:def?.label || 'VEHICLE BODY', start,end, position:node.position.clone(), rotation:node.rotation.clone(), startPosition,startRotation, materials, originalVisible:node.visible, procedural});
    };
    let index = 0;
    if (this.scene.engine) this.scene.engine.traverse(node => { if(node.isMesh) add(node,enginePart(node.name),index++,true); });
    if (this.scene.model && !this.scene.uniforms) {
      const {model, parts, mode} = this.scene;
      model.traverse(node => {
        if (!node.isMesh) return;
        let parent=node, part;
        while (parent && parent !== model.parent && !part) {
          part=partsManifest.find(candidate => parts.get(candidate.id)?.includes(parent));
          parent=parent.parent;
        }
        if (mode === 'procedural-engine' && ['engine-block','cylinder-head','pistons','intake','turbo','exhaust-manifold','belts'].includes(part?.id)) { node.visible = false; return; }
        add(node,part?.id || 'unmapped',index++);
      });
    }
  }
  camera(progress, pulse = 0) {
    const keys=config.cameraKeys;
    let i=0; while(i<keys.length-2 && progress>keys[i+1].at) i++;
    const t=ratio(progress, keys[i].at, keys[i+1].at);
    const point=this.curve.getPoint((i+t)/(keys.length-1));
    const zoom = 1 + this.scene.dollyOffset;
    this.scene.camera.position.set(point.x*zoom,point.y,point.z*zoom);
    const target=new THREE.Vector3().fromArray(keys[i].target).lerp(new THREE.Vector3().fromArray(keys[i+1].target),t);
    this.scene.camera.lookAt(target);
    this.scene.camera.fov=this.fovCurve.getPoint((i+t)/(keys.length-1)).x + Math.min(config.assembly.maxFovNudge,pulse*config.assembly.maxFovNudge);
    this.scene.camera.updateProjectionMatrix();
  }
  apply(progress) {
    const pulseDuration=config.assembly.pulseSeconds/config.scroll.nominalSeconds;
    let maxPulse=0;
    for (const track of this.tracks) {
      const {node,start,end,position,rotation,startPosition,startRotation,materials} = track;
      const t=ratio(progress,start,end);
      const flyEnd=1-config.assembly.settleFraction;
      const amount=t <= flyEnd ? flyEase(t/flyEnd)*0.98 : mix(0.98,1,settleEase((t-flyEnd)/(1-flyEnd)));
      node.visible=track.originalVisible && (start===end || progress>=start);
      node.position.copy(startPosition).lerp(position,amount);
      node.rotation.set(mix(startRotation.x,rotation.x,amount),mix(startRotation.y,rotation.y,amount),mix(startRotation.z,rotation.z,amount),rotation.order);
      const pulse = start===end ? 0 : Math.sin(Math.PI * ratio(progress,end,end+pulseDuration)) * (progress>=end && progress<=end+pulseDuration ? 1 : 0);
      maxPulse=Math.max(maxPulse,pulse);
      const isBody = track.id === 'unmapped' || partsManifest.find(p=>p.id===track.id)?.group === 'body';
      const bodyOpacity = isBody && t<1 ? mix(config.assembly.ghostOpacity,1,ratio(t,0.75,1)) : 1;
      const engineOpacity = track.procedural && this.scene.model ? 1-ratio(progress,config.assembly.engineFadeStart,config.assembly.engineFadeEnd) : 1;
      for (const state of materials) {
        const m=state.material, opacity=state.opacity*bodyOpacity*engineOpacity;
        m.opacity=opacity;
        const transparent=state.transparent || opacity<0.999;
        if (m.transparent !== transparent) { m.transparent=transparent; m.needsUpdate=true; }
        m.depthWrite=opacity<0.999 ? false : state.depthWrite;
        if (m.emissive && state.emissive) { m.emissive.copy(state.emissive).lerp(new THREE.Color(config.colors.edge),pulse); m.emissiveIntensity=state.intensity+pulse*config.assembly.pulseIntensity; }
      }
    }
    if (this.scene.uniforms) this.scene.uniforms.buildProgress.value=ratio(progress,config.assembly.dissolveStart,config.assembly.dissolveEnd);
    this.camera(progress,maxPulse);
  }
  log(progress) {
    const unique = new Map();
    for (const track of this.tracks) if (progress>=track.end && track.id !== 'unmapped') unique.set(track.id,{label:track.label,end:track.end});
    if (this.scene.uniforms && progress>=config.assembly.dissolveEnd) unique.set('surface',{label:'VEHICLE BODY',end:config.assembly.dissolveEnd});
    return [...unique.values()].sort((a,b)=>b.end-a.end).slice(0,5);
  }
}
