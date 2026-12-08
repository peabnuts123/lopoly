import type { GLTF } from '@gltf-transform/core';

import { AccessorComponentType } from '@lopoly/engine/loaders';
import { BufferType } from '@lopoly/engine/util';

/**
 * Contents of a valid .obj file containing
 * a simple model containing a single triangle.
 */
export const SimpleObj = `
v 0 0 0
v 1 0 0
v 0 1 0
f 1 2 3
`;

/**
 * Contents of a valid .gltf file containing
 * a simple model containing a single triangle.
 */
export const SimpleGltf = (() => {
  const vertices = new Float32Array([
    0.0, 0.0, 0.0,
    1.0, 0.0, 0.0,
    0.0, 1.0, 0.0,
  ]);

  const definition: GLTF.IGLTF = {
    "asset": {
      "version": "2.0",
    },
    "scene": 0,
    "scenes": [{
      "nodes": [0],
    }],
    "nodes": [{
      "mesh": 0,
    }],
    "meshes": [{
      "primitives": [{
        "attributes": { "POSITION": 0 },
      }],
    }],
    "buffers": [{
      "uri": `data:application/octet-stream;base64,${Buffer.from(vertices.buffer).toString('base64')}`,
      "byteLength": vertices.byteLength,
    }],
    "bufferViews": [{
      "buffer": 0,
      "byteOffset": 0,
      "byteLength": vertices.byteLength,
      "target": BufferType.ARRAY_BUFFER,
    }],
    "accessors": [{
      "bufferView": 0,
      "byteOffset": 0,
      "componentType": AccessorComponentType.FLOAT,
      "count": vertices.length / 3,
      "type": "VEC3",
      "max": [1.0, 1.0, 0.0],
      "min": [0.0, 0.0, 0.0],
    }],
  };

  return JSON.stringify(definition);
})();
