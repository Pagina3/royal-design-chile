import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  AccentMaterials,
  createAccentMaterials,
  createPipingMaterial,
  createSaddleLeatherMaterial,
  createUpholsteryMaterial,
} from './materials';

export interface BuildSofaParams {
  productId: string;
  colorHex: string;
  fabric: string;
  sizeId: string;
}

export interface BuiltSofaModel {
  group: THREE.Group;
  bounds: THREE.Box3;
  dispose: () => void;
}

class GeometryTracker {
  geometries: THREE.BufferGeometry[] = [];

  track<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  roundedBox(w: number, h: number, d: number, segments = 4, radius = 0.03) {
    return this.track(new RoundedBoxGeometry(w, h, d, segments, radius));
  }

  cylinder(rTop: number, rBot: number, h: number, radialSegs = 24) {
    return this.track(new THREE.CylinderGeometry(rTop, rBot, h, radialSegs));
  }

  extrude(shape: THREE.Shape, options: THREE.ExtrudeGeometryOptions) {
    return this.track(new THREE.ExtrudeGeometry(shape, options));
  }

  tube(
    curve: THREE.Curve<THREE.Vector3>,
    tubularSegs: number,
    radius: number,
    radialSegs = 7,
    closed = false
  ) {
    return this.track(
      new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, closed)
    );
  }

  disposeAll() {
    this.geometries.forEach((g) => g.dispose());
    this.geometries = [];
  }
}

function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Sculpts a subdivided RoundedBox into a plush cushion with natural crown puffing
 * and optional organic upholstery creasing/dimples.
 */
function createSculptedCushion(
  gt: GeometryTracker,
  w: number,
  h: number,
  d: number,
  opts: {
    segments?: number;
    radius?: number;
    crownY?: number;
    crownZ?: number;
    creaseAmp?: number;
  } = {}
): THREE.BufferGeometry {
  const {
    segments = 5,
    radius = 0.032,
    crownY = 0.02,
    crownZ = 0.012,
    creaseAmp = 0,
  } = opts;

  const geo = new RoundedBoxGeometry(w, h, d, segments, radius);
  const pos = geo.attributes.position;
  const hw = w / 2 || 0.001;
  const hh = h / 2 || 0.001;
  const hd = d / 2 || 0.001;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = Math.max(-1, Math.min(1, x / hw));
    const ny = Math.max(-1, Math.min(1, y / hh));
    const nz = Math.max(-1, Math.min(1, z / hd));

    const envXZ = Math.cos((nx * Math.PI) / 2) * Math.cos((nz * Math.PI) / 2);
    const envXY = Math.cos((nx * Math.PI) / 2) * Math.cos((ny * Math.PI) / 2);

    let nextY = y;
    let nextZ = z;

    if (crownY !== 0) {
      nextY += Math.sign(y) * crownY * Math.pow(Math.abs(ny), 0.72) * envXZ;
    }
    if (crownZ !== 0) {
      nextZ += Math.sign(z) * crownZ * Math.pow(Math.abs(nz), 0.72) * envXY;
    }
    if (creaseAmp > 0) {
      const ripple =
        Math.sin(nx * 3.4 + nz * 2.1) * Math.cos(nx * 2.3 - nz * 2.9);
      nextY += ripple * creaseAmp * envXZ * Math.abs(ny);
    }

    pos.setXYZ(i, x, nextY, nextZ);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return gt.track(geo);
}

/**
 * Generates perimeter points around a rounded rectangle in the X-Z plane.
 */
function buildRoundedRectXZPoints(
  w: number,
  d: number,
  y: number,
  cornerR: number,
  cornerSteps = 4
): THREE.Vector3[] {
  const hw = w / 2;
  const hd = d / 2;
  const r = Math.min(cornerR, hw * 0.45, hd * 0.45);
  const cx = hw - r;
  const cz = hd - r;

  const corners = [
    { x: cx, z: cz, start: 0, end: Math.PI / 2 },
    { x: -cx, z: cz, start: Math.PI / 2, end: Math.PI },
    { x: -cx, z: -cz, start: Math.PI, end: (Math.PI * 3) / 2 },
    { x: cx, z: -cz, start: (Math.PI * 3) / 2, end: Math.PI * 2 },
  ];

  const pts: THREE.Vector3[] = [];
  for (const c of corners) {
    for (let i = 0; i <= cornerSteps; i++) {
      const a = c.start + ((c.end - c.start) * i) / cornerSteps;
      pts.push(new THREE.Vector3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r));
    }
  }
  return pts;
}

/**
 * Adds top & bottom tailored French piping cords to a horizontal seat cushion.
 */
function addHorizontalPiping(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  cornerR: number,
  tubeR = 0.0042,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
) {
  const holder = new THREE.Group();
  holder.position.set(pos[0], pos[1], pos[2]);
  holder.rotation.set(rot[0], rot[1], rot[2]);

  const inset = Math.min(0.012, cornerR * 0.32);
  const yOffset = h / 2 - inset * 0.55;

  for (const sign of [1, -1]) {
    const pts = buildRoundedRectXZPoints(
      w - inset,
      d - inset,
      sign * yOffset,
      Math.max(0.014, cornerR - inset * 0.5)
    );
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const geo = gt.tube(curve, 56, tubeR, 6, true);
    addMesh(holder, geo, mat);
  }

  parent.add(holder);
}

/**
 * Adds front & rear perimeter French piping cords to an upright/reclined back cushion.
 */
