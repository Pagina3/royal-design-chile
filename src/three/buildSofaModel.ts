import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  AccentMaterials,
  createAccentMaterials,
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

  roundedBox(w: number, h: number, d: number, segments = 4, radius = 0.03) {
    const geo = new RoundedBoxGeometry(w, h, d, segments, radius);
    this.geometries.push(geo);
    return geo;
  }

  cylinder(rTop: number, rBot: number, h: number, radialSegs = 24) {
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, radialSegs);
    this.geometries.push(geo);
    return geo;
  }

  extrude(shape: THREE.Shape, options: THREE.ExtrudeGeometryOptions) {
    const geo = new THREE.ExtrudeGeometry(shape, options);
    this.geometries.push(geo);
    return geo;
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

function addTaperedLegs(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  ferruleMat: THREE.Material | null,
  positions: [number, number][],
  height: number,
  topR = 0.024,
  botR = 0.015
) {
  const legGeo = gt.cylinder(topR, botR, height, 18);
  const ferruleGeo = ferruleMat ? gt.cylinder(botR * 1.08, botR * 0.96, 0.026, 18) : null;

  for (const [x, z] of positions) {
    addMesh(parent, legGeo, mat, [x, height / 2, z]);
    if (ferruleMat && ferruleGeo) {
      addMesh(parent, ferruleGeo, ferruleMat, [x, 0.013, z]);
    }
  }
}

function addCushionRow(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  count: number,
  totalWidth: number,
  height: number,
  depth: number,
  y: number,
  z: number,
  radius = 0.036,
  rotX = 0
) {
  const gap = 0.014;
  const eachW = (totalWidth - gap * (count - 1)) / count;
  const geo = gt.roundedBox(eachW, height, depth, 4, radius);

  for (let i = 0; i < count; i++) {
    const x = -totalWidth / 2 + eachW / 2 + i * (eachW + gap);
    addMesh(parent, geo, mat, [x, y, z], [rotX, 0, 0]);
  }
}

function addAccentPillow(
  parent: THREE.Object3D,
  gt: GeometryTracker,
  mat: THREE.Material,
  pos: [number, number, number],
  rot: [number, number, number]
) {
  const geo = gt.roundedBox(0.38, 0.34, 0.12, 4, 0.05);
  addMesh(parent, geo, mat, pos, rot);
}

/** 1. Sofá Vitacura Velvet */
function buildVitacura(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === '2c' ? 1.8 : sizeId === '4c' ? 2.6 : 2.2;
  const cushionCount = sizeId === '2c' ? 2 : 3;
  const depth = 0.94;
  const legH = 0.15;
  const armW = 0.14;
  const innerW = width - armW * 2;

  // Tapered walnut legs with brushed brass ferrules
  const legPositions: [number, number][] = [
    [-width / 2 + 0.1, depth / 2 - 0.1],
    [width / 2 - 0.1, depth / 2 - 0.1],
    [-width / 2 + 0.1, -depth / 2 + 0.1],
    [width / 2 - 0.1, -depth / 2 + 0.1],
  ];
  if (width >= 2.2) {
    legPositions.push([0, depth / 2 - 0.12], [0, -depth / 2 + 0.12]);
  }
  addTaperedLegs(group, gt, accents.walnut, accents.brushedBrass, legPositions, legH);

  // Tailored base deck
  addMesh(
    group,
    gt.roundedBox(width - 0.02, 0.13, depth - 0.02, 4, 0.025),
    upholstery,
    [0, legH + 0.065, 0]
  );

  // Sculpted side arms
  const armGeo = gt.roundedBox(armW, 0.44, depth - 0.02, 4, 0.035);
  addMesh(group, armGeo, upholstery, [-width / 2 + armW / 2, legH + 0.28, 0]);
  addMesh(group, armGeo, upholstery, [width / 2 - armW / 2, legH + 0.28, 0]);

  // Finished architectural back frame
  addMesh(
    group,
    gt.roundedBox(width - 0.04, 0.56, 0.16, 4, 0.03),
    upholstery,
    [0, legH + 0.34, -depth / 2 + 0.08]
  );

  // Seat cushions
  addCushionRow(
    group,
    gt,
    upholstery,
    cushionCount,
    innerW - 0.02,
    0.16,
    depth - 0.16,
    legH + 0.2,
    0.05,
    0.045
  );

  // Plush slightly reclined back cushions
  addCushionRow(
    group,
    gt,
    upholstery,
    cushionCount,
    innerW - 0.03,
    0.34,
    0.16,
    legH + 0.43,
    -depth / 2 + 0.23,
    0.048,
    -0.14
  );

  // Cylindrical side bolsters
  const bolsterGeo = gt.cylinder(0.075, 0.075, 0.48, 22);
  addMesh(
    group,
    bolsterGeo,
    upholstery,
    [-innerW / 2 + 0.09, legH + 0.35, 0.08],
    [Math.PI / 2, 0, 0]
  );
  addMesh(
    group,
    bolsterGeo,
    upholstery,
    [innerW / 2 - 0.09, legH + 0.35, 0.08],
    [Math.PI / 2, 0, 0]
  );
}

/** 2. Seccional Cordillera Lino (L-Shape) */
function buildCordillera(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === '300' ? 3.0 : sizeId === '340' ? 3.4 : 2.6;
  const chaiseDepth = sizeId === '300' ? 1.8 : sizeId === '340' ? 1.9 : 1.65;
  const mainDepth = 0.96;
  const plinthH = 0.06;
  const armW = 0.16;
  const chaiseW = width * 0.38;
  const sofaInnerW = width - chaiseW - armW;

  // Recessed natural oak plinth under main wing + chaise wing
  addMesh(
    group,
    gt.roundedBox(width - 0.08, plinthH, mainDepth - 0.08, 3, 0.015),
    accents.oak,
    [0, plinthH / 2, -(chaiseDepth - mainDepth) / 2]
  );
  addMesh(
    group,
    gt.roundedBox(chaiseW - 0.08, plinthH, chaiseDepth - 0.08, 3, 0.015),
    accents.oak,
    [width / 2 - chaiseW / 2, plinthH / 2, 0]
  );

  const zBackCenter = -(chaiseDepth - mainDepth) / 2;

  // Main deck + chaise deck
  addMesh(
    group,
    gt.roundedBox(width - chaiseW, 0.17, mainDepth, 4, 0.025),
    upholstery,
    [-chaiseW / 2, plinthH + 0.085, zBackCenter]
  );
  addMesh(
    group,
    gt.roundedBox(chaiseW, 0.17, chaiseDepth, 4, 0.025),
    upholstery,
    [width / 2 - chaiseW / 2, plinthH + 0.085, 0]
  );

  // Arms on both ends
  addMesh(
    group,
    gt.roundedBox(armW, 0.43, mainDepth, 4, 0.03),
    upholstery,
    [-width / 2 + armW / 2, plinthH + 0.28, zBackCenter]
  );
  addMesh(
    group,
    gt.roundedBox(armW, 0.43, mainDepth, 4, 0.03),
    upholstery,
    [width / 2 - armW / 2, plinthH + 0.28, zBackCenter]
  );

  // Full finished back frame
  addMesh(
    group,
    gt.roundedBox(width - 0.02, 0.54, 0.18, 4, 0.03),
    upholstery,
    [0, plinthH + 0.35, zBackCenter - mainDepth / 2 + 0.09]
  );

  // Main seat cushions + chaise long cushion
  addCushionRow(
    group,
    gt,
    upholstery,
    2,
    sofaInnerW - 0.01,
    0.16,
    mainDepth - 0.18,
    plinthH + 0.24,
    zBackCenter + 0.06,
    0.042
  );
  addMesh(
    group,
    gt.roundedBox(chaiseW - armW - 0.02, 0.16, chaiseDepth - 0.18, 4, 0.045),
    upholstery,
    [width / 2 - armW - (chaiseW - armW) / 2, plinthH + 0.24, 0.06]
  );

  // Back cushions across full width
  addCushionRow(
    group,
    gt,
    upholstery,
    3,
    width - armW * 2 - 0.04,
    0.34,
    0.17,
    plinthH + 0.46,
    zBackCenter - mainDepth / 2 + 0.26,
    0.045,
    -0.13
  );

  // Accent scatter pillows
  const accentMat = createUpholsteryMaterial('#A89580', 'Lino Belga');
  addAccentPillow(
    group,
    gt,
    accentMat,
    [-width / 2 + armW + 0.14, plinthH + 0.44, zBackCenter + 0.04],
    [-0.2, 0.55, 0.1]
  );
  addAccentPillow(
    group,
    gt,
    accentMat,
    [width / 2 - armW - 0.16, plinthH + 0.44, zBackCenter + 0.04],
    [-0.2, -0.5, -0.1]
  );

  // Ensure accentMat gets disposed with geometry via userData cleanup hook
  group.userData.extraMaterials = [accentMat];
}

/** 3. Poltrona Providencia Cuero (Exposed Oak Frame + Leather Cushions) */
function buildProvidencia(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'xl' ? 0.9 : 0.78;
  const depth = sizeId === 'xl' ? 0.88 : 0.84;
  const innerW = width - 0.12;
  const railX = width / 2 - 0.032;

  // Exposed architectural oak side frames (front legs, rear angled legs, armrests, lower rails)
  const frontLegGeo = gt.roundedBox(0.052, 0.56, 0.052, 3, 0.012);
  const backLegGeo = gt.roundedBox(0.052, 0.68, 0.052, 3, 0.012);
  const armTimberGeo = gt.roundedBox(0.068, 0.044, depth - 0.08, 3, 0.014);
  const sideRailGeo = gt.roundedBox(0.044, 0.052, depth - 0.16, 3, 0.01);

  for (const side of [-1, 1]) {
    const x = side * railX;
    addMesh(group, frontLegGeo, accents.oak, [x, 0.28, depth / 2 - 0.1]);
    addMesh(group, backLegGeo, accents.oak, [x, 0.33, -depth / 2 + 0.13], [-0.14, 0, 0]);
    addMesh(group, armTimberGeo, accents.oak, [x, 0.57, -0.02], [-0.04, 0, 0]);
    addMesh(group, sideRailGeo, accents.oak, [x, 0.25, -0.02], [-0.08, 0, 0]);
  }

  // Front & rear oak cross stretchers + leather support deck
  addMesh(
    group,
    gt.roundedBox(innerW, 0.045, 0.045, 3, 0.01),
    accents.oak,
    [0, 0.26, depth / 2 - 0.11]
  );
  addMesh(
    group,
    gt.roundedBox(innerW, 0.045, 0.045, 3, 0.01),
    accents.oak,
    [0, 0.2, -depth / 2 + 0.15]
  );
  addMesh(
    group,
    gt.roundedBox(innerW + 0.01, 0.04, depth - 0.18, 3, 0.012),
    accents.oak,
    [0, 0.27, -0.01],
    [-0.08, 0, 0]
  );

  // Deep tilted full-grain leather seat cushion
  addMesh(
    group,
    gt.roundedBox(innerW - 0.01, 0.15, depth - 0.2, 4, 0.045),
    upholstery,
    [0, 0.36, 0.02],
    [-0.08, 0, 0]
  );

  // Tilted leather backrest cushion + rear oak support bar
  addMesh(
    group,
    gt.roundedBox(innerW - 0.02, 0.42, 0.14, 4, 0.045),
    upholstery,
    [0, 0.56, -depth / 2 + 0.22],
    [-0.22, 0, 0]
  );
  addMesh(
    group,
    gt.roundedBox(innerW, 0.06, 0.04, 3, 0.01),
    accents.oak,
    [0, 0.59, -depth / 2 + 0.14],
    [-0.14, 0, 0]
  );
}

/** 4. Poltrona Las Condes Bouclé (Curved Tub Silhouette + Brass Plinth) */
function buildLasCondes(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  // Brushed antique brass plinth base
  const plinthH = 0.075;
  addMesh(group, gt.cylinder(0.32, 0.33, plinthH, 40), accents.brushedBrass, [0, plinthH / 2, 0]);

  if (sizeId === 'giratoria') {
    // Subtle recessed swivel bearing ring
    addMesh(
      group,
      gt.cylinder(0.28, 0.28, 0.022, 36),
      accents.matteBlackSteel,
      [0, plinthH + 0.01, 0]
    );
  }

  const baseY = plinthH + (sizeId === 'giratoria' ? 0.02 : 0);

  // Sculpted cylindrical lower seat drum
  addMesh(group, gt.cylinder(0.41, 0.39, 0.22, 40), upholstery, [0, baseY + 0.11, 0]);

  // Plush rounded seat cushion
  addMesh(group, gt.cylinder(0.35, 0.36, 0.13, 40), upholstery, [0, baseY + 0.26, 0.03]);

  // Curved enveloping horseshoe backrest shell using ExtrudeGeometry
  const outerR = 0.42;
  const innerR = 0.28;
  const startAngle = -Math.PI * 0.12;
  const endAngle = Math.PI * 1.12;

  const arcShape = new THREE.Shape();
  arcShape.absarc(0, 0, outerR, startAngle, endAngle, false);
  arcShape.absarc(0, 0, innerR, endAngle, startAngle, true);
  arcShape.closePath();

  const shellGeo = gt.extrude(arcShape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 5,
    curveSegments: 40,
  });

  // Rotate so opening faces +Z (front) and extrusion rises along +Y
  addMesh(group, shellGeo, upholstery, [0, baseY + 0.18, 0], [-Math.PI / 2, 0, 0]);
}

