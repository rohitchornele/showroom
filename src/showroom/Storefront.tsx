import { useEffect, useMemo, type RefObject } from "react";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";

function fascia() {
  const canvas = document.createElement("canvas");
  canvas.width = 1536;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const paint = ctx.createLinearGradient(0, 0, 0, 256);
  paint.addColorStop(0, "#201c19");
  paint.addColorStop(0.6, "#392f28");
  paint.addColorStop(1, "#181410");
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 1536, 256);
  ctx.fillStyle = "#e0bc87";
  ctx.fillRect(0, 248, 1536, 3);
  ctx.fillStyle = "#fff1d9";
  ctx.textAlign = "center";
  ctx.font = "142px Georgia";
  ctx.shadowColor = "#e3b277";
  ctx.shadowBlur = 14;
  ctx.fillText("V O R É N", 768, 171);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export default function Storefront({
  frame,
  leaves,
}: {
  frame: RefObject<Group | null>;
  leaves: RefObject<Group | null>;
}) {
  const map = useMemo(() => fascia(), []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group ref={frame}>
      <mesh position-y={1.81}>
        <boxGeometry args={[32, 1, 0.12]} />
        <meshBasicMaterial color="#261f1b" />
      </mesh>
      <mesh position={[0, 1.81, 0.068]}>
        <planeGeometry args={[6, 1]} />
        <meshBasicMaterial map={map} />
      </mesh>
      <mesh position-y={1.3}>
        <boxGeometry args={[32, 0.03, 0.15]} />
        <meshBasicMaterial color="#ffebbf" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} scale-x={side}>
          <mesh position={[5.45, -0.47, 0]}>
            <boxGeometry args={[8, 3.53, 0.12]} />
            <meshStandardMaterial color="#453932" />
          </mesh>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} position={[1.58 + i * 0.19, -0.47, 0.09]}>
              <boxGeometry args={[0.09, 3.53, 0.13]} />
              <meshStandardMaterial color="#936c49" />
            </mesh>
          ))}
          <mesh position={[1.46, -0.47, 0.12]}>
            <boxGeometry args={[0.055, 3.53, 0.12]} />
            <meshBasicMaterial color="#c9ae81" />
          </mesh>
        </group>
      ))}
      <group ref={leaves}>
        {[-1, 1].map((side) => (
          <group key={side} scale-x={side}>
            <mesh position={[0, -0.47, 0.19]}>
              <planeGeometry args={[1.45, 3.52]} />
              <meshBasicMaterial
                transparent
                opacity={0.31}
                color="#322b25"
                depthWrite={false}
              />
            </mesh>
            <mesh position={[-0.71, -0.47, 0.2]}>
              <boxGeometry args={[0.036, 3.52, 0.07]} />
              <meshStandardMaterial color="#7a5633" />
            </mesh>
            <mesh position={[-0.55, -0.47, 0.29]}>
              <cylinderGeometry args={[0.024, 0.024, 1.05, 16]} />
              <meshStandardMaterial color="#d4aa6b" metalness={0.35} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
