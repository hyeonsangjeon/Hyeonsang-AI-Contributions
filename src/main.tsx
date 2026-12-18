import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter-tight/wght.css'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './style.css'
import './realworks.css'
import './home.css'
import './skills.css'
import App from './App'
import { currentPage } from './pages'
import mark from './mark.svg'

// Keep relative assets and links anchored at the site root across pushState calls.
const base = document.querySelector('base')!
base.href = document.baseURI
const root = document.getElementById('root')!
const initialPage = currentPage()
const english = localStorage.getItem('lang') === 'en'
const app = <App initialPage={initialPage} english={english} mark={mark} />
if (root.dataset.page === initialPage && !english && !history.state?.fromMap) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
