import { describe, expect, test } from 'vitest';

import { Material } from '@lopoly/engine/materials/Material';
import { MaterialDefaults } from '@lopoly/engine/materials/MaterialInstance';

import { ModelMaterialOverrides } from './ModelMaterialOverrides';
import { Color4 } from '../math';

/*
- "Default value" is the model's default material value; "empty value" is the engine default value
- Tests that change state should read the computed result before and after the change
- Tests that change parent should also check an existing child's computed result

  @TODO Test backlog
  - Default materials parent (describe block)
    - No override returns default value
    - With an override returns overridden value
    - With "unset" override returns empty value
    - With undefined override returns default value
    - Removing an override with value "unset" changes the computed result to default value
    - Removing an override with a value changes the computed result to default value
    - Removing an override with value undefined maintains the default value
    - Changing parent to another set of default materials changes the computed result to the new default value
    - `Changing parent to another ${ModelMaterialOverrides.name} instance changes the computed result to inherit new overrides correctly`
    - Changing parent from a defined default value to undefined changes the computed result to empty value
  - Override layer parent (describe block)
    - No override when parent has a defined value returns inherited value
    - No override when parent has value "unset" returns empty value
    - No override when parent has value undefined returns default value
    - With an override when parent has a defined override returns the local override
    - With "unset" override when parent has a defined override returns empty value
    - With undefined override when parent has a defined override returns the inherited value
    - With an override when parent has override "unset" returns the local override
    - With "unset" override when parent has override "unset" returns empty value
    - With undefined override when parent has override "unset" returns empty value
    - With an override when parent has undefined override returns the local override
    - With "unset" override when parent has undefined override returns empty value
    - With undefined override when parent has undefined override returns the default value
    - Removing an override with value "unset" and defined parent override changes the computed result to inherited value
    - Removing an override with a value and defined parent override changes the computed result to inherited value
    - Removing an override with value undefined and defined parent override maintains the inherited value
    - Removing an override with value "unset" and parent override "unset" maintains empty value
    - Removing an override with a value and parent override "unset" changes the computed result to empty value
    - Removing an override with value undefined and parent override "unset" maintains empty value
    - Removing an override with value "unset" and undefined parent override changes the computed result to the default value
    - Removing an override with a value and undefined parent override changes the computed result to the default value
    - Removing an override with value undefined and undefined parent override maintains the default value
    - Changing parent to a set of default materials changes the computed result to inherit those values instead
    - `Changing parent to another ${ModelMaterialOverrides.name} instance changes the computed result to inherit new overrides correctly`
    - Changing parent maintains local overrides
  - Changing overrides (describe block)
    - Adding an override after reading the computed result changes the computed result to the overridden value
    - Replacing an override material changes the computed result to the new overridden value
    - Changing a local override property from a defined value to another defined value changes the computed result to the new overridden value
    - Changing a local override property from a defined value to "unset" changes the computed result to empty value
    - Changing a local override property from a defined value to undefined changes the computed result to inherited value
    - Changing a local override property from "unset" to a defined value changes the computed result to the overridden value
    - Changing a local override property from "unset" to undefined changes the computed result to inherited value
    - Changing a local override property from undefined to a defined value changes the computed result to the overridden value
    - Changing a local override property from undefined to "unset" changes the computed result to empty value
    - Changing an inherited override property from a defined value to another defined value changes the computed result to the new inherited value
    - Changing an inherited override property from a defined value to "unset" changes the computed result to empty value
    - Changing an inherited override property from a defined value to undefined changes the computed result to default value
    - Changing a default material property changes the computed result for an inherited property
    - Changing a default material property maintains a local override for that property
  - Multiple override layers (describe block)
    - No local override when parent and grandparent have different defined overrides returns the parent's overridden value
    - With a defined override after an intermediate "unset" override returns the later overridden value
    - Adding an ancestor override changes an existing descendant's computed result to the inherited value
    - Changing an ancestor override material changes an existing descendant's computed result to the new inherited value
    - Removing an ancestor override changes an existing descendant's computed result to the value inherited from the remaining layers
  - Independent computed results (describe block)
    - Changing a child's override maintains the parent's and a sibling's computed results
    - Changing a shared parent's override changes both children's inherited values
    - Changing a shared parent's override maintains a child's local override while changing a sibling's inherited value
    - Changing an override for one material name maintains the computed result for another material name
    - Changing one local override property maintains the inherited values for other properties
  - Parent validation and missing defaults (describe block, proposed behaviour)
    - Changing parent to itself throws an error
    - Changing parent to a descendant throws an error
    - No default material for the requested name returns empty values
    - With an override and no default material for the requested name returns overridden values and empty values for properties whose overrides are undefined
    - Changing parent to one without the requested default material changes previously inherited values to empty values while maintaining local overrides
*/

