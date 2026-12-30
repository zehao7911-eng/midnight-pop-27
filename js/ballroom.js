import * as THREE from '../vendor/three.module.min.js';

export const ARENA_MIN_X = -3.05;
export const ARENA_MAX_X = 3.05;
export const ARENA_MIN_Z = -4.85;
export const ARENA_MAX_Z = 4.55;

function createStarShape(outerR, innerR, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function buildHolidayTree(brassMat, ornamentMats) {
  const g = new THREE.Group();
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x136a43, roughness: 0.72, metalness: 0.04 });
  const pineDarkMat = new THREE.MeshStandardMaterial({ color: 0x0e5233, roughness: 0.76 });

  const tiers = [
    { r: 0.96, h: 1.10, y: 0.65, mat: pineDarkMat },
    { r: 0.78, h: 0.98, y: 1.32, mat: pineMat },
    { r: 0.56, h: 0.85, y: 1.92, mat: pineMat },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 12), t.mat);
    cone.position.y = t.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);

    // Colorful glossy ornaments tucked around each tier
    const count = Math.round(t.r * 7);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + t.y;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), ornamentMats[i % ornamentMats.length]);
      orb.position.set(Math.cos(a) * (t.r * 0.76), t.y - t.h * 0.24, Math.sin(a) * (t.r * 0.76));
      g.add(orb);
    }
  }

  // Glowing 3D Golden Star Topper!
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.32, 0.14, 5), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  starGeo.center();
  const star = new THREE.Mesh(
    starGeo,
    new THREE.MeshStandardMaterial({
      color: 0xffe46b,
      emissive: 0xffb824,
      emissiveIntensity: 1.2,
      roughness: 0.18,
      metalness: 0.6,
    })
  );
  star.position.y = 2.48;
  g.add(star);

  return g;
}

function buildVelvetSofa() {
  const g = new THREE.Group();
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0xba1c2e, roughness: 0.78, metalness: 0.04 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xd92e42, roughness: 0.70 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd9a43c, roughness: 0.35, metalness: 0.7 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.34, 2.02), velvetMat);
  base.position.y = 0.20;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Two plump rounded velvet seat cushions (beveled toy silhouette!)
  for (const cz of [-0.46, 0.46]) {
    const cush = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), cushionMat);
    cush.scale.set(0.95, 0.36, 0.96);
    cush.position.set(0.08, 0.42, cz);
    cush.castShadow = true;
    g.add(cush);

    const backPill = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), velvetMat);
    backPill.scale.set(0.46, 0.95, 0.96);
    backPill.position.set(-0.38, 0.70, cz);
    backPill.castShadow = true;
    g.add(backPill);
  }

  for (const sz of [-0.94, 0.94]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.74, 8, 12), velvetMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(0.02, 0.54, sz);
    arm.castShadow = true;
    g.add(arm);
  }

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 2.04), trimMat);
  trim.position.y = 0.05;
  g.add(trim);
  return g;
}

function buildWarmLantern(textures) {
  const g = new THREE.Group();
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x162b30, roughness: 0.38, metalness: 0.76 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfff8cc,
    emissive: 0xffc842,
    emissiveIntensity: 1.65,
    roughness: 0.14,
  });

  // Rich warm-gold circular lantern table base
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.60, 0.12, 26),
    new THREE.MeshStandardMaterial({
      color: 0xe6ad3c,
      emissive: 0x7a4806,
      emissiveIntensity: 0.5,
      roughness: 0.36,
    })
  );
  ped.position.y = 0.18;
  ped.receiveShadow = true;
  g.add(ped);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.52, 6), glassMat);
  body.position.y = 0.52;
  g.add(body);

  // Dark wrought-iron corner ribs around lantern glass!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.54, 6), darkMetal);
    rib.position.set(Math.cos(a) * 0.26, 0.52, Math.sin(a) * 0.26);
    g.add(rib);
  }

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.30, 6), darkMetal);
  cap.position.y = 0.90;
  cap.castShadow = true;
  g.add(cap);

  // Soft warm golden light pool halo right on the side trim
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.75),
    new THREE.MeshBasicMaterial({
      map: textures.glow,
      color: 0xffcf4a,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.255;
  g.add(pool);
  return g;
}

function buildWrappedGift(boxHex, ribbonHex, s = 1.0) {
  const g = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxHex, roughness: 0.45 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribbonHex, roughness: 0.28, metalness: 0.45 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.72 * s, 0.62 * s, 0.72 * s), boxMat);
  box.position.y = 0.31 * s;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.75 * s, 0.64 * s, 0.14 * s), ribMat);
  r1.position.y = 0.31 * s;
  g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.64 * s, 0.75 * s), ribMat);
  r2.position.y = 0.31 * s;
  g.add(r2);

  for (const ang of [0, Math.PI / 2]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.14 * s, 0.045 * s, 8, 16), ribMat);
    bow.position.y = 0.68 * s;
    bow.rotation.y = ang;
    g.add(bow);
  }
  return g;
}

