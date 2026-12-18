import type { ReactNode } from 'react';
import type { Navigate } from './useNavigation';
import type { Path } from './metadata';
import { workflowUrl } from './workflow';

type PageHeroProps = {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description: string;
};

export function PageHero({ index, eyebrow, title, description }: PageHeroProps) {
  return (
    <section className="page-hero section-dark">
      <div className="page-hero-index">{index}</div>
      <div className="page-hero-copy">
        <p className="eyebrow light">
          <span /> {eyebrow}
        </p>
        <h1>{title}</h1>
        <p className="page-hero-description">{description}</p>
      </div>
      <div className="page-hero-rule" aria-hidden="true" />
    </section>
  );
}

export function FlowSteps({ step, navigate }: { step: 1 | 2 | 3; navigate: Navigate }) {
  const labels = ['Izrada sajta', 'Održavanje i hosting', 'Kontakt'];
  return (
    <nav className="flow-steps flow-steps-dark" aria-label="Koraci za pokretanje projekta">
      {labels.map((label, index) => {
        const number = index + 1;
        const content = <><b>Korak {number}/3</b> {label}</>;
        return number < step && (number === 1 || navigate.selection.build) ? (
          <a key={label} className="flow-step" href={workflowUrl('/cenovnik', navigate.selection, number === 2)}
            onClick={navigate.onClick}>{content}</a>
        ) : (
          <span key={label} className={step === number ? 'flow-step is-active' : 'flow-step'}
            aria-current={step === number ? 'step' : undefined}>{content}</span>
        );
      })}
    </nav>
  );
}

type InternalLinkProps = {
  className: string;
  path: Path;
  navigate: Navigate;
  href?: string;
  children: ReactNode;
};

export function InternalLink({
  className,
  path,
  navigate,
  href,
  children,
}: InternalLinkProps) {
  return (
    <a
      className={className}
      href={href ?? navigate.href(path)}
      onClick={navigate.onClick}
    >
      {children}
    </a>
  );
}