function addVerticalPiping(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  cornerR: number,
  tubeR = 0.004,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
) {
  const holder = new THREE.Group();
  holder.position.set(pos[0], pos[1], pos[2]);
  holder.rotation.set(rot[0], rot[1], rot[2]);

  const inset = Math.min(0.014, cornerR * 0.35);
  const hw = (w - inset) / 2;
  const hh = (h - inset) / 2;
  const r = Math.min(Math.max(0.014, cornerR - inset * 0.4), hw * 0.45, hh * 0.45);
  const cx = hw - r;
  const cy = hh - r;
  const zOffset = d / 2 - inset * 0.55;

  const corners = [
    { x: cx, y: cy, start: 0, end: Math.PI / 2 },
    { x: -cx, y: cy, start: Math.PI / 2, end: Math.PI },
    { x: -cx, y: -cy, start: Math.PI, end: (Math.PI * 3) / 2 },
    { x: cx, y: -cy, start: (Math.PI * 3) / 2, end: Math.PI * 2 },
  ];

  for (const sign of [1, -1]) {
    const pts: THREE.Vector3[] = [];
    for (const c of corners) {
      for (let i = 0; i <= 4; i++) {
        const a = c.start + ((c.end - c.start) * i) / 4;
        pts.push(
          new THREE.Vector3(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, sign * zOffset)
        );
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const geo = gt.tube(curve, 52, tubeR, 6, true);
    addMesh(holder, geo, mat);
  }

  parent.add(holder);
}

/**
 * Creates a soft square throw pillow with plump center, pinched corners, and welt seam.
 */
function addPinchedThrowPillow(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  pipingMat: THREE.Material,
  w: number,
  h: number,
  thick: number,
  pos: [number, number, number],
  rot: [number, number, number]
) {
  const geo = new RoundedBoxGeometry(w, h, thick, 6, 0.026);
  const pAttr = geo.attributes.position;
  const hw = w / 2;
  const hh = h / 2;
  const ht = thick / 2;

  for (let i = 0; i < pAttr.count; i++) {
    let x = pAttr.getX(i);
    let y = pAttr.getY(i);
    let z = pAttr.getZ(i);

    const nx = x / hw;
    const ny = y / hh;
    const nz = z / ht;

    // Gentle waist pinch along sides + flared corners
    const cornerness = Math.pow(Math.abs(nx * ny), 1.4);
    const waistPull = 1 - 0.045 * (1 - cornerness);
    x *= waistPull;
    y *= waistPull;

    // Belly puff in center tapering to sharp seam at edges
    const belly = Math.cos((nx * Math.PI) / 2) * Math.cos((ny * Math.PI) / 2);
    z = z * (0.38 + 0.62 * belly) + Math.sign(z) * (thick * 0.28) * belly * Math.abs(nz);

    pAttr.setXYZ(i, x, y, z);
  }
  pAttr.needsUpdate = true;
  geo.computeVertexNormals();
  gt.track(geo);

  const holder = new THREE.Group();
  holder.position.set(pos[0], pos[1], pos[2]);
  holder.rotation.set(rot[0], rot[1], rot[2]);
  addMesh(holder, geo, mat);

  // Mid-plane welt seam around edges
  const seamPts = [
    new THREE.Vector3(hw * 0.96, 0, 0),
    new THREE.Vector3(hw * 0.99, hh * 0.99, 0),
    new THREE.Vector3(0, hh * 0.95, 0),
    new THREE.Vector3(-hw * 0.99, hh * 0.99, 0),
    new THREE.Vector3(-hw * 0.96, 0, 0),
    new THREE.Vector3(-hw * 0.99, -hh * 0.99, 0),
    new THREE.Vector3(0, -hh * 0.95, 0),
    new THREE.Vector3(hw * 0.99, -hh * 0.99, 0),
  ];
  const seamCurve = new THREE.CatmullRomCurve3(seamPts, true);
  addMesh(holder, gt.tube(seamCurve, 44, 0.0038, 6, true), pipingMat);

  parent.add(holder);
}

/**
 * Sweeps a chamfered rectangular solid wood cross-section along a curve lying in the Y-Z plane.
 * Uses fixed Right=(1,0,0) axis so frame orientation is rock-solid with zero twist or flip.
 */
function createSweptTimberYZ(
  gt: GeometryTracker,
  points: THREE.Vector3[],
  widthX: number,
  heightY: number,
  tubularSegs = 28
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const hx = widthX / 2;
  const hy = heightY / 2;
  const ch = Math.min(hx, hy) * 0.34;

  // Counter-clockwise 8-point chamfered rectangle in (Right=X, Up=B) plane
  const profile: [number, number][] = [
    [hx, -hy + ch],
    [hx, hy - ch],
    [hx - ch, hy],
    [-hx + ch, hy],
    [-hx, hy - ch],
    [-hx, -hy + ch],
    [-hx + ch, -hy],
    [hx - ch, -hy],
  ];
  const pCount = profile.length;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const right = new THREE.Vector3(1, 0, 0);

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const up = new THREE.Vector3().crossVectors(tangent, right).normalize();

    for (let j = 0; j < pCount; j++) {
      const [px, py] = profile[j];
      const v = pt
        .clone()
        .addScaledVector(right, px)
        .addScaledVector(up, py);
      positions.push(v.x, v.y, v.z);
      uvs.push(t * 2, j / pCount);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < pCount; j++) {
      const nextJ = (j + 1) % pCount;
      const a = i * pCount + j;
      const b = i * pCount + nextJ;
      const c = (i + 1) * pCount + j;
      const d = (i + 1) * pCount + nextJ;
      // Outward CCW winding: (+Up) x (+T) = +Right
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  // Start & end caps
  const startCenterIdx = positions.length / 3;
  const p0 = curve.getPointAt(0);
  positions.push(p0.x, p0.y, p0.z);
  uvs.push(0.5, 0.5);
  for (let j = 0; j < pCount; j++) {
    const nextJ = (j + 1) % pCount;
    indices.push(startCenterIdx, nextJ, j);
  }

  const endCenterIdx = positions.length / 3;
  const p1 = curve.getPointAt(1);
  positions.push(p1.x, p1.y, p1.z);
  uvs.push(0.5, 0.5);
  const baseEnd = tubularSegs * pCount;
  for (let j = 0; j < pCount; j++) {
    const nextJ = (j + 1) % pCount;
    indices.push(endCenterIdx, baseEnd + j, baseEnd + nextJ);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return gt.track(geo);
}

/**
 * Tapered square/rectangular wooden leg with softly beveled edges.
 */
function createTaperedSquareLeg(
  gt: GeometryTracker,
  topW: number,
  botW: number,
  h: number
): THREE.BufferGeometry {
  const geo = new RoundedBoxGeometry(topW, h, topW, 2, topW * 0.14);
  const pos = geo.attributes.position;
  const scale = botW / topW;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = 1 - (y + h / 2) / h; // 0 at top, 1 at bottom
    const factor = 1 + (scale - 1) * t;
    pos.setX(i, pos.getX(i) * factor);
    pos.setZ(i, pos.getZ(i) * factor);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return gt.track(geo);
}

/**
 * Helper to create a curved modular quarter-arc extrusion in X-Z plane.
 */
function createArcWedgeXZ(
  gt: GeometryTracker,
  innerR: number,
  outerR: number,
  height: number,
  startAng: number,
  endAng: number,
  bevelSize = 0.025,
  bevelThick = 0.025
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, startAng, endAng, false);
  shape.absarc(0, 0, innerR, endAng, startAng, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, height - bevelThick * 2),
    bevelEnabled: true,
    bevelThickness: bevelThick,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 32,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelThick, 0);
  geo.computeVertexNormals();
  return gt.track(geo);
}

/** 1. Sofá Vitacura Velvet — Continuous walnut perimeter apron rail, 4 splayed walnut legs, piped cushions */
function buildVitacura(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === '2c' ? 1.8 : sizeId === '4c' ? 2.6 : 2.2;
  const cushionCount = sizeId === '2c' ? 2 : 3;
  const depth = 0.94;
  const legH = 0.155;
  const railH = 0.036;
  const armW = 0.135;
  const innerW = width - armW * 2;
  const deckY = legH + railH;

  // 4 splayed tapered square walnut legs (no brass ferrules, no center legs)
  const legGeo = createTaperedSquareLeg(gt, 0.044, 0.024, legH + 0.01);
  const legInsetX = width / 2 - 0.055;
  const legInsetZ = depth / 2 - 0.055;
  const legs: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [-legInsetX, legH / 2, legInsetZ], rot: [0.06, 0, -0.08] },
    { pos: [legInsetX, legH / 2, legInsetZ], rot: [0.06, 0, 0.08] },
    { pos: [-legInsetX, legH / 2, -legInsetZ], rot: [-0.06, 0, -0.08] },
    { pos: [legInsetX, legH / 2, -legInsetZ], rot: [-0.06, 0, 0.08] },
  ];
  for (const l of legs) {
    addMesh(group, legGeo, accents.walnut, l.pos, l.rot);
  }

  // Continuous solid walnut perimeter apron rail under entire base
  addMesh(
    group,
    gt.roundedBox(width - 0.015, railH, depth - 0.015, 2, 0.008),
    accents.walnut,
    [0, legH + railH / 2, 0]
  );

  // Crisp upholstered base deck
  addMesh(
    group,
    gt.roundedBox(width, 0.105, depth, 3, 0.022),
    upholstery,
    [0, deckY + 0.052, 0]
  );

  // Architectural flush track arms
  const armGeo = gt.roundedBox(armW, 0.45, depth, 4, 0.028);
  addMesh(group, armGeo, upholstery, [-width / 2 + armW / 2, deckY + 0.225, 0]);
  addMesh(group, armGeo, upholstery, [width / 2 - armW / 2, deckY + 0.225, 0]);

  // Finished architectural back frame (slightly shorter than tall back cushions)
  addMesh(
    group,
    gt.roundedBox(width - 0.02, 0.51, 0.15, 4, 0.026),
    upholstery,
    [0, deckY + 0.255, -depth / 2 + 0.075]
  );

  // 3 (or 2) sculpted domed seat cushions with French piping around top & bottom
  const seatGap = 0.012;
  const seatW = (innerW - 0.02 - seatGap * (cushionCount - 1)) / cushionCount;
  const seatD = depth - 0.14;
  const seatH = 0.155;
  const seatGeo = createSculptedCushion(gt, seatW, seatH, seatD, {
    crownY: 0.024,
    crownZ: 0.012,
    radius: 0.032,
  });

  for (let i = 0; i < cushionCount; i++) {
    const cx = -(innerW - 0.02) / 2 + seatW / 2 + i * (seatW + seatGap);
    const pos: [number, number, number] = [cx, deckY + 0.165, 0.06];
    addMesh(group, seatGeo, upholstery, pos);
    addHorizontalPiping(group, gt, pipingMat, seatW, seatH, seatD, 0.032, 0.0044, pos);
  }

  // 3 (or 2) tall plush slightly reclined back cushions with front & rear perimeter piping
  const backW = (innerW - 0.025 - seatGap * (cushionCount - 1)) / cushionCount;
  const backH = 0.39;
  const backD = 0.165;
  const backGeo = createSculptedCushion(gt, backW, backH, backD, {
    crownY: 0.01,
    crownZ: 0.026,
    creaseAmp: 0.004,
    radius: 0.034,
  });

  for (let i = 0; i < cushionCount; i++) {
    const cx = -(innerW - 0.025) / 2 + backW / 2 + i * (backW + seatGap);
    const pos: [number, number, number] = [cx, deckY + 0.425, -depth / 2 + 0.22];
    const rot: [number, number, number] = [-0.14, 0, 0];
    addMesh(group, backGeo, upholstery, pos, rot);
    addVerticalPiping(group, gt, pipingMat, backW, backH, backD, 0.034, 0.0042, pos, rot);
  }
}

