"use client";
import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, Environment, Lightformer, MeshDistortMaterial, PerformanceMonitor, Text3D } from "@react-three/drei";
import * as THREE from "three";
import { usePathname } from "next/navigation";
import { useUI } from "@/lib/uiStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const damp = THREE.MathUtils.damp;

/** Scroll-scrubbed camera with mouse parallax. */
function CameraRig() {
  useFrame((state, dt) => {
    const { px, py, progress } = useUI.getState();
    const c = state.camera;
    c.position.x = damp(c.position.x, px * 0.6, 3, dt);
    c.position.y = damp(c.position.y, py * 0.4 - progress * 2, 3, dt);
    c.position.z = damp(c.position.z, 8 - progress * 4, 3, dt);
    c.lookAt(0, -progress * 1.5, 0);
  });
  return null;
}

/** Hero scene: a slowly rotating ring of abstract campus blocks. */
function Hero3D() {
  const group = useRef<THREE.Group>(null!);
  const blocks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r = 5 + (i % 3) * 1.2;
        const h = 0.8 + ((i * 7) % 5) * 0.55;
        return { pos: [Math.cos(a) * r, -1.6 + h / 2 - 0.4 * (i % 2), Math.sin(a) * r - 3] as [number, number, number], h, w: 0.7 + (i % 3) * 0.25 };
      }),
    [],
  );
  useFrame((s, dt) => {
    group.current.rotation.y += dt * 0.05 + (useUI.getState().progress - group.current.userData.p || 0) * 2;
    group.current.userData.p = useUI.getState().progress;
  });
  return (
    <group ref={group}>
      {blocks.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <boxGeometry args={[b.w, b.h, b.w]} />
          <meshStandardMaterial color="#141b2d" metalness={0.85} roughness={0.28} emissive="#5b8cff" emissiveIntensity={i % 4 === 0 ? 0.25 : 0.04} />
        </mesh>
      ))}
    </group>
  );
}

/** Chrome object that glides toward the cursor with inertia. */
function ChromeFollower({ big }: { big: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  const { viewport } = useThree();
  useFrame((_, dt) => {
    const { px, py } = useUI.getState();
    const m = ref.current;
    m.position.x = damp(m.position.x, px * viewport.width * 0.45, 2.2, dt);
    m.position.y = damp(m.position.y, py * viewport.height * 0.45, 2.2, dt);
    m.rotation.x += dt * 0.35;
    m.rotation.y += dt * 0.55;
  });
  return (
    <mesh ref={ref} position={[0, 0, 1.6]} scale={big ? 0.85 : 0.5}>
      <torusKnotGeometry args={[0.6, 0.2, 200, 32]} />
      <MeshDistortMaterial color="#d9e0ea" metalness={1} roughness={0.08} distort={0.22} speed={2} envMapIntensity={1.6} />
    </mesh>
  );
}

/** Large extruded 3D "CAMPUSFIX" (landing page only). */
function Typography3D() {
  const g = useRef<THREE.Group>(null!);
  const { viewport } = useThree();
  const size = Math.min(1.25, viewport.width / 9.5);
  useFrame((_, dt) => {
    const { px, py, progress } = useUI.getState();
    g.current.rotation.y = damp(g.current.rotation.y, px * 0.25, 3, dt);
    g.current.rotation.x = damp(g.current.rotation.x, -py * 0.12, 3, dt);
    g.current.position.y = damp(g.current.position.y, 0.3 + progress * 9, 4, dt);
    g.current.position.z = damp(g.current.position.z, -progress * 8, 4, dt);
  });
  return (
    <group ref={g} position={[0, 0.3, 0]}>
      <Center>
        <Text3D font="/fonts/helvetiker_bold.typeface.json" size={size} height={size * 0.3} curveSegments={8} bevelEnabled bevelSize={0.02} bevelThickness={0.03}>
          CAMPUSFIX
          <meshStandardMaterial color="#e6ebf2" metalness={1} roughness={0.18} envMapIntensity={1.3} />
        </Text3D>
      </Center>
    </group>
  );
}

/** Particles that repel from the cursor; colour shifts as you scroll. */
function Particles({ count }: { count: number }) {
  const geo = useRef<THREE.BufferGeometry>(null!);
  const mat = useRef<THREE.PointsMaterial>(null!);
  const { base, pos } = useMemo(() => {
    const b = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      b[i * 3] = (Math.random() - 0.5) * 26;
      b[i * 3 + 1] = (Math.random() - 0.5) * 16;
      b[i * 3 + 2] = Math.random() * 11 - 8;
    }
    return { base: b, pos: b.slice() };
  }, [count]);
  const colors = useMemo(() => [new THREE.Color("#5b8cff"), new THREE.Color("#8b5cf6"), new THREE.Color("#ff4d4d")], []);
  useFrame((s, dt) => {
    const { px, py, progress } = useUI.getState();
    const wx = px * s.viewport.width * 0.5 * 1.2;
    const wy = py * s.viewport.height * 0.5 * 1.2;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const dx = pos[ix] - wx, dy = pos[ix + 1] - wy;
      const d2 = dx * dx + dy * dy;
      let tx = base[ix], ty = base[ix + 1];
      if (d2 < 2.8) {
        const f = (1.7 - Math.sqrt(d2)) * 1.4;
        const d = Math.sqrt(d2) || 1;
        tx = pos[ix] + (dx / d) * f;
        ty = pos[ix + 1] + (dy / d) * f;
      }
      pos[ix] += (tx - pos[ix]) * Math.min(dt * 3, 1);
      pos[ix + 1] += (ty - pos[ix + 1]) * Math.min(dt * 3, 1);
    }
    geo.current.attributes.position.needsUpdate = true;
    const k = progress * 2;
    mat.current.color.copy(k < 1 ? colors[0].clone().lerp(colors[1], k) : colors[1].clone().lerp(colors[2], k - 1));
  });
  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geo}>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={mat} size={0.045} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

/** Procedural studio lighting so chrome has something to reflect (no network needed). */
function Studio() {
  return (
    <Environment resolution={256}>
      <Lightformer form="rect" intensity={4} position={[0, 5, -6]} scale={[14, 4, 1]} />
      <Lightformer form="rect" intensity={2.5} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#8aa8ff" />
      <Lightformer form="ring" intensity={3} position={[6, -1, 3]} scale={3} color="#ff7a7a" />
    </Environment>
  );
}

export default function Scene() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const pathname = usePathname();
  const [dpr, setDpr] = useState(1.75);
  if (reduced) return null;
  const home = pathname === "/";
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas dpr={[1, dpr]} camera={{ position: [0, 0, 8], fov: 50 }} gl={{ antialias: !mobile, powerPreference: "high-performance" }}>
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
        <color attach="background" args={["#07080c"]} />
        <fog attach="fog" args={["#07080c", 9, 24]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 6, 5]} intensity={1.1} color="#a9c0ff" />
        <pointLight position={[-6, -3, 3]} intensity={25} color="#ff4d4d" />
        <CameraRig />
        <Suspense fallback={null}>
          <Studio />
          {home && <Hero3D />}
          {home && <Typography3D />}
          {!mobile && <ChromeFollower big={home} />}
          <Particles count={mobile ? 1200 : 3200} />
        </Suspense>
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink/60" />
      {!home && <div className="absolute inset-0 bg-ink/55" />}
    </div>
  );
}
