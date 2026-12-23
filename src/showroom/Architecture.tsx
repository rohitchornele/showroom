import { useMemo } from "react";
import {
  BackSide,
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  CatmullRomCurve3,
  Vector3,
} from "three";
import { MeshReflectorMaterial } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { bayCount, outline } from "./collection";

// Paint one repeating bay. Baking the cove lighting and fluting into the
// plaster avoids a separate shadow map and point light for every display.
function finish(wall: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const ctx = c.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 1024);
  gradient.addColorStop(0, wall ? "#aa9074" : "#cabdae");
  gradient.addColorStop(0.08, wall ? "#f8ebd5" : "#cdc0b2");
  gradient.addColorStop(0.8, wall ? "#c5b29a" : "#c8bbab");
  gradient.addColorStop(1, wall ? "#75604b" : "#cabdae");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 1024);
  if (wall) {
    const wash = ctx.createRadialGradient(512, 190, 20, 512, 340, 460);
    wash.addColorStop(0, "#fff9e8");
    wash.addColorStop(1, "#fff8e000");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1024, 1024);
    // The garments and walls travel together. A soft projected silhouette
    // stays aligned through turns without a moving shadow camera.
    ctx.save();
    ctx.filter = "blur(34px)";
    ctx.fillStyle = "#39221769";
    ctx.translate(531, 322);
    ctx.scale(3.1, 4.3);
    ctx.fill(new Path2D(outline.tee));
    ctx.restore();
    for (const x of [270, 754]) {
      const pool = ctx.createRadialGradient(x, 120, 2, x, 210, 280);
      pool.addColorStop(0, "#fff7dcac");
      pool.addColorStop(1, "#fff7dc00");
      ctx.fillStyle = pool;
      ctx.fillRect(0, 0, 1024, 600);
    }
    for (const x of [0, 864]) {
      ctx.shadowColor = "#26170aaa";
      ctx.shadowBlur = 42;
      ctx.fillStyle = "#2e1c13";
      ctx.fillRect(x, 0, 160, 1024);
      ctx.shadowBlur = 0;
      for (let i = x; i < x + 160; i += 16) {
        const slat = ctx.createLinearGradient(i, 0, i + 14, 0);
        slat.addColorStop(0, "#a57852");
        slat.addColorStop(0.25, "#805538");
        slat.addColorStop(1, "#482915");
        ctx.fillStyle = slat;
        ctx.fillRect(i, 0, 14, 1024);
        ctx.fillStyle = "#41230e23";
        for (let k = 1; k < 12; k += 3) {
          ctx.fillRect(i + k, 0, 0.9, 1024);
        }
      }
    }
  } else {
    for (let row = 0; row < 1024; row++) {
      const line = Math.sin(row * 0.056) + 0.45 * Math.sin(row * 0.15);
      ctx.fillStyle = line > 0 ? "#fffbef0a" : "#55351508";
      ctx.fillRect(0, row, 1024, 1);
    }
    ctx.strokeStyle = "#887762";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 1024, 1024);
  }
  const data = ctx.getImageData(0, 0, 1024, 1024);
  let seed = 19;
  for (let i = 0; i < data.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = (seed / 4294967296 - 0.5) * (wall ? 10 : 21);
    for (let k = 0; k < 3; k++) data.data[i + k] += grain;
  }
  ctx.putImageData(data, 0, 0);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(wall ? bayCount : 9, wall ? 1 : 9);
  if (wall) map.offset.x = bayCount % 2 ? 0 : 0.5;
  map.anisotropy = 4;
  return map;
}

