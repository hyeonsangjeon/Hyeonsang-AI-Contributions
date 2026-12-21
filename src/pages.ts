import { projects, projectPath, type ProjectId } from './projects'

export const pages = ['home', 'skills', ...Object.keys(projects) as ProjectId[]] as const
export type Page = typeof pages[number]

export function isEnglishHome() {
  return location.pathname.replace(/index\.html$/, '') === new URL('en/', document.baseURI).pathname
}

export function pagePath(page: Page) {
  if (page === 'home') return './'
  return page === 'skills' ? 'skills/' : projectPath(page)
}

export function pageAt(path: string): Page {
  const clean = path.replace(/index\.html$/, '').replace(/\/?$/, '/')
  return pages.find(page => clean.endsWith('/' + pagePath(page))) ?? 'home'
}

export function currentPage(): Page {
  if (location.hash.startsWith('#/')) {
    const legacy = pageAt(location.hash.slice(1))
    if (legacy !== 'home') {
      history.replaceState(history.state, '', new URL(pagePath(legacy) + location.search, document.baseURI))
      return legacy
    }
  }
  return pageAt(location.pathname)
}

export function pageInfo(page: Page, en: boolean) {
  const author = en ? 'Hyeonsang Jeon' : '전현상 · Hyeonsang Jeon'
  if (page === 'home') return {
    title: author + ' | Software & AI Engineering',
    description: en
      ? 'How I designed a multi-tenant Data & AI Platform at SK C&C, built model training and deployment workshops at AWS and developed an AI evaluation pipeline at Microsoft.'
      : 'SK C&C의 멀티테넌트 Data & AI Platform, AWS의 모델 학습·배포 실습, Microsoft의 AI 평가 파이프라인을 어떻게 설계하고 구현했는지 소개합니다.',
  }
  if (page === 'skills') return {
    title: (en ? 'Engineering skills' : '기술 지도') + ' | ' + author,
    description: en
      ? 'Explore my work in image deblurring, Java, multi-tenant analytics, model training with Kubernetes and Katib, and AI agents.'
      : '영상 디블러링 연구부터 Java 마스킹 엔진, 멀티테넌트 분석 환경, Kubernetes와 Katib 기반 모델 학습 엔진, AI 에이전트까지 기술별로 프로젝트를 살펴봅니다.',
  }
  const project = projects[page]
  return {
    title: project.name.join(' ') + ' · ' + project.subtitle[en ? 1 : 0] + ' | ' + author,
    description: project.intro[en ? 1 : 0],
  }
}
