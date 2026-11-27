/**
 * Generates an accurate SVG involute-like gear tooth path centered at (0, 0).
 * Pitch radius R_p = (module * teeth) / 2.
 */
export function buildGearPath(teeth: number, mod: number, holeRadius = 6): string {
  const rp = (mod * teeth) / 2;
  const addendum = mod * 0.85;
  const dedendum = mod * 1.05;
  const ra = rp + addendum;
  const rd = Math.max(holeRadius + 2, rp - dedendum);

  const step = (Math.PI * 2) / teeth;
  const parts: string[] = [];

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.28;
    const a3 = a0 + step * 0.52;
    const a4 = a0 + step * 0.64;
    const a5 = a0 + step * 0.84;

    const p0x = Math.cos(a0) * rd;
    const p0y = Math.sin(a0) * rd;
    const p1x = Math.cos(a1) * rd;
    const p1y = Math.sin(a1) * rd;
    const p2x = Math.cos(a2) * ra;
    const p2y = Math.sin(a2) * ra;
    const p3x = Math.cos(a3) * ra;
    const p3y = Math.sin(a3) * ra;
    const p4x = Math.cos(a4) * rd;
    const p4y = Math.sin(a4) * rd;
    const p5x = Math.cos(a5) * rd;
    const p5y = Math.sin(a5) * rd;

    if (i === 0) {
      parts.push(`M ${p0x.toFixed(2)} ${p0y.toFixed(2)}`);
    } else {
      parts.push(`L ${p0x.toFixed(2)} ${p0y.toFixed(2)}`);
    }
    parts.push(`L ${p1x.toFixed(2)} ${p1y.toFixed(2)}`);
    parts.push(`L ${p2x.toFixed(2)} ${p2y.toFixed(2)}`);
    parts.push(`L ${p3x.toFixed(2)} ${p3y.toFixed(2)}`);
    parts.push(`L ${p4x.toFixed(2)} ${p4y.toFixed(2)}`);
    parts.push(`L ${p5x.toFixed(2)} ${p5y.toFixed(2)}`);
  }
  parts.push('Z');

  if (holeRadius > 0) {
    parts.push(
      `M ${holeRadius} 0 A ${holeRadius} ${holeRadius} 0 1 0 ${-holeRadius} 0 A ${holeRadius} ${holeRadius} 0 1 0 ${holeRadius} 0 Z`
    );
  }

  return parts.join(' ');
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}
