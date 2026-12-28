// Shows an ayah exactly as it is stored in data/quran.json. The AI never writes Quran text itself.
import quran from '../data/quran.json';

const surahs = [
  { n: 2, name: 'Surah Al-Baqarah', say: /\bba[qk]a?ra+h?\b|\u0628\u0642\u0631[\u06c1\u0629\u0647]/i },
  { n: 3, name: 'Surah Aal-e-Imran', say: /\b[ia]mra+n\b|\u0639\u0645\u0631[\u0627\u0670]?\u0646/i },
  { n: 8, name: 'Surah Al-Anfal', say: /\banfa+l\b|\u0627\u0646\u0641\u0627\u0644/i },
  { n: 9, name: 'Surah At-Taubah', say: /\bt+[ao]u?w?ba+h?\b|\u062a\u0648\u0628[\u06c1\u0629\u0647]/i },
];
const kursi = /\b(ayat|aayat|ayah|ayt)[\s-]*(ul|al|e)?[\s-]*kurs[iy]\b|\u06a9\u0631\u0633\u06cc|\u0643\u0631\u0633\u064a/i;
const digits = t => t.replace(/[\u06f0-\u06f9]/g, d => d.charCodeAt(0) - 0x06f0).replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x0660);

// 'Surah Baqarah ayat 1 se 7' becomes { surah, from: 1, to: 7 }
export function findAyat(question) {
  const t = digits(String(question));
  if (kursi.test(t)) return show(surahs[0], 255, 255);
  const surah = surahs.find(s => s.say.test(t));
  if (!surah || !/\b(sura|surah|surat|soorah|ayat|aayat|ayah|ayaat|verse|verses)\b|\u0622\u06cc\u062a|\u0633\u0648\u0631/i.test(t)) return null;
  const range = t.match(/(\d{1,3})\s*(?:-|\u2013|to|se|sy|ta|tak|till|\u062a\u0627|\u0633\u06d2)\s*(\d{1,3})/i);
  const one = t.match(/(?:ayat|aayat|ayah|ayaat|verse|verses|\u0622\u06cc\u062a|\u0622\u06cc\u0627\u062a)\D{0,12}(\d{1,3})/i) ?? t.match(/(\d{1,3})/);
  if (!range && !one) return null;
  return show(surah, Number(range ? range[1] : one[1]), Number(range ? range[2] : one[1]));
}

function show(surah, from, to) {
  const all = quran[surah.n];
  if (from < 1 || to < from || from > all.length) return { block: surah.name + ' mein ' + all.length + ' ayat hain. Ayat ka number 1 se ' + all.length + ' tak likhein.', urdu: '', ok: false };
  const last = Math.min(to, all.length, from + 6);          // at most 7 ayat in one answer
  const list = all.slice(from - 1, last);
  const label = surah.name + ', ayat ' + from + (last > from ? ' se ' + last : '');
  return {
    ok: true, label,
    next: [last < all.length ? surah.name + ' ayat ' + (last + 1) : '', from > 1 ? surah.name + ' ayat ' + (from - 1) : ''].filter(Boolean),
    block: '**' + label + '**\n\n' + list.map(([ar, ur], i) => '> ' + ar + ' \ufd3f' + (from + i) + '\ufd3e\n\n' + ur).join('\n\n')
      + (last < Math.min(to, all.length) ? '\n\nEk dafa mein 7 ayat dikhti hain. Baqi ke liye ayat ' + (last + 1) + ' se poochein.' : ''),
    urdu: list.map(([, ur], i) => (from + i) + ': ' + ur).join('\n'),
  };
}