/** 2. Seccional Cordillera Lino — Recessed dark walnut block feet, French piping, 5 wraparound back cushions & 3 scatter pillows */
function buildCordillera(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === '300' ? 3.0 : sizeId === '340' ? 3.4 : 2.6;
  const chaiseDepth = sizeId === '300' ? 1.8 : sizeId === '340' ? 1.9 : 1.65;
  const mainDepth = 0.96;
  const footH = 0.046;
  const armW = 0.145;
  const chaiseW = width * 0.39;
  const zBackCenter = -(chaiseDepth - mainDepth) / 2;

  // Low recessed dark walnut square block feet at structural corners
  const footGeo = gt.roundedBox(0.068, footH, 0.068, 2, 0.008);
  const footCoords: [number, number][] = [
    [-width / 2 + 0.065, zBackCenter + mainDepth / 2 - 0.065],
    [width / 2 - chaiseW - 0.04, zBackCenter + mainDepth / 2 - 0.065],
    [-width / 2 + 0.065, zBackCenter - mainDepth / 2 + 0.065],
    [width / 2 - 0.065, zBackCenter - mainDepth / 2 + 0.065],
    [width / 2 - chaiseW + 0.065, chaiseDepth / 2 - 0.065],
    [width / 2 - 0.065, chaiseDepth / 2 - 0.065],
  ];
  for (const [fx, fz] of footCoords) {
    addMesh(group, footGeo, accents.walnut, [fx, footH / 2, fz]);
  }

  // Main sofa deck + chaise wing deck
  const deckH = 0.165;
  addMesh(
    group,
    gt.roundedBox(width - chaiseW + 0.02, deckH, mainDepth, 4, 0.022),
    upholstery,
    [-chaiseW / 2, footH + deckH / 2, zBackCenter]
  );
  addMesh(
    group,
    gt.roundedBox(chaiseW, deckH, chaiseDepth, 4, 0.022),
    upholstery,
    [width / 2 - chaiseW / 2, footH + deckH / 2, 0]
  );

  // Left slim architectural track arm + right wraparound backrest/arm along chaise corner
  addMesh(
    group,
    gt.roundedBox(armW, 0.44, mainDepth, 4, 0.026),
    upholstery,
    [-width / 2 + armW / 2, footH + 0.27, zBackCenter]
  );
  addMesh(
    group,
    gt.roundedBox(armW, 0.52, mainDepth + 0.24, 4, 0.026),
    upholstery,
    [width / 2 - armW / 2, footH + 0.31, zBackCenter + 0.12]
  );

  // Full finished back frame
  addMesh(
    group,
    gt.roundedBox(width - 0.02, 0.53, 0.16, 4, 0.026),
    upholstery,
    [0, footH + 0.32, zBackCenter - mainDepth / 2 + 0.08]
  );

  // Seat cushions: 2 wide main cushions + 1 deep chaise/corner cushion with French piping
  const mainInnerW = width - chaiseW - armW - 0.025;
  const mainSeatW = (mainInnerW - 0.014) / 2;
  const mainSeatD = mainDepth - 0.14;
  const seatH = 0.165;

  const mainSeatGeo = createSculptedCushion(gt, mainSeatW, seatH, mainSeatD, {
    crownY: 0.024,
    crownZ: 0.014,
    creaseAmp: 0.004,
    radius: 0.036,
  });
  for (let i = 0; i < 2; i++) {
    const cx = -width / 2 + armW + 0.012 + mainSeatW / 2 + i * (mainSeatW + 0.014);
    const pos: [number, number, number] = [cx, footH + 0.245, zBackCenter + 0.06];
    addMesh(group, mainSeatGeo, upholstery, pos);
    addHorizontalPiping(
      group,
      gt,
      pipingMat,
      mainSeatW,
      seatH,
      mainSeatD,
      0.036,
      0.0046,
      pos
    );
  }

  const chaiseSeatW = chaiseW - armW - 0.02;
  const chaiseSeatD = chaiseDepth - 0.14;
  const chaiseSeatGeo = createSculptedCushion(gt, chaiseSeatW, seatH, chaiseSeatD, {
    crownY: 0.026,
    crownZ: 0.014,
    creaseAmp: 0.005,
    radius: 0.038,
  });
  const chaisePos: [number, number, number] = [
    width / 2 - armW - chaiseSeatW / 2 - 0.01,
    footH + 0.245,
    0.055,
  ];
  addMesh(group, chaiseSeatGeo, upholstery, chaisePos);
  addHorizontalPiping(
    group,
    gt,
    pipingMat,
    chaiseSeatW,
    seatH,
    chaiseSeatD,
    0.038,
    0.0046,
    chaisePos
  );

  // 4 plush piped back cushions across main back + 1 wrapping along right chaise corner
  const backTotalW = width - armW * 2 - 0.06;
  const backEachW = (backTotalW - 0.036) / 3;
  const backH = 0.39;
  const backD = 0.17;
  const backGeo = createSculptedCushion(gt, backEachW, backH, backD, {
    crownY: 0.01,
    crownZ: 0.028,
    creaseAmp: 0.006,
    radius: 0.036,
  });
  for (let i = 0; i < 3; i++) {
    const cx = -width / 2 + armW + 0.03 + backEachW / 2 + i * (backEachW + 0.018);
    const pos: [number, number, number] = [
      cx,
      footH + 0.48,
      zBackCenter - mainDepth / 2 + 0.23,
    ];
    const rot: [number, number, number] = [-0.15, 0, 0];
    addMesh(group, backGeo, upholstery, pos, rot);
    addVerticalPiping(group, gt, pipingMat, backEachW, backH, backD, 0.036, 0.0042, pos, rot);
  }

  // Corner/side return back cushion on right wing (chaise)
  const sideBackW = 0.56;
  const sideBackGeo = createSculptedCushion(gt, sideBackW, backH, backD, {
    crownY: 0.01,
    crownZ: 0.026,
    creaseAmp: 0.006,
    radius: 0.036,
  });
  const sideBackPos: [number, number, number] = [
    width / 2 - armW - 0.095,
    footH + 0.48,
    zBackCenter + 0.19,
  ];
  const sideBackRot: [number, number, number] = [-0.04, -Math.PI / 2, -0.14];
  addMesh(group, sideBackGeo, upholstery, sideBackPos, [0, -Math.PI / 2, 0]);
  // Orient via nested group for clean local tilt along side arm
  group.children.pop();
  const sideHolder = new THREE.Group();
  sideHolder.position.set(sideBackPos[0], sideBackPos[1], sideBackPos[2]);
  sideHolder.rotation.set(0, -Math.PI / 2, 0);
  addMesh(sideHolder, sideBackGeo, upholstery, [0, 0, 0], [-0.15, 0, 0]);
  addVerticalPiping(
    sideHolder,
    gt,
    pipingMat,
    sideBackW,
    backH,
    backD,
    0.036,
    0.0042,
    [0, 0, 0],
    [-0.15, 0, 0]
  );
  void sideBackRot;
  group.add(sideHolder);

  // 3 pinched linen throw pillows (2 on left arm, 1 nestled in corner)
  const pillowMat = createUpholsteryMaterial('#D1C6B4', 'Lino Belga');
  addPinchedThrowPillow(
    group,
    gt,
    pillowMat,
    pipingMat,
    0.37,
    0.35,
    0.13,
    [-width / 2 + armW + 0.13, footH + 0.46, zBackCenter + 0.02],
    [-0.18, 0.62, 0.12]
  );
  addPinchedThrowPillow(
    group,
    gt,
    pillowMat,
    pipingMat,
    0.34,
    0.32,
    0.12,
    [-width / 2 + armW + 0.29, footH + 0.45, zBackCenter + 0.14],
    [-0.22, 0.38, 0.06]
  );
  addPinchedThrowPillow(
    group,
    gt,
    pillowMat,
    pipingMat,
    0.36,
    0.34,
    0.125,
    [width / 2 - chaiseW + 0.12, footH + 0.46, zBackCenter + 0.03],
    [-0.2, -0.45, -0.08]
  );

  group.userData.extraMaterials = [pillowMat];
}

