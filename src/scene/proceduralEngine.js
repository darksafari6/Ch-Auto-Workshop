import * as THREE from 'three';
import { sceneConfig as config } from './assembly.config.js';

export function createProceduralEngine() {
  const root = new THREE.Group();
  root.name = 'Procedural engine';
  const metal = new THREE.MeshStandardMaterial({ color: config.colors.metal, metalness: 0.8, roughness: config.materials.metalRoughness });
  const dark = new THREE.MeshStandardMaterial({ color: config.colors.rubber, metalness: 0.25, roughness: 0.65 });
  const accent = new THREE.MeshPhysicalMaterial({ color: config.colors.paint, metalness: 0.7, roughness: 0.25, clearcoat: config.materials.clearcoat });
  const add = (geometry, material, x, y, z, name) => { const mesh = new THREE.Mesh(geometry, material.clone()); mesh.position.set(x,y,z); mesh.name = name; root.add(mesh); return mesh; };
  add(new THREE.BoxGeometry(1.55, 0.65, 0.75), metal, 0, 0, 0, 'Block');
  add(new THREE.BoxGeometry(1.5, 0.22, 0.72), accent, 0, 0.43, 0, 'Cylinder head');
  const count = Math.max(4, Math.min(6, Math.round(config.engine.cylinders)));
  for (let i=0; i<count; i++) {
    const x = (i-(count-1)/2)*1.2/(count-1);
    add(new THREE.CylinderGeometry(0.11,0.11,0.23,16), metal, x, 0.62, 0, 'Cylinder');
    add(new THREE.CylinderGeometry(0.075,0.075,0.13,16), dark, x, 0.76, 0, 'Piston');
    add(new THREE.CylinderGeometry(0.06,0.06,0.42,12), metal, x, 0.43, -0.52, 'Intake runner').rotation.x = Math.PI/2;
  }
  add(new THREE.BoxGeometry(1.45,0.18,0.2), metal, 0,0.44,-0.72,'Intake manifold');
  add(new THREE.TorusGeometry(0.22,0.085,12,24), metal, 0.55,0.22,0.57,'Turbo');
  for (let i=0;i<2;i++) add(new THREE.CylinderGeometry(0.18-i*0.04,0.18-i*0.04,0.09,24), dark, -0.8, -0.12+i*0.35, 0, 'Belt pulley').rotation.z = Math.PI/2;
  metal.dispose(); dark.dispose(); accent.dispose();
  root.position.fromArray(config.engine.position);
  root.scale.setScalar(config.engine.scale);
  return root;
}
