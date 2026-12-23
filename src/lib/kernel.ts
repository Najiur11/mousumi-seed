import { BufferAttribute, Color, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ripple = (x: number, y: number, z: number) =>
  Math.sin(x * 5.1 + z * 3.3) * Math.sin(y * 4.3 + x * 2.1) * Math.cos(z * 4.7 + y * 1.9);

/** One maize kernel: broad and dented on top, flat faced, narrowing to a pale tip. */
export function kernelGeometry(detail: number) {
  const geometry = new SphereGeometry(1, detail, Math.round(detail * 0.75));
  const place = geometry.attributes.position as BufferAttribute;
  const colors = new Float32Array(place.count * 3);
  const v = new Vector3();
  const body = new Color('#d08a34');
  const crown = new Color('#e3ab58');
  const pale = new Color('#efe3c8');
  const color = new Color();

  for (let i = 0; i < place.count; i++) {
    v.fromBufferAttribute(place, i);
    const { x, y, z } = v;
    const tip = smooth(0.15, -1, y);
    const narrow = 1 - 0.46 * tip ** 1.5;
    const dent = 0.1 * Math.exp(-(x * x * 3 + z * z * 6)) * smooth(0.55, 1, y);
    const bump = 1 + 0.018 * ripple(x * 0.8, y * 0.8, z * 0.8) + 0.007 * ripple(x * 1.7 + 2, y * 1.7, z * 1.7);
    v.set(x * 0.86 * narrow * bump, (y * (y < 0 ? 1.02 : 0.94) - dent) * bump, z * (0.68 - 0.1 * tip) * bump);
    v.z += 0.06 * (1 - y * y); // one face is fuller than the other
    place.setXYZ(i, v.x, v.y, v.z);

    color.copy(body).lerp(crown, smooth(0.1, 1, y));
    color.lerp(pale, smooth(-0.38, -0.82, y + 0.09 * ripple(x * 3, 1, z * 3)));
    color.lerp(pale, 0.45 * Math.exp(-(x * x * 9 + (y + 0.3) ** 2 * 5)) * smooth(0.2, 0.7, z)); // the germ
    color.toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** simple: without the glossy skin, for the many small kernels on a phone. */
export function kernelMaterial(simple = false) {
  if (simple) return new MeshStandardMaterial({ vertexColors: true, roughness: 0.48, emissive: '#6b3a08', emissiveIntensity: 0.16 });
  return new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.56,
    clearcoat: 0.28,
    clearcoatRoughness: 0.34,
    // A little light passing through the kernel.
    emissive: '#6b3a08',
    emissiveIntensity: 0.16,
  });
}
