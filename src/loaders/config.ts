import type { MaterialDefinition } from "./definitions";

/**
 * Default material definition.
 * Default name is `__default__`. If this clashes with a real material name
 * you are trying to load, change the value on this object before loading any
 * models.
 */
export const DefaultMaterialDefinition: MaterialDefinition = {
  name: '__default__',
  alpha: { mode: 'OPAQUE' },
};
