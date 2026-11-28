// Patterns match node names, not materials. Adapt them to the supplied GLB.
export const partsManifest = [
  ['engine-block', /engine[_ .-]*block|^engine$/i, 'engine', 1, 'ENGINE BLOCK'],
  ['cylinder-head', /cylinder[_ .-]*head/i, 'engine', 1, 'CYLINDER HEAD'],
  ['pistons', /piston/i, 'engine', 1, 'PISTONS'],
  ['intake', /intake[_ .-]*manifold|^intake$/i, 'engine', 1, 'INTAKE MANIFOLD'],
  ['belts', /belt|pulley/i, 'engine', 1, 'BELTS & PULLEYS'],
  ['injectors', /injector/i, 'engine', 2, 'INJECTORS'],
  ['turbo', /turbo/i, 'engine', 1, 'TURBO'],
  ['exhaust-manifold', /exhaust[_ .-]*manifold/i, 'engine', 1, 'EXHAUST MANIFOLD'],
  ['exhaust', /exhaust[_ .-]*pipe|catalytic|catalyst/i, 'drivetrain', 2, 'EXHAUST & CATALYTIC CONVERTER'],
  ['radiator', /radiator/i, 'engine', 1, 'RADIATOR'],
  ['battery', /battery/i, 'engine', 1, 'BATTERY'],
  ['transmission', /transmission|gearbox/i, 'drivetrain', 2, 'TRANSMISSION'],
  ['driveshaft', /drive[_ .-]*shaft|prop[_ .-]*shaft/i, 'drivetrain', 2, 'DRIVESHAFT'],
  ['subframe', /sub[_ .-]*frame/i, 'chassis', 2, 'SUBFRAME'],
  ['suspension-arms', /suspension[_ .-]*arm|control[_ .-]*arm/i, 'chassis', 3, 'SUSPENSION ARMS'],
  ['springs-dampers', /spring|damper|shock[_ .-]*absorber|strut/i, 'chassis', 3, 'SPRINGS & DAMPERS'],
  ['brake-discs', /brake[_ .-]*(disc|disk|rotor)/i, 'wheels', 3, 'BRAKE DISCS'],
  ['brake-calipers', /brake[_ .-]*caliper|caliper/i, 'wheels', 3, 'BRAKE CALIPERS'],
  ['wheels', /^(?!.*steering).*wheel|rim/i, 'wheels', 3, 'WHEELS'],
  ['tyres', /tyre|tire/i, 'wheels', 3, 'TYRES'],
  ['chassis', /floor|chassis/i, 'chassis', 2, 'FLOOR & CHASSIS'],
  ['doors', /door/i, 'body', 4, 'DOORS'],
  ['hood', /hood|bonnet/i, 'body', 4, 'HOOD'],
  ['trunk', /trunk|boot[_ .-]*lid/i, 'body', 4, 'TRUNK LID'],
  ['bumpers', /bumper/i, 'body', 4, 'BUMPERS'],
  ['fenders', /fender|wing[_ .-]*panel/i, 'body', 4, 'FENDERS'],
  ['roof', /roof/i, 'body', 4, 'ROOF'],
  ['windows', /window|glass|windscreen|windshield/i, 'glass', 5, 'WINDOWS'],
  ['headlights', /head[_ .-]*(light|lamp)/i, 'lights', 5, 'HEADLIGHTS'],
  ['taillights', /tail[_ .-]*(light|lamp)|rear[_ .-]*(light|lamp)/i, 'lights', 5, 'TAILLIGHTS'],
  ['mirrors', /mirror/i, 'body', 4, 'MIRRORS'],
  ['seats', /seat/i, 'interior', 5, 'SEATS'],
  ['steering-wheel', /steering[_ .-]*wheel/i, 'interior', 5, 'STEERING WHEEL'],
].map(([id, pattern, group, chapter, label]) => ({id, pattern, group, chapter, label}));

export function detectParts(root) {
  const found = new Map();
  root.traverse(node => {
    if (!node.name || !node.children.length && !node.isMesh) return;
    for (const part of partsManifest) {
      if (part.pattern.test(node.name)) {
        if (!found.has(part.id)) found.set(part.id, []);
        found.get(part.id).push(node);
      }
    }
  });
  return found;
}

export function detectModelMode(root, parts, associations) {
  let meshes = 0; let mapped = 0; const sourceMeshes = new Set();
  root.traverse(node => { if (node.isMesh) { meshes++; const index = associations?.get(node)?.meshes; if (index !== undefined) { sourceMeshes.add(index); mapped++; } } });
  if (meshes > 0 && (meshes === 1 || (sourceMeshes.size === 1 && mapped === meshes))) return 'merged-dissolve';
  const hasInternals = ['cylinder-head','pistons','intake','turbo','exhaust-manifold','belts'].some(id => parts.has(id));
  return parts.has('engine-block') && hasInternals ? 'named-parts' : 'procedural-engine';
}
