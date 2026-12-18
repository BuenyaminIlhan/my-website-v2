/** Texts of the page shell (header and footer), German. */
export interface ShellText {
  header: {
    skip: string;
    wordmarkLabel: string;
    menuButton: string;
    menuLabel: string;
    solutions: string;
    howWeStart: string;
    software: string;
    guide: string;
    contact: string;
    languageLabel: string;
  };
  footer: {
    tagline: string;
    noTracking: string;
    servicesGroup: string;
    /** First entry of the services group: the page about software and apps, named for what it shows. */
    software: string;
    moreGroup: string;
    legalGroup: string;
    /** The group that links the pages for the places Softlyx works in (German only). */
    areaGroup: string;
    guide: string;
    /** The page with all references, first in the "more" group. */
    references: string;
    turkishSite: string;
    /** The switch that stops all motion on the site; it says what a press does. */
    pauseMotion: string;
    resumeMotion: string;
  };
}

export const shellDe: ShellText = {
  header: {
    skip: 'Zum Inhalt springen',
    wordmarkLabel: 'Softlyx, zur Startseite',
    menuButton: 'Menü',
    menuLabel: 'Hauptmenü',
    solutions: 'Lösungen',
    howWeStart: 'So fangen wir an',
    software: 'Software & Apps',
    guide: 'Ratgeber',
    contact: 'Gespräch vereinbaren',
    languageLabel: 'Sprache wählen',
  },
  footer: {
    tagline: 'Software, die mitdenkt. Aus Siegburg bei Köln und Bonn.',
    noTracking: 'Diese Website kommt ohne Cookies und ohne Tracking aus.',
    servicesGroup: 'Leistungen',
    software: 'Software und Apps im Überblick',
    moreGroup: 'Mehr',
    legalGroup: 'Rechtliches',
    areaGroup: 'Einsatzgebiet',
    guide: 'Ratgeber',
    references: 'Referenzen',
    turkishSite: 'Türkçe',
    pauseMotion: 'Bewegung anhalten',
    resumeMotion: 'Bewegung fortsetzen',
  },
};
