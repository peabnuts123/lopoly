import { Matrix4 } from "@lopoly/engine/math/Matrix4";
import { Vector3 } from "@lopoly/engine/math/Vector3";
import { Transform } from "@lopoly/engine/transform/Transform";
import type { Rotation } from "@lopoly/engine/transform/Rotation";
import { Computed } from "@lopoly/engine/util/Computed";
import type { TransformDefinition } from "@lopoly/engine/loaders/definitions/model";
import type { DrawTask, IEngine } from "@lopoly/engine/Engine";

import type { ModelMaterialOverrides } from "../ModelMaterialOverrides";
import { MeshPrimitiveCache } from "../MeshPrimitiveCache";
import { ModelPartGeometry } from "../geometry";
import { createJointMatricesComputed } from "../util/createJointMatricesComputed";
import type { ModelPart } from '../ModelPart';
import type { MeshSkinInstance } from "./MeshSkinInstance";

export interface ModelPartInstanceConstructorArgs {
  name: string;
  transform: TransformDefinition;
  primitiveCaches: MeshPrimitiveCache[];
  parent?: ModelPartInstance;
  skin: MeshSkinInstance | undefined;
}

/**
 * Instantiated version of {@link ModelPart}.
 * A node in the hierarchy of a model instance. Can represent a mesh (with or without a skin/skeleton)
 * or a non-visual "bone" used only in rendering calculations.
 */
export class ModelPartInstance {
  public readonly name: string;
  public readonly primitiveCaches: MeshPrimitiveCache[]; // @TODO Does it need a better name?
  public readonly geometry: ModelPartGeometry;
  private readonly _transform: Transform<ModelPartInstance>;
  private readonly _skin: MeshSkinInstance | undefined;
  private readonly jointMatricesComputed: Computed<Matrix4[]> | undefined;

  public constructor({ name, transform, primitiveCaches, parent, skin }: ModelPartInstanceConstructorArgs) {
    this.name = name;
    this.primitiveCaches = primitiveCaches;
    this._transform = new Transform<ModelPartInstance>(this, parent?.transform);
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

  private tmp_draw_worldMatrix = Matrix4.identity();
  private tmp_draw_jointMatricesBytes: Float32Array | undefined;
  private tmp_draw_modelViewMatrix: Matrix4 = new Matrix4();
  public draw(
    engine: IEngine,
    drawQueue: DrawTask[],
    viewMatrix: Matrix4,
    worldMatrix: Matrix4,
    materialOverrides: ModelMaterialOverrides,
    renderLayer: number,
  ): void {
    // Don't bother doing math unless we need to draw something
    if (this.primitiveCaches.length === 0) return;

    // World matrix (may / may not be premultiplied)
    this.tmp_draw_worldMatrix
      .setValue(worldMatrix);

    if (this.jointMatricesComputed !== undefined) {
      // Model has skin
      // Initialise / resize joint matrix buffer
      const JointMatricesTotalBytes = engine.config.models.maxBones * 16;
      if (this.tmp_draw_jointMatricesBytes === undefined || this.tmp_draw_jointMatricesBytes.length !== JointMatricesTotalBytes) {
        this.tmp_draw_jointMatricesBytes = new Float32Array(JointMatricesTotalBytes);
      }

      // Write joint matrices to matrix buffer
      const jointMatrices = this.jointMatricesComputed.value;
      for (let i = 0; i < jointMatrices.length; i++) {
        jointMatrices[i].writeTo(this.tmp_draw_jointMatricesBytes, i * 16);
      }
    } else {
      // Model has no skin
      // @NOTE Premultiply world matrix by local matrix as it is needed
      // by both vertex position AND vertex normal
      this.tmp_draw_worldMatrix
        .multiplySelf(this.localMatrix);
    }

    const drawTaskUniforms: DrawTask['uniforms'] = {
      worldMatrix: this.tmp_draw_worldMatrix,
      skinWeights: this.tmp_draw_jointMatricesBytes,
    };

    this.tmp_draw_modelViewMatrix
      .setValue(viewMatrix)
      .multiplySelf(this.tmp_draw_worldMatrix);

    for (const primitiveCache of this.primitiveCaches) {
      const material = materialOverrides.getResult(primitiveCache.geometry.defaultMaterialDefinition.name);
      const primitiveInstance = primitiveCache.getOrCreate(material);
      primitiveInstance.draw(
        drawQueue,
        renderLayer,
        this.tmp_draw_modelViewMatrix,
        material,
        drawTaskUniforms,
      );
    }
  }

  public get transform(): Transform<ModelPartInstance> { return this._transform; }
  public get skin(): MeshSkinInstance | undefined { return this._skin; }
  public get parent(): ModelPartInstance | undefined { return this.transform.parent?.node; }
  public get children(): ModelPartInstance[] { return this.transform.children.map((childTransform) => childTransform.node); }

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
