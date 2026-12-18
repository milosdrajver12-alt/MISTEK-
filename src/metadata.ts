export type Path = '/' | '/usluge' | '/portfolio' | '/cenovnik' | '/o-nama' | '/kontakt';

export type PageMeta = {
  title: string;
  description: string;
};

export const siteOrigin = 'https://mistekdigitalweb.rs';
export const missingPage: PageMeta = {
  title: 'Stranica nije pronađena — MISTEK DIGITAL WEB',
  description: 'Proverite adresu ili se vratite na početnu stranicu studija MISTEK DIGITAL WEB.',
};

export const pageMeta: Record<Path, PageMeta> = {
  '/': {
    title: 'MISTEK DIGITAL WEB — Vaša vizija. Naša kreacija.',
    description: 'MISTEK DIGITAL WEB — Izrada modernih i funkcionalnih web sajtova za vaš biznis.',
  },
  '/usluge': {
    title: 'Usluge — MISTEK DIGITAL WEB',
    description: 'Izrada modernih web sajtova, prilagođen prikaz za sve uređaje, SSL zaštita, Google mape i direktan kontakt.',
  },
  '/portfolio': {
    title: 'Portfolio — MISTEK DIGITAL WEB',
    description: 'Odabrani radovi i digitalna iskustva studija MISTEK DIGITAL WEB.',
  },
  '/cenovnik': {
    title: 'Cenovnik — MISTEK DIGITAL WEB',
    description: 'Transparentna ponuda za izradu poslovnog sajta i pakete mesečnog održavanja.',
  },
  '/o-nama': {
    title: 'O nama — MISTEK DIGITAL WEB',
    description: 'Digitalni studio posvećen izradi modernih, prepoznatljivih i funkcionalnih web sajtova.',
  },
  '/kontakt': {
    title: 'Kontakt — MISTEK DIGITAL WEB',
    description: 'Pošaljite nam osnovne informacije o vašem poslu i započnimo vaš novi web projekat.',
  },
};
