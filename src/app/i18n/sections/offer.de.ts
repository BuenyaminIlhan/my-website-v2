import type { OfferText } from './offer.types';

/**
 * Texts of the offer in German (concept of 2026-12-19). No amount of money appears here:
 * the prices come from config/offer.ts, so there is one place to change them.
 */
export const offerDe: OfferText = {
  positioning: {
    oneSentence:
      'Softlyx nimmt Betrieben die Büroarbeit ab: mit Software, die mitdenkt, gebaut, betrieben und gepflegt aus einer Hand.',
    threeSentences:
      'Anfragen, Angebote, Aufträge und Rechnungen laufen in vielen Betrieben noch über Zettel, Telefon und WhatsApp. ' +
      'Softlyx baut daraus einen Ablauf, der von allein läuft: maßgeschneiderte Software, Technik, die nur dort ' +
      'mitdenkt, wo sie wirklich Minuten spart, auf sicheren Servern betrieben und mit einer Website, über die Kunden ' +
      'Sie finden. Sie haben einen Ansprechpartner für alles, einen Festpreis und einen Liefertermin.',
  },
  head: {
    eyebrow: 'Für Betriebe in Siegburg, Köln, Bonn und im Rhein-Sieg-Kreis',
    title: 'Büroarbeit, die von allein läuft',
    situationsLabel: 'Welche Situation kennen Sie?',
    situations: [
      { label: 'Anruf verpasst', product: 'anfrage-assistent' },
      { label: 'Angebot abends', product: 'angebot-aus-sprachnotiz' },
      { label: 'Wer hat das geändert?', product: 'auftrag-ohne-zettel' },
    ],
  },
  ui: {
    from: 'ab',
    once: 'einmalig',
    perMonth: 'pro Monat',
    net: 'netto',
    b2bNote: 'Angebote richten sich nur an Unternehmer (§ 14 BGB). Preise zzgl. USt.',
    roleRunning: 'Betrieb',
    roleWebsite: 'Website-Neubau',
    problemLabel: 'Das Problem',
    resultLabel: 'Das Ergebnis',
    durationLabel: 'Dauer',
    metricLabel: 'Das messen wir',
    tradesLabel: 'Zum Beispiel für',
    priceLabel: 'Preis',
    priceOnRequest: 'Preis auf Anfrage',
    stepsHeading: 'So läuft es in vier Schritten',
    faqHeading: 'Häufige Fragen',
    tileLink: 'Mehr dazu',
    checkButton: 'Digital-Check anfragen',
    contactButton: 'Gespräch vereinbaren',
    tilesEyebrow: 'Was wir für Sie tun',
    tilesHeading: 'Vier Wege zu mehr Zeit im Büro',
  },
  layers: {
    eyebrow: 'Aus einer Hand',
    heading: 'Alles aus einer Hand',
    lead: 'Sie haben einen Ansprechpartner, statt vier Dienstleister zu koordinieren.',
    graphicLabel: 'Vier Schichten übereinander: Ablauf, Software, Server, Website',
    layers: [
      { title: 'Ablauf', body: 'Wir klären, wo bei Ihnen Zeit verloren geht, und automatisieren genau das.' },
      { title: 'Software und Apps', body: 'Maßgeschneidert auf Ihren Betrieb, auch ohne Technik im Hintergrund, wenn das einfacher ist.' },
      { title: 'Server und Sicherheit', body: 'Betrieben auf sicheren Servern, mit Sicherung, Updates und Wartungsbericht.' },
      { title: 'Website und Google', body: 'Damit Kunden Sie finden und mit einer Anfrage bei Ihnen landen.' },
    ],
  },
  caseStudy: {
    eyebrow: 'Fallstudie',
    heading: 'Vom ersten Entwurf bis zum laufenden Betrieb',
    body:
      'hausvio ist eine Software für Selbstverwalter von Wohnungseigentümergemeinschaften, von Softlyx gebaut: ' +
      'Hausgeld, Umlage, Jahresabrechnung und Eigentümer-Portal in einem Programm, mit Bezahlung per Karte und SEPA. ' +
      'So bauen wir auch Ihre Software.',
    link: 'Zur Fallstudie',
  },
  products: {
    'digital-check': {
      name: 'Digital-Check',
      problem: 'Bei uns geht ständig etwas verloren, wir wissen nicht, wo wir anfangen sollen.',
      result:
        'Nach einem Tag haben Sie zwei bis drei Seiten schriftlich: wo Zeit verloren geht, was das kostet und drei Maßnahmen mit Preis.',
      trades: 'alle Branchen',
      duration: 'ein Tag, dazu das schriftliche Ergebnis',
      metric: 'Stunden pro Woche, die heute im Büro verloren gehen',
      priceNote: 'wird voll auf ein Projekt angerechnet',
      metaTitle: 'Digital-Check für Betriebe: Wo geht Zeit verloren?',
      metaDescription:
        'Ein Tag bei Ihnen, danach schriftlich: wo im Büro Zeit verloren geht, was es kostet und drei Maßnahmen mit Preis. Voll anrechenbar.',
      h1: 'Der Digital-Check: Sie wissen danach, wo anfangen',
      lead: 'Ein Tag bei Ihnen. Danach haben Sie schriftlich, was im Büro Zeit frisst und was sich zuerst lohnt.',
      steps: [
        { title: 'Kennenlernen', body: 'Sie erzählen, was Sie und Ihr Team am meisten Zeit kostet.' },
        { title: 'Ein Tag bei Ihnen', body: 'Wir schauen zu, fragen nach und sehen, wo Informationen verloren gehen.' },
        { title: 'Schriftliches Ergebnis', body: 'Zwei bis drei Seiten: wo Zeit verloren geht, was das kostet, drei Maßnahmen mit Preis.' },
        { title: 'Ihre Entscheidung', body: 'Sie entscheiden in Ruhe. Machen Sie weiter, wird der Check auf das Projekt angerechnet.' },
      ],
      faq: [
        { q: 'Muss ich danach etwas beauftragen?', a: 'Nein. Das Ergebnis gehört Ihnen, auch wenn Sie es selbst umsetzen.' },
        { q: 'Kommen Sie zu uns?', a: 'Meistens per Live-Meeting, auf Wunsch auch in Ihren Betrieb.' },
      ],
      ctaText: 'Sagen Sie uns kurz, wo es bei Ihnen hakt. Wir melden uns mit einem Termin.',
    },
    'anfrage-assistent': {
      name: 'Anfrage-Assistent',
      problem: 'Anrufe gehen verloren, bei jeder Anfrage fehlt die Hälfte.',
      result:
        'Jede Anfrage über Website oder WhatsApp wird sofort beantwortet, nachgefragt (was, wo, wann, Fotos) und landet vollständig im Büro.',
      trades: 'Dachdecker, Sanitär, Umzug',
      duration: 'meist zwei bis vier Wochen bis zum Start',
      metric: 'Anteil der Anfragen, die vollständig im Büro ankommen',
      priceNote: 'einmalig, dazu der laufende Betrieb',
      metaTitle: 'Anfrage-Assistent: Keine Anfrage geht mehr verloren',
      metaDescription:
        'Anfragen per Website oder WhatsApp werden sofort beantwortet, vollständig erfasst und landen fertig im Büro. Festpreis, Start in wenigen Wochen.',
      h1: 'Der Anfrage-Assistent: Jede Anfrage kommt vollständig an',
      lead: 'Wer Sie anschreibt, bekommt sofort eine Antwort und die richtigen Rückfragen. Im Büro liegt am Ende alles vollständig vor.',
      steps: [
        { title: 'Ihre Anfragen ansehen', body: 'Wir schauen, welche Angaben Sie bei einer Anfrage immer brauchen.' },
        { title: 'Fragen festlegen', body: 'Was, wo, wann, Fotos: Sie bestimmen, was nachgefragt wird.' },
        { title: 'Einrichten und testen', body: 'Auf Website und WhatsApp, mit echten Beispielen aus Ihrem Alltag.' },
        { title: 'Start und Betrieb', body: 'Wir betreuen den Betrieb und zeigen Ihnen, wie viele Anfragen vollständig ankamen.' },
      ],
      faq: [
        { q: 'Antwortet der Assistent allein?', a: 'Er antwortet nur aus dem, was Sie freigegeben haben. Weiß er etwas nicht, gibt er die Frage ans Büro.' },
        { q: 'Was passiert mit den Daten?', a: 'Sie bekommen schriftlich, was gespeichert wird und wer Zugriff hat.' },
      ],
      ctaText: 'Erzählen Sie uns, wie Anfragen heute bei Ihnen ankommen. Wir zeigen, wie es besser geht.',
    },
    'auftrag-ohne-zettel': {
      name: 'Auftrag ohne Zettel',
      problem: 'Änderungen kommen per Telefon, keiner weiß, was gilt.',
      result:
        'Ein Auftrag wird einmal erfasst. Büro, Monteur auf dem Handy und auf Wunsch der Kunde sehen denselben Stand, bis zur Rechnung.',
      trades: 'Handwerk, Kurierdienst',
      duration: 'meist sechs bis zehn Wochen bis zum Start',
      metric: 'Rückfragen und Zettel pro Auftrag',
      priceNote: 'einmalig, dazu die Wartung',
      metaTitle: 'Auftrag ohne Zettel: Ein Stand für Büro und Team',
      metaDescription:
        'Ein Auftrag, einmal erfasst: Büro, Team auf dem Handy und auf Wunsch Kunden sehen denselben Stand bis zur Rechnung. Festpreis und Termin.',
      h1: 'Auftrag ohne Zettel: Alle sehen denselben Stand',
      lead: 'Änderungen stehen an einer Stelle. Niemand muss mehr nachfragen, was gerade gilt.',
      steps: [
        { title: 'Ihren Ablauf aufnehmen', body: 'Vom Auftrag bis zur Rechnung: Wir halten fest, wer wann was braucht.' },
        { title: 'Eine Ansicht für alle', body: 'Büro am Rechner, Team am Handy, Kunde mit Link: jeder sieht, was ihn betrifft.' },
        { title: 'Einrichten und testen', body: 'Mit Ihren echten Aufträgen, bevor es losgeht.' },
        { title: 'Start und Wartung', body: 'Wir halten die Software aktuell und zeigen Ihnen den Gewinn in Zahlen.' },
      ],
      faq: [
        { q: 'Müssen alle umsteigen?', a: 'Wir beginnen mit einem Auftragstyp und einem kleinen Team. Der Rest folgt, wenn es läuft.' },
        { q: 'Was, wenn jemand kein Handy nutzt?', a: 'Das Büro kann für ihn erfassen. Der Stand bleibt trotzdem für alle gleich.' },
      ],
      ctaText: 'Zeigen Sie uns einen typischen Auftrag. Wir zeigen, wie er ohne Zettel läuft.',
    },
    'angebot-aus-sprachnotiz': {
      name: 'Angebot aus der Sprachnotiz',
      problem: 'Angebote schreibe ich abends, sie gehen Tage später raus.',
      result:
        'Einsprechen oder fotografieren auf der Baustelle, daraus wird ein Angebotsentwurf mit Ihren eigenen Preisen. Das Büro prüft nur.',
      trades: 'Elektro, Maler, Bau',
      duration: 'meist drei bis fünf Wochen, oft auf Auftrag ohne Zettel aufbauend',
      metric: 'Tage zwischen Anfrage und Angebot',
      priceNote: 'einmalig, meist auf den Auftrag ohne Zettel aufbauend',
      metaTitle: 'Angebot aus der Sprachnotiz: Schneller zum Angebot',
      metaDescription:
        'Auf der Baustelle einsprechen oder fotografieren, daraus entsteht ein Angebotsentwurf mit Ihren Preisen. Das Büro prüft nur. Festpreis.',
      h1: 'Angebot aus der Sprachnotiz: Raus, bevor der Kunde nachfragt',
      lead: 'Sie sprechen auf der Baustelle ein, das Angebot entsteht von allein. Ihr Büro prüft und schickt es ab.',
      steps: [
        { title: 'Ihre Angebote ansehen', body: 'Wir sammeln Ihre Texte, Preise und Positionen.' },
        { title: 'Ihre Preisliste hinterlegen', body: 'Der Entwurf rechnet mit Ihren Preisen, nicht mit unseren.' },
        { title: 'Einrichten und testen', body: 'Mit echten Sprachnotizen und Fotos aus Ihrem Alltag.' },
        { title: 'Start', body: 'Ab jetzt prüft das Büro nur noch. Nichts geht ohne Ihre Freigabe raus.' },
      ],
      faq: [
        { q: 'Geht ein Angebot ohne meine Freigabe raus?', a: 'Nein. Das Büro prüft jeden Entwurf, bevor er zum Kunden geht.' },
        { q: 'Funktioniert das mit Dialekt?', a: 'Wir testen mit Ihrer Stimme und Ihren Begriffen, bevor es losgeht.' },
      ],
      ctaText: 'Schicken Sie uns ein altes Angebot. Wir zeigen, wie daraus eine Sprachnotiz wird.',
    },
    'betrieb-und-sichtbarkeit': {
      name: 'Läuft und wird gefunden',
      problem: 'Wer kümmert sich, wenn etwas ausfällt? Und warum findet uns bei Google keiner?',
      result:
        'Server, Sicherung, Updates und Sicherheitspflege, dazu eine Website mit Suchmaschinen-Pflege und ein Wartungsbericht je Quartal.',
      trades: 'alle Bestandskunden, auch Betriebe mit fremder Software',
      duration: 'Start in der ersten Woche, danach laufend',
      metric: 'Ausfallzeit und Besucher über Google',
      priceNote: 'pro Monat, der Website-Neubau einmalig',
      metaTitle: 'Läuft und wird gefunden: Betrieb und Sichtbarkeit',
      metaDescription:
        'Server, Sicherung, Updates und eine Website, die bei Google gefunden wird. Mit Wartungsbericht je Quartal. Auch für Betriebe mit fremder Software.',
      h1: 'Läuft und wird gefunden: Wir kümmern uns',
      lead: 'Wir halten Ihre Technik am Laufen und sorgen dafür, dass Kunden Sie im Netz finden.',
      steps: [
        { title: 'Bestand aufnehmen', body: 'Was läuft wo? Wir listen Server, Zugänge und Website auf.' },
        { title: 'Absichern', body: 'Sicherung, Updates und Zugänge in Ordnung bringen.' },
        { title: 'Sichtbar machen', body: 'Website und Google-Profil so pflegen, dass Kunden Sie finden.' },
        { title: 'Bericht je Quartal', body: 'Sie sehen schriftlich, was passiert ist und was sich verbessert hat.' },
      ],
      faq: [
        { q: 'Auch für Software, die Sie nicht gebaut haben?', a: 'Ja. Wir schauen zuerst, ob sich die Pflege lohnt, und sagen es ehrlich.' },
        { q: 'Was, wenn nachts etwas ausfällt?', a: 'Wir überwachen die Technik und melden uns, bevor Sie es merken.' },
      ],
      ctaText: 'Sagen Sie uns, was bei Ihnen läuft. Wir sagen, wie wir es absichern.',
    },
  },
};
