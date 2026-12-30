/**
 * architectural_trio_3d.js — Reusable High-Detail Supporting / City / Neighbor Houses
 * Exact extraction of the 3 Architectural Trio buildings:
 *  1. buildParisianTownhouses(paletteOpts) — Parisian Twin Townhouses (inked, scalloped slate, zinc mansard, lit shopfronts)
 *  2. buildCraftsmanHouse(paletteOpts)     — Craftsman Suburban House (clapboard siding, stacked fieldstone, 32-panel garage, porch)
 *  3. buildCobaltBlueHome(paletteOpts)     — Cobalt-Blue Stylized Home (stucco, brick accents, attached garage, porch)
 *
 * Supports optional color-tint overrides per instance so multiple neighbor/city houses
 * never look like identical clones!
 */
export function createArchitecturalTrio(THREE) {
  function hash2D(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }
  function mkCanvas(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    return { c, ctx: c.getContext('2d') };
  }
  function mkTex(canvas, rx = 1, ry = 1, isColor = true) {
    const t = new THREE.CanvasTexture(canvas);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  }

  const reliefMats = [];
  const interiorGlowMats = [];
  const interiorLights = [];
  const registeredMeshes = [];
  function regReliefMat(mat) { mat.userData.baseBump = mat.bumpScale || 0; reliefMats.push(mat); return mat; }

  function createParisianPlasterTextures(rx = 1, ry = 1) {
    const W = 512, H = 512;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#77798a'); g.addColorStop(0.16, '#c7c9d9'); g.addColorStop(0.65, '#b2b4c4'); g.addColorStop(0.90, '#7b7c8c'); g.addColorStop(1.0, '#4f505e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(42, 40, 54, 0.22)'; c.lineWidth = 2;
    b.strokeStyle = '#383838'; b.lineWidth = 2.5;
    for (let y = 0; y < H; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); b.beginPath(); b.moveTo(0, y); b.lineTo(W, y); b.stroke(); }
    for (let i = 0; i < 360; i++) {
      const x = hash2D(i, 1.3) * W, y = hash2D(i, 2.7) * H, r = 10 + hash2D(i, 4.1) * 34, light = hash2D(i, 6.3) > 0.5;
      c.fillStyle = light ? 'rgba(245, 244, 255, 0.08)' : 'rgba(54, 52, 68, 0.09)';
      c.beginPath(); c.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2); c.fill();
      b.fillStyle = light ? 'rgba(215,215,215,0.14)' : 'rgba(45,45,45,0.14)';
      b.beginPath(); b.ellipse(x, y, r * 0.7, r * 0.4, 0, 0, Math.PI * 2); b.fill();
    }
    return { map: mkTex(col.c, rx, ry, true), bumpMap: mkTex(bmp.c, rx, ry, false) };
  }

  function createTealSlateTextures(rx = 1.6, ry = 1.4) {
    const W = 512, H = 512;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    c.fillStyle = '#15343b'; c.fillRect(0, 0, W, H);
    b.fillStyle = '#181818'; b.fillRect(0, 0, W, H);
    const rows = 9, cols = 8, rw = W / cols, rh = H / rows, shades = ['#21555e', '#286670', '#1d4952', '#31737d'];
    for (let r = 0; r < rows; r++) {
      const ox = (r % 2) * (rw * 0.5);
      for (let k = -1; k <= cols + 1; k++) {
        const x = k * rw + ox, y = r * rh, sh = shades[Math.floor(hash2D(r * 19 + k, 2.7) * shades.length)];
        const g = c.createLinearGradient(x, y, x, y + rh);
        g.addColorStop(0, '#10292e'); g.addColorStop(0.45, sh); g.addColorStop(1, '#4f9ca6');
        c.fillStyle = g; c.beginPath(); c.moveTo(x+2,y); c.lineTo(x+rw-2,y); c.lineTo(x+rw-2,y+rh*0.62); c.quadraticCurveTo(x+rw*0.5,y+rh*1.15,x+2,y+rh*0.62); c.closePath(); c.fill();
        c.strokeStyle = '#0a1c20'; c.lineWidth = 2.6; c.stroke();
        const bg = b.createLinearGradient(x, y, x, y + rh); bg.addColorStop(0, '#282828'); bg.addColorStop(1, '#f2f2f2');
        b.fillStyle = bg; b.beginPath(); b.moveTo(x+3,y); b.lineTo(x+rw-3,y); b.lineTo(x+rw-3,y+rh*0.6); b.quadraticCurveTo(x+rw*0.5,y+rh*1.12,x+3,y+rh*0.6); b.closePath(); b.fill();
      }
    }
    return { map: mkTex(col.c, rx, ry, true), bumpMap: mkTex(bmp.c, rx, ry, false) };
  }

  function createZincMansardTextures(rx = 1, ry = 1) {
    const W = 512, H = 512;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#3d7d82'); g.addColorStop(0.32, '#225961'); g.addColorStop(0.78, '#173f47'); g.addColorStop(1.0, '#0e282e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    b.fillStyle = '#606060'; b.fillRect(0, 0, W, H);
    const step = W / 10;
    for (let i = 0; i <= 10; i++) {
      const x = i * step;
      c.fillStyle = '#091b20'; c.fillRect(x - 3, 0, 6, H);
      c.fillStyle = '#5eb0b5'; c.fillRect(x + 3, 0, 4, H);
      b.fillStyle = '#ffffff'; b.fillRect(x - 3, 0, 7, H);
    }
    return { map: mkTex(col.c, rx, ry, true), bumpMap: mkTex(bmp.c, rx, ry, false) };
  }

  function createParisianAwningTextures() {
    const W = 512, H = 256;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx, sw = W / 8;
    for (let i = 0; i < 8; i++) {
      const isRed = i % 2 === 0;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, isRed ? '#782628' : '#b89e76'); g.addColorStop(0.5, isRed ? '#c74c4c' : '#f2dfba'); g.addColorStop(1, isRed ? '#9c3636' : '#d4bd96');
      c.fillStyle = g; c.fillRect(i * sw, 0, sw, H);
      c.strokeStyle = 'rgba(30, 15, 18, 0.45)'; c.lineWidth = 3; c.strokeRect(i * sw, 0, sw, H);
      b.fillStyle = isRed ? '#b0b0b0' : '#d8d8d8'; b.fillRect(i * sw + 2, 0, sw - 4, H);
    }
    return { map: mkTex(col.c, 1, 1, true), bumpMap: mkTex(bmp.c, 1, 1, false) };
  }

  function createSidewalkTextures(rx = 2, ry = 1) {
    const W = 512, H = 256;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    c.fillStyle = '#33343b'; c.fillRect(0, 0, W, H);
    b.fillStyle = '#181818'; b.fillRect(0, 0, W, H);
    const cw = W / 4, rh = H / 2;
    for (let r = 0; r < 2; r++) {
      for (let k = 0; k < 4; k++) {
        const x = k * cw, y = r * rh, v = 98 + Math.floor(hash2D(r * 7 + k, 2.1) * 28);
        c.fillStyle = `rgb(${v},${v + 2},${v + 7})`; c.fillRect(x + 4, y + 4, cw - 8, rh - 8);
        c.strokeStyle = '#1d1e24'; c.lineWidth = 4; c.strokeRect(x + 4, y + 4, cw - 8, rh - 8);
        b.fillStyle = '#d4d4d4'; b.fillRect(x + 5, y + 5, cw - 10, rh - 10);
      }
    }
    return { map: mkTex(col.c, rx, ry, true), bumpMap: mkTex(bmp.c, rx, ry, false) };
  }

  function createClapboardSidingTextures(rx = 2, ry = 2) {
    const W = 512, H = 512;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx, ph = H / 16;
    for (let i = 0; i < 16; i++) {
      const y = i * ph;
      const g = c.createLinearGradient(0, y, 0, y + ph);
      g.addColorStop(0.0, '#3e536b'); g.addColorStop(0.22, '#5c7894'); g.addColorStop(0.88, '#6f8ca8'); g.addColorStop(1.0, '#2c3d4f');
      c.fillStyle = g; c.fillRect(0, y, W, ph);
      const bg = b.createLinearGradient(0, y, 0, y + ph);
      bg.addColorStop(0.0, '#2a2a2a'); bg.addColorStop(0.85, '#e8e8e8'); bg.addColorStop(1.0, '#101010');
      b.fillStyle = bg; b.fillRect(0, y, W, ph);
    }
    return { map: mkTex(col.c, rx, ry, true), bumpMap: mkTex(bmp.c, rx, ry, false) };
  }

  function createFieldstoneTextures(rx = 2, ry = 1) {
    const W = 512, H = 256;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    c.fillStyle = '#2d3138'; c.fillRect(0, 0, W, H);
    b.fillStyle = '#141414'; b.fillRect(0, 0, W, H);
    const tones = ['#6e757e', '#858d96', '#565d66', '#9da5ae', '#636b73', '#7a7e82'], rh = H / 8;
    let idx = 0;
    for (let r = 0; r < 8; r++) {
      let x = (r % 2) * -32;
      while (x < W) {
        const sw = 42 + hash2D(idx, 1.9) * 62;
        c.fillStyle = tones[Math.floor(hash2D(idx, 4.3) * tones.length)];
        c.fillRect(x + 2, r * rh + 2, sw - 4, rh - 4);
        const bv = 130 + Math.floor(hash2D(idx, 8.7) * 115);
        b.fillStyle = `rgb(${bv},${bv},${bv})`; b.fillRect(x + 2, r * rh + 2, sw - 4, rh - 4);
        x += sw; idx++;
      }
    }
    return { map: mkTex(col.c, rx, ry, true), bumpMap: mkTex(bmp.c, rx, ry, false) };
  }

  function createAsphaltShingleTextures(rx = 2.5, ry = 2.5) {
    const W = 512, H = 512;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    c.fillStyle = '#1b2430'; c.fillRect(0, 0, W, H);
    b.fillStyle = '#202020'; b.fillRect(0, 0, W, H);
    const rw = W / 8, rh = H / 14, tones = ['#233040', '#2b394a', '#1e2836', '#324254'];
    for (let r = 0; r < 14; r++) {
      const ox = (r % 2) * (rw * 0.5);
      for (let k = -1; k <= 9; k++) {
        const x = k * rw + ox, y = r * rh;
        c.fillStyle = tones[Math.floor(hash2D(r * 23 + k, 3.1) * tones.length)];
        c.fillRect(x + 2, y + 2, rw - 4, rh - 3);
        const bv = 140 + Math.floor(hash2D(r * 11 + k, 6.7) * 90);
        b.fillStyle = `rgb(${bv},${bv},${bv})`; b.fillRect(x + 2, y + 2, rw - 4, rh - 4);
      }
    }
    return { map: mkTex(col.c, rx, ry, true), bumpMap: mkTex(bmp.c, rx, ry, false) };
  }

  function createCraftsmanGarageDoorTextures() {
    const W = 512, H = 384;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    c.fillStyle = '#e7e9ec'; c.fillRect(0, 0, W, H);
    b.fillStyle = '#d8d8d8'; b.fillRect(0, 0, W, H);
    const cw = W / 8, rh = H / 4;
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 8; k++) {
        const x = k * cw + 8, y = r * rh + 12, pw = cw - 16, ph = rh - 24;
        c.strokeStyle = '#9aa2ab'; c.lineWidth = 3; c.strokeRect(x, y, pw, ph);
        b.strokeStyle = '#404040'; b.lineWidth = 4; b.strokeRect(x, y, pw, ph);
      }
    }
    return { map: mkTex(col.c, 1, 1, true), bumpMap: mkTex(bmp.c, 1, 1, false) };
  }

  function createHorizontalGarageTextures() {
    const W = 256, H = 256;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx, sh = H / 10;
    for (let i = 0; i < 10; i++) {
      const y = i * sh;
      const g = c.createLinearGradient(0, y, 0, y + sh);
      g.addColorStop(0, '#c3ccd6'); g.addColorStop(0.25, '#eef2f6'); g.addColorStop(0.9, '#dde3ea'); g.addColorStop(1, '#8c96a3');
      c.fillStyle = g; c.fillRect(0, y, W, sh);
      b.fillStyle = '#dcdcdc'; b.fillRect(0, y + 2, W, sh - 4);
      b.fillStyle = '#282828'; b.fillRect(0, y, W, 3);
    }
    return { map: mkTex(col.c, 1, 1, true), bumpMap: mkTex(bmp.c, 1, 1, false) };
  }

  function createLitRoomInteriorTexture(warmth = 'warm') {
    const W = 256, H = 256;
    const { c, ctx } = mkCanvas(W, H);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.36, 12, W * 0.5, H * 0.5, W * 0.72);
    if (warmth === 'warm') {
      g.addColorStop(0.0, '#fff9db'); g.addColorStop(0.38, '#ffd478'); g.addColorStop(0.75, '#bf7d36'); g.addColorStop(1.0, '#593314');
    } else {
      g.addColorStop(0.0, '#e8f4ff'); g.addColorStop(0.42, '#9ec4e0'); g.addColorStop(0.80, '#49637d'); g.addColorStop(1.0, '#222d3b');
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(42, 22, 10, 0.25)'; ctx.fillRect(0, H * 0.72, W, H * 0.28);
    ctx.strokeStyle = 'rgba(72, 38, 16, 0.35)'; ctx.lineWidth = 6; ctx.strokeRect(W * 0.28, H * 0.28, W * 0.44, H * 0.34);
    ctx.fillStyle = warmth === 'warm' ? 'rgba(92, 42, 20, 0.32)' : 'rgba(28, 38, 56, 0.38)';
    ctx.fillRect(0, 0, W * 0.14, H); ctx.fillRect(W * 0.86, 0, W * 0.14, H);
    return mkTex(c, 1, 1, true);
  }

  function createCobaltStuccoTextures() {
    const W = 256, H = 256;
    const col = mkCanvas(W, H), bmp = mkCanvas(W, H);
    const c = col.ctx, b = bmp.ctx;
    c.fillStyle = '#4e91de'; c.fillRect(0, 0, W, H);
    b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 350; i++) {
      const x = hash2D(i, 1.7) * W, y = hash2D(i, 3.3) * H, r = 6 + hash2D(i, 5.1) * 18;
      c.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(20,48,96,0.045)';
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    return { map: mkTex(col.c, 2, 2, true), bumpMap: mkTex(bmp.c, 2, 2, false) };
  }

  const parPlasterT = createParisianPlasterTextures(1, 1);
  const parSlateT = createTealSlateTextures(1.5, 1.2);
  const parZincT = createZincMansardTextures(1.2, 1);
  const parAwningT = createParisianAwningTextures();
  const parSidewalkT = createSidewalkTextures(2, 1);
  const crSidingT = createClapboardSidingTextures(2.2, 2.0);
  const crStoneT = createFieldstoneTextures(2.0, 1.0);
  const crRoofT = createAsphaltShingleTextures(2.8, 2.4);
  const crGarageT = createCraftsmanGarageDoorTextures();
  const blStuccoT = createCobaltStuccoTextures();
  const blGarageT = createHorizontalGarageTextures();
  const litRoomWarmTex = createLitRoomInteriorTexture('warm');
  const litRoomCoolTex = createLitRoomInteriorTexture('cool');

  const matWindowGlass = new THREE.MeshPhysicalMaterial({ color: 0xbde0f5, transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.18, reflectivity: 0.9, depthWrite: false });
  const clayMat = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, roughness: 0.85, metalness: 0.02 });
  const wireLineMat = new THREE.LineBasicMaterial({ color: 0x1e222a, transparent: true, opacity: 0.65 });
  const inkEdgeMat = new THREE.LineBasicMaterial({ color: 0x17161e, transparent: true, opacity: 0.78 });

  function regMesh(mesh, addStylizedInk = false) {
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.origMat = mesh.material;
    const clayWire = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 20), wireLineMat);
    clayWire.visible = false; mesh.add(clayWire); mesh.userData.clayWire = clayWire;
    if (addStylizedInk) { const ink = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 24), inkEdgeMat); mesh.add(ink); mesh.userData.ink = ink; }
    registeredMeshes.push(mesh);
    return mesh;
  }

  function createLitInteriorWindow({ w = 0.78, h = 1.05, depth = 0.42, arched = false, lit = true, warmth = 'warm', frameMat, mullionV = 1, mullionH = 1, shutters = false, shutterMat, ink = false } = {}) {
    const g = new THREE.Group(), ft = 0.075;
    const roomGlowMat = new THREE.MeshStandardMaterial({
      map: warmth === 'warm' ? litRoomWarmTex : litRoomCoolTex,
      emissive: lit ? (warmth === 'warm' ? 0xffb84d : 0x7cb8e8) : 0x161d2b,
      emissiveMap: warmth === 'warm' ? litRoomWarmTex : litRoomCoolTex,
      emissiveIntensity: lit ? 1.35 : 0.12, roughness: 0.9, side: THREE.BackSide
    });
    roomGlowMat.userData.isLit = lit; roomGlowMat.userData.baseEmissive = lit ? 1.35 : 0.12;
    interiorGlowMats.push(roomGlowMat);
    const roomBox = regMesh(new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, depth), roomGlowMat), false);
    roomBox.position.set(0, 0, -depth * 0.5 + 0.02); roomBox.castShadow = false; g.add(roomBox);
    if (lit) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, h) * 0.11, 8, 8), new THREE.MeshBasicMaterial({ color: warmth === 'warm' ? 0xfff3b8 : 0xd6f0ff }));
      bulb.position.set(0, h * 0.24, -depth * 0.55); g.add(bulb);
    }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - ft * 1.1, h - ft * 1.1), matWindowGlass);
    glass.position.set(0, 0, -0.05); g.add(glass);
    for (let i = 1; i <= mullionV; i++) { const b = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.036, h - ft, 0.05), frameMat), ink); b.position.set(-w*0.5 + (w/(mullionV+1))*i, 0, -0.02); g.add(b); }
    for (let j = 1; j <= mullionH; j++) { const b = regMesh(new THREE.Mesh(new THREE.BoxGeometry(w - ft, 0.036, 0.05), frameMat), ink); b.position.set(0, -h*0.5 + (h/(mullionH+1))*j, -0.02); g.add(b); }
    const pL = regMesh(new THREE.Mesh(new THREE.BoxGeometry(ft, h, 0.13), frameMat), ink); pL.position.set(-w*0.5+ft*0.35, 0, 0.02);
    const pR = regMesh(new THREE.Mesh(new THREE.BoxGeometry(ft, h, 0.13), frameMat), ink); pR.position.set(w*0.5-ft*0.35, 0, 0.02);
    const sill = regMesh(new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, ft * 1.2, 0.22), frameMat), ink); sill.position.set(0, -h*0.5, 0.06);
    g.add(pL, pR, sill);
    if (arched) { const arch = regMesh(new THREE.Mesh(new THREE.TorusGeometry(w*0.46, ft*0.65, 8, 18, Math.PI), frameMat), ink); arch.position.set(0, h*0.5 - w*0.22, 0.05); g.add(arch); }
    else { const top = regMesh(new THREE.Mesh(new THREE.BoxGeometry(w+0.12, ft*1.15, 0.15), frameMat), ink); top.position.set(0, h*0.5, 0.03); g.add(top); }
    if (shutters && shutterMat) {
      for (const s of [-1, 1]) { const sh = regMesh(new THREE.Mesh(new THREE.BoxGeometry(w*0.42, h*0.96, 0.055), shutterMat), ink); sh.position.set(s*(w*0.5 + w*0.22), 0, 0.04); g.add(sh); }
    }
    return g;
  }

  function createCrispGableRoof({ width = 3.2, length = 3.8, height = 1.6, overhang = 0.28, roofMat, trimMat, wallMat } = {}) {
    const g = new THREE.Group(), hw = width * 0.5 + overhang, rl = length + overhang * 2, slopeLen = Math.hypot(hw, height), ang = Math.atan2(height, hw);
    for (const side of [-1, 1]) {
      const slab = regMesh(new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.14, rl), roofMat));
      slab.position.set(side * hw * 0.5, height * 0.5, 0); slab.rotation.z = -side * ang; g.add(slab);
      for (const fz of [-rl * 0.5, rl * 0.5]) {
        const fascia = regMesh(new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.06, 0.16, 0.09), trimMat));
        fascia.position.set(side * hw * 0.5, height * 0.5 - 0.02, fz); fascia.rotation.z = -side * ang; g.add(fascia);
      }
    }
    const tri = new THREE.Shape(); tri.moveTo(-width*0.5, 0); tri.lineTo(width*0.5, 0); tri.lineTo(0, height-0.04); tri.closePath();
    const gable = regMesh(new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: length - 0.04, bevelEnabled: false }), wallMat));
    gable.position.set(0, 0, -(length - 0.04) * 0.5); g.add(gable);
    return g;
  }

  // 1. PARISIAN TWIN TOWNHOUSES (color-tintable for city/neighbor variations)
  function buildParisianTownhouses(opts = {}) {
    const matParPlaster = regReliefMat(new THREE.MeshStandardMaterial({ map: parPlasterT.map, bumpMap: parPlasterT.bumpMap, bumpScale: 0.036, roughness: 0.88, color: opts.wallTint ?? 0xffffff }));
    const matParTrim    = new THREE.MeshStandardMaterial({ color: opts.trimColor ?? 0xcfd2df, roughness: 0.78 });
    const matParShutter = new THREE.MeshStandardMaterial({ color: opts.shutterColor ?? 0xbac0cf, roughness: 0.82 });
    const matParSlate   = regReliefMat(new THREE.MeshStandardMaterial({ map: parSlateT.map, bumpMap: parSlateT.bumpMap, bumpScale: 0.075, roughness: 0.72, color: opts.roofTint ?? 0xffffff }));
    const matParZinc    = regReliefMat(new THREE.MeshStandardMaterial({ map: parZincT.map, bumpMap: parZincT.bumpMap, bumpScale: 0.065, roughness: 0.45, metalness: 0.35, color: opts.roofTint ?? 0xffffff }));
    const matParAwning  = regReliefMat(new THREE.MeshStandardMaterial({ map: parAwningT.map, bumpMap: parAwningT.bumpMap, bumpScale: 0.035, roughness: 0.86, side: THREE.DoubleSide, color: opts.awningTint ?? 0xffffff }));
    const matParSidewalk= regReliefMat(new THREE.MeshStandardMaterial({ map: parSidewalkT.map, bumpMap: parSidewalkT.bumpMap, bumpScale: 0.055, roughness: 0.90 }));
    const matParChimney = new THREE.MeshStandardMaterial({ color: 0x3b3842, roughness: 0.86 });
    const matParBark    = new THREE.MeshStandardMaterial({ color: 0x523f35, roughness: 0.92 });
    const matParLeaf    = new THREE.MeshStandardMaterial({ color: 0x4b6b4f, roughness: 0.88 });

    const root = new THREE.Group();
    const base = regMesh(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 4.4), matParSidewalk), true); base.position.set(0, 0.12, 0.35); root.add(base);
    const lx = -1.32, lw = 2.35, lh = 4.65, ld = 2.85;
    const lBody = regMesh(new THREE.Mesh(new THREE.BoxGeometry(lw, lh, ld), matParPlaster), true); lBody.position.set(lx, 0.24 + lh * 0.5, -0.25); root.add(lBody);
    for (const cy of [1.62, 3.05, 4.62]) { const l = regMesh(new THREE.Mesh(new THREE.BoxGeometry(lw+0.18, 0.14, ld+0.16), matParTrim), true); l.position.set(lx, 0.24+cy, -0.25); root.add(l); }
    for (let i = 0; i < 8; i++) { const d = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.14), matParTrim), true); d.position.set(lx-lw*0.42+i*(lw*0.84/7), 0.24+4.44, -0.25+ld*0.5+0.06); root.add(d); }
    const lRoof = regMesh(new THREE.Mesh(new THREE.BoxGeometry(lw+0.14, 0.16, ld*0.92), matParSlate), true); lRoof.position.set(lx, 0.24+lh+0.38, -0.25); lRoof.rotation.x = 0.34; root.add(lRoof);
    const lDormer = new THREE.Group(), ldWin = createLitInteriorWindow({ w:0.54, h:0.36, depth:0.32, lit:false, warmth:'cool', frameMat:matParTrim, ink:true }); ldWin.position.set(0,0,0.37);
    const ldCap = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.92,0.10,0.82), matParSlate), true); ldCap.position.y = 0.30;
    lDormer.add(regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.82,0.56,0.72), matParTrim), true), ldWin, ldCap); lDormer.position.set(lx+0.15, 0.24+lh+0.46, 0.36); root.add(lDormer);
    const lChim = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.42,1.15,0.62), matParTrim), true); lChim.position.set(lx-0.92, 0.24+lh+0.65, -0.85); root.add(lChim);
    for (const pz of [-0.18,0,0.18]) { const p = regMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.07,0.28,8), matParChimney), true); p.position.set(lx-0.92, 0.24+lh+1.32, -0.85+pz); root.add(p); }
    const lFrontZ = -0.25 + ld * 0.5 + 0.01;
    for (const wx of [-0.52, 0.52]) { const wT = createLitInteriorWindow({ w:0.62, h:0.86, depth:0.40, arched:true, lit:false, warmth:'cool', frameMat:matParTrim, ink:true }); wT.position.set(lx+wx, 0.24+3.72, lFrontZ); root.add(wT); }
    const wMidL = createLitInteriorWindow({ w:0.46, h:0.68, depth:0.38, lit:true, warmth:'warm', frameMat:matParTrim, ink:true }); wMidL.position.set(lx-0.52, 0.24+2.30, lFrontZ);
    const wMidR = createLitInteriorWindow({ w:0.46, h:0.68, depth:0.38, lit:false, warmth:'cool', frameMat:matParTrim, ink:true }); wMidR.position.set(lx+0.52, 0.24+2.30, lFrontZ);
    const shopWinL = createLitInteriorWindow({ w:1.55, h:1.05, depth:0.55, lit:true, warmth:'warm', frameMat:matParTrim, mullionV:2, mullionH:1, ink:true }); shopWinL.position.set(lx, 0.24+0.64, lFrontZ);
    const shopLightL = new THREE.PointLight(0xffbe5c, 2.2, 5.5, 1.8); shopLightL.position.set(lx, 1.15, lFrontZ+0.65); shopLightL.userData.baseInt = 2.2; interiorLights.push(shopLightL);
    root.add(wMidL, wMidR, shopWinL, shopLightL);

    const rx = 1.22, rw = 2.55, rh = 5.15, rd = 2.95;
    const rBody = regMesh(new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), matParPlaster), true); rBody.position.set(rx, 0.24+rh*0.5, -0.35); root.add(rBody);
    for (const cy of [1.85, 3.45, 5.05]) { const l = regMesh(new THREE.Mesh(new THREE.BoxGeometry(rw+0.18, 0.15, rd+0.16), matParTrim), true); l.position.set(rx, 0.24+cy, -0.35); root.add(l); }
    const mGeo = new THREE.BoxGeometry(rw+0.12, 1.85, rd+0.08), mp = mGeo.attributes.position;
    for (let i = 0; i < mp.count; i++) if (mp.getY(i) > 0) mp.setZ(i, mp.getZ(i) * 0.72);
    mGeo.computeVertexNormals();
    const mansard = regMesh(new THREE.Mesh(mGeo, matParZinc), true); mansard.position.set(rx, 0.24+rh+0.92, -0.35); root.add(mansard);
    const rFrontZ = -0.35 + rd * 0.5 + 0.01;
    for (const dx of [-0.62, 0.62]) {
      const dm = new THREE.Group(), dmWin = createLitInteriorWindow({ w:0.52, h:0.74, depth:0.36, lit:dx>0, warmth:'warm', frameMat:matParTrim, ink:true }); dmWin.position.set(0,-0.02,0.37);
      const dmCap = regMesh(new THREE.Mesh(new THREE.ConeGeometry(0.62,0.42,4).rotateY(Math.PI*0.25), matParZinc), true); dmCap.position.y = 0.72;
      dm.add(regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.76,1.05,0.72), matParTrim), true), dmWin, dmCap); dm.position.set(rx+dx, 0.24+rh+0.72, rFrontZ-0.12); root.add(dm);
    }
    const rChim = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.95,0.85,0.48), matParChimney), true); rChim.position.set(rx+0.1, 0.24+rh+2.18, -1.05); root.add(rChim);
    for (let i = 0; i < 7; i++) { const p = regMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.07,0.36,8), matParChimney), true); p.position.set(rx-0.75+i*0.28, 0.24+rh+2.75, -1.05); root.add(p); }
    for (const fy of [2.65, 4.25]) for (const wx of [-0.58, 0.58]) {
      const wSh = createLitInteriorWindow({ w:0.56, h:0.92, depth:0.42, arched:true, lit:(fy<3&&wx<0), warmth:'warm', frameMat:matParTrim, shutters:true, shutterMat:matParShutter, ink:true });
      wSh.position.set(rx+wx, 0.24+fy, rFrontZ); root.add(wSh);
    }
    const awning = regMesh(new THREE.Mesh(new THREE.BoxGeometry(2.38,0.08,1.05), matParAwning), true); awning.position.set(rx, 0.24+1.48, rFrontZ+0.44); awning.rotation.x = 0.44;
    const valance = regMesh(new THREE.Mesh(new THREE.BoxGeometry(2.38,0.24,0.06), matParAwning), true); valance.position.set(rx, 0.24+1.15, rFrontZ+0.92);
    const cafeWin = createLitInteriorWindow({ w:1.45, h:0.88, depth:0.55, lit:true, warmth:'warm', frameMat:matParTrim, mullionV:1, mullionH:0, ink:true }); cafeWin.position.set(rx, 0.24+0.78, rFrontZ);
    const cafeLight = new THREE.PointLight(0xffb84d, 2.4, 5.5, 1.8); cafeLight.position.set(rx, 1.10, rFrontZ+0.72); cafeLight.userData.baseInt = 2.4; interiorLights.push(cafeLight);
    root.add(awning, valance, cafeWin, cafeLight);

    for (const [tx, tz, isStump] of [[-1.85,1.95,false],[0.35,1.95,true],[2.35,1.95,false]]) {
      const tg = new THREE.Group(), grate = regMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.34,0.06,14), matParChimney), true); grate.position.y = 0.03;
      const trunk = regMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.08,isStump?0.55:1.85,8), matParBark), true); trunk.position.y = isStump?0.28:0.92; trunk.rotation.z = isStump?0.06:-0.14;
      tg.add(grate, trunk);
      if (!isStump) for (const [ox,oy,oz,r] of [[-0.22,1.65,0.08,0.32],[0.22,1.92,-0.05,0.36],[0.02,2.25,0.06,0.28]]) { const lf = regMesh(new THREE.Mesh(new THREE.DodecahedronGeometry(r,0), matParLeaf), true); lf.position.set(ox,oy,oz); tg.add(lf); }
      tg.position.set(tx, 0.24, tz); root.add(tg);
    }
    return root;
  }

  // 2. CRAFTSMAN SUBURBAN HOUSE (color-tintable for neighbor variations)
  function buildCraftsmanHouse(opts = {}) {
    const matCrSiding   = regReliefMat(new THREE.MeshStandardMaterial({ map: crSidingT.map, bumpMap: crSidingT.bumpMap, bumpScale: 0.055, roughness: 0.78, color: opts.sidingTint ?? 0xffffff }));
    const matCrStone    = regReliefMat(new THREE.MeshStandardMaterial({ map: crStoneT.map, bumpMap: crStoneT.bumpMap, bumpScale: 0.085, roughness: 0.92, color: opts.stoneTint ?? 0xffffff }));
    const matCrRoof     = regReliefMat(new THREE.MeshStandardMaterial({ map: crRoofT.map, bumpMap: crRoofT.bumpMap, bumpScale: 0.072, roughness: 0.84, color: opts.roofTint ?? 0xffffff }));
    const matCrGarage   = regReliefMat(new THREE.MeshStandardMaterial({ map: crGarageT.map, bumpMap: crGarageT.bumpMap, bumpScale: 0.045, roughness: 0.65 }));
    const matCrWhite    = new THREE.MeshStandardMaterial({ color: opts.trimColor ?? 0xf4f6f8, roughness: 0.70 });
    const matCrConcrete = new THREE.MeshStandardMaterial({ color: 0x8e9196, roughness: 0.90 });

    const root = new THREE.Group();
    const mw = 5.4, mh = 3.4, md = 4.2;
    const mFoundation = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw+0.16, 0.30, md+0.16), matCrConcrete)); mFoundation.position.set(-0.2, 0.15, -0.8);
    const mStone = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw+0.08, 0.88, md+0.08), matCrStone)); mStone.position.set(-0.2, 0.74, -0.8);
    const mBody = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw, mh-0.88, md), matCrSiding)); mBody.position.set(-0.2, 1.18 + (mh-0.88)*0.5, -0.8);
    const mainRoof = createCrispGableRoof({ width:mw, length:md, height:2.35, overhang:0.32, roofMat:matCrRoof, trimMat:matCrWhite, wallMat:matCrSiding }); mainRoof.position.set(-0.2, 0.30+mh, -0.8);
    const atticVent = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.36,0.58,0.10), matCrWhite)); atticVent.position.set(-0.2, 0.30+mh+1.48, -0.8+md*0.5+0.04);
    root.add(mFoundation, mStone, mBody, mainRoof, atticVent);

    const rDormer = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.4,1.35,1.85), matCrSiding)); rDormer.position.set(2.15, 0.30+mh+0.25, -1.2);
    const rDormerRoof = regMesh(new THREE.Mesh(new THREE.ConeGeometry(1.65,0.72,4).rotateY(Math.PI*0.25), matCrRoof)); rDormerRoof.position.set(2.15, 0.30+mh+1.28, -1.2);
    const rDormerWin = createLitInteriorWindow({ w:0.62, h:0.86, depth:0.36, lit:true, warmth:'warm', frameMat:matCrWhite }); rDormerWin.position.set(2.86, 0.30+mh+0.25, -1.2); rDormerWin.rotation.y = Math.PI*0.5;
    root.add(rDormer, rDormerRoof, rDormerWin);

    const gx = 0.95, gz = 1.65, gw = 3.35, gh = 2.15, gd = 2.85, gFrontZ = gz + gd * 0.5 + 0.01;
    const gFound = regMesh(new THREE.Mesh(new THREE.BoxGeometry(gw+0.14, 0.26, gd+0.14), matCrConcrete)); gFound.position.set(gx, 0.13, gz);
    const gStone = regMesh(new THREE.Mesh(new THREE.BoxGeometry(gw+0.06, 0.86, gd+0.06), matCrStone)); gStone.position.set(gx, 0.69, gz);
    const gBody = regMesh(new THREE.Mesh(new THREE.BoxGeometry(gw, gh-0.86, gd), matCrSiding)); gBody.position.set(gx, 1.12+(gh-0.86)*0.5, gz);
    const garageRoof = createCrispGableRoof({ width:gw, length:gd+0.9, height:1.58, overhang:0.28, roofMat:matCrRoof, trimMat:matCrWhite, wallMat:matCrSiding }); garageRoof.position.set(gx, 0.26+gh, gz-0.35);
    const gDoorFrame = regMesh(new THREE.Mesh(new THREE.BoxGeometry(2.68,1.82,0.16), matCrWhite)); gDoorFrame.position.set(gx, 0.26+0.91, gFrontZ-0.02);
    const gDoor = regMesh(new THREE.Mesh(new THREE.BoxGeometry(2.52,1.72,0.08), matCrGarage)); gDoor.position.set(gx, 0.26+0.86, gFrontZ+0.02);
    const eyebrow = regMesh(new THREE.Mesh(new THREE.BoxGeometry(2.96,0.12,0.48), matCrRoof)); eyebrow.position.set(gx, 0.26+1.94, gFrontZ+0.18); eyebrow.rotation.x = 0.38;
    const eyebrowTrim = regMesh(new THREE.Mesh(new THREE.BoxGeometry(2.98,0.09,0.08), matCrWhite)); eyebrowTrim.position.set(gx, 0.26+1.84, gFrontZ+0.38);
    const gUpperWin = createLitInteriorWindow({ w:0.68, h:0.88, depth:0.38, lit:true, warmth:'warm', frameMat:matCrWhite }); gUpperWin.position.set(gx, 0.26+gh+0.56, gFrontZ);
    const sideDoor = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.10,1.48,0.62), matCrWhite)); sideDoor.position.set(gx+gw*0.5+0.02, 0.26+0.74, gz-0.2);
    const sideWin = createLitInteriorWindow({ w:0.42, h:0.62, depth:0.34, lit:true, warmth:'warm', frameMat:matCrWhite }); sideWin.position.set(gx+gw*0.5+0.02, 0.26+1.55, gz-1.45); sideWin.rotation.y = Math.PI*0.5;
    root.add(gFound, gStone, gBody, garageRoof, gDoorFrame, gDoor, eyebrow, eyebrowTrim, gUpperWin, sideDoor, sideWin);

    const uGableX = -1.62, uGableZ = 0.55;
    const uStoneBox = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.95,1.15,1.55), matCrStone)); uStoneBox.position.set(uGableX, 2.85, uGableZ);
    const uGableRoof = createCrispGableRoof({ width:1.95, length:1.75, height:1.05, overhang:0.24, roofMat:matCrRoof, trimMat:matCrWhite, wallMat:matCrSiding }); uGableRoof.position.set(uGableX, 3.42, uGableZ-0.05);
    const archWin = createLitInteriorWindow({ w:0.92, h:1.08, depth:0.42, arched:true, lit:true, warmth:'warm', frameMat:matCrWhite, mullionV:2, mullionH:1 }); archWin.position.set(uGableX, 2.95, uGableZ+0.79);
    root.add(uStoneBox, uGableRoof, archWin);

    const px = -1.85, pz = 1.65, pw = 2.25, pd = 2.15;
    const porchDeck = regMesh(new THREE.Mesh(new THREE.BoxGeometry(pw,0.34,pd), matCrConcrete)); porchDeck.position.set(px, 0.17, pz);
    const porchRoof = regMesh(new THREE.Mesh(new THREE.BoxGeometry(pw+0.45,0.14,pd+0.45), matCrRoof)); porchRoof.position.set(px-0.1, 2.22, pz+0.05); porchRoof.rotation.z = 0.16;
    root.add(porchDeck, porchRoof);
    for (const [cx, cz] of [[px-pw*0.44, pz+pd*0.44], [px+pw*0.38, pz+pd*0.44]]) {
      const pStone = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.36,0.78,0.36), matCrStone)); pStone.position.set(cx, 0.73, cz);
      const pCol = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.20,1.15,0.20), matCrWhite)); pCol.position.set(cx, 1.695, cz);
      root.add(pStone, pCol);
    }
    const rTop = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.65,0.06,0.07), matCrWhite)); rTop.position.set(px-0.05, 1.05, pz+pd*0.44); root.add(rTop);
    for (let i = 0; i < 11; i++) { const sp = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.035,0.68,0.035), matCrWhite)); sp.position.set(px-0.80+i*0.15, 0.68, pz+pd*0.44); root.add(sp); }
    for (let i = 0; i < 2; i++) { const st = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.92,0.12,0.34+i*0.22), matCrConcrete)); st.position.set(px-0.95, 0.22-i*0.12, pz+pd*0.48+0.25+i*0.11); root.add(st); }
    const porchWin = createLitInteriorWindow({ w:0.92, h:1.18, depth:0.48, lit:true, warmth:'warm', frameMat:matCrWhite, mullionV:1, mullionH:2 }); porchWin.position.set(px+0.28, 1.28, 0.75);
    const porchLight = new THREE.PointLight(0xffcb78, 2.2, 6.0, 1.8); porchLight.position.set(px, 1.85, pz+0.35); porchLight.userData.baseInt = 2.2; interiorLights.push(porchLight);
    root.add(porchWin, porchLight);
    return root;
  }

  // 3. COBALT-BLUE STYLIZED SUBURBAN HOME (color-tintable for neighbor variations)
  function buildCobaltBlueHome(opts = {}) {
    const matBlWall  = regReliefMat(new THREE.MeshStandardMaterial({ map: blStuccoT.map, bumpMap: blStuccoT.bumpMap, bumpScale: 0.025, roughness: 0.76, color: opts.wallTint ?? 0xffffff }));
    const matBlBrick = new THREE.MeshStandardMaterial({ color: opts.brickColor ?? 0x3b6ca8, roughness: 0.80 });
    const matBlRoof  = new THREE.MeshStandardMaterial({ color: opts.roofColor ?? 0x2e3138, roughness: 0.84 });
    const matBlGarage= regReliefMat(new THREE.MeshStandardMaterial({ map: blGarageT.map, bumpMap: blGarageT.bumpMap, bumpScale: 0.042, roughness: 0.62 }));
    const matCrWhite = new THREE.MeshStandardMaterial({ color: opts.trimColor ?? 0xf4f6f8, roughness: 0.70 });
    const matBlBase  = new THREE.MeshStandardMaterial({ color: 0x484d56, roughness: 0.88 });
    const matBlPlant = new THREE.MeshStandardMaterial({ color: 0x5da844, roughness: 0.82 });
    const matBlPot   = new THREE.MeshStandardMaterial({ color: 0x8c5638, roughness: 0.86 });

    const root = new THREE.Group();
    const mw = 3.15, mh = 4.15, md = 2.85;
    const mBase = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw+0.14, 0.26, md+0.14), matBlBase)); mBase.position.set(0.65, 0.13, 0);
    const mBody = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), matBlWall)); mBody.position.set(0.65, 0.26+mh*0.5, 0);
    const midTrim = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw+0.18, 0.12, md+0.18), matCrWhite)); midTrim.position.set(0.65, 2.34, 0);
    const roof = createCrispGableRoof({ width:mw, length:md, height:1.55, overhang:0.28, roofMat:matBlRoof, trimMat:matCrWhite, wallMat:matBlWall }); roof.position.set(0.65, 0.26+mh, 0);
    const chim = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.32,0.72,0.32), matBlBrick)); chim.position.set(-0.35, 0.26+mh+1.15, -0.45);
    const triFrame = regMesh(new THREE.Mesh(new THREE.ConeGeometry(0.55,0.44,3).rotateY(Math.PI*0.166), matCrWhite)); triFrame.scale.set(1.2,1.0,0.18); triFrame.position.set(0.65, 0.26+mh+0.52, md*0.5+0.04);
    root.add(mBase, mBody, midTrim, roof, chim, triFrame);

    for (const [bx,by,bz] of [[0.65+mw*0.5-0.12,3.15,md*0.5+0.03],[0.65+mw*0.5-0.24,3.00,md*0.5+0.03],[0.65-mw*0.5+0.18,2.75,md*0.5+0.03],[0.65-mw*0.5-0.02,3.72,0.65]]) {
      const br = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.34,0.14,0.09), matBlBrick)); br.position.set(bx,by,bz); root.add(br);
    }
    const upFrontWin = createLitInteriorWindow({ w:1.15, h:1.02, depth:0.46, lit:true, warmth:'warm', frameMat:matCrWhite, mullionV:1, mullionH:0 }); upFrontWin.position.set(0.65, 3.32, md*0.5+0.01);
    const upLeftWin = createLitInteriorWindow({ w:1.32, h:0.96, depth:0.44, lit:true, warmth:'warm', frameMat:matCrWhite, mullionV:2, mullionH:0 }); upLeftWin.position.set(0.65-mw*0.5-0.01, 3.32, 0.15); upLeftWin.rotation.y = -Math.PI*0.5;
    root.add(upFrontWin, upLeftWin);

    const gw = 2.35, gh = 2.02, gd = 2.55, gx = -2.02, gz = 0.05;
    const gBase = regMesh(new THREE.Mesh(new THREE.BoxGeometry(gw+0.10,0.24,gd+0.10), matBlBase)); gBase.position.set(gx, 0.12, gz);
    const gBody = regMesh(new THREE.Mesh(new THREE.BoxGeometry(gw,gh,gd), matBlWall)); gBody.position.set(gx, 0.24+gh*0.5, gz);
    const gRoof = regMesh(new THREE.Mesh(new THREE.BoxGeometry(gw+0.34,0.14,gd+0.34), matBlRoof)); gRoof.position.set(gx-0.04, 0.24+gh+0.08, gz); gRoof.rotation.z = 0.08;
    const gRoofTrim = regMesh(new THREE.Mesh(new THREE.BoxGeometry(gw+0.36,0.12,0.08), matCrWhite)); gRoofTrim.position.set(gx-0.04, 0.24+gh+0.02, gz+gd*0.5+0.16); gRoofTrim.rotation.z = 0.08;
    const gFrame = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.76,1.56,0.14), matCrWhite)); gFrame.position.set(gx, 0.24+0.78, gz+gd*0.5);
    const gDoor = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.58,1.48,0.08), matBlGarage)); gDoor.position.set(gx, 0.24+0.74, gz+gd*0.5+0.04);
    const gSideWin = createLitInteriorWindow({ w:1.05, h:0.42, depth:0.34, lit:true, warmth:'cool', frameMat:matCrWhite, mullionV:2, mullionH:0 }); gSideWin.position.set(gx-gw*0.5-0.01, 1.55, gz); gSideWin.rotation.y = -Math.PI*0.5;
    root.add(gBase, gBody, gRoof, gRoofTrim, gFrame, gDoor, gSideWin);

    const pZ = md * 0.5 + 0.72;
    const pDeck = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw+0.16,0.26,1.45), matBlBase)); pDeck.position.set(0.65, 0.13, pZ);
    const pRoof = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw+0.36,0.12,1.65), matBlRoof)); pRoof.position.set(0.65, 2.24, pZ+0.05); pRoof.rotation.x = 0.10;
    const pFascia = regMesh(new THREE.Mesh(new THREE.BoxGeometry(mw+0.38,0.12,0.08), matCrWhite)); pFascia.position.set(0.65, 2.16, pZ+0.86);
    root.add(pDeck, pRoof, pFascia);
    for (const cx of [-0.88, 0.12, 1.18, 2.18]) { const col = regMesh(new THREE.Mesh(new THREE.BoxGeometry(0.14,1.94,0.14), matCrWhite)); col.position.set(cx, 1.23, pZ+0.66); root.add(col); }
    for (const ry of [0.52, 0.72, 0.92, 1.12]) {
      const rL = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.02,0.06,0.06), matCrWhite)); rL.position.set(-0.38, ry, pZ+0.66);
      const rR = regMesh(new THREE.Mesh(new THREE.BoxGeometry(1.02,0.06,0.06), matCrWhite)); rR.position.set(1.68, ry, pZ+0.66);
      root.add(rL, rR);
    }
    const gfWinL = createLitInteriorWindow({ w:0.72, h:1.15, depth:0.48, lit:true, warmth:'warm', frameMat:matCrWhite, mullionV:0, mullionH:1 }); gfWinL.position.set(-0.22, 1.24, md*0.5+0.01);
    const gfWinR = createLitInteriorWindow({ w:0.72, h:1.15, depth:0.48, lit:true, warmth:'warm', frameMat:matCrWhite, mullionV:0, mullionH:1 }); gfWinR.position.set(1.52, 1.24, md*0.5+0.01);
    const entryDoor = createLitInteriorWindow({ w:0.74, h:1.62, depth:0.36, lit:true, warmth:'warm', frameMat:matCrWhite, mullionV:1, mullionH:2 }); entryDoor.position.set(0.65, 1.07, md*0.5+0.01);
    const pot = regMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.14,0.24,12), matBlPot)); pot.position.set(1.68, 0.38, pZ+0.22);
    const bush = regMesh(new THREE.Mesh(new THREE.SphereGeometry(0.24,12,10), matBlPlant)); bush.position.set(1.68, 0.64, pZ+0.22);
    const blPorchLight = new THREE.PointLight(0xffcb72, 2.3, 6.2, 1.8); blPorchLight.position.set(0.65, 1.85, pZ+0.15); blPorchLight.userData.baseInt = 2.3; interiorLights.push(blPorchLight);
    root.add(gfWinL, gfWinR, entryDoor, pot, bush, blPorchLight);
    return root;
  }

  return {
    buildParisianTownhouses,
    buildCraftsmanHouse,
    buildCobaltBlueHome,
    setInteriorBoost(boost) {
      interiorGlowMats.forEach(m => { m.emissiveIntensity = m.userData.isLit ? m.userData.baseEmissive * boost : 0.08; });
      interiorLights.forEach(l => { l.intensity = l.userData.baseInt * boost; });
    },
    setBumpScale(mult) { reliefMats.forEach(m => { m.bumpScale = m.userData.baseBump * mult; }); },
    setClayMode(isClay) {
      registeredMeshes.forEach(m => {
        m.material = isClay ? clayMat : m.userData.origMat;
        if (m.userData.clayWire) m.userData.clayWire.visible = isClay;
        if (m.userData.ink) m.userData.ink.visible = !isClay;
      });
    }
  };
}
