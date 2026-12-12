import * as THREE from 'three';

type FabricKind = 'velvet' | 'linen' | 'boucle' | 'leather' | 'wool';

const bumpTextureCache = new Map<FabricKind, THREE.CanvasTexture>();

function detectFabricKind(fabricName: string): FabricKind {
  const f = fabricName.toLowerCase();
  if (f.includes('cuero')) return 'leather';
  if (f.includes('terciopelo')) return 'velvet';
  if (f.includes('bouclé') || f.includes('boucle')) return 'boucle';
  if (f.includes('lino')) return 'linen';
  return 'wool';
}

function getFabricBumpTexture(kind: FabricKind): THREE.CanvasTexture {
  const existing = bumpTextureCache.get(kind);
  if (existing) return existing;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  if (kind === 'linen') {
    // Woven cross-hatch Belgian linen grain
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, 0, 2, size);
    }
  } else if (kind === 'boucle') {
    // Organic looped pebble yarn
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.6 + rand() * 2.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = rand() > 0.45 ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  } else if (kind === 'leather') {
    // Fine natural full-grain leather pebbles
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 3200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 1.4;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'velvet') {
    // Fine directional micro-pile
    let seed = 777;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 3000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, y, 2, 1);
    }
  } else {
    // Diagonal technical wool / twill weave
    for (let i = -size; i < size * 2; i += 6) {
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.moveTo(i + 3, 0);
      ctx.lineTo(i + 3 + size, size);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(kind === 'boucle' ? 5 : 4, kind === 'boucle' ? 5 : 4);
  bumpTextureCache.set(kind, texture);
  return texture;
}

export function createUpholsteryMaterial(
  hex: string,
  fabricName: string
): THREE.MeshPhysicalMaterial {
  const kind = detectFabricKind(fabricName);
  const baseColor = new THREE.Color(hex);
  const bumpMap = getFabricBumpTexture(kind);

  if (kind === 'leather') {
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.22,
      clearcoatRoughness: 0.38,
      bumpMap,
      bumpScale: 0.004,
    });
  }

  if (kind === 'velvet') {
    const sheenColor = baseColor.clone().lerp(new THREE.Color('#FFFFFF'), 0.32);
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.72,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.42,
      sheenColor,
      bumpMap,
      bumpScale: 0.0025,
    });
  }

  if (kind === 'boucle') {
    const sheenColor = baseColor.clone().lerp(new THREE.Color('#FFFBF3'), 0.25);
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.78,
      sheenColor,
      bumpMap,
      bumpScale: 0.011,
    });
  }

  if (kind === 'linen') {
    const sheenColor = baseColor.clone().lerp(new THREE.Color('#FAF6EE'), 0.2);
    return new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.25,
      sheenRoughness: 0.75,
      sheenColor,
      bumpMap,
      bumpScale: 0.006,
    });
  }

  // Technical wool / pet-friendly weave
  const sheenColor = baseColor.clone().lerp(new THREE.Color('#F2EFEA'), 0.22);
  return new THREE.MeshPhysicalMaterial({
    color: baseColor,
    roughness: 0.84,
    metalness: 0.0,
    sheen: 0.3,
    sheenRoughness: 0.68,
    sheenColor,
    bumpMap,
    bumpScale: 0.0055,
  });
}

function createWoodTexture(baseHex: string, grainHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = grainHex;
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * 256;
    ctx.lineWidth = 1 + (i % 3);
    ctx.globalAlpha = 0.22 + (i % 4) * 0.07;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + ((i % 5) - 2) * 4, 170, y - ((i % 5) - 2) * 4, 256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export interface AccentMaterials {
  walnut: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  matteBlackSteel: THREE.MeshStandardMaterial;
  brushedBrass: THREE.MeshStandardMaterial;
  darkPlinth: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createAccentMaterials(): AccentMaterials {
  const walnutTex = createWoodTexture('#4B3121', '#2B190E');
  const oakTex = createWoodTexture('#B68A5C', '#8F653B');

  const walnut = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.42,
    metalness: 0.06,
  });

  const oak = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughness: 0.56,
    metalness: 0.03,
  });

  const matteBlackSteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#222325'),
    roughness: 0.38,
    metalness: 0.75,
  });

  const brushedBrass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B6935A'),
    roughness: 0.26,
    metalness: 0.88,
  });

  const darkPlinth = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1B1917'),
    roughness: 0.72,
    metalness: 0.12,
  });

  return {
    walnut,
    oak,
    matteBlackSteel,
    brushedBrass,
    darkPlinth,
    dispose: () => {
      walnutTex.dispose();
      oakTex.dispose();
      walnut.dispose();
      oak.dispose();
      matteBlackSteel.dispose();
      brushedBrass.dispose();
      darkPlinth.dispose();
    },
  };
}
