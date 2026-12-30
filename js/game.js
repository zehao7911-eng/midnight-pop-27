import * as THREE from '../vendor/three.module.min.js';
import { createBallroomTextures } from './textures.js';
import {
  createBallroomWorld,
  ARENA_MIN_X,
  ARENA_MAX_X,
  ARENA_MIN_Z,
  ARENA_MAX_Z,
} from './ballroom.js';
import {
  createCorgiHero,
  createPartyGuest,
  createGrumpyButler,
  createBallroomProp,
} from './actors.js';
import { PartyAudio } from './audio.js';

// ---------------------------------------------------------------------------
// DOM References
// ---------------------------------------------------------------------------
const canvas = document.getElementById('stage');
const heartsEl = document.getElementById('hearts');
const staminaFill = document.getElementById('staminaFill');
const goalBadge = document.getElementById('goalBadge');
const scoreText = document.getElementById('scoreText');
const comboPop = document.getElementById('comboPop');
const bannerToast = document.getElementById('bannerToast');
const tutHint = document.getElementById('tutHint');
const powerWidget = document.getElementById('powerWidget');
const powerRingArc = document.getElementById('powerRingArc');
const btnSound = document.getElementById('btnSound');
const btnRestart = document.getElementById('btnRestart');
const modalOverlay = document.getElementById('modalOverlay');
const mascotHappy = document.getElementById('mascotHappy');
const mascotDizzy = document.getElementById('mascotDizzy');
const modalTitle = document.getElementById('modalTitle');
const modalScore = document.getElementById('modalScore');
const modalBest = document.getElementById('modalBest');
const modalCombo = document.getElementById('modalCombo');
const btnReplay = document.getElementById('btnReplay');

// ---------------------------------------------------------------------------
// Renderer & 62° Stylized Architectural Diorama Camera
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.2, 50);
const baseCamPos = new THREE.Vector3();
const camTarget = new THREE.Vector3(0, 0.2, -0.55);

function updateCameraFraming() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / Math.max(1, h);
  camera.aspect = aspect;

  // Frame the entire ballroom width (sofas, glowing side lanterns, trees, rear windows, foreground garland) cleanly!
  camera.fov = aspect < 0.72 ? 46 : 40;
  const halfTanV = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const halfTanH = halfTanV * aspect;

  const distForWidth = 4.55 / Math.max(0.14, halfTanH);
  const distForHeight = 6.2 / halfTanV;
  const dist = Math.max(distForWidth, distForHeight);
  const pitch = 1.01; // ~58° rich architectural diorama angle showing tall back windows & trees!

  baseCamPos.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist - 0.15);
  camTarget.set(0, 0.28, -0.58);
  camera.position.copy(baseCamPos);
  camera.lookAt(camTarget);
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
updateCameraFraming();
window.addEventListener('resize', updateCameraFraming);

// ---------------------------------------------------------------------------
// World, Audio & Persistent Best Score
// ---------------------------------------------------------------------------
const textures = createBallroomTextures(renderer);
const world = createBallroomWorld(scene, textures);
const audio = new PartyAudio();

let bestScore = 0;
try {
  bestScore = Number(localStorage.getItem('midnight_pop_27_best') || '0') || 0;
} catch {}

// ---------------------------------------------------------------------------
// Crisp Single-Sprite Pure-White Dark-Outlined Aiming Dots & Golden Dash Beam!
// ---------------------------------------------------------------------------
const aimDotTex = (() => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3b180c';
  ctx.beginPath();
  ctx.arc(32, 32, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(32, 32, 20, 0, Math.PI * 2);
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const aimDots = [];
for (let i = 0; i < 6; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: aimDotTex,
      transparent: true,
      depthTest: false,
    })
  );
  sp.renderOrder = 20;
  sp.visible = false;
  scene.add(sp);
  aimDots.push(sp);
}

// Luminous Golden Dash Streak Beam behind Corgi during Pop-Dash!
const dashBeamMat = new THREE.MeshBasicMaterial({
  color: 0xffd554,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const dashBeam = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 2.4), dashBeamMat);
dashBeam.rotation.x = -Math.PI / 2;
dashBeam.visible = false;
scene.add(dashBeam);

// ---------------------------------------------------------------------------
// Game Entities & Match State
// ---------------------------------------------------------------------------
let phase = 'ready'; // 'ready' | 'playing' | 'finale' | 'won' | 'lost'
let score = 0;
let combo = 0;
let maxCombo = 0;
let comboTimer = 0;
let hearts = 3;
let stamina = 1.0;
let sparklerTimer = 0;
const SPARKLER_MAX = 7.0;
let hitStop = 0;
let camShake = 0;
let toastTimer = 0;
let finaleFireworkTimer = 0;

let hero = null;
let guests = [];
let butlers = [];
let props = [];
let projectiles = [];
let ice2026 = null;

// Active Drag State
let activeDrag = null;

// ---------------------------------------------------------------------------
// HUD Updaters
// ---------------------------------------------------------------------------
function renderHearts() {
  const items = [];
  for (let i = 0; i < 3; i++) {
    items.push(
      `<svg class="heart ${i < hearts ? 'full' : 'empty'}" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`
    );
  }
  heartsEl.innerHTML = items.join('');
}

