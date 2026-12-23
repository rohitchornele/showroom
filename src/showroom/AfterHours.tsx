import { bayCount } from "./collection";

// Loaded only on entering the evening collection.
export default function AfterHours() {
  return (
    <group>
      {Array.from({ length: bayCount }, (_, i) => (
        <group key={i} rotation-y={((i + 0.5) * 2 * Math.PI) / bayCount}>
          <group position={[0, 0, -6.04]}>
            <mesh>
              <boxGeometry args={[0.26, 4.28, 0.1]} />
              <meshStandardMaterial color="#171e2e" metalness={0.35} />
            </mesh>
            <mesh position-z={0.06}>
              <boxGeometry args={[0.035, 3.8, 0.025]} />
              <meshBasicMaterial color="#b7efff" />
            </mesh>
          </group>
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} position-y={-2.235}>
        <ringGeometry args={[3.04, 3.062, 128]} />
        <meshBasicMaterial color="#8fb7cf" />
      </mesh>
    </group>
  );
}
