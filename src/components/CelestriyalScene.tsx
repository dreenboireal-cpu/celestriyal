import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildCelestriyalGeometries } from '../three/celestriyalGeometry';

interface CelestriyalSceneProps {
  progressRef: React.MutableRefObject<number>;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const bellCurve = (start: number, end: number, x: number) => {
  const t = clamp((x - start) / (end - start), 0, 1);
  return Math.sin(Math.PI * t);
};

/**
 * Studio HDR reflection rig designed specifically for physical `transmission` glass:
 * keeps the overhead zenith calm (no flat blinding glare on top glass roofs) while placing
 * bright softboxes at 45° grazing angles + dark negative-fill flags along the horizon so bevels
 * and curved sidewalls catch crisp silver-dark edges & bright specular rims.
 */
function createStudioGlassEnv(): THREE.Scene {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xcbd3e4);

  const leftSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 5.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.8, 3.9, 4.1), side: THREE.DoubleSide })
  );
  leftSoftbox.position.set(-9, 4.5, 2.5);
  leftSoftbox.lookAt(0, 0, 0);
  envScene.add(leftSoftbox);

  const rightRimSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 4.8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.4, 3.8), side: THREE.DoubleSide })
  );
  rightRimSoftbox.position.set(9, 4.8, -4.5);
  rightRimSoftbox.lookAt(0, 0, 0);
  envScene.add(rightRimSoftbox);

  const backTopStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.75, 3.0), side: THREE.DoubleSide })
  );
  backTopStrip.position.set(-1, 7.5, -7.5);
  backTopStrip.lookAt(0, 0, 0);
  envScene.add(backTopStrip);

  const darkFlagMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x090d1f),
    side: THREE.DoubleSide,
  });

  const flagPositions: [number, number, number, number, number][] = [
    [0, 1.2, 8.8, 16, 4.5],
    [9.0, 1.4, 2.0, 14, 4.4],
    [-6.5, 1.2, -7.5, 14, 4.2],
    [4.5, 1.4, -8.2, 12, 4.0],
  ];
  flagPositions.forEach(([x, y, z, w, h]) => {
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(w, h), darkFlagMat);
    flag.position.set(x, y, z);
    flag.lookAt(0, 0, 0);
    envScene.add(flag);
  });

  return envScene;
}

/**
 * Injects physically-inspired Total Internal Reflection (TIR) edge absorption into
 * Three.js's real optical `transmission` shader so vertical glass walls, curved edges,
 * and chamfer bevels show rich optical steel-silver glass depth instead of vanishing into white.
 */
function applyRealGlassTIRShader(
  mat: THREE.MeshPhysicalMaterial,
  cacheKey: string,
  tirStrength: number,
  morphUniform: { value: number }
) {
  mat.customProgramCacheKey = () => `real-tir-glass-${cacheKey}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGlassMorph = morphUniform;
    shader.uniforms.uTirStrength = { value: tirStrength };

    shader.fragmentShader =
      `uniform float uGlassMorph;\nuniform float uTirStrength;\n` +
      shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <transmission_fragment>',
      `#include <transmission_fragment>
      float _ndv = abs( dot( normalize( geometryNormal ), normalize( geometryViewDir ) ) );
      float _edge = pow( 1.0 - _ndv, 1.45 );
      vec3 _tirTint = mix( vec3( 1.0 ), vec3( 0.40, 0.47, 0.62 ), _edge * uTirStrength );
      totalDiffuse *= mix( _tirTint, vec3( 1.0 ), uGlassMorph );
      float _bevelGlint = smoothstep( 0.35, 0.78, _edge ) * ( 1.0 - uGlassMorph );
      totalSpecular += vec3( 0.05, 0.07, 0.11 ) * _bevelGlint;`
    );
  };
}

/**
 * Creates an opaque, shadow-receiving studio floor material whose outer perimeter smoothly
 * matches #FFFFFF sRGB page background so WebGL `transmission` refracts real shadows and
 * surface light without creating any visible rectangle edge.
 */
function createStudioFloorMaterial(floorMorphUniform: { value: number }): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ebf0f8'),
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.15,
  });

  mat.customProgramCacheKey = () => 'celestriyal-studio-floor-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFloorMorph = floorMorphUniform;

    shader.vertexShader =
      `varying vec3 vFloorWorldPos;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vFloorWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader =
      `varying vec3 vFloorWorldPos;\nuniform float uFloorMorph;\n` +
      shader.fragmentShader.replace(
        '#include <colorspace_fragment>',
        `#include <colorspace_fragment>
        float _dist = length(vFloorWorldPos.xz);
        float _edgeFade = smoothstep(2.4, 5.4, _dist);
        float _whiteMix = clamp(max(_edgeFade, uFloorMorph), 0.0, 1.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), _whiteMix);`
      );
  };

  return mat;
}

