import * as THREE from 'three';

function drawNstdEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  primaryColor: string,
  accentColor: string,
) {
  const half = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);

  // Outer hexagonal/chamfered badge frame
  const r = half * 0.94;
  ctx.beginPath();
  ctx.moveTo(-r + size * 0.12, -r);
  ctx.lineTo(r - size * 0.12, -r);
  ctx.lineTo(r, -r + size * 0.12);
  ctx.lineTo(r, r - size * 0.12);
  ctx.lineTo(r - size * 0.12, r);
  ctx.lineTo(-r + size * 0.12, r);
  ctx.lineTo(-r, r - size * 0.12);
  ctx.lineTo(-r, -r + size * 0.12);
  ctx.closePath();
  ctx.lineWidth = Math.max(3, size * 0.045);
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  // Dynamic geometric "N" + broadcast play prism inside
  const pad = half * 0.54;
  const bar = size * 0.11;

  // Left vertical pillar
  ctx.fillStyle = primaryColor;
  ctx.fillRect(-pad, -pad, bar, pad * 2);

  // Right vertical pillar
  ctx.fillStyle = primaryColor;
  ctx.fillRect(pad - bar, -pad, bar, pad * 2);

  // Diagonal amber/gold signal ribbon connecting pillars
  ctx.beginPath();
  ctx.moveTo(-pad + bar * 0.25, -pad);
  ctx.lineTo(-pad + bar * 1.15, -pad);
  ctx.lineTo(pad - bar * 0.25, pad);
  ctx.lineTo(pad - bar * 1.15, pad);
  ctx.closePath();
  ctx.fillStyle = accentColor;
  ctx.fill();

  // Subtle top-right media wave arc
  ctx.beginPath();
  ctx.arc(pad - bar * 0.5, -pad + bar * 0.5, size * 0.11, -Math.PI * 0.45, Math.PI * 0.05);
  ctx.lineWidth = Math.max(2, size * 0.035);
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  ctx.restore();
}

