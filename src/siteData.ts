import {
  Code2,
  Globe2,
  MapPin,
  MonitorSmartphone,
  MousePointer2,
  MoveRight,
  Phone,
  Send,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

import type { Path } from './metadata';
export type { Path } from './metadata';

export type Service = {
  number: string;
  title: string;
  description: string;
  detail: string;
  icon: LucideIcon;
};

export const navItems: ReadonlyArray<{ label: string; path: Path }> = [
  { label: 'Početna', path: '/' },
  { label: 'Usluge', path: '/usluge' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Cenovnik', path: '/cenovnik' },
  { label: 'Kontakt', path: '/kontakt' },
  { label: 'O nama', path: '/o-nama' },
];

export const contactInfo = {
  email: 'mistekdigitalweb@gmail.com',
  phoneDisplay: '+381 62 1120506',
  phoneHref: 'tel:+381621120506',
  instagramUrl: 'https://www.instagram.com/mistek_digital_web/',
  instagramHandle: '@mistek_digital_web',
} as const;

export const ironPrideUrl = 'https://odgajivacnicaironpride.vercel.app/';
export const web3FormsEndpoint = 'https://api.web3forms.com/submit';
export const web3FormsAccessKey =
  import.meta.env?.VITE_WEB3FORMS_KEY || 'e9e7fb70-7c6d-4966-892c-b07b0f881572';

export const services: Service[] = [
  {
    number: '01',
    title: 'Izrada web sajtova',
    description: 'Dizajn i razvoj poslovnih prezentacija.',
    detail: 'Dizajn i struktura se grade prema vašoj delatnosti, bez generičkih šablona koji liče na druge firme.',
    icon: Code2,
  },
  {
    number: '02',
    title: 'Više stranica',
    description: 'Početna, O nama, Usluge, Galerija, Kontakt i druge stranice prema vašim potrebama.',
    detail: 'Svaka celina dobija svoju stranicu kako bi posetioci odmah pronašli usluge, radove i kontakt informacije.',
    icon: Globe2,
  },
  {
    number: '03',
    title: 'Prilagođen prikaz',
    description: 'Jedan sajt za telefon, tablet i računar.',
    detail: 'Raspored, veličina teksta i dugmad prilagođeni su ekranu telefona da sajt bude lak za korišćenje jednom rukom.',
    icon: MonitorSmartphone,
  },
  {
    number: '04',
    title: 'Google mape',
    description: 'Integracija Google mapa radi lakšeg pronalaženja vašeg poslovanja.',
    detail: 'Posetioci jednim klikom pokreću navigaciju do vaše lokacije bez ručnog prepisivanja adrese.',
    icon: MapPin,
  },
  {
    number: '05',
    title: 'Društvene mreže',
    description: 'Veze ka profilima na kojima objavljujete novosti.',
    detail: 'Direktno povezivanje sa vašim Instagram, Facebook ili drugim profilima za dodatno poverenje klijenata.',
    icon: MousePointer2,
  },
  {
    number: '06',
    title: 'SSL sertifikat',
    description: 'HTTPS zaštita sajta i sigurnije iskustvo za vaše posetioce.',
    detail: 'Sertifikat omogućava šifrovanje podataka koje posetilac šalje preko kontakt forme.',
    icon: Sparkles,
  },
  {
    number: '07',
    title: 'Moderne animacije',
    description: 'Suptilne animacije koje doprinose kvalitetu korisničkog iskustva.',
    detail: 'Prelazi mogu da istaknu otvorenu stavku menija ili pokažu da je dugme pritisnuto.',
    icon: MoveRight,
  },
  {
    number: '08',
    title: 'Direktan poziv',
    description: 'Dugmad za direktno pozivanje jednim klikom.',
    detail: 'Dodir na broj otvara aplikaciju za pozive sa već unetim brojem telefona.',
    icon: Phone,
  },
  {
    number: '09',
    title: 'WhatsApp i Viber',
    description: 'Jednostavno povezivanje sa klijentima putem WhatsApp-a i Vibera.',
    detail: 'Omogućavamo brzo pokretanje poruke ka aplikacijama koje vaši klijenti već svakodnevno koriste.',
    icon: Send,
  },
];

export type CollaborationStep = {
  step: string;
  title: string;
  description: string;
};

export const collaborationSteps: ReadonlyArray<CollaborationStep> = [
  {
    step: '01',
    title: 'Dogovor i ideja',
    description: 'Pošaljite opis usluga i fotografije koje imate. Pomažemo vam da rasporedite sadržaj po stranicama.',
  },
  {
    step: '02',
    title: 'Dizajn i izrada',
    description: 'Dogovaramo izgled, zatim izrađujemo stranice i povezujemo galeriju, kontakt formu i druge odabrane funkcije.',
  },
  {
    step: '03',
    title: 'Puštanje sajta i podrška',
    description: 'Pomažemo oko domena, objavljujemo sajt i proveravamo da svaki link i forma rade.',
  },
];
