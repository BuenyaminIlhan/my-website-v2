import type { DeskSwitchText } from './desk-switch.en';

export const deskSwitchDe: DeskSwitchText = {
  eyebrowNumber: '01',
  eyebrow: 'Ein normaler Dienstag',
  heading: 'Aus Durcheinander wird ein Ablauf',
  lead:
    'So sieht es in vielen Büros an einem Dienstag aus. Schalten Sie um, dann sehen Sie, wo jede Sache landet.',
  switchLabel: 'Ansicht wählen',
  today: 'Heute',
  withSoftlyx: 'Mit Softlyx',
  deskCaption: 'Schreibtisch, 8:14 Uhr',
  listCaption: 'Ablauf, 8:14 Uhr',
  listLabel: 'Geordneter Ablauf',
  notes: [
    { icon: 'note', source: 'Zettel', text: 'Schmitz zurückrufen!' },
    { icon: 'whatsapp', source: 'WhatsApp', text: 'Foto vom Bad, ohne Maße' },
    { icon: 'phone', source: 'Telefon', text: '3 Anrufe in Abwesenheit' },
    { icon: 'mail', source: 'Mail', text: 'Angebot bis Freitag?' },
    { icon: 'head', source: 'Im Kopf', text: 'Fliesen nachbestellen' },
  ],
  rows: [
    { title: 'Anfrage Schmitz', status: 'vollständig, mit Fotos und Maßen', waiting: false },
    { title: 'Angebot Bad Schmitz', status: 'Entwurf wartet auf Ihre Freigabe', waiting: true },
    { title: 'Rückruf Schmitz', status: 'eingeplant, heute um 9 Uhr', waiting: false },
    { title: 'Fliesen', status: 'Bestellung vorbereitet, wartet auf Ihr Okay', waiting: true },
  ],
};