function updateHUD() {
  renderHearts();
  scoreText.textContent = score.toLocaleString();
  const woken = guests.filter((g) => g.awake).length;
  if (phase === 'finale') {
    const hp = ice2026 ? ice2026.hp : 0;
    goalBadge.innerHTML = `<span class="badge-ico">❄️</span><span>SHATTER 2026 (${hp})</span>`;
  } else if (phase === 'won') {
    goalBadge.innerHTML = `<span class="badge-ico">🎉</span><span>HAPPY 2027!</span>`;
  } else {
    goalBadge.innerHTML = `<span class="badge-ico">🥂</span><span>${woken} / ${guests.length}</span>`;
  }

  if (combo >= 2) {
    comboPop.textContent = `×${combo}`;
    comboPop.classList.add('visible');
  } else {
    comboPop.classList.remove('visible');
  }
}

function showToast(text, duration = 1.3) {
  bannerToast.textContent = text;
  bannerToast.classList.add('visible');
  toastTimer = duration;
}

function addScore(pts, bumpCombo = true) {
  if (phase === 'won' || phase === 'lost') return;
  if (bumpCombo) {
    combo++;
    comboTimer = 3.2;
    if (combo > maxCombo) maxCombo = combo;
  }
  score += Math.round(pts * (1 + Math.min(3, combo * 0.12)));
  if (score > bestScore) {
    bestScore = score;
    try {
      localStorage.setItem('midnight_pop_27_best', String(bestScore));
    } catch {}
  }
  updateHUD();
}

// ---------------------------------------------------------------------------
// Clear & Build Ballroom Stage Layout
// ---------------------------------------------------------------------------
function clearEntities() {
  while (world.entitiesGroup.children.length > 0) {
    world.entitiesGroup.remove(world.entitiesGroup.children[0]);
  }
  world.clearSplatters();
  world.clearBurst();
  guests = [];
  butlers = [];
  props = [];
  projectiles = [];
  ice2026 = null;
  activeDrag = null;
  aimDots.forEach((d) => (d.visible = false));
  dashBeam.visible = false;
}

function spawnProjectile(kind, x, z, dirX, dirZ) {
  const len = Math.hypot(dirX, dirZ) || 1;
  const nx = dirX / len;
  const nz = dirZ / len;
  const g = new THREE.Group();

  if (kind === 'cork') {
    const cork = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 0.30, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6b268, roughness: 0.45 })
    );
    cork.rotation.x = Math.PI / 2;
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe478, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
    );
    g.add(cork, glow);
  } else {
    // Blazing 3-Way Sparkler Firework Rocket!
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.55, 10),
      new THREE.MeshBasicMaterial({ color: 0xff9224 })
    );
    flame.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff6b8 })
    );
    g.add(flame, core);
  }

  g.position.set(x, 0.52, z);
  g.rotation.y = Math.atan2(nx, nz);
  world.entitiesGroup.add(g);

  projectiles.push({
    kind,
    mesh: g,
    x,
    z,
    vx: nx * (kind === 'cork' ? 11.5 : 13.0),
    vz: nz * (kind === 'cork' ? 11.5 : 13.0),
    life: 1.5,
  });
}

