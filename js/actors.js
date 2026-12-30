import * as THREE from '../vendor/three.module.min.js';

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

const SHARED_INK = new THREE.MeshStandardMaterial({ color: 0x160f14, roughness: 0.22 });
const SHARED_WHITE = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 0.9 });
const SHARED_BRASS = new THREE.MeshStandardMaterial({ color: 0xf6c650, metalness: 0.85, roughness: 0.22 });
const SHARED_CRIMSON = new THREE.MeshPhysicalMaterial({ color: 0xd9263c, roughness: 0.32, clearcoat: 0.5 });

function addContactShadow(parent, radius = 0.52) {
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 22),
    new THREE.MeshBasicMaterial({ color: 0x1a0808, transparent: true, opacity: 0.38, depthWrite: false })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.022;
  parent.add(disc);
  return disc;
}

// ---------------------------------------------------------------------------
// 1. HERO: Adorable Chunky 3D Tuxedo Party Corgi in 24K Gold New Year Top Hat!
// ---------------------------------------------------------------------------
export function createCorgiHero(textures) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  addContactShadow(root, 0.56);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xeb9238, roughness: 0.58 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff3de, roughness: 0.52 });
  const tuxMat = new THREE.MeshStandardMaterial({ color: 0x1c1e2e, roughness: 0.48 });

  // Plump loaf Corgi body in tiny tuxedo jacket!
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), tuxMat);
  body.scale.set(0.95, 0.84, 1.15);
  body.position.set(0, 0.40, 0);
  body.castShadow = true;
  pivot.add(body);

  // Crisp white tuxedo shirt front + crimson bowtie
  const shirt = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), creamMat);
  shirt.scale.set(0.75, 0.72, 0.52);
  shirt.position.set(0, 0.38, 0.32);
  pivot.add(shirt);

  const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 8), SHARED_CRIMSON);
  bowL.rotation.z = -Math.PI / 2;
  bowL.position.set(-0.08, 0.52, 0.46);
  pivot.add(bowL);
  const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 8), SHARED_CRIMSON);
  bowR.rotation.z = Math.PI / 2;
  bowR.position.set(0.08, 0.52, 0.46);
  pivot.add(bowR);

  // Big fluffy cream puff tail!
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), creamMat);
  tail.position.set(0, 0.44, -0.46);
  tail.castShadow = true;
  pivot.add(tail);

  // Stubby biscuit Corgi paws
  for (const [px, pz] of [[-0.22, 0.24], [0.22, 0.24], [-0.22, -0.22], [0.22, -0.22]]) {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), creamMat);
    paw.scale.set(0.95, 0.65, 1.15);
    paw.position.set(px, 0.09, pz);
    pivot.add(paw);
  }

  // Oversized expressive Corgi head!
  const head = new THREE.Group();
  head.position.set(0, 0.86, 0.12);
  pivot.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 18), furMat);
  skull.scale.set(1.06, 0.94, 1.0);
  skull.castShadow = true;
  head.add(skull);

  // Cream Corgi muzzle & rosy cheeks
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), creamMat);
  muzzle.scale.set(1.15, 0.78, 0.85);
  muzzle.position.set(0, -0.08, 0.26);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), SHARED_INK);
  nose.scale.set(1.2, 0.85, 0.85);
  nose.position.set(0, -0.02, 0.43);
  head.add(nose);

  // Pointed big Corgi ears!
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12), furMat);
    ear.position.set(side * 0.27, 0.32, -0.02);
    ear.rotation.z = side * -0.32;
    ear.castShadow = true;
    head.add(ear);

    // Big glossy Pixar eyes!
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), SHARED_WHITE);
    eye.position.set(side * 0.16, 0.08, 0.31);
    head.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), SHARED_INK);
    pupil.position.set(side * 0.16, 0.08, 0.375);
    head.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), SHARED_WHITE);
    glint.position.set(side * 0.145, 0.105, 0.425);
    head.add(glint);
  }

  // Jaunty 24K Gold & Crimson New Year Top Hat!
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.34, -0.02);
  hatGroup.rotation.z = -0.14;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.05, 22), SHARED_BRASS);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.30, 22), SHARED_CRIMSON);
  crown.position.y = 0.16;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.20, 0.08, 22), SHARED_BRASS);
  band.position.y = 0.06;
  hatGroup.add(brim, crown, band);
  head.add(hatGroup);

  // Luminous Gold/Cyan Base Ring & Sparkler Aura
  const heroRingMat = new THREE.MeshBasicMaterial({
    color: 0xffe066,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const heroRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.56, 32), heroRingMat);
  heroRing.rotation.x = -Math.PI / 2;
  heroRing.position.y = 0.04;
  root.add(heroRing);

  const auraSprite = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.75),
    new THREE.MeshBasicMaterial({
      map: textures.glow,
      color: 0x5ce8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  auraSprite.rotation.x = -Math.PI / 2;
  auraSprite.position.y = 0.05;
  root.add(auraSprite);

  return { root, pivot, head, tail, heroRingMat, auraMat: auraSprite.material };
}

// ---------------------------------------------------------------------------
// 2. SNOOZING PARTY GUESTS (Penguin, Velvet Cat, Champagne Polar Bear!)
// ---------------------------------------------------------------------------
const GUEST_STYLES = [
  { bodyHex: 0x263554, bellyHex: 0xf7f9ff, hatHex: 0xff5a6e, beak: true },  // Tuxedo Penguin
  { bodyHex: 0xd67c9a, bellyHex: 0xfff0f5, hatHex: 0x4de8c0, beak: false }, // Velvet Party Cat
  { bodyHex: 0xf5ebd8, bellyHex: 0xffffff, hatHex: 0xffcc48, beak: false }, // Polar Party Bear
];

export function createPartyGuest(styleIdx, textures) {
  const st = GUEST_STYLES[styleIdx % GUEST_STYLES.length];
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  addContactShadow(root, 0.48);

  const bodyMat = new THREE.MeshStandardMaterial({ color: st.bodyHex, roughness: 0.52 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: st.bellyHex, roughness: 0.48 });
  const hatMat = new THREE.MeshPhysicalMaterial({ color: st.hatHex, roughness: 0.30, clearcoat: 0.5 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 14), bodyMat);
  body.scale.set(1.0, 1.15, 0.92);
  body.position.y = 0.46;
  body.castShadow = true;
  pivot.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), bellyMat);
  belly.scale.set(0.9, 1.0, 0.55);
  belly.position.set(0, 0.42, 0.24);
  pivot.add(belly);

  // Cute waving arms
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.20, 6, 10), bodyMat);
  leftArm.position.set(-0.42, 0.54, 0.05);
  leftArm.rotation.z = 0.45;
  pivot.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.20, 6, 10), bodyMat);
  rightArm.position.set(0.42, 0.54, 0.05);
  rightArm.rotation.z = -0.45;
  pivot.add(rightArm);

  const head = new THREE.Group();
  head.position.set(0, 0.96, 0.04);
  pivot.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 16), bodyMat);
  skull.castShadow = true;
  head.add(skull);

  // Ears or Beak
  if (st.beak) {
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xffa834 }));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.04, 0.34);
    head.add(beak);
  } else {
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bodyMat);
      ear.position.set(side * 0.25, 0.24, 0);
      head.add(ear);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), SHARED_INK);
    nose.position.set(0, -0.03, 0.32);
    head.add(nose);
  }

  // Sleepy Eyes vs. 2027 Golden Party Shades!
  const sleepyEyes = new THREE.Group();
  for (const side of [-1, 1]) {
    const closedBar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.032, 0.04), SHARED_INK);
    closedBar.position.set(side * 0.13, 0.05, 0.31);
    sleepyEyes.add(closedBar);
  }
  head.add(sleepyEyes);

  const partyShades = new THREE.Group();
  partyShades.visible = false;
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.14, 0.065, 5), { depth: 0.03, bevelEnabled: false });
  starGeo.center();
  for (const side of [-1, 1]) {
    const lens = new THREE.Mesh(starGeo, SHARED_BRASS);
    lens.position.set(side * 0.14, 0.06, 0.33);
    partyShades.add(lens);
  }
  head.add(partyShades);

  // Festive Striped Party Cone Hat!
  const coneHat = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 14), hatMat);
  coneHat.position.set(0.05, 0.44, 0);
  coneHat.rotation.z = -0.15;
  coneHat.castShadow = true;
  head.add(coneHat);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), SHARED_BRASS);
  pom.position.set(0.08, 0.65, 0);
  head.add(pom);

  // Floating Cartoon Badge Sprite (`Zzz` when sleeping -> `★` when party awakened!)
  const badgeMat = new THREE.SpriteMaterial({ map: textures.badgeZzz, transparent: true });
  const badge = new THREE.Sprite(badgeMat);
  badge.scale.set(0.68, 0.68, 1);
  badge.position.set(0, 1.92, 0);
  root.add(badge);

  // Subtle floor ring showing sleeping target clearly!
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x8cc8ff,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.58, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.038;
  root.add(ring);

  return { root, pivot, head, leftArm, rightArm, sleepyEyes, partyShades, badge, badgeMat, ringMat };
}

