// The wishes, and how one is chosen. No DOM access, so it runs under node --test.
export const MESSAGES = [
  'Wishing you and your family a wonderful, joyful and prosperous year ahead, filled with good health, laughter and unforgettable moments.',
  'May 2027 bring you and your family good health, peace of mind and many reasons to smile every single day.',
  'May your home be full of laughter, your table full of people you love, and your family’s year full of happy memories.',
  'Here’s to new dreams, fresh starts and small joys. May this be the best year yet for you and your family.',
  'Thank you for being part of our lives. We wish you and your family a year of love, good health and success.',
  'May every month of 2027 bring you and your family something to celebrate, and someone to celebrate it with.',
  'May the year ahead be kind to you and your family, with calm days, bright surprises and dreams that come true.',
  'Wishing you and your family 365 days of happiness, 52 weeks of good health and 12 months of success.',
  'As the sky lights up tonight, may hope and happiness light up the whole year for you and your family.',
  'May your worries be few, your blessings many and your family always close. Have a beautiful 2027!',
];

// "Happy New Year to you and your family" in each language.
export const LOCAL = {
  ta: 'உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் இனிய புத்தாண்டு நல்வாழ்த்துகள்!',
  hi: 'आपको और आपके परिवार को नए साल की हार्दिक शुभकामनाएँ!',
  te: 'మీకు, మీ కుటుంబ సభ్యులకు నూతన సంవత్సర శుభాకాంక్షలు!',
  kn: 'ನಿಮಗೂ ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಹೊಸ ವರ್ಷದ ಶುಭಾಶಯಗಳು!',
  ml: 'നിങ്ങൾക്കും കുടുംബത്തിനും പുതുവത്സരാശംസകൾ!',
  bn: 'আপনাকে ও আপনার পরিবারকে নতুন বছরের শুভেচ্ছা!',
  mr: 'तुम्हाला आणि तुमच्या कुटुंबाला नवीन वर्षाच्या हार्दिक शुभेच्छा!',
  gu: 'તમને અને તમારા પરિવારને નવા વર્ષની હાર્દિક શુભકામનાઓ!',
  pa: 'ਤੁਹਾਨੂੰ ਅਤੇ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਨੂੰ ਨਵੇਂ ਸਾਲ ਦੀਆਂ ਲੱਖ-ਲੱਖ ਵਧਾਈਆਂ!',
  ur: 'آپ کو اور آپ کے اہلِ خانہ کو نیا سال مبارک ہو!',
  ne: 'तपाईं र तपाईंको परिवारलाई नयाँ वर्षको हार्दिक शुभकामना!',
  si: 'ඔබටත් ඔබේ පවුලේ සැමටත් සුබ නව වසරක් වේවා!',
  ar: 'سنة جديدة سعيدة لكم ولعائلتكم!',
  es: '¡Feliz Año Nuevo para ti y tu familia!',
  fr: 'Bonne année à vous et à votre famille !',
  de: 'Ein frohes neues Jahr für dich und deine Familie!',
  it: 'Buon anno a te e alla tua famiglia!',
  pt: 'Feliz Ano Novo para toda a família!',
  nl: 'Gelukkig Nieuwjaar voor jou en je familie!',
  sv: 'Gott nytt år till dig och din familj!',
  pl: 'Szczęśliwego Nowego Roku dla Ciebie i Twojej rodziny!',
  tr: 'Size ve ailenize mutlu yıllar!',
  ru: 'С Новым годом вас и вашу семью!',
  zh: '祝您和家人新年快乐！',
  'zh-Hant': '祝您和家人新年快樂！',
  ja: '明けましておめでとうございます。ご家族の皆さまにとって素晴らしい一年になりますように。',
  ko: '새해 복 많이 받으세요! 가족 모두 행복하세요!',
  id: 'Selamat Tahun Baru untuk Anda dan keluarga!',
  ms: 'Selamat Tahun Baru untuk anda sekeluarga!',
  th: 'สวัสดีปีใหม่ ขอให้คุณและครอบครัวมีความสุข',
  vi: 'Chúc mừng năm mới bạn và gia đình!',
  fil: 'Manigong Bagong Taon sa iyo at sa iyong pamilya!',
};
export const RTL = ['ar', 'ur'];

const INDIA = ['ta', 'hi', 'te', 'kn', 'ml', 'bn', 'mr', 'gu', 'pa'];

// Time zone city -> languages spoken there. English-only places are left out on purpose.
export const ZONES = {
  Kolkata: INDIA, Calcutta: INDIA,
  Colombo: ['si', 'ta'], Dhaka: ['bn'], Kathmandu: ['ne'], Katmandu: ['ne'], Karachi: ['ur'],
  Dubai: ['ar'], Riyadh: ['ar'], Qatar: ['ar'], Kuwait: ['ar'], Bahrain: ['ar'], Muscat: ['ar'], Cairo: ['ar'],
  Singapore: ['zh', 'ms', 'ta'], Kuala_Lumpur: ['ms', 'zh', 'ta'], Jakarta: ['id'], Bangkok: ['th'],
  Ho_Chi_Minh: ['vi'], Saigon: ['vi'], Manila: ['fil'], Shanghai: ['zh'], Hong_Kong: ['zh-Hant'], Taipei: ['zh-Hant'],
  Tokyo: ['ja'], Seoul: ['ko'], Istanbul: ['tr'], Moscow: ['ru'],
  Paris: ['fr'], Berlin: ['de'], Vienna: ['de'], Zurich: ['de', 'fr', 'it'], Brussels: ['nl', 'fr'], Amsterdam: ['nl'],
  Madrid: ['es'], Rome: ['it'], Lisbon: ['pt'], Stockholm: ['sv'], Warsaw: ['pl'],
  Mexico_City: ['es'], Bogota: ['es'], Lima: ['es'], Santiago: ['es'], Buenos_Aires: ['es'], Sao_Paulo: ['pt'],
};

/** Turns a browser language tag such as "ta-IN" into a key of LOCAL, or undefined. */
export function matchLanguage(tag) {
  const lower = String(tag).toLowerCase();
  if (/^zh\b.*\b(hant|tw|hk|mo)\b/.test(lower)) return 'zh-Hant';
  const base = lower.split('-')[0];
  const code = { tl: 'fil', in: 'id' }[base] ?? base;
  return Object.hasOwn(LOCAL, code) ? code : undefined;
}

/**
 * Languages worth greeting this visitor in: the one their device uses, else
 * those of an Indian-English device, else those of their time zone.
 */
export function localLanguages(tags = [], timeZone = '') {
  for (const tag of tags) {
    const match = matchLanguage(tag);
    if (match) return [match];
  }
  if (tags.some((tag) => /^en-in$/i.test(tag))) return INDIA;
  const city = timeZone.split('/').pop();
  return Object.hasOwn(ZONES, city) ? ZONES[city] : [];
}

/** Random index below `length` that differs from `previous`. */
export function pickDifferent(length, previous, random = Math.random) {
  if (!Number.isInteger(previous) || previous < 0 || previous >= length || length < 2) return Math.floor(random() * length);
  const index = Math.floor(random() * (length - 1));
  return index >= previous ? index + 1 : index;
}