/** 5. Sofá Lo Barnechea Grafito (Boxy Architectural + Matte Black Steel Legs) */
function buildLoBarnechea(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === '2c' ? 1.85 : sizeId === '4c' ? 2.65 : 2.25;
  const cushionCount = sizeId === '2c' ? 2 : 3;
  const depth = 0.92;
  const legH = 0.15;
  const armW = 0.18;
  const innerW = width - armW * 2;

  // Slender matte black steel cylinder legs
  const legPositions: [number, number][] = [
    [-width / 2 + 0.09, depth / 2 - 0.09],
    [width / 2 - 0.09, depth / 2 - 0.09],
    [-width / 2 + 0.09, -depth / 2 + 0.09],
    [width / 2 - 0.09, -depth / 2 + 0.09],
  ];
  addTaperedLegs(
    group,
    gt,
    accents.matteBlackSteel,
    null,
    legPositions,
    legH,
    0.017,
    0.015
  );

  // Crisp boxy deck
  addMesh(
    group,
    gt.roundedBox(width, 0.14, depth, 3, 0.015),
    upholstery,
    [0, legH + 0.07, 0]
  );

  // Wide flat slab arms
  const armGeo = gt.roundedBox(armW, 0.44, depth, 3, 0.018);
  addMesh(group, armGeo, upholstery, [-width / 2 + armW / 2, legH + 0.34, 0]);
  addMesh(group, armGeo, upholstery, [width / 2 - armW / 2, legH + 0.34, 0]);

  // Crisp rectilinear back frame
  addMesh(
    group,
    gt.roundedBox(width, 0.56, 0.17, 3, 0.018),
    upholstery,
    [0, legH + 0.4, -depth / 2 + 0.085]
  );

  // Deep segmented seat cushions
  addCushionRow(
    group,
    gt,
    upholstery,
    cushionCount,
    innerW - 0.016,
    0.15,
    depth - 0.17,
    legH + 0.21,
    0.055,
    0.024
  );

  // Tailored rectilinear back cushions
  addCushionRow(
    group,
    gt,
    upholstery,
    cushionCount,
    innerW - 0.02,
    0.34,
    0.16,
    legH + 0.44,
    -depth / 2 + 0.24,
    0.026,
    -0.08
  );
}