describe(ModelMaterialOverrides.name, () => {
  describe("Default materials parent", () => {
    test("No override returns default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));

      // Test
      const result = overrides.getResult(materialName);

      // Assert
      expect(result.reflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("With an override returns overridden value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2, diffuseColor: Color4.blue() });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });

      const {
        reflectionIntensity: initialReflectionIntensity,
        diffuseColor: initialDiffuseColor,
      } = overrides.getResult(materialName);

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const {
        reflectionIntensity: updatedReflectionIntensity,
        diffuseColor: updatedDiffuseColor,
      } = overrides.getResult(materialName);

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(initialDiffuseColor).toBe(defaultMaterial.diffuseColor);
      expect(updatedDiffuseColor).toBe(defaultMaterial.diffuseColor);
    });

    test("With \"unset\" override returns empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrideMaterial = new Material({ reflectionIntensity: 'unset' });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("With undefined override returns default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrideMaterial = new Material({ reflectionIntensity: undefined });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Removing an override with value \"unset\" changes the computed result to default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrideMaterial = new Material({ reflectionIntensity: 'unset' });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Removing an override with a value changes the computed result to default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Removing an override with value undefined maintains the default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrideMaterial = new Material({ reflectionIntensity: undefined });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Changing parent to another set of default materials changes the computed result to the new default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const newDefaultMaterial = new Material({ reflectionIntensity: 0.6 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const newParent = createDefaults({ [materialName]: newDefaultMaterial });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.parent = newParent;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(newDefaultMaterial.reflectionIntensity);
    });

    test(`Changing parent to another ${ModelMaterialOverrides.name} instance changes the computed result to inherit new overrides correctly`, () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const newDefaultMaterial = new Material({ reflectionIntensity: 0.3 });
      const newParent = new ModelMaterialOverrides(createDefaults({ [materialName]: newDefaultMaterial }));
      const newParentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      newParent.setOverride(materialName, newParentOverrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.parent = newParent;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Also: Remove override, to ensure the new defaults are correctly inherited (indirectly)
      newParent.removeOverride(materialName);

      const updatedReflectionIntensityAfterRemove = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(newParentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensityAfterRemove).toBe(newDefaultMaterial.reflectionIntensity);
    });

    test("Changing parent from a defined default value to undefined changes the computed result to empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const newDefaultMaterial = new Material({ reflectionIntensity: undefined });
      const newParent = createDefaults({ [materialName]: newDefaultMaterial });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.parent = newParent;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });
  });

  describe("Override layer parent", () => {
    test("No override when parent has a defined value returns inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);

      // Test
      const result = overrides.getResult(materialName);

      // Assert
      expect(result.reflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("No override when parent has value \"unset\" returns empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);

      // Test
      const result = overrides.getResult(materialName);

      // Assert
      expect(result.reflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("No override when parent has value undefined returns default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: undefined }));
      const overrides = new ModelMaterialOverrides(parent);

      // Test
      const result = overrides.getResult(materialName);

      // Assert
      expect(result.reflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("With an override when parent has a defined override returns the local override", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
    });

    test("With \"unset\" override when parent has a defined override returns empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 'unset' });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("With undefined override when parent has a defined override returns the inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: undefined });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("With an override when parent has override \"unset\" returns the local override", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
    });

    test("With \"unset\" override when parent has override \"unset\" returns empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 'unset' });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("With undefined override when parent has override \"unset\" returns empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: undefined });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("With an override when parent has undefined override returns the local override", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: undefined }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
    });

    test("With \"unset\" override when parent has undefined override returns empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: undefined }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 'unset' });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("With undefined override when parent has undefined override returns the default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: undefined }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: undefined });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Removing an override with value \"unset\" and defined parent override changes the computed result to inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      overrides.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("Removing an override with a value and defined parent override changes the computed result to inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("Removing an override with value undefined and defined parent override maintains the inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      overrides.setOverride(materialName, new Material({ reflectionIntensity: undefined }));

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("Removing an override with value \"unset\" and parent override \"unset\" maintains empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);
      overrides.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("Removing an override with a value and parent override \"unset\" changes the computed result to empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("Removing an override with value undefined and parent override \"unset\" maintains empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);
      overrides.setOverride(materialName, new Material({ reflectionIntensity: undefined }));

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("Removing an override with value \"unset\" and undefined parent override changes the computed result to the default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: undefined }));
      const overrides = new ModelMaterialOverrides(parent);
      overrides.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Removing an override with a value and undefined parent override changes the computed result to the default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: undefined }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Removing an override with value undefined and undefined parent override maintains the default value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: undefined }));
      const overrides = new ModelMaterialOverrides(parent);
      overrides.setOverride(materialName, new Material({ reflectionIntensity: undefined }));

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Changing parent to a set of default materials changes the computed result to inherit those values instead", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const newDefaultMaterial = new Material({ reflectionIntensity: 0.3 });
      const newParent = createDefaults({ [materialName]: newDefaultMaterial });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.parent = newParent;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(newDefaultMaterial.reflectionIntensity);
    });

    test(`Changing parent to another ${ModelMaterialOverrides.name} instance changes the computed result to inherit new overrides correctly`, () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const newDefaultMaterial = new Material({ reflectionIntensity: 0.3 });
      const newParent = new ModelMaterialOverrides(createDefaults({ [materialName]: newDefaultMaterial }));
      const newParentOverrideMaterial = new Material({ reflectionIntensity: 0.7 });
      newParent.setOverride(materialName, newParentOverrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.parent = newParent;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Also: Remove override, to ensure the new defaults are correctly inherited (indirectly)
      newParent.removeOverride(materialName);

      const updatedReflectionIntensityAfterRemove = overrides.getResult(materialName).reflectionIntensity;


      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(newParentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensityAfterRemove).toBe(newDefaultMaterial.reflectionIntensity);

    });

    test("Changing parent maintains local overrides", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);
      const child = new ModelMaterialOverrides(overrides);
      const newDefaultMaterial = new Material({ reflectionIntensity: 0.3 });
      const newParent = new ModelMaterialOverrides(createDefaults({ [materialName]: newDefaultMaterial }));

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;
      const initialChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;

      // Test
      overrides.parent = newParent;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;
      const updatedChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(initialChildReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedChildReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
    });
  });

  describe("Changing overrides", () => {
    test("Replacing an override material changes the computed result to the new overridden value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const originalOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      const newOverrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, originalOverrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, newOverrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(originalOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(newOverrideMaterial.reflectionIntensity);
    });

    test("Changing a local override property from a defined value to another defined value changes the computed result to the new overridden value", () => {
      // Setup
      const initialOverrideValue = 0.8;
      const updatedOverrideValue = 0.7;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 0.6 }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedReflectionIntensity).toBe(updatedOverrideValue);
    });

    test("Changing a local override property from a defined value to \"unset\" changes the computed result to empty value", () => {
      // Setup
      const initialOverrideValue = 0.8;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 0.6 }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrideMaterial.reflectionIntensity = 'unset';

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("Changing a local override property from a defined value to undefined changes the computed result to inherited value", () => {
      // Setup
      const initialOverrideValue = 0.8;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrideMaterial.reflectionIntensity = undefined;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("Changing a local override property from \"unset\" to a defined value changes the computed result to the overridden value", () => {
      // Setup
      const updatedOverrideValue = 0.8;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      parent.setOverride(materialName, new Material({ reflectionIntensity: 0.6 }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 'unset' });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(updatedOverrideValue);
    });

    test("Changing a local override property from \"unset\" to undefined changes the computed result to inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 'unset' });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrideMaterial.reflectionIntensity = undefined;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("Changing a local override property from undefined to a defined value changes the computed result to the overridden value", () => {
      // Setup
      const updatedOverrideValue = 0.8;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: undefined });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(updatedOverrideValue);
    });

    test("Changing a local override property from undefined to \"unset\" changes the computed result to empty value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: undefined });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrideMaterial.reflectionIntensity = 'unset';

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("Changing an inherited override property from a defined value to another defined value changes the computed result to the new inherited value", () => {
      // Setup
      const initialOverrideValue = 0.6;
      const updatedOverrideValue = 0.7;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const inheritedOverrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      parent.setOverride(materialName, inheritedOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      inheritedOverrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedReflectionIntensity).toBe(updatedOverrideValue);
    });

    test("Changing an inherited override property from a defined value to \"unset\" changes the computed result to empty value", () => {
      // Setup
      const initialOverrideValue = 0.6;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const inheritedOverrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      parent.setOverride(materialName, inheritedOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      inheritedOverrideMaterial.reflectionIntensity = 'unset';

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
    });

    test("Changing an inherited override property from a defined value to undefined changes the computed result to default value", () => {
      // Setup
      const initialOverrideValue = 0.6;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const inheritedOverrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      parent.setOverride(materialName, inheritedOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      inheritedOverrideMaterial.reflectionIntensity = undefined;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });

    test("Changing a default material property changes the computed result for an inherited property", () => {
      // Setup
      const initialDefaultValue = 0.2;
      const updatedDefaultValue = 0.6;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: initialDefaultValue });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrides = new ModelMaterialOverrides(parent);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      defaultMaterial.reflectionIntensity = updatedDefaultValue;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(initialDefaultValue);
      expect(updatedReflectionIntensity).toBe(updatedDefaultValue);
    });

    test("Changing a default material property maintains a local override for that property", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      defaultMaterial.reflectionIntensity = 0.6;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
    });
  });

  describe("Multiple override layers", () => {
    test("No local override when parent and grandparent have different defined overrides returns the parent's overridden value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const grandparent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      grandparent.setOverride(materialName, new Material({ reflectionIntensity: 0.3 }));
      const parent = new ModelMaterialOverrides(grandparent);
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const overrides = new ModelMaterialOverrides(parent);

      // Test
      const result = overrides.getResult(materialName);

      // Assert
      expect(result.reflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("With a defined override after an intermediate \"unset\" override returns the later overridden value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const grandparent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      grandparent.setOverride(materialName, new Material({ reflectionIntensity: 0.3 }));
      const parent = new ModelMaterialOverrides(grandparent);
      parent.setOverride(materialName, new Material({ reflectionIntensity: 'unset' }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      overrides.setOverride(materialName, overrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
    });

    test("Adding an ancestor override changes an existing descendant's computed result to the inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const ancestor = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parent = new ModelMaterialOverrides(ancestor);
      const overrides = new ModelMaterialOverrides(parent);
      const ancestorOverrideMaterial = new Material({ reflectionIntensity: 0.6 });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      ancestor.setOverride(materialName, ancestorOverrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(ancestorOverrideMaterial.reflectionIntensity);
    });

    test("Changing an ancestor override material changes an existing descendant's computed result to the new inherited value", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const ancestor = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const ancestorOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      ancestor.setOverride(materialName, ancestorOverrideMaterial);
      const parent = new ModelMaterialOverrides(ancestor);
      const overrides = new ModelMaterialOverrides(parent);
      const newAncestorOverrideMaterial = new Material({ reflectionIntensity: 0.7 });

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      ancestor.setOverride(materialName, newAncestorOverrideMaterial);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(ancestorOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(newAncestorOverrideMaterial.reflectionIntensity);
    });

    test("Removing an ancestor override changes an existing descendant's computed result to the value inherited from the remaining layers", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const ancestor = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const ancestorOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      ancestor.setOverride(materialName, ancestorOverrideMaterial);
      const parent = new ModelMaterialOverrides(ancestor);
      const overrides = new ModelMaterialOverrides(parent);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Test
      ancestor.removeOverride(materialName);

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialReflectionIntensity).toBe(ancestorOverrideMaterial.reflectionIntensity);
      expect(updatedReflectionIntensity).toBe(defaultMaterial.reflectionIntensity);
    });
  });

  describe("Independent computed results", () => {
    test("Changing a child's override maintains the parent's and a sibling's computed results", () => {
      // Setup
      const initialOverrideValue = 0.8;
      const updatedOverrideValue = 0.7;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: 0.6 });
      parent.setOverride(materialName, parentOverrideMaterial);
      const child = new ModelMaterialOverrides(parent);
      const childOverrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      child.setOverride(materialName, childOverrideMaterial);
      const sibling = new ModelMaterialOverrides(parent);

      const initialParentReflectionIntensity = parent.getResult(materialName).reflectionIntensity;
      const initialChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;
      const initialSiblingReflectionIntensity = sibling.getResult(materialName).reflectionIntensity;

      // Test
      childOverrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedParentReflectionIntensity = parent.getResult(materialName).reflectionIntensity;
      const updatedChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;
      const updatedSiblingReflectionIntensity = sibling.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialParentReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(initialChildReflectionIntensity).toBe(initialOverrideValue);
      expect(initialSiblingReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedParentReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
      expect(updatedChildReflectionIntensity).toBe(updatedOverrideValue);
      expect(updatedSiblingReflectionIntensity).toBe(parentOverrideMaterial.reflectionIntensity);
    });

    test("Changing a shared parent's override changes both children's inherited values", () => {
      // Setup
      const initialOverrideValue = 0.6;
      const updatedOverrideValue = 0.7;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      parent.setOverride(materialName, parentOverrideMaterial);
      const child = new ModelMaterialOverrides(parent);
      const sibling = new ModelMaterialOverrides(parent);

      const initialChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;
      const initialSiblingReflectionIntensity = sibling.getResult(materialName).reflectionIntensity;

      // Test
      parentOverrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;
      const updatedSiblingReflectionIntensity = sibling.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialChildReflectionIntensity).toBe(initialOverrideValue);
      expect(initialSiblingReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedChildReflectionIntensity).toBe(updatedOverrideValue);
      expect(updatedSiblingReflectionIntensity).toBe(updatedOverrideValue);
    });

    test("Changing a shared parent's override maintains a child's local override while changing a sibling's inherited value", () => {
      // Setup
      const initialOverrideValue = 0.6;
      const updatedOverrideValue = 0.7;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const parentOverrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      parent.setOverride(materialName, parentOverrideMaterial);
      const child = new ModelMaterialOverrides(parent);
      const childOverrideMaterial = new Material({ reflectionIntensity: 0.8 });
      child.setOverride(materialName, childOverrideMaterial);
      const sibling = new ModelMaterialOverrides(parent);

      const initialChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;
      const initialSiblingReflectionIntensity = sibling.getResult(materialName).reflectionIntensity;

      // Test
      parentOverrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;
      const updatedSiblingReflectionIntensity = sibling.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialChildReflectionIntensity).toBe(childOverrideMaterial.reflectionIntensity);
      expect(initialSiblingReflectionIntensity).toBe(initialOverrideValue);
      expect(updatedChildReflectionIntensity).toBe(childOverrideMaterial.reflectionIntensity);
      expect(updatedSiblingReflectionIntensity).toBe(updatedOverrideValue);
    });

    test("Changing an override for one material name maintains the computed result for another material name", () => {
      // Setup
      const initialOverrideValue = 0.8;
      const updatedOverrideValue = 0.7;
      const bodyMaterialName = 'body';
      const wheelMaterialName = 'wheel';
      const bodyDefaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const wheelDefaultMaterial = new Material({ reflectionIntensity: 0.3 });
      const defaults = createDefaults({
        [bodyMaterialName]: bodyDefaultMaterial,
        [wheelMaterialName]: wheelDefaultMaterial,
      });
      const overrides = new ModelMaterialOverrides(defaults);
      const bodyOverrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      overrides.setOverride(bodyMaterialName, bodyOverrideMaterial);

      const initialBodyReflectionIntensity = overrides.getResult(bodyMaterialName).reflectionIntensity;
      const initialWheelReflectionIntensity = overrides.getResult(wheelMaterialName).reflectionIntensity;

      // Test
      bodyOverrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedBodyReflectionIntensity = overrides.getResult(bodyMaterialName).reflectionIntensity;
      const updatedWheelReflectionIntensity = overrides.getResult(wheelMaterialName).reflectionIntensity;

      // Assert
      expect(initialBodyReflectionIntensity).toBe(initialOverrideValue);
      expect(initialWheelReflectionIntensity).toBe(wheelDefaultMaterial.reflectionIntensity);
      expect(updatedBodyReflectionIntensity).toBe(updatedOverrideValue);
      expect(updatedWheelReflectionIntensity).toBe(wheelDefaultMaterial.reflectionIntensity);
    });

    test("Changing one local override property maintains the inherited values for other properties", () => {
      // Setup
      const initialOverrideValue = 0.8;
      const updatedOverrideValue = 0.7;
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2, unlit: true });
      const parent = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrides = new ModelMaterialOverrides(parent);
      const overrideMaterial = new Material({ reflectionIntensity: initialOverrideValue });
      overrides.setOverride(materialName, overrideMaterial);

      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;
      const initialUnlit = overrides.getResult(materialName).unlit;

      // Test
      overrideMaterial.reflectionIntensity = updatedOverrideValue;

      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;
      const updatedUnlit = overrides.getResult(materialName).unlit;

      // Assert
      expect(initialReflectionIntensity).toBe(initialOverrideValue);
      expect(initialUnlit).toBe(defaultMaterial.unlit);
      expect(updatedReflectionIntensity).toBe(updatedOverrideValue);
      expect(updatedUnlit).toBe(defaultMaterial.unlit);
    });
  });

  describe("Parent validation and missing defaults", () => {
    test("Changing parent to itself throws an error", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));

      // Test
      const testFunc = (): void => {
        overrides.parent = overrides;
      };

      // Assert
      expect(testFunc).toThrow();
    });

    test("Changing parent to a descendant throws an error", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const child = new ModelMaterialOverrides(overrides);
      const descendant = new ModelMaterialOverrides(child);

      // Test
      const testFunc = (): void => {
        overrides.parent = descendant;
      };

      // Assert
      expect(testFunc).toThrow();
    });

    test("No default material for the requested name returns empty values", () => {
      // Setup
      const materialName = 'body';
      const overrides = new ModelMaterialOverrides(createDefaults({}));

      // Test
      const result = overrides.getResult(materialName);

      // Assert
      expect(result.unlit).toBe(MaterialDefaults.unlit);
      expect(result.diffuseColor).toBe(MaterialDefaults.diffuseColor);
      expect(result.diffuseTexture).toBe(MaterialDefaults.diffuseTexture);
      expect(result.reflectionCubemap).toBe(MaterialDefaults.reflectionCubemap);
      expect(result.reflectionIntensity).toBe(MaterialDefaults.reflectionIntensity);
      expect(result.blendingMode.type).toBe(MaterialDefaults.blendingMode.type);
    });

    test("With an override and no default material for the requested name returns overridden values and empty values for properties whose overrides are undefined", () => {
      // Setup
      const materialName = 'body';
      const overrides = new ModelMaterialOverrides(createDefaults({}));
      const overrideMaterial = new Material({ unlit: true, reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);

      // Test
      const result = overrides.getResult(materialName);

      // Assert
      expect(result.unlit).toBe(overrideMaterial.unlit);
      expect(result.reflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(result.diffuseColor).toBe(MaterialDefaults.diffuseColor);
      expect(result.diffuseTexture).toBe(MaterialDefaults.diffuseTexture);
      expect(result.reflectionCubemap).toBe(MaterialDefaults.reflectionCubemap);
      expect(result.blendingMode.type).toBe(MaterialDefaults.blendingMode.type);
    });

    test("Changing parent to one without the requested default material changes previously inherited values to empty values while maintaining local overrides", () => {
      // Setup
      const materialName = 'body';
      const defaultMaterial = new Material({ unlit: true, reflectionIntensity: 0.2 });
      const overrides = new ModelMaterialOverrides(createDefaults({ [materialName]: defaultMaterial }));
      const overrideMaterial = new Material({ reflectionIntensity: 0.8 });
      overrides.setOverride(materialName, overrideMaterial);
      const child = new ModelMaterialOverrides(overrides);
      const newParent = createDefaults({});

      const initialUnlit = overrides.getResult(materialName).unlit;
      const initialReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;
      const initialChildUnlit = child.getResult(materialName).unlit;
      const initialChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;

      // Test
      overrides.parent = newParent;

      const updatedUnlit = overrides.getResult(materialName).unlit;
      const updatedReflectionIntensity = overrides.getResult(materialName).reflectionIntensity;
      const updatedChildUnlit = child.getResult(materialName).unlit;
      const updatedChildReflectionIntensity = child.getResult(materialName).reflectionIntensity;

      // Assert
      expect(initialUnlit).toBe(defaultMaterial.unlit);
      expect(initialReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(initialChildUnlit).toBe(defaultMaterial.unlit);
      expect(initialChildReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedUnlit).toBe(MaterialDefaults.unlit);
      expect(updatedReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
      expect(updatedChildUnlit).toBe(MaterialDefaults.unlit);
      expect(updatedChildReflectionIntensity).toBe(overrideMaterial.reflectionIntensity);
    });
  });
});

function createDefaults(materials: Record<string, Material>): Map<string, Material> {
  return new Map(Object.entries(materials));
}
