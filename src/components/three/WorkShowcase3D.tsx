"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import * as THREE from "three";

export type Work3DTheme = "chronograph" | "ledger" | "telemetry" | "monolith";

export const WORK_3D_LABELS: Record<
  Work3DTheme,
  {
    badge: string;
    websiteType: string;
    controls: {
      primaryLabel: string;
      primaryOptions: [string, string, string] | [string, string];
      toggleLabel: string;
    };
  }
> = {
  chronograph: {
    badge: "3D Product Configurator Website",
    websiteType: "E-Commerce Interactive CAD & Material Switcher",
    controls: {
      primaryLabel: "Material",
      primaryOptions: ["Bronze", "Sage Alloy", "Obsidian"],
      toggleLabel: "Exploded CAD",
    },
  },
  ledger: {
    badge: "3D Global SaaS Network Website",
    websiteType: "Spatial Treasury Telemetry & Multi-Region Nodes",
    controls: {
      primaryLabel: "Corridor",
      primaryOptions: ["Global", "US-EU", "APAC"],
      toggleLabel: "High Pulse",
    },
  },
  telemetry: {
    badge: "3D AI Logistics Terrain Website",
    websiteType: "Live Elevation Topography & Route Arcs",
    controls: {
      primaryLabel: "Simulation",
      primaryOptions: ["Topography", "Corridors"],
      toggleLabel: "Radar Lock",
    },
  },
  monolith: {
    badge: "3D Spatial Architecture Website",
    websiteType: "Interactive Monograph & Real-Time Lighting Study",
    controls: {
      primaryLabel: "Lighting",
      primaryOptions: ["Golden Hour", "Nordic Sage"],
      toggleLabel: "CAD Wireframe",
    },
  },
};

export function resolveWork3DTheme(raw?: string | null): Work3DTheme {
  if (
    raw === "chronograph" ||
    raw === "ledger" ||
    raw === "telemetry" ||
    raw === "monolith"
  ) {
    return raw;
  }
  return "monolith";
}

interface WorkShowcase3DProps {
  theme: Work3DTheme;
  accentColor?: string;
  compact?: boolean;
  heightClass?: string;
  onModeSummaryChange?: (summary: string) => void;
}

