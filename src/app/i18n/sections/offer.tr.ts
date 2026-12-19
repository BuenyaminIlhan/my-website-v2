import type { OfferText } from './offer.types';

/**
 * Texts of the offer in Turkish for softlyx.tr (concept of 2026-12-19). Written in Turkish,
 * not translated from the German. No prices: Turkish prices are Büny's decision, and until
 * he sets them config/offer.ts holds null for the Turkish site. The Turkish sales copy has
 * to be read by a native speaker before the switch positioningV2 goes on.
 */
export const offerTr: OfferText = {
  positioning: {
    oneSentence:
      'Softlyx, işletmelerin ofis yükünü alır: düşünen yazılımla, tek elden kurulur, işletilir ve bakımı yapılır.',
    threeSentences:
      'Talepler, teklifler, işler ve faturalar birçok işletmede hâlâ kâğıt, telefon ve WhatsApp üzerinden yürüyor. ' +
      'Softlyx bunu kendi kendine işleyen bir düzene çevirir: size özel yazılım, dakikalar kazandıran yerlerde akıllı ' +
      'araçlar, güvenli sunucularda işletim ve müşterilerin sizi bulduğu bir web sitesi. Her şey için tek muhatabınız, ' +
      'sabit bir fiyatınız ve net bir teslim tarihiniz olur.',
  },
  head: {
    eyebrow: 'Türkiye\'deki işletmeler için',
    title: 'Kendi kendine işleyen ofis işleri',
    situationsLabel: 'Hangi durumu biliyorsunuz?',
    situations: [
      { label: 'Cevapsız çağrı', product: 'anfrage-assistent' },
      { label: 'Kim değiştirdi?', product: 'auftrag-ohne-zettel' },
      { label: 'Google\'da yokuz', product: 'betrieb-und-sichtbarkeit' },
    ],
  },
  ui: {
    from: 'başlangıç',
    once: 'tek seferlik',
    perMonth: 'aylık',
    net: 'net',
    b2bNote: 'Teklifler yalnızca ticari işletmelere yöneliktir; KDV hariçtir.',
    roleRunning: 'İşletim',
    roleWebsite: 'Yeni web sitesi',
    problemLabel: 'Sorun',
    resultLabel: 'Sonuç',
    durationLabel: 'Süre',
    metricLabel: 'Neyi ölçüyoruz',
    tradesLabel: 'Örneğin',
    priceLabel: 'Fiyat',
    priceOnRequest: 'Fiyat için bizimle iletişime geçin',
    stepsHeading: 'Dört adımda nasıl işler',
    faqHeading: 'Sık sorulan sorular',
    tileLink: 'Ayrıntılar',
    checkButton: 'Dijital check-up iste',
    contactButton: 'Görüşme ayarla',
    tilesEyebrow: 'Sizin için yaptıklarımız',
    tilesHeading: 'Ofiste zaman kazanmanın dört yolu',
  },
  layers: {
    eyebrow: 'Tek elden',
    heading: 'Her şey tek elden',
    lead: 'Dört ayrı firmayı koordine etmek yerine tek bir muhatabınız olur.',
    graphicLabel: 'Üst üste dört katman: iş akışı, yazılım, sunucu, web sitesi',
    layers: [
      { title: 'İş akışı', body: 'Zamanın nerede kaybolduğunu birlikte buluruz ve tam orayı otomatikleştiririz.' },
      { title: 'Yazılım ve uygulamalar', body: 'İşletmenize göre yazılır; daha basitse arka planda akıllı araç olmadan da.' },
      { title: 'Sunucu ve güvenlik', body: 'Güvenli sunucularda işletilir, yedekleme, güncelleme ve bakım raporuyla.' },
      { title: 'Web sitesi ve Google', body: 'Müşteriler sizi bulsun ve talebiyle size ulaşsın.' },
    ],
  },
  caseStudy: {
    eyebrow: 'Teknik örnek',
    heading: 'İlk taslaktan çalışan işletmeye',
    body:
      'hausvio, Softlyx\'in kurduğu bir yazılımdır: Alman konut mülkiyeti hukukuna göre bina yöneticileri için ' +
      'aidat, gider paylaşımı ve yıllık hesap tek programda, kartla ve SEPA ile ödemeyle. Burada sizin için ' +
      'önemli olan, bir yazılımın ilk taslaktan canlı işletmeye nasıl taşındığıdır.',
    link: 'Örneği incele',
  },
  products: {
    'digital-check': {
      name: 'Dijital check-up',
      problem: 'Bizde sürekli bir şeyler kayboluyor, nereden başlayacağımızı bilmiyoruz.',
      result:
        'Bir gün sonra elinizde iki üç sayfalık yazılı sonuç olur: zaman nerede kayboluyor, bunun maliyeti ne ve fiyatlı üç önlem.',
      trades: 'tüm sektörler',
      duration: 'bir gün, ardından yazılı sonuç',
      metric: 'ofiste her hafta kaybolan saat',
      priceNote: 'bir projeye tamamen sayılır',
      metaTitle: 'Dijital check-up: Zaman nerede kayboluyor?',
      metaDescription:
        'Bir gün sizinle, ardından yazılı sonuç: ofiste zaman nerede kayboluyor, maliyeti ne ve fiyatlı üç önlem. Projeye tamamen sayılır.',
      h1: 'Dijital check-up: Nereden başlayacağınızı öğrenirsiniz',
      lead: 'Bir gün sizinle. Sonra ofiste zamanı neyin yediğini ve önce neyin işe yarayacağını yazılı alırsınız.',
      steps: [
        { title: 'Tanışma', body: 'Siz ve ekibinizin en çok zamanını neyin aldığını anlatırsınız.' },
        { title: 'Bir gün sizinle', body: 'İzleriz, sorarız ve bilginin nerede kaybolduğunu görürüz.' },
        { title: 'Yazılı sonuç', body: 'İki üç sayfa: zaman nerede kayboluyor, maliyeti ne, fiyatlı üç önlem.' },
        { title: 'Karar sizin', body: 'Acele yok. Devam ederseniz check-up projeye sayılır.' },
      ],
      faq: [
        { q: 'Sonrasında bir şey sipariş etmek zorunda mıyım?', a: 'Hayır. Sonuç sizindir, kendiniz uygulasanız da.' },
        { q: 'Yanımıza geliyor musunuz?', a: 'Çoğunlukla canlı görüşmeyle, isterseniz işletmenizde.' },
      ],
      ctaText: 'Nerede aksadığını kısaca yazın. Size bir randevuyla dönelim.',
    },
    'anfrage-assistent': {
      name: 'Talep asistanı',
      problem: 'Aramalar kayboluyor, her talepte yarısı eksik geliyor.',
      result:
        'Web sitesinden veya WhatsApp\'tan gelen her talep hemen yanıtlanır, gerekli sorular sorulur (ne, nerede, ne zaman, fotoğraf) ve ofise eksiksiz ulaşır.',
      trades: 'çatı ustası, tesisatçı, nakliyat',
      duration: 'çoğunlukla başlangıca kadar iki dört hafta',
      metric: 'ofise eksiksiz ulaşan taleplerin oranı',
      priceNote: 'tek seferlik, ayrıca aylık işletim',
      metaTitle: 'Talep asistanı: Hiçbir talep kaybolmaz',
      metaDescription:
        'Web sitesi ve WhatsApp talepleri hemen yanıtlanır, eksiksiz kaydedilir ve ofise hazır ulaşır. Sabit fiyat, birkaç haftada başlangıç.',
      h1: 'Talep asistanı: Her talep eksiksiz ulaşır',
      lead: 'Size yazan hemen yanıt ve doğru soruları alır. Ofiste sonunda her şey eksiksiz durur.',
      steps: [
        { title: 'Taleplerinize bakarız', body: 'Bir talepte her zaman hangi bilgilere ihtiyacınız olduğunu görürüz.' },
        { title: 'Soruları belirleriz', body: 'Ne, nerede, ne zaman, fotoğraf: neyin sorulacağını siz seçersiniz.' },
        { title: 'Kurar ve deneriz', body: 'Web sitesinde ve WhatsApp\'ta, günlük hayatınızdan gerçek örneklerle.' },
        { title: 'Başlangıç ve işletim', body: 'İşletimi biz yürütürüz, kaç talebin eksiksiz geldiğini size gösteririz.' },
      ],
      faq: [
        { q: 'Asistan tek başına mı yanıtlıyor?', a: 'Yalnızca sizin onayladığınız bilgiden yanıtlar. Bilmediğini ofise yönlendirir.' },
        { q: 'Verilere ne olur?', a: 'Neyin saklandığını ve kimin eriştiğini yazılı alırsınız. KVKK\'ya uygun çalışılır.' },
      ],
      ctaText: 'Talepler bugün size nasıl ulaşıyor, anlatın. Daha iyisini gösterelim.',
    },
    'auftrag-ohne-zettel': {
      name: 'Kâğıtsız iş takibi',
      problem: 'Değişiklikler telefonla geliyor, kimse neyin geçerli olduğunu bilmiyor.',
      result:
        'Bir iş bir kez kaydedilir. Ofis, telefondaki ekip ve isterseniz müşteri, faturaya kadar aynı durumu görür.',
      trades: 'zanaat işletmeleri, kurye',
      duration: 'çoğunlukla başlangıca kadar altı on hafta',
      metric: 'iş başına geri soru ve kâğıt sayısı',
      priceNote: 'tek seferlik, ayrıca bakım',
      metaTitle: 'Kâğıtsız iş takibi: Herkes aynı durumu görür',
      metaDescription:
        'Bir iş, bir kez kaydedilir: ofis, telefondaki ekip ve isterseniz müşteri faturaya kadar aynı durumu görür. Sabit fiyat ve teslim tarihi.',
      h1: 'Kâğıtsız iş takibi: Herkes aynı durumu görür',
      lead: 'Değişiklikler tek yerde durur. Kimsenin neyin geçerli olduğunu sorması gerekmez.',
      steps: [
        { title: 'İş akışınızı çıkarırız', body: 'İşten faturaya: kimin ne zaman neye ihtiyaç duyduğunu yazarız.' },
        { title: 'Herkese tek ekran', body: 'Ofiste bilgisayar, ekipte telefon, müşteride bağlantı: herkes kendisini ilgilendireni görür.' },
        { title: 'Kurar ve deneriz', body: 'Başlamadan önce gerçek işlerinizle.' },
        { title: 'Başlangıç ve bakım', body: 'Yazılımı güncel tutarız ve kazancı rakamlarla gösteririz.' },
      ],
      faq: [
        { q: 'Herkesin geçmesi gerekiyor mu?', a: 'Bir iş türü ve küçük bir ekiple başlarız. Çalışınca gerisi gelir.' },
        { q: 'Telefon kullanmayan biri olursa?', a: 'Ofis onun yerine kaydedebilir. Durum yine herkes için aynı kalır.' },
      ],
      ctaText: 'Tipik bir işinizi gösterin. Kâğıtsız nasıl yürüdüğünü gösterelim.',
    },
    'angebot-aus-sprachnotiz': {
      name: 'Sesli nottan teklif',
      problem: 'Teklifleri akşamları yazıyorum, günler sonra gidiyor.',
      result:
        'Şantiyede sesli not bırakın veya fotoğraf çekin, kendi fiyatlarınızla teklif taslağı oluşur. Ofis yalnızca kontrol eder.',
      trades: 'elektrik, boya, inşaat',
      duration: 'çoğunlukla üç beş hafta',
      metric: 'talep ile teklif arasındaki gün sayısı',
      priceNote: 'tek seferlik',
      metaTitle: 'Sesli nottan teklif: Teklif daha hızlı gider',
      metaDescription:
        'Şantiyede sesli not veya fotoğraf, kendi fiyatlarınızla teklif taslağı. Ofis yalnızca kontrol eder. Sabit fiyat.',
      h1: 'Sesli nottan teklif: Müşteri sormadan gider',
      lead: 'Şantiyede konuşursunuz, teklif kendiliğinden oluşur. Ofisiniz kontrol edip gönderir.',
      steps: [
        { title: 'Tekliflerinize bakarız', body: 'Metinlerinizi, fiyatlarınızı ve kalemlerinizi toplarız.' },
        { title: 'Fiyat listenizi tanımlarız', body: 'Taslak sizin fiyatlarınızla hesaplanır.' },
        { title: 'Kurar ve deneriz', body: 'Günlük hayatınızdan gerçek sesli notlar ve fotoğraflarla.' },
        { title: 'Başlangıç', body: 'Artık ofis yalnızca kontrol eder. Onayınız olmadan hiçbir şey gitmez.' },
      ],
      faq: [
        { q: 'Onayım olmadan teklif gider mi?', a: 'Hayır. Ofis her taslağı müşteriye gitmeden önce kontrol eder.' },
        { q: 'Türkçe ile çalışıyor mu?', a: 'Türkçe desteğini önce deneriz; hazır olunca sayfa yayına alınır.' },
      ],
      ctaText: 'Eski bir teklifinizi gönderin. Ondan nasıl sesli not olacağını gösterelim.',
    },
    'betrieb-und-sichtbarkeit': {
      name: 'Çalışır ve bulunur',
      problem: 'Bir şey bozulunca kim ilgilenir? Ve Google\'da bizi neden kimse bulmuyor?',
      result:
        'Sunucu, yedekleme, güncelleme ve güvenlik bakımı; arama motoru bakımlı web sitesi ve her çeyrek bakım raporu.',
      trades: 'tüm mevcut müşteriler, başka yazılımı olan işletmeler de',
      duration: 'ilk haftada başlangıç, sonra sürekli',
      metric: 'kesinti süresi ve Google\'dan gelen ziyaretçi',
      priceNote: 'aylık, yeni web sitesi tek seferlik',
      metaTitle: 'Çalışır ve bulunur: İşletim ve görünürlük',
      metaDescription:
        'Sunucu, yedekleme, güncelleme ve Google\'da bulunan bir web sitesi. Her çeyrek bakım raporuyla. Başka yazılımı olan işletmeler için de.',
      h1: 'Çalışır ve bulunur: Biz ilgileniriz',
      lead: 'Teknolojinizi çalışır tutar, müşterilerin sizi internette bulmasını sağlarız.',
      steps: [
        { title: 'Mevcut durumu çıkarırız', body: 'Ne nerede çalışıyor? Sunucuları, erişimleri ve web sitesini listeleriz.' },
        { title: 'Güvene alırız', body: 'Yedekleme, güncelleme ve erişimleri düzene sokarız.' },
        { title: 'Görünür kılarız', body: 'Web sitesi ve Google profili müşterilerin sizi bulacağı şekilde bakılır.' },
        { title: 'Çeyreklik rapor', body: 'Neler olduğunu ve neyin iyileştiğini yazılı görürsünüz.' },
      ],
      faq: [
        { q: 'Sizin yazmadığınız yazılım için de mi?', a: 'Evet. Önce bakımın değip değmediğine bakar ve dürüstçe söyleriz.' },
        { q: 'Gece bir şey bozulursa?', a: 'Teknolojiyi izleriz ve siz fark etmeden size döneriz.' },
      ],
      ctaText: 'Sizde neyin çalıştığını söyleyin. Nasıl güvene alacağımızı anlatalım.',
    },
  },
};
