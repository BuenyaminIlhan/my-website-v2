import type { DeskSwitchText } from './desk-switch.en';

export const deskSwitchTr: DeskSwitchText = {
  eyebrowNumber: '01',
  eyebrow: 'Sıradan bir salı',
  heading: 'Dağınıklıktan düzenli bir akışa',
  lead:
    'Birçok ofiste salı günü aşağı yukarı böyle geçer. Düğmeye basın, her işin nereye gittiğini görün.',
  switchLabel: 'Görünümü seçin',
  today: 'Bugün',
  withSoftlyx: 'Softlyx ile',
  deskCaption: 'Masa, 08.14',
  listCaption: 'Akış, 08.14',
  listLabel: 'Sıraya konmuş işler',
  notes: [
    { icon: 'note', source: 'Not kâğıdı', text: 'Yılmaz’ı geri ara!' },
    { icon: 'whatsapp', source: 'WhatsApp', text: 'Banyo fotoğrafı, ölçü yok' },
    { icon: 'phone', source: 'Telefon', text: '3 cevapsız arama' },
    { icon: 'mail', source: 'E-posta', text: 'Cumaya kadar teklif?' },
    { icon: 'head', source: 'Aklınızda', text: 'Fayansı yeniden sipariş et' },
  ],
  rows: [
    { title: 'Yılmaz talebi', status: 'eksiksiz, fotoğraf ve ölçülerle', waiting: false },
    { title: 'Yılmaz banyo teklifi', status: 'taslak onayınızı bekliyor', waiting: true },
    { title: 'Yılmaz geri arama', status: 'planlandı, bugün saat 9.00', waiting: false },
    { title: 'Fayans', status: 'sipariş hazır, onayınızı bekliyor', waiting: true },
  ],
};
