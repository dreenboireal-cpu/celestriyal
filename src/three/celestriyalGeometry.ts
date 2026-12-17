import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Scale factor mapping SVG coordinates (-150..150) to Three.js world units (-1.5..1.5).
 * Every 3D piece uses the EXACT Reference Image 2 footprint so scrolling to Top View
 * has zero silhouette jump.
 */
const S = 0.01;

function buildHalfContours(isUpper: boolean) {
  const sign = isUpper ? 1 : -1;

  const outerCurves = [
    new THREE.CubicBezierCurve(
      new THREE.Vector2(-142 * S, 0),
      new THREE.Vector2(-142 * S, 96 * S * sign),
      new THREE.Vector2(-74 * S, 142 * S * sign),
      new THREE.Vector2(26 * S, 142 * S * sign)
    ),
    new THREE.CubicBezierCurve(
      new THREE.Vector2(26 * S, 142 * S * sign),
      new THREE.Vector2(64 * S, 142 * S * sign),
      new THREE.Vector2(82 * S, 141 * S * sign),
      new THREE.Vector2(96 * S, 141 * S * sign)
    ),
    new THREE.CubicBezierCurve(
      new THREE.Vector2(96 * S, 141 * S * sign),
      new THREE.Vector2(124 * S, 141 * S * sign),
      new THREE.Vector2(138 * S, 122 * S * sign),
      new THREE.Vector2(138 * S, 97 * S * sign)
    ),
    new THREE.CubicBezierCurve(
      new THREE.Vector2(138 * S, 97 * S * sign),
      new THREE.Vector2(138 * S, 71 * S * sign),
      new THREE.Vector2(122 * S, 53 * S * sign),
      new THREE.Vector2(94 * S, 53 * S * sign)
    ),
  ];

  const innerCurves = [
    new THREE.CubicBezierCurve(
      new THREE.Vector2(-86 * S, 0),
      new THREE.Vector2(-86 * S, 44 * S * sign),
      new THREE.Vector2(-68 * S, 78 * S * sign),
      new THREE.Vector2(-30 * S, 78 * S * sign)
    ),
    new THREE.CubicBezierCurve(
      new THREE.Vector2(-30 * S, 78 * S * sign),
      new THREE.Vector2(-4 * S, 78 * S * sign),
      new THREE.Vector2(12 * S, 74 * S * sign),
      new THREE.Vector2(34 * S, 64 * S * sign)
    ),
    new THREE.CubicBezierCurve(
      new THREE.Vector2(34 * S, 64 * S * sign),
      new THREE.Vector2(56 * S, 54 * S * sign),
      new THREE.Vector2(76 * S, 53 * S * sign),
      new THREE.Vector2(94 * S, 53 * S * sign)
    ),
  ];

  const sampleCurveList = (curves: THREE.CubicBezierCurve[], perSeg = 52) => {
    const pts: THREE.Vector2[] = [];
    curves.forEach((c, idx) => {
      const segPts = c.getPoints(perSeg);
      if (idx > 0) segPts.shift();
      pts.push(...segPts);
    });
    return pts;
  };

  return {
    outer: sampleCurveList(outerCurves, 52),
    inner: sampleCurveList(innerCurves, 52),
  };
}

function sliceAtX(pts: THREE.Vector2[], targetX: number): { before: THREE.Vector2[]; after: THREE.Vector2[] } {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if ((a.x <= targetX && b.x >= targetX) || (a.x >= targetX && b.x <= targetX)) {
      const denom = b.x - a.x;
      const t = Math.abs(denom) < 1e-6 ? 0 : (targetX - a.x) / denom;
      const hit = new THREE.Vector2(targetX, a.y + (b.y - a.y) * t);
      return {
        before: [...pts.slice(0, i + 1), hit],
        after: [hit, ...pts.slice(i + 1)],
      };
    }
  }
  return { before: pts, after: [pts[pts.length - 1]] };
}

function samplePairedArc(
  outerStrip: THREE.Vector2[],
  innerStrip: THREE.Vector2[],
  uStart: number,
  uEnd: number,
  steps = 40
): { outer: THREE.Vector2[]; inner: THREE.Vector2[] } {
  const outerCurve = new THREE.SplineCurve(outerStrip);
  const innerCurve = new THREE.SplineCurve(innerStrip);
  const outer: THREE.Vector2[] = [];
  const inner: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = uStart + ((uEnd - uStart) * i) / steps;
    outer.push(outerCurve.getPoint(u));
    inner.push(innerCurve.getPoint(u));
  }
  return { outer, inner };
}