export interface SignTexturePair {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

export function createNstdSignTextures(
  variant: 'reception' | 'gate',
  maxAnisotropy: number,
): SignTexturePair {
  const width = 2048;
  const height = variant === 'gate' ? 512 : 768;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d')!;

  // Background metallic obsidian / architectural slate gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (variant === 'gate') {
    bgGrad.addColorStop(0, '#141923');
    bgGrad.addColorStop(0.5, '#1d2432');
    bgGrad.addColorStop(1, '#11161f');
  } else {
    bgGrad.addColorStop(0, '#16181d');
    bgGrad.addColorStop(0.5, '#20242c');
    bgGrad.addColorStop(1, '#14171c');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle brushed texture horizontal sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  for (let y = 0; y < height; y += 6) {
    ctx.fillRect(0, y, width, 1);
  }

  // Emissive background stays black (only logo + accent rim glow)
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  // Outer refined gold hairline border
  const margin = variant === 'gate' ? 28 : 36;
  ctx.strokeStyle = 'rgba(245, 180, 75, 0.45)';
  ctx.lineWidth = 5;
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

  eCtx.strokeStyle = '#6b4714';
  eCtx.lineWidth = 4;
  eCtx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

  if (variant === 'gate') {
    // Horizontal lockup for wide overhead gate fascia
    const emblemSize = 260;
    const emblemX = 270;
    const emblemY = height / 2;

    drawNstdEmblem(ctx, emblemX, emblemY, emblemSize, '#f8fafc', '#f59e0b');
    drawNstdEmblem(eCtx, emblemX, emblemY, emblemSize, '#cbd5e1', '#f59e0b');

    // Vertical divider
    ctx.fillStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.fillRect(455, height * 0.24, 5, height * 0.52);
    eCtx.fillStyle = '#92600a';
    eCtx.fillRect(455, height * 0.24, 5, height * 0.52);

    // Main title: NSTD MEDIA SOLUSTION
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    eCtx.textBaseline = 'middle';
    eCtx.textAlign = 'left';

    ctx.font = '700 132px "Outfit", "Plus Jakarta Sans", sans-serif';
    eCtx.font = '700 132px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#ffffff';
    eCtx.fillStyle = '#f8fafc';
    ctx.fillText('NSTD', 515, height * 0.42);
    eCtx.fillText('NSTD', 515, height * 0.42);

    ctx.fillStyle = '#f59e0b';
    eCtx.fillStyle = '#f59e0b';
    ctx.fillText('MEDIA SOLUSTION', 900, height * 0.42);
    eCtx.fillText('MEDIA SOLUSTION', 900, height * 0.42);

    // Sub-caption
    ctx.font = '500 34px "Plus Jakarta Sans", sans-serif';
    eCtx.font = '500 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#cbd5e1';
    eCtx.fillStyle = '#64748b';
    ctx.fillText('CREATIVE MEDIA · DIGITAL PRODUCTION · BRAND ARCHITECTURE', 520, height * 0.72);
    eCtx.fillText('CREATIVE MEDIA · DIGITAL PRODUCTION · BRAND ARCHITECTURE', 520, height * 0.72);
  } else {
    // Stacked luxury lockup for behind the reception desk
    const emblemSize = 240;
    const emblemX = width / 2;
    const emblemY = 215;

    drawNstdEmblem(ctx, emblemX, emblemY, emblemSize, '#ffffff', '#f59e0b');
    drawNstdEmblem(eCtx, emblemX, emblemY, emblemSize, '#e2e8f0', '#f59e0b');

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    eCtx.textAlign = 'center';
    eCtx.textBaseline = 'middle';

    ctx.font = '700 148px "Outfit", "Plus Jakarta Sans", sans-serif';
    eCtx.font = '700 148px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#ffffff';
    eCtx.fillStyle = '#f8fafc';
    ctx.fillText('NSTD', width / 2, 435);
    eCtx.fillText('NSTD', width / 2, 435);

    ctx.font = '600 84px "Outfit", "Plus Jakarta Sans", sans-serif';
    eCtx.font = '600 84px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#f59e0b';
    eCtx.fillStyle = '#f59e0b';
    ctx.fillText('MEDIA SOLUSTION', width / 2, 570);
    eCtx.fillText('MEDIA SOLUSTION', width / 2, 570);

    // Subtle accent bar
    ctx.fillStyle = 'rgba(248, 250, 252, 0.35)';
    ctx.fillRect(width / 2 - 220, 650, 440, 4);
    eCtx.fillStyle = '#64748b';
    eCtx.fillRect(width / 2 - 220, 650, 440, 4);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, emissiveMap };
}

export function createGlassDecalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle frosted glass band
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(0, 140, canvas.width, 230);

  drawNstdEmblem(ctx, 210, 256, 150, 'rgba(255,255,255,0.92)', 'rgba(245, 158, 11, 0.95)');

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 84px "Outfit", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fillText('NSTD', 320, 224);

  ctx.font = '600 44px "Outfit", sans-serif';
  ctx.fillStyle = 'rgba(253, 224, 71, 0.92)';
  ctx.fillText('MEDIA SOLUSTION', 320, 298);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTotemSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#141923');
  grad.addColorStop(1, '#0e131b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Top amber crown stripe
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 512, 22);

  drawNstdEmblem(ctx, 256, 210, 200, '#ffffff', '#f59e0b');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 72px "Outfit", sans-serif';
  ctx.fillText('NSTD', 256, 395);

