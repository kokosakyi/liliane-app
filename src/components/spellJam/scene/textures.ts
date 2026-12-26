import * as THREE from 'three';
import { JumbotronState } from '../types/game';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createStudioFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
  grad.addColorStop(0, '#1f2b66');
  grad.addColorStop(0.45, '#131b47');
  grad.addColorStop(0.8, '#0c1130');
  grad.addColorStop(1, '#070a1f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Radial light rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 24; i++) {
    ctx.rotate((Math.PI * 2) / 24);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(167, 139, 250, 0.05)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -size * 0.48);
    ctx.lineTo(22, -size * 0.48);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Concentric neon rings
  const rings = [
    { r: 120, color: 'rgba(253, 224, 71, 0.55)', w: 6 },
    { r: 215, color: 'rgba(56, 189, 248, 0.5)', w: 5 },
    { r: 320, color: 'rgba(244, 114, 182, 0.42)', w: 6 },
    { r: 420, color: 'rgba(56, 189, 248, 0.35)', w: 4 },
    { r: 485, color: 'rgba(253, 224, 71, 0.65)', w: 8 },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.w;
    ctx.stroke();
  }

  // Sparkling star dots
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2;
    const rad = i % 2 === 0 ? 370 : 270;
    ctx.fillStyle = i % 3 === 0 ? '#fde047' : '#7dd3fc';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createWoodFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9c6230';
  ctx.fillRect(0, 0, size, size);

  const planks = 8;
  const ph = size / planks;
  const tones = ['#a86b36', '#945a2b', '#b5763e', '#8c5325', '#a36532'];
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(0, i * ph, size, ph - 2);
    ctx.fillStyle = 'rgba(50, 26, 10, 0.35)';
    ctx.fillRect(0, (i + 1) * ph - 2, size, 2);

    // Subtle grain streaks
    for (let g = 0; g < 6; g++) {
      ctx.fillStyle = g % 2 === 0 ? 'rgba(255, 224, 178, 0.08)' : 'rgba(62, 32, 10, 0.08)';
      ctx.fillRect(0, i * ph + g * (ph / 6), size, 2);
    }

    // Plank seam
    const seamX = ((i * 193) % (size - 80)) + 40;
    ctx.fillStyle = 'rgba(50, 26, 10, 0.32)';
    ctx.fillRect(seamX, i * ph, 2, ph);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createJumbotronCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  return canvas;
}

