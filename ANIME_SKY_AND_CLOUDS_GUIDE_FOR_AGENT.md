# Anime Sky, Clouds & Light Reflection — Agent Guide

> **Important Note for Any New Chat / AI Agent:**
> - The files inside `base_theory/` (`3-tutorial-sky-implementation-blueprint-agent-ready.md`, `3-tutorial-sky-methods-moods-json-schema.md`, `3-Method Sky Factories & Automated Validator (Three.js).js`, and `3-Method Sky Factories & Automated Validator (Three.js) (1).js`) were **our starting base** that taught us the 3 Blender-to-Three.js sky workflows (`aicuwg7HJMk`, `QHoB53zcGmQ`, `NEJ3PKng7Xc`).
> - **Do NOT copy the old v1 code blindly!** Use the **corrected production files** in `lib/sky_3_methods_threejs.js`, `lib/sky_3_tutorials_presets.json`, and `cloud-styles-by-time-of-day-ricks-clips-vs-other-styles.md`, and follow every item in the **Never-Repeat Mistakes Checklist** below.

---

<details>
<summary><strong>1. Never-Repeat Mistakes &amp; Problem-Code Checklist (READ FIRST!)</strong></summary>

- [ ] **Mistake 1 — Blurry Blob Clouds (4 Unrotated Octaves + Soft `0.24` Ramp)**
  - **Problem Code (NEVER DO THIS):**
    ```glsl
    // BAD: Only 4 unrotated octaves -> diagonal grid artifacts & muddy shapes
    float fbm(vec2 p) {
      float v = 0.0, a = 0.52;
      for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.06; a *= 0.48; }
      return v;
    }
    // BAD: uEdgeSoft = 0.24 smears cloud edges into blurry fog
    float mask = smoothstep(1.0 - uDensity, 1.0 - uDensity + 0.24, n);
    ```
  - **Why It Broke:** Clouds looked blurry, low-quality, and non-anime.
  - **Corrected Fix:** Use **6 rotated octaves (`fbmCrisp`)** + micro-detail breakup (`nMass * 0.76 + nDetail * 0.28`) + razor-sharp edge cutoff (`color_ramp_edge_softness: 0.042` for daytime anime, `0.050` for sunset) + high-altitude wispy cirrus streaks.

- [ ] **Mistake 2 — Undeclared GLSL Uniform (`uCloudDensity` vs `uDensity`)**
  - **Problem Code (NEVER DO THIS):**
    ```glsl
    uniform float uDensity, uUvScale, uEdgeSoft, uTime;
    // BAD: uCloudDensity does NOT exist -> WebGL shader compile error!
    sky = mix(sky, mix(uCloudCol, uHorizon, 0.15), wisp * 0.48 * uCloudDensity);
    ```
  - **Corrected Fix:** Always use the declared uniform `uDensity` (`wisp * 0.48 * uDensity`).

- [ ] **Mistake 3 — Washed-Out Sunset / Missing Purple Cloud Undersides**
  - **Problem Code (NEVER DO THIS):**
    ```glsl
    // BAD: +0.62 + sunDot*0.42 pushes selfLit >= 0.62 near the sun -> 100% uCloudCol, 0% purple uCloudShad!
    float selfLit = clamp((shape - nSun) * 3.8 + 0.62 + sunDot * 0.42, 0.0, 1.0);
    ```
  - **Why It Broke:** In Golden Sunset (`sun_dir: [0.15, 0.24, -0.95]`), clouds turned flat yellow-white instead of showing `#68437d` plum-purple undersides with `#ffe0a8` warm gold-peach tops.
  - **Corrected Fix:** Use `+ 0.42 + sunDot * 0.22` and pass per-mood `mood.edge_softness ?? methodCfg.color_ramp_edge_softness ?? 0.042`.

