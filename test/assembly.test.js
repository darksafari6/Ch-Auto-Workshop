import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Assembly } from '../src/scene/assembly.js';
import { createProceduralEngine } from '../src/scene/proceduralEngine.js';
import { sceneConfig } from '../src/scene/assembly.config.js';
import { disposeObject } from '../src/scene/dispose.js';

test('procedural build returns to the same transforms when reversed', () => {
  const engine=createProceduralEngine(), root=new THREE.Scene(); root.add(engine); root.updateMatrixWorld(true);
  const state={engine, camera:new THREE.PerspectiveCamera(), dollyOffset:0};
  const assembly=new Assembly(state);
  assembly.apply(0);
  const visible=assembly.tracks.filter(t=>t.node.visible);
  assert.equal(visible.length,1); assert.equal(visible[0].id,'engine-block');
  assembly.apply(.14);
  const snapshots=assembly.tracks.map(t=>[t.node.visible,...t.node.position.toArray(),...t.node.rotation.toArray().slice(0,3)]);
  assembly.apply(1); assembly.apply(.14);
  assert.deepEqual(assembly.tracks.map(t=>[t.node.visible,...t.node.position.toArray(),...t.node.rotation.toArray().slice(0,3)]),snapshots);
  assembly.apply(1); assert.ok(assembly.tracks.every(t=>t.node.visible));
  disposeObject(root);
});

test('camera completes exactly one revolution and zoom remains bounded by configuration', () => {
  const camera=new THREE.PerspectiveCamera(); const assembly=new Assembly({camera,dollyOffset:0});
  assembly.apply(0); const first=Math.atan2(camera.position.x,camera.position.z);
  let unwrapped=first, previous=first;
  for(let i=1;i<=100;i++){assembly.apply(i/100);let angle=Math.atan2(camera.position.x,camera.position.z);let delta=angle-previous; if(delta < -Math.PI) delta+=2*Math.PI; if(delta > Math.PI) delta-=2*Math.PI; unwrapped+=delta; previous=angle;}
  assert.ok(Math.abs(unwrapped-first-2*Math.PI)<1e-9);
  assert.ok(sceneConfig.assembly.zoomLimit<=.2);
});

test('chapter ranges cover the timeline without gaps', () => {
  const chapters=sceneConfig.chapters;
  assert.equal(chapters[0].start,0); assert.equal(chapters.at(-1).end,1);
  for(let i=1;i<chapters.length;i++) assert.equal(chapters[i-1].end,chapters[i].start);
});

test('named model parts attach reversibly and body starts as a ghost', () => {
  const model=new THREE.Group();
  const make=(name,x)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),new THREE.MeshStandardMaterial());mesh.name=name;mesh.position.x=x;model.add(mesh);return mesh;};
  const block=make('engine_block',0), hood=make('hood',1), wheel=make('wheel_front_left',-1);
  const root=new THREE.Scene();root.add(model);root.updateMatrixWorld(true);
  const parts=new Map([['engine-block',[block]],['hood',[hood]],['wheels',[wheel]]]);
  const assembly=new Assembly({model,parts,mode:'named-parts',camera:new THREE.PerspectiveCamera(),dollyOffset:0});
  assembly.apply(0); assert.equal(block.visible,true); assert.equal(hood.visible,false); assert.equal(wheel.visible,false);
  assembly.apply(.79); assert.equal(hood.visible,true); assert.ok(hood.material.opacity >= .25 && hood.material.opacity < 1);
  const ghost=hood.material.opacity, position=hood.position.clone();
  assembly.apply(1);assert.equal(hood.material.opacity,1);assert.ok(wheel.visible);
  assembly.apply(.79); assert.equal(hood.material.opacity,ghost);assert.ok(hood.position.equals(position));
  disposeObject(root);
});
