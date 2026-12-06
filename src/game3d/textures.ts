import * as THREE from 'three';
import type { StageTheme } from './types';

export interface BiomeTexturePair {
  top: THREE.CanvasTexture;
  cliff: THREE.CanvasTexture;
  flow: THREE.CanvasTexture;
}

export interface ProceduralTextureSet {
  grassTop: THREE.CanvasTexture;
  cliffStone: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  brick: THREE.CanvasTexture;
  questionBlock: THREE.CanvasTexture;
  usedBlock: THREE.CanvasTexture;
  conveyorBelt: THREE.CanvasTexture;
  waterfall: THREE.CanvasTexture;
  lavafall: THREE.CanvasTexture;
  biomes: Record<StageTheme, BiomeTexturePair>;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to create 2D context for texture.');
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createTurfTexture(
  base: string,
  shades: [string, string, string],
  flecks: [string, string, string] | null,
  aniso: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 450; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = shades[i % 3];
    ctx.fillRect(x, y, 6 + (i % 5), 4 + (i % 4));
  }
  if (flecks) {
    for (let i = 0; i < 26; i++) {
      const fx = ((i * 97 + 17) % 244) + 6;
      const fy = ((i * 59 + 29) % 244) + 6;
      ctx.fillStyle = flecks[i % flecks.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(c, aniso, 2, 2);
}

function createCliffTexture(
  mortar: string,
  tones: [string, string, string],
  highlight: string,
  aniso: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, 256, 256);
  const rows = 6;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const shift = (r % 2) * (cw * 0.5);
    for (let cIdx = -1; cIdx <= cols; cIdx++) {
      const bx = cIdx * cw + shift + 3;
      const by = r * rh + 3;
      const shade = (r * 7 + cIdx * 13) % 3;
      ctx.fillStyle = tones[shade];
      ctx.fillRect(bx, by, cw - 6, rh - 6);
      ctx.fillStyle = highlight;
      ctx.fillRect(bx, by, cw - 6, 4);
    }
  }
  return finalizeTexture(c, aniso, 2, 1);
}

function createFlowTexture(
  stops: [string, string, string],
  streakColor: string,
  aniso: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 256);
  const grad = ctx.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.5, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = streakColor;
  for (let i = 0; i < 24; i++) {
    const x = (i * 29) % 120;
    const y = (i * 53) % 240;
    ctx.fillRect(x, y, 6, 36);
  }
  return finalizeTexture(c, aniso, 1, 2);
}

interface BiomeSpec {
  topBase: string;
  topShades: [string, string, string];
  topFlecks: [string, string, string];
  cliffMortar: string;
  cliffTones: [string, string, string];
  cliffHighlight: string;
  flowStops: [string, string, string];
  flowStreak: string;
}