/** 3. Poltrona Providencia Cuero — Sculpted Danish oak curved joinery, leather sling, slatted back & creased leather cushions */
function buildProvidencia(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'xl' ? 0.9 : 0.78;
  const depth = sizeId === 'xl' ? 0.88 : 0.84;
  const innerW = width - 0.11;
  const railX = width / 2 - 0.028;

  const slingMat = createSaddleLeatherMaterial('#864726');

  // Swept curved oak side frames on both left & right sides
  const frontZ = depth / 2 - 0.1;
  const backZ = -depth / 2 + 0.13;

  // Front leg curving up into vertical front post
  const frontLegGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.0, frontZ + 0.025),
      new THREE.Vector3(0, 0.25, frontZ + 0.01),
      new THREE.Vector3(0, 0.54, frontZ - 0.01),
    ],
    0.046,
    0.046,
    18
  );

  // Rear leg sweeping up with organic rake into tall back post
  const rearLegGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.0, backZ - 0.075),
      new THREE.Vector3(0, 0.25, backZ - 0.025),
      new THREE.Vector3(0, 0.53, backZ + 0.005),
      new THREE.Vector3(0, 0.74, backZ - 0.045),
    ],
    0.046,
    0.048,
    24
  );

  // Sculpted gracefully dipping curved oak armrest spanning front post -> rear post
  const armCurveGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.54, frontZ - 0.025),
      new THREE.Vector3(0, 0.525, 0.11),
      new THREE.Vector3(0, 0.515, -0.06),
      new THREE.Vector3(0, 0.545, backZ - 0.005),
    ],
    0.064,
    0.036,
    24
  );

  // Lower arched side seat rail
  const lowerRailGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.255, frontZ + 0.02),
      new THREE.Vector3(0, 0.22, 0.02),
      new THREE.Vector3(0, 0.195, backZ - 0.02),
    ],
    0.042,
    0.048,
    18
  );

  for (const side of [-1, 1]) {
    const x = side * railX;
    addMesh(group, frontLegGeo, accents.oak, [x, 0, 0]);
    addMesh(group, rearLegGeo, accents.oak, [x, 0, 0]);
    addMesh(group, armCurveGeo, accents.oak, [x, 0, 0]);
    addMesh(group, lowerRailGeo, accents.oak, [x, 0, 0]);
  }

  // Front & rear turned solid oak stretchers
  const dowelGeo = gt.cylinder(0.021, 0.021, innerW + 0.04, 18);
  addMesh(group, dowelGeo, accents.oak, [0, 0.255, frontZ + 0.005], [0, 0, Math.PI / 2]);
  addMesh(group, dowelGeo, accents.oak, [0, 0.195, backZ - 0.005], [0, 0, Math.PI / 2]);

  // Curved leather hammock sling cradle spanning between front & rear oak dowels
  const slingShape = new THREE.Shape();
  const sPts: THREE.Vector2[] = [
    new THREE.Vector2(frontZ + 0.005, 0.255),
    new THREE.Vector2(0.14, 0.218),
    new THREE.Vector2(-0.04, 0.195),
    new THREE.Vector2(backZ - 0.005, 0.195),
  ];
  slingShape.moveTo(sPts[0].x, sPts[0].y + 0.012);
  for (let i = 1; i < sPts.length; i++) {
    slingShape.lineTo(sPts[i].x, sPts[i].y + 0.012);
  }
  for (let i = sPts.length - 1; i >= 0; i--) {
    slingShape.lineTo(sPts[i].x, sPts[i].y);
  }
  slingShape.closePath();
  const slingGeo = gt.extrude(slingShape, {
    depth: innerW - 0.01,
    bevelEnabled: false,
    curveSegments: 18,
  });
  slingGeo.rotateY(-Math.PI / 2);
  slingGeo.translate((innerW - 0.01) / 2, 0, 0);
  addMesh(group, slingGeo, slingMat);

  // 4 exposed horizontal solid oak backrest slats visible from 3/4 and Trasera
  const slatGeo = gt.roundedBox(innerW + 0.02, 0.046, 0.022, 2, 0.006);
  const slatLevels: [number, number][] = [
    [0.69, backZ - 0.036],
    [0.58, backZ - 0.01],
    [0.47, backZ + 0.002],
    [0.36, backZ - 0.008],
  ];
  for (const [sy, sz] of slatLevels) {
    addMesh(group, slatGeo, accents.oak, [0, sy, sz], [-0.22, 0, 0]);
  }

  // Deep plump leather seat cushion with natural creasing + perimeter leather piping
  const seatW = innerW - 0.015;
  const seatH = 0.145;
  const seatD = depth - 0.2;
  const seatGeo = createSculptedCushion(gt, seatW, seatH, seatD, {
    crownY: 0.028,
    crownZ: 0.018,
    creaseAmp: 0.007,
    radius: 0.044,
  });
  const seatPos: [number, number, number] = [0, 0.315, 0.025];
  const seatRot: [number, number, number] = [-0.09, 0, 0];
  addMesh(group, seatGeo, upholstery, seatPos, seatRot);
  addHorizontalPiping(
    group,
    gt,
    pipingMat,
    seatW,
    seatH,
    seatD,
    0.044,
    0.0046,
    seatPos,
    seatRot
  );

  // Tall reclined full-grain leather back cushion with soft natural creasing + piping
  const backW = innerW - 0.025;
  const backH = 0.46;
  const backD = 0.145;
  const backGeo = createSculptedCushion(gt, backW, backH, backD, {
    crownY: 0.012,
    crownZ: 0.03,
    creaseAmp: 0.009,
    radius: 0.046,
  });
  const backPos: [number, number, number] = [0, 0.555, backZ + 0.095];
  const backRot: [number, number, number] = [-0.23, 0, 0];
  addMesh(group, backGeo, upholstery, backPos, backRot);
  addVerticalPiping(
    group,
    gt,
    pipingMat,
    backW,
    backH,
    backD,
    0.046,
    0.0045,
    backPos,
    backRot
  );

  group.userData.extraMaterials = [slingMat];
}