export function WorkShowcase3D({
  theme,
  accentColor = "#899D73",
  compact = false,
  heightClass = "h-[300px] sm:h-[340px]",
  onModeSummaryChange,
}: WorkShowcase3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const meta = WORK_3D_LABELS[theme];

  const [primaryIdx, setPrimaryIdx] = useState(0);
  const [secondaryActive, setSecondaryActive] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    primaryIdx: 0,
    secondaryActive: false,
    orbitX: 0.25,
    orbitY: 0,
    targetOrbitX: 0.25,
    targetOrbitY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    stateRef.current.primaryIdx = primaryIdx;
    stateRef.current.secondaryActive = secondaryActive;
    const option = meta.controls.primaryOptions[primaryIdx] || "";
    onModeSummaryChange?.(
      `${option}${secondaryActive ? ` + ${meta.controls.toggleLabel}` : ""}`
    );
  }, [primaryIdx, secondaryActive, meta, onModeSummaryChange]);

  useEffect(() => {
    const container = mountRef.current;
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
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 300;
    const isMobile = width < 640;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 5.4);

    // Three-point lighting in agency palette
    const ambient = new THREE.AmbientLight(0xe9e5dc, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe9e5dc, 2.3);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const earthLight = new THREE.PointLight(0x6c5636, 16, 18);
    earthLight.position.set(-3.5, -2, 3);
    scene.add(earthLight);

    const sageLight = new THREE.PointLight(0x899d73, 14, 18);
    sageLight.position.set(3.5, 2.5, -2);
    scene.add(sageLight);

    const root = new THREE.Group();
    scene.add(root);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Build archetype-specific 3D scene
    let updateScene: (t: number, dt: number) => void = () => {};

    if (theme === "chronograph") {
      // Interactive 3D E-commerce Product Configurator
      const finishMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x6c5636,
          metalness: 0.9,
          roughness: 0.22,
        })
      );
      const trimMat = track(
        new THREE.MeshBasicMaterial({
          color: 0x899d73,
          wireframe: true,
          transparent: true,
          opacity: 0.48,
        })
      );
      const jewelMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xe9e5dc,
          emissive: 0x899d73,
          emissiveIntensity: 0.5,
          metalness: 0.5,
          roughness: 0.2,
        })
      );

      const caseBody = new THREE.Mesh(
        track(new THREE.CylinderGeometry(1.18, 1.18, 0.36, 36)),
        finishMat
      );
      caseBody.rotation.x = Math.PI / 2;
      root.add(caseBody);

      const bezel = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.22, 0.09, 20, 64)),
        finishMat
      );
      root.add(bezel);

      const gearCage = new THREE.Mesh(
        track(new THREE.TorusKnotGeometry(0.62, 0.08, 72, 12, 2, 3)),
        trimMat
      );
      root.add(gearCage);

      const dialRing = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.92, 0.025, 16, 48)),
        jewelMat
      );
      root.add(dialRing);

      const markersGroup = new THREE.Group();
      const markerGeo = track(new THREE.BoxGeometry(0.06, 0.16, 0.06));
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const m = new THREE.Mesh(markerGeo, jewelMat);
        m.position.set(Math.cos(ang) * 0.92, Math.sin(ang) * 0.92, 0.22);
        m.rotation.z = ang - Math.PI / 2;
        markersGroup.add(m);
      }
      root.add(markersGroup);

      const hand = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.05, 0.85, 0.04)),
        jewelMat
      );
      hand.position.y = 0.22;
      const handPivot = new THREE.Group();
      handPivot.add(hand);
      root.add(handPivot);

      let explodeFactor = 0;
      updateScene = (t) => {
        const targetFinish = stateRef.current.primaryIdx;
        const colors = [0x6c5636, 0x899d73, 0x1b1b17];
        finishMat.color.lerp(new THREE.Color(colors[targetFinish] ?? 0x6c5636), 0.08);
        finishMat.roughness = targetFinish === 2 ? 0.34 : 0.2;

        const targetExplode = stateRef.current.secondaryActive ? 1 : 0;
        explodeFactor += (targetExplode - explodeFactor) * 0.08;

        caseBody.position.z = -0.55 * explodeFactor;
        bezel.position.z = 0.85 * explodeFactor;
        dialRing.position.z = 0.35 * explodeFactor;
        markersGroup.position.z = 0.48 * explodeFactor;
        handPivot.position.z = 0.62 * explodeFactor;
        gearCage.position.z = 0.02;

        gearCage.rotation.z = t * 0.55;
        handPivot.rotation.z = -t * 0.85;
      };
    } else if (theme === "ledger") {
      // Interactive 3D SaaS Global Liquidity Sphere
      const coreMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x141410,
          metalness: 0.78,
          roughness: 0.32,
          flatShading: true,
        })
      );
      const latticeMat = track(
        new THREE.MeshBasicMaterial({
          color: 0x899d73,
          wireframe: true,
          transparent: true,
          opacity: 0.42,
        })
      );
      const orbitMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x6c5636,
          metalness: 0.88,
          roughness: 0.24,
        })
      );
      const nodeMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xe9e5dc,
          emissive: 0x899d73,
          emissiveIntensity: 0.65,
        })
      );

      const globe = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.18, 1)), coreMat);
      root.add(globe);

      const lattice = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.38, 2)), latticeMat);
      root.add(lattice);

      const ringA = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.72, 0.024, 16, 80)),
        orbitMat
      );
      ringA.rotation.x = Math.PI * 0.38;
      root.add(ringA);

      const ringB = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.94, 0.016, 16, 80)),
        latticeMat
      );
      ringB.rotation.y = Math.PI * 0.3;
      ringB.rotation.x = -Math.PI * 0.25;
      root.add(ringB);

      const nodes: Array<{ mesh: THREE.Mesh; radius: number; phase: number; tilt: number }> = [];
      const nodeGeo = track(new THREE.SphereGeometry(0.065, 12, 12));
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(nodeGeo, nodeMat);
        root.add(mesh);
        nodes.push({
          mesh,
          radius: 1.52 + (i % 3) * 0.18,
          phase: (i / 12) * Math.PI * 2,
          tilt: (i % 4) * 0.45 - 0.6,
        });
      }

      updateScene = (t) => {
        const pulseMult = stateRef.current.secondaryActive ? 2.2 : 1;
        const focusOffsets = [0, 0.9, -1.1];
        const targetOffset = focusOffsets[stateRef.current.primaryIdx] ?? 0;

        lattice.rotation.y = t * 0.18 * pulseMult + targetOffset;
        globe.rotation.y = t * 0.12 + targetOffset * 0.5;
        ringA.rotation.z = t * 0.3 * pulseMult;
        ringB.rotation.z = -t * 0.22 * pulseMult;

        nodes.forEach((n, idx) => {
          const ang = t * 0.45 * pulseMult + n.phase;
          n.mesh.position.set(
            Math.cos(ang) * n.radius,
            Math.sin(ang * 0.8 + n.tilt) * 0.85,
            Math.sin(ang) * n.radius
          );
          const s = 1 + Math.sin(t * 3 * pulseMult + idx) * 0.25;
          n.mesh.scale.setScalar(s);
        });
      };
    } else if (theme === "telemetry") {
      // Interactive 3D AI Logistics Terrain & Corridor Arcs
      const terrainGeo = track(new THREE.PlaneGeometry(4.6, 4.6, 20, 20));
      terrainGeo.rotateX(-Math.PI * 0.42);
      const basePositions = Float32Array.from(terrainGeo.attributes.position.array);

      const terrainMat = track(
        new THREE.MeshBasicMaterial({
          color: 0x899d73,
          wireframe: true,
          transparent: true,
          opacity: 0.48,
        })
      );
      const terrain = new THREE.Mesh(terrainGeo, terrainMat);
      terrain.position.y = -0.55;
      root.add(terrain);

      const curveA = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.5, -0.1, 0.8),
        new THREE.Vector3(-0.3, 1.05, 0.1),
        new THREE.Vector3(1.4, 0.1, -0.7),
      ]);
      const curveB = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2, 0.0, -0.9),
        new THREE.Vector3(0.2, 1.25, 0.2),
        new THREE.Vector3(1.5, 0.15, 0.85),
      ]);
      const arcMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x6c5636,
          emissive: 0x6c5636,
          emissiveIntensity: 0.45,
          metalness: 0.7,
          roughness: 0.3,
        })
      );
      const arcMeshA = new THREE.Mesh(
        track(new THREE.TubeGeometry(curveA, 32, 0.03, 8, false)),
        arcMat
      );
      const arcMeshB = new THREE.Mesh(
        track(new THREE.TubeGeometry(curveB, 32, 0.025, 8, false)),
        arcMat
      );
      root.add(arcMeshA, arcMeshB);

      const beaconGeo = track(new THREE.OctahedronGeometry(0.16, 0));
      const beaconMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xe9e5dc,
          emissive: 0x899d73,
          emissiveIntensity: 0.65,
        })
      );
      const runnerA = new THREE.Mesh(beaconGeo, beaconMat);
      const runnerB = new THREE.Mesh(beaconGeo, beaconMat);
      root.add(runnerA, runnerB);

      updateScene = (t) => {
        const corridorMode = stateRef.current.primaryIdx === 1;
        const speedLock = stateRef.current.secondaryActive ? 1.8 : 0.9;
        const pos = terrainGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const bx = basePositions[i * 3];
          const bz = basePositions[i * 3 + 2];
          const wave =
            Math.sin(bx * 1.4 + t * speedLock) * 0.22 +
            Math.cos(bz * 1.6 - t * speedLock * 0.8) * 0.2;
          pos.setY(i, basePositions[i * 3 + 1] + (corridorMode ? wave * 0.55 : wave));
        }
        pos.needsUpdate = true;

        terrainMat.opacity = corridorMode ? 0.28 : 0.54;
        arcMat.emissiveIntensity = corridorMode ? 0.95 : 0.45;

        const pA = curveA.getPointAt((t * 0.22 * speedLock) % 1);
        const pB = curveB.getPointAt(((t * 0.18 * speedLock) + 0.4) % 1);
        runnerA.position.copy(pA);
        runnerB.position.copy(pB);
        runnerA.rotation.y = t * 2;
        runnerB.rotation.y = -t * 2;
      };
    } else {
      // monolith: Interactive 3D Spatial Architecture Monograph
      const stoneMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x141410,
          metalness: 0.62,
          roughness: 0.34,
        })
      );
      const bronzeMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x6c5636,
          metalness: 0.85,
          roughness: 0.26,
        })
      );
      const atriumMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x899d73,
          emissive: 0x899d73,
          emissiveIntensity: 0.42,
          transparent: true,
          opacity: 0.72,
        })
      );

      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 0.22, 1.9)), stoneMat);
      plinth.position.y = -0.85;
      root.add(plinth);

      const cantilever = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.35, 0.34, 1.35)),
        stoneMat
      );
      cantilever.position.set(0.28, 0.35, 0);
      root.add(cantilever);

      const tower = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 1.75, 1.15)), bronzeMat);
      tower.position.set(-0.62, 0.08, -0.1);
      root.add(tower);

      const atrium = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.82, 0.95)), atriumMat);
      atrium.position.set(0.45, -0.22, 0.12);
      root.add(atrium);

      const frameGeo = track(new THREE.BoxGeometry(2.42, 0.4, 1.42));
      const edges = new THREE.LineSegments(
        track(new THREE.EdgesGeometry(frameGeo)),
        track(new THREE.LineBasicMaterial({ color: 0xe9e5dc, transparent: true, opacity: 0.45 }))
      );
      edges.position.copy(cantilever.position);
      root.add(edges);

      updateScene = (t) => {
        const nordicSage = stateRef.current.primaryIdx === 1;
        const wireframe = stateRef.current.secondaryActive;
        stoneMat.wireframe = wireframe;
        bronzeMat.wireframe = wireframe;

        earthLight.intensity = nordicSage ? 7 : 19;
        sageLight.intensity = nordicSage ? 20 : 11;
        atriumMat.emissive.lerp(
          new THREE.Color(nordicSage ? 0x899d73 : 0x6c5636),
          0.08
        );
        atrium.position.y = -0.22 + Math.sin(t * 1.1) * 0.06;
      };
    }

    // Accent frame ring calibrated to project's accent color
    const haloMat = track(
      new THREE.LineBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.25,
      })
    );
    const haloCircle = new THREE.LineLoop(
      track(new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 48 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(a) * 2.15, Math.sin(a) * 2.15, -0.8);
        })
      )),
      haloMat
    );
    root.add(haloCircle);

    // Drag to orbit + reset support
    const dom = renderer.domElement;
    dom.style.cursor = "grab";
    dom.style.touchAction = "pan-y";

    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      dom.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.targetOrbitY += dx * 0.0085;
      stateRef.current.targetOrbitX = Math.max(
        -0.85,
        Math.min(0.85, stateRef.current.targetOrbitX + dy * 0.0065)
      );
    };
    const onPointerUp = () => {
      stateRef.current.dragging = false;
      dom.style.cursor = "grab";
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFailed(true);
    };
    dom.addEventListener("webglcontextlost", onContextLost);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = clock.getDelta();
      const t = clock.elapsedTime;

      if (!prefersReduced && !stateRef.current.dragging) {
        stateRef.current.targetOrbitY += dt * 0.28;
      }
      stateRef.current.orbitX +=
        (stateRef.current.targetOrbitX - stateRef.current.orbitX) * 0.09;
      stateRef.current.orbitY +=
        (stateRef.current.targetOrbitY - stateRef.current.orbitY) * 0.09;

      root.rotation.x = stateRef.current.orbitX;
      root.rotation.y = stateRef.current.orbitY;
      haloCircle.rotation.z = t * 0.12;

      updateScene(t, dt);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      dom.removeEventListener("webglcontextlost", onContextLost);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [theme, accentColor]);

  const resetOrbit = () => {
    stateRef.current.targetOrbitX = 0.25;
    stateRef.current.targetOrbitY = 0;
  };

  if (webglFailed) {
    return (
      <div
        className={`relative flex ${heightClass} flex-col justify-between border border-cream/10 p-6`}
        style={{
          background: `radial-gradient(circle at 80% 20%, ${accentColor}38, #090907 78%)`,
        }}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage">
          {meta.badge}
        </span>
        <div className="my-auto flex items-center justify-center">
          <div className="h-28 w-28 rotate-12 border border-sage/50 flex items-center justify-center">
            <div className="h-14 w-14 border border-earth-light/60" />
          </div>
        </div>
        <span className="font-mono text-[10px] text-ash">{meta.websiteType}</span>
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden border border-cream/15 bg-charcoal"
      style={{
        background: `radial-gradient(circle at 78% 22%, ${accentColor}26, #090907 78%)`,
      }}
    >
      {/* Top Telemetry Bar */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex items-center justify-between gap-2">
        <span className="border border-sage/40 bg-charcoal/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-sage backdrop-blur-sm">
          Three.js Live · {meta.badge}
        </span>
        {!compact && (
          <span className="hidden border border-cream/15 bg-charcoal/80 px-2 py-0.5 font-mono text-[10px] text-ash sm:inline">
            Drag to Orbit
          </span>
        )}
      </div>

      {/* Three.js Canvas Mount */}
      <div ref={mountRef} className={`w-full ${heightClass}`} />

      {/* Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream/10 bg-charcoal-deep/95 px-3 py-2.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase text-ash">
            {meta.controls.primaryLabel}:
          </span>
          {meta.controls.primaryOptions.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => setPrimaryIdx(idx)}
              className={`border px-2 py-1 font-mono text-[10px] uppercase transition-colors ${
                primaryIdx === idx
                  ? "border-sage bg-sage text-charcoal font-semibold"
                  : "border-cream/20 text-cream/75 hover:border-sage"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSecondaryActive((v) => !v)}
            className={`border px-2 py-1 font-mono text-[10px] uppercase transition-colors ${
              secondaryActive
                ? "border-earth-light bg-earth text-cream font-semibold"
                : "border-cream/20 text-cream/75 hover:border-earth-light"
            }`}
          >
            {meta.controls.toggleLabel}
          </button>
          <button
            type="button"
            onClick={resetOrbit}
            title="Reset 3D Camera"
            aria-label="Reset 3D Camera"
            className="border border-cream/20 p-1 text-ash hover:border-sage hover:text-cream"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
