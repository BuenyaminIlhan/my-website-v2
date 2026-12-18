import type { ReferencesPageText } from '../../references-page/references-page';

export const referencesPageTr: ReferencesPageText = {
  name: 'Referanslar',
  metaTitle: 'Referanslar: Zephir ve HausVio | Softlyx',
  metaDescription:
    'Her gün kullanılan iki proje: bir banyo tadilat firması için teklif uygulaması ve bina yönetimi için ' +
    'bir yazılım.',
  head: {
    eyebrow: 'Referanslar',
    title: 'Her gün kullanılan yazılım',
    lead:
      'İş başında her gün kullanılan iki proje: bir banyo tadilat firması için teklif uygulaması ve bina ' +
      'yönetimi için bir yazılım. Burada ne işe yaradıklarını ve bu projelerde neleri benim yaptığımı okuyabilirsiniz.',
  },
  actions: {
    primary: 'Görüşme ayarlayın',
    secondary: 'WhatsApp’tan yazın',
    whatsappMessage: 'Merhaba, referanslarınızı gördüm ve sizinle görüşmek istiyorum.',
  },
  projects: {
    eyebrowNumber: '01',
    eyebrow: 'Projeler',
    heading: 'Yaptıklarım',
    lead:
      'İki proje de bugün gerçekten kullanılıyor. Görseller arayüzü dizüstü bilgisayarda, ' +
      'tablette ve akıllı telefonda gösteriyor.',
    items: [
      {
        id: 'zephir',
        name: 'Zephir',
        kind: 'Banyo tadilat firması için teklif uygulaması',
        facts: [
          {
            label: 'Nedir',
            text: 'Tekliflerin doğrudan müşterinin yanında, yerinde hazırlandığı bir uygulama.',
          },
          {
            label: 'Kimin için',
            text: 'Bir banyo tadilat firması için. Firmanın siparişiyle geliştirdim.',
          },
          {
            label: 'Neyi çözüyor',
            text:
              'Teklif yerinde hazırlanır, fotoğraflarla belgelenir ve hemen dijital olarak imzalanır. Ölçüden ' +
              'imzaya kadar tek bir ziyaret yeter.',
          },
          {
            label: 'Ne yaptım',
            text:
              'Uygulamanın tamamını. Masaüstünde, tablette ve akıllı telefonda çalışıyor ve her gün ' +
              'kullanılıyor.',
          },
        ],
        note: 'Görsellerdeki isimler ve rakamlar uydurmadır.',
        alt: {
          laptop:
            'Dizüstü bilgisayarda Zephir başlangıç ekranı: ciro, müşteri sayısı ve işlerin durumuna ' +
            'göre bir özet.',
          tablet:
            'Tablette Zephir: kalemler, fotoğraflar ve müşteri ile firmanın imzası için iki alan bulunan ' +
            'teklif hazırlama ekranı.',
          phone: 'Akıllı telefonda Zephir başlangıç ekranı.',
        },
      },
      {
        id: 'hausvio',
        name: 'HausVio',
        kind: 'Bina yönetimi için yazılım',
        facts: [
          {
            label: 'Nedir',
            text: 'Bina yönetimi için hazırlanmış, bugün kullanımda olan eksiksiz bir yazılım.',
          },
          {
            label: 'Kimin için',
            text: 'Apartman ve sitelerin yönetimini üstlenen firmalar için.',
          },
          {
            label: 'Neyi çözüyor',
            text:
              'Yıllık hesap dökümü tek tuşla hazır. Gelir ve giderler takip edilir, ortak masraflar belirlenen ' +
              'paylara göre dairelere dağıtılır.',
          },
          {
            label: 'Ne yaptım',
            text:
              'Her şeyi: fikir ve tasarımdan geliştirmeye, barındırmadan çalışır hâlde tutmaya kadar. Yazılım ' +
              'masaüstünde, tablette ve akıllı telefonda çalışıyor.',
          },
        ],
        note: 'Görseller örnek veriler gösteriyor.',
        alt: {
          laptop:
            'Dizüstü bilgisayarda HausVio ana sayfası: solda binalar, daireler, gelirler, giderler ve yıllık ' +
            'hesap dökümü menüsü, sağda göstergeler ve hızlı erişimler.',
          tablet: 'Tablette HausVio ana sayfası, göstergeler ve hızlı erişimlerle.',
          phone: 'Akıllı telefonda HausVio ana sayfası, göstergeler ve hızlı erişimlerle.',
        },
      },
    ],
  },
  reviews: {
    eyebrow: 'Google yorumları',
    heading: 'Yorumlar',
    lead:
      'Benim için dürüst bir yorum, yüksek bir puandan daha değerli. Birlikte çalışmanın gerçekte nasıl ' +
      'geçtiğini yazın.',
    empty: 'Henüz yorum yok. İlk yorumu siz yazın.',
    cta: 'Google’da yorum yazın',
  },
  contact: {
    eyebrowNumber: '02',
    eyebrow: 'İletişim',
    heading: 'Sizin için ne geliştirelim?',
    lead:
      'Nerede takıldığınızı otuz dakikalık ücretsiz bir görüşmede anlatın. Sonunda size yardımcı olup ' +
      'olamayacağımı, olabileceksem nasıl olacağını bilirsiniz.',
  },
};
