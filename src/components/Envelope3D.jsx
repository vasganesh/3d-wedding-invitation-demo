import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const THEME_CONFIGS = {
  emerald: {
    velvetHex: '#102820',
    velvetEmissive: '#07140f',
    waxHex: '#ead3c3',
    waxRimHex: '#d5b295',
    monogramInk: '#6a4b35',
    foilHex: '#d9b574',
    rayTint: '#ffd996',
  },
  burgundy: {
    velvetHex: '#3b0e18',
    velvetEmissive: '#190409',
    waxHex: '#edd6ca',
    waxRimHex: '#d6afa0',
    monogramInk: '#6e363c',
    foilHex: '#dfb97c',
    rayTint: '#ffd59c',
  },
  sapphire: {
    velvetHex: '#111e36',
    velvetEmissive: '#060c18',
    waxHex: '#ece3d2',
    waxRimHex: '#cbbba0',
    monogramInk: '#3d4d68',
    foilHex: '#dec798',
    rayTint: '#ffe3b3',
  },
};

/**
 * Generates a procedural embossed botanical + velvet weave bump/normal canvas texture
 */
function createEmbossedBotanicalTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Neutral bump height
  ctx.fillStyle = '#787878';
  ctx.fillRect(0, 0, size, size);

  // Fine velvet micro-grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 20;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  // Draw raised embossed rose & botanical clusters along flaps
  const drawRose = (cx, cy, radius, rot = 0) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Outer shadow halo for crisp relief
    ctx.shadowColor = 'rgba(20, 20, 20, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;

    const layers = 4;
    for (let l = layers; l >= 1; l--) {
      const r = (radius * l) / layers;
      const petals = 5 + l;
      for (let p = 0; p < petals; p++) {
        const angle = (p / petals) * Math.PI * 2 + l * 0.45;
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(r * 0.48, 0, r * 0.48, r * 0.34, 0, 0, Math.PI * 2);
        const shade = 155 + (layers - l) * 22;
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(235,235,235,0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Center bud
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#dadada';
    ctx.fill();
    ctx.restore();
  };

  const drawLeafSpray = (x, y, angle, scale = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.strokeStyle = '#bdbdbd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(35, -45, 75, -110);
    ctx.stroke();

    const leaves = [
      [18, -24, -0.6],
      [28, -38, 0.7],
      [42, -58, -0.5],
      [54, -76, 0.65],
      [68, -98, -0.25],
    ];
    leaves.forEach(([lx, ly, la]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(la);
      ctx.beginPath();
      ctx.ellipse(16, 0, 18, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ababab';
      ctx.fill();
      ctx.strokeStyle = '#d4d4d4';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  };

  // Left & Right flap botanical embossing
  const clusters = [
    [175, 360, 52, 0.2],
    [130, 480, 42, -0.4],
    [225, 580, 56, 0.5],
    [850, 360, 52, -0.2],
    [895, 480, 42, 0.4],
    [800, 580, 56, -0.5],
    [320, 815, 44, 0.1],
    [705, 815, 44, -0.1],
    [512, 165, 38, 0],
  ];

  drawLeafSpray(90, 420, 0.3, 1.2);
  drawLeafSpray(170, 650, -0.4, 1.1);
  drawLeafSpray(930, 420, 2.8, 1.2);
  drawLeafSpray(855, 650, -2.7, 1.1);
  drawLeafSpray(260, 890, 0.1, 1.1);
  drawLeafSpray(765, 890, 3.0, 1.1);

  clusters.forEach(([x, y, r, rot]) => drawRose(x, y, r, rot));

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates crisp engraved monogram texture for the center of the wax seal
 */
function createWaxMonogramTexture(config) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Pearlescent wax gradient
  const grad = ctx.createRadialGradient(size * 0.42, size * 0.38, 20, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, '#fff7f0');
  grad.addColorStop(0.55, config.waxHex);
  grad.addColorStop(1, config.waxRimHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle recessed stamp circle
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.34, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(130, 95, 70, 0.32)';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.31, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 250, 245, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Monogram "C & L"
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Highlight bevel shadow
  ctx.fillStyle = 'rgba(255, 250, 245, 0.65)';
  ctx.font = 'italic 600 132px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('C&L', size / 2 + 2, size / 2 + 6);

  ctx.fillStyle = config.monogramInk;
  ctx.fillText('C&L', size / 2, size / 2 + 3);

  // Subtle botanical flourish under monogram
  ctx.strokeStyle = config.monogramInk;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(size * 0.36, size * 0.66);
  ctx.quadraticCurveTo(size * 0.5, size * 0.71, size * 0.64, size * 0.66);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates radial volumetric god-ray texture
 */
function createLightBurstTexture(tint) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft core glow
  const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.18, tint);
  core.addColorStop(0.5, 'rgba(255, 210, 130, 0.32)');
  core.addColorStop(1, 'rgba(255, 200, 120, 0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Distinct light rays
  const rayCount = 26;
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2 + (i % 2) * 0.08;
    const width = 0.035 + (i % 3) * 0.025;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const rayGrad = ctx.createLinearGradient(0, 0, size * 0.5, 0);
    rayGrad.addColorStop(0, 'rgba(255, 250, 232, 0.65)');
    rayGrad.addColorStop(0.45, 'rgba(255, 214, 140, 0.25)');
    rayGrad.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.5, -Math.tan(width) * size * 0.5);
    ctx.lineTo(size * 0.5, Math.tan(width) * size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a triangular hinged flap mesh whose local origin lies along its outer hinge edge
 */
function createFlapMesh(points, pivotPos, material, foilMat, envW, envH) {
  const group = new THREE.Group();
  group.position.set(pivotPos[0], pivotPos[1], pivotPos[2]);

  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geom = new THREE.ShapeGeometry(shape, 1);

  // Map world-space UVs onto the envelope canvas (0..1) so embossed florals align across flaps
  const posAttr = geom.attributes.position;
  const uvAttr = geom.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const worldX = posAttr.getX(i) + pivotPos[0];
    const worldY = posAttr.getY(i) + pivotPos[1];
    uvAttr.setXY(i, worldX / envW + 0.5, worldY / envH + 0.5);
  }
  uvAttr.needsUpdate = true;

  const mesh = new THREE.Mesh(geom, material);
  group.add(mesh);

  // Add subtle gold-foil bevel border along the two diagonal inner edges (p1->p2 and p2->p0)
  const diagonalPairs = [
    [points[1], points[2]],
    [points[2], points[0]],
  ];
  diagonalPairs.forEach(([ptA, ptB]) => {
    const a = new THREE.Vector3(ptA[0], ptA[1], 0.004);
    const b = new THREE.Vector3(ptB[0], ptB[1], 0.004);
    const dist = a.distanceTo(b);
    const barGeom = new THREE.BoxGeometry(dist, 0.014, 0.007);
    const bar = new THREE.Mesh(barGeom, foilMat);
    bar.position.copy(a).add(b).multiplyScalar(0.5);
    bar.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
    group.add(bar);
  });

  return group;
}

export default function Envelope3D({ theme = 'emerald', isOpened, onOpenStart, onOpenComplete }) {
  const mountRef = useRef(null);
  const wrapperRef = useRef(null);
  const stateRef = useRef({
    opening: false,
    openProgress: 0,
    pointerX: 0,
    pointerY: 0,
    completed: false,
  });
  const [phase, setPhase] = useState(isOpened ? 'opened' : 'closed');

  useEffect(() => {
    if (!isOpened) {
      stateRef.current.opening = false;
      stateRef.current.openProgress = 0;
      stateRef.current.completed = false;
      setPhase('closed');
    }
  }, [isOpened]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const config = THEME_CONFIGS[theme] || THEME_CONFIGS.emerald;
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 800;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight('#ffe8cc', 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff2dc', 1.85);
    keyLight.position.set(2.2, 3.2, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d8b06c', 1.1);
    rimLight.position.set(-2.8, -1.8, 3.0);
    scene.add(rimLight);

    // Internal golden burst light behind the seal
    const burstPointLight = new THREE.PointLight('#ffbe5c', 0, 8, 1.4);
    burstPointLight.position.set(0, 0.05, 0.15);
    scene.add(burstPointLight);

    // Envelope assembly
    const envelopeRoot = new THREE.Group();
    scene.add(envelopeRoot);

    const envW = 2.65;
    const envH = 4.45;

    const bumpTex = createEmbossedBotanicalTexture();
    const velvetMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.velvetHex),
      emissive: new THREE.Color(config.velvetEmissive),
      roughness: 0.72,
      metalness: 0.14,
      bumpMap: bumpTex,
      bumpScale: 0.045,
      side: THREE.DoubleSide,
    });

    const foilMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.foilHex),
      metalness: 0.92,
      roughness: 0.22,
    });

    // Back base of envelope + glowing inner invitation parchment
    const backMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(envW, envH),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(config.velvetHex),
        roughness: 0.85,
        metalness: 0.1,
      })
    );
    backMesh.position.z = -0.05;
    envelopeRoot.add(backMesh);

    const innerCardMat = new THREE.MeshStandardMaterial({
      color: '#fbf4e8',
      emissive: '#ffdfaa',
      emissiveIntensity: 0.12,
      roughness: 0.6,
    });
    const innerCard = new THREE.Mesh(new THREE.PlaneGeometry(envW * 0.94, envH * 0.94), innerCardMat);
    innerCard.position.z = -0.025;
    envelopeRoot.add(innerCard);

    // 4 hinged triangular flaps meeting at center (0, 0.08)
    const cx = 0;
    const cy = 0.08;

    const flapLeft = createFlapMesh(
      [
        [0, envH / 2],
        [0, -envH / 2],
        [envW / 2 + cx, cy],
      ],
      [-envW / 2, 0, 0.0],
      velvetMat,
      foilMat,
      envW,
      envH
    );
    const flapRight = createFlapMesh(
      [
        [0, -envH / 2],
        [0, envH / 2],
        [-envW / 2 + cx, cy],
      ],
      [envW / 2, 0, 0.002],
      velvetMat,
      foilMat,
      envW,
      envH
    );
    const flapBottom = createFlapMesh(
      [
        [-envW / 2, 0],
        [envW / 2, 0],
        [cx, envH / 2 + cy],
      ],
      [0, -envH / 2, 0.01],
      velvetMat,
      foilMat,
      envW,
      envH
    );
    const flapTop = createFlapMesh(
      [
        [envW / 2, 0],
        [-envW / 2, 0],
        [cx, -envH / 2 + cy],
      ],
      [0, envH / 2, 0.02],
      velvetMat,
      foilMat,
      envW,
      envH
    );

    envelopeRoot.add(flapLeft, flapRight, flapBottom, flapTop);

    // 3D Sculpted Wax Seal
    const waxGroup = new THREE.Group();
    waxGroup.position.set(cx, cy, 0.055);
    envelopeRoot.add(waxGroup);

    const waxShape = new THREE.Shape();
    const lobes = 11;
    const pts = 72;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const r = 0.38 + Math.sin(a * lobes) * 0.022 + Math.cos(a * 5) * 0.015;
      const vx = Math.cos(a) * r;
      const vy = Math.sin(a) * r;
      if (i === 0) waxShape.moveTo(vx, vy);
      else waxShape.lineTo(vx, vy);
    }

    const waxGeom = new THREE.ExtrudeGeometry(waxShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 4,
    });
    const waxMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.waxHex),
      roughness: 0.28,
      metalness: 0.16,
    });
    const waxBaseMesh = new THREE.Mesh(waxGeom, waxMat);
    waxGroup.add(waxBaseMesh);

    const monogramTex = createWaxMonogramTexture(config);
    const stampMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 48),
      new THREE.MeshStandardMaterial({
        map: monogramTex,
        roughness: 0.34,
        metalness: 0.12,
      })
    );
    stampMesh.position.z = 0.056;
    waxGroup.add(stampMesh);

    // Volumetric Golden Light Burst Sprite Planes
    const burstTex = createLightBurstTexture(config.rayTint);
    const burstMat = new THREE.MeshBasicMaterial({
      map: burstTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPlane1 = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), burstMat);
    burstPlane1.position.set(cx, cy, 0.035);
    const burstPlane2 = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), burstMat.clone());
    burstPlane2.position.set(cx, cy, 0.04);
    envelopeRoot.add(burstPlane1, burstPlane2);

    // 3D Golden Dust Particles
    const particleCount = 220;
    const pPositions = new Float32Array(particleCount * 3);
    const pVelocities = [];
    for (let i = 0; i < particleCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.15;
      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = cy + Math.sin(a) * r;
      pPositions[i * 3 + 2] = 0.02;
      pVelocities.push({
        vx: Math.cos(a) * (0.4 + Math.random() * 1.4),
        vy: Math.sin(a) * (0.4 + Math.random() * 1.4) + 0.35,
        vz: 0.8 + Math.random() * 1.8,
      });
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#ffe09c',
      size: 0.055,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeom, pMat);
    envelopeRoot.add(particles);

    // Pointer tilt interaction
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      stateRef.current.pointerX = Math.max(-1, Math.min(1, nx));
      stateRef.current.pointerY = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Scale envelope nicely to fit portrait or square aspect
    const updateEnvelopeScale = () => {
      const aspect = (container.clientWidth || 400) / (container.clientHeight || 800);
      const scale = aspect < 0.62 ? 0.96 : Math.min(1.06, aspect * 1.45);
      envelopeRoot.scale.setScalar(scale);
    };
    updateEnvelopeScale();

    let rafId = 0;
    const clock = new THREE.Clock();

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const s = stateRef.current;

      // Subtle breathing & interactive 3D tilt when closed
      if (!s.opening) {
        const targetRotY = s.pointerX * 0.18 + Math.sin(elapsed * 0.7) * 0.03;
        const targetRotX = -s.pointerY * 0.12 + Math.cos(elapsed * 0.6) * 0.025;
        envelopeRoot.rotation.y += (targetRotY - envelopeRoot.rotation.y) * 0.08;
        envelopeRoot.rotation.x += (targetRotX - envelopeRoot.rotation.x) * 0.08;

        const pulse = 1 + Math.sin(elapsed * 2.4) * 0.032;
        waxGroup.scale.setScalar(pulse);

        keyLight.position.x = 2.2 + s.pointerX * 2.4;
        keyLight.position.y = 3.2 + s.pointerY * 2.0;
      } else {
        s.openProgress = Math.min(1, s.openProgress + dt * 0.44);
        const t = s.openProgress;

        // Straighten envelope smoothly
        envelopeRoot.rotation.y *= 0.92;
        envelopeRoot.rotation.x *= 0.92;

        // Phase 1 (0 -> 0.45): Light burst & embossed floral rim illumination
        const lightPhase = Math.sin(Math.min(1, t / 0.65) * Math.PI);
        burstPointLight.intensity = lightPhase * 22;
        burstMat.opacity = lightPhase * 0.95;
        burstPlane2.material.opacity = lightPhase * 0.65;
        burstPlane1.rotation.z += dt * 0.35;
        burstPlane2.rotation.z -= dt * 0.22;
        burstPlane1.scale.setScalar(0.6 + easeOutCubic(Math.min(1, t * 1.8)) * 0.85);
        burstPlane2.scale.setScalar(0.5 + easeOutCubic(Math.min(1, t * 1.6)) * 1.05);

        // Wax seal rises and dissolves
        const waxT = Math.min(1, t / 0.45);
        waxGroup.position.z = 0.055 + easeOutCubic(waxT) * 0.55;
        waxGroup.scale.setScalar(1 + waxT * 0.28);
        waxMat.transparent = true;
        waxMat.opacity = 1 - easeInOutCubic(waxT);
        stampMesh.material.transparent = true;
        stampMesh.material.opacity = 1 - easeInOutCubic(waxT);

        // Phase 2 (0.18 -> 0.85): Four physical flaps hinge outward in 3D
        const flapT = Math.max(0, Math.min(1, (t - 0.16) / 0.66));
        const flapEase = easeInOutCubic(flapT);
        flapTop.rotation.x = -flapEase * 2.45;
        flapBottom.rotation.x = flapEase * 2.35;
        flapLeft.rotation.y = -flapEase * 2.25;
        flapRight.rotation.y = flapEase * 2.25;

        // Phase 3 (0.4 -> 1.0): Inner luminous invitation card floats forward
        const cardT = Math.max(0, Math.min(1, (t - 0.42) / 0.58));
        const cardEase = easeInOutCubic(cardT);
        innerCard.position.z = -0.025 + cardEase * 3.85;
        innerCardMat.emissiveIntensity = 0.12 + lightPhase * 0.55;

        // Swirl golden dust particles
        const pos = pGeom.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
          pos[i * 3] += pVelocities[i].vx * dt;
          pos[i * 3 + 1] += pVelocities[i].vy * dt;
          pos[i * 3 + 2] += pVelocities[i].vz * dt;
        }
        pGeom.attributes.position.needsUpdate = true;
        pMat.opacity = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.92;

        // Smooth cross-dissolve into the live Conservatory invitation
        if (wrapperRef.current && t > 0.72) {
          const fade = Math.max(0, 1 - (t - 0.72) / 0.27);
          wrapperRef.current.style.opacity = String(fade);
        }

        if (t >= 0.99 && !s.completed) {
          s.completed = true;
          setPhase('opened');
          onOpenComplete?.();
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [theme, onOpenComplete]);

  const handleBreakSeal = () => {
    if (stateRef.current.opening || phase === 'opened') return;
    stateRef.current.opening = true;
    setPhase('opening');
    onOpenStart?.();
  };

  if (phase === 'opened') return null;

  return (
    <div
      ref={wrapperRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 45,
        background:
          theme === 'burgundy'
            ? 'radial-gradient(circle at 50% 45%, #2b0912 0%, #120408 100%)'
            : theme === 'sapphire'
              ? 'radial-gradient(circle at 50% 45%, #111f38 0%, #070d18 100%)'
              : 'radial-gradient(circle at 50% 45%, #143127 0%, #091612 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        ref={mountRef}
        onClick={handleBreakSeal}
        role="button"
        tabIndex={0}
        aria-label="Open 3D wedding invitation wax seal"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleBreakSeal();
          }
        }}
        style={{
          width: '100%',
          height: '100%',
          cursor: phase === 'closed' ? 'pointer' : 'default',
        }}
      />

      {phase === 'closed' && (
        <div
          onClick={handleBreakSeal}
          style={{
            position: 'absolute',
            bottom: 34,
            left: '50%',
            transform: 'translateX(-50%)',
            textAlign: 'center',
            pointerEvents: 'auto',
            cursor: 'pointer',
            zIndex: 5,
          }}
        >
          <p
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 10,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: '#ead7b7',
              opacity: 0.9,
              textShadow: '0 2px 10px rgba(0,0,0,0.8)',
              animation: 'gentleBob 2.4s ease-in-out infinite',
            }}
          >
            Tap Wax Seal to Open
          </p>
        </div>
      )}
    </div>
  );
}