/** 6. Chaise Longue Costanera */
function buildChaiseCostanera(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const length = sizeId === '190' ? 1.9 : 1.7;
  const width = sizeId === '190' ? 0.86 : 0.78;
  const legH = 0.2;

  // Splayed walnut legs
  const legGeo = gt.cylinder(0.024, 0.015, legH, 18);
  const legConfigs: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [-width / 2 + 0.08, legH / 2, length / 2 - 0.14], rot: [0.08, 0, -0.06] },
    { pos: [width / 2 - 0.08, legH / 2, length / 2 - 0.14], rot: [0.08, 0, 0.06] },
    { pos: [-width / 2 + 0.08, legH / 2, -length / 2 + 0.16], rot: [-0.08, 0, -0.06] },
    { pos: [width / 2 - 0.08, legH / 2, -length / 2 + 0.16], rot: [-0.08, 0, 0.06] },
  ];
  for (const l of legConfigs) {
    addMesh(group, legGeo, accents.walnut, l.pos, l.rot);
  }

  // Solid walnut perimeter rail frame
  addMesh(
    group,
    gt.roundedBox(width, 0.065, length, 3, 0.016),
    accents.walnut,
    [0, legH + 0.032, 0]
  );

  // Upholstered lounge deck + mattress
  addMesh(
    group,
    gt.roundedBox(width - 0.05, 0.13, length - 0.06, 4, 0.045),
    upholstery,
    [0, legH + 0.12, 0]
  );

  // Angled ergonomic backrest & curved headrest
  addMesh(
    group,
    gt.roundedBox(width - 0.06, 0.44, 0.14, 4, 0.045),
    upholstery,
    [0, legH + 0.34, -length / 2 + 0.18],
    [-0.46, 0, 0]
  );

  // Cylindrical bolster pillow
  addMesh(
    group,
    gt.cylinder(0.078, 0.078, width - 0.14, 24),
    upholstery,
    [0, legH + 0.44, -length / 2 + 0.25],
    [0, 0, Math.PI / 2]
  );
}

