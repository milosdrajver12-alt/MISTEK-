import { ArrowUpRight } from 'lucide-react';
import type { Navigate } from '../useNavigation';
import { InternalLink, PageHero } from '../PageElements';


export function NotFoundPage({ navigate }: { navigate: Navigate }) {
  return (
    <main>
      <PageHero
        index="404"
        eyebrow="Stranica nije pronađena"
        title={
          <>
            Tražena stranica
            <br />
            <em>ne postoji.</em>
          </>
        }
        description="Proverite da li je adresa ispravno napisana."
      />
      <section className="not-found section-paper">
        <div className="not-found-actions">
          <InternalLink className="button button-light" path="/" navigate={navigate}>
            Nazad na početnu <ArrowUpRight size={17} />
          </InternalLink>
          <InternalLink className="text-link" path="/kontakt" navigate={navigate}>
            Kontaktirajte nas <ArrowUpRight size={16} />
          </InternalLink>
        </div>
      </section>
    </main>
  );
}
