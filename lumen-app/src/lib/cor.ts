// Conversões de cor usadas na análise local e na simulação de temperatura.

// Aproximação clássica de Tanner Helland: temperatura de cor (K) -> RGB.
export function kelvinParaRgb(kelvin: number): { r: number; g: number; b: number } {
  const t = Math.min(6600 * 10, Math.max(1000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;

  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }

  const limitar = (v: number) => Math.round(Math.min(255, Math.max(0, v)));
  return { r: limitar(r), g: limitar(g), b: limitar(b) };
}

export function rgbParaHex(r: number, g: number, b: number): string {
  const h = (v: number) => v.toString(16).padStart(2, "0").toUpperCase();
  return `#${h(r)}${h(g)}${h(b)}`;
}
