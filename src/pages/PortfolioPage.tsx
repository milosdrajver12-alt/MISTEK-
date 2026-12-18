import { ArrowUpRight } from 'lucide-react';
import type { Navigate } from '../useNavigation';
import { InternalLink, PageHero } from '../PageElements';
import { ironPrideUrl } from '../siteData';

export function PortfolioPage({ navigate }: { navigate: Navigate }) {
  return (
    <main>
      <PageHero
        index="03 / 06"
        eyebrow="Odabrani rad"
        title={
          <>
            Naši
            <br />
            <em>projekti.</em>
          </>
        }
        description="Kako smo predstavili odgajivačnicu IRON PRIDE, njene pse i način rada."
      />
      <section className="portfolio section-dark portfolio-page">
        <div className="case-study">
          <div className="case-meta">
            <span>01 / 01</span>
            <span>Web prezentacija</span>
            <span>2025</span>
          </div>
          <a
            className="project-preview"
            href={ironPrideUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="browser-bar" aria-hidden="true">
              <div className="browser-dots">
                <span />
                <span />
                <span />
              </div>
              <div className="browser-address">odgajivacnicaironpride.vercel.app</div>
              <span className="browser-status">LIVE</span>
            </div>
            <div className="browser-viewport">
              <img
                src="/portfolio-ironpride.webp"
                alt="Početna strana sajta odgajivačnice IRON PRIDE"
                srcSet="/portfolio-ironpride.webp 800w, /ironpride-wide.webp 1280w"
                sizes="(max-width: 720px) calc(100vw - 42px), (max-width: 1226px) 84vw, 1028px"
                width={1280}
                height={782}
                fetchPriority="high"
                decoding="async"
              />
              <span className="preview-badge">
                Otvori projekat <ArrowUpRight size={18} />
              </span>
            </div>
          </a>
          <div className="case-details">
            <div>
              <p className="eyebrow light">
                <span /> Odgajivačnica pasa
              </p>
              <h2>
                IRON
                <br />
                <em>PRIDE</em>
              </h2>
            </div>
            <div className="case-description">
              <p>
                Na početnoj strani fotografija psa i deteta uvodi posetioca u priču o odgajivačnici.
                Odmah ispod naziva nalaze se dugmad „Upoznajte nas“ i „Zakažite razgovor“.
              </p>
              <p>
                Usluge pansiona i pripreme za izložbe opisane su uz fotografije pasa, a kontakt podaci su dostupni posetiocima koji žele da se raspitaju o boravku.
              </p>
            </div>
          </div>
        </div>
        <div className="portfolio-cta" data-reveal>
          <div>
            <p className="eyebrow light">
              <span /> Sledeći korak
            </p>
            <h2>
              Spremni za vaš
              <br />
              <em>poslovni sajt?</em>
            </h2>
          </div>
          <InternalLink className="button button-light" path="/cenovnik" navigate={navigate}>
            Pogledajte cenovnik <ArrowUpRight size={17} />
          </InternalLink>
        </div>
      </section>
    </main>
  );
}
