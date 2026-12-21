import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, ChartNoAxesColumnIncreasing, ChevronDown, Download, List, Menu, Search, X } from 'lucide-react'
import { companies, entries, latest, profile, softwareProjects, sorted, years, type Category, type Company, type Entry } from './archive'
import ProjectDetail from './ProjectDetail'
import { Home } from './Home'
import SkillMap from './SkillMap'
import { skills, type Selection } from './skills'
import { projectPath, projects } from './projects'
import { useMorph } from './useMorph'
import { currentPage, isEnglishHome, pageAt, pageInfo, pagePath, type Page } from './pages'
import { saveChoice, selectArchive, trackLink, trackPage, watchChoice, type Choice } from './analytics'

const topics = ['all','talk','writing','project'] as const
const collections = [
  { id: 'personal', ko: '개인 프로젝트', en: 'Personal projects', short: 'Personal', filters: ['all','app','example'] },
  { id: 'openSource', ko: '오픈소스', en: 'Open source', short: 'OSS', filters: ['all','copilot','contribution'] },
] as const
type Collection = typeof collections[number]
type Filter = typeof topics[number] | Collection['filters'][number]
const role = 'Senior Solution Engineer, Microsoft,'
const team = 'Global Black Belt, AI Apps team'

function sourceLabel(source: string, en: boolean) {
  return en && source === '언북초등학교' ? 'Eonbuk Elementary' : source
}

function projectLink(entry: Entry) {
  const labels = entry.project === 'gdpval-realworks'
    ? {ko:'대시보드', en:'Dashboard'} : {ko:'공식 샘플', en:'Official sample'}
  return { ...labels, url: entry.url }
}

function Row({ entry, en, fullDate = false, compact = false }: { entry: Entry, en: boolean, fullDate?: boolean, compact?: boolean }) {
  const { source, year, date, detail, contributions, project } = entry
  const url = project ? projectPath(project) : entry.url
  const links: Entry['links'] = project && entry.url ? [projectLink(entry), ...(entry.links ?? [])] : entry.links
  const lang = en ? 'en' : 'ko'
  const title = en ? entry.en ?? entry.ko : entry.ko
  const label = sourceLabel(source, en)
  const content = <>
    <span className="date">{date && fullDate ? year + '.' + date : date || year}</span>
    <span className="source">{label}{entry.role && <small>{entry.role[lang]}</small>}</span>
    <strong>{title}</strong>
    {project ? <ArrowRight aria-hidden /> : url && <ArrowUpRight aria-hidden />}
  </>
  const primary = url ? <a target={project ? undefined : '_blank'} rel="noreferrer" className="row" href={url}
    title={project ? (en ? 'Project details' : '프로젝트 상세') : contributions ? (en ? 'Open project' : '프로젝트 열기') : undefined}>{content}</a>
    : <div className="row">{content}</div>
  if (compact || (!detail && !links && !contributions)) return primary
  return <article className="record" data-track={entry.track} aria-label={title}>
    {primary}
    <div className="record-body">
      {detail && <p>{detail[lang]}</p>}
      {links && <div className="record-links">
        {links.map(link => <a key={link.url} href={link.url} download={link.download}
          target={link.download ? undefined : '_blank'} rel="noreferrer">
          {link[lang]} {link.download ? <Download aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
        </a>)}
      </div>}
      {contributions && <div className="record-links contributions">
        <span>{en ? 'My contributions' : '내 기여'}</span>
        {contributions.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
          {link[lang]} <ArrowUpRight aria-hidden="true" />
        </a>)}
      </div>}
    </div>
  </article>
}

function searchable(text: string, keepSpaces = false) {
  return text.normalize('NFC').toLowerCase().replace(/[&·-]/g, '').replace(/\s+/g, keepSpaces ? ' ' : '')
}

function engineering(item: Entry) {
  return item.type === 'project' && !item.supporting
}