/** 7. Seccional Andes Modular U */
function buildAndesU(
  group: THREE.Group,
  gt: GeometryTracker,
  upholstery: THREE.Material,
  accents: AccentMaterials,
  sizeId: string
) {
  const width = sizeId === 'u360' ? 3.6 : 3.2;
  const sideDepth = sizeId === 'u360' ? 1.9 : 1.75;
  const centerDepth = 0.98;
  const wingW = width * 0.29;
  const plinthH = 0.055;
  const armW = 0.18;
  const zBackCenter = -(sideDepth - centerDepth) / 2;

  // Low dark plinths
  addMesh(
    group,
    gt.roundedBox(width - 0.08, plinthH, centerDepth - 0.08, 3, 0.015),
    accents.darkPlinth,
    [0, plinthH / 2, zBackCenter]
  );
  addMesh(
    group,
    gt.roundedBox(wingW - 0.08, plinthH, sideDepth - 0.08, 3, 0.015),
    accents.darkPlinth,
    [-width / 2 + wingW / 2, plinthH / 2, 0]
  );
  addMesh(
    group,
    gt.roundedBox(wingW - 0.08, plinthH, sideDepth - 0.08, 3, 0.015),
    accents.darkPlinth,
    [width / 2 - wingW / 2, plinthH / 2, 0]
  );

  // Main modular decks
  addMesh(
    group,
    gt.roundedBox(width, 0.17, centerDepth, 4, 0.025),
    upholstery,
    [0, plinthH + 0.085, zBackCenter]
  );
  addMesh(
    group,
    gt.roundedBox(wingW, 0.17, sideDepth, 4, 0.025),
    upholstery,
    [-width / 2 + wingW / 2, plinthH + 0.085, 0]
  );
  addMesh(
    group,
    gt.roundedBox(wingW, 0.17, sideDepth, 4, 0.025),
    upholstery,
    [width / 2 - wingW / 2, plinthH + 0.085, 0]
  );

  // Wraparound arms on both outer wings
  addMesh(
    group,
    gt.roundedBox(armW, 0.43, sideDepth - 0.35, 4, 0.03),
    upholstery,
    [-width / 2 + armW / 2, plinthH + 0.28, -0.17]
  );
  addMesh(
    group,
    gt.roundedBox(armW, 0.43, sideDepth - 0.35, 4, 0.03),
    upholstery,
    [width / 2 - armW / 2, plinthH + 0.28, -0.17]
  );

  // Full finished back frame
  addMesh(
    group,
    gt.roundedBox(width - 0.02, 0.54, 0.18, 4, 0.03),
    upholstery,
    [0, plinthH + 0.35, zBackCenter - centerDepth / 2 + 0.09]
  );

  // Center seat cushions + left & right chaise cushions
  const centerInnerW = width - wingW * 2;
  addCushionRow(
    group,
    gt,
    upholstery,
    2,
    centerInnerW - 0.02,
    0.16,
    centerDepth - 0.18,
    plinthH + 0.24,
    zBackCenter + 0.06,
    0.042
  );
  addMesh(
    group,
    gt.roundedBox(wingW - armW - 0.02, 0.16, sideDepth - 0.18, 4, 0.045),
    upholstery,
    [-width / 2 + armW + (wingW - armW) / 2, plinthH + 0.24, 0.06]
  );
  addMesh(
    group,
    gt.roundedBox(wingW - armW - 0.02, 0.16, sideDepth - 0.18, 4, 0.045),
    upholstery,
    [width / 2 - armW - (wingW - armW) / 2, plinthH + 0.24, 0.06]
  );

  // Back cushions across U-shape
  addCushionRow(
    group,
    gt,
    upholstery,
    4,
    width - armW * 2 - 0.04,
    0.34,
    0.17,
    plinthH + 0.46,
    zBackCenter - centerDepth / 2 + 0.26,
    0.045,
    -0.13
  );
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
  const accents = createAccentMaterials();

  switch (productId) {
    case 'sofa-vitacura-esmeralda':
      buildVitacura(group, gt, upholstery, accents, sizeId);
      break;
    case 'seccional-cordillera-arena':
      buildCordillera(group, gt, upholstery, accents, sizeId);
      break;
    case 'poltrona-providencia-cuero':
      buildProvidencia(group, gt, upholstery, accents, sizeId);
      break;
    case 'poltrona-las-condes-boucle':
      buildLasCondes(group, gt, upholstery, accents, sizeId);
      break;
    case 'sofa-lo-barnechea-grafito':
      buildLoBarnechea(group, gt, upholstery, accents, sizeId);
      break;
    case 'chaise-costanera-terracota':
      buildChaiseCostanera(group, gt, upholstery, accents, sizeId);
      break;
    case 'seccional-andes-modular':
      buildAndesU(group, gt, upholstery, accents, sizeId);
      break;
    default:
      buildVitacura(group, gt, upholstery, accents, sizeId);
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
    accents.dispose();
    const extras = group.userData.extraMaterials as THREE.Material[] | undefined;
    if (extras) {
      extras.forEach((m) => m.dispose());
    }
  };

  return { group, bounds, dispose };
}
