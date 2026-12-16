import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  AccentMaterials,
  createAccentMaterials,
  createPatchworkLeatherMaterial,
  createPipingMaterial,
  createTurquoisePipingMaterial,
  createUpholsteryMaterial,
} from './materials';

export interface BuildSofaParams {
  productId: string;
  colorId?: string;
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

  cylinder(rTop: number, rBot: number, h: number, radialSegs = 20) {
    return this.track(new THREE.CylinderGeometry(rTop, rBot, h, radialSegs));
  }

  sphere(r: number, wSegs = 10, hSegs = 8) {
    return this.track(new THREE.SphereGeometry(r, wSegs, hSegs));
  }

  lathe(points: THREE.Vector2[], segments = 16) {
    return this.track(new THREE.LatheGeometry(points, segments));
  }

  extrude(shape: THREE.Shape, options: THREE.ExtrudeGeometryOptions) {
    return this.track(new THREE.ExtrudeGeometry(shape, options));
  }

  tube(
    curve: THREE.Curve<THREE.Vector3>,
    tubularSegs: number,
    radius: number,
    radialSegs = 6,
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
  rot: [number, number, number] = [0, 0, 0],
  scale?: [number, number, number]
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (scale) {
    mesh.scale.set(scale[0], scale[1], scale[2]);
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Sculpts a subdivided RoundedBox into a plush cushion with natural crown puffing
 * and optional organic upholstery creasing.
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
    segments = 4,
    radius = 0.032,
    crownY = 0.02,
    crownZ = 0.01,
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

function buildRoundedRectXZPoints(
  w: number,
  d: number,
  y: number,
  cornerR: number,
  cornerSteps = 3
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

function addHorizontalPiping(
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
    addMesh(holder, gt.tube(curve, 44, tubeR, 5, true), mat);
  }

  parent.add(holder);
}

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
  const geo = new RoundedBoxGeometry(w, h, thick, 5, 0.024);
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

    const cornerness = Math.pow(Math.abs(nx * ny), 1.4);
    const waistPull = 1 - 0.05 * (1 - cornerness);
    x *= waistPull;
    y *= waistPull;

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
  addMesh(holder, gt.tube(seamCurve, 36, 0.0036, 5, true), pipingMat);

  parent.add(holder);
}

/**
 * Classic turned Chesterfield / vintage wooden bun foot via LatheGeometry.
 */
function createTurnedBunFoot(gt: GeometryTracker, h = 0.105): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.018, 0.0),
    new THREE.Vector2(0.022, h * 0.14),
    new THREE.Vector2(0.017, h * 0.28),
    new THREE.Vector2(0.036, h * 0.56),
    new THREE.Vector2(0.038, h * 0.72),
    new THREE.Vector2(0.026, h * 0.88),
    new THREE.Vector2(0.032, h),
    new THREE.Vector2(0.0, h),
  ];
  return gt.lathe(pts, 14);
}

/**
 * Adds a staggered diamond capitoné tufted panel with true sculpted button dimples
 * and covered 3D button meshes at every dimple site.
 */
function addTuftedPanel(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  buttonMat: THREE.Material,
  w: number,
  h: number,
  d: number,
  cols: number,
  rows: number,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  opts: {
    tuftFront?: boolean;
    tuftBack?: boolean;
    tuftTop?: boolean;
    dimpleDepth?: number;
    puffHeight?: number;
    camelback?: number;
  } = {}
) {
  const {
    tuftFront = true,
    tuftBack = false,
    tuftTop = false,
    dimpleDepth = 0.02,
    puffHeight = 0.014,
    camelback = 0,
  } = opts;

  const segX = Math.max(12, cols * 4);
  const segY = Math.max(6, rows * 4);
  const segZ = tuftTop ? Math.max(8, rows * 4) : 4;

  const geo = new THREE.BoxGeometry(w, h, d, segX, segY, segZ);
  const pAttr = geo.attributes.position;
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;

  // Compute staggered lattice button positions in normalized UV space [-0.5, 0.5]
  const stepX = 1 / Math.max(1.5, cols);
  const stepY = 1 / Math.max(1.2, rows);
  const sites: [number, number][] = [];

  for (let r = 0; r < rows; r++) {
    const ny = -0.5 + (r + 0.5) * stepY;
    const stagger = r % 2 === 1 ? 0.5 * stepX : 0;
    for (let c = 0; c <= cols; c++) {
      const nx = -0.5 + (c + 0.15) * stepX * 0.92 + stagger;
      if (nx > -0.45 && nx < 0.45 && ny > -0.43 && ny < 0.43) {
        sites.push([nx, ny]);
      }
    }
  }

  const computeTuftDisp = (u: number, v: number) => {
    let minD = 999;
    for (let k = 0; k < sites.length; k++) {
      const dx = (u - sites[k][0]) / stepX;
      const dy = (v - sites[k][1]) / stepY;
      const dist = Math.hypot(dx, dy);
      if (dist < minD) minD = dist;
    }
    const dimple = Math.exp(-minD * minD * 14.0);
    const mound = Math.sin(Math.min(1, minD * 1.45) * Math.PI * 0.5);
    const edgeFade =
      Math.cos(Math.min(1, Math.abs(u) * 1.98) * Math.PI * 0.45) *
      Math.cos(Math.min(1, Math.abs(v) * 1.98) * Math.PI * 0.45);
    return (puffHeight * mound - dimpleDepth * dimple) * edgeFade;
  };

  for (let i = 0; i < pAttr.count; i++) {
    let x = pAttr.getX(i);
    let y = pAttr.getY(i);
    let z = pAttr.getZ(i);

    const nx = x / hw; // [-1, 1]
    const ny = y / hh;
    const nz = z / hd;

    // Gentle edge rounding on corners
    const cornerPull =
      0.018 * Math.pow(Math.max(Math.abs(nx), Math.abs(ny)), 4);
    if (Math.abs(ny) > 0.72) {
      y *= 1 - cornerPull * 0.35;
    }

    // Optional camelback arch along top edge
    if (camelback > 0 && ny > -0.2) {
      const topMix = Math.max(0, (ny + 0.2) / 1.2);
      const arch = Math.cos(nx * Math.PI * 1.5) * 0.5 + 0.5;
      y += camelback * arch * topMix;
    }

    const uX = x / w;
    const vY = y / h;

    if (tuftFront && nz > 0.55) {
      const factor = (nz - 0.55) / 0.45;
      z += computeTuftDisp(uX, vY) * factor;
    }
    if (tuftBack && nz < -0.55) {
      const factor = (-nz - 0.55) / 0.45;
      z -= computeTuftDisp(uX, vY) * factor;
    }
    if (tuftTop && ny > 0.55) {
      const factor = (ny - 0.55) / 0.45;
      y += computeTuftDisp(uX, z / d) * factor;
    }

    pAttr.setXYZ(i, x, y, z);
  }

  pAttr.needsUpdate = true;
  geo.computeVertexNormals();
  gt.track(geo);

  const holder = new THREE.Group();
  holder.position.set(pos[0], pos[1], pos[2]);
  holder.rotation.set(rot[0], rot[1], rot[2]);
  addMesh(holder, geo, mat);

  // Place covered buttons inside dimples
  const btnGeo = gt.sphere(0.0095, 8, 6);
  const addButtonsForFace = (axis: 'zFront' | 'zBack' | 'yTop') => {
    for (const [su, sv] of sites) {
      const bx = su * w;
      if (axis === 'zFront') {
        let by = sv * h;
        if (camelback > 0 && sv > -0.1) {
          by += camelback * (Math.cos((su * 2) * Math.PI * 1.5) * 0.5 + 0.5) * 0.4;
        }
        const bz = hd - dimpleDepth * 0.72;
        addMesh(holder, btnGeo, buttonMat, [bx, by, bz], [0, 0, 0], [1, 1, 0.45]);
      } else if (axis === 'zBack') {
        addMesh(
          holder,
          btnGeo,
          buttonMat,
          [bx, sv * h, -hd + dimpleDepth * 0.72],
          [0, 0, 0],
          [1, 1, 0.45]
        );
      } else {
        addMesh(
          holder,
          btnGeo,
          buttonMat,
          [bx, hh - dimpleDepth * 0.72, sv * d],
          [0, 0, 0],
          [1, 0.45, 1]
        );
      }
    }
  };

  if (tuftFront) addButtonsForFace('zFront');
  if (tuftBack) addButtonsForFace('zBack');
  if (tuftTop) addButtonsForFace('yTop');

  parent.add(holder);
}

/**
 * Creates a classic English Chesterfield rolled scroll arm in X-Y extruded along Z.
 * side = -1 (left arm facing +X inward), +1 (right arm facing -X inward).
 */
