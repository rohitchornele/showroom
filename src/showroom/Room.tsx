import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { BackSide, Shape, Vector2, type Group } from "three";
import { gsap } from "gsap";
import { useLayoutEffect, useRef } from "react";
import { outline, pieces } from "./collection";

const shape = new Shape(
  outline.map(([x, y]) => new Vector2(x / 55, (47 - y) / 55)),
);
const angle = (2 * Math.PI) / pieces.length;

function Exhibits({ step }: { step: number }) {
  const ring = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const camera = useThree((s) => s.camera);

  useLayoutEffect(() => {
    camera.position.setZ(Math.max(0, 3.5 / aspect - 5));
    invalidate();
  }, [camera, aspect, invalidate]);

  useLayoutEffect(() => {
    if (!ring.current) return;
    const tween = gsap.to(ring.current.rotation, {
      y: -angle * step,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 0.85,
      ease: "power3.inOut",
      onUpdate: () => invalidate(),
    });
    return () => {
      tween.kill();
    };
  }, [step, invalidate]);

  return (
    <group ref={ring}>
      {pieces.map((piece, i) => (
        <group key={piece.shade} rotation-y={angle * i}>
          <group position={[0, 0, -5]}>
            <mesh position={[0, 0, -0.7]}>
              <boxGeometry args={[3.9, 5.3, 0.18]} />
              <meshStandardMaterial color="#ddcfbb" />
            </mesh>
            <mesh position={[0, 0.48, -0.25]}>
              <torusGeometry args={[1.48, 0.016, 8, 96]} />
              <meshStandardMaterial color="#aa7942" metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.35, -0.15]}>
              <cylinderGeometry args={[0.025, 0.025, 3.15, 16]} />
              <meshStandardMaterial color="#87613b" />
            </mesh>
            <mesh position={[0, -2, 0]}>
              <cylinderGeometry args={[1.33, 1.33, 0.46, 64]} />
              <meshStandardMaterial color="#936244" />
            </mesh>
            <mesh position={[0, 0.23, 0]}>
              <extrudeGeometry
                args={[
                  shape,
                  {
                    depth: 0.085,
                    bevelThickness: 0.045,
                    bevelSize: 0.03,
                    bevelSegments: 4,
                  },
                ]}
              />
              <meshStandardMaterial color={piece.color} roughness={0.94} />
            </mesh>
            <mesh position={[0.36, 0.55, 0.14]}>
              <boxGeometry args={[0.15, 0.038, 0.01]} />
              <meshBasicMaterial color="#d8ad74" />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

export default function Room({
  step,
  onReady,
  onError,
}: {
  step: number;
  onReady: () => void;
  onError: () => void;
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 0], fov: 56 }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          () => {
            // React Three Fiber releases the old context when switching to the index.
            if (gl.domElement.isConnected) onError();
          },
          {
            once: true,
          },
        );
        onReady();
      }}
    >
      <color attach="background" args={["#ede5d9"]} />
      <hemisphereLight intensity={1.8} color="#fff9ed" groundColor="#c9ae90" />
      <pointLight position={[-2, 3, -2.7]} intensity={32} color="#fff1df" />
      <mesh>
        <cylinderGeometry args={[6.4, 6.4, 10, 120, 1, true]} />
        <meshStandardMaterial side={BackSide} color="#ae9279" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-2.24}>
        <circleGeometry args={[8, 96]} />
        <meshStandardMaterial color="#e7dace" />
      </mesh>
      <Exhibits step={step} />
      <ContactShadows
        position={[0, -2.23, -5]}
        scale={5}
        far={1.4}
        blur={2}
        opacity={0.55}
        frames={1}
      />
    </Canvas>
  );
}