export function drawJumbotron(canvas: HTMLCanvasElement, state: JumbotronState): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;

  // Theme background
  if (state.mode === 'practice') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#1f4a3c');
    grad.addColorStop(1, '#15332a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Subtle chalk border
    ctx.strokeStyle = 'rgba(255, 250, 220, 0.35)';
    ctx.lineWidth = 8;
    roundRect(ctx, 20, 20, W - 40, H - 40, 26);
    ctx.stroke();
  } else if (state.mode === 'competition') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#2a0f26');
    grad.addColorStop(0.5, '#3b102f');
    grad.addColorStop(1, '#1c0819');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    roundRect(ctx, 18, 18, W - 36, H - 36, 28);
    ctx.stroke();
  } else {
    const grad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.65);
    grad.addColorStop(0, '#2c1e70');
    grad.addColorStop(0.6, '#15184c');
    grad.addColorStop(1, '#090b2a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Decorative rays
    ctx.save();
    ctx.translate(W / 2, H / 2);
    for (let i = 0; i < 16; i++) {
      ctx.rotate((Math.PI * 2) / 16);
      ctx.fillStyle =
        state.status === 'correct' || state.status === 'victory'
          ? 'rgba(253, 224, 71, 0.14)'
          : 'rgba(56, 189, 248, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-40, -520);
      ctx.lineTo(40, -520);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = state.accentColor || '#38bdf8';
    ctx.lineWidth = 10;
    roundRect(ctx, 16, 16, W - 32, H - 32, 28);
    ctx.stroke();
  }

  // Header badge
  ctx.save();
  ctx.fillStyle =
    state.status === 'correct' || state.status === 'victory'
      ? '#10b981'
      : state.status === 'wrong'
      ? '#e11d48'
      : '#f59e0b';
  roundRect(ctx, W / 2 - 220, 42, 440, 56, 28);
  ctx.fill();
  ctx.fillStyle = state.status === 'wrong' || state.status === 'correct' ? '#ffffff' : '#2a1200';
  ctx.font = 'bold 30px "Fredoka", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.headerText, W / 2, 71);
  ctx.restore();

  // Main center content: either giant title (menu) or glowing letter tiles!
  if (state.mode === 'menu' || state.wordLength === 0) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 104px "Fredoka", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 180, 0, 0.55)';
    ctx.shadowBlur = 24;
    ctx.fillText('SPELL-JAM 3D', W / 2, H / 2 + 8);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 34px "Nunito", "Segoe UI", sans-serif';
    ctx.fillText(state.subText || 'THE MAGICAL SPELLING SHOW!', W / 2, H / 2 + 98);
  } else {
    const count = state.wordLength;
    const maxW = W - 110;
    const gap = count > 10 ? 8 : 14;
    const tileW = Math.min(92, (maxW - gap * (count - 1)) / count);
    const tileH = Math.min(118, tileW * 1.24);
    const totalW = tileW * count + gap * (count - 1);
    const startX = (W - totalW) / 2;
    const startY = H / 2 - tileH / 2 + 12;

    const displayWord =
      state.status === 'peek' || state.status === 'correct' || state.status === 'wrong'
        ? (state.revealWord || state.typed).toUpperCase()
        : state.typed.toUpperCase();

    for (let i = 0; i < count; i++) {
      const x = startX + i * (tileW + gap);
      const char = displayWord[i] || '';
      const isHinted = state.revealedIndices.includes(i);

      if (state.status === 'correct' || state.status === 'victory') {
        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#a7f3d0';
      } else if (state.status === 'peek') {
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#e0f2fe';
      } else if (state.status === 'wrong') {
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#fecdd3';
      } else if (isHinted) {
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fef08a';
      } else if (char) {
        ctx.fillStyle = '#2563eb';
        ctx.strokeStyle = '#93c5fd';
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      }

      roundRect(ctx, x, startY, tileW, tileH, 16);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.stroke();

      if (char) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(tileH * 0.62)}px "Fredoka", "Trebuchet MS", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(char, x + tileW / 2, startY + tileH / 2 + 4);
      }
    }

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 30px "Nunito", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.subText, W / 2, H - 72);
  }

  // Optional corner prize pill
  if (state.prizeLabel) {
    ctx.fillStyle = '#fde047';
    roundRect(ctx, W - 255, 44, 210, 50, 25);
    ctx.fill();
    ctx.fillStyle = '#3a1d00';
    ctx.font = 'bold 26px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.prizeLabel, W - 150, 70);
  }
}

export function createPodiumScreenTexture(
  name: string,
  scoreLabel: string,
  isActive: boolean,
  accentColor: string,
  eliminated = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (eliminated) {
    grad.addColorStop(0, '#334155');
    grad.addColorStop(1, '#1e293b');
  } else if (isActive) {
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(1, '#f59e0b');
  } else {
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = isActive ? '#ffffff' : accentColor;
  ctx.lineWidth = 14;
  roundRect(ctx, 12, 12, 488, 232, 28);
  ctx.stroke();

  ctx.fillStyle = isActive ? '#2d1400' : '#f8fafc';
  ctx.font = 'bold 64px "Fredoka", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 10).toUpperCase(), 256, 98);

  // Replace yellow star emoji on bright yellow active podium with a bold dark-bronze star for crisp contrast!
  const formattedScore = isActive ? scoreLabel.replace('⭐', '★') : scoreLabel;
  ctx.fillStyle = isActive ? '#451a03' : '#fde047';
  ctx.font = 'bold 54px "Nunito", "Segoe UI Symbol", sans-serif';
  ctx.fillText(eliminated ? 'OUT' : formattedScore, 256, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMarqueeTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, '#4c0519');
  grad.addColorStop(0.5, '#881337');
  grad.addColorStop(1, '#3b0716');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 192);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 12;
  roundRect(ctx, 12, 12, 1000, 168, 26);
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 84px "Fredoka", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 18;
  ctx.fillText(text, 512, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
