# TODO

## PolyZone milestone (0.1.1?)
- [x] ~~Align constructors for Color3 and Color4 - furthermore, maybe everything should take an Xlike as a constructor arg / use this to implement clone()~~
- [x] ~~Load cubemaps (of differing layouts) from buffer (to utilise PolyZone AssetCache)~~
- [x] ~~load gltf .bin as dependency~~
<!-- - [ ] ModelNode should be able to have no model (?) - or defer to PolyZone -->
- [x] ~~Dithering or support for custom shaders~~
<!-- @TODO let's get this done -->
- [ ] Reflection blending modes
  - Especially with new Cubemap "blending mode" property, do the cubemap properties of `Material` et al need to be one interface like `reflection.intensity` etc

## Milestone: 0.2 - "First job after uni"
  - [ ] Tidy up light attenuation shader code
  - [x] ~~Update Rat Game to reference npm instead of local alias~~
  - [ ] Collision handling for concave geometry e.g. levels
  - [ ] Allow camera to look straight down with pointAt()
  - [ ] Rewrite DebugModule
    - Dump raw WAV audio even if it's silent. Webm is screwing me.
    - Look at calling [bsky api](https://docs.bsky.app/docs/tutorials/video) to see what is the perfect video format
    - What if encode debug captured video directly to mp4 in-browser
  - [ ] Ability to change scene (high pri??)
  - [x] ~~Allow one-shot loading of a model e.g. `Model.fromPath()` or `GltfLoader.totallyLoadFully()` or whatever. We maybe even should just make the ModelDefinition call something odd. Technically `Model.load()` would match other resource APIs~~
  - [ ] Is a material with a transparent blending mode but opaque colors depth tested … ? Check the documentation is correct. Could we just blend every pixel, does it need to just be transparent pixels?
  - [ ] Move InputSystem config (e.g. analog button threshold) into Engine.config
  - [ ] Make `CollisionSystem.MaxCollisionGroups` configurable from engine config
  - [x] ~~(~BUG) Creating more lights than max -> destroy initial lights -> new lights don't "come alive"~~
  - [ ] (ARTIFICIAL PRIORITY - work is small and public-facing) Rename / re-order params in `Matrix4.fromRotationTranslationScaleSelf()`
  - [ ] Docs: Update code references to use `{@linkcode foo}` in favour of backticks. Use regex: /^\s*(/\*\*|\*).*`\w/
  - [ ] Make sure all tmp values are called `tmp_<thing>_<purpose>` and are static where possible
  - [ ] Remove debug input debug_allKnownKeyCodes
  - [ ] Dog fooding: Are .objs importing properly?
  - [ ] Update code example in README to have nice imports

## Milestone: 0.3 - "Squashinembugs"
  - [x] ~~Camera should infer its aspect ratio, it shouldn't be a param~~
  - [ ] BUG: First frame all the transforms are identity
  - [ ] Callbacks for input devices disconnecting / connecting (what do we care about?)
  - [ ] Trigger type colliders
  - [ ] Fog / culling
  - [ ] Ability to reset / stop animation
    - [ ] Config e.g. animation looping
  - [ ] BUG?: If an Observable (e.g. Vector3) drops out of scope, can it be garbage collected? Or is it captured by the closure of the function that called `.onChange()`?
  - [ ] BUG: I think we need to use finalizers to clean up held GL resources (e.g. vao in MeshPrimitive, buffers in MeshPrim geometry, etc.)
  - [ ] BUG: Joint Weights (and other normalized values?) whose attributes are backed by normalized integers will overflow if the weight is set to a value >1.0, but CPU skinning will just use literal value (e.g. setting Joint Weight to 1.5 will denormalize to 0x80 as Uint8 (i.e. 0.5) but CPU geometry will compute as if weight as 2.0).
    - We either need to know what the backing attribute is stored as in the geometry and enforce those limits, OR overwrite the attribute with component type FLOAT and always support >1 joint weights
  - [ ] (ARTIFICIAL PRIORITY - suspected source of long-term risk / debt) I suppose we should eventually either make MeshPrimitiveGeometry specific to triangles, or more generic (e.g. gl.LINES - it won't have triangles...)
    - We should expose some way of drawing lines (e.g. Vib Ribbon)
  - [ ] Dogfood multiplayer input handling - I'm sure it's not quite right
  - [ ] Still a bunch of stuff @TODO left in GltfLoader
  - [ ] (THINK THIS GOT DONE?) MeshPrimitive geometry: We should be more careful about skin joints/weights being handled separately. For example, if one is set but not the other, the code will not handle it correctly. We should maybe collapse these types into a single type that's either set or not.
  - [x] ~~Generate missing normals in the model loaders OR keep it in the mesh primitive geometry (?)~~
  - [ ] BUG: Ensure min is always less than max in AABB
  - [ ] Make example scenes use a more recommended architecture instead of being so hacky

## Backlog
These items are roughly in priority order.

  - Skyboxes
  - UI ?
  - Virtual input devices (on screen)
  - Implement cubic spline interpolation in animation
  - Split screen multiplayer / multiple activate cameras (gl.viewport, gl.scissor)
  - `DrawDebug.drawWireframe()` should probably be replaced with a "wireframe" draw option. For example, joint weights are ignored, because the shader doesn't compute them.
  - Gamepad vibration
  - Replace `new Matrix4` with `Matrix4.identity()`
  - BUG: Holding arrow keys still scrolls the page (Can we even fix this?)
  - Have opinions about what file types are supported (e.g. only png/jpeg/etc). Look at file extension e.g. for model texture file dependencies, or maybe even header bytes for known MIME types.
  - Support for 2 players 1 keyboard (etc) (basically just assign the same device to multiple players)
  - Configuration options
    - Anti-aliasing
    - Texture filtering
  - Make `@lopoly/create` for `npm create` ease of standing up new projects
  - Animated textures
  - Custom mappings for non-standard controllers
  - Custom shaders

## Ideas
  - Built-in 3d primitives e.g. cube, sphere, etc.
  - Lights based on camera proximity (or is this a PolyZone feature?)
  - Some kind of generic "muted" button that people can include automatically i.e. due to Web Audio API starting games muted (is that what this meant?)
  - Some kind of engine-native "Pause" functionality?
  - Pointerlock: support for disabling mouse acceleration
  - Enable and fix errors introduced by `exactOptionalPropertyTypes`
  - Do ... nodes ... actually need names?
  - IDEA: Rename MouseButton to PointerButton
  - ? IDEA: Expose functions to iterate all model parts from a model (instead of iterating hierarchy manually?)
  - Logger class with `Debug` log level
  - Record non-texture file dependencies in ModelDefinition
  - Use Computed to cache `BoxColliderNode.getVerticesWorldSpace()`
  - Use Computed to cache `CameraNode.projectionMatrix`
  - Remove or promote `Computed.debug_name`
  - Think about gamma vs linear color encoding (e.g. doing maths with Color3 vs displaying Color3)
  - Ability to load ModelDefinition + with automatic file extension lookup for ModelLoader

## Not yet categorised
- BUG: Setting scene ambient light to Color.white() isn't fullbright.
- Blending modes - shouldn't they really apply to ALL geometry?
  - Transparency is based on blending mode
  - Alpha only really used by AlphaBlend or AlphaClip
  - I guess the original intent was that parts of the texture could be drawn blended
- Material overrides: do we need to add `"default"` alongside `"unset"` to mean "the default as specified on the asset"?
- BUG: `x` and `y` pointer state isn't populated until `pointermove` meaning calling `getPointer()` after `wasButtonPressed()` can return empty coordinates (if the pointer doesn't move)
- BUG: Can tap (and click?) in between frames and drop the input entirely - touches should latch to at least 1 frame
- BUG: Not handling `pointercancel` - should probably be handled similarly to `pointerup`
- BUG: `xDelta` and `yDelta` not necessarily 0 when `x`/`y` are `undefined`
- RayCast has no way of intersecting a ConvexMeshCollider. It should have a function that takes `ColliderNode` !

### Feedback from PolyZone integration
- Add `tabIndex` to canvas - it is a prerequisite for input working
- Should the LoPoly userland script loop happen after the native loop or before? e.g. PolyZone calls `pointAt()` => cameras have already updated, won't point until next frame.
- Validate params for javascript callers