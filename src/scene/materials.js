import * as THREE from 'three';
import { sceneConfig as config } from './assembly.config.js';

export function styleMaterial(material, nodeName = '') {
  if (!material?.isMeshStandardMaterial) return material;
  const name = `${nodeName} ${material.name}`.toLowerCase();
  const c = config.colors, m = config.materials;
  if (/glass|window|windshield|windscreen/.test(name)) {
    material.color.set(c.glass); material.roughness = 0.1; material.metalness = 0.2; material.transparent = true; material.opacity = m.glassOpacity;
  } else if (/tyre|tire|rubber/.test(name)) {
    material.color.set(c.rubber); material.roughness = 0.8; material.metalness = 0;
  } else if (/headlight|taillight|lamp|light/.test(name)) {
    material.color.set(c.light); material.emissive.set(c.light); material.emissiveIntensity = m.lightIntensity;
  } else if (/metal|chrome|rim|brake|engine/.test(name)) {
    material.color.set(c.metal); material.metalness = 0.8; material.roughness = m.metalRoughness;
  } else {
    material.color.set(c.paint); material.metalness = m.paintMetalness; material.roughness = m.paintRoughness;
    if ('clearcoat' in material) material.clearcoat = m.clearcoat;
  }
  return material;
}

export function applyDissolve(material, uniforms) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 dissolvePosition;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\ndissolvePosition = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 dissolvePosition;
      uniform float buildProgress; uniform float buildMin; uniform float buildMax;
      uniform float noiseScale; uniform float noiseAmount; uniform float edgeWidth; uniform float edgeIntensity;
      uniform vec3 edgeColor;
      float buildNoise(vec3 p) { return fract(sin(dot(floor(p * noiseScale), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    `).replace('#include <dithering_fragment>', `
      float h = (dissolvePosition.y - buildMin) / max(buildMax - buildMin, 0.0001);
      float threshold = h + (buildNoise(dissolvePosition) - 0.5) * noiseAmount;
      float cut = mix(-noiseAmount - edgeWidth, 1.0 + noiseAmount + edgeWidth, buildProgress);
      if (threshold > cut) discard;
      if (buildProgress < 0.999 && cut - threshold < edgeWidth) gl_FragColor.rgb += edgeColor * edgeIntensity * (1.0 - (cut-threshold)/edgeWidth);
      #include <dithering_fragment>`);
  };
  material.customProgramCacheKey = () => 'ch-auto-dissolve-v1';
  material.needsUpdate = true;
}

export function dissolveUniforms(box) {
  const d = config.dissolve;
  return { buildProgress:{value:0}, buildMin:{value:box.min.y}, buildMax:{value:box.max.y}, noiseScale:{value:d.noiseScale}, noiseAmount:{value:d.noiseAmount}, edgeWidth:{value:d.edgeWidth}, edgeIntensity:{value:d.edgeIntensity}, edgeColor:{value:new THREE.Color(config.colors.edge)} };
}