function setupGame() {
  clearEntities();
  audio.stopGroove();
  world.setMarqueeYear(false);

  phase = 'ready';
  score = 0;
  combo = 0;
  maxCombo = 0;
  comboTimer = 0;
  hearts = 3;
  stamina = 1.0;
  sparklerTimer = 0;
  hitStop = 0;
  camShake = 0;
  toastTimer = 0;
  modalOverlay.classList.remove('visible');
  bannerToast.classList.remove('visible');
  comboPop.classList.remove('visible');
  powerWidget.classList.remove('visible');
  tutHint.classList.remove('hidden');

  // 1. Spawn Hero Tuxedo Party Corgi at Lower Carpet!
  const hVis = createCorgiHero(textures);
  hero = {
    vis: hVis,
    x: 0,
    z: 3.15,
    vx: 0,
    vz: 0,
    facing: Math.PI, // Facing north toward the party!
    dashTimer: 0,
    hurtInvuln: 0,
    squashY: 1,
  };
  hVis.root.position.set(hero.x, 0, hero.z);
  hVis.pivot.rotation.y = hero.facing;
  world.entitiesGroup.add(hVis.root);

  // 2. Spawn 6 Snoozing Party Guests Around the Ballroom!
  const guestSpots = [
    [-1.95, 1.35, 0],
    [1.95, 1.35, 1],
    [-2.10, -1.25, 2],
    [2.10, -1.25, 0],
    [-1.45, -3.55, 1],
    [1.45, -3.55, 2],
  ];
  guestSpots.forEach(([gx, gz, style], idx) => {
    const vis = createPartyGuest(style, textures);
    vis.root.position.set(gx, 0, gz);
    world.entitiesGroup.add(vis.root);
    guests.push({
      id: idx,
      vis,
      x: gx,
      z: gz,
      awake: false,
      jumpY: 0,
      jumpVel: 0,
      phase: idx * 1.1,
    });
  });

  // 3. Spawn 2 Grumpy "SHHH!" Head Butlers in clear open patrol lanes (Zero guest overlap!)
  const butlerSpots = [
    [-1.02, -2.42, 1.0],
    [0.0, -4.32, -1.0],
  ];
  butlerSpots.forEach(([bx, bz, dir], idx) => {
    const vis = createGrumpyButler(textures);
    vis.root.position.set(bx, 0, bz);
    world.entitiesGroup.add(vis.root);
    butlers.push({
      id: idx,
      vis,
      x: bx,
      z: bz,
      vx: 0,
      vz: 0,
      facing: 0,
      state: 'patrol', // 'patrol' | 'telegraph' | 'charge' | 'stunned'
      stateTimer: 1.4 + idx * 0.9,
      patrolDir: dir,
      chargeX: 0,
      chargeZ: 1,
    });
  });

  // 4. Populate Lush Destructible New Year Ballroom Props!
  const propLayout = [
    // Golden Champagne Bottles (aligned cleanly to fire hilarious cork chains!)
    ['champagne', -1.05, 1.45],
    ['champagne', 1.05, 1.45],
    ['champagne', 0.0, -0.35],
    ['champagne', -1.15, -1.40],
    ['champagne', 1.15, -1.40],
    ['champagne', 0.0, -3.25],
    // Frosted Holiday Cakes (Leave creamy glittering foam splatters!)
    ['cake', -2.35, 2.85],
    ['cake', 2.35, 2.85],
    ['cake', 0.0, -1.85],
    ['cake', -2.35, -2.55],
    ['cake', 2.35, -2.55],
    // Metallic 2027 Balloon Clusters
    ['balloons', -2.25, 0.05],
    ['balloons', 2.25, 0.05],
    ['balloons', -0.95, -4.25],
    ['balloons', 0.95, -4.25],
    // Golden 2027 Sparkler Power-Up right on the central golden mat!
    ['sparkler', 0.0, 0.85],
  ];

  propLayout.forEach(([type, px, pz]) => {
    const vis = createBallroomProp(type, textures);
    vis.root.position.set(px, 0, pz);
    world.entitiesGroup.add(vis.root);
    props.push({
      type,
      vis,
      x: px,
      z: pz,
      radius: type === 'cake' ? 0.56 : type === 'sparkler' ? 0.50 : 0.42,
      alive: true,
    });
  });

  updateHUD();
}

// ---------------------------------------------------------------------------
// Gameplay Events: Wake Guests, Pop Champagne, Bonk Butler, Shatter 2026!
// ---------------------------------------------------------------------------
function wakeGuest(g, label = '✦ PARTY ON!') {
  if (g.awake) return;
  g.awake = true;
  g.jumpVel = 5.4;
  g.vis.sleepyEyes.visible = false;
  g.vis.partyShades.visible = true;
  g.vis.badgeMat.map = textures.badgeParty;
  g.vis.badgeMat.needsUpdate = true;
  g.vis.ringMat.color.setHex(0xffe066);
  g.vis.ringMat.opacity = 0.88;

  audio.playGuestWake(combo);
  world.spawnShockRing(g.x, g.z, 0xffe478, 3.8);
  world.spawnBurst(g.x, 1.1, g.z, 26, [0xffe066, 0xff6284, 0x62e8ff, 0xffffff], 1.15);
  addScore(400, true);
  stamina = Math.min(1, stamina + 0.45);
  hitStop = 0.038;
  camShake = Math.max(camShake, 0.25);

  const woken = guests.filter((x) => x.awake).length;
  if (woken >= guests.length && phase === 'playing') {
    startFinale2026();
  } else {
    showToast(`${label} (${woken}/${guests.length})`, 1.05);
  }
}

function bonkButler(b, dirX, dirZ) {
  if (b.state === 'stunned') return;
  const len = Math.hypot(dirX, dirZ) || 1;
  b.state = 'stunned';
  b.stateTimer = 3.8;
  b.vx = (dirX / len) * 8.5;
  b.vz = (dirZ / len) * 8.5;
  b.vis.teleLine.visible = false;
  b.vis.badge.visible = true;
  b.vis.badgeMat.map = textures.badgeDizzy;
  b.vis.badgeMat.needsUpdate = true;

  audio.playButlerBonk();
  world.spawnShockRing(b.x, b.z, 0x62e8ff, 3.6);
  world.spawnBurst(b.x, 1.0, b.z, 24, [0xffe066, 0xffffff, 0x62e8ff], 1.1);
  addScore(500, true);
  hitStop = 0.055;
  camShake = Math.max(camShake, 0.42);
  showToast('✦ BUTLER BONK! +500', 1.1);
}