/**
 * Builds the seamless monolithic organic tub backrest + rolled armrests shell
 * matching Poltrona Las Condes Bouclé's continuous undulating silhouette.
 */
function createOrganicTubShell(gt: GeometryTracker): THREE.BufferGeometry {
  const uSegs = 56;
  const vSegs = 28;
  const maxAng = Math.PI * 0.67;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const getSpine = (s: number) => {
    const theta = s * maxAng;
    const rx = 0.35;
    const rz = 0.335;
    const czBase = 0.04;
    return {
      x: Math.sin(theta) * rx,
      z: czBase - Math.cos(theta) * rz,
    };
  };

  const stride = vSegs + 1;

  for (let iu = 0; iu <= uSegs; iu++) {
    const uNorm = iu / uSegs;
    const s = -1 + 2 * uNorm; // -1 (left front arm) -> 0 (back) -> +1 (right front arm)
    const spine = getSpine(s);

    // Finite-difference tangent along U
    const eps = 0.002;
    const pA = getSpine(Math.max(-1, s - eps));
    const pB = getSpine(Math.min(1, s + eps));
    let tx = pB.x - pA.x;
    let tz = pB.z - pA.z;
    const tLen = Math.hypot(tx, tz) || 1;
    tx /= tLen;
    tz /= tLen;
    // Outward XZ normal perpendicular to tangent
    const ox = tz;
    const oz = -tx;

    // Height profile: tall dome back (~0.75m), undulating gracefully into rolled arms (~0.55m), rounding at arm ends
    const absS = Math.abs(s);
    const backCurve = 0.5 * (1 + Math.cos(Math.min(1, absS / 0.72) * Math.PI));
    const baseTopY = 0.545 + 0.215 * backCurve;
    // Smoothly taper both arm height and thickness over the final 14% at the front arm tips
    const endDist = 1 - absS;
    const tipFactor = endDist < 0.14 ? Math.sin((endDist / 0.14) * (Math.PI / 2)) : 1;

    const botY = 0.085 + (1 - tipFactor) * 0.16;
    const topY = Math.max(botY + 0.05, baseTopY - (1 - tipFactor) * 0.11);
    const midY = (botY + topY) / 2;
    const halfH = (topY - botY) / 2;
    const halfThick = 0.088 * (0.38 + 0.62 * tipFactor);

    for (let iv = 0; iv <= vSegs; iv++) {
      const vNorm = iv / vSegs;
      // v angle around capsule cross-section:
      // 0 = bottom outer, PI/2 = top crest, PI = bottom inner, 3PI/2 = bottom belly
      const phi = vNorm * Math.PI * 2;
      const radialSign = Math.cos(phi); // +1 outer, -1 inner
      const vertSign = Math.sin(phi); // +1 top, -1 bottom

      // Squircle / pillowy capsule shape (expands softly near middle height, rounds cleanly at top/bottom)
      const rOff =
        Math.sign(radialSign) * Math.pow(Math.abs(radialSign), 0.75) * halfThick;
      const yOff =
        Math.sign(vertSign) * Math.pow(Math.abs(vertSign), 0.78) * halfH;

      // Slight ergonomic recline near the back crest
      const topSway = (1 + vertSign) * 0.5;
      const leanOut = (0.045 * (1 - absS * 0.45)) * topSway;

      const x = spine.x + ox * (rOff + leanOut);
      const y = midY + yOff;
      const z = spine.z + oz * (rOff + leanOut);

      positions.push(x, y, z);
      uvs.push(uNorm * 2.4, vNorm);
    }
  }

  for (let iu = 0; iu < uSegs; iu++) {
    for (let iv = 0; iv < vSegs; iv++) {
      const a = iu * stride + iv;
      const b = iu * stride + iv + 1;
      const c = (iu + 1) * stride + iv;
      const d = (iu + 1) * stride + iv + 1;
      // Verified outward CCW: (+dP/dv) x (+T) = (+Y) x (+T) = +outXZ
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return gt.track(geo);
}

/** 4. Poltrona Las Condes Bouclé — Monolithic organic curved tub silhouette, waterfall bullnose seat & brass plinth */
function buildLasCondes(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const plinthH = 0.068;

  // Recessed brushed antique brass capsule plinth base
  const plinthGeo = gt.cylinder(0.325, 0.335, plinthH, 44);
  const plinth = addMesh(group, plinthGeo, accents.brushedBrass, [0, plinthH / 2, 0.02]);
  plinth.scale.set(1.06, 1, 0.96);

  if (sizeId === 'giratoria') {
    const swivelGeo = gt.cylinder(0.28, 0.28, 0.02, 36);
    const sw = addMesh(group, swivelGeo, accents.matteBlackSteel, [0, plinthH + 0.01, 0.02]);
    sw.scale.set(1.04, 1, 0.94);
  }

  const bodyOffsetY = sizeId === 'giratoria' ? 0.018 : 0;

  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, bodyOffsetY, 0);

  // Seamless undulating organic bouclé tub shell
  const shellGeo = createOrganicTubShell(gt);
  addMesh(bodyGroup, shellGeo, upholstery);

  // Deep full-width waterfall bullnose bouclé seat drum + upper cushion crown
  const seatDrumGeo = gt.cylinder(0.355, 0.34, 0.22, 44);
  const drum = addMesh(bodyGroup, seatDrumGeo, upholstery, [0, 0.195, 0.065]);
  drum.scale.set(0.95, 1, 1.06);

  // Waterfall rounded top seat cushion overhanging smoothly at front (+Z)
  const seatTopGeo = createSculptedCushion(gt, 0.62, 0.14, 0.62, {
    crownY: 0.024,
    crownZ: 0.02,
    radius: 0.062,
  });
  addMesh(bodyGroup, seatTopGeo, upholstery, [0, 0.34, 0.105]);

  // Subtle horizontal front seam welt across the waterfall cushion skirt (seen in photo)
  const seamPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const x = -0.275 + (0.55 * i) / 12;
    const zArc = 0.415 - 0.032 * Math.pow(x / 0.275, 2);
    seamPts.push(new THREE.Vector3(x, 0.295, zArc));
  }
  const seamCurve = new THREE.CatmullRomCurve3(seamPts, false);
  addMesh(bodyGroup, gt.tube(seamCurve, 28, 0.0026, 5, false), pipingMat);

  group.add(bodyGroup);
}

