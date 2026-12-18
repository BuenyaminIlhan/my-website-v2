import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactTr } from './contact.tr';
import { firstStepsTr } from './first-steps.tr';
import { firstCallTr } from './first-call.tr';
import { afterFirstCall, firstCallStep } from './first-call.en';
import { safetyTr } from './safety.tr';

// No example calculation: the offer concept names figures for the enquiry assistant
// only, and a page shows no figures it cannot back.
export const solutionKnowledgeTr: SolutionPageText = {
  name: 'Bilgi Asistanı',
  metaTitle: 'İşletmeniz için Bilgi Asistanı | Softlyx',
  metaDescription:
    'Bilgi Asistanı ekibinizin sorularını kendi belgelerinizden cevaplar ve kaynağını da gösterir. Manisa, ' +
    'İzmir ve çevresindeki işletmeler için.',
  head: {
    eyebrow: 'Bilgi Asistanı',
    title: 'Ekibiniz sizi aramadan cevabı bulur',
    lead:
      'Toptancının fiyat listesi nerede? Müşteriyle ne konuşulmuştu? Bilgi Asistanı bu tür soruları işletmenizin ' +
      'belgelerinden cevaplar ve cevabın nerede yazdığını da söyler. Bulamazsa onu da açıkça söyler.',
  },
  actions: {
    primary: contactTr.primary,
    secondary: contactTr.secondary,
    whatsappMessage: 'Merhaba, Bilgi Asistanı ile ilgileniyorum ve bu konuyu sizinle konuşmak istiyorum.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Bugün',
    heading: 'Bütün sorular size gelir',
    lead:
      'Fiyat listeleri, kullanım kılavuzları, eski işler ve yapılan anlaşmalar aslında var. Ama dağınık duruyorlar: ' +
      'klasörde, e-posta kutusunda, mesajlaşma geçmişinde ve bazı çalışanların aklında. Bir şey öğrenmek isteyen, ' +
      'onu bileni arar.',
    moments: [
      {
        time: '07:10',
        text:
          'Yeni çalışanınız müşterinin yanında, tanımadığı bir cihazın başında duruyor. Kılavuz ofiste bir yerlerde. ' +
          'Sizi arıyor.',
      },
      {
        time: '11:00',
        text:
          'Bir müşteri eski bir iş için arıyor. O zaman ne konuşulduğunu sadece bir çalışanınız biliyor, o da bu ' +
          'hafta izinde.',
      },
      {
        time: '14:45',
        text:
          'Merdivenin üstündesiniz ve telefon yine çalıyor. Bu sefer konu, yalnızca sizin bulabildiğiniz bir listede ' +
          'yazan bir fiyat.',
      },
    ],
    cost:
      'Bu soruların her biri birkaç dakika sürer. Ama her biri sizi işinizden koparır, ekibiniz de sizin vaktiniz ' +
      'olana kadar bekler. Deneyimli bir çalışan işletmeden ayrıldığında da bildikleri onunla birlikte gider.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'Ne yapar',
    heading: 'Asistanın ekibiniz için üstlendikleri',
    lead:
      'Yalnızca ona verdiklerinizi bilir: fiyat listeleriniz, kılavuzlarınız, eski işleriniz ve anlaşmalarınız. ' +
      'Cevabı da yalnızca sizin yetki verdiğiniz kişilere verir.',
    items: [
      {
        title: 'Ekibiniz aramasın diye o arar',
        body:
          'Ekibiniz, bir iş arkadaşına sorar gibi kendi kelimeleriyle sorar. Asistan cevabı sizin verdiğiniz ' +
          'belgelerde arar.',
      },
      {
        title: 'Nerede yazdığını söyler',
        body:
          'Her cevapla birlikte kaynağı gösterir: hangi liste, hangi iş, hangi kılavuz. Böylece herkes kendisi de ' +
          'bakabilir.',
      },
      {
        title: 'Bulamazsa söyler',
        body:
          'Bir soruyla ilgili belgelerinizde bir şey yoksa bunu açıkça söyler. O zaman soru eskisi gibi size ya da ' +
          'bilen çalışana gider.',
      },
      {
        title: 'Ekibiniz nerede, o da orada',
        body:
          'Sahada telefondan, ofiste bilgisayardan kullanılır. Bir soru sormak, bir mesaj yazmak kadar ' +
          'hızlıdır.',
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
        'Ekibinizin bugün cevapları nerede aradığını ve bunun için kimi aradığını anlatırsınız. Bilgi Asistanı’nın ' +
          'size değip değmeyeceğini açıkça söylerim.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsTr.steps[0],
          body:
            'Fiyat listelerinizin, kılavuzlarınızın, işlerinizin ve anlaşmalarınızın nerede durduğuna ve hangi ' +
            'soruların hep size geldiğine bakarım. Sonrasında asistanın hangi belgeleri bilmesi gerektiği, neyin ' +
            'değdiği ve fiyatın hangi aralıkta olacağı elinizde yazılı olur.',
        },
        {
          ...firstStepsTr.steps[1],
          // Its own line: the offer concept gives this assistant three to four weeks.
          sub: 'Çoğu zaman 3 ila 4 hafta',
          body:
            'Belgelerinizi gözden geçirir, sisteme aktarır ve erişim yetkilerini ayarlarım, telefon ve ofis için de ' +
            'bir arayüz kurarım. Yayına almadan önce onu ekibinizin gerçek sorularıyla deneriz.',
        },
        {
          ...firstStepsTr.steps[2],
          body:
            'Asistan çalışmaya başladıktan sonra bakımıyla, güncellemeleriyle ve iyileştirmeleriyle ben ' +
            'ilgilenirim. Üç ayda bir, kaç soruyu ' +
            'cevapladığını ve ekibinizin buna rağmen kaç kez size sormak zorunda kaldığını rakamlarla görürsünüz.',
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
        title: 'Daha az bölünme',
        body:
          'Cevabı çoktan bir yere yazılmış sorular için telefonunuz daha az çalar. Elinizdeki işin başında ' +
          'kalırsınız.',
      },
      {
        title: 'Yeni çalışanlar daha çabuk alışır',
        body: 'Yeni başlayan kendisi bakar, her küçük şey için birine sormak zorunda kalmaz.',
      },
      {
        title: 'Bilgi işletmede kalır',
        body:
          'Bir kez yazıya geçen bilgiyi ekibiniz yine bulur, bunu bilen çalışan izinde olsa ya da işten ayrılmış ' +
          'olsa bile.',
      },
      {
        title: 'Kontrol edilebilen cevaplar',
        body:
          'Her cevabın yanında kaynağı yazdığı için kimse körü körüne güvenmek zorunda kalmaz. Listeye ya da işe ' +
          'bir göz atmak yeter.',
      },
    ],
  },
  demo: {
    eyebrow: 'Deneyin',
    heading: 'Örnek bir işletmeye sorun',
    lead:
      'Bir çalışanın soracağı gibi bir soru sorun ve kaynağıyla gelen cevabın nasıl göründüğüne bakın. İşletme ve ' +
      'belgeleri yalnızca bir örnek.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyTr.eyebrow,
    heading: 'Bilginiz sizde kalır',
    items: [
      {
        title: 'Yalnızca ekibiniz için',
        body:
          'Bilgi Asistanı yalnızca işletmenizin içinde kullanılır, dışarıya açık değildir. Soruyu yalnızca ' +
          'sizin yetki verdiğiniz kişiler ' +
          'sorabilir, kimin neye erişebileceğini de kurulum sırasında birlikte belirleriz.',
      },
      // The home page's "everything in writing", taken over as it is. Its third promise is
      // about customers and does not fit a tool for the own team: this page has its own.
      safetyTr.statements[1],
      {
        title: 'Her cevap kaynağıyla',
        body: 'Ekibiniz her cevapta nereden geldiğini görür ve kendisi de bakabilir.',
      },
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Sorular',
    heading: 'Bilgi Asistanı hakkında sorular',
    items: [
      {
        question: 'Asistan cevaplarını nereden alıyor?',
        answer:
          'Ona verdiğiniz belgelerden: fiyat listeleri, kılavuzlar, eski işler, anlaşmalar. Hangileri olacağını ' +
          'birlikte belirleriz. Her cevapla birlikte kaynağı gösterir.',
      },
      {
        question: 'Bir şey bulamazsa ne olur?',
        answer: 'Bunu söyler, soru da eskisi gibi size ya da bilen çalışana gider.',
      },
      {
        question: 'Yanılabilir mi?',
        answer:
          'Evet, bu olabilir, örneğin bir belge artık güncel değilse. Bu yüzden her cevabın yanında nereden geldiği ' +
          'yazar. Emin olmayan oraya bakar.',
      },
      {
        question: 'Kimler kullanabilir?',
        answer:
          'Yalnızca sizin yetki verdiğiniz çalışanlar, telefonda ve ofisteki bilgisayarda. Müşterilerinizin ' +
          'erişimi yoktur.',
      },
      {
        question: 'Önce her şeyi toparlamamız mı gerekiyor?',
        answer:
          'Hayır. Belgelerinizi ben gözden geçirir, gerekenleri sisteme aktarırım. Hangilerinin gerektiğini ' +
          've bunun için neyin eksik olduğunu Dijital Check-up’ta netleştiririz.',
      },
      {
        question: 'Bilgi Asistanı ne kadar tutar?',
        answer:
          'Hangi belgeleri bilmesi gerektiğine, bunların bugün nerede durduğuna ve kimin erişeceğine bağlıdır. ' +
          'Fiyat aralığını Dijital Check-up’tan sonra bilirsiniz. Başlamadan önce sabit fiyatlı ve net tarihli bir ' +
          'teklif alırsınız.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'İletişim',
    heading: 'Hangi sorular hep size geliyor?',
    lead:
      'Otuz dakikalık ücretsiz bir görüşmede anlatın. Sonunda Bilgi Asistanı’nın, ekibinizin bugün sizden aldığı ' +
      'cevapları verip veremeyeceğini bilirsiniz.',
  },
};