// ---------------------------------------------------------------------------
// Complete Architectural 3D Midnight Penthouse Ballroom Diorama!
// ---------------------------------------------------------------------------
export function createBallroomWorld(scene, textures) {
  scene.background = new THREE.Color('#0d2420');
  scene.environment = textures.envMap;

  // --- Multi-Layered Warm Cozy Holiday Illumination + Richer Shadow Contrast ---
  const hemi = new THREE.HemisphereLight(0xffe9c2, 0x1a0e12, 0.68);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffebd0, 2.35);
  keyLight.position.set(-4.5, 13.5, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 4.0;
  keyLight.shadow.camera.far = 28.0;
  keyLight.shadow.camera.left = -6.5;
  keyLight.shadow.camera.right = 6.5;
  keyLight.shadow.camera.top = 7.8;
  keyLight.shadow.camera.bottom = -7.8;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  // Subtle warm candle bounce from left/right lantern pools!
  const leftLanternLight = new THREE.PointLight(0xffcb5c, 1.3, 6.5, 1.6);
  leftLanternLight.position.set(-3.8, 1.6, -0.8);
  scene.add(leftLanternLight);

  const rightLanternLight = new THREE.PointLight(0xffcb5c, 1.3, 6.5, 1.6);
  rightLanternLight.position.set(3.8, 1.6, -0.8);
  scene.add(rightLanternLight);

  const celebrationLight = new THREE.PointLight(0xffd864, 0.0, 12.0, 1.4);
  celebrationLight.position.set(0, 4.2, -1.5);
  scene.add(celebrationLight);

  // --- 1. Warm Honey-Amber Oak Ballroom Floorboards (Full Frame, Zero Empty Void!) ---
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 22),
    new THREE.MeshStandardMaterial({
      map: textures.oakFloor,
      roughness: 0.56,
      metalness: 0.05,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Ornate Royal Crimson-Burgundy & Gold Art-Deco Ballroom Runner Rug!
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.55, 10.6),
    new THREE.MeshStandardMaterial({
      map: textures.rug,
      roughness: 0.86,
      metalness: 0.04,
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.015, -0.2);
  rug.receiveShadow = true;
  scene.add(rug);

  // --- 2. Side Architectural Ledges, Plush Velvet Sofas & Glowing Lanterns ---
  const woodTrimMat = new THREE.MeshStandardMaterial({ color: 0xb87b36, roughness: 0.48, metalness: 0.12 });
  const darkOakMat = new THREE.MeshStandardMaterial({ color: 0x5c2f16, roughness: 0.52 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf4c552, roughness: 0.24, metalness: 0.86 });

  for (const side of [-1, 1]) {
    // Raised golden-oak architectural side walkway ledge framing the play lane cleanly
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 12.2), woodTrimMat);
    ledge.position.set(side * 4.35, 0.12, -0.2);
    ledge.receiveShadow = true;
    ledge.castShadow = true;
    scene.add(ledge);

    // 2 Plush Crimson Velvet Sofas per side!
    for (const sz of [-3.0, 2.2]) {
      const sofa = buildVelvetSofa();
      sofa.position.set(side * 4.32, 0.24, sz);
      if (side === 1) sofa.rotation.y = Math.PI;
      scene.add(sofa);
    }

    // Glowing Side Brass Lantern with bright warm golden pool!
    const lantern = buildWarmLantern(textures);
    lantern.position.set(side * 4.02, 0.10, -0.45);
    scene.add(lantern);
  }

  // --- 3. Grand Back Ballroom Focal Wall (Tall Full-Height Damask Wallpaper -> Zero Empty Void Behind HUD!) ---
  const backZ = -6.0;
  textures.wallpaper.repeat.set(3, 2);
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 8.8, 0.35),
    new THREE.MeshStandardMaterial({ map: textures.wallpaper, roughness: 0.78 })
  );
  backWall.position.set(0, 4.4, backZ - 0.18);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Tall architectural warm oak wall pilasters & crown cornice framing the top HUD cleanly!
  for (const px of [-4.2, -1.55, 1.55, 4.2]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.22, 8.8, 0.16), darkOakMat);
    pilaster.position.set(px, 4.4, backZ + 0.02);
    scene.add(pilaster);
  }
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.24, 0.26), darkOakMat);
  cornice.position.set(0, 5.25, backZ + 0.06);
  scene.add(cornice);

  // Left & Right Tall Paned Ballroom Windows showing Snowy Midnight City & Fireworks!
  const windowMat = new THREE.MeshBasicMaterial({ map: textures.windowSky });
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0xf5e5c4, roughness: 0.4 });
  for (const side of [-1, 1]) {
    const wx = side * 2.85;
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.15), windowMat);
    winPane.position.set(wx, 1.55, backZ + 0.02);
    scene.add(winPane);

    // Crisp window sash crossbars & oak sill
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.18, 0.08), mullionMat);
    vBar.position.set(wx, 1.55, backZ + 0.05);
    scene.add(vBar);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.40, 0.08, 0.08), mullionMat);
    hBar.position.set(wx, 1.55, backZ + 0.05);
    scene.add(hBar);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 0.28), woodTrimMat);
    sill.position.set(wx, 0.44, backZ + 0.10);
    scene.add(sill);

    // Plush Draped Velvet Curtain Column + Gold Tieback
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0xb81d32, roughness: 0.78 });
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 2.55, 14), curtainMat);
    drape.position.set(side * 1.72, 1.42, backZ + 0.16);
    drape.castShadow = true;
    scene.add(drape);

    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 16), brassMat);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(side * 1.72, 1.15, backZ + 0.16);
    scene.add(tie);
  }

  // Grand Center Crimson Double Ballroom Doors + Brass Handles!
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.68, 2.55, 0.22), darkOakMat);
  doorFrame.position.set(0, 1.28, backZ + 0.04);
  scene.add(doorFrame);

  const doorPanelMat = new THREE.MeshPhysicalMaterial({ color: 0xb51b2c, roughness: 0.38, clearcoat: 0.35 });
  for (const side of [-1, 1]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.34, 0.16), doorPanelMat);
    door.position.set(side * 0.61, 1.20, backZ + 0.12);
    scene.add(door);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), brassMat);
    knob.position.set(side * 0.16, 1.05, backZ + 0.25);
    scene.add(knob);
  }

  // Illuminated Hero Ballroom Marquee Sign (Exact 2:1 Aspect Ratio -> Crisp Unstretched "2026" -> "2027"!)
  const marqueeMat = new THREE.MeshBasicMaterial({ map: textures.marquee2026 });
  const marqueeSign = new THREE.Mesh(new THREE.BoxGeometry(2.60, 1.30, 0.20), [
    brassMat, brassMat, brassMat, brassMat, marqueeMat, brassMat,
  ]);
  marqueeSign.position.set(0, 3.68, backZ + 0.22);
  scene.add(marqueeSign);

  // Twin Festive Golden-Star Holiday Trees in Rear Corners!
  const ornamentMats = [
    new THREE.MeshPhysicalMaterial({ color: 0xee2a3e, roughness: 0.18, clearcoat: 1.0 }),
    new THREE.MeshPhysicalMaterial({ color: 0xffcf48, roughness: 0.18, metalness: 0.8 }),
    new THREE.MeshPhysicalMaterial({ color: 0x56d8ff, roughness: 0.18, clearcoat: 1.0 }),
  ];
  for (const side of [-1, 1]) {
    const tree = buildHolidayTree(brassMat, ornamentMats);
    tree.position.set(side * 3.72, 0.15, backZ + 0.65);
    scene.add(tree);
  }

  // Top & Bottom Festive Evergreen Garlands (Top garland sits cleanly above window panes at y = 2.76!)
  const garlandBulbs = [];
  const pineGarlandMat = new THREE.MeshStandardMaterial({ color: 0x156e45, roughness: 0.72 });
  const pineLightMat = new THREE.MeshStandardMaterial({ color: 0x1f8c56, roughness: 0.68 });
  const bulbColors = [0xffe066, 0xff5a6e, 0x62e2ff, 0xfff8d8];

  for (const [gz, gy] of [[backZ + 0.32, 2.76], [5.42, 0.32]]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.24, 0.30), darkOakMat);
    beam.position.set(0, gy - 0.10, gz);
    scene.add(beam);

    for (let i = -10; i <= 10; i++) {
      const gx = i * 0.44;
      // Layered organic pine sprig clusters instead of plain uniform beads!
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), i % 2 === 0 ? pineGarlandMat : pineLightMat);
      puff.scale.set(1.25, 0.82, 0.92);
      puff.rotation.set(i * 0.4, i * 0.7, 0);
      puff.position.set(gx, gy + Math.sin(i * 1.1) * 0.04, gz + 0.08);
      scene.add(puff);

      if (i % 2 === 0) {
        const bCol = bulbColors[Math.abs(i) % bulbColors.length];
        const bMat = new THREE.MeshStandardMaterial({
          color: bCol,
          emissive: bCol,
          emissiveIntensity: 1.45,
          roughness: 0.15,
        });
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.086, 10, 8), bMat);
        b.position.set(gx, gy + 0.04, gz + 0.26);
        scene.add(b);
        garlandBulbs.push({ mat: bMat, phase: i * 0.7 });
      }
    }
  }

  // Foreground Corner Wrapped Gift Boxes framing the bottom left & right edges!
  const giftL = buildWrappedGift(0xc82438, 0xf7cf66, 1.05);
  giftL.position.set(-3.45, 0.0, 5.25);
  giftL.rotation.y = 0.35;
  scene.add(giftL);

  const giftR = buildWrappedGift(0x1f589e, 0xf7cf66, 1.05);
  giftR.position.set(3.45, 0.0, 5.25);
  giftR.rotation.y = -0.35;
  scene.add(giftR);

  // --- 4. Persistent Floor Champagne-Foam & Confetti Splatters (Environmental Memory!) ---
  const splatGroup = new THREE.Group();
  scene.add(splatGroup);
  const splatGeo = new THREE.PlaneGeometry(1.45, 1.45);
  const splatBaseMat = new THREE.MeshBasicMaterial({
    map: textures.foamSplat,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  let splatCount = 0;

  function spawnFoamSplatter(x, z, scale = 1.0) {
    if (splatCount >= 28) return;
    splatCount++;
    const m = new THREE.Mesh(splatGeo, splatBaseMat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = Math.random() * Math.PI * 2;
    m.scale.setScalar(scale * (0.85 + Math.random() * 0.35));
    m.position.set(x, 0.025 + splatCount * 0.0005, z);
    splatGroup.add(m);
  }

  function clearSplatters() {
    while (splatGroup.children.length > 0) {
      splatGroup.remove(splatGroup.children[0]);
    }
    splatCount = 0;
  }

  // --- 5. Solid 3D Confetti, Sparkles & Ice-Shard InstancedMesh Pool (frustumCulled = false!) ---
  const MAX_FX = 280;
  const fxGeo = new THREE.OctahedronGeometry(0.085, 0);
  const fxMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x553606,
    emissiveIntensity: 0.72,
    roughness: 0.22,
    metalness: 0.55,
  });
  const fxMesh = new THREE.InstancedMesh(fxGeo, fxMat, MAX_FX);
  fxMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  fxMesh.frustumCulled = false;
  scene.add(fxMesh);

  const fxList = [];
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  for (let i = 0; i < MAX_FX; i++) {
    fxList.push({
      active: false,
      x: 0, y: -10, z: 0,
      vx: 0, vy: 0, vz: 0,
      rx: 0, ry: 0, rz: 0,
      sx: 1, sy: 1, sz: 1,
      life: 0, maxLife: 0.8,
    });
    dummy.position.set(0, -10, 0);
    dummy.scale.set(0.001, 0.001, 0.001);
    dummy.updateMatrix();
    fxMesh.setMatrixAt(i, dummy.matrix);
    fxMesh.setColorAt(i, tmpColor.setHex(0xffe066));
  }
  fxMesh.instanceMatrix.needsUpdate = true;
  if (fxMesh.instanceColor) fxMesh.instanceColor.needsUpdate = true;
  let fxCursor = 0;

  function spawnBurst(x, y, z, count, colors = [0xffe066, 0xfff8d2, 0xff6284, 0x62e8ff], speedMul = 1.0) {
    for (let i = 0; i < count; i++) {
      const idx = fxCursor;
      const p = fxList[idx];
      fxCursor = (fxCursor + 1) % MAX_FX;
      const ang = Math.random() * Math.PI * 2;
      const spd = (1.6 + Math.random() * 4.2) * speedMul;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.28;
      p.y = y + Math.random() * 0.25;
      p.z = z + (Math.random() - 0.5) * 0.28;
      p.vx = Math.cos(ang) * spd;
      p.vy = (2.8 + Math.random() * 4.2) * speedMul;
      p.vz = Math.sin(ang) * spd;
      p.rx = Math.random() * 6;
      p.ry = Math.random() * 6;
      p.rz = Math.random() * 6;
      const s = 0.75 + Math.random() * 1.15;
      p.sx = s * 1.3;
      p.sy = s * 0.45;
      p.sz = s * 0.95;
      p.life = 0;
      p.maxLife = 0.65 + Math.random() * 0.65;
      tmpColor.setHex(colors[i % colors.length]);
      fxMesh.setColorAt(idx, tmpColor);
    }
    if (fxMesh.instanceColor) fxMesh.instanceColor.needsUpdate = true;
  }

  function updateBurst(dt) {
    let dirty = false;
    for (let i = 0; i < MAX_FX; i++) {
      const p = fxList[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        dummy.position.set(0, -10, 0);
        dummy.scale.set(0.001, 0.001, 0.001);
        dummy.updateMatrix();
        fxMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      p.vy -= 12.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += dt * 9;
      p.ry += dt * 11;
      if (p.y < 0.05) {
        p.y = 0.05;
        p.vy = -p.vy * 0.35;
        p.vx *= 0.68;
        p.vz *= 0.68;
      }
      const fade = Math.max(0.001, 1 - Math.pow(p.life / p.maxLife, 1.8));
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.set(p.sx * fade, p.sy * fade, p.sz * fade);
      dummy.updateMatrix();
      fxMesh.setMatrixAt(i, dummy.matrix);
    }
    if (dirty) fxMesh.instanceMatrix.needsUpdate = true;
  }

  // Expanding Golden Shockwave Rings Pool
  const shockRings = [];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffe478,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.44, 32), mat);
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    scene.add(m);
    shockRings.push({ mesh: m, mat, t: 1, maxT: 0.40 });
  }
  let ringIdx = 0;

  function spawnShockRing(x, z, colorHex = 0xffe478, maxScale = 4.2) {
    const r = shockRings[ringIdx];
    ringIdx = (ringIdx + 1) % shockRings.length;
    r.mesh.position.set(x, 0.05, z);
    r.mesh.scale.setScalar(1);
    r.mat.color.setHex(colorHex);
    r.mat.opacity = 0.92;
    r.mesh.visible = true;
    r.t = 0;
    r.maxScale = maxScale;
  }

  function updateShockRings(dt) {
    for (const r of shockRings) {
      if (!r.mesh.visible) continue;
      r.t += dt;
      const p = r.t / r.maxT;
      if (p >= 1) {
        r.mesh.visible = false;
        continue;
      }
      r.mesh.scale.setScalar(1 + p * (r.maxScale || 4.0));
      r.mat.opacity = (1 - p) * 0.88;
    }
  }

  function setMarqueeYear(is2027) {
    marqueeMat.map = is2027 ? textures.marquee2027 : textures.marquee2026;
    marqueeMat.needsUpdate = true;
    celebrationLight.intensity = is2027 ? 2.8 : 0.0;
  }

  function updateLights(nowSec, is2027) {
    for (const b of garlandBulbs) {
      const pulse = 0.85 + Math.sin(nowSec * (is2027 ? 11 : 4.5) + b.phase) * 0.45;
      b.mat.emissiveIntensity = is2027 ? pulse * 1.65 : pulse;
    }
  }

  const entitiesGroup = new THREE.Group();
  scene.add(entitiesGroup);

  function clearBurst() {
    for (let i = 0; i < MAX_FX; i++) {
      fxList[i].active = false;
      dummy.position.set(0, -10, 0);
      dummy.scale.set(0.001, 0.001, 0.001);
      dummy.updateMatrix();
      fxMesh.setMatrixAt(i, dummy.matrix);
    }
    fxMesh.instanceMatrix.needsUpdate = true;
  }

  return {
    entitiesGroup,
    spawnFoamSplatter,
    clearSplatters,
    spawnBurst,
    updateBurst,
    clearBurst,
    spawnShockRing,
    updateShockRings,
    setMarqueeYear,
    updateLights,
  };
}
