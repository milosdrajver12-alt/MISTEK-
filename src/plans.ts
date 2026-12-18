export type BuildPlan = {
  id: string;
  name: string;
  price: string;
  range: string;
  tagline: string;
  features: ReadonlyArray<string>;
  note?: string;
};

export const buildPlans: ReadonlyArray<BuildPlan> = [
  {
    id: 'starter',
    name: 'Starter',
    price: '100',
    range: '1 strana',
    tagline: 'Jednostavna prezentacija vašeg biznisa.',
    features: [
      'Prilagođen prikaz na svim uređajima',
      'Moderan i pregledan dizajn',
      'Kontakt forma povezana sa vašim mejlom',
      'Integracija Google mapa i dugmad za direktan poziv',
      'Osnovna SEO optimizacija',
      'Optimizacija slika i brzine učitavanja',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: '250',
    range: 'do 5 stranica',
    tagline: 'Kompletan sajt za mali i srednji biznis.',
    features: [
      'Sve iz Starter paketa',
      'Do 5 zasebnih stranica',
      'Galerija slika i multimedijalni sadržaj',
      'Integracija društvenih mreža',
      'Naprednija struktura sadržaja',
      'Moderne animacije i interaktivni elementi',
      'Google indeksacija sajta',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '400',
    range: '6–10 stranica',
    tagline: 'Proširena struktura za rastuće projekte.',
    features: [
      'Sve iz Business paketa',
      'Od 6 do 10 stranica',
      'Napredniji vizuelni dizajn',
      'Posebno dizajnirane sekcije za usluge',
      'FAQ sekcija sa najčešćim pitanjima',
      'Integracija recenzija klijenata',
      'Napredne animacije i tranzicije',
      'Dodatna SEO podešavanja',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '600',
    range: 'do 20 stranica',
    tagline: 'Kompleksni sajtovi sa bogatim sadržajem i naprednim mogućnostima.',
    features: [
      'Sve iz Pro paketa',
      'Do 20 zasebnih stranica',
      'Potpuno prilagođena struktura sajta',
      'Posebno dizajnirane sekcije prema potrebama biznisa',
      'Napredne funkcionalnosti po dogovoru',
      'Integracija dodatnih servisa i alata',
      'Mogućnost izrade višejezičnog sajta',
    ],
    note: 'Svaka dodatna stranica preko 20: 65 €',
  },
];

export type MaintenancePlan = {
  id: string;
  name: string;
  price: string;
  tagline: string;
  features: ReadonlyArray<string>;
  isPremium?: boolean;
  includes?: string;
  note?: string;
};

export const maintenancePlans: ReadonlyArray<MaintenancePlan> = [
  {
    id: 'standard-plus',
    name: 'Standard Plus',
    price: '25',
    tagline: 'Više fotografija i redovno ažuriranje sadržaja.',
    features: [
      'Održavanje sajta',
      'Od 5 do 10 fotografija',
      'Redovne izmene i ažuriranja sajta',
    ],
  },
  {
    id: 'standard-gold',
    name: 'Standard Gold',
    price: '45',
    tagline: 'Premium paket za potpunu slobodu prilagođavanja.',
    features: [
      '10+ fotografija',
      'Kompletno održavanje sajta',
      'Slobodne izmene po želji klijenta',
      'Mogućnost traženja različitih promena i prilagođavanja sajta',
    ],
    isPremium: true,
  },
  {
    id: 'samo-hosting',
    name: 'Samo hosting',
    price: '10',
    tagline: 'Samo da vaš sajt ostane aktivan i dostupan.',
    features: [
      'Hosting i SSL sertifikat',
      'Vaš sajt je uvek dostupan',
      'Bez mesečnih izmena i ažuriranja',
    ],
    includes: 'Održavanje online prisustva',
  },
];

export const buildTopicFor = (plan: BuildPlan) => `${plan.name} — ${plan.range} (${plan.price} €)`;
export const maintenanceTopicFor = (plan: MaintenancePlan) => `${plan.name} — ${plan.price} €/mesečno`;