/** 5. Sofá Lo Barnechea Grafito — Slim crisp track arms, inset matte black cylindrical steel legs & tall tailored back cushions */
function buildLoBarnechea(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === '2c' ? 1.85 : sizeId === '4c' ? 2.65 : 2.25;
  const cushionCount = sizeId === '2c' ? 2 : 3;
  const depth = 0.92;
  const legH = 0.155;
  const armW = 0.105; // Slim refined track arms matching reference photo
  const innerW = width - armW * 2;

  // 4 slender inset matte black cylindrical steel legs
  const legGeo = gt.cylinder(0.015, 0.013, legH, 16);
  const legPositions: [number, number][] = [
    [-width / 2 + 0.095, depth / 2 - 0.095],
    [width / 2 - 0.095, depth / 2 - 0.095],
    [-width / 2 + 0.095, -depth / 2 + 0.095],
    [width / 2 - 0.095, -depth / 2 + 0.095],
  ];
  for (const [lx, lz] of legPositions) {
    addMesh(group, legGeo, accents.matteBlackSteel, [lx, legH / 2, lz]);
  }

  // Sleek slim lower deck rail
  addMesh(
    group,
    gt.roundedBox(width, 0.105, depth, 3, 0.014),
    upholstery,
    [0, legH + 0.052, 0]
  );

  // Slim crisp architectural track arms (10.5cm thin!)
  const armGeo = gt.roundedBox(armW, 0.45, depth, 3, 0.018);
  addMesh(group, armGeo, upholstery, [-width / 2 + armW / 2, legH + 0.255, 0]);
  addMesh(group, armGeo, upholstery, [width / 2 - armW / 2, legH + 0.255, 0]);

  // Low-profile architectural rear rail so tall cushions rise cleanly above it
  addMesh(
    group,
    gt.roundedBox(width - 0.02, 0.50, 0.135, 3, 0.018),
    upholstery,
    [0, legH + 0.28, -depth / 2 + 0.068]
  );

  // 3 tailored domed seat cushions with crisp perimeter French piping
  const gap = 0.012;
  const seatW = (innerW - 0.016 - gap * (cushionCount - 1)) / cushionCount;
  const seatD = depth - 0.14;
  const seatH = 0.15;
  const seatGeo = createSculptedCushion(gt, seatW, seatH, seatD, {
    crownY: 0.02,
    crownZ: 0.012,
    radius: 0.026,
  });
  for (let i = 0; i < cushionCount; i++) {
    const cx = -(innerW - 0.016) / 2 + seatW / 2 + i * (seatW + gap);
    const pos: [number, number, number] = [cx, legH + 0.175, 0.06];
    addMesh(group, seatGeo, upholstery, pos);
    addHorizontalPiping(group, gt, pipingMat, seatW, seatH, seatD, 0.026, 0.004, pos);
  }

  // 3 tall tailored reclined back cushions rising above the rear rail
  const backW = (innerW - 0.02 - gap * (cushionCount - 1)) / cushionCount;
  const backH = 0.40;
  const backD = 0.155;
  const backGeo = createSculptedCushion(gt, backW, backH, backD, {
    crownY: 0.01,
    crownZ: 0.022,
    radius: 0.028,
  });
  for (let i = 0; i < cushionCount; i++) {
    const cx = -(innerW - 0.02) / 2 + backW / 2 + i * (backW + gap);
    const pos: [number, number, number] = [cx, legH + 0.435, -depth / 2 + 0.21];
    const rot: [number, number, number] = [-0.14, 0, 0];
    addMesh(group, backGeo, upholstery, pos, rot);
    addVerticalPiping(group, gt, pipingMat, backW, backH, backD, 0.028, 0.0038, pos, rot);
  }
}