function cleanPoly(rawPoints: THREE.Vector2[]): THREE.Vector2[] {
  const cleaned: THREE.Vector2[] = [];
  for (const p of rawPoints) {
    if (cleaned.length === 0 || cleaned[cleaned.length - 1].distanceTo(p) > 0.002) {
      cleaned.push(p.clone());
    }
  }
  if (cleaned.length > 2 && cleaned[0].distanceTo(cleaned[cleaned.length - 1]) < 0.002) {
    cleaned.pop();
  }
  return cleaned;
}

function offsetPolygon(points: THREE.Vector2[], delta: number): THREE.Vector2[] {
  const n = points.length;
  if (n < 3 || Math.abs(delta) < 1e-6) return points;

  let area = 0;
  for (let i = 0; i < n; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    area += p1.x * p2.y - p2.x * p1.y;
  }
  const winding = area >= 0 ? 1 : -1;

  const out: THREE.Vector2[] = [];
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];

    const e1 = new THREE.Vector2().subVectors(curr, prev);
    const e2 = new THREE.Vector2().subVectors(next, curr);
    if (e1.lengthSq() < 1e-10 || e2.lengthSq() < 1e-10) {
      out.push(curr.clone());
      continue;
    }
    e1.normalize();
    e2.normalize();

    const n1 = new THREE.Vector2(e1.y * winding, -e1.x * winding);
    const n2 = new THREE.Vector2(e2.y * winding, -e2.x * winding);
    const avg = n1.add(n2);
    if (avg.lengthSq() < 1e-8) {
      out.push(curr.clone());
      continue;
    }
    avg.normalize();
    const miterDot = Math.max(0.45, avg.dot(n2));
    out.push(curr.clone().addScaledVector(avg, delta / miterDot));
  }
  return out;
}

function pointsToExtrudedXZ(
  rawPoints: THREE.Vector2[],
  height: number,
  bevelSize = 0.012,
  bevelThickness = 0.014,
  bevelSegments = 4,
  insetForBevel = true
): THREE.BufferGeometry {
  const cleaned = cleanPoly(rawPoints);
  const finalPts = insetForBevel ? offsetPolygon(cleaned, -bevelSize) : cleaned;
  const shape = new THREE.Shape(finalPts);

  const depth = Math.max(0.008, height - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0 && bevelThickness > 0,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments: 32,
  });

  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelThickness, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds ONE single unified hollow glass tunnel BufferGeometry (merged perimeter walls + roof)
 * so Three.js WebGL optical `transmission` refracts the entire hollow hood without self-occluding walls.
 */
function buildMergedHollowGlassSegment(
  outerStrip: THREE.Vector2[],
  innerStrip: THREE.Vector2[],
  wallHeight: number,
  roofThickness: number,
  wallThickness = 0.045
): THREE.BufferGeometry {
  const outerPoly = [...outerStrip, ...innerStrip.slice().reverse()];
  const roof = pointsToExtrudedXZ(outerPoly, roofThickness, 0.01, 0.012, 4, true);
  roof.translate(0, wallHeight - 0.006, 0);

  const n = outerStrip.length;
  const trim = Math.min(4, Math.floor(n / 7));
  const holeOuter: THREE.Vector2[] = [];
  const holeInner: THREE.Vector2[] = [];

  for (let i = trim; i <= n - 1 - trim; i++) {
    const o = outerStrip[i];
    const inn = innerStrip[i];
    const dir = new THREE.Vector2().subVectors(inn, o);
    if (dir.length() < wallThickness * 2.4) continue;
    dir.normalize();
    holeOuter.push(o.clone().addScaledVector(dir, wallThickness));
    holeInner.push(inn.clone().addScaledVector(dir, -wallThickness));
  }

  const shape = new THREE.Shape(offsetPolygon(cleanPoly(outerPoly), -0.007));
  if (holeOuter.length >= 4 && holeInner.length >= 4) {
    const holePts = cleanPoly([...holeOuter, ...holeInner.reverse()]);
    if (holePts.length >= 6) {
      shape.holes.push(new THREE.Path(holePts));
    }
  }

  const wallBevel = 0.007;
  const depth = Math.max(0.015, wallHeight - wallBevel * 2);
  const walls = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: wallBevel,
    bevelSize: wallBevel,
    bevelSegments: 3,
    curveSegments: 28,
  });
  walls.rotateX(-Math.PI / 2);
  walls.translate(0, wallBevel, 0);
  walls.computeVertexNormals();

  const wNonIdx = walls.index ? walls.toNonIndexed() : walls;
  const rNonIdx = roof.index ? roof.toNonIndexed() : roof;
  const merged = mergeGeometries([wNonIdx, rNonIdx], false);
  walls.dispose();
  roof.dispose();
  if (wNonIdx !== walls) wNonIdx.dispose();
  if (rNonIdx !== roof) rNonIdx.dispose();
  merged.computeVertexNormals();
  return merged;
}

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function extrudeShapeXZ(
  shape: THREE.Shape,
  height: number,
  bevelSize = 0.014,
  bevelThickness = 0.016,
  bevelSegments = 4
): THREE.BufferGeometry {
  const depth = Math.max(0.008, height - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0 && bevelThickness > 0,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments: 28,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelThickness, 0);
  geo.computeVertexNormals();
  return geo;
}