const companyViews = companies.map(company => {
  const items = sorted.filter(item => item.track === company.id)
  return {
    ...company, items, projectCount: items.filter(engineering).length,
    parallelWork: sorted.filter(item => item.during === company.id),
    first: items.at(-1)!.year, last: items[0].year,
  }
})

function Contacts() {
  return <div className="contacts">
    <a href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight /></a>
    <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight /></a>
  </div>
}

function Wordmark() {
  const name = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const el = name.current!
    const measure = () => {
      const words = el.querySelector('span')!
      el.style.setProperty('--fit', String(Math.min(
        el.clientWidth / words.offsetWidth, el.offsetParent!.clientHeight * .26 / words.offsetHeight
      )))
    }
    const observer = new ResizeObserver(measure)
    measure()
    observer.observe(el)
    observer.observe(el.querySelector('span')!)
    observer.observe(el.offsetParent!)
    return () => observer.disconnect()
  }, [])
  return <h1 ref={name}>
    <span>Hyeonsang Jeon</span>
    <span className="foreground" aria-hidden>Hyeonsang Jeon</span>
  </h1>
}

export default function App({initialPage, english = false, mark}: {
  initialPage: Page, english?: boolean, mark: string
}) {
  const [en,setEn] = useState(english)
  const [page,setPage] = useState(initialPage)
  const [choice,setChoice] = useState<Choice>()
  const entry = entries.find(item => item.project === page && !item.milestone)
  const mapOpen = page === 'skills'
  const [selection, setSelection] = useState<Selection>({mode:'Layers', skill:'Kubernetes'})
  const detail = !!entry || mapOpen
  const destination = useRef<number | 'home' | 'archive' | null>(null)
  const [year, setYear] = useState(latest)
  const [category,setCategory] = useState<Filter>('all')
  const [view,setView] = useState<'year' | 'list' | Company | Collection['id']>('year')
  const list = view !== 'year'
  const company = companyViews.find(item => item.id === view)
  const collection = collections.find(item => item.id === view)
  const [menu,setMenu] = useState(false)
  const [panel,setPanel] = useState<'search'|'about'|'record'|'software' | null>(null)
  const [query,setQuery] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const t = (ko:string,english:string) => en ? english : ko
  const labels = {
    all:t('전체','All'), talk:t('발표','Talks'), writing:t('기고','Writing'), project:t('프로젝트','Projects'),
    app:t('앱·도구','Apps & tools'), example:t('개발 예제','Code examples'),
    copilot:'GitHub Copilot', contribution:t('기타 기여','Other contributions'),
  }
  const about = t('소개','About'), search = t('검색','Search')
  const panelTitle = panel === 'software' ? 'SK C&C · Software' : panel === 'record' ? selection.skill : panel === 'search' ? search : about
  const scope = useMemo(() => collection ? sorted.filter(entry => entry[collection.id])
    : company?.items ?? (list ? sorted : entries.filter(entry => entry.year === year)), [collection, company, list, year])
  const results = useMemo(() => category === 'all' ? scope : scope.filter(entry =>
    (collection ? entry[collection.id] : entry.type) === category), [category, collection, scope])
  const selectedYears = useMemo(() => {
    if (collection) return years.filter(value => results.some(entry => entry.year === value))
    if (company) return years.filter(value => value >= company.first && value <= company.last)
    return [year]
  }, [collection, company, results, year])
  const { root,canvas,track,phase,goTo,highlight,expand } = useMorph(selectedYears, detail)
  const archive = phase === 'archive'
  const [homeLayer,setHomeLayer] = useState(2)
  const independent = view === 'year' ? results.filter(item => item.track === 'independent') : []
  const primary = company ? results.filter(engineering)
    : view === 'year' ? results.filter(item => item.track !== 'independent') : results
  const related = company ? results.filter(item => !engineering(item) &&
    (category !== 'project' || item.supporting === 'open-source')) : []
  const relatedTitle = category === 'project' ? t('관련 오픈소스 기여','Related open source contributions')
    : view === 'microsoft' ? t('기술 발표','Technical talks')
    : view === 'aws' ? t('발표·기고·교육·공개 기여','Talks, writing, teaching and contributions')
    : t('강의·발표·공개 기여·수상','Teaching, talks, public contributions & recognition')
  const term = searchable(query)
  // A short acronym such as MSA must not match across words like "algorithms and".
  const acronym = /^[a-z]{2,3}$/i.test(query.trim())
  const matches = panel !== 'search' ? [] : !term ? sorted : sorted.filter(item => searchable([
    item.project && projects[item.project].name.join(' '),
    item.source, sourceLabel(item.source, true), item.year, item.ko, item.en, labels[item.type], item.detail?.ko, item.detail?.en,
    item.role?.ko, item.role?.en, item.track === 'sk' ? 'SK C&C' : '',
    item.personal && '개인 프로젝트 Personal projects', item.openSource && '오픈소스 Open source OSS',
    item.openSource === 'copilot' && 'GitHub Copilot',
    ...[item.url, ...(item.links ?? []).map(link => link.url)]
      .map(url => url.match(/^https:\/\/github\.com\/[^/]+\/([^/]+)/)?.[1]),
    ...(item.keywords ?? []), ...(item.links ?? []).flatMap(link => [link.ko, link.en]),
    ...(item.contributions ?? []).flatMap(link => [link.ko, link.en])
  ].join(' '), acronym).includes(term))
  const period = year >= 2026 ? 'Microsoft' : year >= 2022 ? 'AWS'
    : year === 2021 ? t('7월, SK C&C에서 AWS로', 'July: SK C&C to AWS')
    : results.some(item => item.track === 'sk') ? 'SK C&C' : t('연구','Research')
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'ko'
  },[en])
  // Following an English link should not overwrite the visitor's language preference.
  function toggleLanguage() {
    if (isEnglishHome()) {
      history.replaceState(history.state, '', new URL('./' + location.search + location.hash, document.baseURI))
    }
    setEn(!en)
    localStorage.setItem('lang', en ? 'ko' : 'en')
  }
  useEffect(() => { setMenu(false) }, [phase])
  useEffect(() => watchChoice(setChoice), [])

  // Keep filters in memory when visiting a project or stepping back from the map.
  useEffect(() => {
    const sync = () => {
      dialog.current?.close()
      setMenu(false)
      setPage(currentPage())
      if (isEnglishHome()) setEn(true)
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  useEffect(() => {
    const {title, description} = pageInfo(page, en)
    const url = new URL(isEnglishHome() ? 'en/' : pagePath(page), document.baseURI).href
    document.title = title
    const tags = { 'og:title': title, 'og:description': description, 'og:url': url, 'og:locale': en ? 'en_US' : 'ko_KR' }
    for (const [property, content] of Object.entries(tags)) {
      document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)!.content = content
    }
    document.querySelector<HTMLMetaElement>('meta[name=description]')!.content = description
    document.querySelector<HTMLLinkElement>('link[rel=canonical]')!.href = url
    if (choice) trackPage(url, choice)
  }, [page, en, choice])
  useLayoutEffect(() => {
    if (mapOpen && location.hash === '#software') setSelection({mode:'Layers', skill:'Java'})
  }, [])
  useLayoutEffect(() => {
    if (entry?.project || mapOpen) {
      window.scrollTo(0, 0)
      root.current?.focus({preventScroll:true})
      return
    }
    const target = destination.current
    if (target === null) return
    destination.current = null
    if (typeof target === 'number') window.scrollTo(0, target)
    else goTo(target === 'archive', true)
  }, [entry, mapOpen])

  function leaveProject(to: 'home' | 'archive' | 'list') {
    setMenu(false)
    if (to === 'list' && (destination.current !== null || history.state?.fromMap)) {
      history.back()
      return
    }
    setView(to === 'list' ? 'list' : 'year')
    setCategory(to === 'list' ? 'project' : 'all')
    setYear(latest)
    destination.current = to === 'home' ? 'home' : 'archive'
    history.replaceState(null, '', document.baseURI)
    setPage('home')
  }

  useLayoutEffect(() => {
    if (!panel) return
    dialog.current?.showModal()
    dialog.current?.querySelector('input')?.focus()
  }, [panel])

  function open(type: NonNullable<typeof panel>) {
    setPanel(type)
    setQuery('')
    setMenu(false)
  }
  function navigate(section: Category | 'all' | 'home') {
    setMenu(false)
    setView(section !== 'all' && section !== 'home' ? 'list' : 'year')
    setCategory(section === 'home' ? 'all' : section)
    setYear(latest)
    goTo(section !== 'home')
  }
  function pickYear(value: number) {
    setYear(value)
    setView('year')
    setCategory('all')
  }
  function toggleView(id: Company | Collection['id']) {
    const selected = companyViews.find(item => item.id === id)
    if (view !== id) selectArchive(selected ? 'company' : 'collection', selected?.name ?? id)
    setView(view === id ? 'year' : id)
    setCategory('all')
  }
  function consent(value: Choice) {
    saveChoice(value)
    setChoice(value)
  }
  const privacy = choice !== undefined && <aside className="analytics-choice" aria-label={t('방문 통계 설정','Analytics settings')}>
    <div>
      {t('기본 설정은 분석 쿠키 없이 Google Analytics에 페이지 조회를 전송합니다. 쿠키를 허용하면 클릭과 다운로드도 집계합니다.',
        'By default, Google Analytics receives page views without analytics cookies. Allow cookies to include clicks and downloads.')}
      {' '}<a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">{t('자세히 보기','Learn more')}</a>
    </div>
    <div role="group" aria-label={t('방문 통계','Visitor analytics')}>
      <button aria-pressed={choice === 'deny'} onClick={() => consent('deny')}>{t('끄기','Off')}</button>
      <button aria-pressed={choice === 'views'} onClick={() => consent('views')}>{t('쿠키 없이','No cookies')}</button>
      <button aria-pressed={choice === 'allow'} onClick={() => consent('allow')}>{t('쿠키 허용','Allow cookies')}</button>
    </div>
  </aside>
  const nav = <>
    {archive || detail ? <>
      <button className={entry ? 'current' : undefined} onClick={() => detail ? leaveProject('archive') : navigate('all')}>{t('아카이브','Archive')}</button>
      <a className={mapOpen ? 'current' : undefined} aria-current={mapOpen ? 'page' : undefined}
        href="skills/" onClick={() => setMenu(false)}>{t('기술 지도','Skills')}</a>
      <button onClick={() => open('about')}>{about}</button>
      <a href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight /></a>
    </> : <>
      <button className={phase==='home'?'current':undefined} onClick={() => navigate('home')}>{t('홈','Home')}</button>
      <button onClick={() => navigate('project')}>{labels.project}</button>
      <a className={phase==='layers'?'current':undefined} href="skills/">{t('기술 지도','Skills')}</a>
      <button onClick={() => navigate('all')}>{t('아카이브','Archive')}</button>
      <button onClick={() => open('about')}>{about}</button>
    </>}
  </>
  const header = <header>
          <a className="brand" href="./" onClick={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            if (detail) leaveProject('home')
            else navigate('home')
          }} aria-label={t('홈','Home')}>
            <img src={mark} alt="" />
            {(archive || detail) && <b>Hyeonsang Jeon</b>}
            <span>{t('전현상',archive || detail ? '전현상' : 'Hyeonsang Jeon')}</span>
          </a>
          <nav className={menu ? 'open' : ''}>{nav}</nav>
          <button className="icon" aria-label={search} title={search} onClick={() => open('search')}><Search /></button>
          <button className="lang" onClick={toggleLanguage} aria-label={t('English','한국어')}>
            <b className={en ? '' : 'active'}>KO</b> / <b className={en ? 'active' : ''}>EN</b>
          </button>
          <button className="icon mobile" aria-label={t('메뉴','Menu')} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </header>
  return <main ref={root} className={mapOpen ? 'skill-page' : entry ? 'project-page' : undefined} tabIndex={detail ? -1 : undefined}
    onClick={event => {
      const link = (event.target as Element).closest('a')
      if (link && !event.defaultPrevented) trackLink(link)
      if (event.defaultPrevented || !link || link.target || link.hasAttribute('download') || link.origin !== location.origin ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const next = pageAt(link.pathname)
      if (next === 'home') return
      event.preventDefault()
      dialog.current?.close()
      if (next === page) return
      if (!detail) destination.current = scrollY
      if (entry && next !== 'skills') history.replaceState(history.state, '', link.href)
      else history.pushState(mapOpen ? {fromMap:true} : null, '', link.href)
      setPage(next)
    }}>
    {mapOpen ? <SkillMap en={en} selection={selection} select={setSelection} openRecord={() => open('record')}
      openSoftware={() => open('software')}>{header}</SkillMap>
    : entry?.project ? <ProjectDetail key={entry.project} id={entry.project} entry={entry} en={en}
      fromMap={typeof history !== 'undefined' && history.state?.fromMap} fromHome={!archive && typeof destination.current==='number'}
      network={skill=>setSelection({mode:'Network',skill})} back={() => leaveProject('list')}>{header}</ProjectDetail> : <>
    <div className="track" ref={track}>
      <div className="stage">
        <canvas ref={canvas} aria-hidden />
        {header}
        <Home en={en} phase={phase} all={()=>navigate('project')} expand={expand}
          active={homeLayer} setActive={setHomeLayer}
          choose={(mode,skill)=>setSelection({mode,skill})}
          research={()=>{setSelection({mode:'Layers',skill:'Deblurring'});open('record')}}>
          <Wordmark />
          <div className="role">{role} <span>{team}</span></div>
          <Contacts />
        </Home>
        <div className="archive" inert={!archive}>
          <div className="heading">
            <h2>Archive<sup>*</sup></h2>
            <div className="views">
              <div className="companies" role="group" aria-label={t('회사별 작업과 프로젝트 모음','Companies and project collections')}>
                {companyViews.map(({id, name}) =>
                  <button key={id} title={name + t(' 기술 기여',' engineering work')}
                    aria-pressed={view === id} onClick={() => toggleView(id)}>{name}</button>)}
                {collections.map(item =>
                  <button key={item.id} className="collection-button" aria-label={t(item.ko,item.en)}
                    aria-pressed={view === item.id} onClick={() => toggleView(item.id)}>
                    {en ? <><span>{item.en}</span><span className="short-label">{item.short}</span></> : item.ko}
                  </button>)}
              </div>
              <button title={t('전체 연도 목록','All years')} aria-label={t('전체 연도 목록','All years')} aria-pressed={view === 'list'}
                onClick={() => { setView('list'); setCategory('all') }}><List /></button>
              <button title={t('연도별 보기','Timeline')} aria-label={t('연도별 보기','Timeline')} aria-pressed={!list} onClick={() => pickYear(year)}><ChartNoAxesColumnIncreasing /></button>
            </div>
          </div>
          <div className="years" onPointerLeave={() => highlight(-1)}>
            {years.map((value,i) =>
              <button key={value} aria-pressed={value === year && !list} aria-label={String(value)}
                className={(company || collection) && selectedYears.includes(value) ? 'in-range' : undefined}
                onPointerEnter={() => highlight(i)} onClick={() => pickYear(value)}>
                <span className="century">{String(value).slice(0,2)}</span>{String(value).slice(-2)}
              </button>)}
          </div>
        </div>
      </div>
    </div>

    <section className={list ? 'catalog all-years' : 'catalog'} inert={!archive}>
      {(phase !== 'home' || list || year !== latest) && <>
      <div className="period">
        {collection ? <>
          <h2 className="company-heading collection-heading">{t(collection.ko,collection.en)}</h2>
          <div className="company-meta">
            <span>{selectedYears.length === 1 ? selectedYears[0] : selectedYears[0] + ' – ' + selectedYears.at(-1)}{t(' 기록',' archive')}</span>
            <span>{view === 'personal' ? t('프로젝트 ' + results.length + '건', results.length + ' projects')
              : t('기여 ' + results.length + '건', results.length + ' contributions')}</span>
          </div>
        </> : company ? <>
          <h2 className="company-heading">{company.name}</h2>
          <div className="company-meta">
            <span>{company.id === 'sk' ? '2011.07 – 2021.07'
              : (company.first === company.last ? company.first : company.first + ' – ' + company.last) + t(' 기록',' archive')}</span>
            <span>{t('개발 프로젝트 ' + company.projectCount + '건', company.projectCount + ' engineering projects')}</span>
          </div>
        </> : <>
          <h2>{list ? labels.all : year}</h2>
          {!list && <span>{period}</span>}
        </>}
      </div>
      <div className="index">
        <div className="filters">
          {(collection?.filters ?? topics).map(key => <button key={key} aria-pressed={key === category}
            disabled={key !== 'all' && !scope.some(item => (collection ? item[collection.id] : item.type) === key)}
            onClick={() => setCategory(key)}>{labels[key]}</button>)}
        </div>
        {primary.map(item => <Row key={item.ko} entry={item} en={en} fullDate={list} />)}
        {primary.length > 0 && related.length > 0 && <h3 className="related-heading">{relatedTitle}</h3>}
        {related.map(item => <Row key={item.ko} entry={item} en={en} fullDate />)}
        {company && company.parallelWork.length > 0 && (category === 'all' || category === 'project') && <>
          <h3 className="related-heading">{t('같은 시기 공개 프로젝트 · 회사 업무와 별도','Other public projects from this period')}</h3>
          {company.parallelWork.map(item => <Row key={item.ko} entry={item} en={en} fullDate />)}
        </>}
        {independent.length > 0 && <details className="independent" key={view + year + category}>
          <summary>
            {t('개인 프로젝트·오픈소스','Personal projects & open source')}
            <span>{independent.length}</span><ChevronDown aria-hidden="true" />
          </summary>
          {independent.map(item => <Row key={item.ko} entry={item} en={en} fullDate={list} />)}
        </details>}
        <button className="back" onClick={() => navigate('home')}>{t('처음으로','Back to top')} <ArrowUp /></button>
      </div>
      </>}
    </section>

    </>}
    {panel && <dialog ref={dialog} aria-label={panelTitle} onClose={() => setPanel(null)} onClick={event=>{
      if (event.target === dialog.current) dialog.current?.close()
    }}>
      <div className="sheet">
        <div className="sheet-title"><h2>{panelTitle}</h2>
          <button aria-label={t('닫기','Close')} onClick={() => dialog.current?.close()}><X /></button>
        </div>
        {panel === 'software' ? <div className="matches">{softwareProjects.map(item =>
          <Row key={item.ko} en={en} entry={item} fullDate />)}</div>
        : panel === 'record' ? <div className="matches"><Row en={en} entry={skills[selection.skill].entry} fullDate /></div>
        : panel === 'search' ? <>
          <input value={query} type="search" aria-label={search} placeholder={t('제목, 연도, 프로젝트','Title, year, project')} onChange={e=>setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                dialog.current?.close()
              }
            }} />
          <div className="matches">
            {matches.map(entry=><Row key={entry.ko} en={en} entry={entry} fullDate />)}
            {!matches.length && <p>{t('검색 결과가 없습니다.','No matches.')}</p>}
          </div>
        </> : <div className="bio">
          <h3>Hyeonsang Jeon</h3>
          <p>{role} {team}</p>
          <p>{t('AI 에이전트를 만들고, 실제 업무에서 모델의 품질과 비용을 측정합니다. 실험 결과는 코드와 글, 발표로 공유합니다.',
            'I build AI agents and measure how models perform on real work, including what they cost. I share the results through code, articles and talks.')}</p>
          <Contacts />
          {privacy}
        </div>}
      </div>
    </dialog>}
  </main>
}