// ---------------------------------------------------------------------------
// 3. GRUMPY "SHHH!" HEAD BUTLER (Monocle, Fluffy Mustache, Silver Cloche Tray!)
// ---------------------------------------------------------------------------
export function createGrumpyButler(textures) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  addContactShadow(root, 0.62);

  const coatMat = new THREE.MeshStandardMaterial({ color: 0x1a1e2e, roughness: 0.55 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd0b2, roughness: 0.48 });
  const silverMat = new THREE.MeshPhysicalMaterial({ color: 0xdce6f5, metalness: 0.88, roughness: 0.16, clearcoat: 0.8 });

  // Plump tuxedo torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.86, 20), coatMat);
  torso.position.y = 0.48;
  torso.castShadow = true;
  pivot.add(torso);

  const vest = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), SHARED_WHITE);
  vest.scale.set(0.75, 0.95, 0.55);
  vest.position.set(0, 0.52, 0.24);
  pivot.add(vest);

  // Grumpy Head with Fluffy White Walrus Mustache & Gold Monocle!
  const head = new THREE.Group();
  head.position.set(0, 1.08, 0.04);
  pivot.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), skinMat);
  skull.castShadow = true;
  head.add(skull);

  // Slick hair + white side tufts
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), SHARED_INK);
  hair.position.y = 0.04;
  head.add(hair);

  // Fluffy white mustache + furrowed grumpy eyebrows + golden monocle!
  for (const side of [-1, 1]) {
    const stache = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), SHARED_WHITE);
    stache.scale.set(1.45, 0.72, 0.8);
    stache.position.set(side * 0.12, -0.09, 0.30);
    stache.rotation.z = side * -0.22;
    head.add(stache);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), SHARED_WHITE);
    eye.position.set(side * 0.13, 0.06, 0.29);
    head.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), SHARED_INK);
    pup.position.set(side * 0.13, 0.06, 0.345);
    head.add(pup);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.04), SHARED_WHITE);
    brow.position.set(side * 0.13, 0.15, 0.31);
    brow.rotation.z = side * -0.35; // Angry V-brows!
    head.add(brow);
  }

  const monocle = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 18), SHARED_BRASS);
  monocle.position.set(0.13, 0.06, 0.34);
  head.add(monocle);

  // Polished Silver Cloche Serving Tray held out in front!
  const trayGroup = new THREE.Group();
  trayGroup.position.set(0, 0.62, 0.56);
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.06, 22), silverMat);
  platter.castShadow = true;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    silverMat
  );
  dome.position.y = 0.02;
  dome.castShadow = true;
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), SHARED_BRASS);
  handle.position.y = 0.35;
  trayGroup.add(platter, dome, handle);
  pivot.add(trayGroup);

  // Floating Reaction Badge (`!` when charging, `?` when dizzy/ragdolled!)
  const badgeMat = new THREE.SpriteMaterial({ map: textures.badgeAlert, transparent: true });
  const badge = new THREE.Sprite(badgeMat);
  badge.scale.set(0.72, 0.72, 1);
  badge.position.set(0, 2.02, 0);
  badge.visible = false;
  root.add(badge);

  // Red Dashed Telegraph Charge Line on Floor (Just like Gobble Dash's crisp telegraph!)
  const teleMat = new THREE.MeshBasicMaterial({
    color: 0xff3b4e,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const teleLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 3.6), teleMat);
  teleLine.rotation.x = -Math.PI / 2;
  teleLine.position.set(0, 0.045, 1.8);
  teleLine.visible = false;
  root.add(teleLine);

  return { root, pivot, trayGroup, badge, badgeMat, teleLine };
}

