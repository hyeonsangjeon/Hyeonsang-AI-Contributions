import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ArrowUp, Expand, Shrink } from 'lucide-react'
import type { Entry } from './archive'
import { projectPath, projectPeriod, projects, type ProjectId } from './projects'
import { skills, type Skill } from './skills'
import blueprint from './validation-diagram.png'

const order = Object.keys(projects) as ProjectId[]
const projectSkills: Record<ProjectId,Skill> = {
  'gdpval-realworks':'GDPval','foundry-iq':'Foundry IQ','finance-rag':'RAG',
  sagemaker:'SageMaker',hadoop:'Kubernetes','masking-engine':'Java',
  'mobile-billing':'Android','iot-control':'IoT','telecom-api':'API',
}
type Props = { en: boolean, id: ProjectId, entry: Entry, back: () => void, children: ReactNode, fromMap?: boolean, fromHome:boolean, network:(skill:Skill)=>void }

function ValidationDiagram() {
  const image = useRef<HTMLImageElement>(null)
  const [nearby, setNearby] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true)
        observer.disconnect()
      }
    }, {rootMargin: '720px 0px'})
    observer.observe(image.current!)
    return () => observer.disconnect()
  }, [])
  return <img ref={image} src={nearby ? blueprint : undefined} alt="" width="2172" height="724" decoding="async" />
}

