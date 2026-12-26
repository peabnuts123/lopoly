import type { MeshSkin } from '../MeshSkin';
import type { Matrix4 } from "@lopoly/engine/math/Matrix4";
import type { ModelPartInstance } from "./ModelPartInstance";

/**
 * Instantiated version of {@link MeshSkin}.
 * Contains data about the bones making up the skin of a specific mesh instance.
 */
export class MeshSkinInstance {
  public readonly skeleton: ModelPartInstance[];
  public readonly inverseBindMatrices: Matrix4[];

  public constructor(skeleton: ModelPartInstance[], inverseBindMatrices: Matrix4[]) {
    this.skeleton = skeleton;
    this.inverseBindMatrices = inverseBindMatrices;
  }
}
