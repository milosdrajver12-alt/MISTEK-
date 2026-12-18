import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowRight, ArrowUp, ArrowUpRight, Instagram, Menu, X } from 'lucide-react';
import { contactInfo, navItems, type Path } from './siteData';
import type { Navigate } from './useNavigation';

type SiteChromeProps = {
  currentPath: Path | null;
  navigate: Navigate;
  children: ReactNode;
  currentYear: number;
};

function SiteHeader({
  currentPath,
  navigate,
  scrollProgress,
}: {
  currentPath: Path | null;
  navigate: Navigate;
  scrollProgress: number;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        toggleRef.current?.focus();
        setIsMenuOpen(false);
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const desktop = window.matchMedia('(min-width: 721px)');
    const closeMenu = () => setIsMenuOpen(false);
    desktop.addEventListener('change', closeMenu);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      desktop.removeEventListener('change', closeMenu);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isMenuOpen]);

  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>) => {
    navigate.onClick(event);
    setIsMenuOpen(false);
  };

  return (
    <header className="site-header" ref={headerRef}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsMenuOpen(false);
      }}>
      <a
        className="brand"
        onFocus={() => setIsMenuOpen(false)}
        href="/"
        onClick={handleNavigate}
        aria-label="MISTEK DIGITAL WEB početna"
      >
        <img src="/logo.webp" alt="MISTEK DIGITAL WEB logo" width={63} height={63} />
        <span className="brand-copy">
          <strong>MISTEK</strong>
          <small>DIGITAL WEB</small>
        </span>
      </a>
      <button
        type="button"
        ref={toggleRef}
        className="menu-toggle"
        onClick={() => setIsMenuOpen((open) => !open)}
        aria-label={isMenuOpen ? 'Zatvori meni' : 'Otvori meni'}
        aria-expanded={isMenuOpen}
        aria-controls="main-navigation"
      >
        {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav
        id="main-navigation"
        className={`main-nav ${isMenuOpen ? 'is-open' : ''}`}
        aria-label="Glavna navigacija"
      >
        {navItems.filter(item => item.path !== '/kontakt' || currentPath === '/kontakt').map(({ label, path }) => (
          <a
            className={currentPath === path ? 'is-active' : ''}
            href={navigate.href(path)}
            onClick={handleNavigate}
            aria-current={currentPath === path ? 'page' : undefined}
            key={path}
          >
            {label}
          </a>
        ))}
        {currentPath !== '/kontakt' && (
          <a className="nav-cta" href={navigate.href('/kontakt')} onClick={handleNavigate}>
            Kontakt <ArrowUpRight size={15} />
          </a>
        )}
      </nav>
      <div className="scroll-progress" aria-hidden="true">
        <span style={scrollProgress ? { transform: `scaleX(${scrollProgress})` } : undefined} />
      </div>
    </header>
  );
}

function SiteFooter({ currentPath, navigate, currentYear }: { currentPath: Path | null; navigate: Navigate; currentYear: number }) {

  return (
    <footer className="site-footer section-dark">
      <div className="footer-main">
        <a
          className="brand footer-brand"
          href="/"
          onClick={navigate.onClick}
          aria-label="MISTEK DIGITAL WEB početna"
        >
          <img src="/logo.webp" alt="MISTEK DIGITAL WEB logo" width={63} height={63} />
          <span className="brand-copy">
            <strong>MISTEK</strong>
            <small>DIGITAL WEB</small>
          </span>
        </a>
        <p>
          Vaša vizija.
          <br />
          <em>Naša kreacija.</em>
        </p>
        <div className="footer-contact">
          <span>Kontakt</span>
          <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
          <a href={contactInfo.phoneHref}>{contactInfo.phoneDisplay}</a>
        </div>
        <div className="footer-social">
          <span>Pratite nas</span>
          <a
            href={contactInfo.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <Instagram size={18} />
          </a>
        </div>
      </div>
      <nav className="footer-nav" aria-label="Navigacija u dnu stranice">
        {navItems.map(({ label, path }) => (
          <a
            className={currentPath === path ? 'is-active' : ''}
            href={navigate.href(path)}
            onClick={navigate.onClick}
            aria-current={currentPath === path ? 'page' : undefined}
            key={path}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="footer-bottom">
        <span>© {currentYear} MISTEK DIGITAL WEB</span>
        <span>Izrađeno sa pažnjom.</span>
      </div>
    </footer>
  );
}

function MobileNextPage({
  currentPath,
  navigate,
}: {
  currentPath: Path | null;
  navigate: Navigate;
}) {
  // Other pages already end in a link to the next destination or a package choice.
  if (currentPath !== '/usluge' && currentPath !== '/kontakt') return null;
  const currentIndex = navItems.findIndex((item) => item.path === currentPath);
  if (currentIndex === -1) return null;

  const nextIndex = currentIndex + 1;
  const nextItem = navItems[nextIndex];
  const nextNumber = String(nextIndex + 1).padStart(2, '0');
  const totalPages = String(navItems.length).padStart(2, '0');

  return (
    <div className="mobile-next-wrap">
      <a
        className="mobile-next-card"
        href={navigate.href(nextItem.path)}
        onClick={navigate.onClick}
      >
        <div className="mobile-next-meta">
          <span>
            Sledeća strana ·{' '}
            {nextNumber} / {totalPages}
          </span>
          <strong>{nextItem.label}</strong>
        </div>
        <span className="mobile-next-arrow" aria-hidden="true">
          <ArrowRight size={18} />
        </span>
      </a>
    </div>
  );
}

export function SiteChrome({ currentPath, navigate, children, currentYear }: SiteChromeProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateScroll = () => {
      const scrollY = window.scrollY;
      setShowBackToTop(scrollY > 360);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [currentPath]);

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('main-content')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Preskoči na sadržaj
      </a>
      <SiteHeader currentPath={currentPath} navigate={navigate} scrollProgress={scrollProgress} />
      <div id="main-content" tabIndex={-1} className="page-transition" key={currentPath ?? 'not-found'}>
        {children}
        <MobileNextPage currentPath={currentPath} navigate={navigate} />
      </div>
      <SiteFooter currentPath={currentPath} navigate={navigate} currentYear={currentYear} />
      <button
        type="button"
        className={`back-to-top ${showBackToTop ? 'is-visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Nazad na vrh stranice"
        tabIndex={showBackToTop ? 0 : -1}
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