export function Architecture({ night }: { night: boolean }) {
  const reflections = useThree(
    (s) => s.size.width >= 800 && s.gl.extensions.has("EXT_color_buffer_float"),
  );
  const wall = useMemo(() => finish(true), []);
  const floor = useMemo(() => finish(false), []);
  return (
    <>
      <mesh>
        <cylinderGeometry args={[6.25, 6.25, 4.5, 192, 1, true]} />
        <meshBasicMaterial
          map={wall}
          color={night ? "#596980" : "white"}
          side={BackSide}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-2.25}>
        <planeGeometry args={[14, 14]} />
        {reflections ? (
          <MeshReflectorMaterial
            map={floor}
            color={night ? "#63708a" : "white"}
            resolution={256}
            blur={[64, 32]}
            mixBlur={1}
            mixStrength={0.65}
            mirror={0.22}
            roughness={0.58}
          />
        ) : (
          <meshStandardMaterial
            map={floor}
            color={night ? "#63708a" : "white"}
            roughness={0.58}
          />
        )}
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={2.25}>
        <circleGeometry args={[6.26, 128]} />
        <meshStandardMaterial color={night ? "#28304b" : "#ccbaa3"} />
      </mesh>
      {[-2.19, 2.16].map((y) => (
        <group key={y} position-y={y}>
          <mesh>
            <cylinderGeometry args={[6.16, 6.16, 0.13, 192, 1, true]} />
            <meshBasicMaterial color="#483423" side={BackSide} />
          </mesh>
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[6.14, 0.024, 8, 192]} />
            <meshBasicMaterial color={night ? "#ace5ff" : "#fff2bf"} />
          </mesh>
        </group>
      ))}
      {[3.9, 5.35].map((r) => (
        <mesh key={r} rotation-x={Math.PI / 2} position-y={2.24}>
          <torusGeometry args={[r, 0.038, 8, 160]} />
          <meshBasicMaterial color="#fff9df" />
        </mesh>
      ))}
    </>
  );
}

const rail = new CatmullRomCurve3(
  [
    [-1.48, -1.95],
    [-1.48, 0.84],
    [-1.42, 1.2],
    [-1.18, 1.46],
    [-0.85, 1.53],
    [0.85, 1.53],
    [1.18, 1.46],
    [1.42, 1.2],
    [1.48, 0.84],
    [1.48, -1.95],
  ].map(([x, y]) => new Vector3(x, y, 0)),
);
const hook = new CatmullRomCurve3(
  [
    [-0.12, 1.51],
    [-0.08, 1.61],
    [0.07, 1.61],
    [0.12, 1.51],
    [0, 1.33],
    [0, 1.08],
  ].map(([x, y]) => new Vector3(x, y, 0)),
);
// Radial contact shadows move with the plinths and stay visible in reflections.
const shadow = `
varying vec2 vUv;
void main(){
 float radius=length(vUv-.5)*2.;
 gl_FragColor=vec4(.09,.045,.018,.68*(1.-smoothstep(.76,1.,radius)));
}`;
export function Display({ rotation }: { rotation: number }) {
  return (
    <>
      <mesh position-y={-2.243} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4.5, 4.5]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          fragmentShader={shadow}
          vertexShader="varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
        />
      </mesh>
      <mesh position-y={-2.1}>
        <cylinderGeometry args={[1.76, 1.76, 0.3, 96]} />
        <meshStandardMaterial color="#c9b295" roughness={0.46} />
      </mesh>
      <mesh position-y={-2.19}>
        <cylinderGeometry args={[1.77, 1.77, 0.08, 96]} />
        <meshStandardMaterial color="#503325" />
      </mesh>
      <mesh position-y={-2.13} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.765, 0.012, 6, 96]} />
        <meshBasicMaterial color="#ffe9ab" />
      </mesh>
      <mesh>
        <tubeGeometry args={[rail, 80, 0.031, 10, false]} />
        <meshStandardMaterial
          color="#c49652"
          metalness={0.55}
          roughness={0.28}
        />
      </mesh>
      <mesh>
        <tubeGeometry args={[hook, 32, 0.016, 8, false]} />
        <meshStandardMaterial color="#bf9861" metalness={0.5} roughness={0.3} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <group rotation-y={rotation}>
            <mesh
              position={[side * 0.285, 1.028, 0]}
              rotation-z={-side * 0.253}
            >
              <boxGeometry args={[0.61, 0.064, 0.066]} />
              <meshStandardMaterial color="#654028" />
            </mesh>
          </group>
          <mesh position={[side * 1.05, 2.21, 0.48]}>
            <cylinderGeometry args={[0.14, 0.14, 0.08, 32]} />
            <meshBasicMaterial color="#352820" />
          </mesh>
          <mesh position={[side * 1.05, 2.16, 0.48]}>
            <cylinderGeometry args={[0.096, 0.096, 0.025, 32]} />
            <meshBasicMaterial color="#fff8db" />
          </mesh>
        </group>
      ))}
    </>
  );
}