  ctx.fillStyle = '#f59e0b';
  ctx.font = '600 34px "Outfit", sans-serif';
  ctx.fillText('MEDIA SOLUSTION', 256, 455);

  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 520);
  ctx.lineTo(432, 520);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  const lines = [
    'MAIN RECEPTION',
    'CREATIVE WORKSPACE',
    'MEDIA STUDIO',
    'EXECUTIVE SUITE',
  ];
  lines.forEach((line, idx) => {
    ctx.fillText(line, 256, 610 + idx * 72);
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('MAIN ENTRANCE', 256, 945);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWoodSlatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark acoustic felt backing
  ctx.fillStyle = '#1b1613';
  ctx.fillRect(0, 0, 512, 512);

  const slatCount = 16;
  const slotW = 512 / slatCount;
  const slatW = slotW * 0.68;

  for (let i = 0; i < slatCount; i++) {
    const x = i * slotW + 2;
    const toneShift = ((i * 37) % 18) - 9;
    const r = Math.min(255, Math.max(0, 128 + toneShift));
    const g = Math.min(255, Math.max(0, 84 + Math.floor(toneShift * 0.7)));
    const b = Math.min(255, Math.max(0, 54 + Math.floor(toneShift * 0.5)));

    const grad = ctx.createLinearGradient(x, 0, x + slatW, 0);
    grad.addColorStop(0, `rgb(${r - 14}, ${g - 10}, ${b - 8})`);
    grad.addColorStop(0.5, `rgb(${r}, ${g}, ${b})`);
    grad.addColorStop(1, `rgb(${r - 18}, ${g - 14}, ${b - 10})`);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, slatW, 512);

    // Subtle vertical grain lines
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(x + slatW * 0.35, 0, 1.5, 512);
    ctx.fillStyle = 'rgba(255,220,180,0.06)';
    ctx.fillRect(x + slatW * 0.7, 0, 1, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTerrazzoFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e7e4de';
  ctx.fillRect(0, 0, 512, 512);

  // Tile joint grid
  ctx.strokeStyle = 'rgba(120, 115, 108, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Deterministic mineral flecks
  const flecks = ['#c8c2b8', '#a8a095', '#d4a373', '#8c857b', '#f4f2ee'];
  for (let i = 0; i < 420; i++) {
    const x = (i * 97 + (i % 7) * 23) % 512;
    const y = (i * 151 + (i % 5) * 41) % 512;
    const s = 1.2 + (i % 4) * 0.7;
    ctx.fillStyle = flecks[i % flecks.length];
    ctx.fillRect(x, y, s, s);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTimberFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b48a62';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 128;
    for (let c = -1; c < 3; c++) {
      const x = c * 256 + offset;
      const shade = ((r * 13 + c * 29) % 16) - 8;
      ctx.fillStyle = `rgb(${178 + shade}, ${136 + shade}, ${96 + shade})`;
      ctx.fillRect(x + 1, y + 1, 254, rowH - 2);
      ctx.fillStyle = 'rgba(70, 42, 20, 0.14)';
      ctx.fillRect(x, y, 256, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCarpetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#333b48';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven carpet tile checkers
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const isAlt = (r + c) % 2 === 0;
      ctx.fillStyle = isAlt ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(c * 128, r * 128, 128, 128);
    }
  }

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPlazaPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8b9098';
  ctx.fillRect(0, 0, 512, 512);

  for (let r = 0; r < 8; r++) {
    const y = r * 64;
    const offset = (r % 2) * 64;
    for (let c = -1; c < 5; c++) {
      const x = c * 128 + offset;
      const v = ((r * 17 + c * 31) % 16) - 8;
      ctx.fillStyle = `rgb(${144 + v}, ${149 + v}, ${156 + v})`;
      ctx.fillRect(x + 2, y + 2, 124, 60);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createMarbleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f4f2ee';
  ctx.fillRect(0, 0, 512, 512);

  // Elegant subtle stone veins
  ctx.strokeStyle = 'rgba(165, 155, 142, 0.25)';
  ctx.lineWidth = 2.5;
  for (let v = 0; v < 7; v++) {
    ctx.beginPath();
    let x = (v * 83) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < 512) {
      y += 42;
      x += Math.sin(y * 0.02 + v) * 24;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createScreenTexture(
  mode: 'presentation' | 'timeline' | 'reception',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 576);

  // Header bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 1024, 56);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 54, 1024, 3);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 22px "Outfit", sans-serif';
  ctx.fillText('NSTD MEDIA SOLUSTION', 28, 36);

  if (mode === 'presentation') {
    drawNstdEmblem(ctx, 210, 290, 190, '#ffffff', '#f59e0b');
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px "Outfit", sans-serif';
    ctx.fillText('2026 Creative Strategy', 360, 240);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Brand Production · Digital Campaign · Visual Identity', 360, 295);

    // Chart bars
    const bars = [140, 210, 175, 255, 290];
    bars.forEach((h, i) => {
      ctx.fillStyle = i === 4 ? '#f59e0b' : '#334155';
      ctx.fillRect(360 + i * 75, 480 - h * 0.45, 48, h * 0.45);
    });
  } else if (mode === 'timeline') {
    // Video/media NLE timeline
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(28, 82, 620, 320);
    drawNstdEmblem(ctx, 338, 242, 130, '#e2e8f0', '#f59e0b');

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(670, 82, 326, 320);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('COMP_01_MASTER.MP4', 690, 126);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(690, 160, 220, 12);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(690, 194, 260, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(690, 228, 175, 12);

    // Timeline tracks
    ctx.fillStyle = '#111827';
    ctx.fillRect(28, 422, 968, 130);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(48, 442, 290, 34);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(350, 442, 410, 34);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(48, 492, 620, 34);
  } else {
    // Reception front-desk schedule screen
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, 92, 952, 440);
    ctx.fillStyle = '#f59e0b';
    ctx.font = '600 28px "Outfit", sans-serif';
    ctx.fillText('SELAMAT DATANG · GUEST CHECK-IN', 72, 152);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('09:30  Meeting Klien — Ruang Rapat Utama', 72, 224);
    ctx.fillText('11:00  Produksi Video Brand — Studio Media', 72, 282);
    ctx.fillText('14:00  Review Kampanye Digital — Ruang Direktur', 72, 340);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Resepsionis Aktif · Lobi Utama NSTD MEDIA SOLUSTION', 72, 460);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCoffeeMenuTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1714';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle wood frame border
  ctx.strokeStyle = '#c29563';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 492);

  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 44px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NSTD COFFEE BAR · EMPLOYEE LOUNGE', 512, 78);

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 108);
  ctx.lineTo(944, 108);
  ctx.stroke();

  const leftItems = [
    ['Espresso Double', 'Free'],
    ['Caramel Macchiato', 'Free'],
    ['V60 Manual Brew', 'Free'],
    ['Iced Aren Latte', 'Free'],
  ];
  const rightItems = [
    ['Matcha Oat Latte', 'Free'],
    ['Artisan Croissant', 'Free'],
    ['Pain au Chocolat', 'Free'],
    ['Cold Brew Tonic', 'Free'],
  ];

  ctx.textAlign = 'left';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  leftItems.forEach(([name, tag], i) => {
    const y = 175 + i * 72;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(name, 95, y);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(tag, 410, y);
  });

  rightItems.forEach(([name, tag], i) => {
    const y = 175 + i * 72;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(name, 555, y);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(tag, 865, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createMusholaCarpetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich emerald-sage carpet base
  ctx.fillStyle = '#1e5c45';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle geometric diamond weave & golden prayer row (shaf) borders
  const rowW = 128;
  for (let col = 0; col < 4; col++) {
    const x = col * rowW;
    ctx.fillStyle = col % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(x, 0, rowW, 512);

    // Golden mihrab arch line per sajadah row
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 12, 0);
    ctx.lineTo(x + 12, 512);
    ctx.stroke();

    for (let r = 0; r < 4; r++) {
      const y = r * 128;
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 24, y + 114);
      ctx.lineTo(x + 24, y + 36);
      ctx.lineTo(x + 64, y + 16);
      ctx.lineTo(x + 104, y + 36);
      ctx.lineTo(x + 104, y + 114);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createGreenScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#15a34a';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle VFX motion tracking crosses (+)
  ctx.strokeStyle = 'rgba(220, 252, 231, 0.68)';
  ctx.lineWidth = 3;
  for (let gx = 128; gx < 1024; gx += 192) {
    for (let gy = 96; gy < 512; gy += 160) {
      ctx.beginPath();
      ctx.moveTo(gx - 12, gy);
      ctx.lineTo(gx + 12, gy);
      ctx.moveTo(gx, gy - 12);
      ctx.lineTo(gx, gy + 12);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createOnAirSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#ef4444';
  ctx.font = '700 72px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ON AIR', 256, 86);

  ctx.fillStyle = '#fca5a5';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('NSTD PRODUCTION SUITE', 256, 146);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

