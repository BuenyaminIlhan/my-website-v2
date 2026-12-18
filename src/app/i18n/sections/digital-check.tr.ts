import type { DigitalCheckText } from '../../digital-check-page/digital-check-page';
import { firstStepsTr } from './first-steps.tr';
import { firstCallTr } from './first-call.tr';
import { firstCallStep } from './first-call.en';

export const digitalCheckTr: DigitalCheckText = {
  name: 'Dijital Check-up',
  metaTitle: 'İşletmeniz için Dijital Check-up | Softlyx',
  metaDescription:
    'İşletmenizde bir gün: bilginin ve zamanın nerede kaybolduğuna bakıyorum, sonucu size yazılı veriyorum. ' +
    'Manisa, İzmir ve Ege’deki işletmeler için.',
  head: {
    eyebrow: 'Dijital Check-up',
    title: 'Bir günün sonunda nereden başlayacağınızı bilirsiniz',
    lead:
      'Hep bir şey kayboluyor: bir geri arama, bir not kâğıdı, bir randevu. Nereden başlanacağını da kimse ' +
      'tam bilmiyor. Dijital Check-up’ta bir gün boyunca işletmenizde bilginin nasıl dolaştığına bakıyorum. ' +
      'Sonunda işlerin nerede takıldığı, bunun size neye mal olduğu ve önce neyin yapılmaya değdiği yazılı ' +
      'olarak elinizde olur.',
  },
  actions: {
    primary: 'Görüşme ayarlayın',
    secondary: 'WhatsApp’tan yazın',
    whatsappMessage:
      'Merhaba, Dijital Check-up ile ilgileniyorum ve bu konuda sizinle görüşmek istiyorum.',
  },
  audience: {
    eyebrowNumber: '01',
    eyebrow: 'Kimin için',
    heading: 'Hep bir şeylerin kaybolduğu işletmeler için',
    lead:
      'Dijital Check-up; Manisa, İzmir ve çevresinde, Ege ve Marmara bölgesinde, sahibinin kendisi yönettiği ' +
      've yaklaşık 5 ile 50 arası çalışanı olan işletmeler için. En çok usta işi yapan, tadilat ve inşaat ' +
      'firmalarıyla çalışıyorum. Kurye firmaları, mağazalar, bürolar ve hizmet işletmeleri de çekinmeden ' +
      'yazabilir.',
    items: [
      {
        title: 'Talepler her yerden geliyor',
        body:
          'Telefondan, e-postadan, WhatsApp’tan ve web formundan. O an kimin vakti varsa işleri o elle ' +
          'sıraya koyuyor.',
      },
      {
        title: 'Önemli şeyler kâğıtta duruyor',
        body:
          'Ya da bir mesajlaşma geçmişinde, bir Excel listesinde veya bir çalışanın aklında. Bir şey arayan ' +
          'önce birine sormak zorunda.',
      },
      {
        title: 'Bütün sorular size geliyor',
        body:
          'Neyin nerede olduğunu bir tek siz bildiğiniz için her iş sizin masanızda düğümleniyor. Teklifleri ' +
          'akşam yazıyorsunuz, çünkü gündüz buna vakit kalmıyor.',
      },
      {
        title: 'Nereden başlayacağınızı bilmiyorsunuz',
        body:
          'Birçok şeyin daha iyi yürüyebileceğini biliyorsunuz. Eksik olan, önce neyin yapılması gerektiğini ' +
          've neyin gerçekten değdiğini gösteren net bir tablo.',
      },
    ],
  },
  day: {
    eyebrowNumber: '02',
    eyebrow: 'O gün',
    heading: 'Gün nasıl geçiyor',
    lead:
      'Çoğu zaman canlı bir online görüşmede buluşuyoruz. Daha uygunsa Manisa ve çevresinde işletmenize de ' +
      'gelirim. Bilginin bugün sizde nasıl dolaştığına bakarım: talepler, siparişler, randevular ve ' +
      'malzeme; kâğıtta, telefonda, WhatsApp’ta ve Excel’de.',
    items: [
      {
        number: '01',
        title: 'Siz anlatırsınız',
        sub: 'Başlangıçta',
        body:
          'Sizde sıradan bir gün nasıl geçiyor? İşler nerede takılıyor, sizi ve ekibinizi en çok ne ' +
          'bezdiriyor? İşe buradan başlarız.',
      },
      {
        number: '02',
        title: 'Ben izlerim',
        sub: 'Günlük işin ortasında',
        body:
          'Bir talebin işe dönüşene kadar izlediği yolu takip ederim: aramadan teklife, oradan randevuya ve ' +
          'malzemeye. İşletmeniz bu sırada her zamanki gibi çalışmaya devam eder.',
      },
      {
        number: '03',
        title: 'Ben sorarım',
        sub: 'Ekibinizle birlikte',
        body:
          'Nerede bir şey aranıyor, nerede aynı şey iki kez yazılıyor, kimin peşinden telefon açılıyor ve ' +
          'bunlar ne kadar sürüyor? Haftada kaç saat ettiğini birlikte tahmin ederiz.',
      },
      {
        number: '04',
        title: 'Ben yazıya dökerim',
        sub: 'Sonucunuz',
        body: 'Gördüklerimi ve duyduklarımı kısa, açık ve teknik terim kullanmadan yazıya dökerim.',
      },
    ],
  },
  result: {
    eyebrowNumber: '03',
    eyebrow: 'Sonuç',
    heading: 'Sonunda elinizde yazılı olarak ne olur',
    lead:
      'Sade bir dille yazılmış iki üç sayfa. Bir sonraki kararınızı bunun üzerine ' +
      'verebilirsiniz.',
    items: [
      {
        title: 'Nerede takılıyor',
        body: 'Sizde bilginin hangi noktalarda kaybolduğu ve zamanın nerede boşa gittiği.',
      },
      {
        title: 'Bugün neye mal oluyor',
        body: 'Bunun size bugün kaç saate mal olduğu. Asıl meselenin ne olduğunu açıkça görürsünüz.',
      },
      {
        title: 'Fiyat aralığıyla üç öneri',
        body:
          'Sizde bir şeyleri değiştirecek üç adım. Her birinin yanında fiyatın hangi aralıkta olacağı ' +
          'yazar.',
      },
      {
        title: 'Önce ne değer',
        body:
          'Yerinizde olsam üçünden hangisiyle başlardım ve neden. İlk adım mantıklıysa onun için sabit ' +
          'fiyatlı bir teklif alırsınız.',
      },
    ],
    note: 'Sonrasında bana hiç iş vermeseniz bile sonuç sizde kalır.',
  },
  path: {
    eyebrowNumber: '04',
    eyebrow: 'Yol haritası',
    heading: 'İlk görüşmeden çalışan sisteme',
    lead:
      'Başta ücretsiz bir görüşme var, Dijital Check-up ikinci adım. Sonraki her adım ayrı bir karardır ve bu ' +
      'kararı, sonuç elinizdeyken siz verirsiniz.',
    items: [
      firstCallStep(
        firstCallTr,
        'Sizde işlerin nerede takıldığını anlatırsınız, ben de Dijital Check-up’ın sizin için değip değmeyeceğini ' +
          'açıkça söylerim.',
      ),
      {
        number: '02',
        title: 'Dijital Check-up',
        sub: 'İşletmenizde bir gün',
        body:
          'Sizde işlerin nasıl yürüdüğüne bakarım. Yazılı sonucu ve uygunsa ilk adım için bir teklif ' +
          'alırsınız.',
      },
      // Then the way the home page tells it after the digital check, numbered on from here.
      ...firstStepsTr.steps.slice(1).map((step, i) => ({ ...step, number: `0${i + 3}` })),
    ],
  },
  questions: {
    eyebrowNumber: '05',
    eyebrow: 'Sorular',
    heading: 'Dijital Check-up hakkında sorular',
    items: [
      {
        question: 'Dijital Check-up ne kadar tutar?',
        answer:
          'Dijital Check-up ücretli bir hizmet. Sabit ücretini, siz hiçbir şey için söz vermeden önce ilk ' +
          'görüşmede açıkça söylerim.',
      },
      {
        question: 'Sonrasında size iş vermek zorunda mıyım?',
        answer:
          'Hayır. Sonrasında hiçbir iş vermeseniz de sonuç sizindir. Onunla ne yapacağınıza siz karar ' +
          'verirsiniz.',
      },
      {
        question: 'Bize mi geliyorsunuz, yoksa uzaktan da olur mu?',
        answer:
          'Çoğu zaman canlı bir online görüşmede buluşuyoruz. Daha uygunsa Manisa ve çevresinde işletmenize de ' +
          'gelirim. Hangisinin olacağını ilk görüşmede konuşuruz.',
      },
      {
        question: 'Bunun için bütün günümü ayırmam gerekiyor mu?',
        answer:
          'Hayır. İşletmeniz her zamanki gibi çalışır, benim görmek istediğim de zaten bu gündelik iş. Arada ' +
          'birkaç soru için size ve ekibinize kısa kısa danışırım.',
      },
      {
        question: 'İşletmem usta işi yapmıyor. Yine de uygun mu?',
        answer:
          'Evet. En çok usta işi, tadilat ve inşaat firmalarıyla çalışıyorum, ama bir kurye firmasında, bir ' +
          'mağazada ya da bir büroda da bilgi kaybolur. Dijital Check-up’ın size uyup uymadığını görüşmede ' +
          'netleştiririz.',
      },
      {
        question: 'Ya hiçbir adım değmiyorsa?',
        answer:
          'O zaman sonuçta açıkça bu yazar. Teklif yalnızca ilk adım işletmeniz için gerçekten ' +
          'mantıklıysa gelir.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '06',
    eyebrow: 'İletişim',
    heading: 'Sizde şu sıralar ne kayboluyor?',
    lead:
      'Otuz dakikalık ücretsiz bir görüşmede anlatın. Sonunda Dijital Check-up’ın işletmeniz için ' +
      'mantıklı olup olmadığını bilirsiniz.',
  },
};