export interface CelestriyalGeometries {
  seg1Glass: THREE.BufferGeometry;
  seg2Glass: THREE.BufferGeometry;
  seg3Glass: THREE.BufferGeometry;
  puckGlassStep: THREE.BufferGeometry;
  puckAnchor: THREE.Vector2;
  arcWhiteTrack: THREE.BufferGeometry;
  puckNavyBridge: THREE.BufferGeometry;
  seg3NavyFloor: THREE.BufferGeometry;
  arcFiberCurve: THREE.CatmullRomCurve3;
  arcFiberTube: THREE.BufferGeometry;
  arcFiberGlowBed: THREE.BufferGeometry;
  monolithicC: THREE.BufferGeometry;
  upperLobeNavy: THREE.BufferGeometry;
  upperLobeWhite: THREE.BufferGeometry;
  upperTray: THREE.BufferGeometry;
  lowerLobeNavy: THREE.BufferGeometry;
  lowerLobeWhite: THREE.BufferGeometry;
  cubeGeo: THREE.BufferGeometry;
  pillNavy: THREE.BufferGeometry;
  pillWhite: THREE.BufferGeometry;
  pillTray: THREE.BufferGeometry;
  lensDisc: THREE.BufferGeometry;
  paddleLensDisc: THREE.BufferGeometry;
  rollerGeo: THREE.BufferGeometry;
  bridgeRodGeo: THREE.BufferGeometry;
  pinGeo: THREE.BufferGeometry;
}

/**
 * Generates all sleek low-profile 3D parts directly on the exact Reference Image 2 footprint
 * so scrolling from Isometric -> Kinetic -> Top View has ZERO shape jump.
 */
