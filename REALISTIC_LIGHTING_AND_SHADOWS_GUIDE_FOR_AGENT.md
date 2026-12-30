# Realistic Lighting, Directional Shadows & PMREM Rig — Agent Guide

> **Important Note for Any New Chat / AI Agent:**
> - The 3 files inside `base_theory/` (`realistic-lighting-shadows-sun-direction-skill-4-tutorials.md`, `realistic-lighting-directional-shadow-presets-json.md`, and `Synchronized Sun, Shadow & PMREM Lighting Rig (Three.js).js`) are **our starting base** from the 4 verified tutorials (`rMm3e49IYj0`, `w1VEAhT00eo`, `Hyhew7kuhgA`, `c3FnWQTMo9s`).
> - Use the production files in `lib/realistic_sun_shadow_rig.js` and `lib/lighting_shadows_config.json` (which also add `applyPreset()` for synchronized Morning / Midday / Sunset / Evening / Night / Storm switching) and follow every item in the **Never-Repeat Mistakes Checklist** below.

---

<details>
<summary><strong>1. Never-Repeat Mistakes &amp; Wrong vs. Right Code Checklist (READ FIRST!)</strong></summary>

- [ ] **Mistake 1 — Washed-Out Scene with Zero Shadows (Key:Fill Ratio &lt; 3:1)**
  - **WRONG CODE (NEVER DO THIS):**
    ```javascript
    // BAD: Hemisphere/Ambient is almost as bright as Sun -> erases all shadows!
    const hemi = new THREE.HemisphereLight(0x88ccf0, 0x26422c, 1.4);
    const sun = new THREE.DirectionalLight(0xfff0cc, 1.6); // 1.6 / 1.4 = 1.14:1 (FLAT!)
    scene.environmentIntensity = 1.2; // Washes out dark shadow pools!
    ```
  - **RIGHT CODE:**
    ```javascript
    // GOOD: Enforce >= 3.0:1 Key:Fill ratio + cap environmentIntensity <= 0.65
    const hemi = new THREE.HemisphereLight(0x7cb8ff, 0x2a4a3a, 0.52);
    const sun = new THREE.DirectionalLight(0xfff1d6, 3.1); // 3.1 / 0.52 = 5.96:1!
    scene.environmentIntensity = 0.52;
    ```

- [ ] **Mistake 2 — Sky Sun Disc Points Left While Shadows Point Right**
  - **WRONG CODE (NEVER DO THIS):**
    ```javascript
    // BAD: Hardcoding two separate sun vectors!
    sun.position.set(-14, 18, 10);
    skyMat.uniforms.uSunDir.value.set(0.35, 0.36, -0.86); // MISMATCHED!
    ```
  - **RIGHT CODE:**
    ```javascript
    // GOOD: Single source of truth via createSynchronizedSunShadowRig / applyPreset
    const sunDir = sunDirectionFromAngles(THREE, 32, 48);
    sunLight.position.copy(sunLight.target.position).addScaledVector(sunDir, 38.0);
    skyUniforms.uSunDir.value.copy(sunDir);
    ```

- [ ] **Mistake 3 — Missing / Clipped Shadows (`shadowMap` Off or Huge Frustum)**
  - **WRONG CODE (NEVER DO THIS):**
    ```javascript
    // BAD: Default ±5m shadow camera clips scene, or 4096px map wastes GPU FPS
    sun.castShadow = false;
    ```
  - **RIGHT CODE:**
    ```javascript
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048); // 1024 on low-end laptops
    cam.left = -18; cam.right = 18; cam.top = 18; cam.bottom = -18;
    ```

- [ ] **Mistake 4 — Overhead Noon Sun (`&gt; 70°` Elevation)**
  - **WRONG CODE (NEVER DO THIS):** Placing the sun straight overhead (`75°–90°`), shrinking shadows into tiny dots under feet/trunks.
  - **RIGHT CODE:** Keep sun elevation between **`18°` and `42°`** (`32°` sunny day, `18°` golden hour, `24°` morning).

- [ ] **Mistake 5 — Shadow Acne Stripes or Floating Peter-Panning Shadows**
  - **RIGHT CODE:** Always set `sunLight.shadow.bias = -0.0004` and `sunLight.shadow.normalBias = 0.035`.

- [ ] **Mistake 6 — Missing Tone Mapping (Blown-Out White/Neon Grass)**
  - **RIGHT CODE:** Always set `renderer.toneMapping = THREE.ACESFilmicToneMapping` and `renderer.toneMappingExposure = 0.94–0.98`.

- [ ] **Mistake 7 — Laggy Foliage Shadows**
  - **RIGHT CODE:** Keep `castShadow = true` on **trunks, buildings, puppets, and hero props**, and `castShadow = false` on **dense grass tufts &amp; transparent leaf billboards** (use 1 soft radial contact-shadow disc under trunks instead).

</details>

---

<details>
<summary><strong>2. Production Code — <code>lib/realistic_sun_shadow_rig.js</code></strong></summary>

