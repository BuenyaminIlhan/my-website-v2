import type { AreaPageText } from '../../area-page/area-page';
import { AREA_PLACES_TR, type AreaPlaceKeyTr } from './area-places.tr';
import { areaPagesIcEgeTr } from './area-pages-ic-ege.tr';
import { areaPagesMarmaraTr } from './area-pages-marmara.tr';

export { AREA_PLACES_TR };

/**
 * The seven Turkish city pages, modelled on the German ones in area-pages.de.ts. Draft for
 * the owner's approval. Each page tells its own story; no paragraph, question or answer is
 * shared between them. Contact details are not written here: the page takes them from
 * SITE_CONFIG. Manisa, İzmir and Denizli live here; the other four sit in two files of their
 * own, so that no file passes the line limit.
 */
export const areaPagesTr: Readonly<Record<AreaPlaceKeyTr, AreaPageText>> = {
  'manisa-web-tasarim': {
    city: AREA_PLACES_TR['manisa-web-tasarim'],
    metaTitle: 'Manisa yazılım firması ve web tasarım, Turgutlu’dan | Softlyx',
    metaDescription:
      'Manisa’daki işletmeler için CRM, ERP, mobil uygulama ve web sitesi. Turgutlu’dan, tek muhatapla. ' +
      'Dijital Check-up online, isterseniz yerinde.',
    head: {
      eyebrow: 'Softlyx Manisa’da',
      title: 'Manisa yazılım firması: işletmeler için yazılım ve web sitesi',
      lead:
        'Softlyx, Manisa’nın Turgutlu ilçesinden çalışıyor. Manisa’da bir işletmeniz varsa hemşehriyiz ve bunu ' +
        'birlikte çalışırken fark edersiniz: yollar kısa, muhatabınız tek kişi ve karşınızda bölgenin iş ' +
        'temposunu bilen biri var.',
    },
    sections: [
      {
        heading: 'İşletmede işler nerede tıkanıyor',
        paragraphs: [
          [
            'Müşteri tam siz depodayken ya da sahadayken arar. Öğleden sonra WhatsApp’tan üç fotoğraf ve bir sesli ' +
              'mesaj gelir, akşam da e-postayla bir soru. Biri siparişi bir kâğıda not eder, o kâğıt ertesi sabah ' +
              'kamyonetin torpidosundan çıkar. Manisa’daki pek çok işletmede her gün böyle zaman kaybolur. Kimse ' +
              'işini savsaklamıyor; bilgi sadece takip edilemeyecek kadar çok yere dağılıyor.',
          ],
        ],
      },
      {
        heading: 'Softlyx bundan ne yapıyor',
        paragraphs: [
          [
            'Size her şeyin tek bir yerde toplandığı bir sistem kuruyorum. Müşteri bilgileri ve talepler bir CRM ' +
              'yazılımında, siparişler, stok ve faturalar bir ERP yazılımında durur. Sahadaki ekibiniz için iPhone ve ' +
              'Android’de çalışan bir uygulama, isterseniz verileriniz sizde kalsın diye kendi sunucunuz da olur. ' +
              'Yapay zekâyı gerçekten işe yaradığı yerde açıkça kullanıyorum: yapay zekâ faturayı okur, siz de ' +
              'rakamları tek tek yazmazsınız. Bugün kullandığınız ve işinizi gören programlar yerinde kalır. ' +
              'Ayrıntılar için ',
            { text: 'yazılım ve uygulamalar', page: 'software-und-apps' },
            ' sayfasına bakabilirsiniz.',
          ],
          [
            'Birçok işletme buna ek olarak Google’da bulunan bir web sitesi istiyor. Şehzadeler’de, Yunusemre’de ' +
              'ya da Turgutlu’da biri sizin yaptığınız işi aradığında karşısına sizin siteniz çıkmalı. Web sitesi ' +
              'yapımını da üstleniyorum, ayrıntılar ',
            { text: 'web sitesi yaptırmak', page: 'website-erstellen-lassen' },
            ' sayfasında. Yayından sonra bakım ve güncellemeler de bende kalır, siz bununla uğraşmazsınız.',
          ],
        ],
      },
      {
        heading: 'Tek muhatap, kısa yol',
        paragraphs: [
          [
            'Benimle çalıştığınızda teklifi hazırlayan ve yazılımı geliştiren kişi, yayından sonra ' +
              'bakımını da yapar. Bir değişiklik istediğinizde talebiniz bir bilet sisteminde sıraya girmez, ' +
              'doğrudan kodu yazan kişiye ulaşır. Organize Sanayi Bölgesi’ndeki bir üretim firması da, ' +
              'Turgutlu çarşısındaki bir esnaf da bu sayede kime ulaşacağını her zaman bilir. Teknik bir ' +
              'kararın gerekçesini sorduğunuzda cevabı o kararı veren kişiden alırsınız.',
          ],
        ],
      },
      {
        heading: 'Nasıl başlıyoruz',
        paragraphs: [
          [
            'Her şey Dijital Check-up ile başlar. Çoğunlukla canlı bir online görüşmede buluşuruz. Bir siparişin bugün ' +
              'sizde nasıl ilerlediğini anlatırsınız, ben de nerede takıldığını görürüm. Manisa ve çevresinde ' +
              'isterseniz işletmenize de gelirim. Sonunda, size en çok kazandıracak adımları gösteren yazılı ' +
              'bir sonuç alırsınız. Bana iş verip vermemeye ondan sonra siz karar verirsiniz.',
          ],
        ],
      },
      {
        heading: 'Turgutlu’dan bütün Manisa’ya',
        paragraphs: [
          [
            'Manisa’nın ekonomisi çok yönlü. Organize Sanayi Bölgesi’nde üretim yapan firmalar, Akhisar’ın zeytin ve ' +
              'zeytinyağı işletmeleri, Salihli ile Alaşehir’in bağları, Soma’dan Kırkağaç’a kadar esnaf ve hizmet ' +
              'işletmeleri aynı ilde yan yana çalışıyor. Her birinin işleyişi farklı, ama sipariş, müşteri ve fatura ' +
              'her yerde benzer sorular doğuruyor. Hangi yazılımı kimin için geliştirdiğimi ',
            { text: 'referanslar', page: 'referenzen' },
            ' sayfasında görebilirsiniz. Zephir ve HausVio bugün günlük işte kullanılıyor.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Manisa’dan sık sorulan sorular',
      items: [
        {
          question: 'Şu an kullandığım programları bırakmam gerekir mi?',
          answer:
            'Hayır. Önce neyi kullandığınıza bakarız. Çoğu zaman mevcut program yeni sisteme bağlanabilir ve ' +
            'yalnızca eksik kalan yerler kapatılır.',
        },
        {
          question: 'Turgutlu’daki ya da Akhisar’daki işletmemize gelebilir misiniz?',
          answer:
            'Evet, faydası varsa. Pek çok şeyi canlı online görüşmede daha hızlı netleştiririz, ama Manisa ve ' +
            'çevresinde isterseniz yerinde de görüşürüz.',
        },
        {
          question: 'Yazılımı ne zaman kullanmaya başlayabilirim?',
          answer:
            'Bu, kapsama bağlı. Dijital Check-up’tan sonra ilk adımın ne kadar süreceğini bilirsiniz ve sabit fiyatlı ' +
            'bir teklif alırsınız.',
        },
      ],
    },
  },

  'izmir-web-tasarim': {
    city: AREA_PLACES_TR['izmir-web-tasarim'],
    metaTitle: 'İzmir yazılım firması ve web tasarım | Softlyx',
    metaDescription:
      'İzmir’deki işletmeler için özel yazılım geliştirme, CRM, ERP, uygulama ve web sitesi yapımı. Komşu ' +
      'Turgutlu’dan, baştan sona aynı muhatapla.',
    head: {
      eyebrow: 'Softlyx İzmir’de',
      title: 'İzmir yazılım firması: işletmeler için yazılım ve web sitesi',
      lead:
        'Bornova’da bir atölye, Bayraklı’da bir ofis ya da Kemalpaşa’da bir üretim tesisi: İzmir’in işletmeleri ' +
        'yoğun çalışıyor. Çoğu zaman eksik olan, bütün bu işin tek bir yerden görülebilmesi.',
    },
    sections: [
      {
        heading: 'Pek çok işletmenin bildiği bir gün',
        paragraphs: [
          [
            'Sipariş sabah telefonla gelir, ofisteki arkadaşınız onu deftere yazar. Teslimat adresi WhatsApp’tan ' +
              'şoföre gider, ölçüler bir irsaliyenin arkasında kalır. İki hafta sonra müşteri ne konuşulduğunu ' +
              'sorduğunda biri telefonda, biri e-postada, biri klasörde arar. O arkadaşınız izinliyse kâğıdın nerede ' +
              'olduğunu kimse bilmez.',
          ],
        ],
      },
      {
        heading: 'Her şey tek bir sistemde',
        paragraphs: [
          [
            'Softlyx bu dağınık yolları bir araya getiren özel yazılım geliştiriyor. Her talep tek bir yere düşer ' +
              've müşterisi, fotoğrafları, randevusu ve notlarıyla bir kayda dönüşür. Teklif, sipariş ve fatura bu ' +
              'kayıttan çıkar, kimse bir şeyi yeniden yazmaz. Dışarıdaki ekip günün işlerini telefonundaki ' +
              'uygulamada görür ve biten işi oradan bildirir. Arkasında ihtiyaca göre müşterileriniz için bir CRM, ' +
              'sipariş ve stok için bir ERP ve verilerinizin durduğu kendi sunucunuz olur. Nasıl göründüğünü ',
            { text: 'yazılım ve uygulamalar', page: 'software-und-apps' },
            ' sayfasında anlatıyorum.',
          ],
          [
            'Siteniz yıllar önce yapıldıysa, İzmir’de arama yapanların bulduğu ve gelen talepleri doğrudan ' +
              'sisteme gönderen yeni bir site kurarım: ',
            { text: 'web sitesi yaptırmak', page: 'website-erstellen-lassen' },
            '. Bakım ve güncellemeler de yayından sonra bende.',
          ],
        ],
      },
      {
        heading: 'Doğrudan geliştiriciyle çalışmak',
        paragraphs: [
          [
            'İzmir’de yazılım firması çok, seçenek de bol. Fark çoğu zaman proje başladıktan sonra ortaya ' +
              'çıkar: Teklifi veren kişiyle işi yapan kişi aynı mı? Yayından sonra bir değişiklik ' +
              'istediğinizde kime ulaşıyorsunuz? Benimle çalıştığınızda bu soruların cevabı basit. Teklifi ' +
              'ben hazırlarım, kodu ben yazarım, bakımı da ben yaparım. İsteğiniz bir ekipten ötekine ' +
              'aktarılırken kaybolmaz.',
          ],
          [
            'Hazır bir yazılım çoğu zaman sizi kendi kalıbına sokar. Özel yazılım ise sizin çalışma ' +
              'şeklinize uyar. Küçük başlayıp ihtiyaç arttıkça büyütmek de mümkün: ilk sürüm en önemli ' +
              'süreci çözer, sonraki adımlar onun üzerine kurulur ve yeni bir modül gerektiğinde baştan ' +
              'başlamazsınız.',
          ],
        ],
      },
      {
        heading: 'Önce anlamak, sonra kurmak',
        paragraphs: [
          [
            'Dijital Check-up ile başlarız, genellikle canlı bir online görüşmede. Bunun için şehir trafiğine çıkmanız ' +
              'ya da yarım gün ayırmanız gerekmez. İlk telefondan ödenen faturaya kadar bir işin sizde nasıl ' +
              'yürüdüğüne birlikte bakarız. Turgutlu İzmir’e yakın olduğu için gerekirse işletmenize de gelirim. ' +
              'Görüşmenin sonunda nerede zaman kaybettiğinizi ve önce neyin işe yarayacağını bilirsiniz.',
          ],
        ],
      },
      {
        heading: 'Komşu Turgutlu’dan',
        paragraphs: [
          [
            'Turgutlu, Kemalpaşa üzerinden İzmir’e komşu. Limanı, ticareti ve hizmet sektörüyle İzmir bölgenin ' +
              'merkezi; Çiğli ve Torbalı’daki sanayi, Karşıyaka ve Buca’daki esnaf da aynı pazarın parçası. Benimle ' +
              'çalışan işletmelerin hangi yazılımı kullandığını ',
            { text: 'referanslar', page: 'referenzen' },
            ' sayfasında görebilirsiniz, örneğin Zephir adlı teklif uygulamasını.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'İzmir’den sık sorulan sorular',
      items: [
        {
          question: 'Böyle bir yazılım yalnızca büyük firmalar için mi?',
          answer:
            'Hayır. Bilgi peşinden koşmak en çok küçük işletmelerin vaktini alır. Yazılım sizinle birlikte büyür, ' +
            'ilk sürüm yalnızca en önemli işi çözer.',
        },
        {
          question: 'Verilerimiz nerede duruyor?',
          answer:
            'Buna siz karar verirsiniz, isterseniz kendi sunucunuzda. Nerede ve nasıl olacağını Dijital Check-up’ta ' +
            'birlikte netleştiririz.',
        },
        {
          question: 'İzmir dışında olmanız sorun olur mu?',
          answer:
            'Pratikte olmaz. Görüşmeler online rahatça yapılır, Turgutlu da İzmir’in hemen yanında. Bölgeyi ve ' +
            'pazarı içeriden tanıyorum.',
        },
      ],
    },
  },

  'denizli-yazilim-firmasi': {
    city: AREA_PLACES_TR['denizli-yazilim-firmasi'],
    metaTitle: 'Denizli yazılım firması: CRM, ERP ve web sitesi | Softlyx',
    metaDescription:
      'Denizli’deki tekstil, turizm ve hizmet işletmeleri için CRM, ERP, uygulama ve web sitesi. Dijital ' +
      'Check-up canlı online görüşmeyle.',
    head: {
      eyebrow: 'Softlyx Denizli’de',
      title: 'Denizli yazılım firması: işletmeler için yazılım ve web sitesi',
      lead:
        'Denizli havlusu ve ev tekstiliyle dünyaya satış yapıyor, Pamukkale’ye de her yıl misafir akıyor. ' +
        'Böyle bir şehirde sipariş, numune ve rezervasyon aynı anda birçok kanaldan gelir.',
    },
    sections: [
      {
        heading: 'Siparişler kanallar arasında kaybolunca',
        paragraphs: [
          [
            'Bir alıcı numune ister, renk kodunu WhatsApp’tan yollar. Satış tarafı fiyatı e-postayla verir, üretim ' +
              'ise adedi bir telefon konuşmasından öğrenir. Sevkiyat günü geldiğinde hangi rengin kaç parti olduğu ' +
              'üç ayrı yerde yazılıdır ve hiçbiri tam aynı değildir. Denizli’de tekstilde de, otelde de, küçük bir ' +
              'atölyede de bu karışıklık her hafta birkaç saat götürür.',
          ],
        ],
      },
      {
        heading: 'Her sipariş tek bir kayıtta',
        paragraphs: [
          [
            'Softlyx olarak işletmenize uygun özel yazılım geliştiriyorum. Alıcılar ve görüşmeler CRM’de, sipariş, ' +
              'stok ve sevkiyat ERP’de tutulur. Numune talebinden faturaya kadar her adım aynı kayıtta görünür. ' +
              'Yapay zekâ gelen faturayı okur ve bilgileri sizin yerinize sisteme aktarır. Üretimde ya da depoda ' +
              'çalışanlar için iPhone ve Android uygulaması, isterseniz kendi sunucunuz da kurulur. Hepsini ',
            { text: 'yazılım ve uygulamalar', page: 'software-und-apps' },
            ' sayfasında ayrıntılı anlattım.',
          ],
          [
            'Dışarıya dönük yüzünüz de önemli. İhracat yapan bir firma için web sitesi yabancı alıcının ilk ' +
              'baktığı yer, bir pansiyon için ise misafirin karar verdiği yer. İkisini de kurarım: ',
            { text: 'web sitesi yaptırmak', page: 'website-erstellen-lassen' },
            '. Yayından sonraki bakım da işin bir parçası.',
          ],
        ],
      },
      {
        heading: 'Fabrika ile pansiyon aynı dertte',
        paragraphs: [
          [
            'Bir havlu üreticisiyle Pamukkale yakınındaki bir pansiyon ilk bakışta çok farklı görünür. ' +
              'Birinde parti ve renk kodu, ötekinde oda ve tarih takip edilir. Yine de ikisinde de aynı şey ' +
              'olur: talep bir yerden gelir, cevap başka bir yerden verilir, kayıt da bambaşka bir yerde ' +
              'tutulur. Bu yüzden yazılımı hazır bir paketle başlamadan, sizin işinizin akışına bakarak ' +
              'kuruyorum.',
          ],
          [
            'İlk sürüm genellikle tek bir işi çözer, örneğin numune takibini ya da rezervasyon ' +
              'taleplerini. Gerisi, işletmeniz hazır olduğunda adım adım eklenir. Böylece kimse bir gecede ' +
              'her şeyi değiştirmek zorunda kalmaz.',
          ],
        ],
      },
      {
        heading: 'Başlangıç bir görüşme',
        paragraphs: [
          [
            'İlk adım Dijital Check-up. Denizli’deki işletmelerle bunu canlı online görüşmeyle yaparız: ekranınızı ' +
              'paylaşır, bir siparişin bugünkü yolunu bana gösterirsiniz. Yerinde ziyareti Manisa ve çevresinde ' +
              'yapıyorum, Denizli için gerekip gerekmediğini birlikte konuşuruz. Sonunda hangi adımın önce gelmesi ' +
              'gerektiğini yazılı olarak alırsınız.',
          ],
        ],
      },
      {
        heading: 'Merkezefendi’den Buldan’a',
        paragraphs: [
          [
            'Denizli, Manisa’nın komşusu. Merkezefendi ve Pamukkale ilçelerindeki üreticiler, dokumasıyla bilinen ' +
              'Buldan’ın atölyeleri ve turizmle yaşayan işletmeler farklı işler yapıyor, ama hepsi bilgiyi tek yerde ' +
              'toplamaktan kazanıyor. Hangi projelerde çalıştığımı ',
            { text: 'referanslar', page: 'referenzen' },
            ' sayfasında görebilirsiniz. Orada bina yönetimi için geliştirdiğim HausVio da var.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Denizli’den sık sorulan sorular',
      items: [
        {
          question: 'İhracat yapıyoruz. Yazılım birden fazla dili destekler mi?',
          answer:
            'Evet. Arayüz ve belgeler baştan birden fazla dil için kurulabilir. Hangi dillerin gerektiğini ' +
            'Dijital Check-up’ta belirleriz.',
        },
        {
          question: 'Mevcut muhasebe programımız ne olacak?',
          answer:
            'Muhasebe programınız kalabilir. Yeni sistem ona veri hazırlar ya da bağlanır, böylece kimse aynı ' +
            'rakamları iki kez girmez.',
        },
        {
          question: 'Denizli’ye gelmeden çalışmak mümkün mü?',
          answer:
            'Evet, çoğu proje baştan sona online yürür. Ara sürümleri kendi telefonunuzda dener, görüşlerinizi ' +
            'bana doğrudan iletirsiniz.',
        },
      ],
    },
  },
  ...areaPagesIcEgeTr,
  ...areaPagesMarmaraTr,
};
