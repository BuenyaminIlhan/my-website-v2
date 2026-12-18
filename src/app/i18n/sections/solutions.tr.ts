import type { SolutionsText } from './solutions.en';

export const solutionsTr: SolutionsText = {
  eyebrowNumber: '02',
  eyebrow: 'Çözümler',
  heading: 'Yükünüzü hafifleten üç şey',
  exampleLabel: 'Örneğin',
  cards: [
    {
      icon: 'enquiries',
      label: '01 Talepler',
      title: 'Hiçbir talep beklemede kalmaz',
      body:
        'Müşteriler size web sitesinden yazar; akşam, hafta sonu ya da iki iş arasında. Asistanınız hemen ' +
        'cevap verir, gereken soruları sorar ve sabah önünüze eksiksiz bir talep koyar. Kimi geri arayacağınıza ' +
        'acele etmeden siz karar verirsiniz.',
      example:
        'Bir müşteri akşam 21.40’ta banyo yenilemeyi soruyor. İki dakika sonra cevabını almış oluyor, siz de ' +
        'sabah ölçüleri, fotoğrafları ve istediği tarihi hazır buluyorsunuz.',
      link: { page: 'anfrage-assistent', label: 'Talep Asistanı hakkında' },
    },
    {
      icon: 'quotes',
      label: '02 Teklifler',
      title: 'Teklif aynı gün çıkar',
      body:
        'Ölçüleri telefona söylersiniz ya da birkaç fotoğraf çekersiniz. Yazılım bundan, sizin düzeninizde ve ' +
        'sizin fiyatlarınızla bir teklif taslağı çıkarır. Siz bir göz atar, istediğinizi değiştirir ve gönderirsiniz.',
      example: 'Teklifini aynı gün gönderen çoğu zaman ilk sırada olur. Akşamlarınız da yine size kalır.',
      link: { page: 'buero-assistent', label: 'Ofis Asistanı hakkında' },
    },
    {
      icon: 'knowledge',
      label: '03 Bilgi',
      title: 'Bilgi işletmede kalır',
      body:
        'Yılmaz ailesinin banyosuna hangi fayans döşenmişti? Son işte garanti nasıl çözülmüştü? Ekibiniz sorar, ' +
        'yazılım kendi belgelerinizden cevap verir.',
      example: 'Bunu bilen çalışanınız o gün izinde olsa bile.',
      link: { page: 'wissens-assistent', label: 'Bilgi Asistanı hakkında' },
    },
  ],
};