function smashProp(p, dirX, dirZ) {
  if (!p.alive) return;
  p.alive = false;
  p.vis.root.visible = false;

  if (p.type === 'champagne') {
    audio.playChampagnePop();
    world.spawnFoamSplatter(p.x, p.z, 0.92);
    world.spawnShockRing(p.x, p.z, 0xffe478, 2.8);
    world.spawnBurst(p.x, 0.85, p.z, 20, [0xffe066, 0xfff8d8, 0x38d888], 1.05);

    // Auto-assist aim slightly toward nearest sleeping guest or active butler within ~30° cone!
    let tx = dirX;
    let tz = dirZ;
    const baseAng = Math.atan2(tz, tx);
    let bestDiff = 0.52;
    const targets = [
      ...guests.filter((g) => !g.awake),
      ...butlers.filter((b) => b.state !== 'stunned'),
      ...(ice2026 && ice2026.hp > 0 ? [ice2026] : []),
    ];
    for (const tgt of targets) {
      const a = Math.atan2(tgt.z - p.z, tgt.x - p.x);
      let diff = a - baseAng;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < bestDiff) {
        bestDiff = Math.abs(diff);
        tx = tgt.x - p.x;
        tz = tgt.z - p.z;
      }
    }
    spawnProjectile('cork', p.x, p.z, tx, tz);
    addScore(180, true);
  } else if (p.type === 'cake') {
    audio.playPropPop();
    world.spawnFoamSplatter(p.x, p.z, 1.25);
    world.spawnBurst(p.x, 0.65, p.z, 18, [0xfff8ea, 0xffd254, 0xff5268], 0.95);
    stamina = 1.0;
    addScore(150, true);
  } else if (p.type === 'balloons') {
    audio.playPropPop();
    world.spawnBurst(p.x, 1.15, p.z, 22, [0xffcf48, 0xff4662, 0x54dcff, 0xffffff], 1.1);
    stamina = Math.min(1, stamina + 0.35);
    addScore(140, true);
  } else if (p.type === 'sparkler') {
    audio.playPowerUp();
    sparklerTimer = SPARKLER_MAX;
    powerWidget.classList.add('visible');
    world.spawnShockRing(p.x, p.z, 0x5ce8ff, 4.4);
    world.spawnBurst(p.x, 0.95, p.z, 28, [0x5ce8ff, 0xffe46b, 0xffffff], 1.2);
    addScore(300, true);
    showToast('✦ 2027 SPARKLER TRIPLE-SHOT!', 1.5);
  }
}

function startFinale2026() {
  phase = 'finale';
  const vis = createBallroomProp('ice2026', textures);
  vis.root.position.set(0, 4.2, -0.45);
  world.entitiesGroup.add(vis.root);
  ice2026 = {
    vis,
    x: 0,
    z: -0.45,
    y: 4.2,
    hp: 3,
    hitCool: 0,
  };
  world.spawnShockRing(0, -0.45, 0x62e8ff, 5.2);
  showToast('❄️ ALL GUESTS AWAKE! SHATTER 2026!', 2.2);
  updateHUD();
}

function hitIce2026() {
  if (!ice2026 || ice2026.hp <= 0 || ice2026.hitCool > 0) return;
  ice2026.hp--;
  ice2026.hitCool = 0.24;
  audio.playButlerBonk();
  world.spawnShockRing(ice2026.x, ice2026.z, 0x8ef2ff, 4.6);
  world.spawnBurst(ice2026.x, 0.9, ice2026.z, 32, [0x9ee8ff, 0xffffff, 0xffe478], 1.25);
  hitStop = 0.055;
  camShake = 0.48;
  addScore(600, true);
  updateHUD();

  if (ice2026.hp <= 0) {
    // GRAND HAPPY 2027 CLIMAX!!
    ice2026.vis.root.visible = false;
    phase = 'won';
    world.setMarqueeYear(true);
    audio.playHappy2027();
    world.spawnBurst(0, 1.4, -0.45, 70, [0xffe46b, 0xff5e7c, 0x62e8ff, 0xffffff], 1.55);
    world.spawnShockRing(0, -0.45, 0xffe46b, 7.5);
    showToast('🎉 HAPPY NEW YEAR 2027!!', 2.4);
    updateHUD();

    // Launch all guests into joyful celebration jumps!
    guests.forEach((g) => (g.jumpVel = 6.2));
    butlers.forEach((b) => bonkButler(b, b.x, b.z - 2));

    setTimeout(() => {
      if (phase === 'won') openResultModal(true);
    }, 1500);
  }
}

function openResultModal(won) {
  mascotHappy.style.display = won ? 'block' : 'none';
  mascotDizzy.style.display = won ? 'none' : 'block';
  modalTitle.textContent = won ? 'HAPPY 2027!' : 'SHHH! CAUGHT!';
  modalTitle.classList.toggle('win', won);
  modalScore.textContent = score.toLocaleString();
  modalBest.textContent = `BEST ${bestScore.toLocaleString()}`;
  modalCombo.textContent = `×${Math.max(1, maxCombo)}`;
  modalOverlay.classList.add('visible');
}

// ---------------------------------------------------------------------------
// Slingshot Pop-Dash & Tap Controls (Super Snappy & Responsive!)
// ---------------------------------------------------------------------------
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4);
const tmpPt = new THREE.Vector3();

