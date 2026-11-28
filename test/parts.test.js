import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { detectParts, detectModelMode } from '../src/scene/parts.manifest.js';

const mesh = name => { const m = new THREE.Mesh(); m.name=name; return m; };
test('matches named parts and tolerates missing parts', () => {
  const root = new THREE.Group(); root.add(mesh('Engine_Block'),mesh('Cylinder_Head'),mesh('Brake_Disc_Front_Left'),mesh('Steering_Wheel'));
  const parts = detectParts(root);
  assert.ok(parts.has('engine-block')); assert.ok(parts.has('brake-discs')); assert.ok(parts.has('steering-wheel'));
  assert.equal(parts.has('wheels'),false); assert.equal(parts.has('turbo'),false);
  assert.equal(detectModelMode(root,parts),'named-parts');
});
test('detects missing engine and merged primitives', () => {
  const root = new THREE.Group(); const a=mesh('body'), b=mesh('glass'); root.add(a,b);
  assert.equal(detectModelMode(root,detectParts(root)),'procedural-engine');
  const incomplete = new THREE.Group(); incomplete.add(mesh('engine_block'),mesh('body'));
  assert.equal(detectModelMode(incomplete,detectParts(incomplete)),'procedural-engine');
  const associations = new Map([[a,{meshes:0}],[b,{meshes:0}]]);
  assert.equal(detectModelMode(root,detectParts(root),associations),'merged-dissolve');
  associations.delete(b); assert.equal(detectModelMode(root,detectParts(root),associations),'procedural-engine');
  root.remove(b); assert.equal(detectModelMode(root,detectParts(root)),'merged-dissolve');
});
