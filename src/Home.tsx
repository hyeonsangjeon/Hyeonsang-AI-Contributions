import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { profile, softwareProjects } from './archive'
import { layers, skills, type Mode, type Skill } from './skills'
import { projectPath, projectPeriod, projects } from './projects'

const highlights = ['GDPval','SageMaker','Hadoop'] as const
const showcase = ['Deblurring','Java','Hadoop','SageMaker','Foundry IQ'] as const
const modes: Mode[] = ['Layers','Journey','Network']

type Props = {
  en: boolean
  phase: 'home' | 'layers' | 'archive'
  active: number
  setActive: (index:number) => void
  children: ReactNode
  all: () => void
  expand: () => void
  research: () => void
  choose: (mode:Mode, skill:Skill) => void
}

export function Home({en, phase, children, all, expand, research, choose, active, setActive}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof import('./skillScene').createSkillScene>>(undefined)
  const expanded = phase === 'layers'
  const heading = en ? 'Selected projects' : '대표 프로젝트'
  const map = en ? 'Skills' : '기술 지도'
  const allLink = <button onClick={all}>{en ? 'View all' : '전체 보기'} <ArrowUpRight/></button>

  useLayoutEffect(() => {
    let stopped = false
    import('./skillScene').then(({createSkillScene}) => {
      if (!stopped) scene.current = createSkillScene(canvas.current!)
    })
    return () => {
      stopped = true
      scene.current?.dispose()
    }
  }, [])
  useLayoutEffect(() => {scene.current?.update()},[active])

  function tabs(mini: boolean) {
    return <div className="home-modes">
      {modes.map(mode => mini && mode==='Layers'
        ? <button key={mode} onClick={expand}>{mode}</button>
        : <a key={mode} href="skills/" onClick={() => choose(mode,showcase[active])}>{mode}</a>)}
    </div>
  }
  return <>
    <div className="intro" inert={phase!=='home'}>
      {children}
      <section className="home-preview">
        <div className="featured">
          <div className="recent-heading"><h2>{heading}</h2>{allLink}</div>
          {highlights.map((key,i) => {
            const {project,source,year} = skills[key].entry
            return <a key={key} className="featured-link" href={projectPath(project!)}>
              <span>0{i+1}</span>
              <i aria-hidden className={'miniature ' + key}><i/><i/><i/></i>
              <strong>{projects[project!].name.join(' ')}</strong>
              <small>{source} · {projectPeriod(project,year)}</small>
              <ArrowUpRight/>
            </a>
          })}
        </div>
        <div className="mini-map">
          <h2><a href="skills/" onClick={()=>choose('Layers',showcase[active])}>{map}<ArrowUpRight/></a></h2>
          <div className="mini-levels">
            <button className="mini-anchor" aria-label={en?'Expand layers':'레이어 펼치기'} onClick={expand}/>
            {layers.map(({name},i) => <button key={name} style={{gridRow:5-i}} data-active={active===i}
              onPointerEnter={()=>setActive(i)} onFocus={()=>setActive(i)}
              onClick={()=>{setActive(i);expand()}}>{name}</button>)}
          </div>
          {tabs(true)}
        </div>
      </section>
    </div>
    <section className="home-stack" data-layer={active} inert={!expanded} aria-label={map}>
      <div className="stack-image">
        <canvas ref={canvas} aria-hidden />
        {layers.map(({name},i) => <button className="plate-target" key={name} style={{gridRow:5-i}}
          aria-label={name} aria-pressed={active===i} onFocus={()=>setActive(i)}
          onPointerEnter={()=>setActive(i)} onClick={()=>setActive(i)} />)}
      </div>
      <div className="layer-bio">
        <h2>Hyeonsang<br/>Jeon<sup>*</sup></h2>
        <p>Senior Solution Engineer<br/>Microsoft, Global Black Belt,<br/>AI Apps team</p>
        <div className="contacts">
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight/></a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight/></a>
        </div>
        <a href="skills/" className="layer-more" onClick={()=>choose('Layers',showcase[active])}>{map} <ArrowUpRight/></a>
        {tabs(false)}
      </div>
      <div className="layer-index">
        <div className="recent-heading"><h2>{heading}</h2>{allLink}</div>
        {showcase.map((key,i) => {
          const {year,source,project} = skills[key].entry
          const props = {className:'layer-link', 'data-active':active===i, style:{gridRow:5-i},
            onPointerEnter:()=>setActive(i),onFocus:()=>setActive(i)}
          if (layers[i].name === 'Software') {
            return <a key={key} href="skills/#software" {...props} onClick={()=>choose('Layers',key)}>
              <span>0{i+1}　Software</span>
              <strong>{en ? softwareProjects.length+' projects' : '개발 프로젝트 '+softwareProjects.length+'건'} <ArrowUpRight/></strong>
              <small>{source} · {softwareProjects[0].year}–{softwareProjects.at(-1)!.year}</small>
            </a>
          }
          const content = <>
            <span>0{i+1}　{layers[i].name}</span>
            <strong>{project ? projects[project].name.join(' ') : 'Image Deblurring'} <ArrowUpRight/></strong>
            <small>{source} · {projectPeriod(project,year)}</small>
          </>
          return project ? <a key={key} href={projectPath(project)} {...props}>{content}</a>
            : <button key={key} {...props} onClick={research}>{content}</button>
        })}
      </div>
    </section>
  </>
}
