import { CanvasTexture, SRGBColorSpace } from "three";

// ExtrudeGeometry uses local XY coordinates for the front and back faces.
// This map adds a fine knit, hanging folds and a double-stitched lower hem.
export function cotton() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  const pixels = ctx.createImageData(512, 512);
  for (let y = 0; y < 512; y++) {
    const t = y / 512;
    for (let x = 0; x < 512; x++) {
      const u = (x - 256) / 220;
      const drape = u * (1.0 - 0.11 * t) + 0.025 * Math.sin(6 * t + u * 3);
      const fold = Math.sin(23 * drape) + 0.52 * Math.sin(42 * drape + 1.3);
      const weight = 0.24 + 0.76 * Math.min(1, Math.abs(u) * 1.6 + t * 0.6);
      const knit = (((x + y) % 3) - 1) * 4;
      const value = 221 + fold * weight * 25 + knit - 18 * t;
      const i = 4 * (y * 512 + x);
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.strokeStyle = "#0004";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(256, 68, 63, 49, 0, 0, Math.PI);
  ctx.stroke();
  ctx.setLineDash([3, 2]);
  for (const y of [431, 436]) {
    ctx.beginPath();
    ctx.moveTo(115, y);
    ctx.lineTo(397, y);
    ctx.stroke();
  }
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  texture.repeat.set(220 / 512, 220 / 512);
  texture.offset.set(0.5, 0.5);
  return texture;
}
