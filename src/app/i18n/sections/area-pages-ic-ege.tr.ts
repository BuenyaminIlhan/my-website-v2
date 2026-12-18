import type { AreaPageText } from '../../area-page/area-page';
import { AREA_PLACES_TR } from './area-places.tr';

/** The city pages for Uşak and Afyonkarahisar. Draft for the owner's approval; see area-pages.tr.ts. */
export const areaPagesIcEgeTr: Readonly<
  Record<'usak-yazilim-firmasi' | 'afyon-yazilim-firmasi', AreaPageText>
> = {
  'usak-yazilim-firmasi': {
    city: AREA_PLACES_TR['usak-yazilim-firmasi'],
    metaTitle: 'Uşak yazılım firması: özel yazılım ve web sitesi | Softlyx',
    metaDescription:
      'Uşak’taki tekstil, deri ve halı işletmeleri ile esnaf için CRM, ERP, uygulama ve web sitesi. ' +
      'Komşu Manisa’dan, tek muhatapla.',
    head: {
      eyebrow: 'Softlyx Uşak’ta',
      title: 'Uşak yazılım firması: işletmeler için yazılım ve web sitesi',
      lead:
        'Uşak, tekstili, derisi ve köklü halıcılığıyla tanınan bir üretim şehri. Üretim güçlü olunca siparişin, ' +
        'numunenin ve bayi ilişkilerinin düzenli takibi de o kadar önemli hâle gelir.',
    },
    sections: [
      {
        heading: 'Defterle yürüyen bayi ilişkileri',
        paragraphs: [
          [
            'Bir bayi sabah arayıp geçen ayki siparişin aynısını ister. Hangisiydi, kimse hemen bulamaz, çünkü o ' +
              'sipariş bir Excel dosyasında, bir defterde ve bir WhatsApp grubunda parça parça duruyor. Ödeme ' +
              'hatırlatmaları akılda tutulur, stok bilgisi depodaki ustaya sorulur. Uşak’ta pek çok işletme böyle ' +
              'çalışıyor ve işler yürüyor, ama her gün gereğinden fazla telefon trafiğiyle.',
          ],
        ],
      },
      {
        heading: 'Bayiden depoya aynı bilgi',
        paragraphs: [
          [
            'Softlyx, Uşak’taki işletmeler için bu parçaları birleştiren yazılımlar geliştiriyor. Bayiler, ' +
              'müşteriler ve görüşmeler bir CRM yazılımında, siparişler, stok ve faturalar bir ERP yazılımında ' +
              'toplanır. Bir bayinin önceki siparişi iki tıkla bulunur ve tekrar edilir. Yapay zekâ gelen faturayı ' +
              'okur, tutarları elle yazmanız gerekmez. Depoda ve yolda çalışanlar için telefon uygulaması, ' +
              'isterseniz kendi sunucunuz da eklenir. Ayrıntılar ',
            { text: 'yazılım ve uygulamalar', page: 'software-und-apps' },
            ' sayfasında.',
          ],
          [
            'Ürünlerinizi düzenli gösteren, alıcıyı doğrudan size yönlendiren bir katalog sitesi de çoğu üretici ' +
              'için ilk ihtiyaçlardan biri. Bunu da yapıyorum: ',
            { text: 'web sitesi yaptırmak', page: 'website-erstellen-lassen' },
            '. Güncellemeler ve bakım yayından sonra da sürer.',
          ],
        ],
      },
      {
        heading: 'Sipariş şu an nerede?',
        paragraphs: [
          [
            'Battaniye ya da kumaş üreten bir firmada en sık sorulan soru şudur: Bu sipariş şu an nerede, ' +
              'üretimde mi, yoksa sevkiyata mı hazır? Bunu öğrenmek için bugün birinin üretim alanına ' +
              'yürümesi ya da telefon açması gerekiyorsa, sistem bu cevabı ekranda verir. Bir aşama ' +
              'bittiğinde ilgili çalışan telefonundan işaretler, ofis de bunu hemen görür.',
          ],
          [
            'Deri ve halı işinde de durum farklı değil. Hangi partinin hangi müşteriye ayrıldığı ve hangi ' +
              'ödemenin beklendiği tek bir yerde durduğunda, akşam defter karşılaştırmak için kimse geç ' +
              'saate kalmaz. Sistemi de başka bir firmanın düzenine göre değil, sizin işinizdeki adımlara ' +
              'göre kurarız.',
          ],
        ],
      },
      {
        heading: 'İlk adım: Dijital Check-up',
        paragraphs: [
          [
            'Uşak’taki işletmelerle ilk görüşmeyi canlı online yaparız. Bir bayi siparişinin telefondan sevkiyata ' +
              'kadar nasıl ilerlediğini birlikte izleriz. Yerinde ziyaret Manisa ve çevresinde mümkün, Uşak için de ' +
              'bunu ihtiyaca göre konuşuruz. Görüşmeden sonra hangi işin önce yazılıma taşınması gerektiğini anlatan ' +
              'yazılı bir değerlendirme alırsınız.',
          ],
        ],
      },
      {
        heading: 'Manisa’nın doğu komşusu',
        paragraphs: [
          [
            'Uşak, Manisa ile sınır komşusu. Merkezdeki sanayi bölgesinden Banaz’a, halı ve kilimiyle bilinen ' +
              'Eşme’den Sivaslı’ya kadar işletmelerin dili de ihtiyacı da bana tanıdık geliyor. Daha önce ne ' +
              'geliştirdiğimi ',
            { text: 'referanslar', page: 'referenzen' },
            ' sayfasında okuyabilirsiniz. Orada Zephir ve HausVio’yu bulursunuz.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Uşak’tan sık sorulan sorular',
      items: [
        {
          question: 'Bayilerimiz kendi siparişlerini sistemden verebilir mi?',
          answer:
            'Evet, istenirse bayiler için ayrı bir giriş kurulur. Her bayi yalnızca kendi siparişlerini ve ' +
            'durumlarını görür.',
        },
        {
          question: 'Küçük bir atölye için bu fazla olmaz mı?',
          answer:
            'Olmaz, çünkü küçük başlarız. İlk sürüm en çok zaman kaybettiren tek bir işi çözer, gerisi sonra ' +
            'eklenir.',
        },
        {
          question: 'Excel dosyalarımızdaki eski kayıtlar kaybolur mu?',
          answer:
            'Hayır. Mevcut listelerinizi yeni sisteme aktarırız. Neyin nasıl taşınacağına başlamadan önce ' +
            'birlikte bakarız.',
        },
      ],
    },
  },

  'afyon-yazilim-firmasi': {
    city: AREA_PLACES_TR['afyon-yazilim-firmasi'],
    metaTitle: 'Afyonkarahisar yazılım firması ve web sitesi | Softlyx',
    metaDescription:
      'Afyonkarahisar’daki termal oteller, mermer firmaları ve gıda üreticileri için CRM, ERP, uygulama ve ' +
      'web sitesi. Dijital Check-up online.',
    head: {
      eyebrow: 'Softlyx Afyonkarahisar’da',
      title: 'Afyonkarahisar yazılım firması: işletmeler için yazılım ve web sitesi',
      lead:
        'Termal oteller, mermer ocakları, sucuk ve kaymak üreticileri: Afyonkarahisar’da işletmelerin işi ' +
        'birbirinden çok farklı. Ortak noktaları, günün büyük kısmının talep ve sipariş takibiyle geçmesi.',
    },
    sections: [
      {
        heading: 'Sezon gelince telefon susmaz',
        paragraphs: [
          [
            'Termal bir tesiste rezervasyon soruları telefonla, WhatsApp’tan ve e-postayla aynı anda gelir. Bir ' +
              'gıda üreticisinde bayram öncesi siparişler bir deftere sığmaz. Mermer firmasında ise bir müşterinin ' +
              'istediği ebat ve yüzey bir not kâğıdında, teklif başka bir dosyada kalır. Bilgi bir yerden ötekine ' +
              'elle taşındıkça bir yerde hata da araya girer.',
          ],
        ],
      },
      {
        heading: 'Talepten faturaya bir akış',
        paragraphs: [
          [
            'Softlyx bu akışı tek bir sistemde topluyor. Talepler ve müşteriler CRM’de, siparişler, stok ve ' +
              'faturalar ERP’de tutulur. Bir teklif onaylandığında sipariş kendiliğinden oluşur, kimse rakamları ' +
              'yeniden yazmaz. Yapay zekâ gelen faturayı okur ve kaydı hazırlar. Sahada, depoda ya da ocakta ' +
              'çalışanlar için iPhone ve Android uygulaması, isterseniz kendi sunucunuz da olur. Nasıl çalıştığını ',
            { text: 'yazılım ve uygulamalar', page: 'software-und-apps' },
            ' sayfasında anlatıyorum.',
          ],
          [
            'Misafir ya da alıcı çoğu zaman önce web sitenize bakar. Telefonda hızlı açılan, aradığını kolayca ' +
              'bulduran bir site kurarım: ',
            { text: 'web sitesi yaptırmak', page: 'website-erstellen-lassen' },
            '. Sonrasındaki bakım ve güncellemeler de bende.',
          ],
        ],
      },
      {
        heading: 'Yoğun döneme hazırlıklı girmek',
        paragraphs: [
          [
            'Termal tesislerde belli dönemlerde, gıda üreticisinde bayram öncesinde iş birden artar. Böyle ' +
              'zamanlarda kimsenin yeni bir program öğrenecek vakti olmaz. Bu yüzden kurulumu sakin aylara ' +
              'planlarız, yoğunluk geldiğinde ekibiniz sisteme çoktan alışmış olur. Sucuk ve kaymak gibi ' +
              'kısa sürede tüketilmesi gereken ürünlerde hangi partinin ne zaman çıktığı da kayıtta görünür.',
          ],
          [
            'Mermer firmalarında ise teklifin doğru hazırlanması belirleyici: ebat, yüzey işlemi, adet ve ' +
              'sevk şekli. Bu bilgiler bir kez doğru girildiğinde teklif, sipariş ve irsaliye aynı kayıttan ' +
              'çıkar. Alıcı bir hafta sonra arayıp sorduğunda cevabı bulmak için klasör karıştırmanız ' +
              'gerekmez.',
          ],
        ],
      },
      {
        heading: 'Online bir görüşmeyle başlıyoruz',
        paragraphs: [
          [
            'Dijital Check-up, Afyonkarahisar’daki işletmelerle canlı online görüşme olarak yapılır. Ekranınızı ' +
              'paylaşırsınız, bugün bir talebin ya da siparişin nasıl yürüdüğünü görürüm. İsterseniz Manisa ve ' +
              'çevresinde yerinde de görüşebiliriz. Görüşmeden sonra önceliklerinizi sıralayan yazılı bir ' +
              'sonuç alırsınız ve nasıl devam edeceğinize siz karar verirsiniz.',
          ],
        ],
      },
      {
        heading: 'Sandıklı’dan İscehisar’a',
        paragraphs: [
          [
            'Afyonkarahisar yolların kesiştiği bir şehir, bu yüzden lojistik ve ticaret burada önemli. ' +
              'Sandıklı’nın termal tesisleri, İscehisar’ın mermeri ve merkezdeki gıda üreticileri farklı ' +
              'yazılımlara ihtiyaç duyuyor, ama düzenli bir kayıt hepsinin işini kolaylaştırır. Çalışmalarımı ',
            { text: 'referanslar', page: 'referenzen' },
            ' sayfasında bulabilirsiniz.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Afyonkarahisar’dan sık sorulan sorular',
      items: [
        {
          question: 'Otelimizin rezervasyon sistemiyle bağlantı kurulabilir mi?',
          answer:
            'Çoğu zaman evet. Önce kullandığınız sistemin bağlantıya izin verip vermediğine bakarız, sonra yeni ' +
            'yazılımı ona göre kurarız.',
        },
        {
          question: 'Mermer ebatları gibi özel ürün bilgileri tutulabilir mi?',
          answer:
            'Evet. Yazılım sizin ürünlerinize göre kurulur, ebat, yüzey ve parti bilgisi gibi alanlar baştan ' +
            'planlanır.',
        },
        {
          question: 'Kullanmayı öğrenmek uzun sürer mi?',
          answer:
            'Sürmez. Ekranlar sizin iş dilinizle yapılır. İlk günlerde birlikte kullanırız, takıldığınız yerde ' +
            'doğrudan bana yazarsınız.',
        },
      ],
    },
  },
};
