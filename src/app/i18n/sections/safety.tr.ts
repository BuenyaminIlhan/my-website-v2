import type { SafetyText } from './safety.en';

export const safetyTr: SafetyText = {
  eyebrowNumber: '05',
  eyebrow: 'Güvenlik',
  heading: 'Veri de karar da sizde',
  closing:
    'Peki işin arkasında ne var? ' +
    'Bu çözümlerin çoğunda yapay zekâ çalışır. ' +
    'Gelen bilgiyi okur, ayıklar ve ilk taslağı yazar, ama karar vermez.',
  statements: [
    {
      icon: 'approval',
      title: 'Onayınız olmadan söz yok',
      body:
        'Yazılım sık sorulan sorulara kendisi yanıt verebilir. Teklifler, fiyatlar, taahhütler ve siparişler ' +
        'ancak siz onay verdikten sonra gider.',
    },
    {
      icon: 'documented',
      title: 'Her şey yazılı',
      body:
        'Neyin saklandığını, kimin erişebildiğini ve verilerinizi nasıl geri alabileceğinizi yazılı olarak alırsınız.',
    },
    {
      icon: 'labelled',
      title: 'Açıkça belirtilir',
      body:
        'Yanıtı bir yapay zekâ veriyorsa bunu açıkça yazar. ' +
        'Müşterileriniz kiminle konuştuğunu her zaman bilir.',
    },
  ],
};
