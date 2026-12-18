import { AlertCircle, Check, Instagram, Mail, Phone, Send } from 'lucide-react';
import type { Navigate } from '../useNavigation';
import { FlowSteps } from '../PageElements';
import { useState, useEffect, useRef } from 'react';
import { contactInfo } from '../siteData';
import type { useInquiry } from '../useInquiry';
import { buildPlans, maintenancePlans, buildTopicFor, maintenanceTopicFor } from '../plans';
import { workflowUrl } from '../workflow';

export function ContactPage({ navigate, inquiry }: { navigate: Navigate; inquiry: ReturnType<typeof useInquiry> }) {
  const { field, submit, pending, formStatus, errorMessage, submittedTopic } = inquiry;
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { build, maintenance } = navigate.selection;
  const selectedTopic = build
    ? `${buildTopicFor(build)} + ${maintenance ? maintenanceTopicFor(maintenance) : 'Održavanje nije odabrano'}`
    : 'Opšti upit';
  const previousSubmission = submittedTopic !== null && submittedTopic !== selectedTopic;

  useEffect(() => {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && focused.matches('.topic-pill:focus')) {
      focused.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [selectedTopic]);

  useEffect(() => {
    if (formStatus !== 'success' && formStatus !== 'error') return;
    const feedback = feedbackRef.current;
    if (!feedback) return;
    if (document.activeElement === document.body) feedback.focus({ preventScroll: true });
    feedback.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [formStatus, submittedTopic]);

  const choose = (selection: Navigate['selection']) => {
    if (pending) return;
    inquiry.clearFeedback();
    navigate.open(workflowUrl('/kontakt', selection), { preserveScroll: true });
  };

  return (
    <main>
      <section className="contact section-dark contact-page">
        <div className="contact-heading">
          <FlowSteps step={3} navigate={navigate} />
          <p className="eyebrow light">
            <span /> Kontakt
          </p>
          <h1>
            Vaša ideja počinje
            <br />
            jednom <em>porukom.</em>
          </h1>
          <p>Navedite delatnost, koje stranice su vam potrebne i da li već imate tekstove i fotografije.</p>
          <div className="contact-direct">
            <a href={`mailto:${contactInfo.email}`}>
              <Mail size={16} aria-hidden="true" /> {contactInfo.email}
            </a>
            <a href={contactInfo.phoneHref}>
              <Phone size={16} aria-hidden="true" /> {contactInfo.phoneDisplay}
            </a>
            <a href={contactInfo.instagramUrl} target="_blank" rel="noopener noreferrer">
              <Instagram size={16} aria-hidden="true" /> {contactInfo.instagramHandle}
            </a>
          </div>
        </div>
        <form className="contact-form" onSubmit={event => submit(event, selectedTopic)}>
          <fieldset disabled={!ready || pending} aria-busy={pending}>
            <input
              type="checkbox"
              name="botcheck"
              className="honeypot-field"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <p className="selection-summary">
              Vaš izbor: {selectedTopic}
            </p>
            <div className="topic-field">
              <span className="topic-label">Izrada sajta</span>
              <div className="topic-selector" role="group" aria-label="Izbor paketa za izradu sajta">
                <button type="button" className={`topic-pill ${!build ? 'is-selected' : ''}`}
                  aria-pressed={!build} onClick={() => choose({})}>
                  Opšti upit
                </button>
                {buildPlans.map(plan => (
                  <button key={plan.id} type="button"
                    className={`topic-pill ${build === plan ? 'is-selected' : ''}`}
                    aria-pressed={build === plan}
                    onClick={() => choose({ build: plan, maintenance })}>
                    {buildTopicFor(plan)}
                  </button>
                ))}
              </div>
            </div>
            {build && (
              <div className="topic-field">
                <span className="topic-label">Održavanje i hosting</span>
                <div className="topic-selector" role="group" aria-label="Izbor paketa održavanja">
                  {maintenancePlans.map(plan => (
                    <button key={plan.id} type="button"
                      className={`topic-pill ${maintenance === plan ? 'is-selected' : ''}`}
                      aria-pressed={maintenance === plan}
                      onClick={() => choose({ build, maintenance: plan })}>
                      {maintenanceTopicFor(plan)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <label>
              Ime i prezime
              <input
                name="name"
                type="text"
                placeholder="Unesite vaše ime"
                autoComplete="name"
                {...field('name')}
                required
              />
            </label>
            <label>
              Email adresa
              <input
                name="email"
                type="email"
                placeholder="Unesite vašu email adresu"
                autoComplete="email"
                {...field('email')}
                required
              />
            </label>
            <label>
              Broj telefona (opciono)
              <input
                name="phone"
                type="tel"
                placeholder="+381 6X XXX XXXX"
                autoComplete="tel"
                {...field('phone')}
              />
            </label>
            <label>
              Delatnost / Poruka
              <textarea
                name="message"
                placeholder="Opišite vaš biznis ili kakav sajt želite..."
                rows={4}
                {...field('message')}
                required
              />
            </label>
            <p className="privacy-note">
              Podatke iz obrasca šaljete studiju MISTEK DIGITAL WEB putem servisa Web3Forms
              kako bismo odgovorili na vaš upit.
            </p>
          </fieldset>
          {formStatus === 'success' && (
            <p ref={feedbackRef} tabIndex={-1} className="form-message success-message" role="status" aria-live="polite">
              <Check size={15} aria-hidden="true" />
              <span>{previousSubmission ? 'Prethodni upit je uspešno poslat!' : 'Vaša poruka je uspešno poslata!'} Tema upita: {submittedTopic}.{previousSubmission && ' Trenutni izbor nije poslat.'}</span>
            </p>
          )}
          {formStatus === 'error' && (
            <p ref={feedbackRef} tabIndex={-1} className="form-message error-message" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errorMessage || 'Došlo je do greške prilikom slanja poruke. Pokušajte ponovo.'}{submittedTopic && ` Tema upita: ${submittedTopic}.`}{previousSubmission && ' Trenutni izbor nije poslat.'}</span>
            </p>
          )}
          {pending && previousSubmission && <p className="form-message">Šaljemo prethodni upit: {submittedTopic}. Trenutni izbor nije poslat.</p>}
          <div className="form-bottom">
            <button className="button button-light" type="submit" disabled={!ready || pending}>
              {pending ? 'Šaljem poruku...' : 'Pošalji poruku'} <Send size={16} />
            </button>
            <span>Odgovaramo u najkraćem roku.</span>
          </div>
        </form>
      </section>
    </main>
  );
}
