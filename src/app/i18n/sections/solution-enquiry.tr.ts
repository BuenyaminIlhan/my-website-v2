import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactTr } from './contact.tr';
import { firstStepsTr } from './first-steps.tr';
import { firstCallTr } from './first-call.tr';
import { afterFirstCall, firstCallStep } from './first-call.en';
import { safetyTr } from './safety.tr';

export const solutionEnquiryTr: SolutionPageText = {
  name: 'Talep Asistanı',
  metaTitle: 'İşletmeniz için Talep Asistanı | Softlyx',
  metaDescription:
    'Talep Asistanı gelen talepleri karşılar, eksik bilgiyi sorar ve cevabınızı hazırlar. Manisa, İzmir ve ' +
    'çevresindeki işletmeler için.',
  head: {
    eyebrow: 'Talep Asistanı',
    title: 'Talepler size eksiksiz ulaşsın',
    lead:
      'Müşterileriniz size kendi işlerine gelen saatte yazar: akşam, hafta sonu ya da iki iş arasında. Talep ' +
      'Asistanı hemen cevap verir, eksik bilgiyi sorar, talebi sıraya koyar ve cevabınızı hazırlar. Siz okur, ' +
      'gerekirse değiştirir ve gönderirsiniz.',
  },
  actions: {
    primary: contactTr.primary,
    secondary: contactTr.secondary,
    whatsappMessage: 'Merhaba, Talep Asistanı ile ilgileniyorum ve bu konuyu sizinle konuşmak istiyorum.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Bugün',
    heading: 'Taleplerle geçen sıradan bir gün',
    lead:
      'Talepler sizin vaktiniz olduğunda gelmez. Telefonla, e-postayla, WhatsApp’tan ve web sitenizdeki ' +
      'formdan gelir. Neredeyse her seferinde de bir şey eksik olur.',
    moments: [
      {
        time: '07:40',
        text:
          'Şantiyede telefonunuza bakıyorsunuz: dün akşam web sitenizden bir talep gelmiş. Elleriniz dolu, ' +
          'cevabı en erken bu akşam yazabileceksiniz.',
      },
      {
        time: '12:30',
        text: 'Öğle arasında bir e-posta okuyorsunuz: “Yeni bir banyo ne kadar tutar?” Ne adres var, ne ölçü, ne de fotoğraf.',
      },
      {
        time: '20:15',
        text:
          'Akşam masaya oturuyor, müşteriyi geri arıyor, eksikleri soruyor ve cevap bekliyorsunuz. Teklif ancak ' +
          'ertesi akşam yazılabiliyor.',
      },
    ],
    cost:
      'Eksik gelen her talep bir, çoğu zaman da iki geri arama demek. Bunlar haftadan haftaya birikir ve ' +
      'genellikle akşamki dinlenme vaktinizden gider. Cevabı uzun bekleyen müşteri de bu arada başka bir firmaya sorar.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'Ne yapar',
    heading: 'Asistanın sizin yerinize üstlendikleri',
    lead:
      'Yalnızca sizin onayladığınız bilgilerle çalışır: hizmetleriniz, çalıştığınız bölge ve sizin de soracağınız ' +
      'sorular.',
    items: [
      {
        title: 'Hemen cevap verir',
        body:
          'Web sitenizde, akşamları ve hafta sonu da. Sık sorulan soruları sizin verdiğiniz bilgilerle cevaplar; ' +
          'örneğin müşterinin ilçesine gidip gitmediğinizi ya da talepten sonra neler olacağını.',
      },
      {
        title: 'Eksik olanı sorar',
        body:
          'Ne yapılacak, nerede ve ne zamana kadar? Fotoğraf ya da ölçü var mı? Normalde telefonda sizin ' +
          'soracağınız soruları artık o sorar.',
      },
      {
        title: 'Geleni sıraya koyar',
        body:
          'Web sitesinden, isterseniz e-postadan ve mesajlardan gelen talepler tek bir yerde toplanır, türüne ve ' +
          'aciliyetine göre sıralanır. Bugün hangisinin cevap beklediğini bir bakışta görürsünüz.',
      },
      {
        title: 'Cevabınızı hazırlar',
        body:
          'Bilgisi tamam olan her talep için bir taslak hazır bekler: müşteriye bir cevap ya da sizin ' +
          'şablonlarınızla bir teklif. Siz kontrol eder, gerekirse değiştirir ve kendiniz gönderirsiniz.',
      },
    ],
  },
  steps: {
    eyebrowNumber: '03',
    eyebrow: firstStepsTr.eyebrow,
    heading: firstStepsTr.heading,
    items: [
      firstCallStep(
        firstCallTr,
        'Akşam ya da hafta sonu gelen taleplere ne olduğunu bana anlatırsınız. Talep Asistanı’nın size değip ' +
          'değmeyeceğini açıkça söylerim.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsTr.steps[0],
          body:
            'Taleplerin bugün size nasıl ulaştığına ve nerede takıldığına bakarım. Sonrasında asistanın sizin için ' +
            'ne yapması gerektiği, neyin değdiği ve fiyatın hangi aralıkta olacağı elinizde yazılı olur.',
        },
        {
          ...firstStepsTr.steps[1],
          body:
            'Asistanı sizin bilgilerinizle kurar ve web sitenize yerleştiririm. Yayına almadan önce onu ' +
            'günlük işinizden gerçek sorularla birlikte deneriz.',
        },
        {
          ...firstStepsTr.steps[2],
          body:
            'Asistan çalışmaya başladıktan sonra bakımını, güncellemelerini ve iyileştirmelerini ben ' +
            'üstlenirim. Üç ayda bir, kaç talebi ' +
            'cevapladığını ve bunların kaçının size eksiksiz ulaştığını rakamlarla görürsünüz.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Fayda',
    heading: 'Size ne kazandırır',
    items: [
      {
        title: 'Hiçbir talep cevapsız kalmaz',
        body:
          'Cumartesi akşamı web sitenizden gelen talep de cevap alır ve pazartesi sabahı eksiksiz önünüzde olur.',
      },
      {
        title: 'Daha az telefon trafiği',
        body:
          'Teklif için gereken bilgiler çoğu zaman zaten gelmiş olur. Telefonu gerçekten konuşulacak bir şey ' +
          'olduğunda elinize alırsınız.',
      },
      {
        title: 'Müşterileriniz beklemez',
        body:
          'Web sitenizden yazan müşteri hemen cevap alır ve işin nasıl ilerleyeceğini öğrenir. Bunun için ertesi iş gününü beklemez.',
      },
      {
        title: 'Kararı rahatça verirsiniz',
        body:
          'Sabah neyin geldiğini görür, kimi geri arayacağınıza ve kime teklif göndereceğinize kendiniz karar ' +
          'verirsiniz.',
      },
    ],
    example: {
      label: 'Yalnızca bir hesap örneği',
      text:
        'Diyelim ki haftada 15 talep alıyorsunuz ve bilgiler eksiksiz geldiği için her talepte çeyrek saat ' +
        'soru sormaktan kurtuluyorsunuz. Bu, ayda yaklaşık 16 saat eder. Sizde gerçekte nasıl olduğuna Dijital Check-up’ta birlikte ' +
        'bakarız.',
    },
  },
  demo: {
    eyebrow: 'Deneyin',
    heading: 'Örnek bir işletmeye yazın',
    lead:
      'Bir müşteri gibi yazın; asistanın nasıl soru sorduğunu ve sonunda ofise ne ulaştığını görün. ' +
      'İşletme yalnızca bir örnek.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyTr.eyebrow,
    heading: 'Kontrol sizde kalır',
    items: [
      {
        title: 'Bağlayıcı olan her şey onayınızla',
        body:
          'Sık sorulan soruları asistan kendisi, sizin onayladığınız bilgilerle cevaplar. Teklifler, randevular ve ' +
          'sözler ancak siz gönderdiğinizde çıkar.',
      },
      // The other two are the home page's own promises, taken over as they are.
      ...safetyTr.statements.slice(1),
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Sorular',
    heading: 'Talep Asistanı hakkında sorular',
    items: [
      {
        question: 'Asistan müşterilerime kendisi mi cevap veriyor?',
        answer:
          'Evet. Sık sorulan soruları cevaplar ve eksik bilgiyi sorar, bunu da yalnızca sizin onayladığınız ' +
          'bilgilerle yapar. Kendi başına teklif, randevu ya da söz vermez; bunları siz yaparsınız.',
      },
      {
        question: 'Bir şeyi bilmezse ne olur?',
        answer:
          'Yalnızca sizin onayladığınız bilgilerle cevap verir. Bir şeyi bilmiyorsa bunu açıkça söyler ve soruyu ' +
          'size iletir.',
      },
      {
        question: 'Talepler hangi kanallardan gelir?',
        answer:
          'Başlangıçta çoğu zaman web siteniz. E-posta ve WhatsApp gibi mesajlar sonradan eklenebilir. Hangisinin ' +
          'size uygun olduğunu Dijital Check-up’ta konuşuruz.',
      },
      {
        question: 'Müşterilerim bir yazılımın cevap verdiğini anlar mı?',
        answer:
          'Evet, bu açıkça yazılır. Bir insanla konuşmak isteyen müşteriye de size nasıl ulaşacağı gösterilir.',
      },
      {
        question: 'Bunun için yeni bir web sitesi gerekir mi?',
        answer:
          'Genellikle hayır. Asistan mevcut web sitenize yerleştirilir. Siteniz buna uygun değilse bunu önceden, ' +
          'Dijital Check-up’ta öğrenirsiniz.',
      },
      {
        question: 'Talep Asistanı ne kadar tutar?',
        answer:
          'Taleplerinizin hangi kanallardan geldiğine ve asistanın neyi bilmesi gerektiğine bağlıdır. Fiyat ' +
          'aralığını Dijital Check-up’tan sonra bilirsiniz. Başlamadan önce sabit fiyatlı ve net tarihli bir ' +
          'teklif alırsınız.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'İletişim',
    heading: 'Talepler bugün size nasıl ulaşıyor?',
    lead:
      'Otuz dakikalık ücretsiz bir görüşmede anlatın. Sonunda Talep Asistanı’nın işletmenize uyup uymadığını ' +
      'bilirsiniz.',
  },
};