```javascript
/**
 * ============================================================================
 * SYNCHRONIZED SUN, DIRECTIONAL SHADOW & HDRI REFLECTION RIG (THREE.JS)
 * ============================================================================
 */
export function sunDirectionFromAngles(THREE, elevationDeg = 32, azimuthDeg = 48) {
  const elev = THREE.MathUtils.degToRad(elevationDeg);
  const azim = THREE.MathUtils.degToRad(azimuthDeg);
  return new THREE.Vector3(
    Math.cos(elev) * Math.sin(azim),
    Math.sin(elev),
    Math.cos(elev) * Math.cos(azim)
  ).normalize();
}

export function createSynchronizedSunShadowRig(
  THREE,
  renderer,
  scene,
  {
    preset = {},
    skyUniforms = null,
    skyMatForReflection = null,
    shadowTarget = [0, 0, 0],
    shadowFrustumHalfSize = 18.0,
    shadowMapSize = 2048
  } = {}
) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = preset.exposure ?? 0.96;

  const sunDir = sunDirectionFromAngles(
    THREE,
    preset.sun_elevation_deg ?? 32,
    preset.sun_azimuth_deg ?? 48
  );

  const sunLight = new THREE.DirectionalLight(
    preset.sun_color_hex ?? '#fff1d6',
    preset.sun_intensity ?? 3.1
  );
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  sunLight.shadow.radius = preset.shadow_softness_radius ?? 2.2;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.035;

  const cam = sunLight.shadow.camera;
  cam.near = 1.0;
  cam.far = 90.0;
  cam.left = -shadowFrustumHalfSize;
  cam.right = shadowFrustumHalfSize;
  cam.top = shadowFrustumHalfSize;
  cam.bottom = -shadowFrustumHalfSize;
  cam.updateProjectionMatrix();

  sunLight.target.position.set(shadowTarget[0], shadowTarget[1], shadowTarget[2]);
  sunLight.position.copy(sunLight.target.position).addScaledVector(sunDir, 38.0);
  scene.add(sunLight, sunLight.target);

  const hemiLight = new THREE.HemisphereLight(
    preset.hemi_sky_hex ?? '#7cb8ff',
    preset.hemi_ground_hex ?? '#2a4a3a',
    preset.hemi_intensity ?? 0.52
  );
  scene.add(hemiLight);

  if (skyUniforms && skyUniforms.uSunDir) {
    skyUniforms.uSunDir.value.copy(sunDir);
  }

  if (preset.fog_color_hex) {
    scene.fog = new THREE.FogExp2(
      new THREE.Color(preset.fog_color_hex),
      preset.fog_density ?? 0.011
    );
  }

  let envRT = null;
  function bakeReflections(envIntensity = preset.env_reflection_intensity ?? 0.52, activeSkyMat = skyMatForReflection) {
    if (!activeSkyMat) return null;
    if (envRT) envRT.dispose();
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(12, 24, 16), activeSkyMat);
    envScene.add(sphere);
    envRT = pmrem.fromScene(envScene, 0.03);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = Math.min(0.65, envIntensity);
    }
    sphere.geometry.dispose();
    pmrem.dispose();
    return envRT;
  }

  if (skyMatForReflection) {
    bakeReflections();
  }

  return {
    sunLight,
    hemiLight,
    sunDir,
    setSunAngles(elevDeg, azimDeg, rebakeEnv = false, activeSkyMat = skyMatForReflection) {
      const nextDir = sunDirectionFromAngles(THREE, elevDeg, azimDeg);
      sunDir.copy(nextDir);
      sunLight.position.copy(sunLight.target.position).addScaledVector(nextDir, 38.0);
      if (skyUniforms && skyUniforms.uSunDir) {
        skyUniforms.uSunDir.value.copy(nextDir);
      }
      if (rebakeEnv) bakeReflections(preset.env_reflection_intensity ?? 0.52, activeSkyMat);
    },
    applyPreset(nextPreset = {}, nextSkyUniforms = skyUniforms, nextSkyMat = skyMatForReflection) {
      const nextDir = nextPreset.sun_dir
        ? new THREE.Vector3(...nextPreset.sun_dir).normalize()
        : sunDirectionFromAngles(THREE, nextPreset.sun_elevation_deg ?? 32, nextPreset.sun_azimuth_deg ?? 48);
      sunDir.copy(nextDir);
      sunLight.position.copy(sunLight.target.position).addScaledVector(nextDir, 38.0);
      if (nextPreset.sun_color_hex) sunLight.color.set(nextPreset.sun_color_hex);
      sunLight.intensity = nextPreset.sun_intensity ?? 3.1;
      sunLight.shadow.radius = nextPreset.shadow_softness_radius ?? 2.2;

      if (nextPreset.hemi_sky_hex) hemiLight.color.set(nextPreset.hemi_sky_hex);
      if (nextPreset.hemi_ground_hex) hemiLight.groundColor.set(nextPreset.hemi_ground_hex);
      hemiLight.intensity = nextPreset.hemi_intensity ?? 0.52;
      renderer.toneMappingExposure = nextPreset.exposure ?? 0.96;

      if (nextSkyUniforms && nextSkyUniforms.uSunDir) {
        nextSkyUniforms.uSunDir.value.copy(nextDir);
      }
      if (nextPreset.fog_color_hex) {
        scene.fog = new THREE.FogExp2(new THREE.Color(nextPreset.fog_color_hex), nextPreset.fog_density ?? 0.011);
      }
      if (nextSkyMat) {
        bakeReflections(nextPreset.env_reflection_intensity ?? 0.52, nextSkyMat);
      }
    },
    bakeReflections,
    dispose() {
      if (envRT) envRT.dispose();
      scene.remove(sunLight, sunLight.target, hemiLight);
    }
  };
}

export function diagnoseLightingAndShadows(renderer, scene, sunLight, hemiLight) {
  const errors = [];
  const warnings = [];
  if (!renderer.shadowMap.enabled) errors.push('renderer.shadowMap.enabled is FALSE — no shadows will render anywhere.');
  if (!sunLight || !sunLight.castShadow) errors.push('sunLight.castShadow is FALSE — directional sun will not cast shadows.');
  const keyInt = sunLight?.intensity ?? 0;
  const fillInt = hemiLight?.intensity ?? 0;
  if (fillInt > 0 && keyInt / fillInt < 3.0) {
    errors.push(`Key:Fill contrast ratio too flat (${(keyInt / fillInt).toFixed(2)}:1). Raise sunLight.intensity or lower hemiLight.intensity to hit >= 3.0:1.`);
  }
  if ('environmentIntensity' in scene && scene.environmentIntensity > 0.70) {
    warnings.push(`scene.environmentIntensity (${scene.environmentIntensity}) is high and may wash out dark ground shadows. Recommended: 0.35–0.60.`);
  }
  if (sunLight) {
    const elevDeg = Math.asin(Math.max(-1, Math.min(1, sunLight.position.clone().normalize().y))) * (180 / Math.PI);
    if (elevDeg > 70) warnings.push(`Sun elevation (${elevDeg.toFixed(1)}°) is near vertical noon — lower to 18°–42° for visible dramatic shadows.`);
  }
  return { valid: errors.length === 0, errors, warnings };
}
```

