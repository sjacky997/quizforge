import { useEffect, useState } from 'react';

export type AppRoute = { name: 'home' } | { name: 'subject'; id: string };

function parseRoute(hash: string): AppRoute {
  const path = hash.replace(/^#\/?/, '').split('/')[0];
  if (!path) return { name: 'home' };

  try {
    return { name: 'subject', id: decodeURIComponent(path) };
  } catch {
    return { name: 'subject', id: path };
  }
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
