import type { FirstStepsText } from './first-steps.en';

export const firstStepsTr: FirstStepsText = {
  eyebrowNumber: '04',
  eyebrow: 'Yol haritası',
  heading: 'Nasıl başlıyoruz',
  firstCallBody:
    'Size ve ekibinize en çok neyin vakit kaybettirdiğini anlatırsınız. Ben de yazılımın bunda işe yarayıp ' +
    'yaramayacağını ve nereden başlayacağımızı açıkça söylerim.',
  steps: [
    {
      number: '01',
      title: 'İşletmenizde bir gün',
      sub: 'Dijital Check-up',
      body:
        'Çoğu zaman canlı bir online görüşmede buluşuyoruz, isterseniz işletmenize de gelirim. İşleyişi izler, ' +
        'sorular sorarım. Sonunda nerede zaman kaybolduğu, neyin değeceği ve bunun neye mal olacağı ' +
        'yazılı olarak elinizde olur.',
      link: { page: 'digital-check', label: 'Dijital Check-up hakkında' },
    },
    {
      number: '02',
      title: 'Tek iş, sabit fiyat',
      sub: 'Genellikle 2 ila 4 hafta',
      body:
        'Size en çok vakit kaybettiren iş akışıyla başlıyoruz. Sabit bir fiyat ve net bir teslim tarihi ' +
        'alırsınız. Neyin kapsama girmediği de teklifte aynı açıklıkla yazar.',
    },
    {
      number: '03',
      title: 'Sistem çalışıyor, ben de yanınızdayım',
      sub: 'Aylık bakım ve işletim',
      body:
        'Sistem yayına girdikten sonra düzgün çalışmasıyla, güncellemelerle ve iyileştirmelerle ben ' +
        'ilgilenirim. Üç ayda bir, size neler kazandırdığını rakamlarla görürsünüz.',
    },
  ],
};
