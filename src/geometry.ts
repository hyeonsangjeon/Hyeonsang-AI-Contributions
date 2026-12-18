import { BufferAttribute, BufferGeometry } from 'three'

// Each strand is a strip with a length (u), a cross section (v), and an
// index (id). The same vertices are used for the wire and the glass face.
export function strips(count: number, steps: number) {
  const points = new Float32Array(count * (steps + 1) * 6)
  const triangles = new Uint16Array(count * steps * 6)
  let i = 0, j = 0
  for (let strand = 0; strand < count; strand++) {
    for (let step = 0; step <= steps; step++) {
      const a = i / 3
      for (const side of [0, 1]) {
        points[i++] = step / steps
        points[i++] = side
        points[i++] = strand / (count - 1)
      }
      if (step !== steps) {
        triangles[j++] = a
        triangles[j++] = a + 1
        triangles[j++] = a + 2
        triangles[j++] = a + 2
        triangles[j++] = a + 1
        triangles[j++] = a + 3
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(points, 3))
  geo.setIndex(new BufferAttribute(triangles, 1))
  return geo
}
