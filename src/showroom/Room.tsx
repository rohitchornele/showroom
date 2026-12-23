import { Canvas, useThree } from "@react-three/fiber";
import { cotton } from "./textiles";
import { Architecture, Display } from "./Architecture";
import { Shape, Vector2, type Group } from "three";
import { gsap } from "gsap";
import { useLayoutEffect, useMemo, useRef } from "react";
import { outline, pieces } from "./collection";

const shape = new Shape(
  outline.map(([x, y]) => new Vector2(x / 55, (47 - y) / 55)),
);
const angle = (2 * Math.PI) / pieces.length;

function Exhibits({ step }: { step: number }) {
  const fabric = useMemo(() => cotton(), []);
  const ring = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const camera = useThree((s) => s.camera);

  useLayoutEffect(() => {
    camera.position.setZ(Math.min(4.5, Math.max(0, 3.05 / aspect - 5)));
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
      <Architecture />
      {pieces.map((piece, i) => (
        <group key={piece.shade} rotation-y={angle * i}>
          <group position={[0, 0, -5]}>
            <Display />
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
              <meshStandardMaterial
                color={piece.color}
                map={fabric}
                bumpMap={fabric}
                bumpScale={0.012}
                roughness={0.86}
              />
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
      camera={{ position: [0, 0, 0], fov: 66 }}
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
      <hemisphereLight intensity={1.65} color="#fff8ee" groundColor="#dec6ae" />
      <pointLight
        position={[-1.8, 2.1, -2.85]}
        intensity={31}
        color="#fff1dd"
      />
      <pointLight position={[1.75, 1.7, -4.1]} intensity={10} color="#fff4df" />
      <Exhibits step={step} />
    </Canvas>
  );
}
