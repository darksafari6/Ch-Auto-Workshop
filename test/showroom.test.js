import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { findServiceMeshes, Showroom } from '../src/scene/showroom.js';
import { disposeObject } from '../src/scene/dispose.js';

function fixture() {
  const model=new THREE.Group(), root=new THREE.Group();
  root.name='brake_caliper';
  const material=new THREE.MeshStandardMaterial({color:0x888888}); material.name='Caliper1Mtl';
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),material);
  root.add(mesh);model.add(root);
  const bodyMaterial=new THREE.MeshStandardMaterial({opacity:0.8,transparent:true,depthWrite:true});
  const body=new THREE.Mesh(new THREE.BoxGeometry(3,2,2),bodyMaterial);model.add(body);model.updateMatrixWorld(true);
  const scene={model,parts:new Map([['brake-calipers',[root]]]),camera:new THREE.PerspectiveCamera(),reducedMotion:true,render(){},setProgress(value){this.progress=value;this.camera.position.set(5,2,5);}};
  return {scene,root,mesh,material,bodyMaterial};
}

test('service matching uses named nodes and material names without inventing missing parts',()=>{
  const {scene,root,mesh}=fixture();
  assert.ok(findServiceMeshes(scene,['brake-calipers']).has(mesh));
  scene.parts.clear(); assert.ok(findServiceMeshes(scene,['brake-calipers']).has(mesh));
  assert.equal(findServiceMeshes(scene,['battery']).size,0);
  root.visible=false; assert.equal(findServiceMeshes(scene,['brake-calipers']).size,0);
  disposeObject(scene.model);
});

test('showroom highlight and camera state cleanly reset',()=>{
  const {scene,material,bodyMaterial}=fixture(), original=material.emissive.clone(), camera=scene.camera;
  const showroom=new Showroom(scene);showroom.enter();assert.equal(scene.showroomActive,true);
  assert.equal(showroom.select(['brake-calipers']).matched,true);assert.ok(material.emissiveIntensity>0);assert.ok(bodyMaterial.opacity<0.8);assert.equal(bodyMaterial.depthWrite,false);
  assert.notDeepEqual(camera.position.toArray(),[5,2,5]);
  assert.equal(showroom.select(['battery']).matched,false);assert.ok(material.emissive.equals(original));assert.equal(bodyMaterial.opacity,0.8);assert.equal(bodyMaterial.transparent,true);assert.equal(bodyMaterial.depthWrite,true);
  assert.deepEqual(camera.position.toArray(),[5,2,5]);
  showroom.dispose();assert.equal(scene.showroomActive,false);disposeObject(scene.model);
});

test('repeated selection is idempotent and restores opaque and non-emissive materials',()=>{
  const {scene}=fixture();
  const bodyMaterial=new THREE.MeshBasicMaterial({opacity:1,transparent:false,depthWrite:true});
  const body=new THREE.Mesh(new THREE.BoxGeometry(2,1,1),bodyMaterial);scene.model.add(body);
  const showroom=new Showroom(scene);showroom.enter();
  showroom.select(['brake-calipers']);const opacity=bodyMaterial.opacity;
  assert.ok(opacity>0 && opacity<1);assert.equal(bodyMaterial.transparent,true);assert.equal(bodyMaterial.depthWrite,false);
  showroom.select(['brake-calipers']);assert.equal(bodyMaterial.opacity,opacity);
  showroom.exit();assert.equal(bodyMaterial.opacity,1);assert.equal(bodyMaterial.transparent,false);assert.equal(bodyMaterial.depthWrite,true);
  disposeObject(scene.model);
});

test('all service cards have mappings to known part ids',async()=>{
  const {services,serviceSlug}=await import('../src/data/services.js');
  const {partsManifest}=await import('../src/scene/parts.manifest.js');
  const {sceneConfig}=await import('../src/scene/assembly.config.js');
  assert.deepEqual(sceneConfig.showroom.services.map(item=>item.slug),services.map(([name])=>serviceSlug(name)));
  for (const service of sceneConfig.showroom.services) {
    assert.ok(service.parts.length>0);
    for (const id of service.parts) assert.ok(partsManifest.some(part=>part.id===id),`${service.slug}: ${id}`);
  }
});
