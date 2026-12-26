import { Matrix4 } from "@lopoly/engine/math/Matrix4";
import { Computed } from "@lopoly/engine/util/Computed";
import type { ModelPartInstance } from "../instances";
import type { ModelPart } from "../ModelPart";

/**
 * Create a {@link Computed} that calculates matrices for a skinned mesh,
 * used to compute vertex positions based on bones.
 * @param skeleton List of bones in the skeleton.
 * @param inverseBindMatrices Inverse bind matrices for each joint.
 */
export function createJointMatricesComputed(
  skeleton: readonly (ModelPart|ModelPartInstance)[],
  inverseBindMatrices: readonly Matrix4[],
): Computed<Matrix4[]> {
  return new Computed<Matrix4[]>(skeleton.map(() => new Matrix4()), {
    dependencies: [
      ...skeleton.map((bone) => bone.localMatrixComputed),
    ],
    recompute: (self) => {
      for (let i = 0; i < skeleton.length; i++) {
        self[i]
          .setValue(skeleton[i].localMatrixComputed.value)
          .multiplySelf(inverseBindMatrices[i]);
      }
    },
  });
}
