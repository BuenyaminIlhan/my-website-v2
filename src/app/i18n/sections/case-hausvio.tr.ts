import type { CaseText } from './case-hausvio.de';

/** Technical case study only: hausvio serves German condominium law and is not an offer on softlyx.tr. */
export const caseHausvioTr: CaseText = {
  metaTitle: 'Teknik örnek hausvio: Taslaktan canlı işletmeye',
  metaDescription:
    'hausvio, Softlyx\'in kurduğu bir bina yönetimi yazılımıdır. Bir yazılımın ilk taslaktan ödemeli canlı işletmeye nasıl taşındığını gösterir.',
  eyebrow: 'Teknik örnek',
  h1: 'hausvio: İlk taslaktan canlı işletmeye',
  lead: 'Sizin yazılımınızı da böyle kurarım: ilk taslaktan, ödemeli canlı işletmeye kadar.',
  start: {
    heading: 'Başlangıç',
    body:
      'Binasını kendi yöneten kat malikleri bugün çoğunlukla tablolarla hesap yapıyor: aidat, gider paylaşımı, ' +
      'su sayacı ve yıllık hesap. Bu hataya açıktır ve her yıl akşamlarını alır.',
  },
  solution: {
    heading: 'Çözüm',
    items: [
      'Aidat ve paylaşım anahtarına göre gider dağılımı',
      'Su sayaçları ve tüketim',
      'PDF olarak yıllık hesap',
      'Kat maliki portalı',
      'İşletme planı',
      'Hesap ekstresi aktarımı',
      'Toplantı ve kararlar',
      'Kartla ve SEPA ile ödeme',
    ],
  },
  tech: {
    heading: 'Teknik, basitçe',
    body:
      'hausvio tarayıcıda çalışır, kurulum gerektirmez. Veriler Avrupa\'daki sunucularda şifreli durur, yedekleme ' +
      'otomatik çalışır ve değişiklikler canlıya geçmeden önce denetlenir. İşletmenizin yazılımına da aynı şekilde bakarım.',
  },
  facts: {
    heading: 'Ölçülebilir',
    items: [{ label: 'Lighthouse puanı', value: '100 üzerinden 96' }],
  },
  visit: 'hausvio\'yu incele',
  cta: { heading: 'Siz de günlük işinize uyan bir yazılım mı arıyorsunuz?', button: 'Dijital check-up iste' },
  url: 'https://hausvio.de/',
};
