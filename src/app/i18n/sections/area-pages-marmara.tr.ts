import type { AreaPageText } from '../../area-page/area-page';
import { AREA_PLACES_TR } from './area-places.tr';

/** The city pages for Bursa and Balıkesir. Draft for the owner's approval; see area-pages.tr.ts. */
export const areaPagesMarmaraTr: Readonly<
  Record<'bursa-yazilim-firmasi' | 'balikesir-yazilim-firmasi', AreaPageText>
> = {
  'bursa-yazilim-firmasi': {
    city: AREA_PLACES_TR['bursa-yazilim-firmasi'],
    metaTitle: 'Bursa yazılım firması: CRM, ERP ve uygulama | Softlyx',
    metaDescription:
      'Bursa’daki atölyeler, yan sanayi ve mobilya üreticileri için CRM, ERP, uygulama ve web sitesi. Dijital ' +
      'Check-up canlı online görüşmeyle.',
    head: {
      eyebrow: 'Softlyx Bursa’da',
      title: 'Bursa yazılım firması: işletmeler için yazılım ve web sitesi',
      lead:
        'Bursa otomotivi, tekstili ve İnegöl’ün mobilyasıyla Türkiye’nin üretim merkezlerinden biri. Büyük ' +
        'fabrikaların yanında çalışan küçük ve orta işletmeler için düzenli bir sipariş takibi her gün işe yarar.',
    },
    sections: [
      {
        heading: 'Yan sanayide sıradan bir gün',
        paragraphs: [
          [
            'Ana firmadan revize bir çizim gelir, e-postanın ekinde. Atölye şefi eski çizimle çalışmaya devam eder, ' +
              'çünkü yenisi ona WhatsApp’tan hiç ulaşmamıştır. Teslim tarihi bir duvar takviminde, malzeme siparişi ' +
              'muhasebedeki bir dosyada durur. Bursa’da birçok küçük üreticinin yaşadığı bu durum kimsenin hatası ' +
              'değil. Bilgi sadece doğru kişiye zamanında ulaşmıyor.',
          ],
        ],
      },
      {
        heading: 'Herkes aynı güncel bilgiyle',
        paragraphs: [
          [
            'Softlyx, sizin iş akışınıza uyan özel yazılım geliştiriyor. Müşteriler, talepler ve teklifler CRM ' +
              'yazılımında, iş emirleri, malzeme ve faturalar ERP yazılımında bir arada durur. Yeni bir çizim ' +
              'geldiğinde ilgili iş emrine bağlanır ve atölyedeki tablette hemen görünür. Yapay zekâ tedarikçi ' +
              'faturasını okur ve kaydı hazırlar. İsterseniz verileriniz kendi sunucunuzda kalır. Ayrıntıları ',
            { text: 'yazılım ve uygulamalar', page: 'software-und-apps' },
            ' sayfasında bulabilirsiniz.',
          ],
          [
            'Yeni müşteriler sizi çoğu zaman internette arar. Ne ürettiğinizi açıkça gösteren, hızlı açılan ' +
              've Google’da bulunan bir web sitesi de kuruyorum: ',
            { text: 'web sitesi yaptırmak', page: 'website-erstellen-lassen' },
            '. Yayından sonra güncellemeler ve bakım da benden.',
          ],
        ],
      },
      {
        heading: 'İşletmenizin ölçüsünde bir sistem',
        paragraphs: [
          [
            'Yan sanayide çalışan bir işletme için ana firmanın beklentisi net: doğru parça, doğru ' +
              'zamanda, belgeleriyle birlikte. Bu beklentiyi karşılamak için büyük bir kurumsal yazılım şart ' +
              'değil. Çoğu zaman iş emirlerini, revizyonları ve teslim tarihlerini düzenli tutan, ' +
              'işletmenizin ölçüsüne uygun bir sistem yeterli olur.',
          ],
          [
            'İnegöl’de mobilya üreten bir atölyede soru başka: Hangi müşteri hangi ölçüde, hangi kumaşla ' +
              'ne sipariş etti? Bu bilgiler siparişle birlikte kaydedilir, üretimdeki usta onları telefonda ' +
              'ya da tablette görür, teslimatı yapan ekip de aynı bilgiye bakar. Böylece kimse bir ayrıntıyı ' +
              'hatırlamak için ofisi aramak zorunda kalmaz.',
          ],
        ],
      },
      {
        heading: 'Çoğunlukla online çalışıyoruz',
        paragraphs: [
          [
            'Bursa’daki işletmelerle Dijital Check-up’ı canlı online görüşmeyle yaparız. Bir iş emrinin bugün nasıl ' +
              'oluştuğunu ve atölyeye nasıl ulaştığını birlikte izleriz. Yerinde ziyaretleri Manisa ve çevresinde ' +
              'yapıyorum, Bursa’da ise çalışma çoğunlukla online yürür ve bu genellikle yeterli olur. Sonunda ' +
              'öncelikleri gösteren yazılı bir sonuç alırsınız.',
          ],
        ],
      },
      {
        heading: 'Nilüfer’den İnegöl’e',
        paragraphs: [
          [
            'Nilüfer ve Osmangazi’deki sanayi işletmeleri, Gemlik’in liman çevresindeki firmaları ve İnegöl’ün ' +
              'mobilya atölyeleri aynı ilde çok farklı işler yapıyor. Bu yüzden yazılımı her seferinde sizin ' +
              'işinizden yola çıkarak kuruyorum. Daha önce neler geliştirdiğimi ',
            { text: 'referanslar', page: 'referenzen' },
            ' sayfasında görebilirsiniz, Zephir de bunlardan biri.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Bursa’dan sık sorulan sorular',
      items: [
        {
          question: 'Atölyede tablet ya da telefon kullanabilir miyiz?',
          answer:
            'Evet. Uygulama iPhone, Android ve tablette çalışır. Ekranlar ayakta ve kısa bir bakışla ' +
            'kullanılacak şekilde sade tutulur.',
        },
        {
          question: 'Ana firmanın kendi portalı var. Onunla çakışmaz mı?',
          answer:
            'Çakışmaz. Portal yerinde kalır, sizin sisteminiz iç işlerinizi düzenler. Mümkün olduğunda iki taraf ' +
            'arasında veri aktarımını da kurarız.',
        },
        {
          question: 'Bu kadar uzaktan çalışmak işi yavaşlatmaz mı?',
          answer:
            'Yavaşlatmaz. Görüşmeler online, ara sürümler internet üzerinden açılır. Bir şey değişmesi gerektiğinde ' +
            'doğrudan kodu yazan kişiye ulaşırsınız.',
        },
      ],
    },
  },

  'balikesir-yazilim-firmasi': {
    city: AREA_PLACES_TR['balikesir-yazilim-firmasi'],
    metaTitle: 'Balıkesir yazılım firması: yazılım ve web sitesi | Softlyx',
    metaDescription:
      'Balıkesir’deki zeytinyağı, süt ürünleri ve turizm işletmeleri için CRM, ERP, uygulama ve web sitesi. ' +
      'Komşu Manisa’dan, tek muhatapla.',
    head: {
      eyebrow: 'Softlyx Balıkesir’de',
      title: 'Balıkesir yazılım firması: işletmeler için yazılım ve web sitesi',
      lead:
        'Edremit ve Ayvalık’ın zeytinyağı, süt ürünleri, Bandırma’nın limanı ve kıyının turizmi: Balıkesir’de ' +
        'işletmeler çok farklı alanlarda çalışıyor. Bilgi takibi ise hemen hepsinde benzer sorunlar çıkarıyor.',
    },
    sections: [
      {
        heading: 'Hasatta ve sezonda biriken işler',
        paragraphs: [
          [
            'Hasat zamanı bir zeytinyağı işletmesinde siparişler telefonla, kargo bilgileri WhatsApp’tan gelir. ' +
              'Hangi müşteriye kaç teneke gittiği bir deftere, ödemesi başka bir deftere yazılır. Kıyıdaki bir ' +
              'pansiyonda ise sezon başlarken aynı oda için iki ayrı kanaldan soru gelir. Yoğun günlerde bir not ' +
              'gözden kaçar ve sonunda müşteri mağdur olur.',
          ],
        ],
      },
      {
        heading: 'Sipariş, kargo ve ödeme bir arada',
        paragraphs: [
          [
            'Softlyx, Balıkesir’deki işletmeler için bu takibi tek bir sistemde toplayan yazılımlar yapıyor. ' +
              'Müşteriler ve talepler CRM’de, siparişler, stok, kargo ve ödemeler ERP’de görünür. Bir müşteri ' +
              'aradığında geçmiş siparişleri ekranda hazırdır. Yapay zekâ gelen faturayı okur, siz rakamları ' +
              'kontrol edersiniz. Depo ve sahadaki çalışanlar için telefon uygulaması, isterseniz kendi sunucunuz ' +
              'da kurulur. Hepsi ',
            { text: 'yazılım ve uygulamalar', page: 'software-und-apps' },
            ' sayfasında.',
          ],
          [
            'Zeytinyağı ya da yöresel ürün satan biri için web sitesi doğrudan tüketiciye ulaşmanın kısa yoludur. ' +
              'Bunu da kuruyorum: ',
            { text: 'web sitesi yaptırmak', page: 'website-erstellen-lassen' },
            '. Sezon öncesi güncellemeler ve bakım da dahil.',
          ],
        ],
      },
      {
        heading: 'Üreticiden doğrudan müşteriye',
        paragraphs: [
          [
            'Ayvalık ya da Edremit’te zeytinyağı üreten bir işletme, siparişleri çoğu zaman büyük ' +
              'şehirlerdeki müşterilerden de doğrudan alır. Her siparişte aynı sorular tekrarlanır: Hangi ' +
              'ürün, kaç adet, hangi adrese, ödeme yapıldı mı? Bu soruların cevabı tek bir kayıtta ' +
              'durduğunda, paketlemeyi yapan kişi de muhasebeyle konuşan kişi de aynı bilgiye bakar.',
          ],
          [
            'Süt ürünleri işinde ise günlük teslimatlar ve bayilere giden sevkiyatlar öne çıkar. Hangi ' +
              'bayiye ne gittiği ve hangi iadenin geldiği akşam elle toplanmaz, gün içinde sisteme ' +
              'düşer. Ay sonunda hesap çıkarmak da böylece bir günlük iş olmaktan çıkar.',
          ],
        ],
      },
      {
        heading: 'Böyle başlıyoruz',
        paragraphs: [
          [
            'Önce Dijital Check-up yaparız, çoğunlukla canlı online görüşmeyle. Bir siparişin telefondan kargoya ' +
              'kadar izlediği yolu birlikte çıkarırız. Yerinde ziyaret isteğe bağlı olarak Manisa ve çevresinde ' +
              'mümkün, Balıkesir için gerekip gerekmediğini görüşmede konuşuruz. Sonunda size özel, sıralı bir ' +
              'yapılacaklar listesi alırsınız.',
          ],
        ],
      },
      {
        heading: 'Manisa’nın kuzey komşusu',
        paragraphs: [
          [
            'Balıkesir, Soma ve Kırkağaç tarafından Manisa’ya komşu. Merkezdeki esnaf, Gönen ve Bandırma’nın ' +
              'üreticileri, Ayvalık ve Edremit’in zeytinyağı ve turizm işletmeleri için aynı yaklaşımla çalışıyorum: ' +
              'önce dinlemek, sonra kurmak. Hangi projelerde çalıştığımı ',
            { text: 'referanslar', page: 'referenzen' },
            ' sayfasında okuyabilirsiniz.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Balıkesir’den sık sorulan sorular',
      items: [
        {
          question: 'Yalnızca sezonda yoğunuz. Yazılım yıl boyu gerekli mi?',
          answer:
            'Sistem sakin aylarda da kayıtları tutar, sezon geldiğinde hazır olursunuz. Bakımı ise yıl boyunca ' +
            'ben üstlenirim.',
        },
        {
          question: 'Kargo firmasının takip numaraları sisteme girebilir mi?',
          answer:
            'Evet. Takip numarası siparişe eklenir ve müşteri sorduğunda tek bakışta bulunur. Uygun durumlarda ' +
            'kargo firmasıyla bağlantı da kurulabilir.',
        },
        {
          question: 'Çalışanlarım bilgisayar kullanmayı pek bilmiyor. Sorun olur mu?',
          answer:
            'Olmaz. Ekranlar sade tutulur ve günlük işin diliyle yazılır. Başlangıçta birlikte kullanırız, soru ' +
            'olduğunda bana doğrudan ulaşırsınız.',
        },
      ],
    },
  },
};
