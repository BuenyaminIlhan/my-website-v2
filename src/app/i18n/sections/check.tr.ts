import type { CheckText } from './check.en';

export const checkTr: CheckText = {
  frame: {
    brand: 'softlyx',
    // The prototype says "live". As long as the console plays a fixed example, the chip says so.
    live: 'örnek',
    title: 'Bir örnekle, bir dakikada bir asistan',
    intro:
      'Bu kısa örnekte Softlyx’in bir web sitesinde nelere baktığını görürsünüz: sitenin ne kadar hızlı açıldığına, ' +
      'Google’ın onu ne kadar iyi bulduğuna ve taleplerin nerede kaybolduğuna. Sonunda da deneyebileceğiniz küçük bir asistan var.',
    label: 'Web adresiniz',
    placeholder: 'www.isletmeniz.com.tr',
    submit: 'Örneği görün',
    hint: 'Web siteniz yok mu? Örnek, adres girmeden de çalışır.',
    invalid:
      'Yazdığınızda burada kullanılamayan işaretler var. Lütfen bir web adresi ya da kısa bir cümle yazın.',
    previewLabel: 'Örnek böyle ilerler',
    railLabel: 'Örneğin ilerleyişi',
    runningHeading: 'Örnek çalışıyor',
    steps: {
      read: 'Okuma',
      measure: 'Ölçme',
      findings: 'Bulgular',
      assistant: 'Asistan',
    },
    stepDone: 'tamam',
    status: {
      idle: 'hazır',
      starting: 'örnek başlıyor',
      step: (position, total, name) => `Adım ${position} / ${total}: ${name}`,
      done: 'bitti',
    },
    skip: 'Atla',
    badge: 'Örnek',
    resultHeading: 'Sonucunuz böyle görünebilir',
    note: 'Bu, değerleri sabit bir örnek. Yazdığınız bilgi hiçbir yerde sorgulanmaz, tarayıcınızda kalır.',
    restart: 'Yeniden başlat',
  },
  stage: {
    log: {
      read: site => `${site} okunuyor`,
      pages: '12 sayfa okundu',
      services: 'hizmetler: banyo, kalorifer, acil servis',
      area: 'hizmet bölgesi: Menderes, Torbalı, Seferihisar',
      measure: 'hız ve bulunabilirlik ölçülüyor',
      values: scores => `telefon ${scores.mobile}, bilgisayar ${scores.desktop}, Google ${scores.google}`,
      findings: 'taleplerin nerede kaybolduğu aranıyor',
      found: '4 nokta bulundu',
      assistant: 'asistan kuruluyor',
      ready: 'hazır',
    },
    servicesLabel: 'Hizmetler',
    areaLabel: 'Hizmet bölgesi',
    services: ['Banyo', 'Kalorifer', 'Acil servis'],
    area: ['Menderes', 'Torbalı', 'Seferihisar'],
    gauges: {
      mobile: 'Telefonda hız',
      desktop: 'Bilgisayarda hız',
      google: 'Google’da bulunabilirlik',
    },
    verdicts: { good: 'iyi', fair: 'geliştirilebilir', weak: 'zayıf' },
    findings: ['Hız', 'Google', 'Talepler', 'Ulaşılabilirlik'],
    assistantBusy: 'Asistan kuruluyor',
    assistantReady: 'Asistan hazır',
  },
};
