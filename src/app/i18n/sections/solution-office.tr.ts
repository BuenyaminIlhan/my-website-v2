import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactTr } from './contact.tr';
import { firstStepsTr } from './first-steps.tr';
import { firstCallTr } from './first-call.tr';
import { afterFirstCall, firstCallStep } from './first-call.en';
import { safetyTr } from './safety.tr';

// No example calculation: the offer concept names figures for the enquiry assistant
// only, and a page shows no figures it cannot back.
export const solutionOfficeTr: SolutionPageText = {
  name: 'Ofis Asistanı',
  metaTitle: 'İşletmeniz için Ofis Asistanı | Softlyx',
  metaDescription:
    'Ofis Asistanı sesli nottan ya da fotoğraftan teklif, rapor veya fiş için bir taslak hazırlar. Onayı siz ' +
    'verirsiniz. Manisa ve İzmir’deki işletmeler için.',
  head: {
    eyebrow: 'Ofis Asistanı',
    title: 'Ölçüden teklife, aynı gün içinde',
    lead:
      'Randevudan sonra telefona kısa bir sesli not bırakır ya da birkaç fotoğraf çekersiniz. Ofis Asistanı ' +
      'bundan bir taslak çıkarır: sizin düzeninizde ve sizin fiyatlarınızla bir teklif, bir rapor ya da işlenmiş ' +
      'bir fiş. Siz ya da ofisiniz bir göz atar, uymayanı değiştirir ve onay verir. Gönderim ancak ondan sonra yapılır.',
  },
  actions: {
    primary: contactTr.primary,
    secondary: contactTr.secondary,
    whatsappMessage: 'Merhaba, Ofis Asistanı ile ilgileniyorum ve bu konuyu sizinle konuşmak istiyorum.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Bugün',
    heading: 'Gün masa başında biter',
    lead:
      'Gün içinde ölçü alınır, müşteriyle konuşulur, iş yapılır. Bunların yazıya geçirilmesi ise çoğu zaman ' +
      'sonraya kalır: ölçüler, notlar ve fişler kâğıtta, telefonda ya da akılda durur ve bir noktada birinin ' +
      'hepsini bilgisayara geçirmesi gerekir.',
    moments: [
      {
        time: '09:15',
        text:
          'Müşterinin evinde yeni pencereler için ölçü alıyorsunuz. Ölçüler bir kâğıda yazılı, müşterinin isteklerini ' +
          'aklınızda tutuyorsunuz.',
      },
      {
        time: '16:30',
        text:
          'Yolcu koltuğunda günün irsaliyeleri duruyor. Ofise gidiyorlar ve orada biri onları elle bilgisayara ' +
          'giriyor.',
      },
      {
        time: '21:00',
        text:
          'Akşam yemeğinden sonra masaya oturup ölçüleri bilgisayara geçiriyorsunuz. Teklif bugün yetişmiyor, ' +
          'ancak birkaç gün sonra gidiyor.',
      },
    ],
    cost:
      'Böylece her teklif iki kez yazılır: bir kez kâğıda, bir kez bilgisayara. Bu sizin akşamlarınızı yer. ' +
      'Yeniden yazarken araya hatalar da girer ve sonra müşteriden soru olarak geri döner. Teklifini günler sonra ' +
      'gönderen de nadiren ilk sırada olur.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'Ne yapar',
    heading: 'Asistanın sizin için hazırladıkları',
    lead:
      'Sizin uygulamanızda ya da web uygulamanızda, kendi şablonlarınız ve fiyatlarınızla çalışır. Taslağı o ' +
      'yazar, hangisinin gönderileceğine siz karar verirsiniz.',
    items: [
      {
        title: 'Sesli nottan teklif çıkar',
        body:
          'Randevudan sonra ölçüleri telefona söylersiniz. Bundan, notunuzdaki kalemler ve kendi fiyat listenizdeki ' +
          'fiyatlarla bir teklif taslağı oluşur.',
      },
      {
        title: 'Fotoğraftan fiş kaydı çıkar',
        body:
          'İrsaliyenin ya da fişin bir fotoğrafı yeter. Asistan bilgileri okur ve taslak olarak girer. Ofisinize ' +
          'sadece kontrol etmek kalır.',
      },
      {
        title: 'Birkaç cümleden rapor çıkar',
        body:
          'Müşteride ne yapıldığını siz ya da ekibiniz işten sonra kısaca söylersiniz. Bundan, ofiste birinin okuyup ' +
          'onayladığı bir rapor taslağı çıkar.',
      },
      {
        title: 'Şablonlarınıza uyar',
        body:
          'Taslak sizin düzeninizle, şablonlarınızla ve fiyat listenizle hazırlanır. Kendi belgelerinizden ' +
          'oluştuğu için sizin ofisinizden çıkmış bir teklif gibi görünür.',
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
        'Bugün size ve ekibinize en çok vakit kaybettiren yazı işinin hangisi olduğunu anlatırsınız. Ofis ' +
          'Asistanı’nın size değip değmeyeceğini açıkça söylerim.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsTr.steps[0],
          body:
            'Sizde bir ölçünün nasıl teklife dönüştüğüne, notların, raporların ve fişlerin nerede elle yeniden ' +
            'yazıldığına bakarım. Sonrasında asistanın neyle başlaması gerektiği, neyin değdiği ve fiyatın hangi ' +
            'aralıkta olacağı elinizde yazılı olur.',
        },
        {
          ...firstStepsTr.steps[1],
          // Its own line: with the software built in, two to four weeks would not hold.
          sub: 'Sabit bir tarihle',
          body:
            'Özelliği uygulamanıza ya da web uygulamanıza ekler, fiyat listeniz ve şablonlarınızla bağlarım. Üzerine ' +
            'kurulabileceği bir yazılım henüz yoksa, o da projenin parçası olur. Başlamadan önce ekibinize nasıl ' +
            'kullanılacağını gösteririm.',
        },
        {
          ...firstStepsTr.steps[2],
          body:
            'Asistan kullanılmaya başlandıktan sonra bakımı, güncellemeleri ve iyileştirmeleri ben yaparım. ' +
            'Üç ayda bir, randevudan ' +
            'gönderilen teklife kadar ne kadar zaman geçtiğini ve haftada kaç saat yazı işi kaldığını rakamlarla ' +
            'görürsünüz.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Fayda',
    heading: 'Sizin için ne değişir',
    items: [
      {
        title: 'Teklifler aynı gün',
        body:
          'Taslak randevudan hemen sonra oluşur. Böylece teklifiniz aynı gün müşteride olabilir, ilk gönderen de ' +
          'çoğu zaman bir adım öndedir.',
      },
      {
        title: 'Akşamlar masa başında geçmez',
        body: 'Akşam oturup yazma işi ortadan kalkar. Teklifi baştan yazmazsınız, hazır taslağı okursunuz.',
      },
      {
        title: 'Daha az yazım hatası, daha az soru',
        body:
          'Ölçüler notunuzdan, fiyatlar listenizden gelir. Hiçbir şey iki kez yazılmadığı için aktarırken hata da olmaz.',
      },
      {
        title: 'Ofisinize sadece kontrol kalır',
        body:
          'Fişler ve raporlar taslak olarak gelir. Ofisiniz artık her şeyi elle girmez, sadece kontrol edip onaylar.',
      },
    ],
  },
  demo: {
    eyebrow: 'Deneyin',
    heading: 'Sesli nottan taslağa',
    lead:
      'Yoldan bırakılmış kısa bir sesli notu dinleyin; bundan nasıl bir taslak çıktığını ve taslağın onayınızı ' +
      'nasıl beklediğini görün. İşletme yalnızca bir örnek.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyTr.eyebrow,
    heading: 'Onay sizde kalır',
    items: [
      {
        title: 'Taslak hazırlar, karar vermez',
        body:
          'Asistan ön hazırlık yapar. Bir teklifin, raporun ya da fişin doğru olup olmadığına siz ya da ofisiniz ' +
          'karar verirsiniz, gönderim de ancak sizin onayınızdan sonra yapılır.',
      },
      // The other two are the home page's own promises, taken over as they are.
      ...safetyTr.statements.slice(1),
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Sorular',
    heading: 'Ofis Asistanı hakkında sorular',
    items: [
      {
        question: 'Asistan teklifleri müşterilerime kendisi mi gönderiyor?',
        answer:
          'Hayır. Taslağı o hazırlar, doğruysa siz ya da ofisiniz gönderirsiniz. O zamana kadar taslak olarak kalır.',
      },
      {
        question: 'Bunun için ayrı bir uygulama gerekir mi?',
        answer:
          'Asistan, uygulamanızın ya da web uygulamanızın içinde bir özelliktir. Benden bir çözümünüz zaten varsa, ' +
          'asistan ona ek olarak kurulur. Uygun bir yazılım henüz yoksa, o da projenin parçası olur. Hangisinin ' +
          'sizin için geçerli olduğunu Dijital Check-up’ta netleştiririz.',
      },
      {
        question: 'Fiyatlarımı nereden biliyor?',
        answer:
          'Kendi fiyat listenizden ve şablonlarınızdan. Kurulum sırasında ikisini de bağlarım, böylece taslak sizin ' +
          'ofisinizden çıkmış gibi görünür ve sizin fiyatlarınızla hesaplanır.',
      },
      {
        question: 'Bir taslak doğru değilse ne olur?',
        answer:
          'Gönderilmeden önce değiştirirsiniz. Onay adımı tam da bunun için var: her taslak, müşteri görmeden önce ' +
          'okunur.',
      },
      {
        question: 'Ekibim de kullanabilir mi?',
        answer:
          'Evet. Sahada çalışan notlarını sesli bırakır, ofiste kontrol edilip onaylanır. Başlamadan önce herkese ' +
          'nasıl kullanılacağını gösteririm.',
      },
      {
        question: 'Ofis Asistanı ne kadar tutar?',
        answer:
          'Hangi belgeleri hazırlaması gerektiğine ve üzerine kurulabileceği bir yazılımın olup olmadığına bağlıdır. ' +
          'Fiyat aralığını Dijital Check-up’tan sonra bilirsiniz. Başlamadan önce sabit fiyatlı ve net tarihli bir ' +
          'teklif alırsınız.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'İletişim',
    heading: 'Sizde ölçüden teklif nasıl çıkıyor?',
    lead:
      'Tekliflerin, raporların ve fişlerin bugün sizde nasıl hazırlandığını otuz dakikalık ücretsiz bir ' +
      'görüşmede anlatın. Sonunda Ofis Asistanı’nın bu işte yükünüzü hafifletip hafifletmeyeceğini bilirsiniz.',
  },
};
