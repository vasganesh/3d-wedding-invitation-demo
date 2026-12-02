import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lightweight 3D WebGL overlay rendering floating silk petals & golden fireflies
 * across the invitation viewport.
 */
export default function FloatingPetals3D({ scrollProgress = 0 }) {
  const mountRef = useRef(null);
  const scrollRef = useRef(scrollProgress);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 800;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 30);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const light = new THREE.DirectionalLight('#fff2d6', 1.4);
    light.position.set(2, 4, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight('#f7e8d0', 0.9));

    // Create delicate organic petal geometry
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.08, 0.08, 0.11, 0.22, 0, 0.28);
    petalShape.bezierCurveTo(-0.11, 0.22, -0.08, 0.08, 0, 0);
    const petalGeom = new THREE.ShapeGeometry(petalShape, 6);

    const colors = ['#f4e4d3', '#e7c4b8', '#f0d8a8', '#dfb8be'];
    const petals = [];
    const petalCount = 30;

    for (let i = 0; i < petalCount; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        roughness: 0.55,
        metalness: 0.08,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(petalGeom, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 6.5,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 3
      );
      const scale = 0.5 + Math.random() * 0.75;
      mesh.scale.setScalar(scale);
      scene.add(mesh);

      petals.push({
        mesh,
        speedY: 0.18 + Math.random() * 0.24,
        swayFreq: 0.7 + Math.random() * 1.1,
        swayAmp: 0.35 + Math.random() * 0.45,
        rotSpeedX: (Math.random() - 0.5) * 1.1,
        rotSpeedY: (Math.random() - 0.5) * 1.4,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Golden firefly motes
    const moteCount = 54;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 6.5;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
    }
    const moteGeom = new THREE.BufferGeometry();
    moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#e5bc6f',
      size: 0.068,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeom, moteMat);
    scene.add(motes);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      petals.forEach((p) => {
        p.mesh.position.y -= p.speedY * dt;
        p.mesh.position.x += Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp * dt;
        p.mesh.rotation.x += p.rotSpeedX * dt;
        p.mesh.rotation.y += p.rotSpeedY * dt;
        p.mesh.rotation.z = Math.sin(elapsed + p.phase) * 0.4;

        if (p.mesh.position.y < -5.5) {
          p.mesh.position.y = 5.5;
          p.mesh.position.x = (Math.random() - 0.5) * 6.5;
        }
      });

      motes.rotation.y = Math.sin(elapsed * 0.15) * 0.18 + scrollRef.current * 0.65;
      motes.position.y = Math.sin(elapsed * 0.45) * 0.22;
      moteMat.opacity = 0.48 + Math.sin(elapsed * 1.9) * 0.22;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 12,
      }}
    />
  );
}
