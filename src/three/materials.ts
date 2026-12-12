import * as THREE from 'three';

type FabricKind = 'velvet' | 'linen' | 'boucle' | 'leather' | 'wool';

interface FabricTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const fabricTextureCache = new Map<FabricKind, FabricTexturePair>();

function detectFabricKind(fabricName: string): FabricKind {
  const f = fabricName.toLowerCase();
  if (f.includes('cuero')) return 'leather';
  if (f.includes('terciopelo')) return 'velvet';
  if (f.includes('bouclé') || f.includes('boucle')) return 'boucle';
  if (f.includes('lino')) return 'linen';
  return 'wool';
}

function makePrng(seedInit: number) {
  let seed = seedInit;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function getFabricTextures(kind: FabricKind): FabricTexturePair {
  const existing = fabricTextureCache.get(kind);
  if (existing) return existing;

  const size = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base neutral light gray/white for diffuse multiplication, 50% gray for bump
  dCtx.fillStyle = '#F7F7F7';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (kind === 'linen') {
    const rand = makePrng(2025);
    // Warm multi-tone slubbed Belgian linen weave
    for (let y = 0; y < size; y += 3) {
      const shade = rand();
      dCtx.fillStyle =
        shade > 0.55
          ? 'rgba(255,255,255,0.22)'
          : shade > 0.25
            ? 'rgba(218,214,206,0.24)'
            : 'rgba(185,178,168,0.20)';
      dCtx.fillRect(0, y, size, 1.5);

      bCtx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.18)';
      bCtx.fillRect(0, y, size, 1.5);
    }
    for (let x = 0; x < size; x += 3) {
      const shade = rand();
      dCtx.fillStyle =
        shade > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(195,188,176,0.22)';
      dCtx.fillRect(x, 0, 1.5, size);

      bCtx.fillStyle = x % 6 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.16)';
      bCtx.fillRect(x, 0, 1.5, size);
    }
    // Subtle slub threads
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 8 + rand() * 24;
      dCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(175,168,156,0.16)';
      dCtx.fillRect(x, y, len, 1.2);
    }
  } else if (kind === 'boucle') {
    const rand = makePrng(4242);
    // Dense organic looped pebble yarn
    for (let i = 0; i < 5200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.6 + rand() * 3.1;
      const light = rand() > 0.45;

      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.strokeStyle = light ? 'rgba(255,255,255,0.34)' : 'rgba(198,192,182,0.28)';
      dCtx.lineWidth = 1.5;
      dCtx.stroke();

      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.strokeStyle = light ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.34)';
      bCtx.lineWidth = 1.4;
      bCtx.stroke();
    }
  } else if (kind === 'leather') {
    const rand = makePrng(1337);
    // Subtle organic tonal patina clouds
    for (let i = 0; i < 64; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 32 + rand() * 76;
      const g = dCtx.createRadialGradient(x, y, 2, x, y, rad);
      const tone = rand() > 0.5 ? 'rgba(255,250,242,0.10)' : 'rgba(182,164,148,0.11)';
      g.addColorStop(0, tone);
      g.addColorStop(1, 'rgba(247,247,247,0)');
      dCtx.fillStyle = g;
      dCtx.fillRect(0, 0, size, size);
    }
    // Fine natural full-grain leather pebbles + micro creases
    for (let i = 0; i < 5800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 1.6;
      const light = rand() > 0.5;
      dCtx.fillStyle = light ? 'rgba(255,255,255,0.08)' : 'rgba(170,150,136,0.11)';
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.fill();

      bCtx.fillStyle = light ? 'rgba(255,255,255,0.19)' : 'rgba(0,0,0,0.19)';
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  } else if (kind === 'velvet') {
    const rand = makePrng(777);
    // Subtle brushed directional velvet pile shading
    for (let i = 0; i < 40; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 40 + rand() * 88;
      const g = dCtx.createRadialGradient(x, y, 4, x, y, rad);
      g.addColorStop(0, rand() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(210,210,210,0.09)');
      g.addColorStop(1, 'rgba(247,247,247,0)');
      dCtx.fillStyle = g;
      dCtx.fillRect(0, 0, size, size);
    }
    for (let i = 0; i < 6500; i++) {
      const x = rand() * size;
      const y = rand() * size;
      bCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
      bCtx.fillRect(x, y, 2.2, 1.2);
    }
  } else {
    const rand = makePrng(9001);
    // Heathered wool / diagonal twill weave
    for (let i = -size; i < size * 2; i += 5) {
      dCtx.strokeStyle = 'rgba(255,255,255,0.12)';
      dCtx.lineWidth = 1.6;
      dCtx.beginPath();
      dCtx.moveTo(i, 0);
      dCtx.lineTo(i + size, size);
      dCtx.stroke();

      dCtx.strokeStyle = 'rgba(186,186,188,0.16)';
      dCtx.beginPath();
      dCtx.moveTo(i + 2.5, 0);
      dCtx.lineTo(i + 2.5 + size, size);
      dCtx.stroke();

      bCtx.strokeStyle = 'rgba(255,255,255,0.18)';
      bCtx.lineWidth = 1.8;
      bCtx.beginPath();
      bCtx.moveTo(i, 0);
      bCtx.lineTo(i + size, size);
      bCtx.stroke();

      bCtx.strokeStyle = 'rgba(0,0,0,0.15)';
      bCtx.beginPath();
      bCtx.moveTo(i + 2.5, 0);
      bCtx.lineTo(i + 2.5 + size, size);
      bCtx.stroke();
    }
    // Fine melange flecks
    for (let i = 0; i < 3800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      dCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(165,165,170,0.16)';
      dCtx.fillRect(x, y, 1.8, 1.8);
    }
  }

  const repeat = kind === 'boucle' ? 5.5 : kind === 'linen' ? 4.5 : 4;

  const map = new THREE.CanvasTexture(diffCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);

  const pair = { map, bumpMap };
  fabricTextureCache.set(kind, pair);
  return pair;
}

export function createUpholsteryMaterial(
  hex: string,
  fabricName: string
): THREE.MeshPhysicalMaterial {
  const kind = detectFabricKind(fabricName);
  const baseColor = new THREE.Color(hex);
  const { map, bumpMap } = getFabricTextures(kind);

  if (kind === 'leather') {
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      map,
      roughness: 0.34,
      metalness: 0.03,
      clearcoat: 0.28,
      clearcoatRoughness: 0.34,
      bumpMap,
      bumpScale: 0.0045,
    });
  }

  if (kind === 'velvet') {
    const sheenColor = baseColor.clone().lerp(new THREE.Color('#FFFFFF'), 0.16);
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      map,
      roughness: 0.7,
      metalness: 0.0,
      sheen: 0.56,
      sheenRoughness: 0.44,
      sheenColor,
      bumpMap,
      bumpScale: 0.0032,
    });
  }

  if (kind === 'boucle') {
    const sheenColor = baseColor.clone().lerp(new THREE.Color('#FFFBF3'), 0.28);
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      map,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.38,
      sheenRoughness: 0.78,
      sheenColor,
      bumpMap,
      bumpScale: 0.015,
    });
  }

  if (kind === 'linen') {
    const sheenColor = baseColor.clone().lerp(new THREE.Color('#FAF6EE'), 0.22);
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      map,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.28,
      sheenRoughness: 0.72,
      sheenColor,
      bumpMap,
      bumpScale: 0.0075,
    });
  }

  const sheenColor = baseColor.clone().lerp(new THREE.Color('#F2EFEA'), 0.24);
  return new THREE.MeshPhysicalMaterial({
    color: baseColor,
    map,
    roughness: 0.84,
    metalness: 0.0,
    sheen: 0.32,
    sheenRoughness: 0.66,
    sheenColor,
    bumpMap,
    bumpScale: 0.0065,
  });
}

