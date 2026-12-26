import { type IScene } from "@lopoly/engine/scene/Scene";
import { SceneNode } from "@lopoly/engine/scene/SceneNode";
import { DrawableSceneNode } from "@lopoly/engine/scene/DrawableSceneNode";
import type { DrawTask, IEngine } from "@lopoly/engine/Engine";
import type { Model, ModelInstance } from "@lopoly/engine/models";
import { Animation } from "@lopoly/engine/animation";
import type { Material } from "@lopoly/engine/materials/Material";
import { type IWireframeDrawable, type WireframeFaces } from "@lopoly/engine/util/DebugDraw";
import { ModelMaterialOverrides } from "@lopoly/engine/models/ModelMaterialOverrides";
import { ModelNodeGeometry } from "@lopoly/engine/models/geometry";

export class ModelNode extends DrawableSceneNode implements IWireframeDrawable {
  private _model: Model;
  private _modelInstance: ModelInstance;
  private _animationSourceOverride: Model | undefined;

  private currentAnimationTime: number = 0;
  private currentAnimation: Animation | undefined;
  private currentAnimationSpeed: number = 1;

  public renderLayer: number = 0;
  public readonly materialOverrides: ModelMaterialOverrides;
  private _geometry: ModelNodeGeometry;

  public constructor(scene: IScene, name: string, model: Model, parent?: SceneNode) {
    super(scene, name, parent);
    this._model = model;
    this._modelInstance = model.createInstance();
    this.materialOverrides = new ModelMaterialOverrides(model.materialOverrides);
    this._geometry = new ModelNodeGeometry({
      modelGeometry: this._modelInstance.geometry,
      worldMatrixComputed: this.worldMatrixComputed,
    });
  }

  public setMaterialOverride(materialName: string, material: Material): void {
    this.materialOverrides.setOverride(materialName, material);
  }

  public removeMaterialOverride(materialName: string): void {
    this.materialOverrides.removeOverride(materialName);
  }

  public playAnimation(animationName: string, speed: number = 1): void {
    if (!this.enabled) return;

    const animation = this.animationSource.animations.find((animation) => animation.name === animationName);
    if (!animation) {
      throw new Error(`Cannot play animation. No animation exists with name '${animationName}'`);
    }
    if (this.currentAnimation !== animation) {
      this.currentAnimation = animation;
      this.currentAnimationTime = 0;
    }
    this.currentAnimationSpeed = speed;
  }

  public stopAnimation(): void {
    this.currentAnimation = undefined;
    this.currentAnimationTime = 0;
    this.currentAnimationSpeed = 1;
  }

  public draw(engine: IEngine, drawQueue: DrawTask[]): void {
    const viewMatrix = engine.activeScene?.activeCamera?.viewMatrix;

    // No scene or no camera = no draw tasks
    if (viewMatrix !== undefined) {
      this.modelInstance.draw(engine, drawQueue, viewMatrix, this.worldMatrix, this.materialOverrides, this.renderLayer);
    }
  }

  public override onUpdate(dt: number, _time: number): void {
    if (this.currentAnimation) {
      for (const channel of this.currentAnimation.channels) {
        channel.update(this.currentAnimationTime, this.modelInstance);
      }
      this.currentAnimationTime += dt * this.currentAnimationSpeed;
      // @TODO looping controls
      if (this.currentAnimationTime > this.currentAnimation.length) {
        this.currentAnimationTime %= this.currentAnimation.length;
      }
    }
  }

  public getWireframeFaces(): WireframeFaces {
    return this.geometry.allTriangles;
  }

  /**
   * Get the {@link Model} that this {@link ModelNode} references.
   */
  public getModel(): Model {
    return this._model;
  }

  /**
   * Change the {@link Model} that this node references.
   * This will replace {@link modelInstance},
   * and reset the {@link ModelMaterialOverrides.parent material overrides parent} of this
   * node (to the new model).
   *
   * If this node has no custom {@link animationSource} specified,
   * the current animation will be stopped, otherwise, the current animation will continue.
   * @param model Model to set.
   */
  public setModel(model: Model): void {
    // @NOTE Update overrides first to ensure thrown error prevents further mutation
    this.materialOverrides.parent = model.materialOverrides;

    // @NOTE Stop animation if animation source is changing
    if (this._animationSourceOverride === undefined) {
      this.stopAnimation();
    }

    this._model = model;
    this._modelInstance = model.createInstance();

    this._geometry = new ModelNodeGeometry({
      modelGeometry: this.modelInstance.geometry,
      worldMatrixComputed: this.worldMatrixComputed,
    });
  }

  public get animationSource(): Model { return this._animationSourceOverride ?? this._model; }
  public set animationSource(value: Model) {
    this.stopAnimation();
    this._animationSourceOverride = value;
  }

  /**
   * Instantiated form of the current model.
   */
  public get modelInstance(): ModelInstance { return this._modelInstance; }

  public get geometry(): ModelNodeGeometry { return this._geometry; }
}
