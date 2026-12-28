// Finds the best passages in data/knowledge.json (BM25 keyword search, no paid service needed)
import knowledge from '../data/knowledge.json';

const rows = knowledge.filter(r => r.content);

const stop = new Set(('a an the and or of in on to for is are was were be by with as at it its this that what which who how why when where does do did has have can explain define describe tell me about between difference vs versus '
  + 'kya hai hain ka ki ke ko se mein me ma main aur ya kaise kese kyun kyon batao samjhao btao bataen matlab mujhe hota hoti hote ha hen ye yeh wo woh farq karo dein').split(' '));

// 5 and five count as the same word
const numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ers|er|ed|s)$/, '') : w.replace(/s$/, w.length > 3 ? '' : 's');
const words = text => (String(text ?? '').toLowerCase().match(/[\p{L}\p{N}+#]+/gu) ?? []).filter(w => !stop.has(w)).map(w => numbers[Number(w)] ?? stem(w));

// Split every passage into words once, so each question is answered fast
const prepared = rows.map(r => {
  const sentences = String(r.content).split(/(?<=[.!?:;])\s+|\n/).map(words);
  const titleWords = new Set(words(String(r.topic).replace(/ - page \d+$/, '') + ' ' + r.course_title + ' ' + r.course_code));
  return { r, sentences, titleWords, len: sentences.reduce((n, s) => n + s.length, 0) };
});

// The books the owner added: 'information system, page 3' belongs to the book 'information system'
const bookOf = r => r.source_type === 'book' ? String(r.source_name).replace(/, page \d+$/, '') : r.source_type === 'outline' ? String(r.source_name).replace(/, table of contents.*$/, '') : '';
const books = [...new Set(rows.filter(r => r.source_type === 'book').map(bookOf))].map(name => {
  const row = rows.find(r => bookOf(r) === name);
  return { name, title: row.course_title, titleWords: words(row.course_title), code: row.course_code.toLowerCase().replace('-', '') };
});

// Does the student ask what a certain book says? Then only that book is searched.
export function namedBook(question) {
  if (!/\b(book|books|kitab|kitaab|textbook)\b|\u06a9\u062a\u0627\u0628/i.test(question)) return null;
  const said = new Set(words(question)), plain = question.toLowerCase().replace(/[\s-]/g, '');
  return books.find(b => plain.includes(b.code) || b.titleWords.every(w => said.has(w))) ?? null;
}

// Returns { text, items }: the passages for the model, and a short piece of each one that the page can show
export function search(query, book = null) {
  const skip = new Set(book ? [...book.titleWords, ...words('book books notes')] : []);
  let q = [...new Set(words(query))];
  if (q.some(w => !skip.has(w))) q = q.filter(w => !skip.has(w));
  if (q.length === 0) return { text: '', items: [] };
  const pool = book ? prepared.filter(p => bookOf(p.r) === book.name) : prepared;

  // Is the student asking for the list of units, chapters or topics of a book?
  const listWords = new Set(words('unit units chapter chapters topic topics section sections content contents outline list heading headings syllabus lesson lessons index name names'));
  const extraWords = new Set(words('book books notes pdf subject dae ict year first second third 1st 2nd 3rd one two three four five six seven eight nine ten all'));
  const wantsList = q.some(w => listWords.has(w));
  const subjectWords = q.filter(w => !listWords.has(w) && !extraWords.has(w) && !/^\d+$/.test(w));
  const isRightOutline = r => {
    if (!wantsList || r.source_type !== 'outline') return false;
    if (book) return true;
    if (subjectWords.length === 0) return false;
    const name = new Set(words(r.course_title + ' ' + r.course_code + ' ' + r.source_name));
    return subjectWords.every(w => name.has(w));
  };

  const wanted = new Set(q);
  const docs = pool.map(({ r, sentences, titleWords, len }) => {
    const tf = new Map();
    let together = 0;                                          // most question words found in one sentence
    for (const s of sentences) {
      const hit = new Set();
      for (const w of s) if (wanted.has(w)) { tf.set(w, (tf.get(w) ?? 0) + 1); hit.add(w); }
      if (hit.size > together) together = hit.size;
    }
    for (const w of titleWords) if (wanted.has(w)) tf.set(w, (tf.get(w) ?? 0) + (r.source_type === 'book' ? 1 : 4));   // a match in the title counts more
    return { r, tf, len, together };
  });

  const avg = docs.reduce((s, d) => s + d.len, 0) / docs.length;
  const idf = new Map(q.map(w => {
    const n = docs.filter(d => d.tf.has(w)).length;
    return [w, Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))];
  }));

  const boost = { book: 1.3, note: 1.25, syllabus: 1.1, wikipedia: 1, outline: 0.3 };
  for (const d of docs) {
    let score = 0;
    for (const [w, f] of d.tf) score += idf.get(w) * (f * 2.4) / (f + 1.4 * (0.25 + 0.75 * d.len / avg));
    const cover = d.tf.size / q.length;                       // pieces that match more of the question win
    const near = d.together / q.length;                       // and those with the words in one sentence win more
    const intro = / - Introduction$/.test(d.r.topic) ? 1.15 : 1;
    d.score = score * (0.4 + 0.6 * cover) * (0.6 + 0.8 * near * near) * (boost[d.r.source_type] ?? 1) * intro;
    if (isRightOutline(d.r)) d.score += 1000;                 // the right table of contents always comes first
  }

  docs.sort((a, b) => b.score - a.score);
  const best = [];
  const perSource = {};
  for (const d of docs) {
    if (d.score <= 0 || best.length === 4) break;
    const key = d.r.source_name + (d.r.source_type === 'note' ? d.r.topic : '');
    if ((perSource[key] ?? 0) >= 2) continue;                 // at most 2 pieces from one page
    perSource[key] = (perSource[key] ?? 0) + 1;
    best.push(d);
  }
  return { items: best.map(d => ({ name: d.r.source_type === 'note' ? 'Notes: ' + String(d.r.topic).replace(/ \([^)]*\)$/, '') : d.r.source_name, url: d.r.source_url || '', text: String(d.r.content).slice(0, 450) + (String(d.r.content).length > 450 ? ' ...' : '') })), text: best.map((d, i) => '[' + (i + 1) + '] ' + d.r.course_code + ' ' + d.r.course_title + ' | ' + d.r.topic
    + '\nSource: ' + d.r.source_name + (d.r.source_url ? ' ' + d.r.source_url : '')
    + '\n' + String(d.r.content).slice(0, 1500)).join('\n\n') };
}
