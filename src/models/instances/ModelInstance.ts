import type { Matrix4 } from "@lopoly/engine/math/Matrix4";
import type { DrawTask, IEngine } from "@lopoly/engine/Engine";
import { Animation } from "@lopoly/engine/animation/Animation";

import { ModelMaterialOverrides } from "../ModelMaterialOverrides";
import { ModelGeometry } from "../geometry";
import { ModelConfig } from "../ModelConfig";
import type { Model } from '../Model';
import type { MeshPrimitive } from '../MeshPrimitive';
import type { ModelPartInstance } from "./ModelPartInstance";


/**
 * Instantiated version of {@link Model}.
 * Comprised of a hierarchy of {@link ModelPartInstance}s, which are comprised
 * of a collection of {@link MeshPrimitive}s (or not in the case of a bone).
 * ```
 * ModelInstance => (0..*) ModelPartInstance => (0..*) MeshPrimitive
 * ```
 */
export class ModelInstance {
  // @TODO Are these public or do we have methods like `forEachPart` and `findPartWithName` or whatever.
  public readonly rootParts: ModelPartInstance[];
  public readonly allParts: ModelPartInstance[];
  public readonly animations: Animation[];
  public readonly geometry: ModelGeometry;
  public readonly config: ModelConfig;

  public constructor(
    rootParts: ModelPartInstance[],
    allParts: ModelPartInstance[],
    animations: Animation[],
    config: ModelConfig,
  ) {
    this.rootParts = rootParts;
    this.allParts = allParts;
    this.animations = animations;
    // @TODO How can we cache this across instances (but not instances that are different e.g. animated)
    this.config = config;
    this.geometry = new ModelGeometry(allParts, config);
  }

  /**
   * Get all unique material names used by any part of this model.
   */
  public getAllMaterialNames(): string[] {
    const allMaterialNames = new Set<string>();

    for (const modelPart of this.allParts) {
      for (const primitiveCache of modelPart.primitiveCaches) {
        allMaterialNames.add(primitiveCache.geometry.defaultMaterialDefinition.name);
      }
    }

    return [...allMaterialNames.values()];
  }

  public draw(engine: IEngine, drawQueue: DrawTask[], viewMatrix: Matrix4, worldMatrix: Matrix4, materialOverrides: ModelMaterialOverrides, renderLayer: number): void {
    for (const modelPart of this.allParts) {
      modelPart.draw(
        engine,
        drawQueue,
        viewMatrix,
        worldMatrix,
        materialOverrides,
        renderLayer,
      );
    }
  }
}
