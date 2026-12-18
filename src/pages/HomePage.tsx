import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { Navigate } from '../useNavigation';
import { InternalLink } from '../PageElements';


export function HomePage({ navigate }: { navigate: Navigate }) {
  const currentYear = new Date().getFullYear();

  return (
    <main>
      <section className="hero section-dark">
        <div className="home-stars" aria-hidden="true">
          {Array.from({ length: 22 }, (_, index) => (
            <span className="falling-star" key={`star-${index}`} />
          ))}
          <span className="shooting-star shooting-star-1" />
          <span className="shooting-star shooting-star-2" />
          <span className="shooting-star shooting-star-3" />
          <span className="shooting-star shooting-star-4" />
        </div>
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
        <div className="hero-rail" aria-hidden="true">
          <span>01</span>
          <i />
          <span>STUDIO / {currentYear}</span>
        </div>
        <div className="hero-content">
          <p className="eyebrow light">
            <span /> Studio za izradu web sajtova
          </p>
          <h1>
            Vaš biznis zaslužuje <em>digitalni identitet</em> koji se izdvaja.
          </h1>
          <p className="hero-intro">
            Od jedne stranice do kompletnog poslovnog sajta, pomažemo vam da predstavite ponudu i olakšate klijentima da vas pronađu i kontaktiraju.
          </p>
          <div className="hero-actions">
            <InternalLink className="button button-light" path="/cenovnik" navigate={navigate}>
              Pogledajte pakete <ArrowUpRight size={17} />
            </InternalLink>
            <span className="hero-actions-or" aria-hidden="true">
              ili
            </span>
            <InternalLink className="button button-outline" path="/portfolio" navigate={navigate}>
              Pogledajte naš rad <ArrowDownRight size={17} />
            </InternalLink>
          </div>
        </div>
        <div className="hero-mark" aria-hidden="true">
          <span className="mark-label">M / 01</span>
          <picture>
            <source media="(min-width: 721px)" srcSet="/hero-logo.webp" />
            <img src="/logo.webp" alt="" width={170} height={170} />
          </picture>
          <span className="mark-caption">
            Vaša vizija.
            <br />
            Naša kreacija.
          </span>
        </div>
        <div className="hero-footer" aria-hidden="true">
          <span>Web dizajn</span>
          <span>Razvoj</span>
          <span>Identitet</span>
          <span>↘</span>
        </div>
      </section>
      <section className="home-paths section-paper" data-reveal>
        <div>
          <p className="eyebrow">
            <span /> Istražite MISTEK
          </p>
          <h2>
            Jedna ideja.
            <br />
            <em>Više mogućnosti.</em>
          </h2>
        </div>
        <div className="home-path-grid">
          <InternalLink className="home-path-card" path="/usluge" navigate={navigate}>
            <span>01 / Usluge</span>
            <strong>Šta možemo da napravimo za vas?</strong>
            <ArrowUpRight size={19} aria-hidden="true" />
          </InternalLink>
          <InternalLink className="home-path-card" path="/o-nama" navigate={navigate}>
            <span>02 / O nama</span>
            <strong>Kako izgleda saradnja sa nama?</strong>
            <ArrowUpRight size={19} aria-hidden="true" />
          </InternalLink>
          <InternalLink className="home-path-card" path="/kontakt" navigate={navigate}>
            <span>03 / Kontakt</span>
            <strong>Pošaljite nam pitanje ili ideju.</strong>
            <ArrowUpRight size={19} aria-hidden="true" />
          </InternalLink>
        </div>
      </section>
    </main>
  );
}