/**
 * Tailored French piping / welting cord material so cushion seams pop crisply.
 */
export function createPipingMaterial(
  hex: string,
  fabricName: string
): THREE.MeshPhysicalMaterial {
  const kind = detectFabricKind(fabricName);
  const seamColor = new THREE.Color(hex).lerp(new THREE.Color('#120E0B'), 0.22);
  const { bumpMap } = getFabricTextures(kind);

  if (kind === 'leather') {
    return new THREE.MeshPhysicalMaterial({
      color: seamColor,
      roughness: 0.3,
      metalness: 0.04,
      clearcoat: 0.34,
      clearcoatRoughness: 0.3,
      bumpMap,
      bumpScale: 0.003,
    });
  }

  return new THREE.MeshPhysicalMaterial({
    color: seamColor,
    roughness: kind === 'velvet' ? 0.58 : 0.8,
    metalness: 0.0,
    sheen: kind === 'velvet' ? 0.75 : 0.25,
    sheenRoughness: 0.45,
    sheenColor: seamColor.clone().lerp(new THREE.Color('#FFFFFF'), 0.25),
    bumpMap,
    bumpScale: 0.004,
  });
}

export function createSaddleLeatherMaterial(hex = '#8D4C29'): THREE.MeshPhysicalMaterial {
  const { map, bumpMap } = getFabricTextures('leather');
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    map,
    roughness: 0.4,
    metalness: 0.04,
    clearcoat: 0.2,
    clearcoatRoughness: 0.42,
    bumpMap,
    bumpScale: 0.004,
    side: THREE.DoubleSide,
  });
}

