// Shared engine: catalog, degree rules, scheduling, validation, alerts.
// Source: Open University of Israel, yearbook 2026-27, program 07 + course pages (read 23 Dec 2026).
// To add another degree, add another object shaped like PROGRAM and another catalog.
const Core = (() => {
  // pre: every entry must be done earlier; an inner array means "one of". rec: recommended knowledge.
  // u:1 = admission conditions were not read from the course page, the student is told to check.
  // off: terms it is offered in (0=א 1=ב 2=ג). noSem: no seminar paper possible. last: last semester offered.
  const L = { p: 'פתיחה', r: 'רגילה', a: 'מתקדמת' };
  const C = {
    10142: { n: 'חשבון דיפרנציאלי לתלמידי כלכלה וניהול', c: 3, l: 'p', f: 'base', q: 1, note: 'נדרש ידע בסיסי במתמטיקה ברמת 3 יחידות לפחות.' },
    30111: { n: 'מבוא לסטטיסטיקה לתלמידי מדעי החברה א', c: 3, l: 'p', f: 'base', q: 1 },
    30112: { n: 'מבוא לסטטיסטיקה לתלמידי מדעי החברה ב', c: 3, l: 'r', f: 'base', q: 1, pre: [30111] },
    10285: { n: 'שיטות מחקר במדעי החברה', c: 4, l: 'r', f: 'base', pre: [30111], rec: [30112] },
    10430: { n: 'התנהגות ארגונית – מיקרו', c: 6, l: 'r', f: 'man' },
    10434: { n: 'התנהגות ארגונית – מקרו', c: 6, l: 'r', f: 'man', rec: [10430] },
    10280: { n: 'יסודות החשבונאות', c: 6, l: 'r', f: 'man', rec: [10131] },
    10230: { n: 'יסודות המימון', c: 6, l: 'r', f: 'man', pre: [30111], rec: [10131, 10280] },
    10281: { n: 'ניהול השיווק', c: 6, l: 'r', f: 'man', rec: [10131] },
    10777: { n: 'ניהול טכנולוגיה וחדשנות', c: 6, l: 'r', f: 'man' },
    10131: { n: 'מבוא למיקרוכלכלה', c: 4, l: 'p', f: 'eco', q: 1 },
    10126: { n: 'מבוא למקרוכלכלה', c: 4, l: 'p', f: 'eco', q: 1, rec: [10131] },
    10793: { n: 'מקרו כלכלה א', c: 3, l: 'r', f: 'eco', q: 1, pre: [10131, 10126, 10142] },
    10794: { n: 'מקרו כלכלה ב', c: 3, l: 'r', f: 'eco', q: 1, pre: [10793] },
    10627: { n: 'תורת המחירים א', c: 4, l: 'r', f: 'eco', q: 1, pre: [10131, 10142] },
    10628: { n: 'תורת המחירים ב', c: 4, l: 'r', f: 'eco', q: 1, pre: [10627] },
    10629: { n: 'תורת המחירים ג', c: 3, l: 'r', f: 'eco', q: 1, pre: [10628], note: 'באתר הקורס מומלץ ללמוד אותו בסמסטר א או ב.' },
    10284: { n: 'מושגי יסוד באקונומטריקה', c: 6, l: 'r', f: 'eco', q: 1, pre: [10131, 10126, 30111, 30112] },
    // economics electives, group א
    10954: { n: 'כלכלת ישראל', c: 4, l: 'a', f: 'eco', pre: [10131, 10126, 10793, 10794, 10627, 10628] },
    10519: { n: 'כלכלת עבודה', c: 4, l: 'a', f: 'eco', pre: [10627, 10628, 10793, 10794, 10284] },
    10397: { n: 'כלכלה בין-לאומית ריאלית', c: 4, l: 'a', f: 'eco', pre: [10131, 10627, 10628, 10629] },
    10502: { n: 'העדפה ובחירה חברתית', c: 4, l: 'a', f: 'eco', pre: [10131, 10627], rec: [10628, 10629], noSem: 1 },
    10917: { n: 'כלכלה ציבורית', c: 4, l: 'a', f: 'eco', pre: [10627, 10628, 10793, 10794, 10142, 10284] },
    10574: { n: 'כלכלה בין-דורית', c: 4, l: 'a', f: 'eco', pre: [10131, 10126, 10627], rec: [10793, 10794, 10628, 10629, 10284] },
    10599: { n: 'חשיבה אסטרטגית: תורת המשחקים', c: 4, l: 'a', f: 'eco', pre: [30111, 30112, 10142], rec: [10627], noSem: 1 },
    10949: { n: 'מכרזים ושווקים אלקטרוניים', c: 4, l: 'a', f: 'eco', pre: [30111, 30112, 10627, 10628] },
    10971: { n: 'כלכלה מוניטרית', c: 4, l: 'a', f: 'eco', pre: [10131, 10126, 10793, 10794, 10627, 10628] },
    10980: { n: 'כלכלה פוליטית', c: 4, l: 'a', f: 'eco', no36: 1, pre: [10627, 10628, 10793, 10794, 10142, 10284] },
    11304: { n: 'כלכלה יישומית משלבת התנסות מעשית', c: 7, l: 'a', f: 'eco', pre: [10627, 10628, 10284, 10793, 10794, [10954, 10502, 10917, 10519, 10397, 10574, 10949, 10599, 10971, 10980]], note: 'נדרש גם אישור של מרכז ההוראה.' },
    // group ב
    10860: { n: 'חשבונאות ניהולית', c: 6, l: 'r', f: 'man', pre: [10280], note: 'אפשר גם במקום זה לעמוד בבחינת הפטור בהנהלת חשבונות.' },
    10444: { n: 'נושאים במתמטיקה לתלמידי מדעי החברה', c: 4, l: 'r', f: 'eco', note: 'נדרש ידע בסיסי במתמטיקה ברמת 3 יחידות לפחות. מומלץ להתייעץ עם יועץ במתמטיקה לפני ההרשמה.' },
    10523: { n: 'מוסר בניהול', c: 6, l: 'a', f: 'man', pre: [10131] },
    11310: { n: 'חדשנות וחשיבה עיצובית (אנגלית)', c: 6, l: 'a', f: 'man', semF: 'man', pre: [10131], note: 'עבודה סמינריונית בקורס הזה נחשבת בניהול בלבד.' },
    10522: { n: 'שיפוט והערכה לתלמידי ניהול וכלכלה', c: 6, l: 'a', f: 'man', pre: [30111, 30112, [10284, 10285]] },
    10933: { n: 'היסטוריה כלכלית', c: 6, l: 'a', f: 'eco', pre: [10793, 10794] },
    10960: { n: 'תאוריות עכשוויות של צדק כלכלי וחברתי', c: 6, l: 'a', f: 'man', pre: [[10131, 10126]] },
    10992: { n: 'עוני בעידן משבר האקלים', c: 6, l: 'a', f: 'man' },
    11100: { n: 'המהפכה התעשייתית (אנגלית)', c: 6, l: 'r', f: 'eco', need36: 1 },
    11323: { n: 'נגזרים פיננסיים', c: 6, l: 'a', f: 'man', pre: [10230, 10142, 30111], noSem: 1 },
    11324: { n: 'תורת ההשקעות', c: 6, l: 'a', f: 'man', pre: [10230, 10142, 30111], noSem: 1 },
    // management electives
    10908: { n: 'ניהול אסטרטגי', c: 6, l: 'a', f: 'man', pre: [10285, 10281, [10430, 10434], 10777], note: 'בידיעון יש הערה על שינוי בהיצע הקורס. כדאי לבדוק לפני הרשמה.' },
    10517: { n: 'ניהול בין-לאומי', c: 6, l: 'a', f: 'man', pre: [10285], rec: [[10430, 10434]] },
    10344: { n: 'ניהול הפרסום בעידן הסושיאל וה-AI', c: 6, l: 'a', f: 'man', pre: [10285], rec: [[10281, 10455, 10777]] },
    10354: { n: 'דיני עבודה', c: 6, l: 'a', f: 'man', pre: [10279, [10430, 10434]], note: 'יש גם חלופה דרך שני קורסי משפט שאינם בתוכנית הזאת.' },
    10901: { n: 'שוויון הזדמנויות ואיסור אפליה בעבודה', c: 6, l: 'a', f: 'man', pre: [10279, [10430, 10434]], note: 'יש גם חלופות דרך קורסים שאינם בתוכנית הזאת.' },
    10596: { n: 'מערכות מידע תחרותיות-אסטרטגיות', c: 6, l: 'a', f: 'man', pre: [10131, [10281, 10777], [10281, 10645], [10777, 10645]] },
    10526: { n: 'דינמיקה של משא ומתן', c: 4, l: 'a', f: 'man', pre: [[10430, 10434]] },
    10558: { n: 'ניהול רווחת עובדים', c: 6, l: 'a', f: 'man', pre: [[10430, 10434, 10279, 10566]] },
    10862: { n: 'ניתוח דוחות פיננסיים והערכת שווי חברות', c: 6, l: 'a', f: 'man', pre: [10230, 10280, [10860, 10777]] },
    10566: { n: 'תרבות וארגונים', c: 6, l: 'a', f: 'man', pre: [[10430, 10434]] },
    11303: { n: 'שיווק מבוסס דאטה', c: 6, l: 'a', f: 'man', pre: [10285, [10281, 10455, 10344]] },
    10800: { n: 'דיני חוזים', c: 6, l: 'p', f: 'man' },
    10455: { n: 'התנהגות צרכנים', c: 6, l: 'r', f: 'man', rec: [10281, 10131, 10285] },
    10279: { n: 'ניהול משאבי אנוש', c: 6, l: 'r', f: 'man', rec: [[10430, 10434], 10131, 30111, 30112] },
    10426: { n: 'כלכלה ניהולית', c: 6, l: 'r', f: 'man', u: 1 },
    10645: { n: 'תכנון, ניתוח ועיצוב מערכות מידע', c: 6, l: 'r', f: 'man' },
    10878: { n: 'ניתוח נתוני עתק ואבטחת סייבר', c: 6, l: 'r', f: 'man', pre: [30112, 10645] }
  };
  // Semesters each course is offered in, from the university's per-course list, read 27 Dec 2026.
  // '7ב' = 2027ב. The list ends at 2028ג; later years assume the same terms.
  const OFFER = {
    '7ב 7ג 8א 8ב 8ג': [30111, 10142, 30112, 10434, 10777, 10131, 10126, 10793, 10794, 10629, 10954, 10860, 10444, 10523, 10596, 10558, 10800, 10645],
    '7ב 8א 8ב': [10284, 10285, 10430, 10280, 10230, 10281, 10627, 10628, 10599, 11310, 10960, 10517, 10344, 10862, 10455, 10279, 10878],
    '7ב 8א 8ג': [10519],
    '7ב 7ג': [10397],
    '7ג 8ג': [10502, 10992],
    '7ב 8ב': [10917, 10574, 10949, 10522, 11323, 11324],
    '8א': [10971, 10980, 11304, 11303],
    '7ג 8א': [10933],
    '7ב 7ג 8ג': [11100],
    '7ב 8א': [10354],
    '7ב': [10901],
    '7ב 7ג 8ב 8ג': [10526],
    '7ג 8א 8ג': [10566],
    '': [10908, 10426]
  };
  const KNOWN = [2027 * 3 + 1, 2028 * 3 + 2], ENDS = { 10354: 2028 * 3, 10901: 2027 * 3 + 1 };
  for (const [list, ids] of Object.entries(OFFER)) for (const id of ids) {
    C[id].sems = list.split(' ').filter(Boolean).map(x => (2020 + +x[0]) * 3 + 'אבג'.indexOf(x[1]));
    C[id].off = [...new Set(C[id].sems.map(k => k % 3))].sort();
    if (ENDS[id]) C[id].last = ENDS[id];
  }
  const REQ = [10131, 10142, 10430, 30111, 10126, 10627, 30112, 10434, 10280, 10793, 10628, 10285, 10281, 10794, 10629, 10284, 10230, 10777];
  const EA = [10954, 10519, 10397, 10502, 10917, 10574, 10599, 10949, 10971, 10980, 11304];
  const EB = [10860, 10444, 10523, 11310, 10522, 10933, 10960, 10992, 11100, 11323, 11324];
  const MA = [10908, 10517, 10344, 10354, 10901, 10522, 10523, 10596, 10526, 10558, 10960, 10862, 10992, 10599, 10566, 11303, 11323, 11324];
  const MR = [10800, 10455, 10279, 10426, 10645, 10860, 10878];
  const uniq = a => [...new Set(a)];
  const ecoGen = [10627, 10628, 10793, 10794, 10284], manGen = [10285, 10430, 10281, 10777];
  const SLOT = {
    M1: { n: 'בחירה מתקדמת בניהול', f: 'man', c: 6, a: 1, list: MA, gen: manGen },
    M2: { n: 'בחירה מתקדמת בניהול', f: 'man', c: 6, a: 1, list: MA, gen: manGen },
    K1: { n: 'בחירה מתקדמת בכלכלה', f: 'eco', c: 4, a: 1, list: EA, gen: ecoGen },
    K2: { n: 'בחירה מתקדמת בכלכלה', f: 'eco', c: 4, a: 1, list: EA, gen: ecoGen },
    K3: { n: 'בחירה מתקדמת בכלכלה', f: 'eco', c: 4, a: 1, list: EA, gen: ecoGen },
    K4: { n: 'בחירה בכלכלה', f: 'eco', c: 4, list: uniq([...EA, ...EB]), gen: ecoGen },
    F1: { n: 'בחירה בניהול או בכלכלה', f: 'any', c: 4, list: uniq([...MA, ...MR, ...EA, ...EB]), gen: ecoGen }
  };
  const SEMI = { SM: { n: 'עבודה סמינריונית בניהול', f: 'man' }, SK: { n: 'עבודה סמינריונית בכלכלה', f: 'eco' } };
  const ENG = ['טרום בסיסי א', 'טרום בסיסי ב', 'בסיסי', 'מתקדמים א', 'מתקדמים ב'];
  const TERM = ['א', 'ב', 'ג'];
  const FIELD = { base: 'תשתית', man: 'ניהול', eco: 'כלכלה', eng: 'אנגלית', any: 'בחירה' };
  const ST = { p: 'מתוכנן', r: 'רשום', v: 'עבר', x: 'לא עבר' };
  const DONE = -1;

  const semName = k => k < 0 ? 'לפני התוכנית' : Math.floor(k / 3) + TERM[k % 3];
  const semSeason = k => ['סתיו', 'אביב', 'קיץ'][k % 3];
  // Approximate university calendar: א Oct-Feb, ב Mar-Jun, ג Jul-Sep.
  const curSem = (d = new Date()) => { const m = d.getMonth() + 1, y = d.getFullYear(); return m >= 10 ? (y + 1) * 3 : m <= 2 ? y * 3 : m <= 6 ? y * 3 + 1 : y * 3 + 2; };

  function info(it) {
    const id = it.i;
    if (C[id]) return { ...C[id], id, num: +id };
    if (SLOT[id]) {
      const s = SLOT[id];
      if (it.p && C[it.p]) return { ...C[it.p], id, num: it.p, slot: s, f: s.f === 'any' ? C[it.p].f : s.f };
      return { n: s.n, c: s.c, l: s.a ? 'a' : '', f: s.f, id, slot: s, open: 1 };
    }
    if (SEMI[id]) return { ...SEMI[id], c: 6, l: 's', id, semi: 1 };
    return { n: 'אנגלית – ' + ENG[+id.slice(1)], c: 0, l: '', f: 'eng', id, eng: +id.slice(1) };
  }
  const ok = it => it.st !== 'x';
  const numOf = it => C[it.i] ? +it.i : it.p || 0;

  // Reasons why each item cannot stay where it is (hard) or should not (soft)
  function check(S) {
    const at = {}, hard = {}, soft = {};
    S.items.forEach(it => { const n = numOf(it); if (n && ok(it)) at[n] = Math.min(at[n] ?? 1e9, it.st === 'v' ? Math.min(it.s, 1e9) : it.s); });
    const nm = q => Array.isArray(q) ? q.map(x => C[x].n).join(' או ') : C[q].n;
    const before = (q, k) => (Array.isArray(q) ? q : [q]).some(x => at[x] !== undefined && at[x] < k);
    const engLast = Math.max(-2, ...S.items.filter(i => i.i[0] === 'E').map(i => ok(i) ? i.s : 1e9));
    for (const it of S.items) {
      if (it.st === 'v' || it.st === 'x' || it.s === DONE) continue;
      const d = info(it), h = [], w = [], k = it.s;
      if (S.breaks.includes(k)) h.push('הסמסטר הזה מסומן כהפסקה');
      const no = it.st === 'r' ? '' : offered(d, k); if (no) h.push(no);
      (d.pre || []).forEach(q => before(q, k) || h.push('תנאי קבלה: קודם צריך לסיים את ' + nm(q)));
      (d.rec || []).forEach(q => before(q, k) || w.push('מומלץ ללמוד קודם את ' + nm(q)));
      if (d.l === 'a' || d.semi || d.need36) {
        const cr = S.items.reduce((a, o) => a + (ok(o) && o.s < k ? info(o).c : 0), 0);
        if (cr < 36 && !d.no36) h.push('הקורס דורש 36 נ"ז קודמות, ועד כאן יש ' + cr);
        if (engLast >= k) h.push('לפני הקורס הזה צריך לקבל פטור באנגלית');
      }
      if (d.semi && !S.items.some(o => { const e = info(o); return ok(o) && !e.semi && e.l === 'a' && (e.semF || e.f) === d.f && !e.noSem && o.s <= k; }))
        h.push('קודם צריך ללמוד קורס מתקדם ב' + FIELD[d.f] + ' שאפשר לכתוב בו עבודה');
      if (d.eng !== undefined) S.items.forEach(o => { const e = info(o); if (e.eng < d.eng && !(ok(o) && o.s < k)) h.push('קודם צריך לסיים ' + e.n); });
      if (h.length) hard[it.i] = h; if (w.length) soft[it.i] = w;
    }
    return { hard, soft };
  }
  function offered(d, k) {
    if (!d.sems) return '';
    if (!d.sems.length) return 'הקורס לא מוצע באף סמסטר עד ' + semName(KNOWN[1]);
    if (d.last && k > d.last) return 'הקורס מוצע בפעם האחרונה ב-' + semName(d.last);
    if (k >= KNOWN[0] && k <= KNOWN[1]) return d.sems.includes(k) ? '' : 'הקורס לא מוצע ב-' + semName(k) + '. מוצע ב-' + d.sems.map(semName).join(', ');
    return d.off.includes(k % 3) ? '' : 'הקורס לא מוצע בסמסטר ' + TERM[k % 3] + '. מוצע בסמסטר ' + d.off.map(t => TERM[t]).join(' או ');
  }
  const clone = S => JSON.parse(JSON.stringify(S));
  // What stops item id from moving to semester k: its own reasons, plus courses the move would break
  function blockers(S, id, k, pick) {
    const T = clone(S), it = T.items.find(x => x.i === id), was = check(S).hard;
    it.s = k; if (it.st === 'x') it.st = 'p'; if (pick !== undefined) it.p = pick;
    const now = check(T), own = now.hard[id] || [], broke = [];
    if (k < S.start) own.push('זה לפני תחילת הלימודים');
    for (const j in now.hard) if (j !== id && (now.hard[j].length > (was[j] || []).length)) broke.push(j);
    return { own, broke, soft: now.soft[id] || [], T };
  }
  // English counts as a course, both in the load and in the number the student asked for
  const load = (S, k) => S.items.filter(i => i.s === k).length;
  const cap = (S, k) => S.breaks.includes(k) ? 0 : S.caps?.[k] !== undefined ? S.caps[k] : Math.max(0, S.pace[k % 3] - (S.gentle && k === S.start && S.pace[k % 3] > 1 ? 1 : 0));

  // Push every course that became impossible to the first semester where it fits
  function settle(S, pinned) {
    const stuck = new Set();
    for (let r = 0; r < 120; r++) {
      const h = check(S).hard, bad = S.items.filter(i => h[i.i] && i.i !== pinned && i.st !== 'r' && !stuck.has(i.i)).sort((a, b) => a.s - b.s)[0];
      if (!bad) break;
      const from = bad.s; let fit = null, any = null;
      for (let k = from + 1; k < from + 30; k++) {
        bad.s = k; if (check(S).hard[bad.i]) continue;
        any ??= k; // one course over the chosen pace is better than pushing the degree back; a free semester stays free
        if (cap(S, k) && load(S, k) <= cap(S, k) + 1) { fit = k; break; }
      }
      const t = fit ?? any; if (t === null) { bad.s = from; stuck.add(bad.i); } else bad.s = t;
    }
    return S;
  }

  // The one gate for every change of place or of chosen course.
  // no: why it is refused. N: the resulting plan, already repaired. moved: what else had to move. soft: recommended knowledge missing.
  function tryMove(S, id, k, pick) {
    const b = blockers(S, id, k, pick); if (b.own.length) return { no: b.own[0] };
    const N = b.T, was = check(S).hard; if (b.broke.length) settle(N, id);
    const h = check(N).hard, nm = j => info(N.items.find(x => x.i === j)).n;
    if (h[id]) return { no: h[id][0] };
    const bad = Object.keys(h).find(j => h[j].length > (was[j] || []).length);
    if (bad) return { no: 'זה ישבור את ' + nm(bad) + ': ' + h[bad][0] };
    const moved = N.items.filter(x => x.i !== id && x.s !== S.items.find(o => o.i === x.i).s).map(x => x.i);
    const sw = check(S).soft, sn = check(N).soft, soft = Object.keys(sn).flatMap(j => sn[j].filter(t => j === id || !(sw[j] || []).includes(t)).map(t => (j === id ? '' : nm(j) + ': ') + t));
    const over = [...new Set([id, ...moved].map(j => N.items.find(x => x.i === j).s))].filter(q => load(N, q) > cap(N, q) && load(N, q) > load(S, q)).sort((a, b) => a - b);
    return { N, moved, soft, over };
  }

  // Past studies use one number per item: the course number, 1/2 for the seminar papers, 100+level for English
  const SEMNO = { SM: 1, SK: 2 };
  const codeOf = it => SEMNO[it.i] || (it.i[0] === 'E' ? 100 + +it.i.slice(1) : numOf(it));
  // past = {code: 'v' passed | 'r' studying now}. Whatever is not in it goes back to being planned.
  function setPast(S, past, now = curSem()) {
    const left = { ...past };
    for (const it of S.items) {
      const n = codeOf(it), w = past[n]; if (!n) continue;
      if (it.st === 'r' && it.s > now && w !== 'v') continue;
      if (it.s !== DONE && it.st === w) { delete left[n]; continue; }
      if (it.st === 'v' || it.st === 'r' || (it.st === 'x' && w)) { it.st = 'p'; it.s = 1e6; if (SLOT[it.i]) delete it.p; }
    }
    const pick = t => Object.keys(left).filter(n => left[n] === t).map(Number);
    S.done = pick('v'); S.now = pick('r');
    return S;
  }
  function pastOf(S, now = curSem()) { const o = {}; S.items.forEach(it => { const n = codeOf(it); if (n && (it.st === 'v' || (it.st === 'r' && it.s <= now))) o[n] = it.st; }); return o; }

  function buildItems(S) {
    const old = Object.fromEntries((S.items || []).map(i => [i.i, i])), studying = S.now || [];
    const fixed = o => o && ((o.st === 'v' && o.s !== DONE) || o.st === 'r'), took = {};
    // Electives already taken fill the matching elective slots, own field first
    for (const n of [...S.done, ...studying]) if (C[n] && !REQ.includes(n)) {
      const free = Object.keys(SLOT).filter(k => !took[k] && !fixed(old[k]) && SLOT[k].list.includes(n));
      const k = free.find(k => SLOT[k].f === C[n].f) || free[0]; if (k) took[k] = n;
    }
    const used = Object.values(took);
    const ids = [...REQ.map(String), ...Object.keys(SLOT), ...Object.keys(SEMI)];
    for (let e = Math.max(0, S.eng); e < ENG.length; e++) // eng -1 = not placed yet, plan every level
      ids.push('E' + e);
    return ids.map(i => {
      const o = old[i];
      const code = took[i] || codeOf({ i }), extra = took[i] ? { p: took[i] } : {};
      if (code && studying.includes(code)) return { i, s: curSem(), st: 'r', ...extra };
      if (code && S.done.includes(code)) return { i, s: DONE, st: 'v', ...extra };
      if (o && (o.st === 'v' || o.st === 'r') && o.s !== DONE) return o;
      return { i, s: 1e6, st: 'p', ...(o?.p && !used.includes(o.p) ? { p: o.p } : {}) };
    });
  }
  const dep = it => { const d = info(it); return [...(d.pre || []), ...(d.rec || []), ...(d.open ? d.slot.gen : [])].flat(); };
  function plan(S, from) {
    S.items = buildItems(S); delete S.now;
    const depth = {}, rank = n => depth[n] ??= 1 + Math.max(0, ...Object.keys(C).filter(m => REQ.includes(+m) && [...(C[m].pre || []), ...(C[m].rec || [])].flat().includes(+n)).map(rank));
    const pend = () => S.items.filter(i => i.s === 1e6);
    const first = Math.max(S.start, from || 0);
    for (let k = first; k < first + 60 && pend().length; k++) {
      let room = cap(S, k) - load(S, k);
      if (S.breaks.includes(k)) continue;
      const e = pend().filter(i => i.i[0] === 'E').sort((a, b) => a.i < b.i ? -1 : 1)[0];
      const hasE = j => S.items.some(i => i.i[0] === 'E' && i.s === j);
      let pk = k - 1; while (pk >= first && !cap(S, pk)) pk--;
      if (e && room > 0 && !hasE(k) && (room > 1 || !hasE(pk))) { e.s = k; room--; }
      let q = S.items.filter(i => i.s === k && info(i).q).length;
      const cand = pend().filter(i => i.i[0] !== 'E').map(i => ({ i, d: info(i) }))
        .sort((a, b) => (rank(b.d.num || 0) - rank(a.d.num || 0)) || (a.d.off?.length ?? 9) - (b.d.off?.length ?? 9));
      for (const pass of [0, 1]) for (const { i, d } of cand) {
        if (room <= 0 || i.s !== 1e6 || (!pass && d.q && q >= 2)) continue;
        const ds = dep(i).every(n => S.items.some(o => numOf(o) === n && ok(o) && o.s < k) || !S.items.some(o => numOf(o) === n));
        if (!ds) continue;
        if (d.semi && !S.items.some(o => { const x = info(o); return x.l === 'a' && (x.semF || x.f) === d.f && !x.noSem && o.s < k; })) continue;
        i.s = k; if (check(S).hard[i.i]) { i.s = 1e6; continue; }
        room--; if (d.q) q++;
      }
    }
    // Anything left (a pick that never fits) goes after the end so it is visible, never lost
    const end = Math.max(first, ...S.items.filter(i => i.s < 1e6).map(i => i.s));
    pend().forEach(i => { i.s = end + 1; });
    S.updated = Date.now();
    return S;
  }
  const lastSem = S => Math.max(S.start, ...S.items.map(i => i.s));

  function totals(S) {
    const t = { all: 0, got: 0, man: 0, eco: 0, adv: 0, elec: 0, open: 0, semi: 0, req: 0 };
    S.items.forEach(it => {
      const d = info(it); t.all += d.c; if (it.st === 'v') t.got += d.c;
      if (d.slot) { if (d.open) t.open++; t.elec += d.c; if (d.f !== 'any') t[d.f] += d.c; if (d.l === 'a') t.adv += d.c; }
      if (d.semi) t.semi += 6; if (REQ.includes(+it.i)) t.req += d.c;
    });
    return t;
  }

  // sev: 3 urgent, 2 soon, 1 good to know
  function alerts(S, now = curSem()) {
    const A = [], add = (sev, key, t, id) => A.push({ sev, key, t, id }), { hard } = check(S);
    const next = Math.max(now + 1, S.start);
    S.items.forEach(it => {
      const d = info(it), nm = d.n;
      if (it.st === 'x') add(3, 'fail-' + it.i + '-' + it.s, 'לא עבר: ' + nm + ' (' + semName(it.s) + '). צריך לשבץ אותו מחדש.', it.i);
      else if (hard[it.i]) add(3, 'bad-' + it.i + '-' + it.s, nm + ' ב-' + semName(it.s) + ': ' + hard[it.i][0], it.i);
      if (!d.open && it.s !== DONE && it.s < now && (it.st === 'p' || it.st === 'r')) add(2, 'res-' + it.i + '-' + it.s, 'חסרה תוצאה: ' + nm + ' (' + semName(it.s) + ')', it.i);
      if (!d.open && it.s === now && it.st === 'p') add(2, 'reg-' + it.i + '-' + it.s, 'לא סומנה הרשמה: ' + nm + ' (' + semName(it.s) + ', הסמסטר הנוכחי)', it.i);
      if (d.open && it.s <= next + 1) add(2, 'pick-' + it.i + '-' + it.s, 'צריך לבחור קורס: ' + nm + ' ב-' + semName(it.s), it.i);
    });
    (S.fails || []).forEach(([id, k]) => { const it = S.items.find(i => i.i === id); if (it && it.st !== 'v' && it.st !== 'x') add(2, 'again-' + id + '-' + k, 'לא עבר ב-' + semName(k) + ': ' + info(it).n + '. שובץ מחדש ל-' + semName(it.s) + '.', id); });
    if (S.eng === -1) add(2, 'eng', 'עוד אין סיווג באנגלית. צריך סיווג עד 18 נ"ז, ובינתיים התוכנית כוללת את כל הרמות.', 'E0');
    const nx = S.items.filter(i => i.s === next && i.st === 'p');
    if (nx.length) add(1, 'next-' + next, 'לסמסטר ' + semName(next) + (nx.length === 1 ? ' מתוכנן קורס אחד שעוד לא סומן כרשום' : ' מתוכננים ' + nx.length + ' קורסים שעוד לא סומנו כרשומים'));
    return A.sort((a, b) => b.sev - a.sev);
  }

  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const encode = S => 'MK1.' + b64(JSON.stringify([S.uid, S.name, S.email, S.phone, S.mentor ? 1 : 0, S.start, S.years, S.pace, S.gentle ? 1 : 0, S.eng, S.done, S.breaks, S.notes,
    S.items.map(i => [i.i, i.s, i.st, i.p || 0].join()).join(';'), S.fails.map(f => f.join()).join(';'), S.updated, Object.entries(S.caps || {}).map(e => e.join()).join(';')])) + '.';
  function decode(code) {
    const m = String(code).match(/MK1\.([\w-]+)/); if (!m) return null;
    try {
      const a = JSON.parse(unb(m[1])), str = (x, n) => String(x ?? '').slice(0, n);
      const int = x => Number.isInteger(+x) ? +x : 0, ints = x => (Array.isArray(x) ? x : []).map(int);
      const items = str(a[13], 4000).split(';').map(r => { const [i, s, st, p] = r.split(','); return { i, s: int(s), st, ...(C[p] ? { p: +p } : {}) }; })
        .filter(i => (C[i.i] || SLOT[i.i] || SEMI[i.i] || /^E[0-4]$/.test(i.i)) && ST[i.st] && i.s < 9000);
      if (!items.length) return null;
      const pace = ints(a[7]).slice(0, 3).map(x => Math.min(8, Math.max(0, x))); while (pace.length < 3) pace.push(0);
      return { v: 1, uid: str(a[0], 20).replace(/\W/g, ''), name: str(a[1], 80), email: str(a[2], 120), phone: str(a[3], 30), mentor: !!a[4], start: int(a[5]), years: +a[6] || 4, pace, gentle: !!a[8],
        eng: Math.min(5, Math.max(-1, int(a[9]))), done: ints(a[10]), breaks: ints(a[11]), notes: str(a[12], 1500), items,
        fails: str(a[14], 2000).split(';').filter(Boolean).map(f => { const [i, k] = f.split(','); return [i, int(k)]; }), updated: int(a[15]),
        caps: Object.fromEntries(str(a[16], 1000).split(';').filter(Boolean).map(e => e.split(',').map(int)).filter(e => e[0] > 0).map(([k, n]) => [k, Math.min(8, Math.max(0, n))])) };
    } catch (e) { return null; }
  }
  const blank = () => ({ v: 1, uid: Math.random().toString(36).slice(2, 12), name: '', email: '', phone: '', mentor: false, start: curSem() + 1, years: 4, pace: [3, 3, 2], gentle: false, eng: -1, done: [], caps: {}, breaks: [], notes: '', items: [], fails: [], updated: 0 });
  // Mark a result; a fail stays visible until it is rescheduled
  function mark(S, id, st) { const it = S.items.find(x => x.i === id); it.st = st; if (st === 'x' && !S.fails.some(f => f[0] === id && f[1] === it.s)) S.fails.push([id, it.s]); S.updated = Date.now(); return S; }
  function retry(S, id, now = curSem()) {
    const it = S.items.find(x => x.i === id), from = it.s; it.st = 'p';
    for (let k = Math.max(from + 1, now); k < from + 30; k++) { it.s = k; if (!check(S).hard[id] && cap(S, k) > 0) break; }
    S.updated = Date.now(); return settle(S, id);
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return { C, L, REQ, SLOT, ENG, TERM, FIELD, ST, DONE, semName, semSeason, curSem, info, check, blockers, tryMove, offered, KNOWN, load, cap, settle, plan, lastSem, totals, alerts, encode, decode, blank, mark, retry, clone, esc, numOf, setPast, pastOf };
})();
if (typeof module !== 'undefined') module.exports = Core;
