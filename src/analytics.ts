const id = import.meta.env.VITE_GA_MEASUREMENT_ID ?? ''
const origin = 'https://hyeonsangjeon.com'
const preference = 'portfolio-analytics'
export type Choice = 'views' | 'allow' | 'deny'

declare global {
  interface Window {
    dataLayer?: IArguments[]
    gtag?: (...args: unknown[]) => void
  }
}

export function analyticsAvailable() {
  return /^G-[A-Z0-9]+$/.test(id) && (location.origin === origin || import.meta.env.DEV)
}

export function readChoice(): Choice {
  try {
    const stored = localStorage.getItem(preference)
    return stored === 'allow' || stored === 'deny' ? stored : 'views'
  } catch {
    return 'views'
  }
}

let mode: Choice = 'deny'
let lastPage = ''

function start() {
  const queue = window.dataLayer ??= []
  // The Google tag consumes arguments objects, including calls queued before it loads.
  window.gtag = function () { queue.push(arguments) }
  window.gtag('consent', 'default', {
    analytics_storage: mode === 'allow' ? 'granted' : 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  })
  // Suppress the automatic landing hit before initialization: it uses the raw URL and referrer.
  window.gtag('set', 'send_page_view', false)
  window.gtag('set', 'ads_data_redaction', true)
  window.gtag('js', new Date())
  window.gtag('config', id, {
    send_page_view: false,
    allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_domain: 'none', cookie_expires: 60 * 60 * 24 * 90,
  })
  const script = document.createElement('script')
  script.async = true
  script.referrerPolicy = 'origin'
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  document.head.append(script)
}

function setMode(next: Choice) {
  if (mode === next) return
  Reflect.set(window, 'ga-disable-' + id, next === 'deny')
  if (next === 'deny') lastPage = ''
  if (mode === 'allow' || next === 'allow') {
    window.gtag?.('consent', 'update', {analytics_storage: next === 'allow' ? 'granted' : 'denied'})
    if (mode === 'allow') {
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        const expired = name + '=; Path=/; Max-Age=0; Secure'
        document.cookie = expired
        document.cookie = expired + '; Domain=' + location.hostname
      }
    }
  }
  mode = next
}

export function saveChoice(value: Choice) {
  try { localStorage.setItem(preference, value) } catch { /* Use this page's choice only. */ }
  if (value === 'deny') setMode(value)
}

export function watchChoice(update: (choice: Choice) => void) {
  if (!analyticsAvailable()) return
  const sync = (event?: StorageEvent) => {
    if (event?.key != null && event.key !== preference) return
    const choice = readChoice()
    if (choice === 'deny') setMode(choice)
    update(choice)
  }
  sync()
  window.addEventListener('storage', sync)
  return () => window.removeEventListener('storage', sync)
}

// Disable Enhanced Measurement on this stream: the router owns page views and link clicks.
export function trackPage(canonical: string, choice: Choice) {
  if (!analyticsAvailable() || location.origin !== origin || !import.meta.env.PROD) return
  setMode(choice)
  if (mode === 'deny' || lastPage === canonical) return
  const page = new URL(canonical)
  if (mode === 'allow') {
    const params = new URLSearchParams(location.search)
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_id']) {
      const value = params.get(key)
      if (value && /^[\p{L}\p{N}_. -]{1,100}$/u.test(value)) page.searchParams.set(key, value)
    }
  }
  const referrer = lastPage || (document.referrer ? new URL(document.referrer).origin : '')
  const fields = {page_location: page.href, page_title: document.title, page_referrer: referrer}
  if (!window.gtag) start()
  window.gtag?.('set', fields)
  window.gtag?.('event', 'page_view', fields)
  lastPage = canonical
}

export function selectArchive(group: 'company' | 'collection', name: string) {
  if (mode === 'allow') window.gtag?.('event', 'select_content', {content_type: group, content_id: name})
}

export function trackLink(link: HTMLAnchorElement) {
  if (mode !== 'allow' || !/^https?:$/.test(link.protocol)) return
  const fields = {link_domain: link.hostname, link_url: link.origin + link.pathname}
  if (/\.pdf$/i.test(link.pathname)) {
    window.gtag?.('event', 'file_download', {
      ...fields, file_extension: 'pdf', file_name: link.pathname.split('/').at(-1),
    })
  } else if (link.origin !== origin) {
    window.gtag?.('event', 'click', {...fields, outbound: true})
  }
}