export default function ProjectDetail({en, id, entry, back, children, fromMap, fromHome, network}: Props) {
  const t = (ko: string, english: string) => en ? english : ko
  const lang = en ? 'en' : 'ko'
  const index = en ? 1 : 0
  const {name, steps, subtitle, question, decision, stack, intro} = projects[id]
  const [first, last] = question[index].split('|')
  const benchmark = id === 'gdpval-realworks'
  const role = id === 'hadoop' ? t('플랫폼 설계와 학습 엔진 개발 주도','Platform design and training engine lead') : entry.role?.[lang]
  const [active, setActive] = useState(2)
  const [pipeline, setPipeline] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [chapter, setChapter] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const story = useRef<HTMLElement>(null)
  const scene = useRef<ReturnType<typeof import('./pipeline').createPipeline>>(null)
  const [label, heading, detail] = steps[active][lang]
  const title = subtitle[index]
  const resources = <div className="rw-links">
    {entry.url && <a href={entry.url} target="_blank" rel="noreferrer">
      {benchmark ? t('대시보드','Dashboard') : t('공식 샘플','Official sample')}<ArrowUpRight />
    </a>}
    {benchmark ? <a href={entry.links?.[0].url} target="_blank" rel="noreferrer">{t('실험 코드','Experiment code')}<ArrowUpRight /></a>
      : <button onClick={()=>{ setChapter(2); story.current?.scrollIntoView() }}>{t('내 기여','My work')}<ArrowRight/></button>}
  </div>
  const backButton = <button className="rw-back" onClick={back}><ArrowLeft />{fromMap ? t('기술 지도','Skills') : fromHome ? t('홈','Home') : t('프로젝트 목록','Projects')}</button>
  const position = order.indexOf(id)
  const adjacent = (offset:number)=>order[(position+offset+order.length)%order.length]
  const period = projectPeriod(id,entry.year)
  const company = <div className="rw-company">{entry.source} <span>/</span> {period}</div>
  const chapters = [t('설계 결정','Design'),t('구현 과정','Implementation'),benchmark ? t('결과 비교','Comparison') : t('내 기여','My work')]

  useEffect(() => {
    const area = track.current!, surface = canvas.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, disposed = false
    function update() {
      frame = 0
      const bounds = area.getBoundingClientRect()
      const travel = area.offsetHeight - surface.offsetHeight
      const offset = Math.min(0, innerHeight - surface.offsetHeight)
      const ratio = Math.max(0, Math.min(1, (offset - bounds.top) / travel))
      const p = reduced.matches ? Number(ratio >= .42) : Math.min(1,ratio * 1.28)
      area.style.setProperty('--shift',String(p))
      setPipeline(p > .63)
      if (p < .63 || bounds.bottom <= 0) setExpanded(false)
      if (bounds.bottom >= 0) scene.current?.draw(p)
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(request)
    observer.observe(surface)
    window.addEventListener('scroll',request,{passive:true})
    reduced.addEventListener('change',request)
    update()
    import('./pipeline').then(({createPipeline}) => {
      if (disposed) return
      scene.current = createPipeline(surface,id)
      if (!scene.current) area.classList.add('rw-static')
      update()
    })
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll',request)
      reduced.removeEventListener('change',request)
      scene.current?.dispose()
      scene.current = null
    }
  }, [id])
  useEffect(() => { scene.current?.select(active) }, [active])
  useEffect(() => {
    scene.current?.zoom(expanded)
    if (!expanded) return
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') setExpanded(false)
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown',escape)
  },[expanded])
  function choose(index: number) {
    setActive((index + steps.length) % steps.length)
  }
  const zoom = t(expanded ? '기본 크기' : '구조 확대', expanded ? 'Reset view' : 'Enlarge pipeline')

  return <>
    <div className="rw-track" ref={track} data-project={id} data-dark={pipeline} data-zoom={expanded} data-inverse="true">
      <div className="rw-frame">
        {children}
        <div className="rw-grid" />
        <canvas aria-hidden ref={canvas} />
        <section className="rw-opening" inert={pipeline}>
          <div className="rw-route">{backButton}
            <a href="skills/" onClick={()=>network(projectSkills[id])}>{t('기술 지도','Skills')} · {projectSkills[id]} <ArrowUpRight/></a>
          </div>
          <div className="rw-edition"><b>{t('대표 프로젝트','Selected projects')}</b> 0{position+1} / 0{order.length}</div>
          <h1>{name[0]}<br/>{name[1]}<sup>*</sup></h1>
          <p>{title}</p>
          {company}
          {resources}
          <div className="rw-selector">
            {order.map((key,i)=><a key={key} href={projectPath(key)} aria-current={key===id?'page':undefined}
              data-group={skills[projectSkills[key]].entry.software === entry.software}>
              0{i+1}　{projects[key].name.join(' ')}
            </a>)}
            <a href={projectPath(adjacent(-1))} aria-label={t('이전 프로젝트','Previous project')}><ArrowLeft/></a>
            <a href={projectPath(adjacent(1))} aria-label={t('다음 프로젝트','Next project')}><ArrowRight/></a>
          </div>
          <div className="rw-role">
            <div><b>01 / 03</b>{t('내 역할','My role')}</div>
            <div>
              <h2>{benchmark ? t('벤치마크 설계와 개발','Benchmark design and development') : role}</h2>
              <p>{intro[index]}</p>
            </div>
          </div>
        </section>
        <section className="rw-system" inert={!pipeline} aria-label={title}>
          <div className="rw-toolbar">{backButton}{company}</div>
          <div className="rw-heading"><div><h2>{name.join(' ')}</h2><p>{title}</p></div>{resources}</div>
          <button className="rw-expand" title={zoom} aria-label={zoom} aria-pressed={expanded} onClick={()=>setExpanded(!expanded)}>
            {expanded ? <Shrink/> : <Expand/>}
          </button>
          <div className="rw-steps">
            {steps.map((step,i) =>
              <button key={step.en[0]} aria-pressed={i===active} aria-controls="rw-explanation"
                onClick={()=>choose(i)} onKeyDown={e=>{
                  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
                  const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + steps.length) % steps.length
                  choose(next)
                  e.currentTarget.parentElement!.querySelectorAll('button')[next].focus()
                }}>
                <span><b>0{i+1}</b> {step[lang][0]}</span>
                {i < steps.length - 1 && <ArrowRight aria-hidden/>}
              </button>)}
          </div>
          <div className="rw-info">
            <b aria-hidden>0{active+1}</b>
            <div id="rw-explanation" aria-live="polite" aria-label={label}><h3>{heading}</h3><p>{detail}</p></div>
            <div className="rw-arrows">
              <button onClick={()=>choose(active-1)} aria-label={t('이전 단계','Previous step')}><ArrowLeft /></button>
              <button onClick={()=>choose(active+1)} aria-label={t('다음 단계','Next step')}><ArrowRight /></button>
            </div>
          </div>
        </section>
      </div>
    </div>
    <section className="rw-story" ref={story}>
      <aside>
        {backButton}
        {company}
        <p>{role}</p>
        <div className="rw-chapters">
          {chapters.map((name, i)=><button key={i} aria-pressed={chapter===i} aria-controls="rw-chapter" onClick={()=>setChapter(i)}>0{i+1}　{name}</button>)}
        </div>
        {benchmark && resources}
      </aside>
      <article id="rw-chapter" aria-live="polite">
        <div className="rw-kicker"><b>{name.join(' ')}</b>{title}</div>
        {chapter === 0 ? <>
          <h2>{first}<br/><em>{last}</em></h2>
          <p>{decision[index]}</p>
          {benchmark ? <figure>
            <ValidationDiagram />
            <figcaption><span>{t('제출 파일','Submitted files')}</span><span>{t('형식 검증','File validation')}</span><span>{t('품질 채점','Quality grading')}</span></figcaption>
          </figure> : <ol className="rw-flow">{steps.map((s,i)=><li key={i}>
            <b>0{i+1}</b>{s[lang][0]}{i<4 && <ArrowRight aria-hidden/>}
          </li>)}</ol>}
        </> : !benchmark ? <>
          <h2>{chapter === 1 ? t('구현 과정', 'Implementation') : role}</h2>
          {chapter === 1 ? <dl>{steps.map((s,i)=><Fragment key={i}>
            <dt>0{i+1}　{s[lang][0]}</dt><dd>{s[lang][2]}</dd>
          </Fragment>)}</dl> : <>
            {id !== 'hadoop' && <p>{entry.detail?.[lang]}</p>}
            <dl>
              {id === 'hadoop' && [entry, skills.Kubernetes.entry].map(item => <Fragment key={item.year}>
                <dt>{item.year} · {item.role?.[lang]}</dt><dd>{item.detail?.[lang]}</dd>
              </Fragment>)}
              <dt>{t('소속','Company')}</dt><dd>{entry.source} · {period}</dd>
              <dt>{t('기술','Technologies')}</dt><dd>{stack}</dd>
              {entry.links?.length && <><dt>{t('관련 자료','Resources')}</dt><dd>{entry.links.map(l=>
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l[lang]}<ArrowUpRight/></a>)}</dd></>}
              {entry.contributions && <><dt>{t('내 기여','My contributions')}</dt><dd>{entry.contributions.map(l=>
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l[lang]}<ArrowUpRight/></a>)}</dd></>}
            </dl>
          </>}
        </> : chapter === 1 ? <>
          <h2>{t('실험 조건을 어떻게','How do we make runs')}<br/><em>{t('재현할까?', 'repeatable?')}</em></h2>
          <p>{t('같은 과제를 다른 모델로 반복할 때마다 코드를 바꾸면 무엇이 결과에 영향을 줬는지 구분하기 어렵습니다.', 'Changing code between model runs makes it difficult to isolate the cause of a difference.')}</p>
          <dl>
            <dt>01　YAML</dt><dd>{t('모델과 실험 조건을 실행 코드에서 분리했습니다.', 'I moved the model and experiment settings out of the execution code.')}</dd>
            <dt>02　GitHub Actions</dt><dd>{t('설정에 따라 과제를 실행하고 실행 이력을 남겼습니다.', 'Each configuration drives a workflow that records run history.')}</dd>
            <dt>03　{t('실행 기록','Run records')}</dt><dd>{t('제출 파일과 재시도, 오류 기록을 과제별로 연결했습니다.', 'I linked output files, retries and errors to individual tasks.')}</dd>
          </dl>
        </> : <>
          <h2>{t('완료한 과제는 모두','Does completion mean')}<br/><em>{t('정답일까?', 'success?')}</em></h2>
          <p>{t('실행이 끝났다는 기록만으로는 제출한 문서가 업무 요구사항을 충족했는지 알 수 없습니다.', 'A completed run cannot tell us whether the submitted document met the requirements.')}</p>
          <dl>
            <dt>{t('실행 완료','Completion')}</dt><dd>{t('모델이 과제를 끝까지 수행했는가?', 'Did the run reach a terminal state?')}</dd>
            <dt>{t('파일 검증','File validation')}</dt><dd>{t('요청한 파일이 생성됐고 형식 검사를 통과했는가?', 'Are the expected files present and valid?')}</dd>
            <dt>{t('외부 채점','Independent grade')}</dt><dd>{t('제출한 내용이 과제별 평가 기준을 충족했는가?', 'Does the work satisfy the rubric for this task?')}</dd>
          </dl>
        </>}
        {(!benchmark && chapter===2) ? null : <div className="rw-contribution"><b>{t('내 기여', 'My work')}</b>
          <span>{!benchmark ? steps[chapter === 0 ? 2 : 4][lang][2] : [
            t('검증과 채점을 별도 단계로 구현하고, 과제별 점수와 실행 비용을 비교하는 대시보드를 개발했습니다.', 'I implemented separate validation and grading stages and built a dashboard for task-level scores and costs.'),
            t('YAML 설정 하나로 동일한 업무 과제를 반복 실행하는 파이프라인을 설계했습니다.', 'I designed a pipeline that reruns the task set from a single YAML configuration.'),
            t('실행 상태와 외부 채점 결과를 구분해 표시하고, 과제별 산출물까지 추적할 수 있게 했습니다.', 'I separated execution status and external grades in the dashboard and linked them to individual outputs.')
          ][chapter]}</span>
        </div>}
      </article>
    </section>
    {entry.software && <section className="rw-software">
      <h2>SK C&amp;C · Software</h2>
      {order.filter(key => key !== id && skills[projectSkills[key]].entry.software).map(key =>
        <a key={key} href={projectPath(key)}>
          <span>{skills[projectSkills[key]].entry.year}</span>{projects[key].subtitle[index]}<ArrowUpRight/>
        </a>)}
    </section>}
    <footer className="rw-foot">{backButton}<button onClick={()=>window.scrollTo(0,0)}>{t('처음으로','Back to top')}<ArrowUp/></button></footer>
  </>
}
