import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface GiftBox3DProps {
  /** Controls whether the 3D gift box lid is open and the star medallion emerges. */
  isOpen: boolean;
  /** Primary box wrapping color hex. */
  boxColor?: string;
  /** Satin ribbon & metallic accent color hex. */
  ribbonColor?: string;
  /** Callback when the user clicks the 3D gift box directly. */
  onToggleOpen?: () => void;
}

// Reusable scratch vectors to eliminate per-frame GC allocations in the animation loop.
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();

/**
 * Generates a procedural linen-weave canvas texture for the wrapping paper.
 */
function createWrappingPaperTexture(
  baseHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a soft radial gradient texture for the grounded contact shadow plane.
 */
function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      10,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.18)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a rounded square THREE.Shape for beveled ExtrudeGeometry parts.
 */
function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const half = size / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half + radius, -half);
  shape.lineTo(half - radius, -half);
  shape.quadraticCurveTo(half, -half, half, -half + radius);
  shape.lineTo(half, half - radius);
  shape.quadraticCurveTo(half, half, half - radius, half);
  shape.lineTo(-half + radius, half);
  shape.quadraticCurveTo(-half, half, -half, half - radius);
  shape.lineTo(-half, -half + radius);
  shape.quadraticCurveTo(-half, -half, -half + radius, -half);
  return shape;
}

/**
 * Builds a 5-point celebratory star THREE.Shape.
 */
