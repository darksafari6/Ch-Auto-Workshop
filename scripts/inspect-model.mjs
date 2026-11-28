import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import { MeshoptDecoder } from 'meshoptimizer';

const filename = process.argv[2];
if (!filename) {
  console.error('Usage: npm run inspect:model -- path/to/model.glb');
  process.exit(1);
}
try {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'meshopt.decoder': MeshoptDecoder,
  });
  const doc = await io.read(filename);
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    const matrix = node.getWorldMatrix();
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    let triangles = 0;
    const materials = new Set();
    for (const primitive of mesh?.listPrimitives() || []) {
      const positions = primitive.getAttribute('POSITION');
      const count = primitive.getIndices()?.getCount() ?? positions?.getCount() ?? 0;
      const mode = primitive.getMode();
      triangles += mode === 4 ? Math.floor(count / 3) : (mode === 5 || mode === 6 ? Math.max(0, count - 2) : 0);
      materials.add(primitive.getMaterial()?.getName() || '(unnamed/default)');
      const p = [0, 0, 0];
      for (let i = 0; i < (positions?.getCount() || 0); i++) {
        positions.getElement(i, p);
        const world = [matrix[0]*p[0]+matrix[4]*p[1]+matrix[8]*p[2]+matrix[12], matrix[1]*p[0]+matrix[5]*p[1]+matrix[9]*p[2]+matrix[13], matrix[2]*p[0]+matrix[6]*p[1]+matrix[10]*p[2]+matrix[14]];
        world.forEach((v, axis) => { min[axis] = Math.min(min[axis], v); max[axis] = Math.max(max[axis], v); });
      }
    }
    const bounds = min[0] === Infinity ? 'none (no mesh)' : `${min.map(v=>v.toFixed(3)).join(', ')} to ${max.map(v=>v.toFixed(3)).join(', ')}`;
    console.log(`${node.getName() || '(unnamed node)'}\n  bounds (world, rest pose): ${bounds}\n  triangles: ${triangles}\n  materials: ${[...materials].join(', ') || 'none'}`);
  }
} catch (error) {
  console.error(`Cannot inspect ${filename}: ${error.message}`);
  process.exitCode = 1;
}