// ---------------------------------------------------------------------------
// 4. INTERACTIVE DESTRUCTIBLE PROPS (Champagne Bottle, Frosted Cake, Balloons, Sparkler, 2026 Ice Block!)
// ---------------------------------------------------------------------------
export function createBallroomProp(type, textures) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  if (type === 'champagne') {
    addContactShadow(root, 0.38);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x11663e, roughness: 0.14, clearcoat: 1.0 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, 0.62, 16), glassMat);
    body.position.y = 0.31;
    body.castShadow = true;
    pivot.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.19, 0.32, 16), SHARED_BRASS);
    neck.position.y = 0.76;
    neck.castShadow = true;
    pivot.add(neck);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.20, 16), SHARED_CRIMSON);
    label.position.y = 0.34;
    pivot.add(label);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xd9a86c }));
    cork.position.y = 0.96;
    pivot.add(cork);

    // Glowing gold ring signaling "POP ME TO FIRE A CORK TORPEDO!"
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.032;
    root.add(halo);
  } else if (type === 'cake') {
    addContactShadow(root, 0.54);
    const spongeMat = new THREE.MeshStandardMaterial({ color: 0x6b3218, roughness: 0.65 });
    const icingMat = new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: 0.20, clearcoat: 0.8 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.40, 22), spongeMat);
    base.position.y = 0.20;
    base.castShadow = true;
    pivot.add(base);
    const icing = new THREE.Mesh(new THREE.SphereGeometry(0.47, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), icingMat);
    icing.scale.set(1, 0.55, 1);
    icing.position.y = 0.34;
    icing.castShadow = true;
    pivot.add(icing);
    // Golden star topper & holly berries!
    for (const [bx, bz] of [[-0.08, 0.05], [0.08, 0.05], [0, -0.07]]) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), SHARED_CRIMSON);
      berry.position.set(bx, 0.62, bz);
      pivot.add(berry);
    }
  } else if (type === 'balloons') {
    addContactShadow(root, 0.42);
    const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 14), SHARED_BRASS);
    weight.position.y = 0.07;
    pivot.add(weight);
    const cols = [0xffcf48, 0xff4662, 0x54dcff];
    const offsets = [[-0.22, 1.05, 0.08], [0.22, 1.12, -0.06], [0.0, 1.32, 0.02]];
    offsets.forEach(([bx, by, bz], idx) => {
      const mat = new THREE.MeshPhysicalMaterial({ color: cols[idx], roughness: 0.16, metalness: 0.25, clearcoat: 1.0 });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), mat);
      b.scale.set(0.92, 1.12, 0.92);
      b.position.set(bx, by, bz);
      b.castShadow = true;
      pivot.add(b);
    });
  } else if (type === 'sparkler') {
    addContactShadow(root, 0.46);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 10), SHARED_BRASS);
    stick.position.y = 0.55;
    stick.rotation.z = 0.35;
    pivot.add(stick);
    const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.32, 0.13, 6), { depth: 0.08, bevelEnabled: false });
    starGeo.center();
    const star = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({
        color: 0xfff5b8,
        emissive: 0xffae24,
        emissiveIntensity: 1.4,
        roughness: 0.15,
      })
    );
    star.position.set(-0.14, 0.94, 0);
    pivot.add(star);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.54, 28),
      new THREE.MeshBasicMaterial({ color: 0x54e8ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    root.add(ring);
  } else if (type === 'ice2026') {
    // GRAND FINALE GIANT FROSTED "2026" ICE MONUMENT!
    addContactShadow(root, 1.15);
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0x9ee8ff,
      emissive: 0x1a5880,
      emissiveIntensity: 0.45,
      roughness: 0.10,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.90,
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.25, 0.92), iceMat);
    slab.position.y = 0.64;
    slab.castShadow = true;
    pivot.add(slab);

    // Bold "2026" plaque embossed cleanly on top & front face!
    const faceMat = new THREE.MeshBasicMaterial({ map: textures.marquee2026 });
    const topSign = new THREE.Mesh(new THREE.PlaneGeometry(1.90, 0.82), faceMat);
    topSign.rotation.x = -Math.PI / 2;
    topSign.position.y = 1.275;
    pivot.add(topSign);
    const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(1.90, 0.88), faceMat);
    frontSign.position.set(0, 0.64, 0.47);
    pivot.add(frontSign);

    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.38, 36),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = 0.045;
    root.add(glowRing);
  }

  return { root, pivot };
}