const BIOME_SPECS: Record<StageTheme, BiomeSpec> = {
  meadow: {
    topBase: '#4fb82d',
    topShades: ['#67d13d', '#3e9c22', '#80de4c'],
    topFlecks: ['#fef08a', '#f472b6', '#ffffff'],
    cliffMortar: '#7b5438',
    cliffTones: ['#9c6e4b', '#8a5f3e', '#b2825a'],
    cliffHighlight: 'rgba(255,245,220,0.14)',
    flowStops: ['#38bdf8', '#7dd3fc', '#0284c7'],
    flowStreak: 'rgba(255,255,255,0.55)',
  },
  bamboo: {
    topBase: '#15803d',
    topShades: ['#22c55e', '#166534', '#4ade80'],
    topFlecks: ['#bbf7d0', '#fef08a', '#86efac'],
    cliffMortar: '#3f4f3c',
    cliffTones: ['#576853', '#495a46', '#6b7d65'],
    cliffHighlight: 'rgba(220,252,231,0.18)',
    flowStops: ['#34d399', '#a7f3d0', '#059669'],
    flowStreak: 'rgba(255,255,255,0.55)',
  },
  coral: {
    topBase: '#0d9488',
    topShades: ['#2dd4bf', '#14b8a6', '#5eead4'],
    topFlecks: ['#fda4af', '#fef08a', '#f0fdfa'],
    cliffMortar: '#164e63',
    cliffTones: ['#0e7490', '#155e75', '#0891b2'],
    cliffHighlight: 'rgba(204,251,241,0.22)',
    flowStops: ['#22d3ee', '#cffafe', '#06b6d4'],
    flowStreak: 'rgba(255,255,255,0.65)',
  },
  sunset: {
    topBase: '#d97706',
    topShades: ['#f59e0b', '#b45309', '#fbbf24'],
    topFlecks: ['#fef3c7', '#fb7185', '#fde68a'],
    cliffMortar: '#7c2d12',
    cliffTones: ['#c2410c', '#9a3412', '#ea580c'],
    cliffHighlight: 'rgba(255,237,213,0.16)',
    flowStops: ['#f59e0b', '#fde68a', '#d97706'],
    flowStreak: 'rgba(255,255,255,0.5)',
  },
  frost: {
    topBase: '#e0f2fe',
    topShades: ['#bae6fd', '#f8fafc', '#7dd3fc'],
    topFlecks: ['#ffffff', '#38bdf8', '#e0f2fe'],
    cliffMortar: '#1e3a8a',
    cliffTones: ['#0284c7', '#0369a1', '#38bdf8'],
    cliffHighlight: 'rgba(224,242,254,0.28)',
    flowStops: ['#67e8f9', '#e0f2fe', '#0ea5e9'],
    flowStreak: 'rgba(255,255,255,0.7)',
  },
  clockwork: {
    topBase: '#92400e',
    topShades: ['#b45309', '#78350f', '#d97706'],
    topFlecks: ['#fde047', '#cbd5e1', '#fbbf24'],
    cliffMortar: '#292524',
    cliffTones: ['#57534e', '#44403c', '#78716c'],
    cliffHighlight: 'rgba(253,224,71,0.2)',
    flowStops: ['#ea580c', '#fcd34d', '#9a3412'],
    flowStreak: 'rgba(254,240,138,0.55)',
  },
  jungle: {
    topBase: '#065f46',
    topShades: ['#047857', '#064e3b', '#10b981'],
    topFlecks: ['#fde047', '#f43f5e', '#6ee7b7'],
    cliffMortar: '#3f3f46',
    cliffTones: ['#52525b', '#4d7c0f', '#3f6212'],
    cliffHighlight: 'rgba(167,243,208,0.18)',
    flowStops: ['#10b981', '#a7f3d0', '#047857'],
    flowStreak: 'rgba(255,255,255,0.55)',
  },
  storm: {
    topBase: '#334155',
    topShades: ['#475569', '#1e293b', '#64748b'],
    topFlecks: ['#38bdf8', '#bae6fd', '#fde047'],
    cliffMortar: '#0f172a',
    cliffTones: ['#1e293b', '#334155', '#0f172a'],
    cliffHighlight: 'rgba(56,189,248,0.28)',
    flowStops: ['#0ea5e9', '#e0f2fe', '#0284c7'],
    flowStreak: 'rgba(255,255,255,0.72)',
  },
  volcanic: {
    topBase: '#27272a',
    topShades: ['#3f3f46', '#18181b', '#52525b'],
    topFlecks: ['#f97316', '#ef4444', '#fbbf24'],
    cliffMortar: '#9a3412',
    cliffTones: ['#27272a', '#1c1917', '#44403c'],
    cliffHighlight: 'rgba(251,146,60,0.25)',
    flowStops: ['#dc2626', '#fb923c', '#991b1b'],
    flowStreak: 'rgba(254,240,138,0.65)',
  },
  crystal: {
    topBase: '#581c87',
    topShades: ['#7e22ce', '#3b0764', '#a855f7'],
    topFlecks: ['#f0abfc', '#67e8f9', '#fae8ff'],
    cliffMortar: '#2e1065',
    cliffTones: ['#4c1d95', '#5b21b6', '#6d28d9'],
    cliffHighlight: 'rgba(240,171,252,0.25)',
    flowStops: ['#d946ef', '#fae8ff', '#9333ea'],
    flowStreak: 'rgba(255,255,255,0.65)',
  },
  cyber: {
    topBase: '#0f172a',
    topShades: ['#1e293b', '#020617', '#083344'],
    topFlecks: ['#22d3ee', '#f43f5e', '#38bdf8'],
    cliffMortar: '#0891b2',
    cliffTones: ['#0f172a', '#1e293b', '#164e63'],
    cliffHighlight: 'rgba(34,211,238,0.34)',
    flowStops: ['#06b6d4', '#cffafe', '#0284c7'],
    flowStreak: 'rgba(255,255,255,0.72)',
  },
  solar: {
    topBase: '#f59e0b',
    topShades: ['#fbbf24', '#d97706', '#fde047'],
    topFlecks: ['#ffffff', '#fef08a', '#fb923c'],
    cliffMortar: '#92400e',
    cliffTones: ['#b45309', '#d97706', '#78350f'],
    cliffHighlight: 'rgba(255,255,255,0.28)',
    flowStops: ['#fde047', '#ffffff', '#f97316'],
    flowStreak: 'rgba(255,255,255,0.7)',
  },
  twilight: {
    topBase: '#4c1d95',
    topShades: ['#6d28d9', '#3b0764', '#7c3aed'],
    topFlecks: ['#c4b5fd', '#f0abfc', '#38bdf8'],
    cliffMortar: '#1e1b4b',
    cliffTones: ['#312e81', '#3730a3', '#4338ca'],
    cliffHighlight: 'rgba(196,181,253,0.2)',
    flowStops: ['#8b5cf6', '#38bdf8', '#4c1d95'],
    flowStreak: 'rgba(224,231,255,0.65)',
  },
  abyss: {
    topBase: '#18181b',
    topShades: ['#27272a', '#09090b', '#3f3f46'],
    topFlecks: ['#a855f7', '#ec4899', '#818cf8'],
    cliffMortar: '#581c87',
    cliffTones: ['#18181b', '#27272a', '#09090b'],
    cliffHighlight: 'rgba(168,85,247,0.26)',
    flowStops: ['#6b21a8', '#e879f9', '#3b0764'],
    flowStreak: 'rgba(243,232,255,0.6)',
  },
  aurora: {
    topBase: '#0f766e',
    topShades: ['#14b8a6', '#115e59', '#2dd4bf'],
    topFlecks: ['#e879f9', '#67e8f9', '#fde047'],
    cliffMortar: '#1e1b4b',
    cliffTones: ['#0f172a', '#134e4a', '#312e81'],
    cliffHighlight: 'rgba(45,212,191,0.3)',
    flowStops: ['#2dd4bf', '#e879f9', '#38bdf8'],
    flowStreak: 'rgba(255,255,255,0.72)',
  },
  cosmic: {
    topBase: '#0f172a',
    topShades: ['#1e293b', '#020617', '#312e81'],
    topFlecks: ['#fde047', '#38bdf8', '#e879f9'],
    cliffMortar: '#3b0764',
    cliffTones: ['#1e1b4b', '#0f172a', '#4c1d95'],
    cliffHighlight: 'rgba(56,189,248,0.25)',
    flowStops: ['#8b5cf6', '#38bdf8', '#4c1d95'],
    flowStreak: 'rgba(224,231,255,0.65)',
  },
};

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  const biomes = {} as Record<StageTheme, BiomeTexturePair>;
  const disposableTextures: THREE.CanvasTexture[] = [];

  (Object.keys(BIOME_SPECS) as StageTheme[]).forEach((theme) => {
    const spec = BIOME_SPECS[theme];
    const top = createTurfTexture(spec.topBase, spec.topShades, spec.topFlecks, aniso);
    const cliff = createCliffTexture(
      spec.cliffMortar,
      spec.cliffTones,
      spec.cliffHighlight,
      aniso
    );
    const flow = createFlowTexture(spec.flowStops, spec.flowStreak, aniso);
    biomes[theme] = { top, cliff, flow };
    disposableTextures.push(top, cliff, flow);
  });

  // Warm wood planks (bridges & crates)
  const [woodC, woodCtx] = makeCanvas(256, 256);
  woodCtx.fillStyle = '#8b5328';
  woodCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6; i++) {
    const y = i * 42;
    woodCtx.fillStyle = i % 2 === 0 ? '#a96733' : '#9b5c2b';
    woodCtx.fillRect(0, y + 2, 256, 38);
    woodCtx.fillStyle = '#5c3314';
    woodCtx.fillRect(0, y, 256, 3);
    woodCtx.fillStyle = 'rgba(255,220,170,0.12)';
    woodCtx.fillRect(10, y + 12, 190, 3);
  }
  const woodPlank = finalizeTexture(woodC, aniso, 1, 1);

  // Classic brick block texture
  const [brickC, brickCtx] = makeCanvas(256, 256);
  brickCtx.fillStyle = '#5c2b16';
  brickCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) {
    const offset = (r % 2) * 32;
    for (let c = -1; c < 4; c++) {
      const x = c * 64 + offset + 3;
      const y = r * 64 + 3;
      brickCtx.fillStyle = '#b4532a';
      brickCtx.fillRect(x, y, 58, 58);
      brickCtx.fillStyle = '#d97742';
      brickCtx.fillRect(x, y, 58, 6);
    }
  }
  const brick = finalizeTexture(brickC, aniso, 1, 1);

  // Golden Question Block "?" texture
  const [qC, qCtx] = makeCanvas(256, 256);
  qCtx.fillStyle = '#f59e0b';
  qCtx.fillRect(0, 0, 256, 256);
  qCtx.strokeStyle = '#92400e';
  qCtx.lineWidth = 14;
  qCtx.strokeRect(7, 7, 242, 242);
  qCtx.fillStyle = '#fef3c7';
  qCtx.fillRect(18, 18, 14, 14);
  qCtx.fillRect(224, 18, 14, 14);
  qCtx.fillRect(18, 224, 14, 14);
  qCtx.fillRect(224, 224, 14, 14);
  qCtx.font = 'bold 165px Outfit, sans-serif';
  qCtx.textAlign = 'center';
  qCtx.textBaseline = 'middle';
  qCtx.fillStyle = '#78350f';
  qCtx.fillText('?', 134, 142);
  qCtx.fillStyle = '#ffffff';
  qCtx.fillText('?', 126, 134);
  const questionBlock = finalizeTexture(qC, aniso, 1, 1);

  // Used Mystery Block
  const [uC, uCtx] = makeCanvas(256, 256);
  uCtx.fillStyle = '#64748b';
  uCtx.fillRect(0, 0, 256, 256);
  uCtx.strokeStyle = '#334155';
  uCtx.lineWidth = 14;
  uCtx.strokeRect(7, 7, 242, 242);
  const usedBlock = finalizeTexture(uC, aniso, 1, 1);

  // Conveyor Belt Chevron Tread
  const [cvC, cvCtx] = makeCanvas(256, 256);
  cvCtx.fillStyle = '#1e293b';
  cvCtx.fillRect(0, 0, 256, 256);
  cvCtx.strokeStyle = '#f59e0b';
  cvCtx.lineWidth = 14;
  for (let y = -64; y < 320; y += 64) {
    cvCtx.beginPath();
    cvCtx.moveTo(28, y + 36);
    cvCtx.lineTo(128, y);
    cvCtx.lineTo(228, y + 36);
    cvCtx.stroke();
  }
  const conveyorBelt = finalizeTexture(cvC, aniso, 1, 2);

  disposableTextures.push(woodPlank, brick, questionBlock, usedBlock, conveyorBelt);

  return {
    grassTop: biomes.meadow.top,
    cliffStone: biomes.meadow.cliff,
    woodPlank,
    brick,
    questionBlock,
    usedBlock,
    conveyorBelt,
    waterfall: biomes.meadow.flow,
    lavafall: biomes.volcanic.flow,
    biomes,
    dispose: () => {
      disposableTextures.forEach((tex) => tex.dispose());
    },
  };
}