function createStarShape(outerR: number, innerR: number): THREE.Shape {
  const shape = new THREE.Shape();
  const points = 10;
  for (let i = 0; i < points; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Interactive Three.js 3D Advent Gift Box scene with studio PBR lighting,
 * composite beveled procedural box + lid + ribbon bow + rising star + instanced 3D snow.
 */
export const GiftBox3D: React.FC<GiftBox3DProps> = ({
  isOpen,
  boxColor = '#1B4D3E',
  ribbonColor = '#D4AF37',
  onToggleOpen,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const isOpenRef = useRef(isOpen);
  const onToggleRef = useRef(onToggleOpen);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    onToggleRef.current = onToggleOpen;
  }, [onToggleOpen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 360;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0E1E1A');
    scene.fog = new THREE.FogExp2('#0E1E1A', 0.065);

    // Studio PMREM Environment Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(3.4, 2.8, 4.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 2.6;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.target.set(0, 0.85, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;

    // 3-Point Studio Lighting + Warm Gift Interior Glow
    const hemiLight = new THREE.HemisphereLight('#B8D8E8', '#1B2D26', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF1D6', 2.4);
    keyLight.position.set(4, 6.5, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#A5C8E4', 1.1);
    rimLight.position.set(-4, 3.5, -3.5);
    scene.add(rimLight);

    const interiorLight = new THREE.PointLight('#FFB703', 0.0, 5, 2);
    interiorLight.position.set(0, 0.95, 0);
    scene.add(interiorLight);

    // Materials with calibrated roughness/metalness variation (>= 0.25 delta)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const wrapTex = createWrappingPaperTexture(boxColor, maxAniso);
    const shadowTex = createRadialShadowTexture();

    const boxMat = new THREE.MeshStandardMaterial({
      map: wrapTex,
      roughness: 0.72,
      metalness: 0.06,
    });

    const goldRibbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(ribbonColor),
      roughness: 0.24,
      metalness: 0.85,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    });

    const linerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FAF3E3'),
      roughness: 0.85,
      metalness: 0.02,
    });

    const plinthMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#192A25'),
      roughness: 0.55,
      metalness: 0.2,
    });

    const starMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFD166'),
      emissive: new THREE.Color('#F59E0B'),
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.95,
      clearcoat: 0.9,
    });

    const disposables: Array<{ dispose: () => void }> = [
      wrapTex,
      shadowTex,
      boxMat,
      goldRibbonMat,
      linerMat,
      plinthMat,
      starMat,
      envTex,
    ];

    // 1. Grounded Studio Pedestal + Radial Contact Shadow (y = 0)
    const plinthPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.75, 0),
      new THREE.Vector2(1.7, 0.08),
      new THREE.Vector2(1.55, 0.11),
      new THREE.Vector2(0, 0.11),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPoints, 48);
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.receiveShadow = true;
    scene.add(plinthMesh);
    disposables.push(plinthGeo);

    const shadowPlaneGeo = new THREE.PlaneGeometry(3.2, 3.2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.115;
    scene.add(shadowPlane);
    disposables.push(shadowPlaneGeo, shadowPlaneMat);

    // 2. Composite Gift Box Assembly (bottom-center flush with plinth top y = 0.11)
    const giftRoot = new THREE.Group();
    giftRoot.position.y = 0.11;
    scene.add(giftRoot);

    const boxShape = createRoundedSquareShape(1.42, 0.08);
    const baseGeo = new THREE.ExtrudeGeometry(boxShape, {
      depth: 1.05,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, boxMat);
    baseMesh.position.y = 0.03;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    giftRoot.add(baseMesh);
    disposables.push(baseGeo);

    // Recessed ivory inner cushion liner
    const linerGeo = new THREE.BoxGeometry(1.3, 0.18, 1.3);
    const linerMesh = new THREE.Mesh(linerGeo, linerMat);
    linerMesh.position.y = 0.98;
    giftRoot.add(linerMesh);
    disposables.push(linerGeo);

    // 4 Base Satin Ribbon Bands
    const bandGeoFrontBack = new THREE.BoxGeometry(0.24, 1.1, 1.51);
    const bandFB = new THREE.Mesh(bandGeoFrontBack, goldRibbonMat);
    bandFB.position.y = 0.56;
    bandFB.castShadow = true;
    giftRoot.add(bandFB);

    const bandGeoLeftRight = new THREE.BoxGeometry(1.51, 1.1, 0.24);
    const bandLR = new THREE.Mesh(bandGeoLeftRight, goldRibbonMat);
    bandLR.position.y = 0.56;
    bandLR.castShadow = true;
    giftRoot.add(bandLR);
    disposables.push(bandGeoFrontBack, bandGeoLeftRight);

    // 3. Hinged Removable Beveled Lid + Sculpted Bow Group
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.12, -0.74);
    giftRoot.add(lidPivot);

    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0, 0.74);
    lidPivot.add(lidGroup);

    const lidShape = createRoundedSquareShape(1.54, 0.09);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025,
    });
    lidGeo.rotateX(-Math.PI / 2);
    const lidMesh = new THREE.Mesh(lidGeo, boxMat);
    lidMesh.castShadow = true;
    lidMesh.receiveShadow = true;
    lidGroup.add(lidMesh);
    disposables.push(lidGeo);

    const lidRibbonA = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.295, 1.61),
      goldRibbonMat
    );
    lidRibbonA.position.y = 0.13;
    lidGroup.add(lidRibbonA);

    const lidRibbonB = new THREE.Mesh(
      new THREE.BoxGeometry(1.61, 0.295, 0.25),
      goldRibbonMat
    );
    lidRibbonB.position.y = 0.13;
    lidGroup.add(lidRibbonB);
    disposables.push(lidRibbonA.geometry, lidRibbonB.geometry);

    // Sculpted Bow (Loops + Center Knot + Tails)
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 0.29;
    lidGroup.add(bowGroup);

    const loopGeo = new THREE.TorusGeometry(0.18, 0.055, 14, 32);
    const loopAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    loopAngles.forEach((angle) => {
      const loop = new THREE.Mesh(loopGeo, goldRibbonMat);
      loop.position.set(Math.cos(angle) * 0.17, 0.09, Math.sin(angle) * 0.17);
      loop.rotation.y = -angle;
      loop.rotation.x = Math.PI / 4;
      loop.scale.set(1.1, 0.72, 1.0);
      loop.castShadow = true;
      bowGroup.add(loop);
    });
    disposables.push(loopGeo);

    const knotGeo = new THREE.SphereGeometry(0.11, 20, 20);
    const knotMesh = new THREE.Mesh(knotGeo, goldRibbonMat);
    knotMesh.position.y = 0.08;
    knotMesh.scale.set(1.1, 0.85, 1.1);
    bowGroup.add(knotMesh);
    disposables.push(knotGeo);

    // Ribbon tails via TubeGeometry
    const tailCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.06, 0),
      new THREE.Vector3(0.22, 0.04, 0.18),
      new THREE.Vector3(0.45, 0.01, 0.28),
    ]);
    const tailCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.06, 0),
      new THREE.Vector3(-0.22, 0.04, 0.2),
      new THREE.Vector3(-0.42, 0.01, 0.34),
    ]);
    const tailGeo1 = new THREE.TubeGeometry(tailCurve1, 16, 0.035, 8, false);
    const tailGeo2 = new THREE.TubeGeometry(tailCurve2, 16, 0.035, 8, false);
    bowGroup.add(new THREE.Mesh(tailGeo1, goldRibbonMat));
    bowGroup.add(new THREE.Mesh(tailGeo2, goldRibbonMat));
    disposables.push(tailGeo1, tailGeo2);

    // 4. Rising Golden Star Medallion Inside Gift Box
    const starShape = createStarShape(0.42, 0.19);
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    starGeo.center();
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.position.set(0, 0.82, 0);
    starMesh.scale.setScalar(0.5);
    giftRoot.add(starMesh);
    disposables.push(starGeo);

    // 5. Instanced 3D Falling Snowflakes & Celebration Sparkles (60 instances)
    const snowCount = 60;
    const snowGeo = new THREE.OctahedronGeometry(0.032, 0);
    const snowMat = new THREE.MeshStandardMaterial({
      color: '#F8FAFC',
      emissive: '#CBD5E1',
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.1,
    });
    const snowInstanced = new THREE.InstancedMesh(snowGeo, snowMat, snowCount);
    snowInstanced.frustumCulled = false;
    scene.add(snowInstanced);
    disposables.push(snowGeo, snowMat);

    const snowData = Array.from({ length: snowCount }, () => ({
      x: (Math.random() - 0.5) * 6.5,
      y: Math.random() * 4.5,
      z: (Math.random() - 0.5) * 6.5,
      speed: 0.35 + Math.random() * 0.45,
      spin: (Math.random() - 0.5) * 2,
      scale: 0.65 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
    }));

    // Raycast click on gift box
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drags

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(giftRoot, true);
      if (hits.length > 0 && onToggleRef.current) {
        onToggleRef.current();
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp responsive viewport sizing
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation State & Software-WebGL Paced Loop
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let openProgress = isOpenRef.current ? 1 : 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const targetOpen = isOpenRef.current ? 1 : 0;
      openProgress = THREE.MathUtils.damp(openProgress, targetOpen, 4.5, dt);

      // Lid opens smoothly: tilts back & rises slightly
      lidPivot.rotation.x = -openProgress * (Math.PI * 0.62);
      lidPivot.position.y = 1.12 + openProgress * 0.28;

      // Rising rotating golden star medallion
      starMesh.position.y = 0.78 + openProgress * 0.92 + Math.sin(elapsed * 2.2) * 0.05 * openProgress;
      starMesh.scale.setScalar(0.35 + openProgress * 0.72);
      starMesh.rotation.y = elapsed * (0.6 + openProgress * 1.1);

      // Gentle breathing idle rotation on closed box
      giftRoot.rotation.y = Math.sin(elapsed * 0.45) * 0.14;

      // Interior warm light glow
      interiorLight.intensity = openProgress * (4.2 + Math.sin(elapsed * 4) * 0.5);

      // Update instanced 3D snowflakes with pre-allocated scratch objects
      for (let i = 0; i < snowCount; i++) {
        const s = snowData[i];
        s.y -= s.speed * dt;
        if (s.y < 0.05) {
          s.y = 4.2;
        }
        const swayX = s.x + Math.sin(elapsed * 0.8 + s.phase) * 0.18;
        _pos.set(swayX, s.y, s.z);
        _euler.set(elapsed * s.spin, elapsed * 0.5, 0);
        _quat.setFromEuler(_euler);
        _scale.setScalar(s.scale);
        _mat4.compose(_pos, _quat, _scale);
        snowInstanced.setMatrixAt(i, _mat4);
      }
      snowInstanced.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [boxColor, ribbonColor]);

  return (
    <div className="relative w-full h-full min-h-[280px] rounded-2xl overflow-hidden bg-[#0E1E1A] border border-emerald-950/30 dark:border-white/10">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Escena 3D interactiva del regalo de Adviento"
      />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0E1E1A] text-white text-sm p-6 text-center">
          La vista 3D está restaurando su contexto gráfico. Haz clic en el botón para abrir tu sorpresa.
        </div>
      )}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <span className="text-[11px] font-medium text-emerald-100/80 bg-[#0E1E1A]/90 px-3 py-1.5 rounded-lg border border-white/10">
          Arrastra para rotar · Toca el regalo para {isOpen ? 'cerrar' : 'abrir'}
        </span>
      </div>
    </div>
  );
};