/** 6. Chaise Longue Costanera — Continuous sinuous S-curve sculpted cushion, double piping, strapped bolster & walnut frame */
function buildChaiseCostanera(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const scaleL = sizeId === '190' ? 1.1 : 1.0;
  const width = sizeId === '190' ? 0.86 : 0.78;
  const segs = 48;
  const halfThick = 0.062;

  // Smooth S-curve centerline spine in (0, y, z) plane from front foot -> knee -> lumbar -> reclined headrest
  const spinePoints = [
    new THREE.Vector3(0, 0.255, 0.78 * scaleL),
    new THREE.Vector3(0, 0.295, 0.50 * scaleL),
    new THREE.Vector3(0, 0.33, 0.18 * scaleL),
    new THREE.Vector3(0, 0.29, -0.18 * scaleL),
    new THREE.Vector3(0, 0.34, -0.44 * scaleL),
    new THREE.Vector3(0, 0.54, -0.64 * scaleL),
    new THREE.Vector3(0, 0.735, -0.82 * scaleL),
  ];
  const spineCurve = new THREE.CatmullRomCurve3(spinePoints);

  const topEdge: THREE.Vector2[] = [];
  const botEdge: THREE.Vector2[] = [];
  const topPts3D: THREE.Vector3[] = [];
  const botPts3D: THREE.Vector3[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = spineCurve.getPointAt(t);
    const tang = spineCurve.getTangentAt(t);
    // In 2D (z, y) plane: tang = (0, ty, tz). Up-normal perpendicular to tang is (ny = tz, nz = -ty)
    const len = Math.hypot(tang.y, tang.z) || 1;
    const ny = tang.z / len;
    const nz = -tang.y / len;

    // Taper smoothly very slightly at front foot and top headrest tips
    const tipTaper =
      t < 0.06 ? 0.8 + (t / 0.06) * 0.2 : t > 0.94 ? 0.82 + ((1 - t) / 0.06) * 0.18 : 1;
    const ht = halfThick * tipTaper;

    topEdge.push(new THREE.Vector2(p.z + nz * ht, p.y + ny * ht));
    botEdge.push(new THREE.Vector2(p.z - nz * ht, p.y - ny * ht));

    topPts3D.push(new THREE.Vector3(0, p.y + ny * ht, p.z + nz * ht));
    botPts3D.push(new THREE.Vector3(0, p.y - ny * ht, p.z - nz * ht));
  }

  // Extrude continuous S-curve cushion shape along X
  const mattressShape = new THREE.Shape();
  mattressShape.moveTo(topEdge[0].x, topEdge[0].y);
  for (let i = 1; i < topEdge.length; i++) {
    mattressShape.lineTo(topEdge[i].x, topEdge[i].y);
  }
  for (let i = botEdge.length - 1; i >= 0; i--) {
    mattressShape.lineTo(botEdge[i].x, botEdge[i].y);
  }
  mattressShape.closePath();

  const extrudeDepth = width - 0.06;
  const mattressGeo = gt.extrude(mattressShape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 5,
    curveSegments: 36,
  });
  // Extrude creates shape along Z with shape(x=Z, y=Y). Rotating -PI/2 around Y maps shape X -> +Z? Wait:
  // rotateY(-PI/2): (X, Y, Z) -> (-Z, Y, X). So shape.x (= world Z) becomes +Z? Wait:
  // (sx, sy, sz) -> rotateY(+PI/2): (sz, sy, -sx). rotateY(-PI/2): (-sz, sy, sx).
  // YES! rotateY(-PI/2) maps shape.x -> +Z, shape.y -> +Y, extrusion sz -> -X!
  mattressGeo.rotateY(-Math.PI / 2);
  mattressGeo.translate(extrudeDepth / 2, 0, 0);
  addMesh(group, mattressGeo, upholstery);

  // Double French piping tracing BOTH sides of the S-curve silhouette!
  const halfSideX = extrudeDepth / 2 + 0.008;
  for (const side of [-1, 1]) {
    const xPos = side * halfSideX;
    const tCurve = new THREE.CatmullRomCurve3(
      topPts3D.map((p) => new THREE.Vector3(xPos, p.y - 0.002, p.z))
    );
    const bCurve = new THREE.CatmullRomCurve3(
      botPts3D.map((p) => new THREE.Vector3(xPos, p.y + 0.002, p.z))
    );
    addMesh(group, gt.tube(tCurve, 44, 0.0044, 6, false), pipingMat);
    addMesh(group, gt.tube(bCurve, 44, 0.0044, 6, false), pipingMat);
  }

  // Cylindrical headrest bolster pillow + 2 vertical straps looping cleanly over the backrest crest
  const bolsterR = 0.072;
  const bolsterY = 0.655;
  const bolsterZ = -0.655 * scaleL;
  addMesh(
    group,
    gt.cylinder(bolsterR, bolsterR, width - 0.08, 24),
    upholstery,
    [0, bolsterY, bolsterZ],
    [0, 0, Math.PI / 2]
  );

  // Two bolster retention straps wrapping over the headrest crest
  for (const sx of [-0.15, 0.15]) {
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, bolsterY - 0.06, bolsterZ + 0.055),
      new THREE.Vector3(sx, bolsterY + 0.06, bolsterZ + 0.048),
      new THREE.Vector3(sx, 0.785, -0.76 * scaleL),
      new THREE.Vector3(sx, 0.785, -0.84 * scaleL),
      new THREE.Vector3(sx, 0.65, -0.79 * scaleL),
    ]);
    addMesh(group, gt.tube(strapCurve, 28, 0.011, 6, false), pipingMat);
  }

  // Architectural sculpted solid walnut undercarriage (side rails, 4 splayed legs, rear backrest struts)
  const railX = width / 2 - 0.045;
  const sideRailGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.17, 0.56 * scaleL),
      new THREE.Vector3(0, 0.215, 0.22 * scaleL),
      new THREE.Vector3(0, 0.205, -0.22 * scaleL),
      new THREE.Vector3(0, 0.245, -0.58 * scaleL),
    ],
    0.042,
    0.048,
    24
  );

  const frontLegGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.0, 0.63 * scaleL),
      new THREE.Vector3(0, 0.185, 0.54 * scaleL),
    ],
    0.04,
    0.044,
    10
  );

  const rearLegGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.0, -0.68 * scaleL),
      new THREE.Vector3(0, 0.24, -0.57 * scaleL),
    ],
    0.04,
    0.044,
    10
  );

  // Diagonal rear walnut backrest support strut rising from rear leg junction to backrest underside
  const rearStrutGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0.21, -0.56 * scaleL),
      new THREE.Vector3(0, 0.36, -0.595 * scaleL),
      new THREE.Vector3(0, 0.495, -0.665 * scaleL),
    ],
    0.036,
    0.04,
    12
  );

  for (const side of [-1, 1]) {
    const x = side * railX;
    addMesh(group, sideRailGeo, accents.walnut, [x, 0, 0]);
    addMesh(group, frontLegGeo, accents.walnut, [x, 0, 0]);
    addMesh(group, rearLegGeo, accents.walnut, [x, 0, 0]);
    addMesh(group, rearStrutGeo, accents.walnut, [x, 0, 0]);
  }

  // Front & rear walnut cross stretchers
  const crossGeo = gt.roundedBox(railX * 2, 0.036, 0.04, 2, 0.008);
  addMesh(group, crossGeo, accents.walnut, [0, 0.175, 0.54 * scaleL]);
  addMesh(group, crossGeo, accents.walnut, [0, 0.225, -0.57 * scaleL]);
}