- [ ] **Mistake 4 — Sky Disappearing (`camera.far <= skyRadius`)**
  - **Problem Code (NEVER DO THIS):**
    ```js
    const camera = new THREE.PerspectiveCamera(46, w / h, 0.08, 120); // BAD: clips 120m sky dome!
    ```
  - **Corrected Fix:** **MANDATORY** `camera.far >= skyRadius * 1.8` (e.g. `skyRadius = 120`, `camera.far = 260`), verified by `validateSkySetup(camera, skyMesh, skyRadius)`.

- [ ] **Mistake 5 — Sky Washed Out by Fog or Writing Depth (`fog: true` / `depthWrite: true`)**
  - **Corrected Fix:** Sky material MUST set `depthWrite: false`, `fog: false`, `side: THREE.BackSide`.

- [ ] **Mistake 6 — Baking `PMREMGenerator` Every Frame**
  - **Corrected Fix:** Call `bakeSkyEnvironmentReflections()` **ONCE** on scene load or mood switch—never inside `requestAnimationFrame`.

- [ ] **Mistake 7 — `file:///` Fallback Missing Other Moods**
  - **Problem Code (NEVER DO THIS):** Putting only `anime_shinkai_day` inside the `fetch()` `catch` fallback—if opened locally, Sunset/Storm/Night buttons silently fail.
  - **Corrected Fix:** Embed all 5 moods in the offline fallback if using `fetch()`.

</details>

---

<details>
<summary><strong>2. Cloud Styles by Time of Day (@RicksClips3000 vs. Shinkai Anime)</strong></summary>

| Environment / Time of Day | Best Cloud Type | Coverage (`uDensity`) | Edge (`uEdgeSoft`) | Top (`uCloudCol`) | Shadow (`uCloudShad`) | Speed |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Morning (Fresh)** | Light puffy cumulus + thin wisps | `0.38–0.45` | `0.055` | `#fffdf7` | `#a6c8eb` | `0.014` |
| **Sunshine / Midday (Hero)** | Towering Shinkai cauliflower cumulus + cirrus streaks | `0.52–0.60` | `0.038–0.045` | `#ffffff` | `#6da4eb` | `0.016` |
| **Golden Sunset** | Stratocumulus bands lit from below | `0.50–0.58` | `0.050` | `#ffe0a8` | `#68437d` | `0.012` |
| **Evening / Dusk** | Sparse horizon streaks | `0.32–0.42` | `0.060` | `#ffb899` | `#3a3d73` | `0.010` |
| **Cobalt Night** | Thin moonlit puffs | `0.28–0.38` | `0.055` | `#7a9bd4` | `#121e42` | `0.008` |
| **Moody Storm** | Dense rolling wall clouds | `0.74–0.84` | `0.075` | `#8fa4cc` | `#182345` | `0.045` |

*(Full guide included in `cloud-styles-by-time-of-day-ricks-clips-vs-other-styles.md` inside this pack.)*

</details>

---

<details>
<summary><strong>3. Corrected Production Code — <code>lib/sky_3_methods_threejs.js</code></strong></summary>

