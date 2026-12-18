import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Focus, Layers, Network, RotateCcw, Route } from 'lucide-react'
import { edges, layers, milestones, nodes, ribbonHeight, skills, softwareSkills, type Selection, type Skill } from './skills'
import { softwareProjects } from './archive'
import { projectPath } from './projects'

const views = {Layers, Journey:Route, Network}
type Props = {
  children: ReactNode, en: boolean, selection: Selection,
  select: (value: Selection) => void, openRecord: () => void, openSoftware: () => void
}

export default function SkillMap({children, en, selection, select, openRecord, openSoftware}: Props) {
  const surface = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof import('./skillScene').createSkillScene>>(undefined)
  const [focus, setFocus] = useState(false)
  const {mode, skill} = selection
  const stacked = mode === 'Layers', timeline = mode === 'Journey', graph = mode === 'Network'
  const lang = en ? 'en' : 'ko'
  const t = (ko:string, english:string) => en ? english : ko
  const {entry} = skills[skill]
  const {project} = entry
  const [title, description] = skills[skill][lang]
  const layer = layers.findIndex(item => item.tech.includes(skill))
  const stop = milestones.findIndex(key => skills[key].entry.year === entry.year)
  const neighbors = edges.filter(pair => pair.includes(skill)).map(([a,b]) => skill === a ? b : a)
  const choose = (key: Skill) => select({mode,skill:key})
  const move = (step: number) => {
    const order = stacked ? layers.map(item => item.tech[0]) : milestones
    choose(order[((stacked ? layer : stop) + step + order.length) % order.length])
  }

  useLayoutEffect(() => {
    let stopped = false
    import('./skillScene').then(({createSkillScene}) => {
      if (!stopped) scene.current = createSkillScene(surface.current!)
    })
    return () => {
      stopped = true
      scene.current?.dispose()
    }
  }, [])
  useLayoutEffect(() => {
    scene.current?.update()
  }, [mode, skill, focus, en])

  const back = t('이전','Previous'), next = t('다음','Next')
  const focusLabel = t('연결된 기술만 보기','Show only connected skills')
  const reset = t('초기화','Reset')
  const link = <>{project ? t('프로젝트 상세','Project details') : t('기록 보기','View record')} <ArrowUpRight /></>
  const range = <span>2009 – 2026</span>
  const pickers = (keys: Skill[]) => keys.map(key =>
    <button key={key} aria-pressed={key === skill} onClick={() => choose(key)}>{key}</button>)

  return <div className={'skill-map ' + mode} data-skill={skill} data-layer={layer} data-stop={stop} data-focus={graph && focus}>
    {children}
    <div className="map-body">
      <canvas ref={surface} aria-hidden />
      <div className="map-heading">
        <div className="map-switch" role="group" aria-label={t('지도 보기','Map view')}>
          {Object.entries(views).map(([name, Icon]) =>
            <button key={name} aria-pressed={mode === name} onClick={() => select({skill,mode:name as Selection['mode']})}>
              <Icon aria-hidden />{name}
            </button>)}
        </div>
        <h1>{graph ? 'Technology Constellation' : 'Engineering ' + mode}{!graph && <sup>*</sup>}</h1>
        {timeline && <div className="map-arrows">
          <button onClick={() => move(-1)} title={back} aria-label={back}><ArrowLeft /></button>
          {range}
          <button onClick={() => move(1)} title={next} aria-label={next}><ArrowRight /></button>
        </div>}
      </div>
      <div className="map-stage" style={timeline ? {gridTemplateColumns:'repeat('+milestones.length+',1fr)'} : undefined}>
        {stacked && layers.map(({name,tech},i) =>
          <div className="map-level" key={name} data-active={i === layer} style={{gridRow:layers.length-i}}>
            <button className="plate-target" aria-label={name} aria-pressed={i === layer}
              onClick={() => choose(tech[0])} />
            <div className="level-name">
              <button onClick={() => choose(tech[0])} aria-pressed={i === layer}>
                <b>0{i+1}</b>{name}
              </button>
              <div>{pickers(tech)}</div>
            </div>
          </div>)}
        {timeline && milestones.map((key,i) => {
          const year = skills[key].entry.year
          const height = ribbonHeight((i+.5)/milestones.length,true)
          return <button key={key} className="map-stop" onClick={() => choose(key)}
            aria-pressed={i === stop} style={{gridColumn:i+1, '--label':(40 + i*45/(milestones.length-1))+'%', '--dot':(height*100)+'%'} as CSSProperties}>
            <b>{i === stop ? skill : key}</b>
            <span>{year}</span>
          </button>
        })}
        {graph && nodes.map(key => {
          const [x,y] = skills[key].position
          return <button key={key} data-node={key} className="map-node" aria-pressed={key === skill}
            disabled={focus && skill !== key && !neighbors.includes(key)}
            style={{left:x+'%',top:y+'%'}} onClick={() => choose(key)}>
            <span>{key}</span>
          </button>
        })}
      </div>
      {graph && <div className="map-tools">
        <button title={focusLabel} aria-label={focusLabel} aria-pressed={focus} onClick={() => setFocus(!focus)}><Focus /></button>
        <button title={reset} aria-label={reset} onClick={() => {setFocus(false);choose('Kubernetes')}}><RotateCcw /></button>
        {range}
      </div>}
      <section className="map-story" aria-live="polite" aria-atomic="true">
        {graph && <div className="node-title"><span>{t('선택한 기술','Selected technology')}</span><strong>{skill}</strong></div>}
        <div className="map-date">
          {stacked && <b>0{layer+1} / 05</b>}
          <strong>{entry.year}</strong>
          <span>{entry.personal ? t('개인 프로젝트','Personal project') : entry.source}</span>
        </div>
        <div className="map-copy">
          <b>{entry.role?.[lang] ?? t('공개 예제 개발','Open-source example')}</b>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {project ? <a className="record-action" href={projectPath(project)}>{link}</a>
          : <button className="record-action" onClick={openRecord}>{link}</button>}
        {stacked && layers[layer].name === 'Software' && <div className="software-index">
          {softwareSkills.map(key => {
            const item = skills[key]
            return <a key={key} href={projectPath(item.entry.project!)} data-selected={key === skill}>
              <span>{item.entry.year}</span>{item[lang][0]}<ArrowUpRight/>
            </a>
          })}
          <button onClick={openSoftware}>SK C&amp;C · {t('전체 '+softwareProjects.length+'건', 'All '+softwareProjects.length+' projects')} <ArrowRight/></button>
        </div>}
        {graph && <div className="connections">
          <h3>{t('연결된 기술','Connected skills')}</h3>
          {neighbors.map(key => <button key={key} onClick={() => choose(key)}>{key} <ArrowUpRight /></button>)}
        </div>}
        {timeline && <div className="same-year">{pickers(nodes.filter(key => key !== skill && skills[key].entry.year === entry.year))}</div>}
      </section>
      {stacked && <div className="map-arrows">
        <button onClick={() => move(1)} title={next} aria-label={next}><ArrowUp /></button>
        <button onClick={() => move(-1)} title={back} aria-label={back}><ArrowDown /></button>
      </div>}
    </div>
  </div>
}
