# Ghibli & Shinkai Anime Water — Agent Guide

> **Important Note for Any New Chat / AI Agent:**
> - The 3 files inside `base_theory/` (`ghibli-anime-water-skill-blueprint-3-tutorials.md`, `ghibli-anime-water-config-presets-json.md`, and `Ghibli & Anime Water Factory (Three.js GLSL).js`) are **our starting base** from the 3 verified tutorials (`mbCibu2isB8`, `ltzVOzT9T5w`, `iJZ5VG8Drfg`).
> - **Do NOT copy the v1 `base_theory/` shader!** The v1 shader had the Voronoi camo-blob bug, dark cobalt colors, square glints, and hard plane cutoff. Always use the **final corrected v2 files** in `lib/ghibli_anime_water_factory.js` and `lib/ghibli_water_config.json`, and follow every item in the **Never-Repeat Mistakes Checklist** below.

---

<details>
<summary><strong>1. Never-Repeat Mistakes &amp; Wrong vs. Right Code Checklist (READ FIRST!)</strong></summary>

- [ ] **Mistake 1 — "Camo-Blob" Voronoi (Filling Cell Centers Instead of `F2 - F1` Web Edges)**
  - **WRONG CODE (NEVER DO THIS):**
    ```glsl
    // BAD: minDist returns distance to cell CENTER -> fills polygons with dark camo blobs!
    float v1 = voronoi(cUv1, uTime * 1.2);
    float caustics = smoothstep(0.46, 0.62, max(v1, v2 * 0.92));
    ```
  - **RIGHT CODE:**
    ```glsl
    // GOOD: Compute F2 - F1 edge distance -> thin glowing white-cyan web lines only!
    float voronoiEdge(vec2 p, float t) {
      // track f1 (closest) and f2 (second closest)
      return sqrt(f2) - sqrt(f1);
    }
    float web1 = 1.0 - smoothstep(0.015, 0.095, e1);
    ```

- [ ] **Mistake 2 — Dark Muddy Cobalt Water &amp; Tiny `11m` Shallow Band**
  - **WRONG CODE (NEVER DO THIS):**
    ```glsl
    // BAD: Dark #0056d6 / #0e4d92 + 11m ramp makes the whole ocean look dark navy
    float depthNorm = clamp(distFromShore / 11.0, 0.0, 1.0);
    ```
  - **RIGHT CODE:**
    ```glsl
    // GOOD: Luminous aqua-cyan (#78f7ff -> #29d6ff -> #1494f5), wide 28m ramp, + shallow sand bounce
    float depthNorm = clamp(distFromShore / 28.0, 0.0, 1.0);
    float shoreGlow = 1.0 - smoothstep(0.0, 12.0, distFromShore);
    waterCol = mix(waterCol, vec3(0.58, 0.97, 0.98), shoreGlow * 0.35);
    ```

- [ ] **Mistake 3 — Zero Sky Reflection When Camera Looks Down**
  - **WRONG CODE (NEVER DO THIS):**
    ```glsl
    // BAD: Pure grazing Fresnel drops to 0 when camera pitches downward -> water turns dark
    waterCol = mix(waterCol, uSkyReflectCol, clamp(fresnel * 0.78, 0.0, 0.85));
    ```
  - **RIGHT CODE:**
    ```glsl
    // GOOD: 0.24 base sky reflection + Fresnel keeps water bright & reflective from all angles
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.2);
    waterCol = mix(waterCol, uSkyReflectCol, clamp(0.24 + fresnel * 0.62, 0.0, 0.88));
    ```

- [ ] **Mistake 4 — Square Blocky Glint Artifacts**
  - **WRONG CODE (NEVER DO THIS):**
    ```glsl
    // BAD: Lighting up the entire floor() square cell creates visible pixel blocks near camera!
    float sparkle = step(0.84, hash21(floor(xz * 3.8)));
    ```
  - **RIGHT CODE:**
    ```glsl
    // GOOD: Measure distance from cell center (fract - 0.5) for crisp pinprick star dots!
    vec2 spFract = fract(spUv) - 0.5;
    float spDot = (1.0 - smoothstep(0.04, 0.14, length(spFract))) * step(0.82, spRand);
    ```