/** 7. Seccional Andes Modular U — Low grounded modular curved-corner sectional matching hero-sofa.jpg */
function buildAndesU(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const isXL = sizeId === 'u360';
  const plinthH = 0.028;
  const seatBaseH = 0.37; // Low grounded lounge seat height
  const backH = 0.72;
  const armW = 0.22;
  const modD = isXL ? 1.02 : 0.96;
  const cornerInnerR = 0.14;
  const cornerOuterR = cornerInnerR + modD; // ~1.10m

  // Pivot for curved corner wedge sits at left-back inner corner
  const cornerX = isXL ? -0.62 : -0.54;
  const cornerZ = -0.32;

  // Subtle recessed dark antislip glides hidden strictly underneath modules
  addMesh(
    group,
    gt.roundedBox(1.85, plinthH, 0.72, 2, 0.008),
    accents.darkPlinth,
    [cornerX + 0.62, plinthH / 2, cornerZ - cornerOuterR + modD / 2]
  );
  addMesh(
    group,
    gt.roundedBox(0.72, plinthH, 0.85, 2, 0.008),
    accents.darkPlinth,
    [cornerX - cornerOuterR + modD / 2, plinthH / 2, cornerZ + 0.25]
  );

  // 1. Curved Radial 90° Corner Wedge Module (left wing <-> main right run)
  // Angle in XZ: shape.rotateX(-PI/2) maps +X -> +X and +Y -> -Z.
  // So shape angle PI/2 = -Z (back), angle PI = -X (left)!
  const wedgeSeat = createArcWedgeXZ(
    gt,
    cornerInnerR,
    cornerOuterR - 0.04,
    seatBaseH - plinthH,
    Math.PI * 0.5,
    Math.PI,
    0.03,
    0.03
  );
  addMesh(group, wedgeSeat, upholstery, [cornerX, plinthH, cornerZ]);

  const wedgeBack = createArcWedgeXZ(
    gt,
    cornerOuterR - 0.27,
    cornerOuterR,
    backH - plinthH,
    Math.PI * 0.5,
    Math.PI,
    0.03,
    0.03
  );
  addMesh(group, wedgeBack, upholstery, [cornerX, plinthH, cornerZ]);

  // 2. Left Deep Lounge Wing (extending forward from the curved corner to left front arm)
  const leftWingLen = isXL ? 0.95 : 0.82;
  const leftSeatW = modD - 0.24;
  const leftWingCenterZ = cornerZ + leftWingLen / 2 + 0.01;
  const leftWingX = cornerX - cornerOuterR + modD / 2;

  // Left modular seat cushion + left thick outer backrest/arm wrap
  addMesh(
    group,
    createSculptedCushion(gt, leftSeatW, seatBaseH - plinthH, leftWingLen, {
      crownY: 0.022,
      crownZ: 0.012,
      radius: 0.04,
    }),
    upholstery,
    [cornerX - cornerInnerR - leftSeatW / 2, plinthH + (seatBaseH - plinthH) / 2, leftWingCenterZ]
  );
  addMesh(
    group,
    gt.roundedBox(armW + 0.03, backH - plinthH, leftWingLen, 4, 0.036),
    upholstery,
    [cornerX - cornerOuterR + (armW + 0.03) / 2, plinthH + (backH - plinthH) / 2, leftWingCenterZ]
  );
  // Thick low rounded front left block arm (matching hero-sofa left foreground!)
  addMesh(
    group,
    gt.roundedBox(armW + 0.02, 0.48, leftWingLen + 0.14, 4, 0.045),
    upholstery,
    [
      leftWingX - modD / 2 + (armW + 0.02) / 2 - 0.03,
      plinthH + 0.24,
      leftWingCenterZ + 0.06,
    ]
  );

  // 3. Right Main Modular Lounge Units (2 wide plush seats + right return arm or U-return if XL)
  const modW = isXL ? 1.02 : 0.94;
  const rightCount = 2;
  for (let i = 0; i < rightCount; i++) {
    const mx = cornerX + modW / 2 + i * (modW + 0.014);
    const baseZ = cornerZ - cornerOuterR + modD / 2;

    // Full-depth low grounded seat block
    const modSeatGeo = createSculptedCushion(gt, modW, seatBaseH - plinthH, modD - 0.24, {
      crownY: 0.024,
      crownZ: 0.016,
      creaseAmp: 0.005,
      radius: 0.042,
    });
    const seatPos: [number, number, number] = [
      mx,
      plinthH + (seatBaseH - plinthH) / 2,
      baseZ + 0.13,
    ];
    addMesh(group, modSeatGeo, upholstery, seatPos);
    addHorizontalPiping(
      group,
      gt,
      pipingMat,
      modW,
      seatBaseH - plinthH,
      modD - 0.24,
      0.042,
      0.0036,
      seatPos
    );

    // Matching modular backrest block
    const backPos: [number, number, number] = [
      mx,
      plinthH + (backH - plinthH) / 2,
      cornerZ - cornerOuterR + 0.135,
    ];
    addMesh(
      group,
      createSculptedCushion(gt, modW, backH - plinthH, 0.26, {
        crownY: 0.014,
        crownZ: 0.022,
        radius: 0.04,
      }),
      upholstery,
      backPos
    );
  }

  const rightEdgeX = cornerX + rightCount * (modW + 0.014);

  if (isXL) {
    // Extra forward lounge return on the right for U-shape XL option
    const rightChaiseLen = 1.65;
    addMesh(
      group,
      createSculptedCushion(gt, 0.92, seatBaseH - plinthH, rightChaiseLen, {
        crownY: 0.024,
        crownZ: 0.016,
        radius: 0.042,
      }),
      upholstery,
      [
        rightEdgeX + 0.46,
        plinthH + (seatBaseH - plinthH) / 2,
        cornerZ - cornerOuterR + rightChaiseLen / 2,
      ]
    );
    addMesh(
      group,
      gt.roundedBox(armW + 0.02, 0.48, rightChaiseLen - 0.12, 4, 0.045),
      upholstery,
      [
        rightEdgeX + 0.92 + armW / 2 - 0.02,
        plinthH + 0.24,
        cornerZ - cornerOuterR + rightChaiseLen / 2 - 0.05,
      ]
    );
  } else {
    // Clean low thick rounded right block arm (matching hero-sofa.jpg)
    addMesh(
      group,
      gt.roundedBox(armW + 0.02, 0.48, modD, 4, 0.045),
      upholstery,
      [rightEdgeX + armW / 2 - 0.01, plinthH + 0.24, cornerZ - cornerOuterR + modD / 2]
    );
  }

  // 4. Three relaxed Belgian linen throw pillows matching hero-sofa.jpg
  const accentPillowMat = createUpholsteryMaterial('#CDC2B0', 'Lino Belga');
  addPinchedThrowPillow(
    group,
    gt,
    accentPillowMat,
    pipingMat,
    0.4,
    0.37,
    0.135,
    [cornerX - cornerOuterR + 0.34, plinthH + 0.46, leftWingCenterZ - 0.12],
    [-0.18, 0.95, 0.1]
  );
  addPinchedThrowPillow(
    group,
    gt,
    accentPillowMat,
    pipingMat,
    0.4,
    0.37,
    0.135,
    [cornerX - 0.26, plinthH + 0.47, cornerZ - cornerOuterR + 0.46],
    [-0.22, 0.45, -0.06]
  );
  addPinchedThrowPillow(
    group,
    gt,
    accentPillowMat,
    pipingMat,
    0.4,
    0.37,
    0.135,
    [rightEdgeX - 0.28, plinthH + 0.47, cornerZ - cornerOuterR + 0.36],
    [-0.22, -0.45, 0.08]
  );

  group.userData.extraMaterials = [accentPillowMat];
}

export function buildSofaModel({
  productId,
  colorHex,
  fabric,
  sizeId,
}: BuildSofaParams): BuiltSofaModel {
  const group = new THREE.Group();
  const gt = new GeometryTracker();
  const upholstery = createUpholsteryMaterial(colorHex, fabric);
  const pipingMat = createPipingMaterial(colorHex, fabric);
  const accents = createAccentMaterials();

  switch (productId) {
    case 'sofa-vitacura-esmeralda':
      buildVitacura(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'seccional-cordillera-arena':
      buildCordillera(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'poltrona-providencia-cuero':
      buildProvidencia(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'poltrona-las-condes-boucle':
      buildLasCondes(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'sofa-lo-barnechea-grafito':
      buildLoBarnechea(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'chaise-costanera-terracota':
      buildChaiseCostanera(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'seccional-andes-modular':
      buildAndesU(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    default:
      buildVitacura(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
  }

  // Center horizontally and ground on y = 0
  const initialBounds = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  initialBounds.getCenter(center);
  group.position.set(-center.x, -initialBounds.min.y, -center.z);
  group.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(group);

  const dispose = () => {
    gt.disposeAll();
    upholstery.dispose();
    pipingMat.dispose();
    accents.dispose();
    const extras = group.userData.extraMaterials as THREE.Material[] | undefined;
    if (extras) {
      extras.forEach((m) => m.dispose());
    }
  };

  return { group, bounds, dispose };
}