</details>

---

<details>
<summary><strong>3. Lighting Presets JSON — <code>lib/lighting_shadows_config.json</code></strong></summary>

```json
{
  "skill_id": "realistic_lighting_shadows_and_direction",
  "version": "1.0.0",
  "guardrails": {
    "min_key_to_hemi_ratio": 3.0,
    "max_environment_intensity": 0.65,
    "recommended_tone_mapping": "ACESFilmicToneMapping",
    "recommended_exposure_range": [0.88, 1.06],
    "shadow_map_size_default": 2048,
    "shadow_map_size_laptop": 1024,
    "shadow_frustum_half_size_m": 18.0,
    "shadow_bias": -0.0004,
    "shadow_normal_bias": 0.035,
    "never_use_overhead_noon_deg": 72
  },
  "presets": {
    "sunny_day_crisp": {
      "sun_elevation_deg": 32, "sun_azimuth_deg": 48, "sun_color_hex": "#fff1d6",
      "sun_intensity": 3.1, "shadow_softness_radius": 2.2, "hemi_sky_hex": "#7cb8ff",
      "hemi_ground_hex": "#2a4a3a", "hemi_intensity": 0.52, "env_reflection_intensity": 0.52,
      "exposure": 0.96, "fog_color_hex": "#bfe3fc", "fog_density": 0.011
    },
    "golden_hour_long_shadows": {
      "sun_elevation_deg": 18, "sun_azimuth_deg": -125, "sun_color_hex": "#ffb969",
      "sun_intensity": 3.4, "shadow_softness_radius": 3.4, "hemi_sky_hex": "#5f7ec7",
      "hemi_ground_hex": "#332240", "hemi_intensity": 0.42, "env_reflection_intensity": 0.48,
      "exposure": 0.98, "fog_color_hex": "#f2b885", "fog_density": 0.014
    },
    "morning_fresh_side_light": {
      "sun_elevation_deg": 24, "sun_azimuth_deg": 72, "sun_color_hex": "#ffe8c2",
      "sun_intensity": 2.85, "shadow_softness_radius": 2.8, "hemi_sky_hex": "#99caff",
      "hemi_ground_hex": "#345242", "hemi_intensity": 0.55, "env_reflection_intensity": 0.55,
      "exposure": 0.95, "fog_color_hex": "#d4ebfc", "fog_density": 0.012
    },
    "dramatic_cobalt_night": {
      "sun_elevation_deg": 26, "sun_azimuth_deg": -52, "sun_color_hex": "#a8ccff",
      "sun_intensity": 1.9, "shadow_softness_radius": 3.6, "hemi_sky_hex": "#28468f",
      "hemi_ground_hex": "#10162e", "hemi_intensity": 0.34, "env_reflection_intensity": 0.36,
      "exposure": 0.94, "fog_color_hex": "#1e346b", "fog_density": 0.018
    }
  }
}
```

</details>
