/** Texts of the page shell (header now, footer later), German. */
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
};
