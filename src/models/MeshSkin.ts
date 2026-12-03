import type { Matrix4 } from "@lopoly/engine/math/Matrix4";
import type { ModelPart } from "./ModelPart";

/**
 * Contains data about the bones making up the skin of a mesh.
 */
export class MeshSkin {
  public readonly skeleton: ModelPart[];
  public readonly inverseBindMatrices: Matrix4[];

  public constructor(skeleton: ModelPart[], inverseBindMatrices: Matrix4[]) {
    this.skeleton = skeleton;
    this.inverseBindMatrices = inverseBindMatrices;
  }
}
