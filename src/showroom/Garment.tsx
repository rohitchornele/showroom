import { DoubleSide, Color } from "three";
import type { Style } from "./collection";
import type { pattern } from "./textiles";

type Props = { style: Style; color: string; cut: ReturnType<typeof pattern> };
export default function Garment({ style, color, cut }: Props) {
  const trim = new Color(color).multiplyScalar(0.58);
  const cloth = (
    <meshStandardMaterial
      color={color}
      side={DoubleSide}
      roughness={style === "jacket" ? 0.58 : 0.94}
    />
  );
  const rib = <meshStandardMaterial color={trim} side={DoubleSide} />;
  return (
    <group>
      <mesh geometry={cut.torso}>{cloth}</mesh>
      <lineSegments geometry={cut.thread}>
        <lineBasicMaterial color={color} transparent opacity={0.72} />
      </lineSegments>
      <mesh geometry={cut.hem}>{rib}</mesh>
      <mesh geometry={cut.collar}>{rib}</mesh>
      {[-1, 1].map((side) => (
        <group key={side} scale-x={side}>
          <mesh geometry={cut.sleeve}>{cloth}</mesh>
          <mesh geometry={cut.cuff}>{rib}</mesh>
          {style === "polo" && (
            <mesh position={[0.132, 0.968, 0.182]} rotation-z={-0.52}>
              <boxGeometry args={[0.16, 0.277, 0.026]} />
              {rib}
            </mesh>
          )}
          {style === "jacket" && (
            <mesh position={[0.397, -0.27, 0.196]} rotation-z={-0.54}>
              <boxGeometry args={[0.044, 0.315, 0.024]} />
              {rib}
            </mesh>
          )}
        </group>
      ))}
      {style === "jacket" && (
        <group>
          <mesh position={[0, 0.155, 0.25]}>
            <boxGeometry args={[0.027, 1.59, 0.012]} />
            <meshStandardMaterial color="#b7a483" metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.875, 0.27]}>
            <boxGeometry args={[0.052, 0.114, 0.016]} />
            <meshStandardMaterial color="#d7bf91" />
          </mesh>
        </group>
      )}
      {style === "polo" && (
        <group>
          <mesh position={[0, 0.797, 0.17]}>
            <boxGeometry args={[0.086, 0.36, 0.014]} />
            {cloth}
          </mesh>
          {[0.7, 0.815, 0.93].map((y) => (
            <mesh key={y} position={[0, y, 0.191]}>
              <sphereGeometry args={[0.02, 10, 6]} />
              <meshStandardMaterial color="#dac9a7" />
            </mesh>
          ))}
        </group>
      )}
      <mesh position={[0.306, 0.54, 0.215]}>
        <boxGeometry args={[0.114, 0.031, 0.009]} />
        <meshStandardMaterial color="#d3ae76" />
      </mesh>
    </group>
  );
}
