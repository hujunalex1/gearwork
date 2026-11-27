import { useState, useEffect, useCallback } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'lesson'; slug: string }
  | { name: 'tools' }
  | { name: 'parts' }
  | { name: 'glossary' };

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#/, '') || '/';
  if (clean === '/' || clean === '') return { name: 'home' };
  if (clean.startsWith('/learn/')) {
    const slug = clean.slice('/learn/'.length).replace(/\/$/, '');
    if (slug) return { name: 'lesson', slug };
  }
  if (clean === '/tools') return { name: 'tools' };
  if (clean === '/parts') return { name: 'parts' };
  if (clean === '/glossary') return { name: 'glossary' };
  return { name: 'home' };
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (window.location.hash !== `#${normalized}`) {
      window.location.hash = `#${normalized}`;
    } else {
      setRoute(parseHash(`#${normalized}`));
    }
  }, []);

  return { route, navigate };
}
