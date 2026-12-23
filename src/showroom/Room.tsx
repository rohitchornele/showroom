import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Storefront from "./Storefront";
import Garment from "./Garment";
import { pattern, weave } from "./textiles";
import { Architecture, Display } from "./Architecture";
import { type Group } from "three";
import { gsap } from "gsap";
import {
  lazy,
  Suspense,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";
import { Door } from "./Door";
import { pieces, rooms, bayCount } from "./collection";

const AfterHours = lazy(() => import("./AfterHours"));
const angle = (2 * Math.PI) / bayCount;

import { bindNavigation, useGallery } from "./navigation";
type Inspection = {
  storefront: boolean;
  finishEntrance: () => void;
  room: number;
  travel: boolean;
  enter: () => void;
  arrive: () => void;
  selected: number | null;
  variant: number;
  rotation: number;
  inspect: (i: number) => void;
};
type Props = Inspection & {
  stage: RefObject<HTMLDivElement | null>;
  intro: boolean;
  onCreated: () => void;
  onReady: () => void;
  onError: () => void;
};
const walkEase = gsap.parseEase("power2.inOut");
const ease = gsap.parseEase("power3.out");
function Exhibits({
  stage,
  storefront,
  finishEntrance,
  room,
  travel,
  enter,
  arrive,
  selected,
  variant,
  rotation,
  inspect,
  intro,
  onReady,
}: Inspection & Pick<Props, "stage" | "intro" | "onReady">) {
  const fabric = useMemo(() => weave(), []);
  const patterns = useMemo(
    () => ({
      tee: pattern("tee"),
      polo: pattern("polo"),
      jacket: pattern("jacket"),
    }),
    [],
  );
  const facade = useRef<Group>(null);
  const leaves = useRef<Group>(null);
  const bays = useRef<Group>(null);
  const panels = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const motion = useRef({
    firstVisit: false,
    position: 0,
    zoom: 0,
    transit: 0,
    velocity: 0,
    x: 0,
    y: 0,
    hover: { x: 0, y: 0 },
    time: 0,
    reduced: false,
    started: false,
    frame: 0,
  });

  useLayoutEffect(() => {
    const m = motion.current;
    m.position = useGallery.getState().target;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    function preferences() {
      m.reduced = query.matches;
      invalidate();
    }
    preferences();
    query.addEventListener("change", preferences);
    const unsubscribe = useGallery.subscribe((s, old) => {
      if (s.target !== old.target) invalidate();
    });
    const unbind =
      stage.current && bindNavigation(stage.current, m.hover, invalidate);
    return () => {
      query.removeEventListener("change", preferences);
      unsubscribe();
      unbind?.();
      cancelAnimationFrame(m.frame);
      m.started = false;
    };
  }, [invalidate, stage]);

  useLayoutEffect(() => {
    invalidate();
  }, [invalidate, selected, travel, storefront]);

  useFrame(({ camera, size }, delta) => {
    if (!ring.current) return;
    const m = motion.current;
    const dt = Math.min(delta, 0.075);
    const { target: requested, active } = useGallery.getState();
    const target = m.reduced ? Math.round(requested) : requested;
    if (!m.started) {
      m.started = true;
      m.firstVisit = storefront;
      m.time = intro && !m.reduced ? 0 : 1;
      m.frame = requestAnimationFrame(() => onReady());
    }
    if (m.reduced || target !== m.position || (m.firstVisit && !storefront))
      m.time = 1;
    // Exact critically damped spring. Preserve velocity when the wheel
    // changes direction or several arrow presses arrive in one frame.
    const distance = m.position - target;
    const omega = 13;
    const decay = Math.exp(-omega * dt);
    const impulse = (m.velocity + omega * distance) * dt;
    m.position = target + (distance + impulse) * decay;
    m.velocity = (m.velocity - omega * impulse) * decay;
    if (
      m.reduced ||
      (Math.abs(target - m.position) < 0.0002 && Math.abs(m.velocity) < 0.002)
    ) {
      m.position = target;
      m.velocity = 0;
    }
    if (Math.round(m.position) !== active)
      useGallery.setState({ active: Math.round(m.position) });
    const x = m.reduced ? 0 : m.hover.x * 0.19;
    const y = m.reduced ? 0 : m.hover.y * 0.1;
    const blend = m.reduced ? 1 : 1 - Math.exp(-7 * dt);
    m.x += (x - m.x) * blend;
    m.y += (y - m.y) * blend;
    const entrance = m.firstVisit ? 0 : 1 - ease(m.time);
    const z = Math.min(4.5, Math.max(0, (3.05 * size.height) / size.width - 5));
    const goal = selected === null ? 0 : 1;
    m.zoom += (goal - m.zoom) * (m.reduced ? 1 : 1 - Math.exp(-8 * dt));
    if (Math.abs(goal - m.zoom) < 0.001) m.zoom = goal;
    const portrait = size.width < 720 && size.height > 500;
    const panel = portrait ? 0 : Math.min(400, size.width * 0.43);
    const distanceToPiece = Math.max(
      portrait ? 4.5 : 2.36,
      (2.1 * size.height) / (size.width - panel),
    );
    const halfHeight = distanceToPiece * Math.tan((33 * Math.PI) / 180);
    camera.position.set(
      m.x,
      m.y + entrance * 0.44,
      Math.min(4.7, z + entrance * 1.65),
    );
    camera.lookAt(0, 0, -3.2);
    camera.rotation.x *= 1 - m.zoom;
    camera.rotation.y *= 1 - m.zoom;
    camera.position.x +=
      ((halfHeight * panel) / size.height - camera.position.x) * m.zoom;
    camera.position.y +=
      (0.16 - (portrait ? halfHeight * 0.5 : 0) - camera.position.y) * m.zoom;
    camera.position.z += (distanceToPiece - 5 - camera.position.z) * m.zoom;
    // Centre the portal before opening its two leaves and moving forward.
    if (travel && m.transit < 1 && Math.abs(m.position - target) < 0.008) {
      m.transit = m.reduced ? 1 : Math.min(1, m.transit + dt / 1.06);
      const progress = m.transit;
      panels.current?.children.forEach((leaf, i) => {
        leaf.position.x =
          (i === 0 ? -1 : 1) *
          (0.717 + 1.46 * ease(Math.min(1, progress * 1.6)));
      });
      camera.position.z += (-5.28 - camera.position.z) * progress ** 2;
      if (progress === 1) {
        m.transit = 2;
        requestAnimationFrame(arrive);
      } else invalidate();
    }
    if (storefront && facade.current && leaves.current) {
      const opening = ease(Math.min(1, Math.max(0, (m.time - 0.16) * 2.15)));
      const walk = walkEase(Math.max(0, (m.time - 0.21) / 0.79));
      // Position the threshold relative to the resting camera on tall screens.
      const threshold = z - 0.75;
      facade.current.position.z = threshold;
      facade.current.scale.x = Math.min(1, (1.55 * size.width) / size.height);

      leaves.current.children.forEach((leaf, i) => {
        leaf.position.x = (i ? 1 : -1) * (0.725 + 1.6 * opening);
      });
      camera.position.z = threshold + 4.15 - 3.4 * walk;
      facade.current.visible = walk < 0.89;
      if (m.time === 1) finishEntrance();
    }
    camera.updateMatrixWorld();
    // On narrow displays only nearby bays can enter the frustum. Keep
    // adjacent exhibits visible during a swipe, including across bay zero.
    bays.current?.children.forEach((bay, i) => {
      bay.visible =
        (!storefront && size.width >= 720) ||
        Math.cos(angle * (i - m.position)) > -0.3;
    });
    ring.current.rotation.y = -angle * m.position + entrance * 0.38;
    if (
      m.zoom !== goal ||
      m.time < 1 ||
      m.position !== target ||
      m.velocity !== 0 ||
      Math.abs(x - m.x) + Math.abs(y - m.y) > 0.0002
    ) {
      m.time = Math.min(1, m.time + dt / (m.firstVisit ? 2.8 : 1.65));
      invalidate();
    }
  });

  return (
    <>
      {storefront && <Storefront frame={facade} leaves={leaves} />}
      <group ref={ring}>
        <Architecture night={room === 1} />
        {room === 1 && (
          <Suspense fallback={null}>
            <AfterHours />
          </Suspense>
        )}
        <group rotation-y={-angle}>
          <Door panels={panels} destination={1 - room} enter={enter} />
        </group>
        <group ref={bays}>
          {rooms[room].items.map((i, bay) => {
            const piece = pieces[i];
            return (
              <group key={piece.shade} rotation-y={angle * bay}>
                <group position={[0, 0, -5]}>
                  <Display rotation={selected === i ? rotation : 0} />
                  <group
                    rotation-y={selected === i ? rotation : 0}
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      if (stage.current) stage.current.style.cursor = "pointer";
                      e.eventObject.scale.setScalar(1.025);
                      invalidate();
                    }}
                    onPointerOut={(e) => {
                      if (stage.current) stage.current.style.cursor = "";
                      e.eventObject.scale.setScalar(1);
                      invalidate();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (e.delta < 6) {
                        e.eventObject.scale.setScalar(1);
                        if (stage.current) stage.current.style.cursor = "";
                        inspect(i);
                      }
                    }}
                  >
                    <Garment
                      fabric={fabric}
                      style={piece.style}
                      color={
                        selected === i ? pieces[variant].color : piece.color
                      }
                      cut={patterns[piece.style]}
                    />
                  </group>
                </group>
              </group>
            );
          })}
        </group>
      </group>
    </>
  );
}

export default function Room({
  stage,
  storefront,
  finishEntrance,
  room,
  travel,
  enter,
  arrive,
  selected,
  variant,
  rotation,
  inspect,
  intro,
  onCreated,
  onReady,
  onError,
}: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.35]}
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
        onCreated();
      }}
    >
      <color attach="background" args={["#ede5d9"]} />
      <hemisphereLight intensity={1.65} color="#fff8ee" groundColor="#dec6ae" />
      <pointLight
        position={[-1.8, 2.1, -2.85]}
        intensity={31}
        color={room === 1 ? "#cbe4ff" : "#fff1dd"}
      />
      <pointLight position={[1.75, 1.7, -4.1]} intensity={10} color="#fff4df" />
      <Exhibits
        key={room}
        storefront={storefront}
        finishEntrance={finishEntrance}
        room={room}
        travel={travel}
        enter={enter}
        arrive={arrive}
        selected={selected}
        variant={variant}
        rotation={rotation}
        inspect={inspect}
        stage={stage}
        intro={intro}
        onReady={onReady}
      />
    </Canvas>
  );
}
