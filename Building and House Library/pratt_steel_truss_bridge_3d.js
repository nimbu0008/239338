/**
 * pratt_steel_truss_bridge_3d.js — Riveted Sage-Green Pratt Through-Truss Steel Bridge
 * Features: procedural riveted steel CanvasTexture + bumpMap, triangular gusset plates
 * at every joint node, sloped 47-deg end-posts on stone abutments, overhead cross-bracing,
 * and deck-level steel guardrails.
 */
export function createPrattSteelTrussBridge3D(THREE, {
  texBasePath = '../assets/surface_materials_textures/',
  deckY = 1.8
} = {}) {
  const loader = new THREE.TextureLoader();
  const stoneC = loader.load(`${texBasePath}stone_c.jpg`); stoneC.colorSpace = THREE.SRGBColorSpace; stoneC.wrapS = stoneC.wrapT = THREE.RepeatWrapping; stoneC.repeat.set(3, 2);
  const stoneH = loader.load(`${texBasePath}stone_h.jpg`); stoneH.wrapS = stoneH.wrapT = THREE.RepeatWrapping; stoneH.repeat.set(3, 2);

  // Procedural Riveted Sage-Green Painted Steel Texture + Bump
  const makeRivetedSteelTex = () => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6c806f'; ctx.fillRect(0, 0, 256, 512);
    // Subtle weathering & AO edge shadow
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0.0, 'rgba(30,40,32,0.42)'); g.addColorStop(0.15, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.85, 'rgba(255,255,255,0.04)'); g.addColorStop(1.0, 'rgba(30,40,32,0.42)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 512);
    // Rows of rivets
    for (let y = 24; y < 512; y += 36) {
      for (const x of [34, 222]) {
        ctx.fillStyle = '#3c4a3e'; ctx.beginPath(); ctx.arc(x + 2, y + 2, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8fa392'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2); return t;
  };
  const steelTex = makeRivetedSteelTex();
  const steelMat = new THREE.MeshStandardMaterial({ map: steelTex, roughness: 0.48, metalness: 0.58 });
  const steelDarkMat = new THREE.MeshStandardMaterial({ map: steelTex, color: '#8a968c', roughness: 0.54, metalness: 0.62 });
  const gussetMat = new THREE.MeshStandardMaterial({ color: '#586b5b', roughness: 0.50, metalness: 0.60 });
  const abutmentMat = new THREE.MeshStandardMaterial({ map: stoneC, bumpMap: stoneH, bumpScale: 0.05, color: '#a8a49a', roughness: 0.88 });
  const roadMat = new THREE.MeshStandardMaterial({ color: '#333942', roughness: 0.86 });
  const lineMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.60 });

  const root = new THREE.Group();
  root.name = 'PrattSteelTrussBridge3D';

  const addBeam = (x0, y0, z0, x1, y1, z1, thick, mat) => {
    const p0 = new THREE.Vector3(x0, y0, z0), p1 = new THREE.Vector3(x1, y1, z1);
    const len = p0.distanceTo(p1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(thick, len, thick), mat);
    m.position.copy(p0).add(p1).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    m.castShadow = true; m.receiveShadow = true;
    root.add(m); return m;
  };

  const addGusset = (x, y, z) => {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.36), gussetMat);
    g.position.set(x, y, z); g.castShadow = true; root.add(g);
  };

  // Road Deck (24m span, 5.2m wide)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(26, 0.44, 5.2), roadMat);
  deck.position.set(0, deckY - 0.22, 0); deck.castShadow = true; deck.receiveShadow = true;
  root.add(deck);
  for (let x = -11; x <= 11; x += 2.0) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.14), lineMat);
    s.position.set(x, deckY + 0.01, 0); root.add(s);
  }

  // Concrete Stone Abutments at both ends
  for (const ax of [-12.2, 12.2]) {
    const ab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.2, 5.8), abutmentMat);
    ab.position.set(ax, deckY - 2.1, 0); ab.castShadow = true; ab.receiveShadow = true;
    root.add(ab);
  }

  // Pratt Through-Truss Steel Frames (wide open deck corridor!)
  const H = 4.0;
  for (const z of [-2.65, 2.65]) {
    addBeam(-10.5, deckY, z, 10.5, deckY, z, 0.38, steelDarkMat);
    addBeam(-7.0, deckY + H, z, 7.0, deckY + H, z, 0.34, steelMat);
    addBeam(-10.5, deckY + 0.65, z, 10.5, deckY + 0.65, z, 0.09, steelMat);
    addBeam(-10.5, deckY + 1.12, z, 10.5, deckY + 1.12, z, 0.09, steelMat);
    addBeam(-10.5, deckY, z, -7.0, deckY + H, z, 0.34, steelMat);
    addBeam( 10.5, deckY, z,  7.0, deckY + H, z, 0.34, steelMat);

    // Keep front truss side completely clear of center view (camera shoots inside corridor!)
    for (const bx of [-7.0, -3.5, 0.0, 3.5, 7.0]) {
      addGusset(bx, deckY + 0.18, z);
      addGusset(bx, deckY + H - 0.18, z);
      addBeam(bx, deckY, z, bx, deckY + H, z, 0.24, steelMat);
    }
    addBeam(-7.0, deckY + H, z, -3.5, deckY, z, 0.20, steelMat);
    addBeam( 7.0, deckY + H, z,  3.5, deckY, z, 0.20, steelMat);
    addBeam(-3.5, deckY + H, z,  0.0, deckY, z, 0.18, steelMat);
    addBeam( 3.5, deckY + H, z,  0.0, deckY, z, 0.18, steelMat);
  }

  // Overhead Cross-Bracing Struts
  for (const bx of [-7.0, -3.5, 0.0, 3.5, 7.0]) {
    addBeam(bx, deckY + H, -2.65, bx, deckY + H, 2.65, 0.26, steelMat);
  }
  for (let i = 0; i < 4; i++) {
    const x0 = -7.0 + i * 3.5, x1 = x0 + 3.5;
    addBeam(x0, deckY + H, -2.65, x1, deckY + H, 2.65, 0.12, steelDarkMat);
    addBeam(x0, deckY + H,  2.65, x1, deckY + H, -2.65, 0.12, steelDarkMat);
  }

  return { group: root };
}
