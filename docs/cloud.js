// Sign-in, and the bridge between the two pages and Supabase.
const Cloud = (() => {
  const cfg = window.MK_CONFIG || {}, sb = cfg.url && cfg.key ? supabase.createClient(cfg.url, cfg.key) : null;
  // A plan written by someone else is data to check, not to trust: only known fields and courses survive.
  const clean = p => { try { return Core.decode(Core.encode(p)); } catch (e) { return null; } };
  const box = html => { let m = document.getElementById('gate'); if (!m) { m = document.createElement('main'); m.id = 'gate'; document.body.prepend(m); } m.innerHTML = '<div class="gate">' + html + '</div>'; return m; };
  const ERR = [[/invalid login/i, 'המייל או הסיסמה לא נכונים'], [/already registered/i, 'כבר יש חשבון עם המייל הזה. אפשר להיכנס.'], [/password/i, 'הסיסמה חלשה מדי. צריך לפחות 8 תווים.'], [/rate|too many/i, 'יותר מדי ניסיונות. כדאי לחכות כמה דקות.'], [/confirm/i, 'צריך לאשר את המייל לפני הכניסה']];
  const say = e => (ERR.find(([r]) => r.test(e.message)) || [0, 'משהו השתבש. כדאי לבדוק את החיבור ולנסות שוב.'])[1];

  function signIn(title, text, up) {
    return new Promise(done => {
      let mode = up ? 'up' : 'in';
      const draw = msg => {
        const isUp = mode === 'up', m = box(`<h1>${title}</h1><p>${text}</p><form id="gf"><label class="f">מייל<input id="ge" type="email" dir="ltr" autocomplete="email" required></label>
          <label class="f">סיסמה<input id="gp" type="password" dir="ltr" minlength="8" autocomplete="${isUp ? 'new-password' : 'current-password'}" required></label>
          ${isUp ? '<label class="c"><input type="checkbox" id="gc" required><span>קראתי את <a href="privacy.html" target="_blank">הודעת הפרטיות</a></span></label>' : ''}
          <p id="gm" class="why" role="alert"></p><button class="b go">${isUp ? 'להירשם' : 'להיכנס'}</button></form>
          ${up !== undefined ? `<button class="b" id="gs">${isUp ? 'כבר יש לי חשבון' : 'אין לי עוד חשבון'}</button>` : ''}
          ${!isUp ? (cfg.mail ? '<button class="b" id="gr">שכחתי סיסמה</button>' : '<p class="small">שכחת סיסמה? יש לפנות לרכזת הליווי.</p>') : ''}`);
        const q = i => m.querySelector('#' + i); if (msg) q('gm').textContent = msg;
        if (q('gs')) q('gs').onclick = () => { mode = isUp ? 'in' : 'up'; draw(); };
        if (q('gr')) q('gr').onclick = async () => { if (!q('ge').reportValidity()) return; await sb.auth.resetPasswordForEmail(q('ge').value.trim(), { redirectTo: location.href.split('#')[0] }); q('gm').textContent = 'אם יש חשבון עם המייל הזה, נשלח אליו קישור.'; };
        q('gf').onsubmit = async e => {
          e.preventDefault(); const btn = q('gf').querySelector('button'), c = { email: q('ge').value.trim(), password: q('gp').value }; btn.disabled = true;
          const { data, error } = isUp ? await sb.auth.signUp(c) : await sb.auth.signInWithPassword(c); btn.disabled = false;
          if (error) q('gm').textContent = say(error); else if (!data.session) q('gm').textContent = 'נשלח אליך מייל לאישור. אחרי האישור אפשר להיכנס.'; else done(data.session.user);
        };
      };
      draw();
    });
  }
  const newPassword = () => new Promise(done => { const m = box('<h1>סיסמה חדשה</h1><form id="gf"><label class="f">סיסמה חדשה<input id="gp" type="password" dir="ltr" minlength="8" autocomplete="new-password" required></label><p id="gm" class="why" role="alert"></p><button class="b go">לשמור</button></form>');
    m.querySelector('#gf').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.updateUser({ password: m.querySelector('#gp').value }); if (error) m.querySelector('#gm').textContent = say(error); else done(); }; });
  async function user(title, text, up) {
    if (!sb) { box('<h1>האתר עוד לא מחובר</h1><p>צריך למלא את שני הערכים בקובץ config.js. ההסבר נמצא בקובץ ההוראות.</p>'); return new Promise(() => {}); }
    let rec = /type=recovery/.test(location.hash); sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') rec = true; });
    const { data } = await sb.auth.getSession(); if (rec && data.session) await newPassword();
    const u = data.session ? data.session.user : await signIn(title, text, up); return u;
  }
  const open = () => document.getElementById('gate')?.remove();
  const leave = async () => { await sb.auth.signOut(); location.reload(); };
  const watch = (tables, fn) => { let t; const go = () => { clearTimeout(t); t = setTimeout(fn, 300); };
    const ch = sb.channel('mk'); tables.forEach(table => ch.on('postgres_changes', { event: '*', schema: 'public', table }, go)); ch.subscribe();
    document.addEventListener('visibilitychange', () => document.hidden || go()); setInterval(() => document.hidden || go(), 60000); };

  // ---- student page
  async function student() {
    const u = await user('מתכנן התואר בניהול וכלכלה', 'נרשמים פעם אחת, והתוכנית שלך נשמרת ומחכה לך בכל מכשיר.', true);
    box('<h1>טוען את התוכנית שלך…</h1>');
    const get = async () => { const { data, error } = await sb.from('plans').select('plan,shared,updated_at').eq('user_id', u.id).maybeSingle(); if (error) throw error; return data; };
    let row; try { row = await get(); } catch (e) { box('<h1>לא הצלחנו לטעון את התוכנית</h1><p>כדאי לבדוק את החיבור לאינטרנט ולרענן את הדף.</p>'); return; }
    let seen = row?.updated_at || null, want = null, busy = false;
    const conv = r => { const P = clean(r.plan); if (P) P.mentor = r.shared; return P; };
    const adopt = r => { seen = r.updated_at; const P = conv(r); if (P) MK.remoteChanged?.(P); };
    const flush = async () => {
      if (busy || !want) return; busy = true; const S = want; want = null; MK.status?.('שומר…');
      try {
        const vals = { plan: S, shared: !!S.mentor };
        const q = seen ? sb.from('plans').update(vals).eq('user_id', u.id).eq('updated_at', seen) : sb.from('plans').insert({ user_id: u.id, ...vals });
        const { data, error } = await q.select('updated_at'); if (error) throw error;
        if (data.length) { seen = data[0].updated_at; MK.status?.(S.mentor ? 'נשמר. רכזת הליווי רואה את התוכנית.' : 'נשמר.'); }
        else { want = null; const r = await get(); if (r) { adopt(r); MK.status?.('התוכנית עודכנה בינתיים במקום אחר, והגרסה העדכנית נטענה.'); } }
      } catch (e) { want ??= S; MK.status?.('השמירה נכשלה. ננסה שוב בעוד רגע.'); setTimeout(flush, 8000); busy = false; return; }
      busy = false; if (want) flush();
    };
    window.MK = { plan: row ? conv(row) : null, email: u.email, save: S => { want = JSON.parse(JSON.stringify(S)); clearTimeout(MK.t); MK.t = setTimeout(flush, 500); }, leave: async () => { clearTimeout(MK.t); await flush(); leave(); } };
    addEventListener('beforeunload', e => { if (want || busy) e.preventDefault(); });
    watch(['plans'], async () => { if (busy || want) return; try { const r = await get(); if (r && r.updated_at !== seen && !busy && !want) adopt(r); } catch (e) {} });
    open(); window.startPlanner();
  }

  // ---- coordinator page: students' shared plans and the coordinator's own cards, seen as one list
  function merge(cards, plans) {
    const P = new Map(plans.map(p => [p.user_id, p])), out = new Map(), linked = new Set(), low = s => String(s || '').trim().toLowerCase();
    const text = p => { const c = clean(p.plan); if (c) c.mentor = true; return c; };
    for (const c of cards) if (c.data.user_id) linked.add(c.data.user_id);
    for (const c of cards) {
      const d = { ...c.data }; if (d.hidden) continue;
      if (!d.user_id && low(d.email)) { // an invited student who has now signed up with the same address
        const m = plans.filter(p => !linked.has(p.user_id) && low(p.plan?.email) === low(d.email)), same = cards.filter(x => !x.data.hidden && low(x.data.email) === low(d.email));
        if (m.length === 1 && same.length === 1) { d.user_id = m[0].user_id; linked.add(d.user_id); if (d.stage === 'lead' || d.stage === 'none') d.stage = 'wants'; }
      }
      if (d.user_id) { const p = P.get(d.user_id), S = p && text(p); d.plan = S ? JSON.stringify(S) : ''; }
      out.set(c.id, d);
    }
    for (const p of plans) if (!linked.has(p.user_id)) { const S = text(p); if (S) out.set('u-' + p.user_id, { user_id: p.user_id, name: S.name, email: S.email, phone: S.phone, sid: '', stage: 'wants', plan: JSON.stringify(S), notes: '', dismissed: [], log: [{ t: Date.parse(p.updated_at) || Date.now(), x: 'התקבלה תוכנית' }], created: Date.now() }); }
    return out;
  }
  async function advisor() {
    const u = await user('כניסה לרכזת הליווי', 'הדף הזה מיועד לרכזת הליווי בלבד.');
    const { data: me } = await sb.from('advisors').select('user_id').eq('user_id', u.id).maybeSingle();
    if (!me) { box('<h1>אין הרשאה</h1><p></p><a class="b" href="./">לדף הסטודנטים</a><button class="b" id="go">יציאה</button>').querySelector('p').textContent = `לחשבון ${u.email} אין הרשאת רכזת.`; document.getElementById('go').onclick = leave; return; }
    let docs = new Map(), plans = [], cb = null;
    const load = async () => {
      const all = async (t, cols, key) => { const out = []; for (let i = 0; ; i += 500) { const { data, error } = await sb.from(t).select(cols).order(key).range(i, i + 499); if (error) throw error; out.push(...data); if (data.length < 500) return out; } };
      const [c, p] = await Promise.all([all('cards', 'id,data', 'id'), all('plans', 'user_id,plan,updated_at,shared', 'user_id')]);
      plans = p.filter(x => x.shared); docs = merge(c, plans); cb?.({ docs: [...docs].map(([id, d]) => ({ id, data: () => d })) });
    };
    const put = async (id, r) => {
      const { plan, ...d } = r, row = r.user_id && plans.find(p => p.user_id === r.user_id);
      if (row && plan && plan !== docs.get(id)?.plan) { // the coordinator changed the plan itself
        const S = JSON.parse(plan); S.mentor = true;
        const { data, error } = await sb.from('plans').update({ plan: S }).eq('user_id', r.user_id).eq('updated_at', row.updated_at).select('updated_at');
        if (error) throw error; if (!data.length) { await load(); throw Error('הסטודנט שינה את התוכנית באותו זמן. הגרסה העדכנית נטענה, אפשר לנסות שוב.'); }
        row.updated_at = data[0].updated_at; row.plan = S;
      }
      const { error } = await sb.from('cards').upsert({ id, data: r.user_id ? d : r }); if (error) throw error; docs.set(id, r);
    };
    const del = async id => { const d = docs.get(id); const { error } = d?.user_id ? await sb.from('cards').upsert({ id, data: { user_id: d.user_id, hidden: true } }) : await sb.from('cards').delete().eq('id', id); if (error) throw error; docs.delete(id); };
    const db = { collection: () => ({ onSnapshot: (f, bad) => { cb = f; load().catch(bad); watch(['plans', 'cards'], () => load().catch(() => {})); } }), doc: p => { const id = p.split('/')[1]; return { set: r => put(id, r), delete: () => del(id) }; } };
    const downloads = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } };
    window.claude = { use: async n => ({ db, downloads })[n] || null }; window.MK = { leave };
    open(); window.startDash();
  }
  return { student, advisor, merge };
})();