```javascript
/**
 * ============================================================================
 * 3-METHOD SKY FACTORIES & VALIDATOR (aicuwg7HJMk, QHoB53zcGmQ, NEJ3PKng7Xc)
 * ============================================================================
 */
export function createMethod1ImagePlaneSky(THREE, scene, textureUrl, methodCfg = {}) {
  const width = methodCfg.width_m ?? 64;
  const height = methodCfg.height_m ?? 36;
  const distZ = methodCfg.distance_z_m ?? -42;

  const tex = new THREE.TextureLoader().load(textureUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const geo = new THREE.PlaneGeometry(width, height);
  const mat = new THREE.MeshBasicMaterial({ map: tex, fog: false, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, height * 0.35, distZ);
  mesh.renderOrder = -10;
  scene.add(mesh);

  return {
    skyMesh: mesh,
    skyMat: mat,
    radius: Math.abs(distZ),
    dispose() { geo.dispose(); mat.dispose(); tex.dispose(); }
  };
}

export function createMethod2FakeGradientSky(THREE, scene, mood = {}, methodCfg = {}) {
  const radius = methodCfg.dome_radius_m ?? 120;
  const geo = new THREE.SphereGeometry(radius, 24, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new THREE.Color(mood.zenith_hex ?? '#2b7de9') },
      uMid: { value: new THREE.Color(mood.mid_hex ?? '#74b9f0') },
      uHorizon: { value: new THREE.Color(mood.horizon_hex ?? '#dff1fc') },
      uGround: { value: new THREE.Color(mood.ground_bounce_hex ?? '#4a6b52') }
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith, uMid, uHorizon, uGround;
      varying vec3 vDir;
      void main() {
        float h = clamp(normalize(vDir).y, -1.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.38, max(0.0, h)));
        col = mix(col, uZenith, smoothstep(0.28, 0.92, max(0.0, h)));
        if (h < 0.0) col = mix(uHorizon, uGround, smoothstep(0.0, -0.35, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);

  if (methodCfg.horizon_fog_sync !== false) {
    scene.fog = new THREE.FogExp2(new THREE.Color(mood.horizon_hex ?? '#dff1fc'), mood.fog_density ?? 0.014);
  }

  return { skyMesh: mesh, skyMat: mat, radius, dispose() { geo.dispose(); mat.dispose(); } };
}

export function createMethod3ProceduralCloudSky(THREE, scene, mood = {}, methodCfg = {}) {
  const radius = methodCfg.dome_radius_m ?? 120;
  const sunDir = new THREE.Vector3(...(mood.sun_dir ?? [0.48, 0.68, 0.55])).normalize();
  const cloudSpeed = mood.cloud_speed ?? 0.018;

  const uniforms = {
    uZenith: { value: new THREE.Color(mood.zenith_hex ?? '#0038d4') },
    uMid: { value: new THREE.Color(mood.mid_hex ?? '#0d84f2') },
    uHorizon: { value: new THREE.Color(mood.horizon_hex ?? '#c8edff') },
    uGround: { value: new THREE.Color(mood.ground_bounce_hex ?? '#4a6b52') },
    uSunDir: { value: sunDir },
    uSunCol: { value: new THREE.Color(mood.sun_color_hex ?? '#ffffff') },
    uHaloCol: { value: new THREE.Color(mood.sun_halo_hex ?? '#d6f2ff') },
    uCloudCol: { value: new THREE.Color(mood.cloud_color_hex ?? '#ffffff') },
    uCloudShad: { value: new THREE.Color(mood.cloud_shadow_hex ?? '#6da4eb') },
    uDensity: { value: mood.cloud_density ?? 0.56 },
    uUvScale: { value: methodCfg.cloud_uv_scale ?? 1.25 },
    uEdgeSoft: { value: mood.edge_softness ?? methodCfg.color_ramp_edge_softness ?? 0.042 },
    uTime: { value: 0.0 }
  };

  const geo = new THREE.SphereGeometry(radius, 48, 32);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith, uMid, uHorizon, uGround, uSunDir, uSunCol, uHaloCol, uCloudCol, uCloudShad;
      uniform float uDensity, uUvScale, uEdgeSoft, uTime;
      varying vec3 vDir;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbmCrisp(vec2 p) {
        float v = 0.0, a = 0.52;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 6; i++) {
          v += a * noise(p);
          p = rot * p * 2.08 + vec2(17.3, 9.2);
          a *= 0.49;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        vec3 s = normalize(uSunDir);
        float h = clamp(d.y, -1.0, 1.0);

        vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.30, max(0.0, h)));
        sky = mix(sky, uZenith, smoothstep(0.20, 0.84, max(0.0, h)));
        if (h < 0.0) sky = mix(uHorizon, uGround, smoothstep(0.0, -0.25, h));

        float sunDot = max(dot(d, s), 0.0);
        sky += uHaloCol * (pow(sunDot, 5.0) * 0.48 + pow(sunDot, 28.0) * 0.72);
        sky += uSunCol * smoothstep(0.9968, 0.9992, sunDot) * 2.4;

        if (d.y > 0.004) {
          vec2 uv = d.xz / (d.y + 0.20) * uUvScale + vec2(uTime, uTime * 0.22);
          float nMass = fbmCrisp(uv);
          float nDetail = fbmCrisp(uv * 2.65 - vec2(uTime * 0.4, 0.0));
          float shape = nMass * 0.76 + nDetail * 0.28;

          float thresh = 1.05 - uDensity * 0.76;
          float mask = smoothstep(thresh, thresh + max(0.025, uEdgeSoft), shape);
          mask *= smoothstep(0.004, 0.085, d.y);

          vec2 uvWisp = d.xz / (d.y + 0.14) * vec2(0.9, 3.8) + vec2(uTime * 1.35, 0.0);
          float wisp = smoothstep(0.64, 0.78, fbmCrisp(uvWisp)) * smoothstep(0.06, 0.44, d.y);
          sky = mix(sky, mix(uCloudCol, uHorizon, 0.15), wisp * 0.48 * uDensity);

          float nSun = fbmCrisp(uv + s.xz * 0.14);
          float selfLit = clamp((shape - nSun) * 4.2 + 0.42 + sunDot * 0.22, 0.0, 1.0);
          float animeBand = smoothstep(0.22, 0.38, selfLit) * 0.55 + smoothstep(0.50, 0.68, selfLit) * 0.45;
          vec3 cloudRgb = mix(uCloudShad, uCloudCol, animeBand);

          float rimEdge = (1.0 - smoothstep(thresh + 0.02, thresh + 0.16, shape)) * mask;
          cloudRgb += uSunCol * (rimEdge * pow(sunDot, 3.0) * 0.85 + pow(sunDot, 10.0) * 0.35);

          sky = mix(sky, cloudRgb, mask * 0.98);
        }

        sky += uHorizon * pow(1.0 - abs(h), 9.0) * 0.18;
        gl_FragColor = vec4(sky, 1.0);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  scene.fog = new THREE.FogExp2(new THREE.Color(mood.horizon_hex ?? '#dff1fc'), mood.fog_density ?? 0.014);

  return {
    skyMesh: mesh,
    skyMat: mat,
    radius,
    updateClouds(frameIndex, fps = 30) { uniforms.uTime.value = (frameIndex / fps) * cloudSpeed; },
    dispose() { geo.dispose(); mat.dispose(); }
  };
}

export function bakeSkyEnvironmentReflections(THREE, renderer, scene, skyMat, intensity = 0.9) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  const envSphere = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), skyMat);
  envScene.add(envSphere);
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  if ('environmentIntensity' in scene) scene.environmentIntensity = intensity;
  envSphere.geometry.dispose();
  pmrem.dispose();
  return envRT;
}

export function validateSkySetup(camera, skyMesh, skyRadius) {
  const errors = [];
  if (camera.far <= skyRadius * 1.1) {
    errors.push(`camera.far (${camera.far}) must exceed skyRadius (${skyRadius}) — matches NEJ3PKng7Xc Clip End fix.`);
  }
  if (skyMesh.material.depthWrite === true) errors.push('Sky material must set depthWrite = false.');
  if (skyMesh.material.fog === true) errors.push('Sky material must set fog = false so horizon fog does not wash out the sky.');
  return { valid: errors.length === 0, errors };
}
```

</details>

---

<details>
<summary><strong>4. Reference Sky Images Included in <code>refs/sky_images/</code></strong></summary>

- `17` downloaded `.jpg.jpeg` sky & cloud references + `2` bright daytime anime sky references (`19` total reference images) are bundled inside `refs/sky_images/` inside `ANIME_SKY_AND_CLOUDS_SKILL_PACK.zip`.

</details>
