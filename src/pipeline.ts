import {
  CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
  OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer,
  type BufferGeometry, type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import plateShader from './plate.frag?raw'
import { projects, type ProjectId } from './projects'

const vertexShader = `
  varying vec2 vUv;
  uniform float bend;
  void main(){
    vUv = uv;
    vec3 pos = position;
    pos.z += bend * (0.25-position.x*position.x);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
  }`
const shadowShader = `
  varying vec2 vUv;
  uniform float dark, selected, fade;
  void main(){
    vec2 uv = vUv;
    float foot = (1.-smoothstep(.0,.25,uv.x))*.29;
    float penumbra = (1.-uv.x)*(1.-uv.x)*.21;
    float a = (foot+penumbra)*smoothstep(0.,.18,uv.y)*(1.-smoothstep(.8,1.,uv.y));
    vec3 c = mix(vec3(.11,.12,.18),vec3(.86,.9,.99),dark);
    gl_FragColor = vec4(mix(c,vec3(1.,.28,0.),selected),a*fade*(1.-dark*.68+selected));
  }`
const metalShader = `
  varying vec3 N;
  varying vec3 P;
  uniform float selected;
  void main() {
    vec3 n = normalize(N);
    float v = .48+.34*n.y-.18*n.x-.16*n.z;
    v += .22*cos(n.x*9.+n.y*3.+P.y*4.+P.x*2.);
    v += .29*pow(.5+.5*cos(P.y*9.+P.x*6.+n.x*2.),6.);
    v += .32*pow(abs(n.y),12.)+.4*pow(1.-abs(n.z),6.);
    vec3 silver = vec3(.07,.08,.1) + v*.84;
    gl_FragColor=vec4(mix(silver,vec3(1.,.24,.03)+v*vec3(.2,.36,.12),selected),1.);
  }`
const lerp = (a:number,b:number,p:number) => a+(b-a)*p
function smooth(p:number) {
  const t = Math.max(0,Math.min(1,p))
  return t*t*(3-2*t)
}

// Small markings on the physical file and dial, not site text.
function decal(draw: (ctx: CanvasRenderingContext2D) => void) {
  const source = document.createElement('canvas')
  source.width = source.height = 512
  const ctx = source.getContext('2d')!
  ctx.strokeStyle = ctx.fillStyle = '#fff'
  draw(ctx)
  const material = new MeshBasicMaterial({ map: new CanvasTexture(source), transparent:true, depthWrite:false })
  const mesh = new Mesh(new PlaneGeometry(1,1),material)
  mesh.renderOrder = 110
  return mesh
}

function metal() {
  return new ShaderMaterial({
    uniforms: { selected: { value:0 } },
    vertexShader: `
      varying vec3 N;
      varying vec3 P;
      void main() {
        N = normalMatrix * normal;
        P = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:metalShader,
  })
}

function instrument() {
  const group = new Group()
  const silver = metal()
  const face = new MeshBasicMaterial({color:0x1c1d20})
  const cylinder = (radius:number, length:number, z:number, material:Material) => {
    const mesh = new Mesh(new CylinderGeometry(radius,radius,length,88),material)
    mesh.rotation.x = Math.PI/2
    mesh.position.z = z
    group.add(mesh)
  }
  cylinder(.44,.21,0,silver)
  cylinder(.405,.022,.108,face)
  const dial = decal(ctx => {
    ctx.translate(256,256)
    ctx.fillStyle = '#e9e9ea'
    ctx.beginPath()
    ctx.arc(0,0,250,0,Math.PI*2)
    ctx.stroke()
    ctx.rotate(-Math.PI*.75)
    for (let i=0;i<=54;i++) {
      ctx.fillRect(-2,-227,i%6===0?5:2,i%6===0?32:13)
      ctx.rotate(Math.PI/36)
    }
    ctx.rotate(-1.7)
    ctx.beginPath()
    ctx.moveTo(-11,30)
    ctx.lineTo(0,-195)
    ctx.lineTo(11,30)
    ctx.fill()
  })
  dial.position.z = .122
  dial.scale.setScalar(.8)
  group.add(dial)
  cylinder(.065,.06,.15,silver)
  const base = new Mesh(new RoundedBoxGeometry(.89,.095,.47,2,.024),silver)
  base.position.y = -.451
  group.add(base)
  group.rotation.set(.22,.48,0)
  return {group,silver}
}

function chart() {
  const group = new Group()
  const silver = metal()
  for (let i=0;i<5;i++) {
    const height = .19 + i*.187
    const bar = new Mesh(new RoundedBoxGeometry(.156,height,.215,2,.01), silver)
    bar.position.set((i-2)*.202, -.48+height/2,0)
    group.add(bar)
  }
  const base = new Mesh(new RoundedBoxGeometry(1.09,.07,.36,2,.018),silver)
  base.position.y = -.49
  group.add(base)
  group.rotation.set(.31,-.5,0)
  return {group,silver}
}

// Alternate assemblies: a small server rack, a cache stack, or a document tray.
function assembly(kind: 'server' | 'cache' | 'files') {
  const group = new Group()
  const silver = metal()
  const count = kind === 'files' ? 6 : 4
  for (let i=0;i<count;i++) {
    const layer = new Mesh(kind === 'cache' ? new CylinderGeometry(.39,.39,.16,64)
      : new RoundedBoxGeometry(.85,kind === 'server' ? .16 : .04,.61,2,.019), silver)
    layer.position.y=(i-(count-1)/2) * (kind==='files' ? .115 : .22)
    layer.rotation.y=kind==='files' ? i*.13 : 0
    group.add(layer)
  }
  group.rotation.set(.41,-.48,0)
  return {group,silver}
}

export function createPipeline(canvas: HTMLCanvasElement, id:ProjectId) {
  const gl = canvas.getContext('webgl2',{alpha:true, antialias:true})
  if (!gl) return null
  const renderer = new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene = new Scene()
  const camera = new OrthographicCamera(0,1,1,0,.1,5000)
  camera.position.z = 2000
  const plane = new PlaneGeometry(1,1,20)
  const dark = {value:1}, light = {value:0}, coverMix = {value:1}
  const dial = id==='masking-engine' || id==='finance-rag' ? assembly('server') :
    id==='foundry-iq' ? assembly('cache') : instrument()
  const bars = id==='sagemaker' ? assembly('server') :
    id==='hadoop' || id==='gdpval-realworks' ? chart() : assembly('files')
  const parts = projects[id].stack.split(' · ')
  const code = decal(ctx=>{
    const rows = id === 'gdpval-realworks' ? ['{',' model:', ' tasks:', ' ...', '}'] : ['{',...parts,'}']
    ctx.font = 'bold 48px monospace'
    rows.forEach((text,i)=>ctx.fillText(text,56,105+i*81,400))
  })
  const check = decal(ctx=>{
    if (id !== 'gdpval-realworks') {
      ctx.textAlign='center'
      ctx.font='bold 84px monospace'
      ctx.fillText(projects[id].steps[2].en[0],256,278,425)
      return
    }
    ctx.lineWidth=22
    ctx.lineJoin=ctx.lineCap='round'
    ctx.beginPath()
    ctx.moveTo(188,252)
    ctx.lineTo(234,300)
    ctx.lineTo(338,187)
    ctx.stroke()
  })
  scene.add(dial.group,bars.group,code,check)
  // One engraved pane for each stage on the cover; the same panes fan out
  // into the interactive pipeline as the reader scrolls.
  const etchings = projects[id].steps.map((step,i)=> {
    const face = decal(ctx=>{
      ctx.lineWidth=2
      ctx.font='600 31px monospace'
      ctx.fillText('0'+(i+1)+' / '+step.en[0],48,88,420)
      ctx.strokeRect(48,119,414,85)
      for(let r=1;r<=3;r++) ctx.fillRect(48,119+r*21,414,1)
      for(let c=1;c<5;c++) ctx.fillRect(48+c*83,119,1,85)
      for(let b=0;b<9;b++) {
        const h=28+b*13+Math.sin(b*2+i)*19
        ctx.fillRect(50+46*b,450-h,29,h)
      }
    })
    scene.add(face)
    return face
  })
  const beam = new Mesh(new PlaneGeometry(),new MeshBasicMaterial({color:0xffdeae,transparent:true,depthWrite:false}))
  beam.renderOrder=100
  scene.add(beam)
  const plates = Array.from({length: 55},(_,i)=>{
    const uniforms = { size:{value:new Vector2()}, index:{value:i},dark,light,coverMix,
      selected:{value:0},fade:{value:1},bend:{value:0} }
    function panel(fragmentShader:string) {
      const material = new ShaderMaterial({vertexShader, fragmentShader, uniforms,
        side:DoubleSide,transparent:true,depthWrite:false})
      material.forceSinglePass=true
      const mesh = new Mesh(plane,material)
      scene.add(mesh)
      return mesh
    }
    const fin = panel(plateShader), shadow = panel(shadowShader)
    fin.renderOrder = i+1
    shadow.material.uniforms={...uniforms,bend:{value:0}}
    shadow.renderOrder = -1
    return {fin,shadow,uniforms}
  })

  let w=0, h=0, current=2, progress=0, frame=0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let target=0, zoom=false
  function draw(p:number) {
    progress = p
    if (w!==canvas.clientWidth || h!==canvas.clientHeight) {
      w=canvas.clientWidth
      h=canvas.clientHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio,2))
      renderer.setSize(w,h,false)
      camera.right = w
      camera.top = h
      camera.updateProjectionMatrix()
    }
    const mobile = w<=700
    const scale = Math.min(w, h*1.65)
    const solo = zoom && mobile
    const slot = w*(mobile ? .18 : .1886)
    const size = solo ? Math.min(w*.6,h*.29) : Math.min(slot*(mobile ? .83 : zoom ? .89 : .74),h*(zoom ? .34 : .229))
    const middle = h*(zoom ? .62 : mobile ? .5 : .49)
    const morph = smooth((p-.08)/.79)
    const assemble = smooth((p-.58)/.3)
    const start = w/2-(solo ? current : 2)*slot
    const cover = 1-smooth(p/.58)
    coverMix.value = cover
    const interval = w*(mobile ? .178 : .103)
    const lift = h*(mobile ? .018 : .037)
    const origin = w*(mobile ? .5 : .708)
    const elevation = h*(mobile ? .445 : .593)
    beam.scale.set(Math.hypot(interval,lift)*4,1.8,1)
    beam.position.set(origin,elevation,60)
    beam.rotation.z=Math.atan2(lift,interval)
    beam.material.opacity=cover*.84
    for(const [i,obj] of [dial,bars].entries()) {
      obj.group.visible=assemble>0 && (!solo || current===i+3)
      obj.group.scale.setScalar(size*assemble)
      obj.group.position.set(start+(i+3)*slot,middle,0)
      obj.silver.uniforms.selected.value=Number(current===i+3)
    }

    // A continuous wave breaks into five cohorts. The last two form the dial and bars.
    plates.forEach(({fin,shadow,uniforms},i)=>{
      const t=i/(plates.length-1)
      const group=Math.floor(i/11), j=i%11
      const key = [10,5,6][group]
      const surviving = group===0 ? j>=7 : group===1 ? j%2===1 : group===2 && j>=3 && j<=9
      const pane = j===5
      const fade = (solo && group!==current ? 0 : surviving ? 1 : 1-assemble) * (pane?1:1-cover)
      if (j===key && group===0) code.visible=fade>0
      if (j===key && group===2) check.visible=fade>0
      fin.visible=shadow.visible=fade>0
      if (!fade) return
      const wave = Math.sin(t*2*Math.PI-.58)
      const peak = smooth((t-.08)/.35)
      const trough = smooth((t-.41)/.19)
      const rise = smooth((t-.59)/.42)
      const x = w*(.164+.9*t + .004*light.value*wave)
      const top = mobile ? h*(.625-.116*peak+.046*trough-.13*rise)
        : h*(.65-.25*peak+.06*trough-.37*rise)
      const bottom = mobile ? h*(.693-.063*peak+.023*trough-.082*rise)
        : h*(.695-.191*peak+.054*trough-.22*rise)
      const span = Math.min(mobile?w*.19:scale*.128,(bottom-top)*1.55)
      const turn = 1.01+.25*Math.sin(12*t-1.55)+light.value*.05
      const dx = group===0 ? .11*(8.5-j) : group===1 ? (j-5)*.083 : (j-6)*.112
      const centre = start+slot*group
      const angle = group===0 ? .59 : group===1 ? 1.06 : .95
      const wide = group===0 ? .72 : group===1 ? .6 : .58
      const high = group===0 ? .91 : group===1 ? .82 : j===6 ? 1.12 : .56
      const panelWidth = Math.min(interval*1.19,h*(mobile ? .105 : .205))*(1.1-group*.05)
      const pw = lerp(lerp(span,size*wide,morph),panelWidth,cover)
      const ph = lerp(lerp((bottom-top)*.91,size*high,morph),panelWidth*1.53,cover)
      const cx = lerp(lerp(x,centre+dx*size,morph),origin+interval*(group-2),cover)
      const cy = lerp(lerp(h-(top+bottom)/2 + scale*.004*light.value*wave,
        middle + size*(group===0?(j-8.5)*-.055:group===2 && j!==6?-.18:0),morph),
        elevation+lift*(group-2),cover)
      const ry = lerp(lerp(turn,angle,morph),-.8+light.value*.1,cover)
      const rx = lerp(lerp(.39*Math.cos(t*8.),group===2 || group===1 ? .26 : -.27,morph),.41,cover)
      fin.rotation.set(rx,ry,0)
      fin.position.set(cx,cy,i)
      fin.scale.set(pw,ph,1)
      uniforms.bend.value = pw*.245*(1-morph)*(1-cover)
      uniforms.size.value.set(pw,ph)
      const accent = group===current && j===key
      uniforms.selected.value=lerp(lerp(Number(i===38),Number(accent),smooth((morph-.12)/.48)),Number(group===2),cover)
      if(pane) {
        const face=etchings[group]
        face.rotation.copy(fin.rotation)
        face.position.copy(fin.position)
        face.scale.set(pw*.84,ph*.88,1)
        face.material.opacity=cover*.64
        face.visible=cover>0
      }
      uniforms.fade.value=fade
      // The shadow is sheared along the foot of each fin, then fades into the floor.
      const edge = Math.cos(ry)*pw
      const depth = Math.sin(ry)*Math.sin(rx)*pw
      const length = lerp(scale*.097,size*.24,morph)
      shadow.matrixAutoUpdate=false
      shadow.matrix.set(
        length,edge,0,cx + length/2,
        -length*.45,depth,0,cy-ph*.5*Math.cos(rx)-length*.225,
        0,0,1,-200,
        0,0,0,1)
      shadow.matrixWorldNeedsUpdate=true
      if ((group===0||group===2) && j===key) {
        const mark = group===0?code:check
        mark.visible=assemble>0
        mark.material.opacity=assemble
        mark.rotation.copy(fin.rotation)
        mark.position.copy(fin.position)
        mark.position.z+=1
        if (group===2) mark.position.y+=ph*.29
        mark.scale.setScalar(pw)
      }
    })
    renderer.render(scene,camera)
  }
  function move(e:PointerEvent) {
    if (progress>=.9 || reduced.matches || e.pointerType!=='mouse') return
    target=e.clientX/w-.5
    if (!frame) frame=requestAnimationFrame(shift)
  }
  function shift() {
    light.value+=.14*(target-light.value)
    draw(progress)
    frame=Math.abs(target-light.value)>.002 ? requestAnimationFrame(shift) : 0
  }
  function restore() { draw(progress) }
  window.addEventListener('pointermove',move)
  canvas.addEventListener('webglcontextrestored',restore)
  return {
    draw,
    zoom(value:boolean) { zoom=value; draw(progress) },
    select(index:number) { current=index; draw(progress) },
    dispose() {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove',move)
      canvas.removeEventListener('webglcontextrestored',restore)
      const resources = new Set<Material|BufferGeometry>()
      scene.traverse(object=>{
        if (object instanceof Mesh) {
          resources.add(object.geometry)
          resources.add(object.material)
        }
      })
      code.material.map?.dispose()
      check.material.map?.dispose()
      etchings.forEach(face=>face.material.map?.dispose())
      resources.forEach(resource=>resource.dispose())
      renderer.dispose()
    }
  }
}
