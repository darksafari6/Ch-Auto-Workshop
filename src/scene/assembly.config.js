import {colors} from '../ui/tokens.js'
// Scene choreography shares the site's brand palette.
export const assembly = {
  enabled: import.meta.env.VITE_ASSEMBLY_ENABLED !== 'false',
  model: '/models/bmw-m4.glb',
  engine: '/models/powertrain.glb',
  poster: '/images/powertrain-studio.webp',
  stillPattern: '/images/assembly-stage-{stage}.webp',
  colors,
  scrollScreens: { desktop: 8, mobile: 5 }, scrub: 0.28, pixelRatio: 1.6, zoomSensitivity: 0.002,
  inertia: { lerp: 0.095, smoothWheel: true, syncTouch: false, autoRaf: false },
  flightDuration: 0.15, stagger: 0.016, easing: 'power2.out', entryTilt: 0.075,
  viewport: { fov: 32, near: 0.01, far: 100, mobile: 700, narrowAspect: 1.4 },
  studio: { length: 4.8, engineSize: 1.15, engineMount: [0, 0.66, 1.18], engineRotation: 0,
    engineMetalness: 0.87, engineRoughness: 0.27, exposure: 0.95, ambient: 0.25, key: 2.3, fill: 0.55, rim: 2.3,
    keyPosition: [-3, 5, 4], fillPosition: [4, 1, 3], rimPosition: [1, 3, -4],
    environmentBlur: 0.016, environmentIntensity: 0.82 },
  finishes: {paint: {metalness:.84, roughness:.23}, glass:{roughness:.14}, rim:{metalness:.9,roughness:.3}, rubber:{roughness:.76}},
  showroom: {
    handoffScreens: .72, transitionFade: .36, focusSeconds: .72, shellOpacity: .16, glow: .6,
    shellMeshes: [23,25,33,34],
    processScrub: .45, counterSeconds: .9,
    exhaustPath: [[0,.38,1.22],[.16,.24,.8],[.16,.18,-.72],[.32,.22,-1.8],[.64,.24,-2.14]],
    systems: {
      'engine-diagnostics':{label:'Engine & management',engine:true,target:[0,.66,1.18],camera:[2.9,1.5,3.6],size:[1.05,.68,1.2],still:[46,48]},
      'brake-service':{label:'Brake discs & calipers',shape:'discs',materials:['Caliper1Mtl'],target:[.87,.37,1.39],camera:[3.4,.8,2.3],size:[.2,.23,.46],still:[61,59]},
      'routine-maintenance':{label:'Oil & filter service points',engine:true,target:[.14,.57,1.1],camera:[2.55,1.8,3.3],size:[.68,.55,.94],still:[48,50]},
      'battery-starting':{label:'Battery & starting circuit',target:[.57,.49,-1.6],camera:[2.9,1.5,-3.3],size:[.44,.3,.32],still:[70,41]},
      'suspension-steering':{label:'Front suspension & steering',target:[.61,.45,1.28],camera:[3.3,.6,2.9],size:[1.6,.48,.65],still:[60,56]},
      'engine-overhauling':{label:'Engine block & internals',engine:true,target:[0,.63,1.18],camera:[-2.65,1.4,3.1],size:[.94,.7,1.08],still:[46,49]},
      'throttle-injectors':{label:'Intake & fuel delivery',engine:true,target:[.13,.92,1.1],camera:[2.5,2.3,2.6],size:[.65,.27,.92],still:[47,46]},
      'catalytic-converter':{label:'Catalytic converter & exhaust',shape:'exhaust',target:[.16,.27,.62],camera:[3.5,.7,-2.9],size:[.4,.3,.64],still:[53,60]},
    },
  },
  camera: [
    { at: 0, angle: 38, elevation: 20, distance: 1.69, focus: 1 },
    { at: 0.18, angle: 88, elevation: 21, distance: 4.8, focus: 0.48 },
    { at: 0.45, angle: 190, elevation: 16, distance: 7.0, focus: 0 },
    { at: 0.75, angle: 305, elevation: 12, distance: 7.0, focus: 0 },
    { at: 1, angle: 398, elevation: 12, distance: 6.3, focus: 0 },
  ],
  stages: [
    { name: 'Engine', title: 'Engine assembly', at: 0, objects: [], offset: [0,0,0] },
    { name: 'Structure', title: 'Body structure', at: 0.025, objects: [4,6,7,8,9,22,29], offset: [0,-2.2,-1] },
    { name: 'Wheels', title: 'Brakes & wheels', at: 0.24, objects: [32,33,34], offset: [2.8,0,0] },
    { name: 'Cabin', title: 'Cabin & interior', at: 0.40, objects: [11,12,15,16], offset: [0,2.4,-0.6] },
    { name: 'Bodywork', title: 'Bodywork & glazing', at: 0.59, objects: [23,24,25,5,20,30], offset: [0,2.3,1.2] },
    { name: 'Finishing', title: 'Lights & finishing', at: 0.77, objects: [13,17,27,14,26,28], offset: [0,0.5,2.1] },
  ],
}
export const stageAt = p => assembly.stages.reduce((n,s,i) => p >= s.at ? i : n,0)
export const targetFor = i => i === 0 ? 0 : i === assembly.stages.length-1 ? 1 : assembly.stages[i+1].at-0.001
export const clamp = x => Math.max(0,Math.min(1,x))
