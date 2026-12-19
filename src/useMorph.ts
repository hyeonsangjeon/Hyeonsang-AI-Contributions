import { useEffect, useRef, useState } from 'react'
import { years } from './archive'

// Keep the ribbon geometry independent of how many records the archive contains.
const ribbonStrands = 66
const clamp = (value: number) => Math.max(0, Math.min(1, value))

export function useMorph(selectedYears: number[], paused: boolean) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const selection = useRef(new Float32Array(ribbonStrands))
  const hover = useRef(-1)
  const redraw = useRef(() => {})
  const [phase, setPhase] = useState<'home' | 'layers' | 'archive'>('home')

  function distance() {
    return track.current!.offsetHeight - canvas.current!.parentElement!.offsetHeight
  }
  function goTo(archive: boolean, instant = false) {
    window.scrollTo({ top: archive ? track.current!.offsetTop + distance() : 0,
      behavior: instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  function expand() {
    window.scrollTo({top: track.current!.offsetTop + distance()*.5, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  function highlight(index: number) {
    hover.current = index < 0 ? -1 : index / (years.length - 1)
    redraw.current()
  }
  useEffect(() => {
    // Only light strands near an actual record, even when several years are missing.
    const positions = selectedYears.map(year => years.indexOf(year) / (years.length - 1))
    for (let i = 0; i < ribbonStrands; i++) {
      const x = i / (ribbonStrands - 1)
      selection.current[i] = Math.min(...positions.map(p => Math.abs(p - x)))
    }
    redraw.current()
  }, [selectedYears])

  useEffect(() => {
    if (paused) return
    const el = root.current!, surface = canvas.current!
    const stage = surface.parentElement!
    const stack = stage.querySelector<HTMLElement>('.stack-image')!
    const mini = stage.querySelector<HTMLElement>('.mini-anchor')!
    const targets = new Float32Array(5*4)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let scene: ReturnType<typeof import('./scene').createScene>
    let frame = 0, stopped = false, phase = 0, time = 0, prev = -1
    const mobile = matchMedia('(max-width: 700px) and (pointer: coarse)')
    const pointer = [.5,0], target = [.5,0]
    function request() {
      if (!frame && !stopped && !document.hidden) frame = requestAnimationFrame(draw)
    }
    redraw.current = request
    function draw(now: number) {
      frame = 0
      const p = clamp((scrollY - track.current!.offsetTop) / distance())
      const ratio = reduced.matches ? Math.round(p*2)/2 : p
      // Only pace the idle wave. Scroll and timeline interactions stay immediate.
      if (mobile.matches && !reduced.matches && ratio < .38 && ratio === prev && now - time < 32) {
        request()
        return
      }
      const dt = Math.min(50, now - time)
      time = now
      if (ratio !== prev) {
        const home = 1 - clamp(ratio / .15)
        const layers = clamp((ratio-.24)/.12) * (1-clamp((ratio-.63)/.12))
        const end = clamp((ratio - .78) / .2)
        el.style.setProperty('--home', String(home))
        el.style.setProperty('--layers', String(layers))
        el.style.setProperty('--unfold',String(clamp((ratio-.1)/.21)))
        el.style.setProperty('--fold',String(1-clamp((ratio-.63)/.21)))
        el.style.setProperty('--end', String(end))
        el.style.setProperty('--progress', String(ratio))
        setPhase(ratio < .2 ? 'home' : ratio < .77 ? 'layers' : 'archive')
        prev = ratio
      }
      if (!scene || scrollY > track.current!.offsetTop + track.current!.offsetHeight) return
      if (!reduced.matches) {
        if (ratio < 1) phase += dt * .00056
        for (let i=0; i<2; i++) pointer[i] += (target[i]-pointer[i]) * (1-Math.exp(-dt/135))
      }
      scene.draw(ratio, phase, pointer, selection.current, hover.current, targets)
      if (ratio < .38 && !reduced.matches) request()
    }
    function resize() {
      const origin = stage.getBoundingClientRect()
      const thumb = mini.getBoundingClientRect()
      const scale = Math.min(thumb.width/stack.offsetWidth,thumb.height/stack.offsetHeight*1.1)
      const dx = thumb.x-origin.x+thumb.width/2-stack.offsetLeft-stack.offsetWidth/2
      const dy = thumb.y-origin.y+thumb.height/2-stack.offsetTop-stack.offsetHeight/2
      stack.style.setProperty('--dx',dx+'px')
      stack.style.setProperty('--dy',dy+'px')
      stack.style.setProperty('--mini-scale',String(scale))
      stack.style.setProperty('--mini-width',String(Math.min(1.95,thumb.width/stack.offsetWidth/scale)))
      stack.querySelectorAll<HTMLElement>('.plate-target').forEach((plate,i)=>{
        const width = Math.min(plate.offsetWidth*.68,plate.offsetHeight*2.44)
        targets.set([stack.offsetLeft+plate.offsetWidth/2,stack.offsetTop+plate.offsetTop+plate.offsetHeight/2,
          width*.7,Math.min(width*.29,plate.offsetHeight*.52)],i*4)
      })
      scene?.resize()
      request()
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || reduced.matches) return
      target[0] = event.clientX / surface.clientWidth
      target[1] = clamp(event.clientY / surface.clientHeight) - .5
    }
    const observer = new ResizeObserver(resize)
    observer.observe(surface)
    observer.observe(stack)
    observer.observe(mini)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', request)
    reduced.addEventListener('change', request)
    surface.addEventListener('webglcontextrestored', resize)
    request()
    import('./scene').then(({createScene}) => {
      if (stopped) return
      scene = createScene(surface, ribbonStrands)
      if (!scene) el.classList.add('no-gl')
      resize()
    })
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', request)
      reduced.removeEventListener('change', request)
      surface.removeEventListener('webglcontextrestored', resize)
      scene?.dispose()
    }
  }, [paused])
  return { root, canvas, track, phase, goTo, highlight, expand }
}