export const CelestriyalScene: React.FC<CelestriyalSceneProps> = ({ progressRef }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const studioEnvScene = createStudioGlassEnv();
    const envTarget = pmrem.fromScene(studioEnvScene, 0.025);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.3;

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      80
    );

    const origin = new THREE.Vector3(0, 0, 0);
    const heroDir = new THREE.Vector3(1.75, 3.65, 4.55).normalize();
    const topDir = new THREE.Vector3(0, 1, 0);

    const mHero = new THREE.Matrix4().lookAt(heroDir, origin, new THREE.Vector3(0, 1, 0));
    const qHero = new THREE.Quaternion().setFromRotationMatrix(mHero);

    const mTop = new THREE.Matrix4().lookAt(topDir, origin, new THREE.Vector3(0, 0, -1));
    const qTop = new THREE.Quaternion().setFromRotationMatrix(mTop);

    // Studio key light from top-left for rich sculpted shadows and refractive floor visibility
    const ambientLight = new THREE.AmbientLight(0xf3f5fb, 0.3);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8d99b8, 0.5);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    keyLight.position.set(-5.2, 7.6, -1.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    const shadowBound = 3.5;
    keyLight.shadow.camera.left = -shadowBound;
    keyLight.shadow.camera.right = shadowBound;
    keyLight.shadow.camera.top = shadowBound;
    keyLight.shadow.camera.bottom = -shadowBound;
    keyLight.shadow.bias = -0.0008;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 4.5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e4f8, 0.65);
    rimLight.position.set(5.6, 4.2, 4.4);
    scene.add(rimLight);

    const blueCoreLight = new THREE.PointLight(0x3a72ff, 2.2, 3.8, 1.8);
    scene.add(blueCoreLight);

    const floorMorphUniform = { value: 0 };
    const studioFloorGeo = new THREE.PlaneGeometry(36, 36);
    studioFloorGeo.rotateX(-Math.PI / 2);
    const studioFloorMat = createStudioFloorMaterial(floorMorphUniform);
    const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
    studioFloor.position.y = -0.012;
    studioFloor.receiveShadow = true;
    scene.add(studioFloor);

    // Colors
    const LOGO_NAVY = new THREE.Color('#0b0b23');
    const HERO_NAVY = new THREE.Color('#101334');
    const CERAMIC_WHITE = new THREE.Color('#f7f8fc');
    const TRAY_WHITE = new THREE.Color('#eaedf6');
    const PURE_CRYSTAL = new THREE.Color('#ffffff');
    const TRACK_ALABASTER = new THREE.Color('#e2e7f2');

    const glassMorphUniform = { value: 0 };

    // True Physical Optical Glass (`transmission: 0.91`, `ior: 1.52`, `dispersion: 0.38`) + TIR Edge Shader
    const glassArcMat = new THREE.MeshPhysicalMaterial({
      color: PURE_CRYSTAL.clone(),
      transmission: 0.91,
      opacity: 1,
      transparent: false,
      ior: 1.52,
      thickness: 0.42,
      dispersion: 0.38,
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      specularIntensity: 1.0,
      attenuationColor: new THREE.Color('#b0c3e6'),
      attenuationDistance: 1.05,
      envMapIntensity: 1.65,
    });
    applyRealGlassTIRShader(glassArcMat, 'arc-tir', 0.78, glassMorphUniform);

    // Crystal Clear Ice Cube (true optical glass refracting shadowed floor + TIR beveled corners)
    const crystalCubeMat = new THREE.MeshPhysicalMaterial({
      color: PURE_CRYSTAL.clone(),
      transmission: 0.94,
      opacity: 1,
      transparent: false,
      ior: 1.56,
      thickness: 0.55,
      dispersion: 0.45,
      roughness: 0.07,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      specularIntensity: 1.0,
      attenuationColor: new THREE.Color('#9cb2dc'),
      attenuationDistance: 0.8,
      envMapIntensity: 1.75,
    });
    applyRealGlassTIRShader(crystalCubeMat, 'cube-tir', 0.82, glassMorphUniform);

    // Optical Clear Glass Circular Lens Discs (sharp refractive rim around clear center)
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: PURE_CRYSTAL.clone(),
      transmission: 0.92,
      opacity: 1,
      transparent: true,
      ior: 1.52,
      thickness: 0.2,
      dispersion: 0.32,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      specularIntensity: 1.0,
      attenuationColor: new THREE.Color('#bdcde9'),
      attenuationDistance: 1.1,
      envMapIntensity: 1.65,
    });
    applyRealGlassTIRShader(lensMat, 'lens-tir', 0.82, glassMorphUniform);

    const trackWhiteMat = new THREE.MeshPhysicalMaterial({
      color: TRACK_ALABASTER.clone(),
      roughness: 0.4,
      metalness: 0.02,
      clearcoat: 0.18,
      envMapIntensity: 0.6,
    });

    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: CERAMIC_WHITE.clone(),
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.24,
      clearcoatRoughness: 0.26,
      envMapIntensity: 0.72,
    });

    const navyMat = new THREE.MeshPhysicalMaterial({
      color: HERO_NAVY.clone(),
      roughness: 0.3,
      metalness: 0.08,
      clearcoat: 0.5,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.95,
    });

    const logoSolidMat = new THREE.MeshPhysicalMaterial({
      color: LOGO_NAVY.clone(),
      roughness: 0.94,
      metalness: 0.0,
      clearcoat: 0.0,
      envMapIntensity: 0.05,
    });

    const trayMat = new THREE.MeshStandardMaterial({
      color: TRAY_WHITE.clone(),
      roughness: 0.44,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });

    // Opaque fiber core & opaque diffused glow bed so `transmission` refracts BOTH cleanly!
    const fiberMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6aa2ff'),
      emissive: new THREE.Color('#2764ff'),
      emissiveIntensity: 3.1,
      roughness: 0.16,
    });

    const fiberGlowBedMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#adc8ff'),
      emissive: new THREE.Color('#3b77ff'),
      emissiveIntensity: 0.75,
      roughness: 0.4,
    });

    const rollerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#191f3b'),
      roughness: 0.28,
      metalness: 0.38,
      clearcoat: 0.55,
      envMapIntensity: 1.1,
    });

    const bridgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#457dff'),
      emissive: new THREE.Color('#2864ff'),
      emissiveIntensity: 2.1,
      roughness: 0.18,
      transparent: true,
      opacity: 0.96,
    });

    const geos = buildCelestriyalGeometries();
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Hollow Optical Glass C-Arc Assembly (exact Reference Image 2 footprint!)
    const arcGroup = new THREE.Group();
    rootGroup.add(arcGroup);

    const arcTrackMesh = new THREE.Mesh(geos.arcWhiteTrack, trackWhiteMat);
    arcTrackMesh.castShadow = true;
    arcTrackMesh.receiveShadow = true;
    arcGroup.add(arcTrackMesh);

    const puckBridgeMesh = new THREE.Mesh(geos.puckNavyBridge, navyMat);
    puckBridgeMesh.position.y = 0.068;
    puckBridgeMesh.castShadow = true;
    puckBridgeMesh.receiveShadow = true;
    arcGroup.add(puckBridgeMesh);

    const seg3FloorMesh = new THREE.Mesh(geos.seg3NavyFloor, navyMat);
    seg3FloorMesh.castShadow = true;
    seg3FloorMesh.receiveShadow = true;
    arcGroup.add(seg3FloorMesh);

    const fiberGlowBedMesh = new THREE.Mesh(geos.arcFiberGlowBed, fiberGlowBedMat);
    arcGroup.add(fiberGlowBedMesh);

    const fiberMesh = new THREE.Mesh(geos.arcFiberTube, fiberMat);
    arcGroup.add(fiberMesh);

    const roller1 = new THREE.Mesh(geos.rollerGeo, rollerMat);
    const roller2 = new THREE.Mesh(geos.rollerGeo, rollerMat);
    roller1.castShadow = true;
    roller2.castShadow = true;
    arcGroup.add(roller1, roller2);

    // Each segment is ONE merged hollow glass shell (`walls + roof`) for true continuous optical transmission
    const seg1Mesh = new THREE.Mesh(geos.seg1Glass, glassArcMat);
    seg1Mesh.position.y = 0.085;
    seg1Mesh.castShadow = true;

    const puckStepMesh = new THREE.Mesh(geos.puckGlassStep, glassArcMat);
    puckStepMesh.position.y = 0.18;
    seg1Mesh.add(puckStepMesh);

    const seg2Mesh = new THREE.Mesh(geos.seg2Glass, glassArcMat);
    seg2Mesh.position.y = 0.085;
    seg2Mesh.castShadow = true;

    const seg3Mesh = new THREE.Mesh(geos.seg3Glass, glassArcMat);
    seg3Mesh.position.y = 0.118;
    seg3Mesh.castShadow = true;

    arcGroup.add(seg1Mesh, seg2Mesh, seg3Mesh);

    // Floating optical glass puck at 9 o'clock
    const arcLensDisc = new THREE.Mesh(geos.lensDisc, lensMat);
    arcLensDisc.position.set(geos.puckAnchor.x, 0.28, -geos.puckAnchor.y);
    arcLensDisc.castShadow = true;
    arcGroup.add(arcLensDisc);

    // Seamless gap-filler C-body (same exact Image 2 footprint, rises smoothly inside during Top View morph -> zero jump!)
    const monolithicCMesh = new THREE.Mesh(geos.monolithicC, logoSolidMat);
    monolithicCMesh.visible = false;
    rootGroup.add(monolithicCMesh);

    // 2. Upper-Right Lobe Assembly (exact Image 2 upper arm footprint)
    const upperGroup = new THREE.Group();
    rootGroup.add(upperGroup);

    const upperTrayMesh = new THREE.Mesh(geos.upperTray, trayMat);
    upperTrayMesh.position.set(0.90, 0, -0.94);
    upperTrayMesh.castShadow = true;
    upperTrayMesh.receiveShadow = true;
    upperGroup.add(upperTrayMesh);

    const upperNavyMesh = new THREE.Mesh(geos.upperLobeNavy, navyMat);
    upperNavyMesh.position.y = 0.038;
    upperNavyMesh.castShadow = true;
    upperNavyMesh.receiveShadow = true;
    upperGroup.add(upperNavyMesh);

    const upperWhiteMesh = new THREE.Mesh(geos.upperLobeWhite, whiteMat);
    upperWhiteMesh.position.y = 0.185;
    upperWhiteMesh.castShadow = true;
    upperWhiteMesh.receiveShadow = true;
    upperGroup.add(upperWhiteMesh);

    // 3. Lower-Front Lobe Assembly (exact Image 2 lower arm footprint)
    const lowerGroup = new THREE.Group();
    rootGroup.add(lowerGroup);

    const lowerNavyMesh = new THREE.Mesh(geos.lowerLobeNavy, navyMat);
    lowerNavyMesh.castShadow = true;
    lowerNavyMesh.receiveShadow = true;
    lowerGroup.add(lowerNavyMesh);

    const lowerPin = new THREE.Mesh(geos.pinGeo, bridgeMat);
    lowerPin.position.set(0.86, 0.145, 0.96);
    lowerGroup.add(lowerPin);

    const lowerWhiteMesh = new THREE.Mesh(geos.lowerLobeWhite, whiteMat);
    lowerWhiteMesh.position.y = 0.195;
    lowerWhiteMesh.castShadow = true;
    lowerWhiteMesh.receiveShadow = true;
    lowerGroup.add(lowerWhiteMesh);

    const lowerLensDisc = new THREE.Mesh(geos.paddleLensDisc, lensMat);
    lowerLensDisc.position.set(0.94, 0.295, 0.97);
    lowerGroup.add(lowerLensDisc);

    // 4. Inner 2x2 Cubes (exact Image 2 coordinates: -0.40, +0.06, ±0.23, sleek height 0.185)
    const cubeSpecs = [
      { x: -0.40, z: -0.23, mat: whiteMat, phase: 0.0, rotDir: 1, isCrystal: false },
      { x: 0.06, z: -0.23, mat: navyMat, phase: 0.16, rotDir: -1, isCrystal: false },
      { x: -0.40, z: 0.23, mat: crystalCubeMat, phase: 0.28, rotDir: 1, isCrystal: true },
      { x: 0.06, z: 0.23, mat: whiteMat, phase: 0.42, rotDir: -1, isCrystal: false },
    ];

    const cubeMeshes = cubeSpecs.map((spec) => {
      const m = new THREE.Mesh(geos.cubeGeo, spec.mat);
      m.position.set(spec.x, 0.012, spec.z);
      m.castShadow = true;
      m.receiveShadow = !spec.isCrystal;
      rootGroup.add(m);
      return { mesh: m, spec };
    });

    // Opaque subtle slate pad under crystal cube so `transmission` refracts crisp dark-ice facets inside it
    const crystalPadGeo = new THREE.BoxGeometry(0.3, 0.008, 0.3);
    const crystalPadMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#97a5c2'),
      roughness: 0.85,
    });
    const crystalPadMesh = new THREE.Mesh(crystalPadGeo, crystalPadMat);
    crystalPadMesh.position.set(-0.4, -0.005, 0.23);
    crystalPadMesh.receiveShadow = true;
    rootGroup.add(crystalPadMesh);

    // 5. Horizontal Pill Bar Assembly (exact Image 2 pill footprint: center 0.89, 0)
    const pillGroup = new THREE.Group();
    pillGroup.position.set(0.89, 0, 0);
    rootGroup.add(pillGroup);

    const pillTrayMesh = new THREE.Mesh(geos.pillTray, trayMat);
    pillTrayMesh.position.set(0, 0, 0);
    pillTrayMesh.castShadow = true;
    pillTrayMesh.receiveShadow = true;
    pillGroup.add(pillTrayMesh);

    const pillNavyMesh = new THREE.Mesh(geos.pillNavy, navyMat);
    pillNavyMesh.position.set(0, 0.055, 0);
    pillNavyMesh.castShadow = true;
    pillNavyMesh.receiveShadow = true;
    pillGroup.add(pillNavyMesh);

    const pillPin1 = new THREE.Mesh(geos.pinGeo, bridgeMat);
    pillPin1.scale.y = 0.6;
    pillPin1.position.set(-0.24, 0.14, 0);
    const pillPin2 = new THREE.Mesh(geos.pinGeo, bridgeMat);
    pillPin2.scale.y = 0.6;
    pillPin2.position.set(0.24, 0.14, 0);
    pillGroup.add(pillPin1, pillPin2);

    const pillWhiteMesh = new THREE.Mesh(geos.pillWhite, whiteMat);
    pillWhiteMesh.position.set(0, 0.175, 0);
    pillWhiteMesh.castShadow = true;
    pillWhiteMesh.receiveShadow = true;
    pillGroup.add(pillWhiteMesh);

    const bridgeRods: THREE.Mesh[] = [];
    [-0.18, 0.14].forEach((xOff) => {
      const rod = new THREE.Mesh(geos.bridgeRodGeo, bridgeMat);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(xOff, 0.14, 0);
      pillGroup.add(rod);
      bridgeRods.push(rod);
    });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      pointer.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let smoothProgress = progressRef.current;
    let lastTime = performance.now();
    const qCurrent = new THREE.Quaternion();
    const localZ = new THREE.Vector3();
    const rollerPos = new THREE.Vector3();
    const rollerTangent = new THREE.Vector3();
    const pulsePos = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;

      const targetP = clamp(progressRef.current, 0, 1);
      smoothProgress += (targetP - smoothProgress) * (1 - Math.exp(-9.5 * dt));

      pointer.smoothX += (pointer.x - pointer.smoothX) * (1 - Math.exp(-6 * dt));
      pointer.smoothY += (pointer.y - pointer.smoothY) * (1 - Math.exp(-6 * dt));

      const p = smoothProgress;

      // 1. Camera Orbit & Orthographic-like Top View Compression
      const orbitT = easeInOutCubic(smoothstep(0.06, 0.72, p));
      qCurrent.slerpQuaternions(qHero, qTop, orbitT);
      camera.quaternion.copy(qCurrent);

      const fovHero = 34;
      const fovTop = 13.5;
      const fov = lerp(fovHero, fovTop, orbitT);
      camera.fov = fov;

      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      const isNarrow = w < 960;
      const baseHeroDist = isNarrow ? 7.9 : 7.35;
      const scaleCompensation =
        Math.tan(THREE.MathUtils.degToRad(fovHero * 0.5)) /
        Math.tan(THREE.MathUtils.degToRad(fov * 0.5));
      const topPaddingMult = lerp(1.0, isNarrow ? 1.38 : 1.16, orbitT);
      const dist = baseHeroDist * scaleCompensation * topPaddingMult;

      localZ.set(0, 0, 1).applyQuaternion(qCurrent);
      camera.position.copy(localZ).multiplyScalar(dist);

      const centerT = easeInOutCubic(smoothstep(0.04, 0.54, p));
      const shiftX = isNarrow ? 0 : lerp(-w * 0.178, 0, centerT);
      const shiftY = isNarrow ? lerp(-h * 0.145, 0, centerT) : lerp(h * 0.02, 0, centerT);
      camera.setViewOffset(w, h, shiftX, shiftY, w, h);
      camera.updateProjectionMatrix();

      // 2. Hero pointer tilt & idle breathing
      const heroAlive = 1 - smoothstep(0.0, 0.42, p);
      const idleFloat = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.016 * heroAlive;
      rootGroup.position.y = idleFloat;
      rootGroup.rotation.x = pointer.smoothY * 0.048 * heroAlive;
      rootGroup.rotation.z = -pointer.smoothX * 0.048 * heroAlive;

      // 3. Kinetic Scroll Motion across exact unified Image-2 subsystems (ZERO jump!)
      const kinetic = bellCurve(0.05, 0.68, p);
      const morph = smoothstep(0.54, 0.88, p);
      const auxFade = 1 - smoothstep(0.42, 0.7, p);

      arcGroup.position.set(-0.14 * kinetic, 0.05 * kinetic, 0);
      seg1Mesh.position.set(-0.04 * kinetic, 0.085 + 0.09 * kinetic, 0.03 * kinetic);
      seg2Mesh.position.set(-0.03 * kinetic, 0.085 + 0.17 * kinetic, -0.04 * kinetic);
      seg3Mesh.position.set(0.04 * kinetic, 0.118 + 0.12 * kinetic, -0.03 * kinetic);

      upperGroup.position.set(0.2 * kinetic, 0.16 * kinetic, -0.18 * kinetic);
      upperGroup.rotation.y = -0.08 * kinetic;

      lowerGroup.position.set(0.16 * kinetic, 0.13 * kinetic, 0.2 * kinetic);
      lowerGroup.rotation.y = 0.08 * kinetic;

      pillGroup.position.set(0.89 + 0.32 * kinetic, 0.07 * kinetic, 0);
      pillWhiteMesh.position.y = 0.175 + 0.18 * kinetic;

      cubeMeshes.forEach(({ mesh, spec }) => {
        const localKin = bellCurve(0.05 + spec.phase * 0.14, 0.66, p);
        const expand = 1 + 0.22 * localKin;
        mesh.position.set(
          -0.17 + (spec.x + 0.17) * expand,
          0.012 + (0.2 + spec.phase * 0.18) * localKin,
          spec.z * expand
        );
        mesh.rotation.y = spec.rotDir * 0.32 * localKin;
      });

      const rollerTravel = smoothstep(0.02, 0.68, p);
      const u1 = clamp(0.64 + 0.08 * Math.sin(rollerTravel * Math.PI * 1.15), 0.58, 0.76);
      const u2 = clamp(0.71 - 0.1 * rollerTravel, 0.57, 0.76);

      geos.arcFiberCurve.getPointAt(u1, rollerPos);
      geos.arcFiberCurve.getTangentAt(u1, rollerTangent);
      roller1.position.set(rollerPos.x, 0.168, rollerPos.z);
      roller1.rotation.y = Math.atan2(rollerTangent.x, rollerTangent.z) + Math.PI / 2;

      geos.arcFiberCurve.getPointAt(u2, rollerPos);
      geos.arcFiberCurve.getTangentAt(u2, rollerTangent);
      roller2.position.set(rollerPos.x, 0.168, rollerPos.z);
      roller2.rotation.y = Math.atan2(rollerTangent.x, rollerTangent.z) + Math.PI / 2;

      const pulseU = ((elapsed * 0.18 + p * 0.9) % 1 + 1) % 1;
      geos.arcFiberCurve.getPointAt(pulseU, pulsePos);
      blueCoreLight.position.copy(pulsePos).add(new THREE.Vector3(0, 0.18, 0));

      // 4. Physical Optical Glass + TIR -> Solid #0B0B23 Top View Morph (ZERO silhouette jump!)
      floorMorphUniform.value = morph;
      glassMorphUniform.value = morph;

      glassArcMat.color.copy(PURE_CRYSTAL).lerp(LOGO_NAVY, morph);
      glassArcMat.transmission = morph > 0.88 ? 0 : lerp(0.91, 0, morph);
      glassArcMat.roughness = lerp(0.14, 0.94, morph);
      glassArcMat.clearcoat = lerp(1.0, 0, morph);
      glassArcMat.envMapIntensity = lerp(1.65, 0.05, morph);

      crystalCubeMat.color.copy(PURE_CRYSTAL).lerp(LOGO_NAVY, morph);
      crystalCubeMat.transmission = morph > 0.88 ? 0 : lerp(0.94, 0, morph);
      crystalCubeMat.roughness = lerp(0.07, 0.94, morph);
      crystalCubeMat.clearcoat = lerp(1.0, 0, morph);
      crystalCubeMat.envMapIntensity = lerp(1.75, 0.05, morph);

      trackWhiteMat.color.copy(TRACK_ALABASTER).lerp(LOGO_NAVY, morph);
      trackWhiteMat.roughness = lerp(0.4, 0.94, morph);
      trackWhiteMat.clearcoat = lerp(0.18, 0, morph);

      const padFade = 1 - smoothstep(0.04, 0.16, p);
      crystalPadMesh.visible = padFade > 0.02;
      crystalPadMesh.scale.setScalar(padFade);

      whiteMat.color.copy(CERAMIC_WHITE).lerp(LOGO_NAVY, morph);
      whiteMat.roughness = lerp(0.34, 0.94, morph);
      whiteMat.clearcoat = lerp(0.24, 0, morph);
      whiteMat.envMapIntensity = lerp(0.72, 0.05, morph);

      navyMat.color.copy(HERO_NAVY).lerp(LOGO_NAVY, morph);
      navyMat.roughness = lerp(0.3, 0.94, morph);
      navyMat.clearcoat = lerp(0.5, 0, morph);
      navyMat.envMapIntensity = lerp(0.95, 0.05, morph);

      // Smoothly seal the 0.01 segment seams from underneath once everything is already #0B0B23
      const seamFill = smoothstep(0.76, 0.94, p);
      const isLogoLocked = morph >= 0.96;
      monolithicCMesh.visible = seamFill > 0.02;
      monolithicCMesh.position.y = lerp(-0.24, 0.0, seamFill);

      arcGroup.visible = !isLogoLocked;
      upperGroup.visible = !isLogoLocked;
      lowerGroup.visible = !isLogoLocked;

      cubeMeshes.forEach(({ mesh, spec }) => {
        mesh.material = isLogoLocked ? logoSolidMat : spec.mat;
      });
      pillNavyMesh.material = isLogoLocked ? logoSolidMat : navyMat;
      pillWhiteMesh.material = isLogoLocked ? logoSolidMat : whiteMat;

      const auxVisible = auxFade > 0.015;
      trayMat.opacity = auxFade;
      upperTrayMesh.visible = auxVisible && !isLogoLocked;
      pillTrayMesh.visible = auxVisible;
      upperTrayMesh.scale.setScalar(lerp(0.65, 1.0, auxFade));
      pillTrayMesh.scale.setScalar(lerp(0.55, 1.0, auxFade));

      lensMat.opacity = auxFade;
      lensMat.transmission = auxFade > 0.05 ? 0.92 * auxFade : 0;
      arcLensDisc.visible = auxVisible && !isLogoLocked;
      lowerLensDisc.visible = auxVisible && !isLogoLocked;
      arcLensDisc.position.y = lerp(0.16, 0.28, auxFade);
      lowerLensDisc.position.y = lerp(0.16, 0.295, auxFade);
      arcLensDisc.scale.setScalar(lerp(0.6, 1.0, auxFade));
      lowerLensDisc.scale.setScalar(lerp(0.6, 1.0, auxFade));

      fiberMat.emissiveIntensity = 3.1 * auxFade;
      fiberGlowBedMat.emissiveIntensity = 0.75 * auxFade;
      fiberMesh.visible = auxVisible && !isLogoLocked;
      fiberGlowBedMesh.visible = auxVisible && !isLogoLocked;
      fiberMesh.scale.setScalar(lerp(0.5, 1.0, auxFade));
      fiberGlowBedMesh.scale.setScalar(lerp(0.5, 1.0, auxFade));

      roller1.visible = auxVisible && !isLogoLocked;
      roller2.visible = auxVisible && !isLogoLocked;
      roller1.scale.setScalar(auxFade);
      roller2.scale.setScalar(auxFade);

      bridgeMat.opacity = auxFade * 0.96;
      bridgeMat.emissiveIntensity = 2.1 * auxFade;
      lowerPin.visible = auxVisible && !isLogoLocked;
      pillPin1.visible = auxVisible;
      pillPin2.visible = auxVisible;
      bridgeRods.forEach((rod) => {
        rod.visible = auxVisible;
        rod.scale.y = auxFade;
      });

      blueCoreLight.intensity = 2.2 * auxFade;

      keyLight.intensity = lerp(2.35, 0.55, morph);
      rimLight.intensity = lerp(0.65, 0.12, morph);
      ambientLight.intensity = lerp(0.3, 2.35, morph);
      hemiLight.intensity = lerp(0.5, 0.22, morph);
      scene.environmentIntensity = lerp(1.3, 0.05, morph);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      studioEnvScene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      glassArcMat.dispose();
      crystalCubeMat.dispose();
      lensMat.dispose();
      whiteMat.dispose();
      trackWhiteMat.dispose();
      navyMat.dispose();
      logoSolidMat.dispose();
      trayMat.dispose();
      crystalPadMat.dispose();
      fiberMat.dispose();
      fiberGlowBedMat.dispose();
      rollerMat.dispose();
      bridgeMat.dispose();
      studioFloorMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  if (!webglReady) {
    return (
      <div
        className="canvas-layer"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#666c85',
          fontSize: '14px',
        }}
      >
        3D WebGL preview unavailable in this browser environment.
      </div>
    );
  }

  return <div ref={mountRef} className="canvas-layer" aria-hidden="true" />;
};
