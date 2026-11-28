import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import GUI from 'lil-gui';
import { sceneConfig as config } from './assembly.config.js';
import { detectParts, detectModelMode, partsManifest } from './parts.manifest.js';
import { createProceduralEngine } from './proceduralEngine.js';
import { styleMaterial, applyDissolve, dissolveUniforms } from './materials.js';
import { disposeObject } from './dispose.js';
import { Assembly } from './assembly.js';
import { Showroom } from './showroom.js';
import { chooseQuality } from './quality.js';

export class CarScene {
  constructor(mount, {onProgress = () => {}, onStatus = () => {}, onBuild = () => {}, onDebugSeek = () => {}, onModelReady = () => {}} = {}) {
    this.mount = mount; this.onProgress = onProgress; this.onStatus = onStatus; this.onBuild = onBuild; this.onDebugSeek = onDebugSeek; this.onModelReady = onModelReady; this.dollyOffset = 0;
    this.disposed = false; this.running = false; this.progress = 0; this.debug = new URLSearchParams(location.search).get('debug') === '1';
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  init() {
    this.mobile = innerWidth <= config.mobileBreakpoint;
    this.qualityTier = this.mobile ? config.quality.initialMobile : config.quality.initialDesktop;
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) this.qualityTier = 'low';
    this.sampleFrames=0; this.sampleDuration=0; this.sampleLast=null; this.modelRequested=false; this.visible=true;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(config.colors.background);
    this.scene.fog = new THREE.Fog(config.colors.background, config.fog.near, config.fog.far);
    this.camera = new THREE.PerspectiveCamera(config.camera.fov, 1, config.camera.near, config.camera.far);
    this.camera.position.fromArray(config.camera.position); this.camera.lookAt(...config.camera.target);
    const rendererCanvas = document.createElement('canvas');
    const context = rendererCanvas.getContext('webgl2', {antialias:true, powerPreference:'high-performance'});
    if (!context) throw new Error('WebGL 2 is not available');
    this.renderer = new THREE.WebGLRenderer({ canvas:rendererCanvas, context, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, config.quality.tiers[this.qualityTier].dpr));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = config.lighting.exposure;
    this.renderer.domElement.setAttribute('aria-label','3D vehicle preview');
    this.renderer.domElement.setAttribute('role','img');
    this.mount.appendChild(this.renderer.domElement);
    const pmrem = new THREE.PMREMGenerator(this.renderer); const room = new RoomEnvironment();
    this.environment = pmrem.fromScene(room); room.dispose(); pmrem.dispose(); this.scene.environment = this.environment.texture;
    this.scene.add(new THREE.HemisphereLight(0xffffff, config.colors.background, config.lighting.ambient));
    const light = (color, intensity, position) => { const l = new THREE.DirectionalLight(color,intensity); l.position.set(...position); this.scene.add(l); };
    this.sheenLight = new THREE.DirectionalLight(config.colors.rimWhite, 0); this.scene.add(this.sheenLight);
    light(0xffffff, config.lighting.key, [4,6,5]); light(config.colors.rimBlue, config.lighting.rimBlue, [-5,3,-4]); light(config.colors.rimWhite, config.lighting.rimWhite, [5,2,-5]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(config.ground.size,config.ground.size), new THREE.MeshStandardMaterial({color:config.colors.background, metalness:config.ground.metalness, roughness:config.ground.roughness})); floor.rotation.x = -Math.PI/2; floor.position.y = -0.03; this.scene.add(floor);
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128; const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64); gradient.addColorStop(0,`rgba(0,0,0,${config.ground.shadowOpacity})`); gradient.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle = gradient; ctx.fillRect(0,0,128,128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5,2.8), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas), transparent:true, depthWrite:false})); shadow.rotation.x = -Math.PI/2; shadow.position.y = 0.001; this.scene.add(shadow); this.shadow=shadow; shadow.visible=config.quality.tiers[this.qualityTier].shadows;
    const glowCanvas = document.createElement('canvas'); glowCanvas.width = glowCanvas.height = 128; const glowCtx = glowCanvas.getContext('2d');
    const glow = glowCtx.createRadialGradient(64,64,0,64,64,64); glow.addColorStop(0,config.colors.rimBlue); glow.addColorStop(1,config.colors.background); glowCtx.fillStyle=glow; glowCtx.fillRect(0,0,128,128);
    const reflection = new THREE.Mesh(new THREE.PlaneGeometry(5,2.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glowCanvas),transparent:true,opacity:config.ground.reflectionOpacity,depthWrite:false})); reflection.rotation.x=-Math.PI/2; reflection.position.y=0.002; this.scene.add(reflection);
    this.engine = createProceduralEngine(); this.scene.add(this.engine);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement); this.controls.target.fromArray(config.camera.target); this.controls.enabled = false; this.controls.enableDamping = !this.reducedMotion; this.controls.update();
    this.controls.addEventListener('change', this.renderBound = () => this.render());
    if (config.quality.tiers[this.qualityTier].bloom && config.quality.postprocessing) this.setupPost();
    this.resizeObserver = new ResizeObserver(() => this.resize()); this.resizeObserver.observe(this.mount); this.resize();
    this.assembly = new Assembly(this);
    this.showroom = new Showroom(this);
    this.setupZoom();
    if (this.debug) { this.mount.__carScene=this; this.setupDebug(); }
    this.setProgress(0); this.onStatus('Engine ready');
    return this;
  }
  setupPost() {
    this.composer = new EffectComposer(this.renderer); this.composer.addPass(new RenderPass(this.scene,this.camera));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(1,1),config.quality.bloomStrength,config.quality.bloomRadius,config.quality.bloomThreshold));
    this.composer.addPass(new ShaderPass({ uniforms:{tDiffuse:{value:null}, vignette:{value:config.quality.vignette}, grain:{value:config.quality.grain}}, vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:'uniform sampler2D tDiffuse; uniform float vignette; uniform float grain; varying vec2 vUv; void main(){vec4 c=texture2D(tDiffuse,vUv); float v=1.0-vignette*dot(vUv-0.5,vUv-0.5)*2.0; float n=fract(sin(dot(vUv,vec2(12.9898,78.233)))*43758.5453)-0.5; gl_FragColor=vec4(c.rgb*v+n*grain,c.a);}' }));
    this.composer.addPass(new OutputPass());
  }
  setupDebug() {
    this.debugState = {progress:0, freeOrbit:false, fps:0, quality:this.qualityTier, detected:'No model loaded'};
    this.gui = new GUI({title:'Car scene debug', container:this.mount});
    this.gui.add(this.debugState,'progress',0,1,0.001).listen().onChange(v => this.onDebugSeek(v));
    this.gui.add(this.debugState,'freeOrbit').onChange(v => { this.controls.enabled=v; if(v) { this.renderer.domElement.tabIndex=0; this.controls.listenToKeyEvents(this.renderer.domElement); } else { this.controls.stopListenToKeyEvents(); this.renderer.domElement.removeAttribute('tabindex'); } });
    this.gui.add(this.debugState,'fps').listen().disable(); this.gui.add(this.debugState,'quality').listen().disable(); this.partsFolder=this.gui.addFolder('Detected parts'); this.partsFolder.add(this.debugState,'detected').listen().disable();
  }
  loadModel() {
    const url = (this.mobile || this.qualityTier === 'low') ? (config.models.mobile || config.models.desktop) : config.models.desktop;
    if (!url) { this.onProgress(null); this.onStatus('Vehicle unavailable'); return; }
    if (!url.startsWith('/models/') || url.startsWith('//')) { this.onStatus('Model path must be local'); this.onProgress(null); return; }
    this.manager = new THREE.LoadingManager();
    this.manager.setURLModifier(path => {
      if (path.startsWith('blob:') || path.startsWith('data:')) return path;
      const resolved = new URL(path, location.href);
      if (resolved.origin !== location.origin || !/^\/(models|decoders)\//.test(resolved.pathname)) throw new Error('External model resources are not allowed');
      return path;
    });
    this.draco = new DRACOLoader(this.manager).setDecoderPath('/decoders/draco/');
    this.ktx = new KTX2Loader(this.manager).setTranscoderPath('/decoders/basis/').detectSupport(this.renderer);
    const loader = new GLTFLoader(this.manager).setDRACOLoader(this.draco).setKTX2Loader(this.ktx).setMeshoptDecoder(MeshoptDecoder);
    this.manager.onProgress = (item, loaded, total) => { if (!this.disposed && !item.startsWith('/decoders/')) this.onProgress(loaded === total ? null : {loaded,total,unit:'files'}); };
    loader.load(url, gltf => {
      if (this.disposed) { disposeObject(gltf.scene); return; }
      const model = gltf.scene; const parts = detectParts(model); let mode = detectModelMode(model,parts,gltf.parser.associations);
      if (mode === 'procedural-engine' && parts.size < 3) mode = 'unmapped-dissolve';
      console.info(`[CarScene] Detected ${mode}; parts: ${[...parts.keys()].join(', ') || 'none'}`);
      if (this.debugState) {
        const detected = partsManifest.filter(p => parts.has(p.id));
        this.debugState.detected = `${detected.length} detected`;
        this.partDebug = {};
        detected.forEach(part => { this.partDebug[part.label] = parts.get(part.id).length; this.partsFolder.add(this.partDebug, part.label).disable(); });
      }
      const rawBox = new THREE.Box3().setFromObject(model), size = rawBox.getSize(new THREE.Vector3());
      const longest = Math.max(size.x,size.y,size.z); if (!Number.isFinite(longest) || longest <= 0) { disposeObject(model); this.onStatus('Model has no visible geometry'); this.onProgress(null); return; }
      model.scale.setScalar(config.modelSize/longest); const box = new THREE.Box3().setFromObject(model); const center = box.getCenter(new THREE.Vector3()); model.position.set(-center.x,-box.min.y,-center.z);
      const wasInShowroom = this.showroomActive;
      if (wasInShowroom) this.showroom.exit();
      if (this.engine) this.engine.rotation.y=0;
      this.assembly?.apply(1);
      this.scene.add(model); this.model=model; model.updateMatrixWorld(true);
      if (mode === 'named-parts') { this.scene.remove(this.engine); disposeObject(this.engine); this.engine=null; }
      if (mode === 'merged-dissolve' || mode === 'unmapped-dissolve') this.uniforms = dissolveUniforms(new THREE.Box3().setFromObject(model));
      const originals = new Set(); this.vehicleLights = [];
      model.traverse(node => {
        if (!node.isMesh) return;
        node.material = (Array.isArray(node.material) ? node.material : [node.material]).map(material => { originals.add(material); const clone = material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial ? THREE.MeshStandardMaterial.prototype.copy.call(new THREE.MeshPhysicalMaterial(), material) : material.clone(); styleMaterial(clone,node.name); if(this.uniforms) applyDissolve(clone,this.uniforms); return clone; });
        let parent=node, isLight=false;
        while(parent && parent !== model.parent && !isLight){ isLight = ['headlights','taillights'].some(id=>parts.get(id)?.includes(parent)); parent=parent.parent; }
        for (const material of node.material) if (material.emissive && (isLight || /headlight|taillight|headlamp|taillamp/i.test(material.name))) this.vehicleLights.push(material);
        if (node.material.length === 1) node.material = node.material[0];
      });
      originals.forEach(material => material.dispose());
      this.mode=mode; this.parts=parts; this.assembly = new Assembly(this); this.setProgress(this.progress); if (wasInShowroom) this.showroom.enter(); this.onProgress(null); this.onStatus(this.uniforms ? 'Vehicle surface ready' : mode === 'procedural-engine' ? 'Procedural engine and vehicle ready' : 'Named vehicle parts ready'); this.onModelReady();
    }, event => { if (!this.disposed && event.lengthComputable) this.onProgress(event.loaded >= event.total ? null : {loaded:event.loaded,total:event.total,unit:'bytes'}); }, error => { if (!this.disposed) { this.onProgress(null); this.onStatus('Vehicle unavailable; showing engine'); } });
  }
  setupZoom() {
    this.onWheel = event => {
      if (!event.ctrlKey || this.controls.enabled) return;
      event.preventDefault();
      this.dollyOffset = THREE.MathUtils.clamp(this.dollyOffset + event.deltaY * config.assembly.zoomWheel, -config.assembly.zoomLimit, config.assembly.zoomLimit);
    };
    let distance = 0;
    const touchDistance = event => Math.hypot(event.touches[0].clientX-event.touches[1].clientX,event.touches[0].clientY-event.touches[1].clientY);
    this.onTouchStart = event => { if(event.touches.length===2) distance=touchDistance(event); };
    this.onTouchMove = event => { if(event.touches.length!==2 || !distance || this.controls.enabled) return; event.preventDefault(); const next=touchDistance(event); this.dollyOffset=THREE.MathUtils.clamp(this.dollyOffset-(next-distance)*config.assembly.pinchSensitivity,-config.assembly.zoomLimit,config.assembly.zoomLimit); distance=next; };
    this.onTouchEnd = () => { distance=0; };
    this.mount.addEventListener('wheel',this.onWheel,{passive:false});
    this.mount.addEventListener('touchstart',this.onTouchStart,{passive:true});
    this.mount.addEventListener('touchmove',this.onTouchMove,{passive:false});
    this.mount.addEventListener('touchend',this.onTouchEnd); this.mount.addEventListener('touchcancel',this.onTouchEnd);
  }
  setProgress(value) {
    if (this.showroomActive) return;
    this.progress = THREE.MathUtils.clamp(value,0,1);
    this.assembly?.apply(this.progress);
    const a=config.assembly, finish=THREE.MathUtils.clamp((this.progress-a.finishStart)/(a.finishEnd-a.finishStart),0,1);
    this.sheenLight.intensity=Math.sin(Math.PI*finish)*a.sheenIntensity; this.sheenLight.position.set(-5+10*finish,4,5);
    const flash=this.progress<a.flashPeak ? THREE.MathUtils.clamp((this.progress-a.finishEnd)/(a.flashPeak-a.finishEnd),0,1) : 1-THREE.MathUtils.clamp((this.progress-a.flashPeak)/(a.flashEnd-a.flashPeak),0,1);
    this.vehicleLights?.forEach(material=>{material.emissive.set(config.colors.light);material.emissiveIntensity=finish*a.lightIntensity+flash*a.flashIntensity;});
    this.onBuild(this.progress,this.assembly?.log(this.progress) || []);
    if (this.debugState) this.debugState.progress=this.progress;
    this.render();
  }
  resize() { if (!this.renderer || this.disposed) return; const w=Math.max(1,this.mount.clientWidth), h=Math.max(1,this.mount.clientHeight); this.camera.aspect=w/h; this.camera.updateProjectionMatrix(); this.renderer.setSize(w,h,false); this.composer?.setSize(w,h); this.render(); }
  render() { if (!this.renderer || this.disposed || !this.visible || document.hidden) return; if (this.composer) this.composer.render(); else this.renderer.render(this.scene,this.camera); }
  start() {
    if (this.running || this.disposed || document.hidden) return; this.visible=true; this.running=true; this.sampleLast=null; this.render(); let frames=0, last=performance.now();
    const tick = now => {
      if (!this.running) return;
      this.frame=requestAnimationFrame(tick);
      let needsRender=!this.modelRequested;
      if (!this.modelRequested) {
        if (this.sampleLast !== null) this.sampleDuration += Math.min(now-this.sampleLast, 250);
        this.sampleLast=now; this.sampleFrames++;
        if (this.sampleDuration >= config.quality.sampleMs) {
          const fps=this.sampleFrames*1000/this.sampleDuration;
          this.applyQuality(chooseQuality(this.qualityTier,fps,config.quality.thresholds));
          this.modelRequested=true; this.loadModel();
        }
      }
      if (this.controls.enabled && !this.reducedMotion) this.controls.update();
      else if (!this.reducedMotion && Math.abs(this.dollyOffset)>0.0001) { this.dollyOffset *= 1-config.assembly.zoomReturn; this.assembly?.apply(this.progress); needsRender=true; }
      if (needsRender) this.render();
      frames++; if (this.debugState && now-last>=1000) {this.debugState.fps=Math.round(frames*1000/(now-last)); frames=0; last=now;}
    };
    this.frame=requestAnimationFrame(tick);
  }
  applyQuality(tier) {
    this.qualityTier=tier; const quality=config.quality.tiers[tier];
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1,quality.dpr));
    this.shadow.visible=quality.shadows;
    if (!quality.bloom && this.composer) { this.composer.passes.forEach(pass=>pass.dispose?.()); this.composer.dispose(); this.composer=null; }
    this.resize();
    if (this.debugState) this.debugState.quality=tier;
  }
  stop() { this.running=false; this.visible=false; this.sampleLast=null; cancelAnimationFrame(this.frame); }
  dispose() {
    this.disposed=true; this.stop(); this.showroom?.dispose(); this.mount.removeEventListener('wheel',this.onWheel); this.mount.removeEventListener('touchstart',this.onTouchStart); this.mount.removeEventListener('touchmove',this.onTouchMove); this.mount.removeEventListener('touchend',this.onTouchEnd); this.mount.removeEventListener('touchcancel',this.onTouchEnd); this.resizeObserver?.disconnect(); this.controls?.removeEventListener('change',this.renderBound); this.controls?.dispose(); this.gui?.destroy(); this.draco?.dispose(); this.ktx?.dispose();
    this.composer?.passes.forEach(pass => pass.dispose?.()); this.composer?.dispose(); if (this.mount.__carScene===this) delete this.mount.__carScene; disposeObject(this.scene); this.environment?.dispose(); this.renderer?.dispose(); this.renderer?.domElement.remove();
  }
}
