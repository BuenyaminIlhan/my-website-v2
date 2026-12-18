import type { CheckResultText } from './check-result.en';

export const checkResultTr: CheckResultText = {
  note: 'Bir tesisat firması için örnek.',
  gaugesLabel: 'Örneğin değerleri',
  scores: {
    mobile: 'Telefonda hız',
    desktop: 'Bilgisayarda hız',
    google: 'Google’da bulunabilirlik',
  },
  verdicts: { good: 'iyi', fair: 'geliştirilebilir', weak: 'zayıf' },
  valueSuffix: ' / 100',
  findingsHeading: 'Dikkat çekenler',
  findingsLabel: 'Örneğin bulguları',
  tipLead: 'Şu işe yarar:',
  findings: [
    {
      topic: 'Hız',
      finding: 'Telefonda ana sayfanın açılması altı saniyeyi buluyor. Çoğu ziyaretçi o zamana kadar çoktan çıkmış olur.',
      tip: 'Büyük kapak fotoğrafını küçültün. Sadece bu bile yaklaşık iki saniye kazandırır.',
    },
    {
      topic: 'Google',
      finding:
        'Beş sayfada Google için kısa bir açıklama yok. Bu durumda arama sonuçlarında ne görüneceğine Google kendisi karar veriyor.',
      tip: 'Her sayfa için iki cümle yazın: ne yaptığınızı ve nerede yaptığınızı.',
    },
    {
      topic: 'Talepler',
      finding: 'İletişim formu fotoğraf ya da ölçü istemiyor.',
      tip: 'Forma iki alan ekleyin. Teklif vermeden önce yeniden sormanız gerekmez.',
    },
    {
      topic: 'Ulaşılabilirlik',
      finding: 'Akşam arayan ya da yazan biri ertesi sabaha kadar cevap alamıyor.',
      tip: 'Hemen cevap veren ve talebi eksiksiz kaydeden bir asistan.',
    },
  ],
};
