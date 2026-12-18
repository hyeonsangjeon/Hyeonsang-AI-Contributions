import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, EdgesGeometry, Euler,
  Group, Line, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, Quaternion,
  Scene, ShaderMaterial, SphereGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { edges, layers, milestones, nodes, ribbonHeight, type Skill } from './skills'
import fragmentShader from './skillGlass.frag?raw'
import plate from './skillFin.frag?raw'

const vertexShader = `
  varying vec3 n, local, point;
  void main() {
    n = normalMatrix * normal;
    local = position;
    point = (modelMatrix * vec4(position,1.)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`
const planeVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`
const angle = Math.PI / 4

export function createSkillScene(canvas: HTMLCanvasElement) {
  const body = canvas.parentElement!, map = body.parentElement!
  const home = body.classList.contains('stack-image')
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true})
  if (!gl) {
    map.classList.add('no-gl')
    return
  }
  const renderer = new WebGLRenderer({canvas, context:gl, alpha:true, antialias:true})
  const scene = new Scene()
  const camera = new OrthographicCamera(0,1,0,-1,.1,5000)
  camera.position.z = 2000
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pointer = new Vector2()
  const block = new RoundedBoxGeometry(1,1,1,2,.035)
  const cylinder = new CylinderGeometry(.5,.5,1,24)
  const dome = new SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2)
  const plane = new PlaneGeometry()
  const cube = new BoxGeometry()
  const outline = new EdgesGeometry(cube)
  const trim = (color: number, opacity: number) => new LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})
  const white = trim(0xffffff,.88), grey = trim(0x405461,.6), gold = trim(0xff9d37,1)
  const wireColor = new MeshBasicMaterial({color:0xdde2ed,transparent:true,opacity:.57,depthWrite:false})
  const filament = new MeshBasicMaterial({color:0xff6708,transparent:true,opacity:.94,depthWrite:false})
  const glass = (amber = 0, night = 0, metal = 0) => new ShaderMaterial({
    uniforms:{pointer:{value:pointer}, amber:{value:amber}, night:{value:night}, metal:{value:metal}},
    vertexShader, fragmentShader, transparent:true, depthWrite:false,
  })
  const clear = glass(), orange = glass(1), steel = glass(0,0,1), smoke = glass(0,1), ember = glass(1,1)
  const shadow = new ShaderMaterial({
    vertexShader:planeVertex, transparent:true, depthWrite:false,
    fragmentShader:`varying vec2 vUv;
      void main() {
        vec2 p = abs(vUv-.5);
        float d = max(p.x,p.y)+.1*min(p.x,p.y);
        gl_FragColor=vec4(.06,.1,.14,.29*(1.-smoothstep(.12,.49,d)));
      }`
  })
  const finMaterials = Array.from({length: home ? 0 : 156}, (_,index) => new ShaderMaterial({
    uniforms:{size:{value:[1,1]}, selected:{value:0}, index:{value:index}, light:{value:pointer}, fade:{value:1}},
    vertexShader:planeVertex, fragmentShader:plate, side:DoubleSide, transparent:true, depthWrite:false,
  }))

  // Every layout uses the same set of moving glass pieces. Labels and hit
  // targets are HTML; their measured centers are also the scene coordinates.
  const parts = Array.from({length: home ? layers.length : finMaterials.length}, () => {
    const object = new Group()
    const core = new Mesh<BufferGeometry, ShaderMaterial>(block,clear)
    const extras = new Group()
    object.add(core,extras)
    scene.add(object)
    return {object,core,extras, start:new Vector3(), end:new Vector3(), from:new Quaternion(), to:new Quaternion(),
      size:new Vector3(), target:new Vector3()}
  })
  const wires = new Group()
  scene.add(wires)
  function clearWires() {
    for (const wire of wires.children) (wire as Mesh).geometry.dispose()
    wires.clear()
  }
  function center(el: Element) {
    if (home && el instanceof HTMLElement) return new Vector3(el.offsetLeft+el.offsetWidth/2,-el.offsetTop-el.offsetHeight/2,0)
    const rect = el.getBoundingClientRect(), origin = canvas.getBoundingClientRect()
    return new Vector3(rect.x-origin.x+rect.width/2,origin.y-rect.y-rect.height/2,0)
  }
  function piece(i: number, point: Vector3, rotation: Euler, size: Vector3, material: ShaderMaterial) {
    const part = parts[i]
    part.end.copy(point)
    part.to.setFromEuler(rotation)
    part.target.copy(size)
    part.core.material = material
    part.core.geometry = block
    part.core.renderOrder = 10
    return part
  }
  function shade(group: Group, w: number, y: number, z=0, x=0) {
    const mesh = new Mesh(plane,shadow)
    mesh.position.set(x,y,z)
    mesh.scale.set(w,w,1)
    mesh.rotation.x = -Math.PI/2
    mesh.renderOrder = -1
    group.add(mesh)
  }

  function stack(active: number) {
    const plates = body.querySelectorAll<HTMLElement>('.plate-target')
    plates.forEach((el,i) => {
      const selected = i === active, tint = selected ? orange : clear
      const w = Math.min(el.offsetWidth*.68,el.offsetHeight*2.44) * (selected ? 1.025 : .985)
      const pitch = Math.min(.42, Math.asin(Math.min(.8,.74*el.offsetHeight / w)))
      const pos = center(el)
      pos.z = i*400-800
      const part = piece(i, pos, new Euler(pitch,angle,0), new Vector3(w,w*.05,w),tint)
      const group = part.extras
      const order = i*10
      part.core.renderOrder = order+1
      function box(x:number,y:number,z:number,a:number,b:number,c:number,material=steel,geometry:BufferGeometry=block) {
        const m = new Mesh(geometry,material)
        m.scale.set(a,b,c)
        m.position.set(x,y,z)
        m.renderOrder = order+4
        group.add(m)
        return m
      }
      function frame(m: Mesh, color=white) {
        const line = new LineSegments(outline,color)
        line.renderOrder = order+6
        m.add(line)
      }
      function path(points: number[][], color=grey) {
        const points3 = points.map(([x,z,y])=>new Vector3(x,y ?? .029,z))
        const line = new Line(new BufferGeometry().setFromPoints(points3),color)
        line.renderOrder = order+3
        group.add(line)
      }
      if (i === 0) shade(group,1.45,-.17)
      for (const level of [-.025,.025]) {
        path([[-.48,-.48,level],[.48,-.48,level],[.48,.48,level],[-.48,.48,level],[-.48,-.48,level]],level>0 ? white : selected ? gold : grey)
      }
      for (const x of [-.439,.439]) for (const z of [-.439,.439]) {
        box(x,.037,z,.044,.027,.044,steel,cylinder)
        box(x,.052,z,.019,.004,.019,clear,cylinder)
      }
      if (i === 0) {
        for (let r=-2;r<=2;r++) for(let c=-2;c<=2;c++) {
          box(r*.15,.028,c*.15,.113,.09,.113,clear,dome)
        }
      } else if (i === 1) {
        for (let j=-3;j<=3;j++) {
          const k = j*.036
          path([[-.31,k+.26],[-.15,k+.26],[-.05,k+.16],[.13+k,k+.16],[.23+k,.06+k],[.23+k,-.3]])
          path([[-.33,-.22+k],[-.18+k,-.22+k],[-.18+k,-.04+k],[.38,-.04+k]])
        }
        for (const x of [-.32,.29]) for (const z of [-.25,.26]) {
          frame(box(x,.048,z,.155,.046,.115))
        }
      } else if (i === 2) {
        for (let j=-4;j<=4;j++) {
          path([[-.485,j*.1],[.485,j*.1]],selected ? gold : grey)
          path([[j*.1,-.485],[j*.1,.485]],selected ? gold : grey)
        }
        for (const x of [-.26,0,.26]) for(const z of [-.25,0,.25]) {
          const h = x === 0 ? .16 : .105
          frame(box(x,.026+h/2,z,.174,h,.13,clear))
          shade(group,.31,.026,z,x)
        }
      } else if (i === 3) {
        shade(group,.88,.03)
        frame(box(0,.085,0,.43,.102,.43,steel))
        frame(box(0,.143,0,.385,.017,.385,tint))
        for (const k of [-1,1]) for(let j=-7;j<=7;j++) {
          box(.243*k,.068,j*.026,.066,.08,.013)
          box(j*.026,.068,.243*k,.013,.08,.066)
        }
      } else {
        for (const [x,z] of [[0,0],[-.29,-.23],[.24,-.26],[-.26,.16],[.02,.34],[.34,.055]]) {
          path([[0,0,.09],[x,z,.09]])
          frame(box(x,.1,z,.137,.145,.137,tint))
          shade(group,.27,.025,z,x)
        }
      }
    })
  }

  function network(skill: Skill) {
    const positions = new Map<Skill,Vector3>()
    nodes.forEach((key,i) => {
      const el = body.querySelector<HTMLElement>('[data-node="'+key+'"]')!
      const size = el.offsetWidth*.73
      const pos = center(el)
      positions.set(key,pos)
      if (el.matches(':disabled')) return
      const selected = key === skill
      const part = piece(i,pos,new Euler(.43,.58+i*.075,0),new Vector3(size,size,size),selected ? ember : smoke)
      const rim = new LineSegments(outline,selected ? gold : white)
      rim.renderOrder = 11
      part.extras.add(rim)
      const inner = new Mesh(block,selected ? orange : steel)
      inner.scale.setScalar(selected ? .35 : .19)
      inner.renderOrder = 9
      part.extras.add(inner)
    })
    for (const pair of edges) {
      const [a,b] = pair.map(key=>positions.get(key)!)
      const selected = pair.includes(skill)
      if (!selected && map.dataset.focus === 'true') continue
      const bend = Math.min(46,a.distanceTo(b)*.17)
      const mid = a.clone().lerp(b,.5)
      mid.y += a.y > b.y ? -bend : bend
      const curve = new CatmullRomCurve3([a,mid,b])
      const wire = new Mesh(new TubeGeometry(curve,36,selected ? 1.45 : .66,5,false),selected ? filament : wireColor)
      wire.renderOrder = 1
      wires.add(wire)
    }
  }

  function journey(stop: number) {
    const stage = body.querySelector<HTMLElement>('.map-stage')!
    const middle = center(stage), w = stage.offsetWidth, h = stage.offsetHeight
    const mobile = w < 720
    const count = mobile ? 39 : finMaterials.length/2
    const track: Vector3[] = []
    for (let i=0;i<count*2;i++) {
      const j = i%count, t = (j+.5)/count
      const front = i<count, twist = Math.sin(t*12.3-1.1)
      const y = ribbonHeight(t,front)-.5
      const point = new Vector3(middle.x+(t-.5)*w,middle.y+y*h,front ? 5 : -5)
      const width = w/count*1.25, height = h*(.09+.10*t+.075*Math.sin(17*t+1.4)*Math.sqrt(t))*(front ? 1.16 : 1)
      const selected = j === Math.floor((stop+.5)*count/milestones.length) && front
      const m = finMaterials[i]
      m.uniforms.size.value = [width,height]
      m.uniforms.selected.value = Number(selected)
      m.uniforms.fade.value = front ? 1 : .8
      const part = piece(i,point,new Euler(.2*twist,.28,-.13+.1*Math.sin(t*15)),new Vector3(width,height,1),m)
      part.core.geometry = plane
      part.core.renderOrder = front ? 3 : 1
      if (front) track.push(point)
      if (selected) activePiece = i
    }
    const ribbon = new Mesh(new TubeGeometry(new CatmullRomCurve3(track),120,mobile?2:4,10,false),filament)
    ribbon.renderOrder = 2
    wires.add(ribbon)
  }
  let frame = 0, start = 0, lastView = '', activePiece = 0
  function draw(now: number) {
    frame = 0
    const progress = reduced.matches ? 1 : Math.min(1,Math.max(0,(now-start)/710))
    const t = progress*progress*(3-2*progress)
    for (const part of parts) {
      const {object,core,extras} = part
      object.position.lerpVectors(part.start,part.end,t)
      object.quaternion.slerpQuaternions(part.from,part.to,t)
      core.scale.lerpVectors(part.size,part.target,t)
      object.visible = core.scale.x > .1
      extras.visible = t>.65
      if (extras.visible) extras.scale.setScalar(part.target.x * Math.min(1,(t-.65)/.35))
    }
    wires.visible = t>.7
    renderer.render(scene,camera)
    if (progress<1) frame = requestAnimationFrame(draw)
  }
  function update() {
    if (!body.isConnected) return
    cancelAnimationFrame(frame)
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (camera.right !== w || camera.bottom !== -h) {
      renderer.setPixelRatio(Math.min(devicePixelRatio,2))
      renderer.setSize(w,h,false)
    }
    camera.right = w
    camera.bottom = -h
    camera.updateProjectionMatrix()
    clearWires()
    for (const part of parts) {
      part.start.copy(part.object.position)
      part.from.copy(part.object.quaternion)
      part.size.copy(part.core.scale)
      part.target.setScalar(0)
      part.extras.traverse(o=>{ if(o instanceof Line && o.geometry!==outline) o.geometry.dispose() })
      part.extras.clear()
    }
    const previous = activePiece
    if (home || map.classList.contains('Layers')) {
      activePiece = Number(map.dataset.layer)
      stack(activePiece)
    } else if (map.classList.contains('Network')) {
      const skill = map.dataset.skill as Skill
      activePiece = nodes.indexOf(skill)
      network(skill)
    } else journey(Number(map.dataset.stop))
    // Preserve the highlighted piece across layouts, even when it changes index.
    const changing = lastView && lastView !== map.className
    if (changing) {
      const a = parts[previous], b = parts[activePiece]
      ;[a.start,b.start] = [b.start,a.start]
      ;[a.from,b.from] = [b.from,a.from]
      ;[a.size,b.size] = [b.size,a.size]
    }
    // Newly split pieces peel away from the previous formation.
    const visible = parts.filter(p => p.size.x>.1)
    parts.forEach((part,i) => {
      if (part.size.x <= .1 && visible.length) part.start.copy(visible[i%visible.length].start)
    })
    start = performance.now() - (changing ? 0 : 710)
    lastView = map.className
    draw(performance.now())
  }
  function move(e: PointerEvent) {
    if (reduced.matches || e.pointerType !== 'mouse') return
    pointer.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(() => {
    if (camera.right !== canvas.clientWidth || camera.bottom !== -canvas.clientHeight) update()
  })
  observer.observe(canvas)
  body.addEventListener('pointermove',move)
  canvas.addEventListener('webglcontextrestored',update)
  update()
  return {
    update,
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      body.removeEventListener('pointermove',move)
      canvas.removeEventListener('webglcontextrestored',update)
      clearWires()
      scene.traverse(o=>{ if (o instanceof Line && o.geometry !== outline) o.geometry.dispose() })
      for (const resource of [block,cylinder,dome,plane,cube,outline,white,grey,gold,wireColor,filament,clear,orange,steel,smoke,ember,shadow,...finMaterials]) resource.dispose()
      renderer.dispose()
    }
  }
}