function screenToFloor(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  if (!raycaster.ray.intersectPlane(floorPlane, tmpPt)) return null;
  return { x: tmpPt.x, z: tmpPt.z };
}

function fireHeroDash(dirX, dirZ, power01 = 0.85) {
  if (phase === 'ready') {
    phase = 'playing';
    tutHint.classList.add('hidden');
    audio.startGroove();
  }
  if (phase !== 'playing' && phase !== 'finale') return;
  if (stamina < 0.22) return;

  const len = Math.hypot(dirX, dirZ) || 1;
  const nx = dirX / len;
  const nz = dirZ / len;

  const speed = 9.2 + power01 * 5.2;
  hero.vx = nx * speed;
  hero.vz = nz * speed;
  hero.facing = Math.atan2(nx, nz);
  hero.dashTimer = 0.34;
  hero.squashY = 0.72;
  stamina = Math.max(0, stamina - 0.36);

  audio.playDash();
  world.spawnBurst(hero.x, 0.45, hero.z, 12, [0xffe46b, 0x62e8ff, 0xffffff], 0.85);

  // If Golden Sparkler Mode is active, unleash a blazing 3-Way Firework Rocket Salvo!
  if (sparklerTimer > 0) {
    const baseAng = Math.atan2(nz, nx);
    for (const spread of [-0.26, 0, 0.26]) {
      spawnProjectile('rocket', hero.x, hero.z, Math.cos(baseAng + spread), Math.sin(baseAng + spread));
    }
    audio.playChampagnePop();
  }
}

canvas.addEventListener('pointerdown', (e) => {
  if (phase === 'won' || phase === 'lost') return;
  audio.ensureContext();
  const pt = screenToFloor(e.clientX, e.clientY);
  if (!pt) return;
  activeDrag = {
    id: e.pointerId,
    sx: pt.x,
    sz: pt.z,
    cx: pt.x,
    cz: pt.z,
    screenX: e.clientX,
    screenY: e.clientY,
  };
});

canvas.addEventListener('pointermove', (e) => {
  if (!activeDrag || e.pointerId !== activeDrag.id) return;
  const pt = screenToFloor(e.clientX, e.clientY);
  if (!pt) return;
  activeDrag.cx = pt.x;
  activeDrag.cz = pt.z;
});

function handlePointerEnd(e) {
  if (!activeDrag || e.pointerId !== activeDrag.id) return;
  const drag = activeDrag;
  activeDrag = null;
  aimDots.forEach((d) => (d.visible = false));

  const screenMove = Math.hypot(e.clientX - drag.screenX, e.clientY - drag.screenY);
  let dx = drag.sx - drag.cx;
  let dz = drag.sz - drag.cz;
  const pullLen = Math.hypot(dx, dz);

  if (screenMove < 16 || pullLen < 0.22) {
    // Quick Tap: Pop-Dash cleanly toward the tapped ballroom coordinate!
    dx = drag.cx - hero.x;
    dz = drag.cz - hero.z;
    if (Math.hypot(dx, dz) < 0.2) {
      dx = 0;
      dz = -1;
    }
    fireHeroDash(dx, dz, 0.85);
  } else {
    fireHeroDash(dx, dz, Math.min(1, pullLen / 2.2));
  }
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);

// UI Buttons
btnSound.addEventListener('click', () => {
  const muted = audio.toggleMute();
  btnSound.classList.toggle('muted', muted);
});

btnRestart.addEventListener('click', () => {
  audio.ensureContext();
  setupGame();
});

btnReplay.addEventListener('click', () => {
  audio.ensureContext();
  setupGame();
});

// ---------------------------------------------------------------------------
// Physics, AI & Animation Loop
// ---------------------------------------------------------------------------
let lastTime = performance.now();

