import type { SoftwarePageText } from '../../software-page/software-page';
import { firstStepsTr } from './first-steps.tr';
import { firstCallTr } from './first-call.tr';
import { afterFirstCall, firstCallStep } from './first-call.en';

export const softwarePageTr: SoftwarePageText = {
  name: 'Yazılım ve uygulamalar',
  metaTitle: 'İşletmeniz için yazılım ve uygulamalar | Softlyx',
  metaDescription:
    'Özel yazılım geliştirme, iPhone ve Android uygulamaları, web sitesi yapımı ve sonrasında bakım. ' +
    'Manisa, İzmir ve Ege’deki işletmeler için, sabit fiyatla.',
  head: {
    eyebrow: 'Yazılım ve uygulamalar',
    title: 'İşletmenize uyan yazılım',
    lead:
      'Manisa, İzmir ve Ege ile Marmara bölgesindeki işletmeler için web uygulamaları, iPhone ve Android ' +
      'uygulamaları ve web siteleri yapıyorum. Size hazır bir paket uydurmaya çalışmam; sizde şu an takılan ' +
      'iş akışı için yazılım yaparım. Her şey çalışmaya başladıktan sonra da yanınızdayım.',
  },
  actions: {
    primary: 'Görüşme ayarlayın',
    secondary: 'WhatsApp’tan yazın',
    whatsappMessage: 'Merhaba, işletmem için yazılım konusunda sizinle görüşmek istiyorum.',
  },
  cards: {
    eyebrowNumber: '01',
    eyebrow: 'Ne yapıyorum',
    heading: 'Size nerede yardımcı olabilirim',
    lead: 'Çoğu zaman tek bir işle başlıyoruz. Sizde sıranın hangisinde olduğunu birlikte buluruz.',
    items: [
      {
        id: 'webapp',
        title: 'Web uygulamaları',
        body:
          'Bugün Excel’de, kâğıt notlarda ya da WhatsApp’ta duran iş akışları için. İşletmenizin gerçekte ' +
          'nasıl çalıştığına göre kurarım: büro için küçük bir araçtan müşterilerinize açık bir platforma, ' +
          'CRM yazılımından ERP yazılımına kadar.',
        link: 'Web uygulamaları hakkında',
      },
      {
        id: 'mobile',
        title: 'iPhone ve Android uygulamaları',
        body:
          'Sahada çalışan herkes için. Ölçü, fotoğraf ve imza doğrudan müşterinin yanında alınır, büroda kimse ' +
          'bunları yeniden yazmaz.',
        link: 'Uygulamanız hakkında konuşalım',
      },
      {
        id: 'website',
        title: 'Web siteleri',
        body:
          'Google’da bulunan, hızlı açılan siteler; ziyaretçi aradığını bulur ve size yazar. Tasarım hazır bir ' +
          'şablondan alınmaz, size göre yapılır. Telefonda da bilgisayardaki kadar rahat okunur.',
        link: 'Web siteleri hakkında',
      },
      {
        id: 'optimisation',
        title: 'Mevcut siteyi iyileştirme',
        body:
          'Siteniz eskidi mi, yoksa çok mu yavaş açılıyor? Her şeyi baştan yapmam. Siteyi dikkatle incelerim ' +
          've ziyaretçiyi de Google’ı da yavaşlatan yerleri tek tek düzeltirim.',
        link: 'İyileştirme hakkında',
      },
      {
        id: 'care',
        title: 'Destek ve bakım',
        body:
          'Site yayına girdikten sonra güncellemeler, güvenlik ve değişiklik istekleriniz bende. Bir çağrı ' +
          'merkeziyle uğraşmazsınız, her zaman aynı kişiyle konuşursunuz.',
        link: 'Bakım hakkında',
      },
    ],
  },
  steps: {
    eyebrowNumber: '02',
    eyebrow: 'Yol haritası',
    heading: 'Bir proje nasıl ilerler',
    items: [
      firstCallStep(
        firstCallTr,
        'Sizde nerede takıldığını anlatırsınız. Dinlerim, sorular sorarım ve yardımcı olup olamayacağımı, ' +
          'olabileceksem nasıl olacağını açıkça söylerim.',
      ),
      // Then the way the home page tells it, link included, numbered on from here.
      ...afterFirstCall(firstStepsTr.steps),
    ],
  },
  assistants: {
    eyebrowNumber: '03',
    eyebrow: 'Asistanlar',
    heading: 'Asistanlar bunun neresinde',
    paragraphs: [
      'Ana sayfamda okuduğunuz asistanlar bir web sitesinin ya da uygulamanın yerini tutmaz. Zaten var olanın ' +
        'üzerine kurulurlar.',
      'Örneğin Talep Asistanı mevcut web sitenize eklenir. Benden daha önce bir çözüm aldıysanız, asistanı ' +
        'bir sonraki adım olarak ona ekleyebiliriz.',
    ],
    link: 'Talep Asistanı hakkında',
  },
  questions: {
    eyebrowNumber: '04',
    eyebrow: 'Sorular',
    heading: 'Yazılım ve uygulamalar hakkında sorular',
    items: [
      {
        question: 'Hemen büyük bir sisteme mi ihtiyacım var?',
        answer:
          'Hayır. Tek bir işle başlarız, çoğu zaman size en çok vakit kaybettiren işle. O çalışmaya ' +
          'başlayınca devam edip etmeyeceğimize ve nasıl devam edeceğimize siz karar verirsiniz.',
      },
      {
        question: 'Bir web uygulaması ya da web sitesi ne kadar tutar?',
        answer:
          'İşletmenizin neye ihtiyacı olduğuna bağlı. Fiyat aralığını Dijital Check-up’tan sonra bilirsiniz. ' +
          'Başlamadan önce sabit fiyatlı ve net tarihli bir teklif alırsınız.',
      },
      {
        question: 'Mevcut web sitemi değiştirmem gerekiyor mu?',
        answer:
          'Şart değil. Çoğu zaman sitenizi geri bırakan yeri düzeltmek yeter: açılış hızı, Google’da bulunma ' +
          'ya da tasarım. Bunun mu, yeni bir sitenin mi daha mantıklı olduğunu size açıkça söylerim.',
      },
      {
        question: 'Yayına aldıktan sonra kim ilgileniyor?',
        answer:
          'Ben. Her projeyi ilk görüşmeden bakıma kadar kendim yürütürüm. Güncelleme, güvenlik ya da bir ' +
          'değişiklik için çağrı merkezi aramaz, destek kaydı açmazsınız; doğrudan bana yazarsınız.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '05',
    eyebrow: 'İletişim',
    heading: 'Sizde şu an nerede takılıyor?',
    lead:
      'Otuz dakikalık ücretsiz bir görüşmede anlatın. Sonunda size yardımcı olup olamayacağımı ve nasıl ' +
      'yardımcı olacağımı bilirsiniz.',
  },
};
