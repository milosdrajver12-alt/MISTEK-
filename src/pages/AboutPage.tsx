import { ArrowUpRight } from 'lucide-react';
import type { Navigate } from '../useNavigation';
import { InternalLink, PageHero } from '../PageElements';
import { collaborationSteps } from '../siteData';

export function AboutPage({ navigate }: { navigate: Navigate }) {
  return (
    <main>
      <PageHero
        index="06 / 06"
        eyebrow="MISTEK DIGITAL WEB"
        title={
          <>
            Mi stvaramo vašu
            <br />
            <em>online prisutnost.</em>
          </>
        }
        description="Bavimo se dizajnom i izradom poslovnih sajtova, od organizacije sadržaja do objave i održavanja."
      />
      <section className="about section-light about-page">
        <div className="about-stamp" aria-hidden="true">
          <span>MISTEK</span>
          <span>O NAMA / 06</span>
        </div>
        <div className="about-copy">
          <p className="eyebrow">
            <span /> Naš pristup
          </p>
          <p className="about-lead">
            Počinjemo od pitanja koja vam klijenti najčešće postavljaju. Ako žele da vide prethodne radove, ističemo galeriju. Ako dolaze na vašu adresu, u prvi plan stavljamo mapu, radno vreme i broj telefona.
          </p>
          <div className="about-principles" data-reveal>
            <div>
              <span>01</span>
              <strong>Jasna struktura</strong>
              <p>Zajedno biramo šta ide na početnu stranu, a čemu treba posebna stranica.</p>
            </div>
            <div>
              <span>02</span>
              <strong>Prepoznatljiv izgled</strong>
              <p>Boje, tipografiju i fotografije usklađujemo sa vašim logotipom i postojećim materijalima.</p>
            </div>
            <div>
              <span>03</span>
              <strong>Funkcionalan rezultat</strong>
              <p>Proveravamo kako se sa telefona šalje upit, pokreće poziv i otvara mapa.</p>
            </div>
          </div>
          <div className="about-signature">
            M<span>·</span>D<span>·</span>W <small>digital studio</small>
          </div>
        </div>
      </section>
      <section className="about-process section-paper" data-reveal>
        <div className="about-process-head">
          <div>
            <p className="eyebrow">
              <span /> Proces rada
            </p>
            <h2>
              Kako izgleda
              <br />
              <em>saradnja.</em>
            </h2>
          </div>
          <InternalLink className="text-link" path="/cenovnik" navigate={navigate}>
            Uporedite pakete <ArrowUpRight size={16} />
          </InternalLink>
        </div>
        <div className="process-grid">
          {collaborationSteps.map(({ step, title, description }) => (
            <article className="process-card" key={step}>
              <span>{step}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