function addScrolledChesterArm(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  trimMat: THREE.Material,
  buttonMat: THREE.Material,
  side: -1 | 1,
  height: number,
  depth: number,
  armW: number,
  opts: {
    posX: number;
    baseY: number;
    centerZ?: number;
    frontTrimMode?: 'none' | 'piping' | 'nailheads' | 'buttoned';
    innerTufted?: boolean;
    outerTufted?: boolean;
  }
) {
  const {
    posX,
    baseY,
    centerZ = 0,
    frontTrimMode = 'none',
    innerTufted = true,
    outerTufted = false,
  } = opts;

  const holder = new THREE.Group();
  holder.position.set(posX, baseY, centerZ);

  // Draw canonical RIGHT arm profile (inner side at x=0 -> scrolls outward to +armW -> down straight outer wall to y=0)
  // For side = -1 (left arm), mirror X cleanly via holder.scale.x = -1? No, negative scale flips winding!
  // Instead mirror polygon X coords cleanly for side = -1.
  const scrollR = armW * 0.46;
  const pts2D: THREE.Vector2[] = [];
  const dir = side; // +1 right arm (inner at -dir*hw? Let's keep x=0 outer face or inner face cleanly):
  // Let local x=0 be the INNER lower corner of the arm, extending OUTWARD toward x = dir * armW!
  // Wait: if we draw a CCW polygon in (x, y), we push points in right-hand order when dir=+1, and reverse array when dir=-1!
  const rawPts: [number, number][] = [
    [0, 0],
    [armW * 0.78, 0],
    [armW * 0.78, height * 0.68],
  ];
  // Outer scroll arc curling over the crest
  const cx = armW * 0.66;
  const cy = height - scrollR;
  for (let i = 0; i <= 14; i++) {
    const a = -Math.PI * 0.12 + (Math.PI * 1.18 * i) / 14;
    rawPts.push([cx + Math.cos(a) * scrollR * 1.15, cy + Math.sin(a) * scrollR]);
  }
  // Curved inner wall sweeping back down to inner base
  rawPts.push([0.03, height * 0.52]);
  rawPts.push([0, height * 0.25]);

  const ordered = dir === 1 ? rawPts : [...rawPts].reverse();
  for (const [px, py] of ordered) {
    pts2D.push(new THREE.Vector2(dir * px, py));
  }

  const shape = new THREE.Shape();
  shape.moveTo(pts2D[0].x, pts2D[0].y);
  for (let i = 1; i < pts2D.length; i++) {
    shape.lineTo(pts2D[i].x, pts2D[i].y);
  }
  shape.closePath();

  const extrudeLen = depth - 0.05;
  const armGeo = gt.extrude(shape, {
    depth: extrudeLen,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 24,
  });
  armGeo.translate(0, 0, -extrudeLen / 2);
  addMesh(holder, armGeo, mat);

  // Inner angled diamond-tufted cushion pad against inner arm wall
  if (innerTufted) {
    const innerPad = new THREE.Group();
    innerPad.position.set(dir * 0.03, height * 0.56, 0.02);
    innerPad.rotation.set(0, -dir * Math.PI * 0.5, 0);
    addTuftedPanel(
      innerPad,
      gt,
      mat,
      buttonMat,
      depth - 0.18,
      height * 0.44,
      0.06,
      4,
      2,
      [0, 0, 0],
      [-0.16, 0, 0],
      { dimpleDepth: 0.015, puffHeight: 0.01 }
    );
    holder.add(innerPad);
  }

  // Exterior capitoné wall on arms (for Sofá Alonso & Sofá Anís!)
  if (outerTufted) {
    const outerPad = new THREE.Group();
    outerPad.position.set(dir * (armW * 0.78), height * 0.45, 0);
    outerPad.rotation.set(0, dir * Math.PI * 0.5, 0);
    addTuftedPanel(
      outerPad,
      gt,
      mat,
      buttonMat,
      depth - 0.16,
      height * 0.62,
      0.05,
      4,
      3,
      [0, 0, 0],
      [0, 0, 0],
      { dimpleDepth: 0.016, puffHeight: 0.012 }
    );
    holder.add(outerPad);
  }

  // Front scroll perimeter curve (x, y at z = +depth/2 - 0.008)
  const frontZ = extrudeLen / 2 + 0.022;
  const trimCurvePts: THREE.Vector3[] = [];
  for (let i = 1; i < rawPts.length - 1; i++) {
    trimCurvePts.push(new THREE.Vector3(dir * rawPts[i][0], rawPts[i][1], frontZ));
  }

  if (frontTrimMode === 'piping') {
    const curve = new THREE.CatmullRomCurve3(trimCurvePts, false);
    addMesh(holder, gt.tube(curve, 32, 0.0048, 5, false), trimMat);
  } else if (frontTrimMode === 'nailheads') {
    const curve = new THREE.CatmullRomCurve3(trimCurvePts, false);
    const studGeo = gt.sphere(0.0068, 8, 6);
    const count = 24;
    for (let i = 0; i <= count; i++) {
      const pt = curve.getPointAt(i / count);
      addMesh(holder, studGeo, trimMat, [pt.x, pt.y, pt.z], [0, 0, 0], [1, 1, 0.48]);
    }
  } else if (frontTrimMode === 'buttoned') {
    const curve = new THREE.CatmullRomCurve3(trimCurvePts, false);
    const btnGeo = gt.sphere(0.0085, 8, 6);
    for (let i = 1; i < 6; i++) {
      const pt = curve.getPointAt((i / 6) * 0.65);
      addMesh(holder, btnGeo, buttonMat, [pt.x, pt.y, pt.z], [0, 0, 0], [1, 1, 0.5]);
    }
  }

  parent.add(holder);
}

/**
 * Shared Y-Z swept solid timber beam helper (for dining chair rear legs and X pedestal struts).
 */
function createSweptTimberYZ(
  gt: GeometryTracker,
  points: THREE.Vector3[],
  widthX: number,
  heightY: number,
  tubularSegs = 20
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const hx = widthX / 2;
  const hy = heightY / 2;
  const ch = Math.min(hx, hy) * 0.3;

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
      const v = pt.clone().addScaledVector(right, px).addScaledVector(up, py);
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
      indices.push(a, b, d, a, d, c);
    }
  }

  const startCenterIdx = positions.length / 3;
  const p0 = curve.getPointAt(0);
  positions.push(p0.x, p0.y, p0.z);
  uvs.push(0.5, 0.5);
  for (let j = 0; j < pCount; j++) {
    indices.push(startCenterIdx, (j + 1) % pCount, j);
  }

  const endCenterIdx = positions.length / 3;
  const p1 = curve.getPointAt(1);
  positions.push(p1.x, p1.y, p1.z);
  uvs.push(0.5, 0.5);
  const baseEnd = tubularSegs * pCount;
  for (let j = 0; j < pCount; j++) {
    indices.push(endCenterIdx, baseEnd + j, baseEnd + ((j + 1) % pCount));
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return gt.track(geo);
}

/** 1. Chester Premium (200×85 cm · Cognac Chesterfield + Double-Row Tufted Apron + 3 Pillows) */
function buildChesterPremium(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'xl' ? 2.3 : 2.0;
  const depth = sizeId === 'xl' ? 0.88 : 0.85;
  const legH = 0.095;
  const apronH = 0.22;
  const armW = 0.21;
  const innerW = width - armW * 2;
  const deckY = legH + apronH;

  // 4 dark espresso turned wooden bun feet
  const footGeo = createTurnedBunFoot(gt, legH);
  for (const [fx, fz] of [
    [-width / 2 + 0.1, depth / 2 - 0.1],
    [width / 2 - 0.1, depth / 2 - 0.1],
    [-width / 2 + 0.1, -depth / 2 + 0.1],
    [width / 2 - 0.1, -depth / 2 + 0.1],
  ] as [number, number][]) {
    addMesh(group, footGeo, accents.espressoWood, [fx, 0, fz]);
  }

  // Structural base box + double-row diamond button-tufted front apron
  addMesh(
    group,
    gt.roundedBox(innerW + 0.14, apronH, depth - 0.04, 3, 0.02),
    upholstery,
    [0, legH + apronH / 2, 0]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.06,
    apronH - 0.02,
    0.05,
    10,
    2,
    [0, legH + apronH / 2, depth / 2 - 0.032],
    [0, 0, 0],
    { dimpleDepth: 0.015, puffHeight: 0.01 }
  );

  // Scrolled rolled Chesterfield arms flush with backrest
  const armH = 0.455;
  addScrolledChesterArm(group, gt, upholstery, pipingMat, pipingMat, -1, armH, depth, armW, {
    posX: -innerW / 2 - 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
  });
  addScrolledChesterArm(group, gt, upholstery, pipingMat, pipingMat, 1, armH, depth, armW, {
    posX: innerW / 2 + 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
  });

  // Rolled-top diamond capitoné backrest
  const backH = 0.44;
  addMesh(
    group,
    gt.roundedBox(innerW + 0.1, backH - 0.06, 0.15, 3, 0.03),
    upholstery,
    [0, deckY + 0.08, -depth / 2 + 0.08]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.04,
    backH * 0.78,
    0.09,
    9,
    3,
    [0, deckY + 0.21, -depth / 2 + 0.14],
    [-0.12, 0, 0],
    { dimpleDepth: 0.022, puffHeight: 0.015 }
  );
  addMesh(
    group,
    gt.cylinder(0.08, 0.08, innerW + 0.08, 16),
    upholstery,
    [0, legH + armH - 0.05, -depth / 2 + 0.105],
    [0, 0, Math.PI / 2]
  );

  // 2 plump smooth piped seat cushions
  const seatW = (innerW - 0.025) / 2;
  const seatD = depth - 0.18;
  const seatH = 0.145;
  const seatGeo = createSculptedCushion(gt, seatW, seatH, seatD, {
    crownY: 0.022,
    crownZ: 0.014,
    creaseAmp: 0.005,
    radius: 0.032,
  });
  for (let i = 0; i < 2; i++) {
    const cx = -(innerW - 0.01) / 2 + seatW / 2 + i * (seatW + 0.015);
    const pos: [number, number, number] = [cx, deckY + 0.072, 0.045];
    addMesh(group, seatGeo, upholstery, pos);
    addHorizontalPiping(group, gt, pipingMat, seatW, seatH, seatD, 0.032, 0.0042, pos);
  }

  // 3 throw pillows: 2 dark espresso corner cushions + 1 cognac center pillow
  const darkPillowMat = createUpholsteryMaterial('#352118', 'Cuero Ecológico');
  addPinchedThrowPillow(
    group,
    gt,
    darkPillowMat,
    pipingMat,
    0.34,
    0.32,
    0.11,
    [-innerW / 2 + 0.18, deckY + 0.27, -0.05],
    [-0.24, 0.35, 0.08]
  );
  addPinchedThrowPillow(
    group,
    gt,
    darkPillowMat,
    pipingMat,
    0.34,
    0.32,
    0.11,
    [innerW / 2 - 0.18, deckY + 0.27, -0.05],
    [-0.24, -0.35, -0.08]
  );
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.32,
    0.26,
    0.1,
    [0, deckY + 0.2, 0.02],
    [-1.18, 0, 0.04]
  );

  group.userData.extraMaterials = [darkPillowMat];
}

