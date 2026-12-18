import { ArrowUpRight, Check } from 'lucide-react';
import type { Navigate } from '../useNavigation';
import { FlowSteps, InternalLink, PageHero } from '../PageElements';
import { useEffect } from 'react';
import { buildPlans, maintenancePlans } from '../plans';
import { workflowUrl } from '../workflow';

export function PricingPage({ navigate, picker }: { navigate: Navigate; picker: boolean }) {
  const selectedBuild = picker ? navigate.selection.build : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
    document
      .querySelectorAll('.pricing-page [data-reveal]')
      .forEach((el) => el.classList.add('is-visible'));
  }, [selectedBuild]);

  if (selectedBuild) {
    return (
      <main>
        <section className="pricing section-dark pricing-page pricing-page-picker">
          <FlowSteps step={2} navigate={navigate} />
          <div className="picker-head">
            <p className="eyebrow light">
              <span /> Mesečni paketi
            </p>
            <h1>
              Odaberite paket
              <br />
              <em>održavanja.</em>
            </h1>
            <p className="picker-note">
              Izabrali ste <strong>{selectedBuild.name}</strong> ({selectedBuild.price}{'\u00a0'}€). Hosting i
              održavanje se naplaćuju mesečno od dana pokretanja sajta.
            </p>
          </div>
          <div className="maintenance-grid">
            {maintenancePlans.map((plan, index) => (
              <article
                className={`plan-card ${plan.isPremium ? 'is-premium' : ''}`}
                key={plan.name}
              >
                {plan.isPremium && <span className="plan-flag">Premium paket</span>}
                <p className="card-kicker">{navigate.selection.maintenance === plan ? 'IZABRANO' : 'MISTEK'} / {String(index + 1).padStart(2, '0')}</p>
                <h2>{plan.name}</h2>
                <p className="plan-tagline">{plan.tagline}</p>
                <div className="plan-price">
                  <strong>{plan.price} €</strong>
                  <small>/ mesečno</small>
                </div>
                <p className="plan-includes">{plan.includes ?? 'Mesečno održavanje i ažuriranja'}</p>
                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <Check size={16} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                {plan.note && <p className="plan-note">{plan.note.replace(' €', '\u00a0€')}</p>}
                <InternalLink
                  className={`button ${plan.isPremium ? 'button-light' : 'button-outline'}`}
                  path="/kontakt"
                  href={workflowUrl('/kontakt', { build: selectedBuild, maintenance: plan })}
                  navigate={navigate}
                >
                  Izaberite {plan.name}
                  <ArrowUpRight size={16} />
                </InternalLink>
              </article>
            ))}
          </div>
          <a className="text-link general-link" href={workflowUrl('/kontakt', {})} onClick={navigate.onClick}>
            Pošaljite opšti upit bez paketa
          </a>
        </section>
      </main>
    );
  }

  return (
    <main>
      <PageHero
        index="04 / 06"
        eyebrow="Paketi i cene"
        title={<>Cenovnik</>}
        description={`Izradu plaćate jednokratno. Mesečni paketi počinju od ${Math.min(...maintenancePlans.map(plan => Number(plan.price)))}\u00a0€ i naplaćuju se od pokretanja sajta.`}
      />
      <section className="pricing section-dark pricing-page">
        <FlowSteps step={1} navigate={navigate} />
        <div className="pricing-header">
          <span className="offer-badge">Izrada sajta</span>
          <p>Uporedite broj stranica i uključene funkcije. U sledećem koraku birate samo hosting ili paket sa održavanjem.</p>
        </div>
        <div className="build-grid" data-reveal>
          {buildPlans.map((plan, index) => (
            <article className="plan-card build-card" key={plan.name}>
              <p className="card-kicker">{navigate.selection.build === plan ? 'IZABRANO' : 'MISTEK'} / {String(index + 1).padStart(2, '0')}</p>
              <h2>{plan.name}</h2>
              <p className="plan-tagline">
                {plan.range} — {plan.tagline}
              </p>
              <div className="plan-price">
                <strong>{plan.price} €</strong>
                <small>jednokratno</small>
              </div>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.note && <p className="plan-note">{plan.note.replace(' €', '\u00a0€')}</p>}
              <button
                type="button"
                className="button button-outline"
                onClick={() => navigate.open(workflowUrl('/cenovnik', { ...navigate.selection, build: plan }, true))}
              >
                Izaberite {plan.name} <ArrowUpRight size={16} />
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
