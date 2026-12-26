import type { ModelLoader } from './ModelLoader';
import { GltfLoader } from './GltfLoader';
import { ObjLoader } from './ObjLoader';

export * from './config';
export * from './definitions';
export * from './GltfLoader';
export * from './ModelLoader';
export * from './ObjLoader';


export const ModelLoaderManifest: Record<string, ModelLoader> = {
  // @NOTE Keys MUST be lower case !
  '.glb': GltfLoader,
  '.gltf': GltfLoader,
  '.obj': ObjLoader,
};