/** 2. Chester Colores (200×85 cm · Patchwork Harlequin Leather + Turquoise Scroll Piping + Buttoned Apron) */
function buildChesterColores(
  group: THREE.Group,
  gt: GeometryTracker,
  solidUpholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  colorId?: string
) {
  const isPatch = colorId === 'patchwork' || !colorId;
  const mainMat = isPatch ? createPatchworkLeatherMaterial() : solidUpholstery;
  const turqPiping = isPatch ? createTurquoisePipingMaterial() : pipingMat;
  const darkBtnMat = accents.espressoWood;

  const width = 2.0;
  const depth = 0.85;
  const legH = 0.095;
  const apronH = 0.22;
  const armW = 0.21;
  const innerW = width - armW * 2;
  const deckY = legH + apronH;

  const footGeo = createTurnedBunFoot(gt, legH);
  for (const [fx, fz] of [
    [-width / 2 + 0.1, depth / 2 - 0.1],
    [width / 2 - 0.1, depth / 2 - 0.1],
    [-width / 2 + 0.1, -depth / 2 + 0.1],
    [width / 2 - 0.1, -depth / 2 + 0.1],
  ] as [number, number][]) {
    addMesh(group, footGeo, accents.matteBlackSteel, [fx, 0, fz]);
  }

  // Color-blocked buttoned apron
  addMesh(
    group,
    gt.roundedBox(innerW + 0.14, apronH, depth - 0.04, 3, 0.02),
    mainMat,
    [0, legH + apronH / 2, 0]
  );
  addTuftedPanel(
    group,
    gt,
    mainMat,
    darkBtnMat,
    innerW + 0.06,
    apronH - 0.03,
    0.05,
    8,
    1,
    [0, legH + apronH / 2, depth / 2 - 0.032],
    [0, 0, 0],
    { dimpleDepth: 0.015, puffHeight: 0.01 }
  );

  // Horizontal turquoise seam piping line separating seat deck & lower apron
  const railPipingCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-innerW / 2 - 0.03, deckY - 0.005, depth / 2 - 0.01),
    new THREE.Vector3(0, deckY - 0.005, depth / 2 - 0.01),
    new THREE.Vector3(innerW / 2 + 0.03, deckY - 0.005, depth / 2 - 0.01),
  ]);
  addMesh(group, gt.tube(railPipingCurve, 20, 0.005, 5, false), turqPiping);

  // Scrolled arms highlighted with turquoise piping around the entire volute front outline!
  const armH = 0.455;
  addScrolledChesterArm(group, gt, mainMat, turqPiping, darkBtnMat, -1, armH, depth, armW, {
    posX: -innerW / 2 - 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
  });
  addScrolledChesterArm(group, gt, mainMat, turqPiping, darkBtnMat, 1, armH, depth, armW, {
    posX: innerW / 2 + 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
  });

  // Deep diamond capitoné backrest
  const backH = 0.44;
  addMesh(
    group,
    gt.roundedBox(innerW + 0.1, backH - 0.06, 0.15, 3, 0.03),
    mainMat,
    [0, deckY + 0.08, -depth / 2 + 0.08]
  );
  addTuftedPanel(
    group,
    gt,
    mainMat,
    darkBtnMat,
    innerW + 0.04,
    backH * 0.78,
    0.09,
    9,
    3,
    [0, deckY + 0.21, -depth / 2 + 0.14],
    [-0.12, 0, 0],
    { dimpleDepth: 0.024, puffHeight: 0.016 }
  );
  addMesh(
    group,
    gt.cylinder(0.08, 0.08, innerW + 0.08, 16),
    mainMat,
    [0, legH + armH - 0.05, -depth / 2 + 0.105],
    [0, 0, Math.PI / 2]
  );

  // Segmented plush tufted patchwork seat deck
  const seatGeo = createSculptedCushion(gt, innerW + 0.01, 0.13, depth - 0.18, {
    crownY: 0.02,
    crownZ: 0.012,
    radius: 0.03,
  });
  addMesh(group, seatGeo, mainMat, [0, deckY + 0.065, 0.045]);

  if (isPatch) {
    group.userData.extraMaterials = [mainMat, turqPiping];
  }
}

/** 3. Chester Seccional (250×200 cm · L-Shape Wraparound Chesterfield) */
function buildChesterSeccional(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const mirror = sizeId === 'izq' ? -1 : 1; // Default matches photo: left chaise wing extending forward!
  const width = 2.5;
  const wingDepth = 2.0;
  const mainDepth = 0.88;
  const legH = 0.09;
  const apronH = 0.21;
  const armW = 0.2;
  const deckY = legH + apronH;
  const chaiseW = 0.88;
  const zBack = -(wingDepth - mainDepth) / 2;

  const holder = new THREE.Group();

  // Turned dark espresso bun feet
  const footGeo = createTurnedBunFoot(gt, legH);
  for (const [fx, fz] of [
    [-width / 2 + 0.1, wingDepth / 2 - 0.1],
    [-width / 2 + chaiseW - 0.08, wingDepth / 2 - 0.1],
    [width / 2 - 0.1, zBack + mainDepth / 2 - 0.1],
    [-width / 2 + 0.1, zBack - mainDepth / 2 + 0.1],
    [width / 2 - 0.1, zBack - mainDepth / 2 + 0.1],
  ] as [number, number][]) {
    addMesh(holder, footGeo, accents.espressoWood, [mirror * fx, 0, fz]);
  }

  // Main sofa apron + wing chaise apron
  addMesh(
    holder,
    gt.roundedBox(width - 0.04, apronH, mainDepth - 0.04, 3, 0.02),
    upholstery,
    [0, legH + apronH / 2, zBack]
  );
  addMesh(
    holder,
    gt.roundedBox(chaiseW - 0.04, apronH, wingDepth - 0.04, 3, 0.02),
    upholstery,
    [mirror * (-width / 2 + chaiseW / 2), legH + apronH / 2, 0]
  );

  // Tufted front aprons on both the main run and chaise front/side
  addTuftedPanel(
    holder,
    gt,
    upholstery,
    pipingMat,
    width - chaiseW - armW,
    apronH - 0.02,
    0.05,
    7,
    2,
    [mirror * (chaiseW / 2 - armW / 2), legH + apronH / 2, zBack + mainDepth / 2 - 0.03],
    [0, 0, 0],
    { dimpleDepth: 0.015, puffHeight: 0.01 }
  );
  addTuftedPanel(
    holder,
    gt,
    upholstery,
    pipingMat,
    chaiseW - armW - 0.04,
    apronH - 0.02,
    0.05,
    4,
    2,
    [mirror * (-width / 2 + armW + (chaiseW - armW) / 2 - 0.02), legH + apronH / 2, wingDepth / 2 - 0.03],
    [0, 0, 0],
    { dimpleDepth: 0.015, puffHeight: 0.01 }
  );

  // Scrolled rolled arms on outer ends (left end along wing, right end along main sofa)
  const armH = 0.45;
  addScrolledChesterArm(holder, gt, upholstery, pipingMat, pipingMat, -1, armH, wingDepth, armW, {
    posX: mirror * (-width / 2 + armW * 0.9),
    baseY: legH,
    centerZ: 0,
    frontTrimMode: 'piping',
  });
  addScrolledChesterArm(holder, gt, upholstery, pipingMat, pipingMat, 1, armH, mainDepth, armW, {
    posX: mirror * (width / 2 - armW * 0.9),
    baseY: legH,
    centerZ: zBack,
    frontTrimMode: 'piping',
  });

  // Backrest frame + wraparound deep diamond capitoné backrest along main back
  const innerBackW = width - armW * 2;
  addMesh(
    holder,
    gt.roundedBox(width - 0.04, 0.42, 0.16, 3, 0.03),
    upholstery,
    [0, deckY + 0.11, zBack - mainDepth / 2 + 0.08]
  );
  addTuftedPanel(
    holder,
    gt,
    upholstery,
    pipingMat,
    innerBackW,
    0.34,
    0.09,
    10,
    3,
    [0, deckY + 0.2, zBack - mainDepth / 2 + 0.14],
    [-0.12, 0, 0],
    { dimpleDepth: 0.022, puffHeight: 0.014 }
  );
  addMesh(
    holder,
    gt.cylinder(0.08, 0.08, width - armW * 1.4, 16),
    upholstery,
    [0, legH + armH - 0.05, zBack - mainDepth / 2 + 0.105],
    [0, 0, Math.PI / 2]
  );

  // Chaise seat cushion + 2 main piped cushions
  const seatH = 0.145;
  const chaiseSeatW = chaiseW - armW - 0.01;
  const chaiseSeatD = wingDepth - 0.18;
  const chaisePos: [number, number, number] = [
    mirror * (-width / 2 + armW + chaiseSeatW / 2 - 0.02),
    deckY + 0.072,
    0.045,
  ];
  addMesh(
    holder,
    createSculptedCushion(gt, chaiseSeatW, seatH, chaiseSeatD, {
      crownY: 0.02,
      crownZ: 0.014,
      radius: 0.032,
    }),
    upholstery,
    chaisePos
  );
  addHorizontalPiping(
    holder,
    gt,
    pipingMat,
    chaiseSeatW,
    seatH,
    chaiseSeatD,
    0.032,
    0.004,
    chaisePos
  );

  const mainInnerW = width - chaiseW - armW - 0.02;
  const eachSeatW = (mainInnerW - 0.014) / 2;
  const eachSeatD = mainDepth - 0.18;
  const seatGeo = createSculptedCushion(gt, eachSeatW, seatH, eachSeatD, {
    crownY: 0.02,
    crownZ: 0.012,
    radius: 0.03,
  });
  for (let i = 0; i < 2; i++) {
    const cx = mirror * (-width / 2 + chaiseW + eachSeatW / 2 + i * (eachSeatW + 0.014));
    const pos: [number, number, number] = [cx, deckY + 0.072, zBack + 0.045];
    addMesh(holder, seatGeo, upholstery, pos);
    addHorizontalPiping(holder, gt, pipingMat, eachSeatW, seatH, eachSeatD, 0.03, 0.004, pos);
  }

  // Two corner accent throw pillows
  addPinchedThrowPillow(
    holder,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.32,
    0.11,
    [mirror * (-width / 2 + armW + 0.16), deckY + 0.27, zBack - 0.04],
    [-0.24, mirror * 0.55, mirror * 0.08]
  );
  addPinchedThrowPillow(
    holder,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.32,
    0.11,
    [mirror * (-width / 2 + armW + 0.36), deckY + 0.27, zBack - 0.1],
    [-0.24, mirror * 0.2, 0]
  );

  group.add(holder);
}