let patchworkTextureCache: THREE.CanvasTexture | null = null;

function getPatchworkTexture(): THREE.CanvasTexture {
  if (patchworkTextureCache) return patchworkTextureCache;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const palette = [
    '#1F2024', // charcoal black
    '#C92E28', // crimson red
    '#DF6227', // burnt orange
    '#EDE3CC', // warm cream
    '#52545A', // medium grey
    '#8B5836', // camel suede
    '#5C311F', // dark cognac
    '#1A1A1D', // jet black
    '#D59D6A', // light tan
  ];

  const cols = 6;
  const rows = 4;
  const cellW = size / cols;
  const cellH = size / rows;
  const rand = makePrng(8881);

  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(0, 0, size, size);

  for (let r = -1; r <= rows + 1; r++) {
    for (let c = -1; c <= cols + 1; c++) {
      const cx = (c + (r % 2 === 0 ? 0 : 0.5)) * cellW;
      const cy = r * cellH;
      const color = palette[(Math.abs(r * 5 + c * 3) + Math.floor(rand() * 3)) % palette.length];

      ctx.beginPath();
      ctx.moveTo(cx, cy - cellH * 0.52);
      ctx.lineTo(cx + cellW * 0.52, cy);
      ctx.lineTo(cx, cy + cellH * 0.52);
      ctx.lineTo(cx - cellW * 0.52, cy);
      ctx.closePath();

      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(18, 14, 12, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }

  // Subtle stitched seam dash overlay
  ctx.strokeStyle = 'rgba(255, 245, 232, 0.14)';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  for (let y = 0; y <= size; y += cellH / 2) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  patchworkTextureCache = tex;
  return tex;
}

export function createPatchworkLeatherMaterial(): THREE.MeshPhysicalMaterial {
  const { bumpMap } = getFabricTextures('leather');
  const map = getPatchworkTexture();
  return new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.28,
    clearcoatRoughness: 0.34,
    bumpMap,
    bumpScale: 0.0045,
  });
}

export function createTurquoisePipingMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1F8E9B'),
    roughness: 0.35,
    metalness: 0.05,
    clearcoat: 0.3,
    clearcoatRoughness: 0.32,
  });
}

