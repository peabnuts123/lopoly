import { Matrix4 } from "@lopoly/engine/math/Matrix4";
import { Vector3 } from "@lopoly/engine/math/Vector3";
import { Transform } from "@lopoly/engine/transform/Transform";
import type { Rotation } from "@lopoly/engine/transform/Rotation";
import { Computed } from "@lopoly/engine/util/Computed";
import type { ModelPartDefinition, TransformDefinition } from "@lopoly/engine/loaders/definitions/model";
import type { IEngine } from "@lopoly/engine/Engine";

import { MeshSkin } from "./MeshSkin";
import { MeshPrimitiveCache } from "./MeshPrimitiveCache";
import { MeshSkinInstance, ModelPartInstance } from "./instances";
import { ModelPartGeometry } from "./geometry";
import { createJointMatricesComputed } from "./util/createJointMatricesComputed";

export interface ModelPartConstructorArgs {
  name: string;
  transform: TransformDefinition;
  primitiveCaches: MeshPrimitiveCache[];
  parent?: ModelPart;
  skin: MeshSkin | undefined;
}

/**
 * A node in the hierarchy of a model. Can represent a mesh (with or without a skin/skeleton)
 * or a non-visual "bone" used only in rendering calculations.
 */
export class ModelPart {
  public readonly name: string;
  public readonly primitiveCaches: MeshPrimitiveCache[]; // @TODO Does it need a better name?
  public readonly geometry: ModelPartGeometry;
  private readonly _transform: Transform<ModelPart>;
  private readonly _skin: MeshSkin | undefined;
  private readonly jointMatricesComputed: Computed<Matrix4[]> | undefined;


  private constructor({ name, transform, primitiveCaches, parent, skin }: ModelPartConstructorArgs) {
    this.name = name;
    this.primitiveCaches = primitiveCaches;
    this._transform = new Transform<ModelPart>(this, parent?.transform);
    this._transform.position = transform.position;
    this._transform.rotation.q = transform.rotation;
    this._transform.scale = transform.scale;
    this._skin = skin;

    if (this.skin) {
      this.jointMatricesComputed = createJointMatricesComputed(this.skin.skeleton, this.skin.inverseBindMatrices);
    }

    this.geometry = new ModelPartGeometry({
      primitiveCaches,
      localMatrixComputed: this.localMatrixComputed,
      skinJointMatricesComputed: this.jointMatricesComputed,
    });
  }

  public createInstance(parentInstance: ModelPartInstance | undefined, skin: MeshSkinInstance | undefined): ModelPartInstance {
    const instance = new ModelPartInstance({
      name: this.name,
      transform: {
        position: this.position,
        rotation: this.rotation.q,
        scale: this.scale,
      },
      parent: parentInstance,
      primitiveCaches: this.primitiveCaches,
      skin,
    });

    return instance;
  }

  public static fromDefinition(engine: IEngine, definition: ModelPartDefinition, parent: ModelPart | undefined, skin: MeshSkin | undefined): ModelPart {
    const primitiveDefinitions = definition.mesh?.primitives ?? [];
    const meshPrimitives = primitiveDefinitions.map((definition) => new MeshPrimitiveCache(engine, definition));

    return new ModelPart({
      name: definition.name,
      parent,
      transform: definition.transform,
      primitiveCaches: meshPrimitives,
      skin,
    });
  }

  public get transform(): Transform<ModelPart> { return this._transform; }
  public get skin(): MeshSkin | undefined { return this._skin; }
  public get parent(): ModelPart | undefined { return this.transform.parent?.node; }
  public get children(): ModelPart[] { return this.transform.children.map((childTransform) => childTransform.node); }

  public get position(): Vector3 { return this.transform.position; }
  public set position(value: Vector3) { this.transform.position = value; }
  public get rotation(): Rotation { return this.transform.rotation; }
  public get scale(): Vector3 { return this.transform.scale; }
  public set scale(value: Vector3) { this.transform.scale = value; }

  public get absolutePosition(): Vector3 { return this.transform.absolutePosition; }
  public set absolutePosition(value: Vector3) { this.transform.absolutePosition = value; }
  public get absoluteRotation(): Rotation { return this.transform.absoluteRotation; }
  public get absoluteScale(): Vector3 { return this.transform.absoluteScale; }
  public set absoluteScale(value: Vector3) { this.transform.absoluteScale = value; }

  public get localMatrix(): Matrix4 { return this.transform.worldMatrix; }
  public get localMatrixComputed(): Computed<Matrix4> { return this.transform.worldMatrixComputed; }

  public get hasSkin(): boolean { return this.skin !== undefined; }
}