/** 4. Chester Tradicional (200×85 cm · Light Pine Bun Feet + Linen + 4 Pillows) */
function buildChesterTradicional(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials
) {
  const width = 2.0;
  const depth = 0.85;
  const legH = 0.1;
  const apronH = 0.22;
  const armW = 0.21;
  const innerW = width - armW * 2;
  const deckY = legH + apronH;

  // Natural light pine turned wooden bun feet
  const footGeo = createTurnedBunFoot(gt, legH);
  for (const [fx, fz] of [
    [-width / 2 + 0.11, depth / 2 - 0.11],
    [width / 2 - 0.11, depth / 2 - 0.11],
    [-width / 2 + 0.11, -depth / 2 + 0.11],
    [width / 2 - 0.11, -depth / 2 + 0.11],
  ] as [number, number][]) {
    addMesh(group, footGeo, accents.pine, [fx, 0, fz]);
  }

  // Base + single-row buttoned lower apron
  addMesh(
    group,
    gt.roundedBox(innerW + 0.14, apronH, depth - 0.04, 3, 0.02),
    upholstery,
    [0, legH + apronH / 2, 0]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.06,
    apronH - 0.02,
    0.05,
    9,
    1,
    [0, legH + apronH / 2, depth / 2 - 0.032],
    [0, 0, 0],
    { dimpleDepth: 0.016, puffHeight: 0.012 }
  );

  const armH = 0.46;
  addScrolledChesterArm(group, gt, upholstery, pipingMat, pipingMat, -1, armH, depth, armW, {
    posX: -innerW / 2 - 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
  });
  addScrolledChesterArm(group, gt, upholstery, pipingMat, pipingMat, 1, armH, depth, armW, {
    posX: innerW / 2 + 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
  });

  // Backrest capitoné
  const backH = 0.44;
  addMesh(
    group,
    gt.roundedBox(innerW + 0.1, backH - 0.06, 0.15, 3, 0.03),
    upholstery,
    [0, deckY + 0.08, -depth / 2 + 0.08]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.04,
    backH * 0.78,
    0.09,
    9,
    3,
    [0, deckY + 0.21, -depth / 2 + 0.14],
    [-0.12, 0, 0],
    { dimpleDepth: 0.022, puffHeight: 0.015 }
  );
  addMesh(
    group,
    gt.cylinder(0.08, 0.08, innerW + 0.08, 16),
    upholstery,
    [0, legH + armH - 0.05, -depth / 2 + 0.105],
    [0, 0, Math.PI / 2]
  );

  // 2 crisp thick smooth piped seat cushions
  const seatW = (innerW - 0.025) / 2;
  const seatD = depth - 0.18;
  const seatH = 0.15;
  const seatGeo = createSculptedCushion(gt, seatW, seatH, seatD, {
    crownY: 0.02,
    crownZ: 0.012,
    radius: 0.028,
  });
  for (let i = 0; i < 2; i++) {
    const cx = -(innerW - 0.01) / 2 + seatW / 2 + i * (seatW + 0.015);
    const pos: [number, number, number] = [cx, deckY + 0.075, 0.045];
    addMesh(group, seatGeo, upholstery, pos);
    addHorizontalPiping(group, gt, pipingMat, seatW, seatH, seatD, 0.028, 0.004, pos);
  }

  // 4 matching linen throw pillows (2 per side)
  const pillowPositions: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [-innerW / 2 + 0.16, deckY + 0.28, -0.05], rot: [-0.22, 0.5, 0.1] },
    { pos: [-innerW / 2 + 0.34, deckY + 0.27, 0.01], rot: [-0.22, 0.22, 0.04] },
    { pos: [innerW / 2 - 0.16, deckY + 0.28, -0.05], rot: [-0.22, -0.5, -0.1] },
    { pos: [innerW / 2 - 0.34, deckY + 0.27, 0.01], rot: [-0.22, -0.22, -0.04] },
  ];
  for (const p of pillowPositions) {
    addPinchedThrowPillow(group, gt, upholstery, pipingMat, 0.33, 0.32, 0.11, p.pos, p.rot);
  }
}

/** 5. Sofá Chesterfit Estilo (200×85 cm · Brass Nailheads + Full Capitoné Seat + Undulating Camelback) */
function buildChesterfit(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials
) {
  const width = 2.0;
  const depth = 0.85;
  const legH = 0.095;
  const apronH = 0.2;
  const armW = 0.22;
  const innerW = width - armW * 2;
  const deckY = legH + apronH;

  // Walnut bun feet
  const footGeo = createTurnedBunFoot(gt, legH);
  for (const [fx, fz] of [
    [-width / 2 + 0.11, depth / 2 - 0.11],
    [width / 2 - 0.11, depth / 2 - 0.11],
    [-width / 2 + 0.11, -depth / 2 + 0.11],
    [width / 2 - 0.11, -depth / 2 + 0.11],
  ] as [number, number][]) {
    addMesh(group, footGeo, accents.walnut, [fx, 0, fz]);
  }

  // Base + buttoned front apron
  addMesh(
    group,
    gt.roundedBox(innerW + 0.14, apronH, depth - 0.04, 3, 0.02),
    upholstery,
    [0, legH + apronH / 2, 0]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.06,
    apronH - 0.02,
    0.05,
    9,
    1,
    [0, legH + apronH / 2, depth / 2 - 0.032],
    [0, 0, 0],
    { dimpleDepth: 0.016, puffHeight: 0.011 }
  );

  // Signature scrolled arms with 3D BRASS NAILHEADS tracing the entire front scroll outlines!
  const armH = 0.47;
  addScrolledChesterArm(
    group,
    gt,
    upholstery,
    accents.brushedBrass,
    pipingMat,
    -1,
    armH,
    depth,
    armW,
    {
      posX: -innerW / 2 - 0.01,
      baseY: legH,
      frontTrimMode: 'nailheads',
    }
  );
  addScrolledChesterArm(
    group,
    gt,
    upholstery,
    accents.brushedBrass,
    pipingMat,
    1,
    armH,
    depth,
    armW,
    {
      posX: innerW / 2 + 0.01,
      baseY: legH,
      frontTrimMode: 'nailheads',
    }
  );

  // Undulating camelback diamond-tufted backrest
  const backH = 0.45;
  addMesh(
    group,
    gt.roundedBox(innerW + 0.1, backH - 0.06, 0.15, 3, 0.03),
    upholstery,
    [0, deckY + 0.08, -depth / 2 + 0.08]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.06,
    backH * 0.82,
    0.1,
    9,
    3,
    [0, deckY + 0.22, -depth / 2 + 0.14],
    [-0.12, 0, 0],
    { dimpleDepth: 0.024, puffHeight: 0.016, camelback: 0.042 }
  );

  // Fully diamond-tufted capitoné continuous bench seat!
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.02,
    0.135,
    depth - 0.18,
    9,
    2,
    [0, deckY + 0.068, 0.045],
    [0, 0, 0],
    { tuftFront: true, tuftTop: true, dimpleDepth: 0.02, puffHeight: 0.014 }
  );
}

/** 6. Sofá Alonso (200×85 cm · Exterior Arm Capitoné + 3 Tailored Piped Seat Cushions) */
function buildSofaAlonso(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials
) {
  const width = 2.0;
  const depth = 0.85;
  const legH = 0.105;
  const apronH = 0.18;
  const armW = 0.21;
  const innerW = width - armW * 2;
  const deckY = legH + apronH;

  const footGeo = createTurnedBunFoot(gt, legH);
  for (const [fx, fz] of [
    [-width / 2 + 0.11, depth / 2 - 0.11],
    [width / 2 - 0.11, depth / 2 - 0.11],
    [-width / 2 + 0.11, -depth / 2 + 0.11],
    [width / 2 - 0.11, -depth / 2 + 0.11],
  ] as [number, number][]) {
    addMesh(group, footGeo, accents.walnut, [fx, 0, fz]);
  }

  // Smooth tailored lower apron deck (no buttons on apron in Alonso photo!)
  addMesh(
    group,
    gt.roundedBox(width - 0.08, apronH, depth - 0.04, 3, 0.02),
    upholstery,
    [0, legH + apronH / 2, 0]
  );

  // Gently scrolled arms with FULL EXTERIOR CAPITONÉ on outer walls & inner backrest!
  const armH = 0.48;
  addScrolledChesterArm(group, gt, upholstery, pipingMat, pipingMat, -1, armH, depth, armW, {
    posX: -innerW / 2 - 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
    outerTufted: true,
  });
  addScrolledChesterArm(group, gt, upholstery, pipingMat, pipingMat, 1, armH, depth, armW, {
    posX: innerW / 2 + 0.01,
    baseY: legH,
    frontTrimMode: 'piping',
    outerTufted: true,
  });

  // Inner backrest capitoné
  addMesh(
    group,
    gt.roundedBox(innerW + 0.1, 0.44, 0.16, 3, 0.03),
    upholstery,
    [0, deckY + 0.13, -depth / 2 + 0.08]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW + 0.04,
    0.36,
    0.09,
    8,
    3,
    [0, deckY + 0.22, -depth / 2 + 0.14],
    [-0.12, 0, 0],
    { dimpleDepth: 0.022, puffHeight: 0.015 }
  );

  // 3 crisply segmented piped seat cushions (exact match to sofa-alonso.jpg)
  const gap = 0.012;
  const seatW = (innerW - 0.02 - gap * 2) / 3;
  const seatD = depth - 0.18;
  const seatH = 0.145;
  const seatGeo = createSculptedCushion(gt, seatW, seatH, seatD, {
    crownY: 0.018,
    crownZ: 0.012,
    radius: 0.024,
  });
  for (let i = 0; i < 3; i++) {
    const cx = -(innerW - 0.02) / 2 + seatW / 2 + i * (seatW + gap);
    const pos: [number, number, number] = [cx, deckY + 0.072, 0.045];
    addMesh(group, seatGeo, upholstery, pos);
    addHorizontalPiping(group, gt, pipingMat, seatW, seatH, seatD, 0.024, 0.0038, pos);
  }

  // Accent pillow
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.32,
    0.11,
    [innerW / 2 - 0.22, deckY + 0.27, -0.05],
    [-0.24, -0.3, -0.06]
  );
}

