import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {clearCachesAndReload} from './components/PWA.tsx';
import './index.css';

// Strip internal cache-busting param after a version refresh so URLs stay clean
if (typeof window !== 'undefined' && window.location.search.includes('_v=')) {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete('_v');
  window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
}

// Recover automatically if a user clicks a lazy-loaded route after a new deploy replaced old chunks
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    const key = 'mc360_preload_reload_at';
    const last = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - last > 15_000) {
      sessionStorage.setItem(key, String(Date.now()));
      void clearCachesAndReload();
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
