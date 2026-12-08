import { describe, test, expect } from 'vitest';

import { MockEngine } from '@test/mock/MockEngine';
import { MockFileSystem } from '@test/mock/MockFileSystem';
import { SimpleObj, SimpleGltf } from '@test/mock/assets';

import { ObjLoader } from '../loaders';
import { Model } from './Model';

describe(Model.name, () => {
  describe(`${Model['load'].name}()`, () => {
    test("Unrecognised file extension throws an error", async () => {
      // Setup
      const mockEngine = new MockEngine();
      const path = '/models/foo.mock';

      // Test
      const testFunc = async (): Promise<void> => {
        await Model.load(mockEngine, path);
      };

      // Assert
      await expect(testFunc).rejects.toThrow(`Cannot automatically determine loader to use for file`);
    });
    test.each([
      { path: '/model/foo.gltf', description: "glTF file extension" }, // @NOTE Obj file stored in .gltf path
      { path: '/model/foo.mock', description: "Unrecognised file extension" },
    ])("Manually specifying loader overrides automatic detection: $description", async ({ path }) => {
      // Setup
      const mockFileSystem = new MockFileSystem({
        [path]: SimpleObj,
      });
      const mockEngine = new MockEngine({ fileSystem: mockFileSystem });

      // Test
      const model = await Model.load(mockEngine, path, { loader: ObjLoader });

      // Assert
      expect(model).not.toBeUndefined();
    });
    test("Loads a valid .obj file successfully", async () => {
      // Setup
      const path = '/models/foo.obj';
      const mockFileSystem = new MockFileSystem({
        [path]: SimpleObj,
      });
      const mockEngine = new MockEngine({ fileSystem: mockFileSystem });

      // Test
      const model = await Model.load(mockEngine, path);

      // Assert
      expect(model).not.toBeUndefined();
    });
    test("Loads a valid .gltf file successfully", async () => {
      // Setup
      const path = '/models/foo.gltf';
      const mockFileSystem = new MockFileSystem({
        [path]: SimpleGltf,
      });
      const mockEngine = new MockEngine({ fileSystem: mockFileSystem });

      // Test
      const model = await Model.load(mockEngine, path);

      // Assert
      expect(model).not.toBeUndefined();
    });
  });
});