/** 7. Sofá Anís (200×85 cm · Tuxedo 3 Cuerpos + Exterior Arm Capitoné + Single Bench Cushion) */
function buildSofaAnis(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials
) {
  const width = 2.0;
  const depth = 0.85;
  const legH = 0.115;
  const deckH = 0.18;
  const armW = 0.18;
  const bodyH = 0.58; // Equal-height Tuxedo silhouette!
  const innerW = width - armW * 2;
  const deckY = legH + deckH;

  // Tapered espresso legs
  const legGeo = gt.cylinder(0.026, 0.016, legH, 16);
  for (const [lx, lz] of [
    [-width / 2 + 0.1, depth / 2 - 0.1],
    [width / 2 - 0.1, depth / 2 - 0.1],
    [-width / 2 + 0.1, -depth / 2 + 0.1],
    [width / 2 - 0.1, -depth / 2 + 0.1],
  ] as [number, number][]) {
    addMesh(group, legGeo, accents.espressoWood, [lx, legH / 2, lz]);
  }

  // Smooth tailored lower base deck
  addMesh(
    group,
    gt.roundedBox(width - 0.02, deckH, depth - 0.02, 3, 0.02),
    upholstery,
    [0, legH + deckH / 2, 0]
  );

  // Squared high Tuxedo arms with interior & exterior diamond capitoné
  const armGeo = gt.roundedBox(armW, bodyH, depth, 3, 0.024);
  for (const side of [-1, 1] as const) {
    const ax = side * (width / 2 - armW / 2);
    addMesh(group, armGeo, upholstery, [ax, legH + bodyH / 2, 0]);

    // Exterior capitoné grid on outside wall
    const extPad = new THREE.Group();
    extPad.position.set(side * (width / 2 - 0.018), legH + bodyH * 0.56, 0);
    extPad.rotation.set(0, side * Math.PI * 0.5, 0);
    addTuftedPanel(
      extPad,
      gt,
      upholstery,
      pipingMat,
      depth - 0.12,
      bodyH * 0.72,
      0.04,
      4,
      3,
      [0, 0, 0],
      [0, 0, 0],
      { dimpleDepth: 0.016, puffHeight: 0.012 }
    );
    group.add(extPad);

    // Interior capitoné grid inside arm
    const intPad = new THREE.Group();
    intPad.position.set(side * (innerW / 2 + 0.018), deckY + (bodyH - deckH) * 0.55, 0.03);
    intPad.rotation.set(0, -side * Math.PI * 0.5, 0);
    addTuftedPanel(
      intPad,
      gt,
      upholstery,
      pipingMat,
      depth - 0.18,
      bodyH - deckH - 0.06,
      0.04,
      3,
      2,
      [0, 0, 0],
      [0, 0, 0],
      { dimpleDepth: 0.014, puffHeight: 0.01 }
    );
    group.add(intPad);
  }

  // Equal-height Tuxedo backrest + deep diamond capitoné
  addMesh(
    group,
    gt.roundedBox(innerW + 0.06, bodyH, 0.17, 3, 0.024),
    upholstery,
    [0, legH + bodyH / 2, -depth / 2 + 0.085]
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    innerW - 0.01,
    bodyH - deckH - 0.04,
    0.08,
    8,
    3,
    [0, deckY + (bodyH - deckH) / 2, -depth / 2 + 0.16],
    [-0.08, 0, 0],
    { dimpleDepth: 0.02, puffHeight: 0.014 }
  );

  // Single continuous thick smooth bench seat cushion
  const seatH = 0.145;
  const seatD = depth - 0.16;
  const seatPos: [number, number, number] = [0, deckY + seatH / 2, 0.055];
  addMesh(
    group,
    createSculptedCushion(gt, innerW - 0.015, seatH, seatD, {
      crownY: 0.016,
      crownZ: 0.01,
      radius: 0.024,
    }),
    upholstery,
    seatPos
  );
  addHorizontalPiping(
    group,
    gt,
    pipingMat,
    innerW - 0.015,
    seatH,
    seatD,
    0.024,
    0.004,
    seatPos
  );

  // 2 matching throw pillows
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.33,
    0.11,
    [-0.18, deckY + 0.28, -0.05],
    [-0.2, 0.3, 0.08]
  );
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.33,
    0.11,
    [0.24, deckY + 0.28, -0.04],
    [-0.22, -0.22, -0.06]
  );
}

/** 8. Sofá Adonay (200×85 cm · Bulbous Wraparound Bouclé Arms + Glossy Mahogany Corner Fins) */
function buildSofaAdonay(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials
) {
  const width = 2.0;
  const depth = 0.85;
  const armW = 0.27;
  const armH = 0.64;
  const innerW = width - armW * 2;
  const baseH = 0.22;

  // Hidden low glides
  addMesh(
    group,
    gt.roundedBox(width - 0.14, 0.022, depth - 0.12, 2, 0.008),
    accents.darkPlinth,
    [0, 0.011, 0]
  );

  // Grounded plush base deck
  addMesh(
    group,
    gt.roundedBox(innerW + 0.12, baseH, depth - 0.03, 4, 0.035),
    upholstery,
    [0, 0.02 + baseH / 2, 0]
  );

  // Bulbous softly-rounded barrel arms wrapping down to the floor + curved mahogany corner fins!
  const armGeo = createSculptedCushion(gt, armW, armH, depth, {
    crownY: 0.028,
    crownZ: 0.022,
    radius: 0.11,
  });

  // Sculpted curved vertical corner mahogany wood fin shape (hugging lower outer corner of arm)
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.068, 0);
  finShape.lineTo(0.068, 0.055);
  finShape.quadraticCurveTo(0.045, 0.28, 0.02, 0.34);
  finShape.quadraticCurveTo(0.0, 0.34, 0, 0.22);
  finShape.closePath();

  const finGeo = gt.extrude(finShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  finGeo.translate(-0.02, 0, -0.025);

  for (const side of [-1, 1] as const) {
    const ax = side * (width / 2 - armW / 2);
    addMesh(group, armGeo, upholstery, [ax, 0.02 + armH / 2, 0]);

    // Front and rear mahogany decorative corner wood fins
    for (const zSide of [-1, 1] as const) {
      const fin = addMesh(
        group,
        finGeo,
        accents.mahogany,
        [side * (width / 2 - 0.055), 0.012, zSide * (depth / 2 - 0.07)],
        [0, side === 1 ? Math.PI : 0, 0]
      );
      void fin;
    }
  }

  // Smooth rounded low backrest
  addMesh(
    group,
    createSculptedCushion(gt, innerW + 0.08, 0.56, 0.2, {
      crownY: 0.022,
      crownZ: 0.02,
      radius: 0.075,
    }),
    upholstery,
    [0, 0.02 + 0.32, -depth / 2 + 0.11]
  );

  // Wide thick continuous plump seat cushion overhanging smoothly
  const seatH = 0.175;
  addMesh(
    group,
    createSculptedCushion(gt, innerW + 0.01, seatH, depth - 0.15, {
      crownY: 0.026,
      crownZ: 0.024,
      radius: 0.062,
    }),
    upholstery,
    [0, 0.02 + baseH + seatH / 2 - 0.02, 0.05]
  );

  // Throw pillows: 1 matching bouclé + 1 warm mustard-yellow accent pillow (#D9A726)
  const mustardMat = createUpholsteryMaterial('#D9A726', 'Bouclé Europeo');
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.35,
    0.34,
    0.12,
    [-innerW / 2 + 0.18, 0.02 + baseH + seatH + 0.13, -0.1],
    [-0.18, 0.35, 0.06]
  );
  addPinchedThrowPillow(
    group,
    gt,
    mustardMat,
    pipingMat,
    0.34,
    0.33,
    0.12,
    [-innerW / 2 + 0.38, 0.02 + baseH + seatH + 0.12, -0.02],
    [-0.15, 0.16, -0.05]
  );

  group.userData.extraMaterials = [mustardMat];
}

/** 9. Sofá Inglaterra (200×85 cm · Modern Vertical Channel-Tufted Continuous Ribs + Walnut Block Feet) */
function buildSofaInglaterra(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials
) {
  const width = 2.0;
  const depth = 0.85;
  const footH = 0.052;
  const armW = 0.22;
  const armH = 0.63;
  const innerW = width - armW * 2;

  // Low dark walnut rectangular corner block feet
  const footGeo = gt.roundedBox(0.12, footH, 0.08, 2, 0.01);
  for (const [fx, fz] of [
    [-width / 2 + 0.09, depth / 2 - 0.09],
    [width / 2 - 0.09, depth / 2 - 0.09],
    [-width / 2 + 0.09, -depth / 2 + 0.09],
    [width / 2 - 0.09, -depth / 2 + 0.09],
  ] as [number, number][]) {
    addMesh(group, footGeo, accents.walnut, [fx, footH / 2, fz]);
  }

  // Thick softly-rounded vertical arms flush with back height
  const armGeo = createSculptedCushion(gt, armW, armH, depth, {
    crownY: 0.022,
    crownZ: 0.018,
    radius: 0.08,
  });
  addMesh(group, armGeo, upholstery, [-width / 2 + armW / 2, footH + armH / 2, 0]);
  addMesh(group, armGeo, upholstery, [width / 2 - armW / 2, footH + armH / 2, 0]);

  // Clean structural rear frame + base core
  addMesh(
    group,
    gt.roundedBox(innerW + 0.08, armH - 0.03, 0.16, 3, 0.03),
    upholstery,
    [0, footH + (armH - 0.03) / 2, -depth / 2 + 0.08]
  );
  addMesh(
    group,
    gt.roundedBox(innerW + 0.08, 0.26, depth - 0.08, 3, 0.03),
    upholstery,
    [0, footH + 0.13, 0.02]
  );

  // 8 continuous plump vertical channel-tufted ribs (backrest -> seat -> front waterfall skirt)
  const ribCount = 8;
  const ribW = (innerW - 0.01) / ribCount;
  const backRibGeo = createSculptedCushion(gt, ribW - 0.008, 0.39, 0.14, {
    crownY: 0.008,
    crownZ: 0.024,
    radius: 0.032,
  });
  const seatRibGeo = createSculptedCushion(gt, ribW - 0.008, 0.32, depth - 0.14, {
    crownY: 0.02,
    crownZ: 0.026,
    radius: 0.038,
  });

  for (let i = 0; i < ribCount; i++) {
    const rx = -(innerW - 0.01) / 2 + ribW / 2 + i * ribW;
    // Upright backrest rib
    addMesh(group, backRibGeo, upholstery, [rx, footH + 0.44, -depth / 2 + 0.2], [-0.1, 0, 0]);
    // Deep seat + front skirt rib flush down to base
    addMesh(group, seatRibGeo, upholstery, [rx, footH + 0.175, 0.06]);
  }

  // 2 textured cream pillows on left side matching sofa-inglaterra.jpg
  const creamPillowMat = createUpholsteryMaterial('#E3DACB', 'Bouclé Europeo');
  addPinchedThrowPillow(
    group,
    gt,
    creamPillowMat,
    pipingMat,
    0.34,
    0.33,
    0.11,
    [-innerW / 2 + 0.19, footH + 0.46, -0.1],
    [-0.18, 0.28, 0.06]
  );
  addPinchedThrowPillow(
    group,
    gt,
    creamPillowMat,
    pipingMat,
    0.34,
    0.33,
    0.11,
    [-innerW / 2 + 0.43, footH + 0.45, -0.14],
    [-0.16, 0.08, -0.04]
  );

  group.userData.extraMaterials = [creamPillowMat];
}

/**
 * Detailed capitoné velvet dining chair (with scrolled top back + turned wood legs + optional armrests w/ studs).
 */
