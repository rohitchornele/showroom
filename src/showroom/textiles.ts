import { BufferGeometry, Vector3 } from "three";
import type { Style } from "./collection";

const { sin, cos, abs, PI } = Math;
// Each section is a closed ring. Sharing vertices across the seam keeps
// normals continuous without duplicating the front and back panels.
function surface(
  rows: number,
  cols: number,
  sample: (a: number, t: number) => Vector3,
) {
  const points: Vector3[] = [],
    indices: number[] = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < cols; i++) {
      points.push(sample((2 * PI * i) / cols, j / rows));
      if (j === rows) continue;
      const k = j * cols + i,
        l = j * cols + ((i + 1) % cols);
      indices.push(k, k + cols, l, l, k + cols, l + cols);
    }
  }
  const mesh = new BufferGeometry().setFromPoints(points);
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}
export function bodyPoint(style: Style, a: number, t: number) {
  const heavy = style === "jacket";
  const u = sin(a),
    front = cos(a),
    side = abs(u);
  const drop = Math.max(0, 1 - (side * side) / 0.105);
  const neck = drop * (front > 0 ? 0.185 : 0.045);
  const shoulder = 1.1 - 0.155 * side ** 1.45 - neck;
  const width =
    (heavy ? 0.675 : 0.625) -
    0.036 * sin(t * PI) +
    (heavy ? -0.073 * Math.max(0, 10 * t - 9) : 0.014 * t);
  const y =
    shoulder * (1 - t) -
    (heavy ? 0.62 : 0.73) * t +
    0.011 * sin(u * 10 + 0.6) * t * t;
  const folds =
    0.026 * sin(u * 14 + 2 * t) +
    0.016 * sin(25 * u - 1.6 * t) +
    0.008 * cos(39 * u + t * 4);
  const depth =
    (heavy ? 0.22 : 0.154) +
    folds * (0.45 + t) * (0.3 + side) +
    0.016 * sin(24 * t - 6 * side) * side;
  return new Vector3(width * u, y, depth * front);
}
export function pattern(style: Style) {
  const long = style === "jacket";
  function sleevePoint(a: number, t: number) {
    const outer = sin(a);
    const radius = (long ? 0.196 : 0.177) - (long ? 0.071 : 0.01) * t;
    const cap = Math.max(0, 1 - t * (long ? 8 : 4)) ** 2;
    const x =
      0.525 -
      0.115 * cap +
      (long ? 0.345 : 0.36) * t +
      outer * radius * (long ? 1 : 0.86);
    const y =
      0.816 +
      0.081 * (1 - t) -
      (long ? 1.47 : 0.53) * t +
      outer * (long ? 0.055 : 0.105);
    const crease =
      0.014 * sin(23 * t + outer * 4) + 0.009 * cos(34 * t - outer * 2);
    return new Vector3(
      x,
      y,
      cos(a) * (1 - 0.85 * cap) * (0.138 + crease - (long ? 0.038 : 0) * t),
    );
  }
  // Two rows of topstitching follow the hem, including its uneven drape.
  const thread: Vector3[] = [];
  for (const row of [0.006, 0.014]) {
    for (let i = 0; i < 100; i++) {
      for (const end of [0, 0.65]) {
        const angle = ((i + end) * 2 * PI) / 100;
        const point = bodyPoint(style, angle, 1 - row);
        point.z += 0.007 * cos(angle);
        point.x += 0.009 * sin(angle);
        thread.push(point);
      }
    }
  }
  return {
    thread: new BufferGeometry().setFromPoints(thread),
    torso: surface(36, 96, (a, t) => bodyPoint(style, a, t)),
    sleeve: surface(long ? 36 : 16, 32, sleevePoint),
    cuff: surface(4, 32, (a, t) =>
      sleevePoint(a, 1 + t * (long ? 0.088 : 0.07)).add(
        new Vector3(0.004 * sin(a), 0, 0.005 * cos(a)),
      ),
    ),
    hem: surface(4, 96, (a, t) =>
      bodyPoint(style, a, 1 - (long ? 0.055 : 0.019) * t).multiplyScalar(1.007),
    ),
    collar: surface(6, 64, (a, t) => {
      const front = Math.max(0, cos(a));
      return new Vector3(
        (0.223 - 0.028 * t) * sin(a),
        1.072 - 0.175 * front ** 2 + t * (long ? 0.105 : 0.048),
        0.166 * cos(a),
      );
    }),
  };
}
