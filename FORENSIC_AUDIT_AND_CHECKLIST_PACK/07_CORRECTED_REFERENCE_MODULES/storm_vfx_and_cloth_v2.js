/**
 * storm_vfx_and_cloth_v2.js
 * Drop-in replacements fixing:
 *  - Flat rectangular cube rain -> thin slanted translucent streaks
 *  - Rigid rectangle flags/sails -> vertex-displaced wind cloth shader
 *  - Yellow hose oil stream -> glossy flowing amber shader tube
 *  - Overly bright white night smoke -> lighting-reactive dark Ghibli smoke puffs
 */

export function createStormRainStreaks(THREE, { count = 420, area = 36, height = 22 } = {}) {
  // Ultra-thin soft-ended streak geometry (NOT thick BoxGeometry rods!)
  const geo = new THREE.PlaneGeometry(0.012, 1.35);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color('#9fd3ff') },
      uOpacity: { value: 0.42 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float xFade = smoothstep(0.0, 0.5, vUv.x) * smoothstep(1.0, 0.5, vUv.x);
        float yFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        gl_FragColor = vec4(uColor, xFade * yFade * uOpacity);
      }
    `
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D();

  return {
    mesh,
    update(frame, windX = 0.22, center = [0, 0, 34]) {
      for (let i = 0; i < count; i++) {
        const seedA = Math.sin(i * 12.9898) * 43758.5453;
        const seedB = Math.sin(i * 78.233) * 43758.5453;
        const rx = ((seedA - Math.floor(seedA)) - 0.5) * area + center[0];
        const rz = ((seedB - Math.floor(seedB)) - 0.5) * area + center[2];
        const ry = height - ((frame * 1.15 + i * 2.13) % height);
        dummy.position.set(rx, ry, rz);
        dummy.rotation.set(0, 0, windX);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}

export function createWindClothMaterial(THREE, { map, color = '#ffffff', windStrength = 1.0 } = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: map },
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uWindStrength: { value: windStrength },
      uLightColor: { value: new THREE.Color('#dbeafe') }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      varying vec2 vUv;
      varying float vRipple;
      void main() {
        vUv = uv;
        vec3 p = position;
        float pin = uv.y; // Top yardarm pinned, bottom cloth billows freely
        float wave = sin(p.x * 2.4 - uTime * 5.2) * 0.22 + sin(p.y * 3.1 - uTime * 7.0) * 0.12;
        p.z += wave * (1.0 - pin) * uWindStrength;
        vRipple = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uColor;
      uniform vec3 uLightColor;
      varying vec2 vUv;
      varying float vRipple;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        float shade = 0.72 + 0.28 * clamp(vRipple * 2.0 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(tex.rgb * uColor * uLightColor * shade, tex.a);
      }
    `
  });
}

export function createGlossyOilStream(THREE, curvePoints) {
  const curve = new THREE.CatmullRomCurve3(curvePoints.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, 28, 0.055, 12, false);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDeepAmber: { value: new THREE.Color('#b45309') },
      uGoldRim: { value: new THREE.Color('#fde047') }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeepAmber;
      uniform vec3 uGoldRim;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float flow = 0.5 + 0.5 * sin(vUv.x * 26.0 - uTime * 11.0);
        float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 2.2);
        vec3 col = mix(uDeepAmber, uGoldRim, clamp(flow * 0.55 + fresnel * 0.85, 0.0, 1.0));
        gl_FragColor = vec4(col, 0.86);
      }
    `
  });
  return new THREE.Mesh(geo, mat);
}

export function createGhibliLitSmokeMaterial(THREE) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.4, 0.7, -0.5).normalize() },
      uLitColor: { value: new THREE.Color('#94a3b8') },   // Dim storm grey at night, brighter in day!
      uShadeColor: { value: new THREE.Color('#1e293b') }, // Deep slate shadow matching night mood!
      uOpacity: { value: 0.88 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalW;
      void main() {
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform vec3 uLitColor;
      uniform vec3 uShadeColor;
      uniform float uOpacity;
      varying vec3 vNormalW;
      void main() {
        float ndl = dot(vNormalW, uSunDir) * 0.5 + 0.5;
        float cel = smoothstep(0.38, 0.52, ndl);
        vec3 col = mix(uShadeColor, uLitColor, cel);
        gl_FragColor = vec4(col, uOpacity);
      }
    `
  });
}