function buildGaviotaDiningChair(
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  woodMat: THREE.Material,
  brassMat: THREE.Material,
  isArmchair: boolean
): THREE.Group {
  const chair = new THREE.Group();
  const seatH = 0.45;
  const seatW = isArmchair ? 0.52 : 0.47;
  const seatD = 0.46;

  // Tapered wooden legs (straight front legs, gracefully swept back legs)
  const frontLegGeo = createSweptTimberYZ(
    gt,
    [new THREE.Vector3(0, 0, seatD / 2 - 0.04), new THREE.Vector3(0, seatH - 0.05, seatD / 2 - 0.045)],
    0.036,
    0.036,
    8
  );
  const backLegGeo = createSweptTimberYZ(
    gt,
    [
      new THREE.Vector3(0, 0, -seatD / 2 - 0.025),
      new THREE.Vector3(0, seatH * 0.55, -seatD / 2 + 0.025),
      new THREE.Vector3(0, seatH, -seatD / 2 + 0.04),
    ],
    0.038,
    0.038,
    12
  );

  for (const side of [-1, 1]) {
    addMesh(chair, frontLegGeo, woodMat, [side * (seatW / 2 - 0.035), 0, 0]);
    addMesh(chair, backLegGeo, woodMat, [side * (seatW / 2 - 0.035), 0, 0]);
  }

  // Seat apron & upholstered seat cushion
  addMesh(
    chair,
    gt.roundedBox(seatW, 0.095, seatD, 3, 0.022),
    upholstery,
    [0, seatH - 0.015, 0]
  );
  addHorizontalPiping(chair, gt, pipingMat, seatW, 0.095, seatD, 0.022, 0.0032, [
    0,
    seatH - 0.015,
    0,
  ]);

  // High rolled-top capitoné backrest
  const backH = 0.52;
  addMesh(
    chair,
    gt.roundedBox(seatW - 0.02, backH, 0.08, 3, 0.024),
    upholstery,
    [0, seatH + backH / 2 - 0.02, -seatD / 2 + 0.045],
    [-0.1, 0, 0]
  );
  addMesh(
    chair,
    gt.cylinder(0.046, 0.046, seatW - 0.02, 12),
    upholstery,
    [0, seatH + backH - 0.03, -seatD / 2 + 0.01],
    [0, 0, Math.PI / 2]
  );
  addTuftedPanel(
    chair,
    gt,
    upholstery,
    pipingMat,
    seatW - 0.05,
    backH - 0.08,
    0.05,
    3,
    3,
    [0, seatH + backH / 2 - 0.02, -seatD / 2 + 0.075],
    [-0.1, 0, 0],
    { dimpleDepth: 0.014, puffHeight: 0.01 }
  );

  // Sloped upholstered armrests + bronze stud row for the 2 head armchairs
  if (isArmchair) {
    const armGeo = gt.roundedBox(0.055, 0.16, seatD - 0.08, 3, 0.02);
    const studGeo = gt.sphere(0.0048, 6, 5);
    for (const side of [-1, 1]) {
      const ax = side * (seatW / 2 - 0.025);
      addMesh(chair, armGeo, upholstery, [ax, seatH + 0.11, -0.02], [-0.14, 0, 0]);
      for (let s = 0; s < 5; s++) {
        addMesh(chair, studGeo, brassMat, [
          ax + side * 0.026,
          seatH + 0.06 + s * 0.026,
          seatD / 2 - 0.05,
        ]);
      }
    }
  }

  return chair;
}

/** 10. Comedor Gaviota (200×100 cm Pino/Castaño Double-X Pedestal Table + 8 Capitoné Chairs) */
function buildComedorGaviota(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const tableWood = sizeId === 'castano' ? accents.castano : accents.pine;
  const tableL = 2.0;
  const tableW = 1.0;
  const tableH = 0.77;
  const topThick = 0.048;

  // Solid rectangular tabletop (200 × 100 cm)
  addMesh(
    group,
    gt.roundedBox(tableL, topThick, tableW, 3, 0.014),
    tableWood,
    [0, tableH - topThick / 2, 0]
  );
  // Subtle underside apron frame
  addMesh(
    group,
    gt.roundedBox(tableL - 0.14, 0.04, tableW - 0.14, 2, 0.008),
    tableWood,
    [0, tableH - topThick - 0.02, 0]
  );

  // Two floor runner stretchers & sculptural crisscrossed double-X pedestal legs!
  addMesh(group, gt.roundedBox(0.11, 0.055, 0.76, 2, 0.01), tableWood, [-0.52, 0.028, 0]);
  addMesh(group, gt.roundedBox(0.11, 0.055, 0.76, 2, 0.01), tableWood, [0.52, 0.028, 0]);
  addMesh(group, gt.roundedBox(1.1, 0.055, 0.11, 2, 0.01), tableWood, [0, 0.028, 0]);

  const xLegA = createSweptTimberYZ(
    gt,
    [new THREE.Vector3(0, 0.04, -0.32), new THREE.Vector3(0, tableH - topThick - 0.01, 0.32)],
    0.095,
    0.075,
    8
  );
  const xLegB = createSweptTimberYZ(
    gt,
    [new THREE.Vector3(0, 0.04, 0.32), new THREE.Vector3(0, tableH - topThick - 0.01, -0.32)],
    0.095,
    0.075,
    8
  );
  for (const px of [-0.52, 0.52]) {
    addMesh(group, xLegA, tableWood, [px, 0, 0]);
    addMesh(group, xLegB, tableWood, [px, 0, 0]);
  }
  // Upper central diagonal X-bridge connecting the two X frames longitudinally
  const bridgeA = gt.roundedBox(1.04, 0.065, 0.08, 2, 0.01);
  addMesh(group, bridgeA, tableWood, [0, 0.38, 0], [0, 0, 0.58]);
  addMesh(group, bridgeA, tableWood, [0, 0.38, 0], [0, 0, -0.58]);

  // 6 side chairs (3 along front +Z, 3 along back -Z)
  for (const zSide of [-1, 1]) {
    for (const cx of [-0.62, 0, 0.62]) {
      const chair = buildGaviotaDiningChair(
        gt,
        upholstery,
        pipingMat,
        tableWood,
        accents.brushedBrass,
        false
      );
      chair.position.set(cx, 0, zSide * 0.62);
      chair.rotation.y = zSide === 1 ? Math.PI : 0;
      group.add(chair);
    }
  }

  // 2 head armchairs at ends (+X and -X)
  for (const xSide of [-1, 1]) {
    const armchair = buildGaviotaDiningChair(
      gt,
      upholstery,
      pipingMat,
      tableWood,
      accents.brushedBrass,
      true
    );
    armchair.position.set(xSide * 1.15, 0, 0);
    armchair.rotation.y = xSide === 1 ? -Math.PI / 2 : Math.PI / 2;
    group.add(armchair);
  }
}

/** 11. Sofá Velora (300×90 cm · Curved Kidney Chaise Peninsula + Organic Lounge + 4 Square + 2 Sphere Pillows) */
function buildSofaVelora(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials
) {
  // Grounded hidden dark glides
  addMesh(
    group,
    gt.roundedBox(2.6, 0.02, 0.72, 2, 0.008),
    accents.darkPlinth,
    [0, 0.01, -0.05]
  );

  // LEFT MODULE (-1.50 .. -0.02): Sweeping sculptural kidney chaise peninsula extending forward (+Z)
  const kidneyShape = new THREE.Shape();
  kidneyShape.moveTo(-0.02, 0.44);
  kidneyShape.bezierCurveTo(-0.42, 0.44, -0.68, 0.68, -1.04, 0.68);
  kidneyShape.bezierCurveTo(-1.38, 0.68, -1.48, 0.44, -1.48, 0.16);
  kidneyShape.bezierCurveTo(-1.48, -0.22, -1.25, -0.44, -0.82, -0.44);
  kidneyShape.lineTo(-0.02, -0.44);
  kidneyShape.closePath();

  const seatH = 0.38;
  const bevelT = 0.055;
  const kidneyGeo = gt.extrude(kidneyShape, {
    depth: seatH - bevelT * 2,
    bevelEnabled: true,
    bevelThickness: bevelT,
    bevelSize: 0.045,
    bevelSegments: 5,
    curveSegments: 32,
  });
  // Map shape X->X, shape Y->+Z (Wait: rotateX(PI/2): Y->+Z, Z->-Y. Or rotateX(-PI/2): Y->-Z, Z->+Y!)
  // Wait: to keep front chaise curving toward +Z when shape.y=+0.68, negate Y in rotateX(-PI/2) by scaling/building directly or rotateX(-PI/2) with negated Y!
  kidneyGeo.rotateX(Math.PI / 2);
  kidneyGeo.translate(0, seatH - bevelT + 0.02, 0);
  addMesh(group, kidneyGeo, upholstery);

  // Wait: check kidneyGeo winding after rotateX(+PI/2) -> rotateX(+PI/2) is pure rigid rotation (det=+1!),
  // which maps (sx, sy, sz) -> (sx, -sz, sy)! Since extrusion sz goes [0, seatH-2*bevelT], -sz goes DOWN from translate Y!
  // So vertex Y spans [0.02, seatH+0.02] cleanly AND sy (+0.68) becomes +Z (front chaise)! 100% outward normals!

  // Left module curved rounded backrest sweeping smoothly around back (-Z)
  const leftBackPts = [
    new THREE.Vector3(-0.02, 0.48, -0.34),
    new THREE.Vector3(-0.62, 0.49, -0.32),
    new THREE.Vector3(-1.02, 0.45, -0.18),
  ];
  const leftBackCurve = new THREE.CatmullRomCurve3(leftBackPts);
  addMesh(group, gt.tube(leftBackCurve, 24, 0.15, 14, false), upholstery);
  addMesh(group, gt.sphere(0.15, 14, 12), upholstery, [-1.02, 0.45, -0.18]);
  addMesh(group, gt.sphere(0.15, 14, 12), upholstery, [-0.02, 0.48, -0.34]);

  // RIGHT MODULE (+0.02 .. +1.48): Deep organic straight lounge base wrapping into rounded right arm
  addMesh(
    group,
    createSculptedCushion(gt, 1.44, seatH, 0.9, {
      crownY: 0.018,
      crownZ: 0.02,
      radius: 0.085,
    }),
    upholstery,
    [0.74, seatH / 2 + 0.02, 0.0]
  );

  // Right module curved wraparound backrest + rounded corner armrest sweeping forward
  const rightBackPts = [
    new THREE.Vector3(0.02, 0.48, -0.34),
    new THREE.Vector3(0.86, 0.49, -0.33),
    new THREE.Vector3(1.26, 0.48, -0.22),
    new THREE.Vector3(1.36, 0.44, 0.12),
  ];
  const rightBackCurve = new THREE.CatmullRomCurve3(rightBackPts);
  addMesh(group, gt.tube(rightBackCurve, 28, 0.155, 14, false), upholstery);
  addMesh(group, gt.sphere(0.155, 14, 12), upholstery, [0.02, 0.48, -0.34]);
  addMesh(group, gt.sphere(0.155, 14, 12), upholstery, [1.36, 0.44, 0.12]);

  // 4 square flanged throw pillows (matching sofa-velora.jpg)
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.33,
    0.11,
    [-0.78, 0.56, -0.09],
    [-0.18, 0.25, 0.06]
  );
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.33,
    0.32,
    0.11,
    [-0.44, 0.55, -0.13],
    [-0.18, 0.12, -0.04]
  );
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.33,
    0.11,
    [0.18, 0.55, -0.14],
    [-0.18, 0.04, 0.03]
  );
  addPinchedThrowPillow(
    group,
    gt,
    upholstery,
    pipingMat,
    0.34,
    0.33,
    0.11,
    [1.04, 0.55, -0.1],
    [-0.18, -0.35, -0.06]
  );

  // 2 signature plump spherical ball pillows nestled in the center-right!
  const ballGeo = gt.sphere(0.112, 16, 12);
  addMesh(group, ballGeo, upholstery, [0.47, 0.5, -0.08]);
  addMesh(group, ballGeo, upholstery, [0.71, 0.5, -0.08]);
}