- [ ] **Mistake 5 — Hard Square Ocean Cutoff Before Horizon**
  - **WRONG CODE (NEVER DO THIS):** Using a small `36×36m` or `110×110m` opaque plane with no alpha fade.
  - **RIGHT CODE:** Use `240×240m` ocean plane + radial `horizonFade` blending color and alpha smoothly into `uSkyReflectCol` (`gl_FragColor = vec4(waterCol, uOpacity * (1.0 - horizonFade * 0.95));`).

- [ ] **Mistake 6 — Shoreline Foam Tucked Under Island**
  - **RIGHT CODE:** Match `islandRadius` (`17.6m` for `48×48m` terrain at `y = 0.48`) to where the terrain actually emerges from the water so the dual-wave white foam ring hugs the visible shore.

</details>

---

<details>
<summary><strong>2. Two Water Variations (Ghibli Meadow vs. Shinkai Anime Ocean)</strong></summary>

Both variations run inside **one unified 1-draw-call shader** (`lib/ghibli_anime_water_factory.js`) via `water.setPreset(...)`:

- **Variation 1 — `ghibli_meadow_stream`:** Luminous turquoise-to-cerulean (`#78f7ff` → `#29d6ff` → `#1494f5`), gentle waves (`0.14`), strong web caustics (`0.92`).
- **Variation 2 — `shinkai_ocean_day`:** Vibrant Shinkai ocean (`#66f2ff` → `#1eb8ff` → `#0d7ef2`), taller/faster waves (`0.24`, speed `1.15`), intense sun sparkles (`1.50`).
- **Time-of-Day Sync:** `golden_sunset_pond` (warm peach reflections) and `cobalt_night_river` (moonlit blue).

</details>

---

<details>
<summary><strong>3. Corrected Production Code — <code>lib/ghibli_anime_water_factory.js</code></strong></summary>

