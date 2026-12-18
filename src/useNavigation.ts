import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { pageMeta, missingPage, siteOrigin, type Path } from './metadata';
import { readRoute, remember, workflowUrl, type Selection } from './workflow';

export type Navigate = {
  selection: Selection;
  href: (path: Path) => string;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  open: (url: string, options?: { preserveScroll?: boolean }) => void;
};

export function useNavigation(initialRoute: ReturnType<typeof readRoute>) {
  const [route, setRoute] = useState(initialRoute);
  const { path: currentPath, selection, picker } = route;
  const screen = picker ? 'maintenance' : currentPath;
  const previousScreen = useRef(screen);

  useEffect(() => {
    if (previousScreen.current === screen) return;
    previousScreen.current = screen;
    const heading = document.querySelector('main h1');
    if (heading instanceof HTMLElement) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [screen]);

  useEffect(() => {
    remember(selection);
    if (currentPath !== '/kontakt' && currentPath !== '/cenovnik') return;
    // Snapshot even a neutral entry so Back never inherits a later selection.
    const target = new URL(workflowUrl(currentPath, selection, picker), location.origin);
    const url = new URL(location.href);
    url.pathname = target.pathname;
    for (const key of ['izrada', 'odrzavanje', 'korak', 'upit']) {
      url.searchParams.delete(key);
    }
    target.searchParams.forEach((value, key) => url.searchParams.set(key, value));
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }, [currentPath, selection, picker]);

  useEffect(() => {
    const handlePopState = () => setRoute(previous => readRoute(previous.selection));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.getElementById('root')?.removeAttribute('data-page');
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (elements.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    elements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [currentPath]);

  useEffect(() => {
    const { title, description } = currentPath ? pageMeta[currentPath] : missingPage;
    document.title = title;
    const setMeta = (selector: string, value: string) =>
      document.querySelectorAll(selector).forEach(tag => tag.setAttribute('content', value));
    setMeta('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', description);
    setMeta('meta[property="og:title"], meta[name="twitter:title"]', title);
    setMeta('meta[name="robots"]', currentPath ? 'index,follow' : 'noindex');
    if (!currentPath) {
      document.querySelector('link[rel="canonical"]')?.remove();
      document.querySelector('meta[property="og:url"]')?.remove();
      return;
    }

    // A visitor can follow a recovery link without reloading the static 404 page.
    const url = siteOrigin + currentPath;
    const canonical = document.querySelector('link[rel="canonical"]') ?? document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    canonical.setAttribute('href', url);
    if (!canonical.isConnected) document.head.appendChild(canonical);
    const ogUrl = document.querySelector('meta[property="og:url"]') ?? document.createElement('meta');
    ogUrl.setAttribute('property', 'og:url');
    ogUrl.setAttribute('content', url);
    if (!ogUrl.isConnected) document.head.appendChild(ogUrl);
  }, [currentPath]);

  const navigate: Navigate = {
    selection,
    href: path => workflowUrl(path, selection),
    open(url, options) {
      if (url !== location.pathname + location.search + location.hash) {
        history.pushState({}, '', url);
        setRoute(readRoute(selection));
      }
      if (!options?.preserveScroll) window.scrollTo(0, 0);
    },
    onClick(event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const { pathname, search, hash } = event.currentTarget;
      navigate.open(pathname + search + hash);
    },
  };

  return { currentPath, picker, navigate };
}