/** 12. Respaldo Geométrico (150/180×135×10 cm · Diagonal X-Diamond & Vertical Geometric Stitched Panels) */
function buildRespaldoGeometrico(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'king' ? 1.8 : 1.5;
  const totalH = 1.35;
  const depth = 0.1;
  const legH = 0.11;
  const boardH = totalH - legH;

  // Rear mounting wood legs
  const legGeo = gt.roundedBox(0.055, legH + 0.08, 0.045, 2, 0.008);
  addMesh(group, legGeo, accents.walnut, [-width / 2 + 0.12, (legH + 0.08) / 2, -0.015]);
  addMesh(group, legGeo, accents.walnut, [width / 2 - 0.12, (legH + 0.08) / 2, -0.015]);

  // Main padded headboard panel
  addMesh(
    group,
    createSculptedCushion(gt, width, boardH, depth, {
      crownY: 0.006,
      crownZ: 0.014,
      radius: 0.025,
    }),
    upholstery,
    [0, legH + boardH / 2, 0]
  );

  // Subtle puffed geometric quadrants + crisp recessed diagonal X & center seams on front face (+Z)
  const frontZ = depth / 2 + 0.005;
  const yMid = legH + boardH / 2;
  const yTop = legH + boardH - 0.03;
  const yBot = legH + 0.03;
  const xL = -width / 2 + 0.03;
  const xR = width / 2 - 0.03;

  const seamCurves: THREE.Vector3[][] = [
    [new THREE.Vector3(0, yBot, frontZ), new THREE.Vector3(0, yTop, frontZ)],
    [new THREE.Vector3(xL, yBot, frontZ), new THREE.Vector3(xR, yTop, frontZ)],
    [new THREE.Vector3(xL, yTop, frontZ), new THREE.Vector3(xR, yBot, frontZ)],
    [new THREE.Vector3(xL, yMid, frontZ), new THREE.Vector3(0, yTop, frontZ)],
    [new THREE.Vector3(0, yTop, frontZ), new THREE.Vector3(xR, yMid, frontZ)],
    [new THREE.Vector3(xL, yMid, frontZ), new THREE.Vector3(0, yBot, frontZ)],
    [new THREE.Vector3(0, yBot, frontZ), new THREE.Vector3(xR, yMid, frontZ)],
  ];

  for (const pts of seamCurves) {
    const c = new THREE.CatmullRomCurve3(pts);
    addMesh(group, gt.tube(c, 12, 0.0045, 5, false), pipingMat);
  }
}

/** 13. Respaldo Capitoné (150/180×135×11 cm · Mitered Frame + Studs + Deep Diamond Capitoné) */
function buildRespaldoCapitone(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'king' ? 1.8 : 1.5;
  const totalH = 1.35;
  const depth = 0.11;
  const legH = 0.1;
  const boardH = totalH - legH;
  const borderW = 0.12;

  const legGeo = gt.roundedBox(0.055, legH + 0.08, 0.045, 2, 0.008);
  addMesh(group, legGeo, accents.espressoWood, [-width / 2 + 0.12, (legH + 0.08) / 2, -0.015]);
  addMesh(group, legGeo, accents.espressoWood, [width / 2 - 0.12, (legH + 0.08) / 2, -0.015]);

  // Solid core backing
  addMesh(
    group,
    gt.roundedBox(width, boardH, depth - 0.03, 3, 0.02),
    upholstery,
    [0, legH + boardH / 2, -0.015]
  );

  // Outer padded frame borders (top, bottom, left, right)
  addMesh(
    group,
    gt.roundedBox(width, borderW, depth, 3, 0.024),
    upholstery,
    [0, legH + boardH - borderW / 2, 0]
  );
  addMesh(
    group,
    gt.roundedBox(width, borderW, depth, 3, 0.024),
    upholstery,
    [0, legH + borderW / 2, 0]
  );
  addMesh(
    group,
    gt.roundedBox(borderW, boardH - borderW * 1.4, depth, 3, 0.024),
    upholstery,
    [-width / 2 + borderW / 2, legH + boardH / 2, 0]
  );
  addMesh(
    group,
    gt.roundedBox(borderW, boardH - borderW * 1.4, depth, 3, 0.024),
    upholstery,
    [width / 2 - borderW / 2, legH + boardH / 2, 0]
  );

  // Inner deep diamond capitoné panel + buttons
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    width - borderW * 1.9,
    boardH - borderW * 1.9,
    0.06,
    sizeId === 'king' ? 8 : 7,
    4,
    [0, legH + boardH / 2, 0.015],
    [0, 0, 0],
    { dimpleDepth: 0.022, puffHeight: 0.014 }
  );

  // Perimeter nailhead studs lining outer frame front face
  const studGeo = gt.sphere(0.0052, 6, 5);
  const studZ = depth / 2 + 0.002;
  const studMat = accents.brushedBrass;
  const xCount = 26;
  for (let i = 0; i <= xCount; i++) {
    const sx = -width / 2 + 0.02 + ((width - 0.04) * i) / xCount;
    addMesh(group, studGeo, studMat, [sx, legH + boardH - 0.022, studZ], [0, 0, 0], [1, 1, 0.5]);
  }
  const yCount = 20;
  for (let i = 1; i < yCount; i++) {
    const sy = legH + 0.03 + ((boardH - 0.06) * i) / yCount;
    addMesh(group, studGeo, studMat, [-width / 2 + 0.022, sy, studZ], [0, 0, 0], [1, 1, 0.5]);
    addMesh(group, studGeo, studMat, [width / 2 - 0.022, sy, studZ], [0, 0, 0], [1, 1, 0.5]);
  }
}

/** 14. Respaldo Princess (150/180×140×11 cm · Arched Crown Silhouette + Piping + Capitoné) */
function buildRespaldoPrincess(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'king' ? 1.8 : 1.5;
  const hw = width / 2;
  const legH = 0.09;
  const baseH = 1.31; // Reaches total height ~1.40m at crown peak
  const depth = 0.11;

  const legGeo = gt.roundedBox(0.055, legH + 0.08, 0.045, 2, 0.008);
  addMesh(group, legGeo, accents.walnut, [-hw + 0.12, (legH + 0.08) / 2, -0.015]);
  addMesh(group, legGeo, accents.walnut, [hw - 0.12, (legH + 0.08) / 2, -0.015]);

  // Sculpted scalloped crown silhouette in X-Y plane
  const sideShoulderY = 0.86;
  const stepShelfY = 1.12;
  const crownPeakY = baseH;

  const crownShape = new THREE.Shape();
  crownShape.moveTo(-hw, 0);
  crownShape.lineTo(hw, 0);
  crownShape.lineTo(hw, sideShoulderY);
  crownShape.quadraticCurveTo(hw * 0.72, sideShoulderY + 0.04, hw * 0.56, stepShelfY);
  crownShape.quadraticCurveTo(hw * 0.42, crownPeakY - 0.14, hw * 0.25, crownPeakY - 0.04);
  crownShape.quadraticCurveTo(0, crownPeakY + 0.06, -hw * 0.25, crownPeakY - 0.04);
  crownShape.quadraticCurveTo(-hw * 0.42, crownPeakY - 0.14, -hw * 0.56, stepShelfY);
  crownShape.quadraticCurveTo(-hw * 0.72, sideShoulderY + 0.04, -hw, sideShoulderY);
  crownShape.closePath();

  const boardGeo = gt.extrude(crownShape, {
    depth: depth - 0.036,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 4,
    curveSegments: 24,
  });
  boardGeo.translate(0, legH, -(depth - 0.036) / 2);
  addMesh(group, boardGeo, upholstery);

  // Matching curved piping trim border inset slightly on the front crown face
  const pts = crownShape.getPoints(36).map((p) => new THREE.Vector3(p.x * 0.94, legH + p.y * 0.94 + 0.03, depth / 2 - 0.002));
  const rimCurve = new THREE.CatmullRomCurve3(pts, true);
  addMesh(group, gt.tube(rimCurve, 64, 0.012, 6, true), upholstery);
  addMesh(group, gt.tube(rimCurve, 64, 0.0042, 5, true), pipingMat);

  // Central deep diamond capitoné + buttons across body + crown crest
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    width - 0.28,
    sideShoulderY - 0.12,
    0.055,
    sizeId === 'king' ? 8 : 7,
    3,
    [0, legH + (sideShoulderY - 0.04) / 2, depth / 2 - 0.012],
    [0, 0, 0],
    { dimpleDepth: 0.02, puffHeight: 0.014 }
  );
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    width * 0.54,
    0.34,
    0.055,
    4,
    2,
    [0, legH + sideShoulderY + 0.14, depth / 2 - 0.012],
    [0, 0, 0],
    { dimpleDepth: 0.018, puffHeight: 0.012 }
  );
}