```javascript
/**
 * ============================================================================
 * GHIBLI & SHINKAI ANIME WATER FACTORY v2 (PURE THREE.JS — 1 GPU DRAW CALL)
 * ============================================================================
 */
export function createGhibliAnimeWater(
  THREE,
  {
    preset = {},
    sunDirection = [0.35, 0.36, -0.86],
    width = 110,
    depth = 110,
    segments = 64,
    islandCenter = [0.0, 0.0],
    islandRadius = 18.5
  } = {}
) {
  const geo = new THREE.PlaneGeometry(width, depth, segments, segments);
  geo.rotateX(-Math.PI / 2);

  const rippleSlots = [
    new THREE.Vector4(0, 0, -99, 0),
    new THREE.Vector4(0, 0, -99, 0),
    new THREE.Vector4(0, 0, -99, 0),
    new THREE.Vector4(0, 0, -99, 0)
  ];
  let rippleCursor = 0;

  const uniforms = {
    uTime: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(...sunDirection).normalize() },
    uShallowCol: { value: new THREE.Color(preset.shallow_hex ?? '#78f7ff') },
    uMidCol: { value: new THREE.Color(preset.mid_hex ?? '#29d6ff') },
    uDeepCol: { value: new THREE.Color(preset.deep_hex ?? '#1494f5') },
    uFoamCol: { value: new THREE.Color(preset.foam_hex ?? '#ffffff') },
    uSkyReflectCol: { value: new THREE.Color(preset.sky_reflect_hex ?? '#c8edff') },
    uCausticStrength: { value: preset.caustic_strength ?? 0.92 },
    uCausticScale: { value: preset.caustic_scale ?? 0.52 },
    uSparkleStrength: { value: preset.sparkle_strength ?? 1.25 },
    uWaveAmp: { value: preset.wave_amplitude ?? 0.14 },
    uOpacity: { value: preset.opacity ?? 0.92 },
    uIslandCenter: { value: new THREE.Vector2(islandCenter[0], islandCenter[1]) },
    uIslandRadius: { value: islandRadius },
    uHalfExtent: { value: Math.min(width, depth) * 0.5 },
    uRipples: { value: rippleSlots }
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaveAmp;
      varying vec3 vWorldPos;
      varying vec3 vWaveNormal;

      float waveHeight(vec2 p, float t) {
        float w1 = sin(p.x * 0.45 + t * 1.40) * 0.45;
        float w2 = cos(p.y * 0.38 - t * 1.15) * 0.35;
        float w3 = sin((p.x + p.y) * 0.28 + t * 0.90) * 0.20;
        return (w1 + w2 + w3) * uWaveAmp;
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float h = waveHeight(wp.xz, uTime);
        float hx = waveHeight(wp.xz + vec2(0.18, 0.0), uTime);
        float hz = waveHeight(wp.xz + vec2(0.0, 0.18), uTime);
        vWaveNormal = normalize(vec3(h - hx, 0.22, h - hz));
        wp.y += h;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir, uShallowCol, uMidCol, uDeepCol, uFoamCol, uSkyReflectCol;
      uniform float uCausticStrength, uCausticScale, uSparkleStrength, uOpacity, uIslandRadius, uHalfExtent;
      uniform vec2 uIslandCenter;
      uniform vec4 uRipples[4];

      varying vec3 vWorldPos;
      varying vec3 vWaveNormal;

      vec2 hash22(vec2 p) {
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return fract(sin(p) * 43758.5453);
      }
      float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

      float voronoiEdge(vec2 p, float t) {
        vec2 n = floor(p), f = fract(p);
        float f1 = 8.0, f2 = 8.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = 0.5 + 0.42 * sin(t + 6.2831 * hash22(n + g));
            vec2 r = g + o - f;
            float d = dot(r, r);
            if (d < f1) { f2 = f1; f1 = d; }
            else if (d < f2) { f2 = d; }
          }
        }
        return sqrt(f2) - sqrt(f1);
      }

      void main() {
        vec2 xz = vWorldPos.xz;
        vec3 N = normalize(vWaveNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        float camDist = length(cameraPosition - vWorldPos);

        float distFromShore = max(0.0, length(xz - uIslandCenter) - uIslandRadius);
        float depthNorm = clamp(distFromShore / 28.0, 0.0, 1.0);
        vec3 waterCol = mix(uShallowCol, uMidCol, smoothstep(0.0, 0.42, depthNorm));
        waterCol = mix(waterCol, uDeepCol, smoothstep(0.32, 1.0, depthNorm));
        float shoreGlow = 1.0 - smoothstep(0.0, 12.0, distFromShore);
        waterCol = mix(waterCol, vec3(0.58, 0.97, 0.98), shoreGlow * 0.35);

        vec2 warp = vec2(sin(xz.y * 0.52 + uTime * 0.95) * 0.28, cos(xz.x * 0.48 - uTime * 0.85) * 0.28);
        float e1 = voronoiEdge(xz * uCausticScale + warp + vec2(uTime * 0.12, -uTime * 0.07), uTime * 1.15);
        float e2 = voronoiEdge(xz * (uCausticScale * 1.38) - warp * 0.7 + vec2(-uTime * 0.09, uTime * 0.11), uTime * 0.95);
        float causticWeb = max(1.0 - smoothstep(0.015, 0.095, e1), (1.0 - smoothstep(0.015, 0.085, e2)) * 0.72);
        float shallowMask = (1.0 - smoothstep(0.0, 0.85, depthNorm)) * (1.0 - smoothstep(14.0, 34.0, camDist));
        waterCol += mix(uShallowCol, uFoamCol, 0.75) * causticWeb * uCausticStrength * (0.20 + 0.80 * shallowMask);

        float shoreWave = sin(uTime * 2.2 + xz.x * 0.75 + xz.y * 0.65) * 0.22;
        float foam1 = 1.0 - smoothstep(0.04, 0.26, abs(distFromShore - (0.32 + shoreWave)));
        float foam2 = (1.0 - smoothstep(0.04, 0.20, abs(distFromShore - (1.45 - shoreWave * 0.7)))) * 0.55;
        float foamMask = max(foam1, foam2);

        for (int i = 0; i < 4; i++) {
          vec4 rp = uRipples[i];
          float age = uTime - rp.z;
          if (age > 0.0 && age < 3.6 && rp.w > 0.01) {
            float ring = 1.0 - smoothstep(0.05, 0.22, abs(length(xz - rp.xy) - age * 2.4));
            foamMask = max(foamMask, ring * (1.0 - age / 3.6) * rp.w);
          }
        }

        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.2);
        waterCol = mix(waterCol, uSkyReflectCol, clamp(0.24 + fresnel * 0.62, 0.0, 0.88));

        vec3 R = reflect(-L, N);
        float sunSpecBroad = pow(max(0.0, dot(R, V)), 16.0);
        float sunSpecCore = pow(max(0.0, dot(R, V)), 90.0);
        float waveShimmer = 0.55 + 0.45 * sin(xz.x * 1.6 + xz.y * 4.2 - uTime * 3.5);
        waterCol += mix(uSkyReflectCol, uFoamCol, 0.85) * (sunSpecBroad * 0.42 * waveShimmer + sunSpecCore * 1.15);

        vec2 spUv = xz * 2.6 + vec2(floor(uTime * 5.0) * 0.23, floor(uTime * 4.0) * 0.17);
        float spDot = (1.0 - smoothstep(0.04, 0.14, length(fract(spUv) - 0.5))) * step(0.82, hash21(floor(spUv)));
        float sparkleMask = spDot * smoothstep(0.02, 0.22, pow(max(0.0, dot(R, V)), 8.0));
        waterCol += uFoamCol * sparkleMask * uSparkleStrength * (1.0 - smoothstep(24.0, 56.0, camDist));

        waterCol = mix(waterCol, uFoamCol, clamp(foamMask, 0.0, 1.0));

        float horizonFade = smoothstep(uHalfExtent * 0.48, uHalfExtent * 0.96, length(xz));
        waterCol = mix(waterCol, uSkyReflectCol, horizonFade * 0.85);
        gl_FragColor = vec4(waterCol, uOpacity * (1.0 - horizonFade * 0.95));
      }
    `
  });

  const mesh = new THREE.Mesh(geo, material);
  let waveSpeed = preset.wave_speed ?? 0.95;

  return {
    mesh,
    uniforms,
    setPreset(p) {
      uniforms.uShallowCol.value.set(p.shallow_hex ?? '#78f7ff');
      uniforms.uMidCol.value.set(p.mid_hex ?? '#29d6ff');
      uniforms.uDeepCol.value.set(p.deep_hex ?? '#1494f5');
      uniforms.uFoamCol.value.set(p.foam_hex ?? '#ffffff');
      uniforms.uSkyReflectCol.value.set(p.sky_reflect_hex ?? '#c8edff');
      uniforms.uCausticStrength.value = p.caustic_strength ?? 0.92;
      uniforms.uCausticScale.value = p.caustic_scale ?? 0.52;
      uniforms.uSparkleStrength.value = p.sparkle_strength ?? 1.25;
      uniforms.uWaveAmp.value = p.wave_amplitude ?? 0.14;
      uniforms.uOpacity.value = p.opacity ?? 0.92;
      waveSpeed = p.wave_speed ?? 0.95;
    },
    triggerRipple(worldX, worldZ, frameIndex = 0, fps = 30, strength = 1.0) {
      const slot = rippleSlots[rippleCursor % 4];
      slot.set(worldX, worldZ, (frameIndex / fps) * waveSpeed, strength);
      rippleCursor++;
    },
    update(frameIndex, fps = 30) { uniforms.uTime.value = (frameIndex / fps) * waveSpeed; },
    dispose() { geo.dispose(); material.dispose(); }
  };
}
```

</details>

---

<details>
<summary><strong>4. Reference Images Included in <code>refs/</code></strong></summary>

- `refs/shinkai_water_ref_1.jpg`, `refs/shinkai_water_ref_2.jpg`, `refs/shinkai_water_ref_3.jpg` (Target bright luminous aqua/cobalt anime water references)
- `refs/bad_camo_example.jpg`, `refs/bad_dark_water_example.jpg` (Exact failure screenshots to avoid repeating)

</details>
