import { Vector3, type Vector3Like } from "@lopoly/engine/math/Vector3";
import { DegreesToRadians } from "@lopoly/engine/math/util";
import { Matrix4 } from "@lopoly/engine/math/Matrix4";
import type { Ubo } from "@lopoly/engine/materials/Ubo";
import { SceneNode } from "@lopoly/engine/scene/SceneNode";
import type { IScene } from "@lopoly/engine/scene/Scene";

export const CameraUboPropertyNames = [
  'viewProjectionMatrix',
  'cameraPosition',
] as const;
export type CameraUboPropertyName = (typeof CameraUboPropertyNames)[number];
export type CameraUbo = Ubo<CameraUboPropertyName>;
export const CameraUboName = 'Camera';
export const CameraUboIndex = 1;

/**
 * Camera node that displays the scene.
 *
 * The engine will use the most recently created enabled camera for rendering.
 * Disabling a camera will switch rendering to the next
 * most-recently created enabled camera. Re-enabling will take control again.
 */
export class CameraNode extends SceneNode {
  public fov: number;
  public near: number = 0.1;
  public far: number = 100;

  public readonly viewProjectionMatrix = new Matrix4();
  public readonly viewMatrix = new Matrix4();
  public readonly projectionMatrix = new Matrix4();


  private uboCameraPositionData_tmp = new Float32Array(3);

  public constructor(scene: IScene, name: string, fov: number, parent?: SceneNode) {
    super(scene, name, parent);
    this.fov = fov;

    scene.registerCamera(this);
  }

  private tmp_bindToUbo_viewProjectionMatrixBuffer = new Float32Array(16);
  public bindToUbo(gl: WebGL2RenderingContext, ubo: CameraUbo): void {
    this.viewProjectionMatrix.writeTo(this.tmp_bindToUbo_viewProjectionMatrixBuffer);
    ubo.setProperty(gl, 'viewProjectionMatrix', this.tmp_bindToUbo_viewProjectionMatrixBuffer);

    const absolutePosition = this.absolutePosition;
    this.uboCameraPositionData_tmp[0] = absolutePosition.x;
    this.uboCameraPositionData_tmp[1] = absolutePosition.y;
    this.uboCameraPositionData_tmp[2] = absolutePosition.z;
    ubo.setProperty(gl, 'cameraPosition', this.uboCameraPositionData_tmp);
  }

  public override onUpdate(dt: number, time: number): void {
    super.onUpdate(dt, time);
    this.recalculateViewProjectionMatrix();
  }

  private tmp_pointAt = Vector3.zero();
  public pointAt(target: Vector3Like): void {
    this.tmp_pointAt
      .setValue(target)
      .subtractSelf(this.absolutePosition);
    this.absoluteRotation.q.fromLookDirectionSelf(this.tmp_pointAt);
  }

  private recalculateViewProjectionMatrix(): void {
    this.viewMatrix
      .setValue(this.worldMatrix)
      .invertSelf();

    // @TODO cache this matrix
    this.projectionMatrix.perspectiveSelf(
      this.fov * DegreesToRadians,
      this.scene.engine.canvas.width / this.scene.engine.canvas.height,
      this.near,
      this.far,
    );

    this.viewProjectionMatrix
      .setValue(this.projectionMatrix)
      .multiplySelf(this.viewMatrix);
  }

  public onDestroyed(): void {
    this.scene.deregisterCamera(this);
  }
}
