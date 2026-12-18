import type { CheckAssistantText } from './check-assistant.en';

export const checkAssistantTr: CheckAssistantText = {
  badge: 'Örnek',
  heading: 'Deneyebileceğiniz bir asistan',
  lead: 'Bu, örnek işletmenin asistanı. Bir müşterinin soracağı şeyleri ona siz sorun.',
  greeting: 'İyi günler. Size nasıl yardımcı olabilirim?',
  labels: { visitor: 'Siz', assistant: 'Asistan', log: 'Örnek asistanla yazışma' },
  questions: [
    {
      id: 'bathroom',
      question: 'Torbalı’da da banyo yapıyor musunuz?',
      answer:
        'Evet, Torbalı’ya da geliyoruz. Ofisimiz size hemen uygun bir teklif hazırlayabilsin diye iki şey sorayım: Banyo yaklaşık kaç metrekare, elinizde fotoğraf var mı?',
    },
    {
      id: 'heating',
      question: 'Yeni bir kalorifer sistemi ne kadar tutar?',
      answer:
        'Bu, binaya ve ısıtma türüne göre değişir. Buradan bir rakam söylersem tahmin olur. Binanın yaşını ve metrekaresini yazın, size net bir değerlendirmeyle dönelim.',
    },
    {
      id: 'leak',
      question: 'Su kaçırıyor, ne yapmalıyım?',
      answer:
        'Lütfen önce ana vanayı kapatın. Acil servis numaramız web sitemizde yazıyor. Bu arada mesajınızı ofise de iletiyorum.',
    },
  ],
  panelTitle: 'Asistanın bildikleri',
  groups: [
    { title: 'Hizmetler', items: ['Banyo', 'Kalorifer', 'Acil servis'] },
    { title: 'Hizmet bölgesi', items: ['Menderes', 'Torbalı', 'Seferihisar'] },
  ],
  panelFoot: 'Örnek işletmenin bilgileri',
};
