import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createRng(seed = 2027) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 1. Warm Honey-Amber Oak Ballroom Floorboards (Matching Gobble Dash's Rich Warm Wood!)
function createOakFloorTexture() {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = createRng(20271);

  ctx.fillStyle = '#8b562e';
  ctx.fillRect(0, 0, w, h);

  const plankH = 32;
  for (let row = 0; row < h / plankH; row++) {
    const y = row * plankH;
    const toneShift = (rng() - 0.5) * 18;
    const r = Math.min(255, Math.max(0, 146 + toneShift));
    const g = Math.min(255, Math.max(0, 92 + toneShift * 0.7));
    const b = Math.min(255, Math.max(0, 48 + toneShift * 0.4));
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    ctx.fillRect(0, y, w, plankH);

    // Subtle wood grain fibers
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 212, 152, 0.08)' : 'rgba(42, 18, 6, 0.14)';
      ctx.fillRect(0, y + rng() * plankH, w, 1 + rng() * 2.5);
    }

    // Crisp horizontal plank seam
    ctx.fillStyle = 'rgba(48, 22, 8, 0.58)';
    ctx.fillRect(0, y, w, 2);

    // Vertical staggered plank joints
    const offset = (row % 2) * 128 + 64;
    for (let x = offset; x < w; x += 256) {
      ctx.fillRect(x, y, 2, plankH);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 2. Intricate Art-Deco Midnight Crimson-Burgundy & Gold Ballroom Runner Rug!
// (Rich dark contrast floor so bright characters, gold sparkles, foam splatters & red telegraphs POP!)
function createBallroomRugTexture() {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep sumptuous royal plum-crimson base with subtle woven plaid weave
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#781529');
  g.addColorStop(0.5, '#961c34');
  g.addColorStop(1, '#6c1224');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Woven subtle plaid grid (rich fabric fidelity without visual noise!)
  ctx.fillStyle = 'rgba(255, 214, 130, 0.05)';
  for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 8, h);
  for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 8);
  ctx.fillStyle = 'rgba(24, 4, 10, 0.14)';
  for (let x = 16; x < w; x += 32) ctx.fillRect(x, 0, 6, h);
  for (let y = 16; y < h; y += 32) ctx.fillRect(0, y, w, 6);

  // Outer deep midnight-gold border band
  ctx.fillStyle = '#3c0b18';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillRect(0, h - 54, w, 54);
  ctx.fillRect(0, 0, 54, h);
  ctx.fillRect(w - 54, 0, 54, h);

  // Crisp double golden hairline frames
  ctx.strokeStyle = '#f2c45a';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeRect(52, 52, w - 104, h - 104);
  ctx.strokeStyle = 'rgba(255, 232, 165, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, w - 128, h - 128);

  // Repeating Art-Deco gold stars & chevrons along the dark border trim!
  ctx.fillStyle = '#f7d176';
  for (let y = 78; y < h - 70; y += 44) {
    // Left & right border chevrons
    for (const bx of [31, w - 31]) {
      ctx.beginPath();
      ctx.moveTo(bx, y - 10);
      ctx.lineTo(bx + 10, y);
      ctx.lineTo(bx, y + 10);
      ctx.lineTo(bx - 10, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  for (let x = 76; x < w - 65; x += 48) {
    for (const by of [31, h - 31]) {
      ctx.beginPath();
      ctx.arc(x, by, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle woven golden Art-Deco Starburst Medallions down the rug centerline
  for (const cy of [256, 512, 768]) {
    ctx.save();
    ctx.translate(256, cy);
    ctx.strokeStyle = 'rgba(255, 218, 128, 0.17)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.stroke();

    for (let k = 0; k < 12; k++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(114, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Central bright inlaid royal festive mat rectangle (like Gobble Dash's center focal carpet!)
  ctx.fillStyle = 'rgba(182, 30, 52, 0.55)';
  ctx.fillRect(88, 368, w - 176, 288);
  ctx.strokeStyle = '#ffda78';
  ctx.lineWidth = 5;
  ctx.strokeRect(88, 368, w - 176, 288);
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(98, 378, w - 196, 268);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 3. Snowy Midnight New Year Skyline Window Texture (Seen Through Back Ballroom Windows!)
function createMidnightWindowTexture() {
  const w = 512;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = createRng(20272);

  // Cool midnight indigo sky contrasting richly with the warm amber interior!
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0.0, '#0d1936');
  sky.addColorStop(0.55, '#1c3366');
  sky.addColorStop(1.0, '#36558f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Glowing full winter moon
  const mg = ctx.createRadialGradient(390, 82, 8, 390, 82, 68);
  mg.addColorStop(0, '#fff9d6');
  mg.addColorStop(0.35, 'rgba(255, 236, 178, 0.85)');
  mg.addColorStop(1, 'rgba(255, 230, 160, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(310, 10, 160, 150);

  // Distant glittering stars & celebratory rooftop fireworks!
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#ffe588' : '#ffffff';
    ctx.beginPath();
    ctx.arc(rng() * w, rng() * 210, 1.2 + rng() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tiny painterly midnight firework blooms in the night sky
  const bursts = [
    [130, 96, '#ffd258'],
    [275, 72, '#ff7ca8'],
    [418, 152, '#6ce6ff'],
  ];
  for (const [bx, by, col] of bursts) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(a) * 8, by + Math.sin(a) * 8);
      ctx.lineTo(bx + Math.cos(a) * 32, by + Math.sin(a) * 32);
      ctx.stroke();
    }
  }

  // Cozy snowy town / city silhouettes with warm glowing amber windows!
  const bldgs = [
    [10, 210, 74, 174], [80, 185, 68, 199], [142, 225, 86, 159],
    [224, 178, 76, 206], [296, 212, 82, 172], [372, 192, 66, 192], [434, 220, 76, 164],
  ];
  for (const [bx, by, bw, bh] of bldgs) {
    ctx.fillStyle = '#152242';
    ctx.fillRect(bx, by, bw, bh);
    // Snowy rooftop cap
    ctx.fillStyle = '#eef5ff';
    ctx.fillRect(bx - 2, by - 6, bw + 4, 10);
    // Warm amber lighted windows
    ctx.fillStyle = '#ffd068';
    for (let wy = by + 18; wy < h - 42; wy += 24) {
      for (let wx = bx + 12; wx < bx + bw - 16; wx += 20) {
        if (rng() > 0.35) ctx.fillRect(wx, wy, 10, 14);
      }
    }
  }

  // Snowy hills foreground
  ctx.fillStyle = '#e8f1ff';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 332);
  ctx.quadraticCurveTo(140, 302, 260, 330);
  ctx.quadraticCurveTo(390, 352, w, 318);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 4. Deep Emerald Wallpaper with Subtle Gold Star Pattern (Rear Upper Walls!)
function createWallpaperTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f3b30';
  ctx.fillRect(0, 0, size, size);

  // Vertical damask stripes
  ctx.fillStyle = 'rgba(255, 224, 150, 0.045)';
  for (let x = 0; x < size; x += 32) ctx.fillRect(x, 0, 14, size);

  // Delicate gold diamond stars
  ctx.fillStyle = 'rgba(248, 206, 104, 0.22)';
  for (let y = 24; y < size; y += 48) {
    for (let x = (y % 96 === 24 ? 24 : 48); x < size; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x + 6, y);
      ctx.lineTo(x, y + 8);
      ctx.lineTo(x - 6, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 5. Dynamic Illuminated Ballroom Marquee Texture ("2026" -> Flips to Blazing "2027"!)
function createMarqueeTexture(yearStr, litGold = false) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (litGold) {
    g.addColorStop(0, '#5a1822');
    g.addColorStop(1, '#2c0a12');
  } else {
    g.addColorStop(0, '#133d32');
    g.addColorStop(1, '#09241d');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#ffd562';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  // Marquee bulb rim dots
  for (let x = 28; x <= w - 28; x += 32) {
    ctx.fillStyle = litGold ? '#fff5b8' : '#ffd268';
    ctx.beginPath();
    ctx.arc(x, 26, 6, 0, Math.PI * 2);
    ctx.arc(x, h - 26, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 124px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#361408';
  ctx.fillText(yearStr, w / 2 + 5, h / 2 + 8);
  ctx.fillStyle = litGold ? '#fff4b8' : '#ffcf5c';
  ctx.fillText(yearStr, w / 2, h / 2 + 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6. Organic Sparkling Champagne Foam & Confetti Floor Splatter Texture (Environmental Memory!)
function createFoamSplatterTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = createRng(9927);

  ctx.fillStyle = 'rgba(255, 249, 232, 0.96)';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 64 + Math.sin(i * 3.1) * 18 + rng() * 18;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Satellite droplets + tiny gold confetti flecks inside the foam!
  for (let i = 0; i < 12; i++) {
    const a = rng() * Math.PI * 2;
    const d = 82 + rng() * 34;
    ctx.fillStyle = i % 3 === 0 ? '#ffd558' : 'rgba(255, 248, 228, 0.92)';
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 5 + rng() * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Inner subtle golden fizz bubbles
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 212, 92, 0.65)' : 'rgba(255, 110, 148, 0.55)';
    ctx.fillRect(88 + rng() * 80, 88 + rng() * 80, 6 + rng() * 6, 4 + rng() * 5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 7. Floating Cartoon In-World Badge Textures (`Zzz`, `!`, `★`, `?`)
function createBadgeTexture(symbol, bgHex, borderHex, textHex) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 8;
  ctx.strokeStyle = borderHex;
  ctx.stroke();

  ctx.fillStyle = textHex;
  ctx.font = symbol.length > 1 ? '900 40px -apple-system, sans-serif' : '900 62px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 64, 67);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 8. Soft Warm Glow Pool Sprite (For Brass Lanterns & Golden Aura!)
function createGlowTexture() {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0.0, 'rgba(255, 248, 200, 0.95)');
  g.addColorStop(0.45, 'rgba(255, 208, 86, 0.48)');
  g.addColorStop(1.0, 'rgba(255, 178, 52, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 9. Warm Cozy Holiday Ballroom PMREM Environment Map
function createBallroomEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();

  const domeCanvas = makeCanvas(512, 256);
  const dctx = domeCanvas.getContext('2d');
  const vg = dctx.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0.0, '#fff5dd');
  vg.addColorStop(0.32, '#ffd699');
  vg.addColorStop(0.58, '#8a4c2d');
  vg.addColorStop(0.82, '#2a1612');
  vg.addColorStop(1.0, '#10241e');
  dctx.fillStyle = vg;
  dctx.fillRect(0, 0, 512, 256);

  const domeTex = new THREE.CanvasTexture(domeCanvas);
  domeTex.colorSpace = THREE.SRGBColorSpace;
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 28, 18), new THREE.MeshBasicMaterial({ map: domeTex, side: THREE.BackSide })));

  const rt = pmrem.fromScene(s, 0.04);
  domeTex.dispose();
  pmrem.dispose();
  return rt.texture;
}

export function createBallroomTextures(renderer) {
  return {
    oakFloor: createOakFloorTexture(),
    rug: createBallroomRugTexture(),
    windowSky: createMidnightWindowTexture(),
    wallpaper: createWallpaperTexture(),
    marquee2026: createMarqueeTexture('2026', false),
    marquee2027: createMarqueeTexture('2027', true),
    foamSplat: createFoamSplatterTexture(),
    badgeZzz: createBadgeTexture('Zzz', '#1d3a6e', '#a8d8ff', '#ffffff'),
    badgeAlert: createBadgeTexture('!', '#d9283a', '#ffffff', '#ffffff'),
    badgeParty: createBadgeTexture('★', '#f5b82e', '#fff6c8', '#421804'),
    badgeDizzy: createBadgeTexture('?', '#f59e24', '#ffffff', '#ffffff'),
    glow: createGlowTexture(),
    envMap: createBallroomEnvMap(renderer),
  };
}
