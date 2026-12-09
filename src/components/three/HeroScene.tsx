"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface HeroSceneProps {
  scrollProgressRef?: React.MutableRefObject<number>;
}

export function HeroScene({ scrollProgressRef }: HeroSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.4 : 1.75)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);

    // Studio three-point lighting calibrated to Charcoal / Earth Brown / Sage Green
    const ambientLight = new THREE.AmbientLight(0xe9e5dc, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xe9e5dc, 2.2);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const earthRimLight = new THREE.PointLight(0x6c5636, 18, 22);
    earthRimLight.position.set(-4.5, -2.5, 3.2);
    scene.add(earthRimLight);

    const sageFillLight = new THREE.PointLight(0x899d73, 14, 20);
    sageFillLight.position.set(3.8, 2.6, -2.2);
    scene.add(sageFillLight);

    // Main Kinetic Sculpture Group
    const sculpture = new THREE.Group();
    const isWide = width >= 1024;
    sculpture.position.set(isWide ? 1.55 : 0, isWide ? 0.05 : -0.35, 0);
    scene.add(sculpture);

    const coreGeo = new THREE.IcosahedronGeometry(1.12, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x141410,
      metalness: 0.88,
      roughness: 0.24,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    const cageGeo = new THREE.IcosahedronGeometry(1.48, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x899d73,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    sculpture.add(cageMesh);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x6c5636,
      metalness: 0.92,
      roughness: 0.22,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.028, 20, 120), ringMat);
    ring1.rotation.x = Math.PI * 0.34;
    ring1.rotation.y = Math.PI * 0.14;
    sculpture.add(ring1);

    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xe9e5dc,
      metalness: 0.7,
      roughness: 0.35,
      transparent: true,
      opacity: 0.5,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.016, 16, 120), ring2Mat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.2;
    sculpture.add(ring2);

    const planeGroup = new THREE.Group();
    const planeMat = new THREE.LineBasicMaterial({
      color: 0x899d73,
      transparent: true,
      opacity: 0.55,
    });
    const planeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 0.62, 0.02));
    const planePositions = [
      { x: -2.15, y: 1.25, z: 0.8, rz: -0.18 },
      { x: 2.25, y: -1.15, z: 0.55, rz: 0.14 },
      { x: -1.5, y: -1.65, z: -0.7, rz: 0.08 },
    ];
    const planes: THREE.LineSegments[] = [];
    for (const pos of planePositions) {
      const seg = new THREE.LineSegments(planeGeo, planeMat);
      seg.position.set(pos.x, pos.y, pos.z);
      seg.rotation.z = pos.rz;
      planeGroup.add(seg);
      planes.push(seg);
    }
    sculpture.add(planeGroup);

    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x899d73,
      metalness: 0.6,
      roughness: 0.2,
      emissive: 0x3b492e,
      emissiveIntensity: 0.4,
    });
    const nodeGeo = new THREE.SphereGeometry(0.065, 16, 16);
    const orbitNodes: { mesh: THREE.Mesh; radius: number; speed: number; offset: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(nodeGeo, nodeMat);
      sculpture.add(mesh);
      orbitNodes.push({
        mesh,
        radius: 2.05 + (i % 2) * 0.37,
        speed: 0.32 + i * 0.07,
        offset: (i * Math.PI) / 3,
      });
    }

    const particleCount = isMobile ? 320 : 760;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 3.2 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xe9e5dc,
      size: 0.024,
      transparent: true,
      opacity: 0.42,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.targetX = nx;
      pointer.targetY = ny;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const wide = w >= 1024;
      sculpture.position.x = wide ? 1.55 : 0;
      sculpture.position.y = wide ? 0.05 : -0.35;
    };
    window.addEventListener("resize", onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    // Pause GPU rendering automatically when Hero is scrolled out of view
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    const motionScale = prefersReduced ? 0.35 : 1;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      if (!isVisible) return;

      elapsed += delta * motionScale;
      const t = elapsed;
      const scrollP = scrollProgressRef?.current ?? 0;

      pointer.x += (pointer.targetX - pointer.x) * 0.055;
      pointer.y += (pointer.targetY - pointer.y) * 0.055;

      camera.position.x = Math.sin(t * 0.28) * 0.18 + pointer.x * 0.55;
      camera.position.y = 0.15 + Math.cos(t * 0.22) * 0.12 + pointer.y * 0.35 - scrollP * 0.65;
      camera.position.z = 7.6 - scrollP * 1.4;
      camera.lookAt(sculpture.position.x * 0.35, 0, 0);

      const baseSculptureY = (container.clientWidth || window.innerWidth) >= 1024 ? 0.05 : -0.35;
      sculpture.position.y = baseSculptureY + Math.sin(t * 0.85) * 0.12;
      sculpture.rotation.y = pointer.x * 0.32;
      sculpture.rotation.x = -pointer.y * 0.22;

      sageFillLight.position.x = 3.8 + pointer.x * 1.4;
      sageFillLight.position.y = 2.6 + pointer.y * 1.1;

      coreMesh.rotation.y = t * 0.42 + pointer.x * 0.45 + scrollP * Math.PI * 0.7;
      coreMesh.rotation.x = t * 0.26 + pointer.y * 0.28;

      cageMesh.rotation.y = -t * 0.28 - pointer.x * 0.25;
      cageMesh.rotation.z = t * 0.18 + scrollP * 0.6;
      const expandScale = 1 + Math.sin(t * 0.9) * 0.03 + scrollP * 0.22;
      cageMesh.scale.setScalar(expandScale);

      ring1.rotation.z = t * 0.36 + scrollP * 0.8;
      ring1.rotation.x = Math.PI * 0.34 + Math.sin(t * 0.4) * 0.12;
      ring2.rotation.y = -t * 0.4 + scrollP * 0.5;
      ring2.rotation.z = Math.PI * 0.2 + Math.cos(t * 0.35) * 0.1;

      planes.forEach((p, idx) => {
        p.position.y = planePositions[idx].y + Math.sin(t * 1.2 + idx * 1.8) * 0.14;
        p.rotation.y = t * 0.22 + Math.sin(t * 0.55 + idx) * 0.3 + pointer.x * 0.25;
      });

      orbitNodes.forEach((n) => {
        const angle = t * (n.speed * 1.4) + n.offset;
        n.mesh.position.set(
          Math.cos(angle) * n.radius,
          Math.sin(angle * 0.9) * (n.radius * 0.42),
          Math.sin(angle) * n.radius * 0.85
        );
      });

      particles.rotation.y = t * 0.06 + pointer.x * 0.1;
      particles.rotation.x = Math.sin(t * 0.15) * 0.06 + pointer.y * 0.06;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ringMat.dispose();
      ring2Mat.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-24 opacity-60"
      >
        <div className="relative h-80 w-80 md:h-[460px] md:w-[460px] border border-earth/40 rounded-full flex items-center justify-center">
          <div className="h-60 w-60 md:h-80 md:w-80 border border-sage/40 rotate-45 flex items-center justify-center">
            <div className="h-32 w-32 bg-charcoal-deep border border-cream/20" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