function animate(nowMs) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  const nowSec = nowMs * 0.001;

  // Hit-stop impact freeze + slight tactical aim slow-mo while dragging aim dots!
  let dt = rawDt;
  if (hitStop > 0) {
    hitStop -= rawDt;
    dt = rawDt * 0.08;
  } else if (activeDrag && (phase === 'playing' || phase === 'finale')) {
    const pull = Math.hypot(activeDrag.sx - activeDrag.cx, activeDrag.sz - activeDrag.cz);
    if (pull > 0.25) dt = rawDt * 0.45;
  }

  audio.tickMusic(rawDt, phase === 'finale' || phase === 'won' || sparklerTimer > 0);
  world.updateLights(nowSec, phase === 'won');

  // Combo decay & Sparkler Power-Up Timer
  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) {
      combo = 0;
      updateHUD();
    }
  }
  if (sparklerTimer > 0) {
    sparklerTimer = Math.max(0, sparklerTimer - dt);
    const frac = sparklerTimer / SPARKLER_MAX;
    powerRingArc.style.strokeDashoffset = String(132 * (1 - frac));
    hero.vis.auraMat.opacity = 0.65 + Math.sin(nowSec * 12) * 0.2;
    if (sparklerTimer <= 0) {
      powerWidget.classList.remove('visible');
      hero.vis.auraMat.opacity = 0;
    }
  }

  // Stamina regeneration
  stamina = Math.min(1, stamina + dt * 0.72);
  staminaFill.style.width = `${Math.round(stamina * 100)}%`;

  // --- 1. Update Aiming Dots ---
  if (activeDrag && (phase === 'ready' || phase === 'playing' || phase === 'finale')) {
    const dx = activeDrag.sx - activeDrag.cx;
    const dz = activeDrag.sz - activeDrag.cz;
    const len = Math.hypot(dx, dz);
    if (len > 0.22) {
      const nx = dx / len;
      const nz = dz / len;
      const span = Math.min(3.2, 0.9 + len * 1.15);
      for (let i = 0; i < aimDots.length; i++) {
        const t = (i + 1) / aimDots.length;
        aimDots[i].visible = true;
        aimDots[i].position.set(hero.x + nx * span * t, 0.35, hero.z + nz * span * t);
        const s = 0.34 - t * 0.12;
        aimDots[i].scale.set(s, s, 1);
      }
      hero.facing = Math.atan2(nx, nz);
    } else {
      aimDots.forEach((d) => (d.visible = false));
    }
  }

  // --- 2. Update Hero Tuxedo Corgi ---
  if (hero) {
    if (hero.dashTimer > 0) hero.dashTimer = Math.max(0, hero.dashTimer - dt);
    if (hero.hurtInvuln > 0) hero.hurtInvuln = Math.max(0, hero.hurtInvuln - dt);

    hero.x += hero.vx * dt;
    hero.z += hero.vz * dt;
    const friction = hero.dashTimer > 0 ? Math.pow(0.18, dt) : Math.pow(0.015, dt);
    hero.vx *= friction;
    hero.vz *= friction;

    // Bounce cleanly off ballroom borders
    if (hero.x < ARENA_MIN_X) {
      hero.x = ARENA_MIN_X;
      hero.vx = Math.abs(hero.vx) * 0.6;
    } else if (hero.x > ARENA_MAX_X) {
      hero.x = ARENA_MAX_X;
      hero.vx = -Math.abs(hero.vx) * 0.6;
    }
    if (hero.z < ARENA_MIN_Z) {
      hero.z = ARENA_MIN_Z;
      hero.vz = Math.abs(hero.vz) * 0.6;
    } else if (hero.z > ARENA_MAX_Z) {
      hero.z = ARENA_MAX_Z;
      hero.vz = -Math.abs(hero.vz) * 0.6;
    }

    hero.squashY += (1 - hero.squashY) * Math.min(1, dt * 11);
    const spd = Math.hypot(hero.vx, hero.vz);
    const hop = spd > 1.2 ? Math.abs(Math.sin(nowSec * 22)) * 0.16 : Math.sin(nowSec * 4.5) * 0.03;

    hero.vis.root.position.set(hero.x, 0, hero.z);
    hero.vis.pivot.position.y = hop;
    hero.vis.pivot.rotation.y = hero.facing;
    hero.vis.pivot.scale.set(1 / Math.sqrt(hero.squashY), hero.squashY, 1 / Math.sqrt(hero.squashY));
    hero.vis.tail.rotation.y = Math.sin(nowSec * 18) * 0.45;
    hero.vis.root.visible = hero.hurtInvuln <= 0 || Math.floor(nowSec * 18) % 2 === 0;

    // Luminous Golden Dash Streak Beam!
    if (hero.dashTimer > 0.02) {
      dashBeam.visible = true;
      dashBeam.position.set(hero.x - Math.sin(hero.facing) * 0.9, 0.36, hero.z - Math.cos(hero.facing) * 0.9);
      dashBeam.rotation.z = hero.facing;
      dashBeamMat.opacity = Math.min(0.85, hero.dashTimer * 3.2);
    } else {
      dashBeam.visible = false;
    }
  }

  // --- 3. Hero Interactions with Props, Guests, Ice2026 & Butlers ---
  const heroSpeed = Math.hypot(hero.vx, hero.vz);
  const heroAttacking = hero.dashTimer > 0 || heroSpeed > 3.6;

  if (phase === 'playing' || phase === 'finale') {
    for (const p of props) {
      if (!p.alive) continue;
      p.vis.pivot.rotation.y = p.type === 'sparkler' ? nowSec * 3.2 : Math.sin(nowSec * 2 + p.x) * 0.08;
      if (Math.hypot(hero.x - p.x, hero.z - p.z) < p.radius + 0.52) {
        smashProp(p, hero.vx || Math.sin(hero.facing), hero.vz || Math.cos(hero.facing));
      }
    }

    for (const g of guests) {
      if (!g.awake && Math.hypot(hero.x - g.x, hero.z - g.z) < 0.96) {
        wakeGuest(g, '✦ PARTY ON!');
      }
    }

    if (ice2026 && ice2026.hp > 0) {
      if (ice2026.hitCool > 0) ice2026.hitCool -= dt;
      if (ice2026.y > 0) {
        ice2026.y = Math.max(0, ice2026.y - dt * 11);
        ice2026.vis.root.position.y = ice2026.y;
      }
      ice2026.vis.pivot.scale.setScalar(1 + Math.sin(nowSec * 7) * 0.03);
      if (ice2026.y <= 0.1 && Math.hypot(hero.x - ice2026.x, hero.z - ice2026.z) < 1.45 && heroAttacking) {
        hitIce2026();
        // Juicy bounce-back off the ice monument!
        const ang = Math.atan2(hero.z - ice2026.z, hero.x - ice2026.x);
        hero.vx = Math.cos(ang) * 6.5;
        hero.vz = Math.sin(ang) * 6.5;
      }
    }
  }

  // --- 4. Update Flying Projectiles (Champagne Corks & Sparkler Rockets!) ---
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    pr.x += pr.vx * dt;
    pr.z += pr.vz * dt;
    pr.mesh.position.set(pr.x, 0.54, pr.z);

    let remove = pr.life <= 0 || pr.x < ARENA_MIN_X - 0.5 || pr.x > ARENA_MAX_X + 0.5 || pr.z < ARENA_MIN_Z - 0.5 || pr.z > ARENA_MAX_Z + 0.5;

    // Wake sleeping guests from across the room!
    for (const g of guests) {
      if (!g.awake && Math.hypot(pr.x - g.x, pr.z - g.z) < 0.85) {
        wakeGuest(g, '✦ CORK WAKE!');
      }
    }
    // Ragdoll Grumpy Butlers!
    for (const b of butlers) {
      if (b.state !== 'stunned' && Math.hypot(pr.x - b.x, pr.z - b.z) < 0.82) {
        bonkButler(b, pr.vx, pr.vz);
        remove = true;
      }
    }
    // Chain-pop props!
    for (const p of props) {
      if (p.alive && p.type !== 'sparkler' && Math.hypot(pr.x - p.x, pr.z - p.z) < p.radius + 0.32) {
        smashProp(p, pr.vx, pr.vz);
      }
    }
    // Hit 2026 Ice Monument!
    if (ice2026 && ice2026.hp > 0 && Math.hypot(pr.x - ice2026.x, pr.z - ice2026.z) < 1.25) {
      hitIce2026();
      remove = true;
    }

    if (remove) {
      world.entitiesGroup.remove(pr.mesh);
      projectiles.splice(i, 1);
    }
  }

  // --- 5. Update Party Guests (Snoring Zzz vs. Ecstatic Dancing!) ---
  for (const g of guests) {
    if (g.jumpY > 0 || g.jumpVel !== 0) {
      g.jumpVel -= 18 * dt;
      g.jumpY += g.jumpVel * dt;
      if (g.jumpY <= 0) {
        g.jumpY = 0;
        g.jumpVel = 0;
      }
    }
    if (!g.awake) {
      const breathe = 1 + Math.sin(nowSec * 3.2 + g.phase) * 0.06;
      g.vis.pivot.scale.set(1 / Math.sqrt(breathe), breathe, 1 / Math.sqrt(breathe));
      g.vis.head.rotation.z = Math.sin(nowSec * 2.1 + g.phase) * 0.16;
      g.vis.badge.position.y = 1.88 + Math.sin(nowSec * 3.6 + g.phase) * 0.14;
    } else {
      const danceHop = Math.abs(Math.sin(nowSec * 8.2 + g.phase)) * 0.24;
      g.vis.pivot.position.y = g.jumpY + danceHop;
      g.vis.pivot.scale.set(1, 1 + Math.sin(nowSec * 16 + g.phase) * 0.06, 1);
      g.vis.head.rotation.z = Math.sin(nowSec * 8.2 + g.phase) * 0.18;
      g.vis.leftArm.rotation.z = 2.4 + Math.sin(nowSec * 12 + g.phase) * 0.35;
      g.vis.rightArm.rotation.z = -(2.4 + Math.sin(nowSec * 12 + g.phase) * 0.35);
      g.vis.badge.position.y = 2.02 + danceHop;
    }
  }

  // --- 6. Update Grumpy "SHHH!" Butlers (Patrol -> Red Laser Telegraph -> Charge -> Ragdoll!) ---
  for (const b of butlers) {
    if (phase === 'ready') {
      b.vis.pivot.position.y = Math.abs(Math.sin(nowSec * 4 + b.id)) * 0.05;
      continue;
    }

    if (b.state === 'stunned') {
      b.stateTimer -= dt;
      b.x = Math.max(ARENA_MIN_X, Math.min(ARENA_MAX_X, b.x + b.vx * dt));
      b.z = Math.max(ARENA_MIN_Z, Math.min(ARENA_MAX_Z, b.z + b.vz * dt));
      b.vx *= Math.pow(0.08, dt);
      b.vz *= Math.pow(0.08, dt);
      b.vis.root.position.set(b.x, 0, b.z);
      // Hilarious Sideways Ragdoll Tumble Pose!
      b.vis.pivot.rotation.z += (1.42 - b.vis.pivot.rotation.z) * Math.min(1, dt * 10);
      b.vis.pivot.position.y = 0.25;
      b.vis.badge.position.y = 1.65 + Math.sin(nowSec * 10) * 0.10;

      if (b.stateTimer <= 0 && phase !== 'won') {
        b.state = 'patrol';
        b.stateTimer = 1.5;
        b.vis.badge.visible = false;
        b.vis.pivot.rotation.z = 0;
        b.vis.pivot.position.y = 0;
      }
      continue;
    }

    if (phase !== 'playing' && phase !== 'finale') continue;

    b.stateTimer -= dt;
    if (b.state === 'patrol') {
      b.x += b.patrolDir * 1.45 * dt;
      if (b.x < -2.35) b.patrolDir = 1;
      if (b.x > 2.35) b.patrolDir = -1;
      b.facing = b.patrolDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      b.vis.pivot.position.y = Math.abs(Math.sin(nowSec * 9)) * 0.08;

      if (b.stateTimer <= 0 && Math.hypot(hero.x - b.x, hero.z - b.z) < 5.6) {
        b.state = 'telegraph';
        b.stateTimer = 0.85;
        const dx = hero.x - b.x;
        const dz = hero.z - b.z;
        const l = Math.hypot(dx, dz) || 1;
        b.chargeX = dx / l;
        b.chargeZ = dz / l;
        b.facing = Math.atan2(b.chargeX, b.chargeZ);
        b.vis.badge.visible = true;
        b.vis.badgeMat.map = textures.badgeAlert;
        b.vis.badgeMat.needsUpdate = true;
        b.vis.teleLine.visible = true;
        b.vis.root.rotation.y = b.facing;
        b.vis.pivot.rotation.y = 0;
      }
    } else if (b.state === 'telegraph') {
      b.vis.teleLine.material.opacity = 0.45 + Math.abs(Math.sin(nowSec * 22)) * 0.45;
      if (b.stateTimer <= 0) {
        b.state = 'charge';
        b.stateTimer = 0.65;
        b.vis.teleLine.visible = false;
      }
    } else if (b.state === 'charge') {
      b.x = Math.max(ARENA_MIN_X, Math.min(ARENA_MAX_X, b.x + b.chargeX * 6.4 * dt));
      b.z = Math.max(ARENA_MIN_Z, Math.min(ARENA_MAX_Z, b.z + b.chargeZ * 6.4 * dt));
      b.vis.pivot.position.y = Math.abs(Math.sin(nowSec * 18)) * 0.14;
      if (b.stateTimer <= 0) {
        b.state = 'patrol';
        b.stateTimer = 1.9 + Math.random() * 0.9;
        b.vis.badge.visible = false;
      }
    }

    b.vis.root.position.set(b.x, 0, b.z);
    if (b.state !== 'telegraph') {
      b.vis.root.rotation.y = 0;
      b.vis.pivot.rotation.y = b.facing;
    }

    // Check Butler vs Hero Clash!
    if (Math.hypot(hero.x - b.x, hero.z - b.z) < 0.92) {
      if (heroAttacking || sparklerTimer > 0) {
        bonkButler(b, hero.vx || Math.sin(hero.facing), hero.vz || Math.cos(hero.facing));
      } else if (hero.hurtInvuln <= 0) {
        hearts--;
        hero.hurtInvuln = 1.4;
        combo = 0;
        const ang = Math.atan2(hero.z - b.z, hero.x - b.x);
        hero.vx = Math.cos(ang) * 7.5;
        hero.vz = Math.sin(ang) * 7.5;
        audio.playPlayerHurt();
        camShake = 0.52;
        world.spawnBurst(hero.x, 0.7, hero.z, 16, [0xff4a5c, 0xffffff], 1.0);
        updateHUD();
        if (hearts <= 0) {
          phase = 'lost';
          audio.stopGroove();
          openResultModal(false);
        } else {
          showToast('SHHH! WATCH OUT!', 1.0);
        }
      }
    }
  }

  // Victory continuous festive fireworks!
  if (phase === 'won') {
    finaleFireworkTimer -= rawDt;
    if (finaleFireworkTimer <= 0) {
      finaleFireworkTimer = 0.52;
      const fx = (Math.random() - 0.5) * 4.8;
      const fz = -3.8 + Math.random() * 5.2;
      world.spawnBurst(fx, 1.8 + Math.random() * 1.4, fz, 26, [0xffe46b, 0xff5a7a, 0x62e8ff, 0xffffff], 1.25);
    }
  }

  world.updateBurst(rawDt);
  world.updateShockRings(rawDt);

  // Subtle camera impact shake
  if (camShake > 0.005) {
    camera.position.set(
      baseCamPos.x + (Math.random() - 0.5) * camShake * 0.45,
      baseCamPos.y + (Math.random() - 0.5) * camShake * 0.25,
      baseCamPos.z + (Math.random() - 0.5) * camShake * 0.45
    );
    camera.lookAt(camTarget);
    camShake *= Math.pow(0.004, rawDt);
  } else {
    camera.position.copy(baseCamPos);
    camera.lookAt(camTarget);
  }

  if (toastTimer > 0) {
    toastTimer -= rawDt;
    if (toastTimer <= 0) bannerToast.classList.remove('visible');
  }

  renderer.render(scene, camera);
}

setupGame();
requestAnimationFrame(animate);