export function buildCelestriyalGeometries(): CelestriyalGeometries {
  const upper = buildHalfContours(true);
  const lower = buildHalfContours(false);

  // Clean architectural joints along the exact Reference Image 2 C-contour:
  // Lower paddle starts at x = +0.06; Upper navy lobe starts at x = +0.46; Upper white cap starts at x = +0.48 with concave pocket
  const cutUpperGlassEnd = 0.45;
  const cutUpperNavyStart = 0.46;
  const cutLowerX = 0.06;

  const upperOuterGlass = sliceAtX(upper.outer, cutUpperGlassEnd);
  const upperInnerGlass = sliceAtX(upper.inner, cutUpperGlassEnd);
  const upperOuterNavySplit = sliceAtX(upper.outer, cutUpperNavyStart);
  const upperInnerNavySplit = sliceAtX(upper.inner, cutUpperNavyStart);

  const lowerOuterSplit = sliceAtX(lower.outer, cutLowerX);
  const lowerInnerSplit = sliceAtX(lower.inner, cutLowerX);

  const fullOuterArc = [
    ...lowerOuterSplit.before.slice().reverse(),
    ...upperOuterGlass.before.slice(1),
  ];
  const fullInnerArc = [
    ...lowerInnerSplit.before.slice().reverse(),
    ...upperInnerGlass.before.slice(1),
  ];

  // Segment 1 (lower-left up to 9 o'clock), Puck Step (9 o'clock), Segment 2 (9 to 12 o'clock), Segment 3 (12 o'clock to +0.45)
  const s1 = samplePairedArc(fullOuterArc, fullInnerArc, 0.0, 0.445, 42);
  const sStep = samplePairedArc(fullOuterArc, fullInnerArc, 0.44, 0.545, 16);
  const s2 = samplePairedArc(fullOuterArc, fullInnerArc, 0.552, 0.79, 34);
  const s3 = samplePairedArc(fullOuterArc, fullInnerArc, 0.80, 1.0, 26);

  const puckMidIdx = Math.floor(sStep.outer.length * 0.5);
  const puckAnchor = new THREE.Vector2()
    .addVectors(sStep.outer[puckMidIdx], sStep.inner[puckMidIdx])
    .multiplyScalar(0.5);

  // Sleek low-profile merged hollow glass tunnels (y = 0.085..0.295)
  const seg1Glass = buildMergedHollowGlassSegment(s1.outer, s1.inner, 0.175, 0.042, 0.044);
  const seg2Glass = buildMergedHollowGlassSegment(s2.outer, s2.inner, 0.175, 0.042, 0.044);
  const seg3Glass = buildMergedHollowGlassSegment(s3.outer, s3.inner, 0.145, 0.042, 0.044);

  const puckGlassStep = pointsToExtrudedXZ(
    [...sStep.outer, ...sStep.inner.slice().reverse()],
    0.038,
    0.008,
    0.009,
    3,
    true
  );

  // White base track underneath Segments 1 & 2 (0..0.09)
  const whiteBaseSlice = samplePairedArc(fullOuterArc, fullInnerArc, 0.0, 0.795, 56);
  const arcWhiteTrack = pointsToExtrudedXZ(
    [...whiteBaseSlice.outer, ...whiteBaseSlice.inner.slice().reverse()],
    0.092,
    0.01,
    0.012,
    4,
    true
  );

  // Solid midnight-navy bridge block at 9 o'clock inset inside the glass channel (zero shadow striations)
  const bridgeSlice = samplePairedArc(fullOuterArc, fullInnerArc, 0.435, 0.55, 18);
  const bOuter: THREE.Vector2[] = [];
  const bInner: THREE.Vector2[] = [];
  for (let i = 0; i < bridgeSlice.outer.length; i++) {
    const o = bridgeSlice.outer[i];
    const inn = bridgeSlice.inner[i];
    const dir = new THREE.Vector2().subVectors(inn, o).normalize();
    bOuter.push(o.clone().addScaledVector(dir, 0.048));
    bInner.push(inn.clone().addScaledVector(dir, -0.048));
  }
  const puckNavyBridge = pointsToExtrudedXZ(
    [...bOuter, ...bInner.reverse()],
    0.115,
    0.008,
    0.01,
    3,
    true
  );

  // Deep midnight-navy chamber floor inside Segment 3 flowing cleanly into the upper-right lobe
  const seg3NavyFloor = pointsToExtrudedXZ(
    [...s3.outer, ...s3.inner.slice().reverse()],
    0.125,
    0.01,
    0.012,
    4,
    true
  );

  // Upper lobe: exact Reference Image 2 footprint on navy base + concave pocket white cap
  const upperLobeNavyPoly: THREE.Vector2[] = [
    ...upperOuterNavySplit.after,
    ...upperInnerNavySplit.after.slice(0, -1).reverse(),
  ];

  const upperWhiteCutOuter = sliceAtX(upper.outer, 0.48);
  const upperWhiteCutInner = sliceAtX(upper.inner, 0.48);
  const oStart = upperWhiteCutOuter.after[0];
  const iEnd = upperWhiteCutInner.after[0];
  const midCurve = new THREE.QuadraticBezierCurve(
    iEnd,
    new THREE.Vector2(0.78, (oStart.y + iEnd.y) * 0.52),
    oStart
  ).getPoints(18);
  const upperLobeWhitePoly: THREE.Vector2[] = [
    ...upperWhiteCutOuter.after,
    ...upperWhiteCutInner.after.slice(0, -1).reverse(),
    ...midCurve.slice(1, -1),
  ];

  const upperLobeNavy = pointsToExtrudedXZ(upperLobeNavyPoly, 0.145, 0.012, 0.014, 4, true);
  const upperLobeWhite = pointsToExtrudedXZ(upperLobeWhitePoly, 0.105, 0.012, 0.014, 4, true);

  const upperTrayShape = createRoundedRectShape(1.06, 0.96, 0.14);
  const upperTray = extrudeShapeXZ(upperTrayShape, 0.042, 0.008, 0.009, 3);

  // Lower lobe: exact Reference Image 2 lower arm footprint (navy base + floating white paddle)
  const lowerLobePoly: THREE.Vector2[] = [
    ...lowerInnerSplit.after,
    ...lowerOuterSplit.after.slice(0, -1).reverse(),
  ];
  const lowerNavyOuter = sliceAtX(lower.outer, 0.30);
  const lowerNavyInner = sliceAtX(lower.inner, 0.30);
  const lowerNavyPoly: THREE.Vector2[] = [
    ...lowerNavyInner.after,
    ...lowerNavyOuter.after.slice(0, -1).reverse(),
  ];
  const lowerLobeNavy = pointsToExtrudedXZ(lowerNavyPoly, 0.105, 0.012, 0.014, 4, true);
  const lowerLobeWhite = pointsToExtrudedXZ(lowerLobePoly, 0.098, 0.012, 0.014, 4, true);

  // Monolithic C polygon matching exact Reference Image 2 silhouette (seals tiny seams smoothly in Top View)
  const monolithicCPoly: THREE.Vector2[] = [
    ...lower.outer.slice().reverse(),
    ...upper.outer.slice(1),
    ...upper.inner.slice(0, -1).reverse(),
    ...lower.inner.slice(1, -1),
  ];
  const monolithicC = pointsToExtrudedXZ(monolithicCPoly, 0.285, 0.014, 0.016, 4, true);

  // Opaque glowing cobalt fiber core + opaque diffused blue channel glow bed (so Three.js transmission refracts BOTH!)
  const fiberPts: THREE.Vector3[] = [];
  const curvePtsLen = fullOuterArc.length;
  for (let i = 0; i <= 20; i++) {
    const idx = Math.min(curvePtsLen - 1, Math.round((i / 20) * (curvePtsLen - 1)));
    const po = fullOuterArc[idx];
    const pi = fullInnerArc[idx];
    const midX = (po.x + pi.x) * 0.5;
    const midZ = -(po.y + pi.y) * 0.5;
    const u = i / 20;
    const lift = u > 0.40 && u < 0.58 ? 0.195 : 0.142;
    fiberPts.push(new THREE.Vector3(midX, lift, midZ));
  }
  const arcFiberCurve = new THREE.CatmullRomCurve3(fiberPts);
  const arcFiberTube = new THREE.TubeGeometry(arcFiberCurve, 80, 0.016, 12, false);
  const arcFiberGlowBed = new THREE.TubeGeometry(arcFiberCurve, 80, 0.036, 12, false);

  // Exact Reference Image 2 2x2 Inner Cubes at low-profile sleek height (0.36 x 0.36 x 0.185 tall)
  const bevel = 0.014;
  const cubeW = 0.36 - bevel * 2;
  const cubeShape = createRoundedRectShape(cubeW, cubeW, 0.08 - bevel * 0.6);
  const cubeGeo = extrudeShapeXZ(cubeShape, 0.185, bevel, 0.016, 4);

  // Exact Reference Image 2 Horizontal Pill Bar at sleek double-decker height (0.94 x 0.30)
  const pillW = 0.94 - bevel * 2;
  const pillH = 0.30 - bevel * 2;
  const pillShape = createRoundedRectShape(pillW, pillH, pillH / 2);
  const pillNavy = extrudeShapeXZ(pillShape, 0.095, bevel, 0.012, 4);
  const pillWhite = extrudeShapeXZ(pillShape, 0.082, bevel, 0.012, 4);

  const pillTrayShape = createRoundedRectShape(1.12, 0.58, 0.11);
  const pillTray = extrudeShapeXZ(pillTrayShape, 0.038, 0.008, 0.009, 3);

  // Clear glass circular pucks (9 o'clock & lower teardrop tip)
  const lensShape = createRoundedRectShape(0.38, 0.38, 0.19);
  const lensDisc = extrudeShapeXZ(lensShape, 0.044, 0.008, 0.01, 4);

  const paddleLensShape = createRoundedRectShape(0.36, 0.36, 0.18);
  const paddleLensDisc = extrudeShapeXZ(paddleLensShape, 0.038, 0.007, 0.009, 4);

  // Twin metallic capsule rollers in Segment 2
  const rollerGeo = new THREE.CapsuleGeometry(0.056, 0.072, 8, 16);
  rollerGeo.rotateZ(Math.PI / 2);

  const bridgeRodGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.54, 12);
  const pinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.125, 14);

  return {
    seg1Glass,
    seg2Glass,
    seg3Glass,
    puckGlassStep,
    puckAnchor,
    arcWhiteTrack,
    puckNavyBridge,
    seg3NavyFloor,
    arcFiberCurve,
    arcFiberTube,
    arcFiberGlowBed,
    monolithicC,
    upperLobeNavy,
    upperLobeWhite,
    upperTray,
    lowerLobeNavy,
    lowerLobeWhite,
    cubeGeo,
    pillNavy,
    pillWhite,
    pillTray,
    lensDisc,
    paddleLensDisc,
    rollerGeo,
    bridgeRodGeo,
    pinGeo,
  };
}
