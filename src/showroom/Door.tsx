import { useMemo, type RefObject } from "react";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";
import { rooms } from "./collection";

function sign(destination: number) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#211e1a";
  ctx.fillRect(0, 0, 1024, 256);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2c593";
  ctx.font = "32px Arial";
  ctx.fillText("R O O M    0" + (destination + 1), 512, 73);
  ctx.font = "86px Georgia";
  ctx.fillStyle = "#fff6e3";
  ctx.fillText(rooms[destination].name, 512, 182);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  return map;
}
export function Door({
  destination,
  enter,
  panels,
}: {
  destination: number;
  enter: () => void;
  panels: RefObject<Group | null>;
}) {
  const map = useMemo(() => sign(destination), [destination]);
  return (
    <group
      position={[0, -0.33, -5.63]}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 6) enter();
      }}
    >
      <mesh>
        <boxGeometry args={[3.02, 3.84, 0.13]} />
        <meshBasicMaterial color={destination ? "#243653" : "#f1dfbb"} />
      </mesh>
      <mesh position={[0, 1.39, 0.17]}>
        <planeGeometry args={[2.88, 0.72]} />
        <meshBasicMaterial map={map} />
      </mesh>
      <group ref={panels}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.717, -0.45, 0.135]}>
            <mesh>
              <boxGeometry args={[1.425, 2.92, 0.12]} />
              <meshStandardMaterial
                color={destination ? "#39281e" : "#212639"}
              />
            </mesh>
            <mesh position={[-side * 0.58, 0, 0.12]}>
              <boxGeometry args={[0.045, 0.82, 0.07]} />
              <meshStandardMaterial color="#ecbd70" metalness={0.35} />
            </mesh>
            <mesh position={[side * 0.65, 0, 0.07]}>
              <boxGeometry args={[0.012, 2.85, 0.02]} />
              <meshBasicMaterial color="#dcbd8d" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