/** 15. Respaldo Acanalado (150/180×135×10 cm · 10 Vertical Channel-Tufted Padded Ribs) */
function buildRespaldoAcanalado(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'king' ? 1.8 : 1.5;
  const totalH = 1.35;
  const legH = 0.11;
  const boardH = totalH - legH;
  const depth = 0.1;

  const legGeo = gt.roundedBox(0.055, legH + 0.08, 0.045, 2, 0.008);
  addMesh(group, legGeo, accents.walnut, [-width / 2 + 0.12, (legH + 0.08) / 2, -0.015]);
  addMesh(group, legGeo, accents.walnut, [width / 2 - 0.12, (legH + 0.08) / 2, -0.015]);

  // Clean structural backing panel
  addMesh(
    group,
    gt.roundedBox(width - 0.02, boardH - 0.02, depth * 0.55, 2, 0.016),
    upholstery,
    [0, legH + boardH / 2, -depth * 0.2]
  );

  // 10 plump vertical channel-tufted rib pillows side by side
  const ribCount = sizeId === 'king' ? 12 : 10;
  const ribW = width / ribCount;
  const ribGeo = createSculptedCushion(gt, ribW - 0.006, boardH, depth * 0.68, {
    crownY: 0.008,
    crownZ: 0.022,
    radius: 0.026,
  });

  for (let i = 0; i < ribCount; i++) {
    const rx = -width / 2 + ribW / 2 + i * ribW;
    addMesh(group, ribGeo, upholstery, [rx, legH + boardH / 2, 0.016]);
  }
  void pipingMat;
}

/** 16. Banqueta Capitoné (140/160×45×46 cm · Navy Capitoné Top Lid + Box Trunk + Tapered Espresso Legs) */
function buildBanquetaBaul(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  pipingMat: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'king' ? 1.6 : 1.4;
  const depth = 0.45;
  const legH = 0.115;
  const boxH = 0.215;
  const lidH = 0.13;

  // 4 tapered splayed espresso wooden legs
  const legGeo = gt.cylinder(0.026, 0.017, legH, 14);
  for (const [lx, lz, rx, rz] of [
    [-width / 2 + 0.07, depth / 2 - 0.06, 0.04, -0.04],
    [width / 2 - 0.07, depth / 2 - 0.06, 0.04, 0.04],
    [-width / 2 + 0.07, -depth / 2 + 0.06, -0.04, -0.04],
    [width / 2 - 0.07, -depth / 2 + 0.06, -0.04, 0.04],
  ] as [number, number, number, number][]) {
    addMesh(group, legGeo, accents.espressoWood, [lx, legH / 2, lz], [rx, 0, rz]);
  }

  // Crisp upholstered rectangular trunk box body
  addMesh(
    group,
    gt.roundedBox(width - 0.03, boxH, depth - 0.03, 3, 0.016),
    upholstery,
    [0, legH + boxH / 2, 0]
  );

  // Subtle horizontal seam cord separating trunk box & overhanging hinged lid
  addHorizontalPiping(
    group,
    gt,
    pipingMat,
    width - 0.01,
    0.016,
    depth - 0.01,
    0.018,
    0.004,
    [0, legH + boxH, 0]
  );

  // Overhanging tufted capitoné top lid with recessed buttons on TOP sitting surface!
  addTuftedPanel(
    group,
    gt,
    upholstery,
    pipingMat,
    width,
    lidH,
    depth,
    sizeId === 'king' ? 9 : 8,
    3,
    [0, legH + boxH + lidH / 2, 0],
    [0, 0, 0],
    { tuftFront: false, tuftTop: true, dimpleDepth: 0.022, puffHeight: 0.015 }
  );
}

function getTableWoodMaterial(accents: AccentMaterials, colorId?: string): THREE.Material {
  if (colorId === 'castano') return accents.castano;
  if (colorId === 'natural') return accents.oak;
  return accents.pine;
}

/** 17. Mesa de Centro Ovalada (100×50×45 cm · Stadium Fluted Wood Drum Base + Bullnose Tabletop) */
function buildMesaOvalada(
  group: THREE.Group,
  gt: GeometryTracker,
  accents: AccentMaterials,
  colorId?: string
) {
  const woodMat = getTableWoodMaterial(accents, colorId);
  const length = 1.0;
  const width = 0.5;
  const totalH = 0.45;
  const topThick = 0.044;
  const baseH = totalH - topThick;

  // Stadium (pill) shape top & inner drum
  const topR = width / 2;
  const straightHalf = (length - width) / 2;
  const topShape = new THREE.Shape();
  topShape.absarc(straightHalf, 0, topR, -Math.PI / 2, Math.PI / 2, false);
  topShape.absarc(-straightHalf, 0, topR, Math.PI / 2, (Math.PI * 3) / 2, false);
  topShape.closePath();

  const bevelT = 0.014;
  const topGeo = gt.extrude(topShape, {
    depth: topThick - bevelT * 2,
    bevelEnabled: true,
    bevelThickness: bevelT,
    bevelSize: 0.014,
    bevelSegments: 4,
    curveSegments: 24,
  });
  topGeo.rotateX(-Math.PI / 2);
  topGeo.translate(0, baseH + bevelT, 0);
  addMesh(group, topGeo, woodMat);

  // Recessed solid core drum
  const coreR = topR - 0.045;
  const coreShape = new THREE.Shape();
  coreShape.absarc(straightHalf, 0, coreR, -Math.PI / 2, Math.PI / 2, false);
  coreShape.absarc(-straightHalf, 0, coreR, Math.PI / 2, (Math.PI * 3) / 2, false);
  coreShape.closePath();

  const coreGeo = gt.extrude(coreShape, {
    depth: baseH,
    bevelEnabled: false,
    curveSegments: 24,
  });
  coreGeo.rotateX(-Math.PI / 2);
  addMesh(group, coreGeo, woodMat);

  // 46 individual vertical rounded solid-wood flutes wrapping the entire stadium perimeter!
  const fluteGeo = gt.cylinder(0.014, 0.014, baseH, 8);
  const perimCurve = new THREE.Path();
  perimCurve.absarc(straightHalf, 0, coreR + 0.006, -Math.PI / 2, Math.PI / 2, false);
  perimCurve.absarc(-straightHalf, 0, coreR + 0.006, Math.PI / 2, (Math.PI * 3) / 2, false);
  perimCurve.closePath();
  const flutePts = perimCurve.getSpacedPoints(46);
  for (let i = 0; i < flutePts.length - 1; i++) {
    const p = flutePts[i];
    addMesh(group, fluteGeo, woodMat, [p.x, baseH / 2, -p.y]);
  }
}

/** 18. Mesa de Centro Redonda (Ø 50 × 45 cm · Cylindrical Fluted Wood Drum Base + Bullnose Disc Top) */
function buildMesaRedonda(
  group: THREE.Group,
  gt: GeometryTracker,
  accents: AccentMaterials,
  colorId?: string
) {
  const woodMat = getTableWoodMaterial(accents, colorId);
  const radius = 0.25;
  const totalH = 0.45;
  const topThick = 0.044;
  const baseH = totalH - topThick;

  // Bullnose rounded circular disc top via LatheGeometry
  const topPts = [
    new THREE.Vector2(0, baseH),
    new THREE.Vector2(radius - 0.012, baseH),
    new THREE.Vector2(radius, baseH + topThick * 0.35),
    new THREE.Vector2(radius, baseH + topThick * 0.68),
    new THREE.Vector2(radius - 0.012, totalH),
    new THREE.Vector2(0, totalH),
  ];
  addMesh(group, gt.lathe(topPts, 36), woodMat);

  // Inner wooden cylinder drum
  const coreR = radius - 0.042;
  addMesh(group, gt.cylinder(coreR, coreR, baseH, 32), woodMat, [0, baseH / 2, 0]);

  // 32 vertical rounded solid-wood flutes evenly spaced 360° around drum
  const fluteGeo = gt.cylinder(0.014, 0.014, baseH, 8);
  const fluteCount = 32;
  for (let i = 0; i < fluteCount; i++) {
    const a = (i / fluteCount) * Math.PI * 2;
    addMesh(
      group,
      fluteGeo,
      woodMat,
      [Math.cos(a) * (coreR + 0.005), baseH / 2, Math.sin(a) * (coreR + 0.005)]
    );
  }
}

export function buildSofaModel({
  productId,
  colorId,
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
    case 'chester-premium':
      buildChesterPremium(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'chester-colores':
      buildChesterColores(group, gt, upholstery, pipingMat, accents, colorId);
      break;
    case 'chester-seccional':
      buildChesterSeccional(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'chester-tradicional':
      buildChesterTradicional(group, gt, upholstery, pipingMat, accents);
      break;
    case 'chesterfit-estilo':
      buildChesterfit(group, gt, upholstery, pipingMat, accents);
      break;
    case 'sofa-alonso':
      buildSofaAlonso(group, gt, upholstery, pipingMat, accents);
      break;
    case 'sofa-anis':
      buildSofaAnis(group, gt, upholstery, pipingMat, accents);
      break;
    case 'sofa-adonay':
      buildSofaAdonay(group, gt, upholstery, pipingMat, accents);
      break;
    case 'sofa-inglaterra':
      buildSofaInglaterra(group, gt, upholstery, pipingMat, accents);
      break;
    case 'comedor-gaviota':
      buildComedorGaviota(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'sofa-velora':
      buildSofaVelora(group, gt, upholstery, pipingMat, accents);
      break;
    case 'respaldo-geometrico':
      buildRespaldoGeometrico(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'respaldo-capitone':
      buildRespaldoCapitone(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'respaldo-princess':
      buildRespaldoPrincess(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'respaldo-acanalado':
      buildRespaldoAcanalado(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'banqueta-baul':
      buildBanquetaBaul(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'mesa-centro-ovalada':
      buildMesaOvalada(group, gt, accents, colorId);
      break;
    case 'mesa-centro-redonda':
      buildMesaRedonda(group, gt, accents, colorId);
      break;
    case 'sofa-lucas':
    case 'sofa-emilio':
    case 'sofa-nizza':
    case 'sofa-cama':
      buildSofaInglaterra(group, gt, upholstery, pipingMat, accents);
      break;
    case 'sofa-nube':
      buildSofaVelora(group, gt, upholstery, pipingMat, accents);
      break;
    case 'sofa-milan':
      buildChesterTradicional(group, gt, upholstery, pipingMat, accents);
      break;
    case 'sofa-cama-l':
      buildChesterSeccional(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'chesterfield-cheslon':
      buildChesterfit(group, gt, upholstery, pipingMat, accents);
      break;
    case 'poltronas-capitone':
      buildSofaAlonso(group, gt, upholstery, pipingMat, accents);
      group.scale.set(0.58, 1, 1);
      break;
    case 'comedor-pata-torneada':
      buildComedorGaviota(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'respaldo-royal':
    case 'respaldo-florencia':
      buildRespaldoCapitone(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'respaldo-sofia':
    case 'respaldo-antonia':
      buildRespaldoGeometrico(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'respaldo-mia':
      buildRespaldoPrincess(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    case 'respaldo-paula':
      buildRespaldoAcanalado(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
    default:
      buildChesterPremium(group, gt, upholstery, pipingMat, accents, sizeId);
      break;
  }

  // Center horizontally and ground cleanly on y = 0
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
