import { DoubleSide, Mesh, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderer } from 'three'
import { strips } from './geometry'
import vertexShader from './morph.vert?raw'
import fragmentShader from './morph.frag?raw'

export function createScene(canvas: HTMLCanvasElement, count: number) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true })
  if (!gl) return
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera()
  const geometry = strips(count, 180)
  const uniforms = {
    size: { value: [1,1] },
    pointer: { value: [.5,0] },
    progress: { value: 0 },
    targets: { value:new Float32Array(20) },
    phase: { value: 0 },
    selection: { value: new Float32Array(count) },
    hover: { value: -1 },
    count: { value: count },
    mobile: { value: 0 },
  }

  const materials = [1, 0].map(shadow => {
    const material = new ShaderMaterial({
      defines: { STRANDS: count },
      uniforms: { ...uniforms, shadow: { value: shadow } },
      vertexShader, fragmentShader, side: DoubleSide, transparent: true,
      depthWrite: false, depthTest: false,
    })
    material.forceSinglePass = true
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = -shadow
    scene.add(mesh)
    return material
  })

  return {
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(w, h, false)
      uniforms.size.value = [w,h]
      uniforms.mobile.value = w <= 700 ? 1 : 0
    },
    draw(progress: number, phase: number, pointer: number[], selected: Float32Array, hover: number, targets:Float32Array) {
      uniforms.progress.value = progress
      uniforms.phase.value = phase
      uniforms.pointer.value = pointer
      uniforms.selection.value.set(selected)
      uniforms.targets.value.set(targets)
      uniforms.hover.value = hover
      renderer.render(scene, camera)
    },
    dispose() {
      materials.forEach(material => material.dispose())
      geometry.dispose()
      renderer.dispose()
    },
  }
}
