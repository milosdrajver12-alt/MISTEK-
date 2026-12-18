import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import type { Navigate } from '../useNavigation';
import { InternalLink, PageHero } from '../PageElements';
import { useState } from 'react';
import { services } from '../siteData';

export function ServicesPage({ navigate }: { navigate: Navigate }) {
  const [openServiceNumber, setOpenServiceNumber] = useState<string | null>(null);

  return (
    <main>
      <PageHero
        index="02 / 06"
        eyebrow="Naša ekspertiza"
        title={
          <>
            Šta možemo da
            <br />
            <em>napravimo</em> za vas?
          </>
        }
        description="Pogledajte kako se dizajn, sadržaj i funkcije sajta prilagođavaju vašem poslu."
      />
      <section className="services section-paper services-page">
        <div className="services-page-intro">
          <span>Od ideje do objave</span>
          <p>Otvorite uslugu za više detalja i primere primene.</p>
        </div>
        <div className="services-list" data-reveal>
          {services.map(({ number, title, description, detail, icon: Icon }) => {
            const isOpen = openServiceNumber === number;
            return (
              <article className={`service-row ${isOpen ? 'is-open' : ''}`} key={number}>
                <h2 className="service-heading">
                  <button
                    type="button"
                    className="service-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`service-${number}`}
                    aria-labelledby={`service-title-${number}`}
                    aria-describedby={`service-summary-${number}`}
                    onClick={() => setOpenServiceNumber(isOpen ? null : number)}
                  >
                    <span className="service-number">{number}</span>
                    <Icon className="service-icon" size={22} strokeWidth={1.4} aria-hidden="true" />
                    <span id={`service-title-${number}`} className="service-title">{title}</span>
                    <span id={`service-summary-${number}`} className="service-summary">{description}</span>
                    {isOpen ? (
                      <Minus className="service-plus" size={20} strokeWidth={1.3} aria-hidden="true" />
                    ) : (
                      <Plus className="service-plus" size={20} strokeWidth={1.3} aria-hidden="true" />
                    )}
                  </button>
                </h2>
                <p hidden={!isOpen} className="service-detail" id={`service-${number}`}>{detail}</p>
              </article>
            );
          })}
        </div>
        <div className="services-cta" data-reveal>
          <div className="services-cta-copy">
            <p className="eyebrow">
              <span /> Sledeći korak
            </p>
            <h2>
              Imate pitanje ili želite
              <br />
              nov <em>web sajt?</em>
            </h2>
            <p>
              Opišite čime se bavite i šta bi posetioci trebalo da mogu da urade na vašem sajtu.
            </p>
          </div>
          <div className="services-cta-actions">
            <InternalLink
              className="button button-light"
              path="/kontakt"
              navigate={navigate}
            >
              Pošaljite upit <ArrowUpRight size={17} />
            </InternalLink>
            <InternalLink className="text-link" path="/cenovnik" navigate={navigate}>
              Pogledajte cenovnik <ArrowUpRight size={16} />
            </InternalLink>
          </div>
        </div>
      </section>
    </main>
  );
}
