import { defineConfig, runnerImport, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createElement } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { profile } from './src/archive'
import { pageAt, pageInfo, pagePath, pages, type Page } from './src/pages'

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Hyeonsang Jeon',
  alternateName: '전현상',
  jobTitle: 'Senior Solution Engineer',
  worksFor: { '@type': 'Organization', name: 'Microsoft' },
  sameAs: [profile.github, profile.linkedin],
}

function metadata(page: Page, url: string, english = false) {
  const {title, description} = pageInfo(page, english)
  const tags = [
    createElement('title', null, title),
    createElement('meta', {name:'description', content:description}),
    createElement('link', {rel:'canonical', href:url}),
    createElement('meta', {property:'og:title', content:title}),
    createElement('meta', {property:'og:description', content:description}),
    createElement('meta', {property:'og:url', content:url}),
    createElement('script', {type:'application/ld+json'}, JSON.stringify(person)),
  ]
  if (url === 'https://hyeonsangjeon.com/') {
    tags.push(createElement('meta', {
      name: 'naver-site-verification', content: '303e19df388423c8622519ba42d36a3a92502235',
    }))
    tags.push(createElement('meta', {
      name: 'google-site-verification', content: '2wRsw_-plX7Mi0K5YUJnGjG8rjQJb0HEd4Lp0Ey4vaI',
    }))
  }
  return tags.map(tag => renderToStaticMarkup(tag)).join('\n    ')
}

// Render the same React tree as the client, using the final Vite asset names.
function portfolioPages(): Plugin {
  let base: string
  return {
    name: 'portfolio-pages',
    enforce: 'post',
    configResolved(config) { base = config.base },
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html
      const page = pageAt((ctx.originalUrl ?? '/').split('?')[0])
      return html.replace('<!--page-meta-->', metadata(page, base + pagePath(page)))
    },
    async generateBundle(_, bundle) {
      const {module: {default: App}} = await runnerImport<typeof import('./src/App')>('/src/App.tsx', {
        esbuild: {jsx: 'automatic'},
      })
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('Missing portfolio HTML template')
      const template = String(index.source)
      function asset(name: string) {
        const file = Object.values(bundle).find(item => item.type === 'asset' && item.names.includes(name))
        if (!file) throw new Error('Missing portfolio asset: ' + name)
        return base + file.fileName
      }
      const mark = asset('mark.svg')
      const urls: string[] = []
      const renderPage = (page: Page, path: string, english = false) => {
        const url = base + path
        urls.push(url)
        const root = base === './' && path ? '../'.repeat(path.split('/').length - 1) : base
        const body = renderToString(createElement(App, {initialPage:page, mark, english}))
        const html = english ? template.replace('<html lang="ko"', '<html lang="en"')
          .replace('content="ko_KR"', 'content="en_US"') : template
        const source = html
          .replace('<base href="/"', `<base href="${root}"`)
          .replace('<!--page-meta-->', () => metadata(page, url, english))
          .replace('<div id="root"><!--page-body-->', () => `<div id="root" data-page="${page}">${body}`)
        if (!path) index.source = source
        else this.emitFile({type:'asset',fileName:path + 'index.html',source})
      }
      for (const page of pages) renderPage(page, page === 'home' ? '' : pagePath(page))
      renderPage('home', 'en/', true)
      if (base === 'https://hyeonsangjeon.com/') {
        const fileName = 'naver807334f973a99da9e55a84850c42ebf3.html'
        this.emitFile({type:'asset', fileName, source:'naver-site-verification: ' + fileName})
      }
      // Use the deployment URL supplied via vite build --base, never a guessed hostname.
      if (base.startsWith('https://')) {
        const items = urls.map(url => `  <url><loc>${url.replaceAll('&','&amp;')}</loc></url>`)
        this.emitFile({type:'asset',fileName:'sitemap.xml',source:[
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...items, '</urlset>',
        ].join('\n')})
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), portfolioPages()],
  base: './',
})
