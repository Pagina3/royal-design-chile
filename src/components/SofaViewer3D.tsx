import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Rotate3d,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { buildSofaModel, BuiltSofaModel } from '../three/buildSofaModel';

export interface SofaViewer3DProps {
  productId: string;
  productName: string;
  colorId?: string;
  colorHex: string;
  colorName: string;
  fabric: string;
  sizeId: string;
  dimensionsLabel: string;
}

type CameraPresetId = 'studio' | 'front' | 'side' | 'back' | 'top';

const PRESET_LIST: { id: CameraPresetId; label: string }[] = [
  { id: 'studio', label: '3/4 Estudio' },
  { id: 'front', label: 'Frente' },
  { id: 'side', label: 'Lateral' },
  { id: 'back', label: 'Trasera' },
  { id: 'top', label: 'Superior' },
];

export const SofaViewer3D: React.FC<SofaViewer3DProps> = ({
  productId,
  productName,
  colorId,
  colorHex,
  colorName,
  fabric,
  sizeId,
  dimensionsLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [autoRotate, setAutoRotate] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('studio');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    currentModel: BuiltSofaModel | null;
    modelHolder: THREE.Group;
    targetCamPos: THREE.Vector3 | null;
    targetLookAt: THREE.Vector3 | null;
    maxDim: number;
    centerY: number;
  } | null>(null);

  const computePresetVectors = (
    preset: CameraPresetId,
    maxDim: number,
    centerY: number
  ): { pos: THREE.Vector3; lookAt: THREE.Vector3 } => {
    const dist = Math.max(1.85, maxDim * 1.38);
    const lookAt = new THREE.Vector3(0, centerY, 0);

    switch (preset) {
      case 'front':
        return { pos: new THREE.Vector3(0, centerY + dist * 0.2, dist), lookAt };
      case 'side':
        return { pos: new THREE.Vector3(dist, centerY + dist * 0.22, 0.05), lookAt };
      case 'back':
        return { pos: new THREE.Vector3(0, centerY + dist * 0.24, -dist), lookAt };
      case 'top':
        return { pos: new THREE.Vector3(0, centerY + dist * 1.12, dist * 0.25), lookAt };
      case 'studio':
      default:
        return {
          pos: new THREE.Vector3(dist * 0.68, centerY + dist * 0.36, dist * 0.78),
          lookAt,
        };
    }
  };

  // Initialize Three.js Studio Scene once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('Tu navegador no tiene aceleración WebGL disponible para la vista 3D.');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth || 440, mount.clientHeight || 360);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#DFD8CC');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.48;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      (mount.clientWidth || 440) / (mount.clientHeight || 360),
      0.1,
      40
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.minDistance = 1.15;
    controls.maxDistance = 7.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.025;
    controls.autoRotateSpeed = 1.15;

    // 3-point balanced architectural studio lighting (true pigment saturation + crisp shadows)
    const hemi = new THREE.HemisphereLight('#FFF9EE', '#C7BFA9', 0.44);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF6E8', 1.48);
    keyLight.position.set(3.8, 5.4, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    const d = 2.8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.015;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#EAF0F8', 0.46);
    fillLight.position.set(-4.2, 2.8, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFEAD0', 0.78);
    rimLight.position.set(-2.5, 3.6, -4.5);
    scene.add(rimLight);

    // Shadow-receiving floor + subtle warm brass studio turntable ring
    const floorGeo = new THREE.CircleGeometry(4.5, 64);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.26 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringGeo = new THREE.RingGeometry(1.92, 1.94, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#C8A270',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.36,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.001;
    scene.add(ring);

    const modelHolder = new THREE.Group();
    scene.add(modelHolder);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      controls,
      currentModel: null,
      modelHolder,
      targetCamPos: null,
      targetLookAt: null,
      maxDim: 2.2,
      centerY: 0.38,
    };

    const handleUserStart = () => {
      if (sceneRefs.current) {
        sceneRefs.current.targetCamPos = null;
        sceneRefs.current.targetLookAt = null;
      }
      setAutoRotate(false);
    };
    controls.addEventListener('start', handleUserStart);

    const resizeObserver = new ResizeObserver(() => {
      if (!mount || !sceneRefs.current) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mount);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const state = sceneRefs.current;
      if (!state) return;

      if (state.targetCamPos && state.targetLookAt) {
        camera.position.lerp(state.targetCamPos, 0.12);
        controls.target.lerp(state.targetLookAt, 0.12);
        if (
          camera.position.distanceTo(state.targetCamPos) < 0.02 &&
          controls.target.distanceTo(state.targetLookAt) < 0.02
        ) {
          state.targetCamPos = null;
          state.targetLookAt = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleUserStart);
      controls.dispose();
      if (sceneRefs.current?.currentModel) {
        sceneRefs.current.currentModel.dispose();
      }
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, []);

  // Sync autoRotate state
  useEffect(() => {
    if (sceneRefs.current) {
      sceneRefs.current.controls.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Rebuild model when product, color, fabric, or size changes
  const prevProductRef = useRef<string>('');
  useEffect(() => {
    const state = sceneRefs.current;
    if (!state) return;

    if (state.currentModel) {
      state.modelHolder.remove(state.currentModel.group);
      state.currentModel.dispose();
    }

    const built = buildSofaModel({
      productId,
      colorId,
      colorHex,
      fabric,
      sizeId,
    });

    state.modelHolder.add(built.group);
    state.currentModel = built;

    const sizeVec = new THREE.Vector3();
    const centerVec = new THREE.Vector3();
    built.bounds.getSize(sizeVec);
    built.bounds.getCenter(centerVec);

    const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z, 1.2);
    state.maxDim = maxDim;
    state.centerY = centerVec.y;

    // Position camera cleanly on first load or when switching product
    if (prevProductRef.current !== productId) {
      const { pos, lookAt } = computePresetVectors('studio', maxDim, centerVec.y);
      state.camera.position.copy(pos);
      state.controls.target.copy(lookAt);
      state.controls.update();
      setActivePreset('studio');
      prevProductRef.current = productId;
    }
  }, [productId, colorId, colorHex, fabric, sizeId]);

  const handleSelectPreset = (preset: CameraPresetId) => {
    const state = sceneRefs.current;
    if (!state) return;
    setActivePreset(preset);
    setAutoRotate(false);
    const { pos, lookAt } = computePresetVectors(preset, state.maxDim, state.centerY);
    state.targetCamPos = pos;
    state.targetLookAt = lookAt;
  };

  const handleZoom = (factor: number) => {
    const state = sceneRefs.current;
    if (!state) return;
    setAutoRotate(false);
    const offset = state.camera.position.clone().sub(state.controls.target);
    const nextLength = Math.min(6.8, Math.max(1.35, offset.length() * factor));
    offset.setLength(nextLength);
    state.targetCamPos = state.controls.target.clone().add(offset);
    state.targetLookAt = state.controls.target.clone();
  };

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // fallback CSS fullscreen toggle
      setIsFullscreen((v) => !v);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  if (webglError) {
    return (
      <div className="viewer-3d-fallback">
        <Rotate3d size={28} />
        <strong>Vista 3D no disponible en este dispositivo</strong>
        <span>{webglError}</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`viewer-3d-shell ${isFullscreen ? 'viewer-3d-shell--fullscreen' : ''}`}
    >
      <div
        ref={mountRef}
        className="viewer-3d-canvas"
        aria-label={`Visor 3D interactivo de ${productName} en ${colorName}`}
      />

      <div className="viewer-3d-hud-top">
        <div className="viewer-3d-badge">
          <Rotate3d size={14} />
          <span>360° · Arrastra para rotar</span>
        </div>

        <div className="viewer-3d-tools">
          <button
            type="button"
            className={`viewer-tool-btn ${autoRotate ? 'viewer-tool-btn--active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? 'Pausar rotación' : 'Activar auto-rotación'}
            aria-label={autoRotate ? 'Pausar rotación' : 'Activar auto-rotación'}
          >
            {autoRotate ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            type="button"
            className="viewer-tool-btn"
            onClick={() => handleZoom(0.82)}
            title="Acercar"
            aria-label="Acercar cámara"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            className="viewer-tool-btn"
            onClick={() => handleZoom(1.22)}
            title="Alejar"
            aria-label="Alejar cámara"
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            className="viewer-tool-btn"
            onClick={() => handleSelectPreset('studio')}
            title="Restablecer ángulo"
            aria-label="Restablecer ángulo"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            className="viewer-tool-btn"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      <div className="viewer-3d-hud-bottom">
        <div className="viewer-3d-presets" role="group" aria-label="Ángulos de cámara">
          {PRESET_LIST.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`viewer-preset-btn ${
                activePreset === preset.id ? 'viewer-preset-btn--active' : ''
              }`}
              onClick={() => handleSelectPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <span className="viewer-3d-dims">
          {colorName} · {dimensionsLabel}
        </span>
      </div>
    </div>
  );
};

export default SofaViewer3D;