function createWoodTextures(
  baseHex: string,
  grainHex: string,
  highlightHex: string
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const ctx = diffCanvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = makePrng(5150);
  for (let i = 0; i < 88; i++) {
    const y = (i / 88) * size;
    const isHighlight = i % 5 === 0;
    const wave = (rand() - 0.5) * 10;

    ctx.strokeStyle = isHighlight ? highlightHex : grainHex;
    ctx.lineWidth = 0.9 + (i % 3) * 0.85;
    ctx.globalAlpha = isHighlight ? 0.14 : 0.18 + (i % 4) * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, size, y);
    ctx.stroke();

    bCtx.strokeStyle = isHighlight ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.22)';
    bCtx.lineWidth = ctx.lineWidth;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(170, y + wave, 340, y - wave, size, y);
    bCtx.stroke();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(diffCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

export interface AccentMaterials {
  walnut: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  pine: THREE.MeshStandardMaterial;
  castano: THREE.MeshStandardMaterial;
  mahogany: THREE.MeshStandardMaterial;
  espressoWood: THREE.MeshStandardMaterial;
  matteBlackSteel: THREE.MeshStandardMaterial;
  brushedBrass: THREE.MeshStandardMaterial;
  darkPlinth: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createAccentMaterials(): AccentMaterials {
  const walnutTextures = createWoodTextures('#5A3A25', '#2E1B0F', '#785036');
  const oakTextures = createWoodTextures('#BE9160', '#8F6439', '#D6AD7E');
  const pineTextures = createWoodTextures('#CE9E68', '#A57542', '#DFB684');
  const castanoTextures = createWoodTextures('#7A4324', '#4A2410', '#965A35');
  const mahoganyTextures = createWoodTextures('#541B14', '#2D0A06', '#6D2920');

  const walnut = new THREE.MeshStandardMaterial({
    map: walnutTextures.map,
    bumpMap: walnutTextures.bumpMap,
    bumpScale: 0.0028,
    roughness: 0.4,
    metalness: 0.05,
  });

  const oak = new THREE.MeshStandardMaterial({
    map: oakTextures.map,
    bumpMap: oakTextures.bumpMap,
    bumpScale: 0.0032,
    roughness: 0.54,
    metalness: 0.03,
  });

  const pine = new THREE.MeshStandardMaterial({
    map: pineTextures.map,
    bumpMap: pineTextures.bumpMap,
    bumpScale: 0.003,
    roughness: 0.48,
    metalness: 0.03,
  });

  const castano = new THREE.MeshStandardMaterial({
    map: castanoTextures.map,
    bumpMap: castanoTextures.bumpMap,
    bumpScale: 0.0032,
    roughness: 0.36,
    metalness: 0.05,
  });

  const mahogany = new THREE.MeshStandardMaterial({
    map: mahoganyTextures.map,
    bumpMap: mahoganyTextures.bumpMap,
    bumpScale: 0.0022,
    roughness: 0.24,
    metalness: 0.08,
  });

  const espressoWood = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#241710'),
    roughness: 0.38,
    metalness: 0.06,
  });

  const matteBlackSteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#202124'),
    roughness: 0.36,
    metalness: 0.78,
  });

  const brushedBrass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#BFA065'),
    roughness: 0.28,
    metalness: 0.86,
  });

  const darkPlinth = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#181614'),
    roughness: 0.74,
    metalness: 0.1,
  });

  return {
    walnut,
    oak,
    pine,
    castano,
    mahogany,
    espressoWood,
    matteBlackSteel,
    brushedBrass,
    darkPlinth,
    dispose: () => {
      walnutTextures.map.dispose();
      walnutTextures.bumpMap.dispose();
      oakTextures.map.dispose();
      oakTextures.bumpMap.dispose();
      pineTextures.map.dispose();
      pineTextures.bumpMap.dispose();
      castanoTextures.map.dispose();
      castanoTextures.bumpMap.dispose();
      mahoganyTextures.map.dispose();
      mahoganyTextures.bumpMap.dispose();
      walnut.dispose();
      oak.dispose();
      pine.dispose();
      castano.dispose();
      mahogany.dispose();
      espressoWood.dispose();
      matteBlackSteel.dispose();
      brushedBrass.dispose();
      darkPlinth.dispose();
    },
  };
}
