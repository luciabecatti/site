/**
 * English / Italian. English pages live at /, Italian ones under /it/.
 * Each page has a slug per language; the switch links to the same page in the other language.
 */
export const languages = { en: 'English', it: 'Italiano' } as const;
export type Lang = keyof typeof languages;
export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'it' : 'en');

export const pages = {
  home: { en: '', it: '' },
  publications: { en: 'publications', it: 'pubblicazioni' },
  conferences: { en: 'conferences', it: 'conferenze' },
} as const;
export type Page = keyof typeof pages;

/** URL of a page in a language, with the site's base path (see astro.config.mjs). */
export function pageUrl(page: Page, lang: Lang, hash = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const parts = [lang === 'it' ? 'it' : '', pages[page][lang]].filter(Boolean);
  return `${base}/${parts.join('/')}${parts.length ? '/' : ''}${hash}`;
}

/** URL of a file in public/, with the site's base path. */
export const asset = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

export const ui = {
  en: {
    'nav.home': 'Home',
    'nav.publications': 'Publications',
    'nav.conferences': 'Conferences',
    'nav.main': 'Main',
    'lang.switch': 'Leggi in italiano',
    'theme.toggle': 'Switch light / dark theme',

    'meta.description': 'Lucia Becatti, Ph.D. student in Computer Science at the University of Milan. Colour perception, colour vision deficiency and film restoration.',

    'role': 'Ph.D. student in Computer Science',
    'department': 'Department of Computer Science “Giovanni Degli Antoni”',
    'university': 'University of Milan',
    'hero.intro': 'Conservation scientist turned computer scientist. I study how people perceive colour: in context, on restored film, and with colour vision deficiency.',

    'about.label': 'About',
    'about.title': 'From the conservation lab to colour science',
    'about.p1': 'I am a conservation scientist with experience in the diagnostics, cataloguing and digitisation of artistic heritage, and a Ph.D. student in Computer Science at the University of Milan.',
    'about.p2': 'My research focuses on colour perception. I specialise in colour vision deficiency, with the aim of bringing preventive conservation together with protocols that lower the sensory barriers to enjoying art. I also study colour differences in context and the role of subjectivity in colour film restoration.',
    'stat.publications': 'Publications',
    'stat.conferences': 'Conference papers',


    'recent.label': 'Research',
    'recent.title': 'Latest publication',
    'recent.all': 'All publications',
    'talks.label': 'Conferences',
    'talks.title': 'Latest conference papers',
    'talks.all': 'All conferences',

    'pubs.title': 'Publications',
    'pubs.intro': 'My journal articles and book chapters, newest first.',

    'conf.title': 'Conferences',
    'conf.intro': 'My papers presented at national and international conferences, newest first.',


    'link.cv': 'Download CV',
    'link.email': 'Email',

    'footer.contact': 'Contact',
    'footer.pages': 'Pages',
    'footer.links': 'Profiles',

    'cvd.button': 'Simulate colour vision deficiency',
    'cvd.head': 'See the page as someone with…',
    'cvd.none': 'Trichromatic vision',
    'cvd.none.sub': 'No simulation',
    'cvd.protanopia.sub': 'No red cones',
    'cvd.deuteranopia.sub': 'No green cones',
    'cvd.tritanopia.sub': 'No blue cones',
    'cvd.achromatopsia': 'Achromatopsia',
    'cvd.achromatopsia.sub': 'No colour',
    'cvd.foot': 'Simulation: Machado, Oliveira & Fernandes (2009). Achromatopsia: Rec. 601 luminance.',
  },
  it: {
    'nav.home': 'Home',
    'nav.publications': 'Pubblicazioni',
    'nav.conferences': 'Conferenze',
    'nav.main': 'Principale',
    'lang.switch': 'Read in English',
    'theme.toggle': 'Cambia tema chiaro / scuro',

    'meta.description': 'Lucia Becatti, dottoranda in Informatica all’Università degli Studi di Milano. Percezione del colore, daltonismo e restauro cinematografico.',

    'role': 'Dottoranda in Informatica',
    'department': 'Dipartimento di Informatica “Giovanni Degli Antoni”',
    'university': 'Università degli Studi di Milano',
    'hero.intro': 'Da scienziata della conservazione a informatica. Studio come percepiamo il colore: nel contesto, nelle pellicole restaurate e in chi ha un deficit della visione dei colori.',

    'about.label': 'Chi sono',
    'about.title': 'Dal laboratorio di restauro alla scienza del colore',
    'about.p1': 'Sono una scienziata della conservazione con esperienza nella diagnostica, catalogazione e digitalizzazione del patrimonio artistico, e dottoranda in Informatica all’Università degli Studi di Milano.',
    'about.p2': 'La mia ricerca riguarda la percezione del colore. Mi occupo in particolare di daltonismo, con l’obiettivo di unire la conservazione preventiva a protocolli che riducano le barriere sensoriali alla fruizione dell’arte. Studio inoltre le differenze di colore nel contesto e il ruolo della soggettività nel restauro del colore cinematografico.',
    'stat.publications': 'Pubblicazioni',
    'stat.conferences': 'Contributi a conferenze',


    'recent.label': 'Ricerca',
    'recent.title': 'Ultima pubblicazione',
    'recent.all': 'Tutte le pubblicazioni',
    'talks.label': 'Conferenze',
    'talks.title': 'Contributi recenti',
    'talks.all': 'Tutte le conferenze',

    'pubs.title': 'Pubblicazioni',
    'pubs.intro': 'I miei articoli su rivista e capitoli di libro, dal più recente.',

    'conf.title': 'Conferenze',
    'conf.intro': 'I miei contributi presentati a conferenze nazionali e internazionali.',

    'link.cv': 'Scarica il CV',
    'link.email': 'Email',

    'footer.contact': 'Contatti',
    'footer.pages': 'Pagine',
    'footer.links': 'Profili',

    'cvd.button': 'Simula il daltonismo',
    'cvd.head': 'Guarda la pagina come la vede chi ha…',
    'cvd.none': 'Visione tricromatica',
    'cvd.none.sub': 'Nessuna simulazione',
    'cvd.protanopia.sub': 'Senza coni rossi',
    'cvd.deuteranopia.sub': 'Senza coni verdi',
    'cvd.tritanopia.sub': 'Senza coni blu',
    'cvd.achromatopsia': 'Acromatopsia',
    'cvd.achromatopsia.sub': 'Nessun colore',
    'cvd.foot': 'Simulazione: modello di Machado, Oliveira e Fernandes (2009). Acromatopsia: luminanza Rec. 601.',
  },
} as const;

export type UiKey = keyof (typeof ui)['en'];

export const useTranslations = (lang: Lang) => (key: UiKey) => ui[lang][key];
