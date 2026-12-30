# 2D-to-3D Buildings, Interiors & Camera Projection — Agent Guide

> **Important Note for Any New Chat / AI Agent:**
> - You do **NOT** need heavy Blender 3D modeling for background buildings, streets, or interior rooms.
> - Combine our **2.5D Illusion Scene Builder** (`lib/Illusion25DSceneBuilder.js`) with **Camera Projection Mapping** (`lib/projection_2d_to_3d_factory.js`, from `B58oP4wgGi8` / `qkLHM4Fvakc` / `hM_uhazFOl0`) to turn flat 2D images into lightweight, interactive 3D buildings and interiors.

---

<details>
<summary><strong>1. Never-Repeat Mistakes &amp; Wrong vs. Right Code Checklist (READ FIRST!)</strong></summary>

- [ ] **Mistake 1 — Projecting onto a 2-Triangle Flat Box (`subdivisions &lt; 12`)**
  - **WRONG CODE (NEVER DO THIS):**
    ```javascript
    // BAD: 1 segment per face causes severe diagonal affine UV warping!
    const geo = new THREE.BoxGeometry(10, 6, 12, 1, 1, 1);
    ```
  - **RIGHT CODE:**
    ```javascript
    // GOOD: Always subdivide >= 12 (default 16) so projected perspective lines stay straight!
    const geo = new THREE.BoxGeometry(width, height, depth, 16, 16, 16);
    ```

- [ ] **Mistake 2 — Orbiting Past Safe Angle Limits**
  - **Camera Projection Shell (`createProjectionMappedWorld`):** Keep camera glide/orbit strictly within **`±22°`** of the projector axis.
  - **Extruded Relief Facade (`buildExtruded25DBuilding`):** Safe up to **`±45°`** (or **`360°`** when 4 facades are closed into a block).
  - **Crossed Alpha Cutouts:** Safe for **`360°`** orbit.

- [ ] **Mistake 3 — Missing `SRGBColorSpace` &amp; `anisotropy: 8`**
  - **RIGHT CODE:** Always set `texture.colorSpace = THREE.SRGBColorSpace` and `texture.anisotropy = 8` so painted walls, signs, and floors stay crisp instead of washed-out or blurry.

- [ ] **Mistake 4 — Cutout Props Casting Square Shadows (`alphaTest` without `customDepthMaterial`)**
  - **RIGHT CODE:** For any 2D cutout furniture/tree/character plane inside a 3D room, set `alphaTest: 0.5` AND attach a matching `customDepthMaterial` (`MeshDepthMaterial` with `alphaTest: 0.5`) so shadows match the silhouette instead of casting solid rectangles.

- [ ] **Mistake 5 — Z-Fighting / Clipping Between Layered Cutouts**
  - **RIGHT CODE:** Keep at least **`0.02m–0.15m`** Z-offset clearance between walls, desks, chairs, and 2.5D characters.

</details>

---

<details>
<summary><strong>2. Which 2D-to-3D Technique to Pick</strong></summary>

| Scene Need | Exact Function to Call | Safe Orbit |
| :--- | :--- | :---: |
| **Interior Room / Hallway / Alley from 1 Image** | `createProjectionMappedWorld()` (`projection_2d_to_3d_factory.js`) | `±22°` |
| **3D Building Block from 1 Facade Image** | `buildExtruded25DBuilding()` (`Illusion25DSceneBuilder.js`) | `±45°` / `360°` |
| **Distant Skyline / Mountains / Trees** | `placeLayerAlongCameraRay()` (`Illusion25DSceneBuilder.js`) | `±22°` |
| **Interactive 2.5D Prop / Character in Room** | `Grounded2DCharacterPlane` (`Illusion25DSceneBuilder.js`) | `±35°–55°` |

</details>

---

<details>
<summary><strong>3. Camera Projection Mapping Code — <code>lib/projection_2d_to_3d_factory.js</code></strong></summary>

```javascript
export function projectUVsFromCamera(THREE, mesh, projCamera) {
  mesh.updateMatrixWorld(true);
  projCamera.updateMatrixWorld(true);
  projCamera.updateProjectionMatrix();

  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.applyMatrix4(mesh.matrixWorld);
    v.project(projCamera);
    uvs[i * 2] = v.x * 0.5 + 0.5;
    uvs[i * 2 + 1] = v.y * 0.5 + 0.5;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.attributes.uv.needsUpdate = true;
}

export function createProjectionMappedWorld(THREE, { textureUrl, config = {}, unlit = false } = {}) {
  const shellCfg = config.shell_geometry ?? {};
  const camCfg = config.projection_camera ?? {};
  const texCfg = config.texture_quality ?? {};

  const width = shellCfg.width_m ?? 10.0;
  const height = shellCfg.height_m ?? 6.0;
  const depth = shellCfg.depth_m ?? 12.0;
  const segs = Math.max(12, shellCfg.subdivisions ?? 16);

  const texture = new THREE.TextureLoader().load(textureUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = texCfg.anisotropy ?? 8;

  const projCamera = new THREE.PerspectiveCamera(camCfg.fov_deg ?? 42, width / height, 0.1, 100);
  const pos = camCfg.position ?? [0, 2.2, 6.0];
  const look = camCfg.look_at ?? [0, 2.2, -6.0];
  projCamera.position.set(pos[0], pos[1], pos[2]);
  projCamera.lookAt(look[0], look[1], look[2]);

  const geo = new THREE.BoxGeometry(width, height, depth, segs, segs, segs);
  const mat = unlit
    ? new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, fog: false })
    : new THREE.MeshStandardMaterial({ map: texture, roughness: texCfg.roughness ?? 0.90, metalness: 0.0, side: THREE.BackSide });

  const shellMesh = new THREE.Mesh(geo, mat);
  shellMesh.position.set(0, height * 0.5, 0);
  shellMesh.receiveShadow = !unlit;
  projectUVsFromCamera(THREE, shellMesh, projCamera);

  return {
    shellMesh,
    projCamera,
    maxSafeOrbitDeg: config.guardrails?.max_safe_orbit_deg ?? 22,
    dispose() { geo.dispose(); mat.dispose(); texture.dispose(); }
  };
}
```

</details>
