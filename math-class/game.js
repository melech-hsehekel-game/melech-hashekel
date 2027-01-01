const $ = s => document.querySelector(s), main = $('#main');
const CLASS = 'ה3';
const TEAMS = [['fox', 'השועלים'], ['frog', 'הצפרדעים'], ['penguin', 'הפינגווינים'], ['bunny', 'הארנבים']];
const LV = [null, { t: 'שאלה קלה', fall: 0 }, { t: 'שאלה בינונית', fall: 1 }, { t: 'שאלה קשה', fall: 2 }];
const isOurs = () => cfg.cls.replace(/[^א-ת\d]/g, '') === CLASS;   // גם ה׳3 או ה-3
const KEY = 'volcano-math-5';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
// הופך סימון של תרגילים ושברים ל־HTML
const fmt = s => esc(s).replace(/\[\[(.*?)\]\]/g, '<span class="m">$1</span>')
  .replace(/\{(?:(\d+) )?(\d+)\/(\d+)\}/g, (_, w, n, d) => `<span class="m">${w || ''}<span class="f"><i>${n}</i><i>${d}</i></span></span>`);
const img = (k, p = 'idle') => `<img src="${k}-${p}.webp" alt="">`;
const steps = n => n === 1 ? 'מדרגה אחת' : n === 2 ? 'שתי מדרגות' : `${n} מדרגות`;

let cfg = { cls: CLASS, n: 4, names: TEAMS.map(t => t[1]), H: 12, time: 45, topics: Object.keys(BANK), sound: true };
let G = null, tick = null, lock = 0, recent = [];

// ---------- שמירה ----------
function save() { try { localStorage.setItem(KEY, JSON.stringify({ cfg, G })); } catch (e) {} }
function load(d) {
  if (!d?.cfg) return;
  cfg = { ...cfg, ...d.cfg }; cfg.topics = cfg.topics.filter(t => BANK[t]); G = d.G || null;
}

// ---------- צלילים ----------
let ac;
function tone(f, t, d, type = 'triangle', v = .16, to) {
  if (!cfg.sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d);
  } catch (e) {}
}
const sfx = {
  tap: () => tone(520, 0, .07), tick: () => tone(900, 0, .05, 'square', .05),
  hop: n => { for (let i = 0; i < n; i++) tone(300 + i * 90, i * .5, .22, 'sine', .25, 700 + i * 120); },
  bad: () => { tone(300, 0, .5, 'sawtooth', .1, 90); }, gift: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, i * .09, .2)),
  lava: () => { tone(70, 0, 1.4, 'sawtooth', .14, 130); tone(55, .1, 1.3, 'square', .07, 95); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .15, .35, 'square', .09))
};
function cheer() {
  const txt = `${cfg.cls} נותנים בראש!`, s = $('#shout');
  s.querySelector('.big').textContent = txt;
  s.querySelectorAll('.bit').forEach(b => b.remove());
  const col = ['#ff4f17', '#4fb83a', '#2c64c9', '#e65a9c', '#fff'];
  for (let i = 0; i < 46; i++) {
    const b = document.createElement('i'), a = Math.random() * 6.28, r = 25 + Math.random() * 45; b.className = 'bit';
    b.style.cssText = `background:${col[i % 5]};--x:${Math.cos(a) * r}cqw;--y:${Math.sin(a) * r + 20}cqh;--r:${Math.random() * 1400 - 700}deg`; s.append(b);
  }
  s.classList.remove('on'); void s.offsetWidth; s.classList.add('on');
  clearTimeout(cheer.t); cheer.t = setTimeout(() => { s.classList.remove('on'); s.querySelectorAll('.bit').forEach(b => b.remove()); }, 2200);
  if (!cfg.sound) return;
  const v = !isOurs() && window.speechSynthesis?.getVoices().find(v => /^(he|iw)/i.test(v.lang));
  if (v) { const u = new SpeechSynthesisUtterance(txt); u.voice = v; u.lang = v.lang; u.pitch = 1.3; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  else if (isOurs()) { const a = $('#cheer'); a.currentTime = 0; a.play().catch(() => {}); }
  else sfx.gift();
}

// ---------- ההר ----------
const y = (p, H) => 9 + p / H * 66;                       // גובה מדרגה באחוזים
const x = p => p % 2 ? 64 : 36;                           // זיגזג בתוך המסלול
const chestsFor = H => H === 8 ? [3, 6] : [4, 7, 10];
function view() { return G || { H: cfg.H, lava: -2, turn: -1, teams: TEAMS.slice(0, cfg.n).map(([k], i) => ({ k, pos: [2, 4, 1, 3][i], chests: chestsFor(cfg.H) })) }; }
function buildHill() {
  const g = view(), n = g.teams.length;
  $('#lanes').innerHTML = g.teams.map((t, i) => {
    let h = `<div class="lane" style="right:${i * 100 / n}%;width:${100 / n}%">`;
    for (let p = g.H; p >= 0; p--) h += `<img class="ledge" alt="" src="ledge.webp" style="left:${x(p)}%;bottom:${y(p, g.H) - 2.6}%">`;
    h += `<img class="flag" alt="" src="flag.webp" style="left:${x(g.H) + 22}%;bottom:${y(g.H, g.H) + 1}%">`;
    h += chestsFor(g.H).map(p => `<img class="chest" alt="תיבה" data-c="${i}-${p}" src="chest.webp" style="left:${x(p)}%;bottom:${y(p, g.H) + .8}%">`).join('');
    return h + `<div class="hero" id="h${i}"></div></div>`;
  }).join('');
  drawHill();
}
function drawHill(anim = {}) {
  const g = view();
  g.teams.forEach((t, i) => {
    const h = $('#h' + i), a = anim[i];
    h.className = 'hero' + (a ? ' ' + a : '') + (G && G.turn === i && !G.end ? ' now' : '') + (G?.end === 'lava' ? ' over' : '');
    const pose = a === 'hop' || (G?.end && t.pos >= g.H) ? 'jump' : t.soot ? 'soot' : 'idle';
    h.innerHTML = img(t.k, pose) + (t.shield ? '<b>מגן</b>' : t.half ? '<b>חצי־חצי</b>' : '');
    h.style.left = x(t.pos) + '%'; h.style.bottom = y(t.pos, g.H) - .6 + '%';
    if (a) setTimeout(() => { if (h.classList.contains(a)) { h.classList.remove(a); drawHill(); } }, 650);
    chestsFor(g.H).forEach(p => { const c = $(`[data-c="${i}-${p}"]`); if (c) c.style.opacity = t.chests.includes(p) ? 1 : 0; });
  });
  $('#lava').style.height = Math.max(4, g.lava >= 0 ? y(g.lava, g.H) + 1 : 4 + (g.lava + 2) * 1.5) + '%';
  $('#lavaTxt').textContent = G && !G.end ? `הלבה תגיע לפסגה בעוד ${G.H - 1 - G.lava} סיבובים`.replace('בעוד 1 סיבובים', 'בסוף הסיבוב הזה') : '';
  $('#info').textContent = G && !G.end ? `סיבוב ${G.round}` : '';
  $('#snd').textContent = cfg.sound ? 'קול פועל' : 'קול כבוי'; $('#home').hidden = !G;
}

// ---------- מסכים ----------
function show(html) { stopClock(); main.innerHTML = html; $('#panel').scrollTop = 0; lock = Date.now() + 250; save(); }
function menu() {
  const on = (a, b) => `aria-pressed="${a === b}"`;
  show(`<h1>מי יברח מהלבה ראשון?</h1>
  <p>כל קבוצה בתורה בוחרת שאלה: ככל שהשאלה קשה יותר, קופצים גבוה יותר. נעצרתם בדיוק ליד תיבה? קיבלתם הפתעה. בסוף כל סיבוב הלבה עולה.</p>
  ${G && !G.end ? '<button class="go alt" id="resume">להמשיך את המשחק ששמרנו</button>' : ''}
  <div class="row"><div><label for="cls">הכיתה שלנו</label><input type="text" id="cls" maxlength="14" value="${esc(cfg.cls)}"></div>
  <div><label for="n">כמה קבוצות</label><select id="n">${[2, 3, 4].map(v => `<option ${v === cfg.n ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
  <div><label for="H">אורך המשחק</label><select id="H"><option value="8" ${cfg.H === 8 ? 'selected' : ''}>8 מדרגות</option><option value="12" ${cfg.H === 12 ? 'selected' : ''}>12 מדרגות</option></select></div>
  <div><label for="time">זמן לשאלה קלה</label><select id="time">${[30, 45, 60, 90, 0].map(v => `<option value="${v}" ${v === cfg.time ? 'selected' : ''}>${v ? v + ' שניות' : 'בלי שעון'}</option>`).join('')}</select></div></div>
  <div class="names">${TEAMS.slice(0, cfg.n).map(([k], i) => `<div>${img(k)}<input type="text" id="nm${i}" maxlength="16" aria-label="שם קבוצה ${i + 1}" value="${esc(cfg.names[i])}"></div>`).join('')}</div>
  <div><div class="lb" style="margin-bottom:6px">נושאים</div><div class="chips">${Object.entries(BANK).map(([k, b]) => `<button data-topic="${k}" aria-pressed="${cfg.topics.includes(k)}">${b.name}</button>`).join('')}</div></div>
  <button class="go" id="start">מתחילים לטפס</button>`);
  $('#cls').oninput = e => { cfg.cls = e.target.value.trim() || CLASS; save(); };
  $('#n').onchange = e => { cfg.n = +e.target.value; G = null; buildHill(); menu(); };
  $('#H').onchange = e => { cfg.H = +e.target.value; if (!G) buildHill(); save(); };
  $('#time').onchange = e => { cfg.time = +e.target.value; save(); };
  TEAMS.slice(0, cfg.n).forEach((t, i) => $('#nm' + i).oninput = e => { cfg.names[i] = e.target.value.trim() || t[1]; save(); });
}
function start() {
  G = { H: cfg.H, lava: -2, round: 1, turn: 0, phase: 'choose', note: '', end: false, stats: {},
    teams: TEAMS.slice(0, cfg.n).map(([k], i) => ({ k, name: cfg.names[i], pos: 0, chests: chestsFor(cfg.H), soot: false, shield: false, half: false, ok: 0, n: 0 })) };
  recent = []; buildHill(); render();
}
function render() {
  if (!G) return menu();
  ({ choose, ask, steal, stealAsk: ask, result, end })[G.phase]();
  drawHill();
}
function choose() {
  const t = G.teams[G.turn];
  show(`${G.note ? `<div class="note">${G.note}</div>` : ''}
  <div class="turn">${img(t.k, t.soot ? 'soot' : 'idle')}<h2>${esc(t.name)}, כמה גבוה קופצים?</h2></div>
  <div class="lv">${[1, 2, 3].map(l => {
    const to = Math.min(G.H, t.pos + l), no = t.soot && l > 1;
    const risk = l === 1 ? 'טעות: נשארים במקום' : t.shield ? 'טעות: המגן שומר עליכם' : `טעות: יורדים ${steps(LV[l].fall)}`;
    return `<button data-level="${l}" ${no ? 'disabled' : ''}><span class="big">+${l}</span><strong>${LV[l].t} ${to === G.H ? '<mark>לפסגה!</mark>' : t.chests.includes(to) ? '<mark>תיבת הפתעה</mark>' : ''}</strong><small>${no ? 'אחרי לבה אפשר רק שאלה קלה' : risk}</small></button>`;
  }).join('')}</div>`);
}
function newQ(l) {
  const ts = cfg.topics.length ? cfg.topics : Object.keys(BANK), last = G.q?.topic;
  let q, k;
  for (let i = 0; i < 40; i++) {
    k = pick(ts.length > 1 ? ts.filter(t => t !== last) : ts); q = BANK[k].gen[l - 1]();
    if (!recent.includes(q.q + q.a)) break;
  }
  recent.push(q.q + q.a); if (recent.length > 60) recent.shift();
  const t = G.teams[G.turn], o = mix([q.a, ...q.w]);
  G.q = { ...q, topic: k, opts: o, off: [], level: l };
  if (t.half) { G.q.off = mix(q.w).slice(0, 2); t.half = false; }
  G.left = G.total = cfg.time ? cfg.time + (l - 1) * 15 : 0;
  G.phase = 'ask'; G.by = G.turn; render();
}
const answers = (live, reveal) => `<div class="ans">${G.q.opts.map((o, i) => {
  const c = reveal && o === G.q.a ? 'yes' : o === G.q.bad || o === G.q.bad2 ? 'no' : G.q.off.includes(o) || reveal ? 'off' : '';
  return `<button data-ans="${i}" class="${c}" ${live && !c ? '' : 'disabled'}><kbd>${i + 1}</kbd>${/[א-ת]/.test(o) ? fmt(o) : fmt(`[[${o}]]`)}</button>`;
}).join('')}</div>`;
const head = (txt, i, clock) => `<div class="meta">${img(G.teams[i].k, G.teams[i].soot ? 'soot' : 'idle')}<span>${txt}</span>${clock ? '<div id="clock"></div>' : ''}</div>`;
function ask() {
  const st = G.phase === 'stealAsk', t = G.teams[G.by], clock = !st && G.total;
  show(head(`${esc(t.name)}${st ? ', אפשר לחטוף מדרגה!' : `: ${BANK[G.q.topic].name}, ${steps(G.q.level)}`}`, G.by, clock) + (clock ? '<div id="fuse"><i></i></div>' : '') + `<div class="q">${fmt(G.q.q)}</div>` + answers(true));
  if (clock) { paintClock(); tick = setInterval(() => { G.left--; paintClock(); if (G.left <= 5 && G.left > 0) sfx.tick(); if (G.left <= 0) answer(null); }, 1000); }
}
function paintClock() { $('#clock').textContent = G.left; $('#clock').classList.toggle('low', G.left <= 5); $('#fuse i').style.width = G.left / G.total * 100 + '%'; }
function stopClock() { clearInterval(tick); tick = null; }

// ---------- מהלכים ----------
function climb(i, n) {                                     // עלייה, כולל תיבה
  const t = G.teams[i]; let msg = '';
  t.pos = Math.min(G.H, t.pos + n);
  if (t.chests.includes(t.pos)) {
    t.chests = t.chests.filter(c => c !== t.pos); setTimeout(sfx.gift, 900);
    const g = pick(['hop', t.shield ? 'hop' : 'shield', t.half ? 'hop' : 'half', G.lava > -2 ? 'cool' : 'shield']);
    if (g === 'hop') { t.pos++; msg = 'בתיבה היה קפיץ: עוד מדרגה אחת!'; }
    if (g === 'shield') { t.shield = true; msg = 'בתיבה היה מגן: בטעות הבאה לא נופלים.'; }
    if (g === 'half') { t.half = true; msg = 'בתיבה היה חצי־חצי: בשאלה הבאה יימחקו שתי תשובות שגויות.'; }
    if (g === 'cool') { G.lava--; msg = 'בתיבה היה קרח: הלבה ירדה מדרגה!'; }
  }
  return msg;
}
function answer(o) {
  if (G.phase === 'stealAsk') return stealAnswer(o);
  stopClock();
  const t = G.teams[G.turn], q = G.q, s = G.stats[q.topic] ||= [0, 0], ok = o === q.a;
  t.n++; s[1]++;
  if (ok) {
    t.ok++; s[0]++; t.soot = false;
    const m = climb(G.turn, q.level);
    G.res = { ok: true, t: `נכון! ${esc(t.name)} ${t.pos >= G.H ? 'הגיעו לפסגה!' : `עולים ${steps(q.level)}`}`, m };
    G.phase = 'result'; render(); drawHill({ [G.turn]: 'hop' }); sfx.hop(q.level); cheer();
  } else {
    q.bad = o; q.off = []; sfx.bad();                  // החוטפים מקבלים את כל שאר התשובות
    let m = o === null ? 'נגמר הזמן.' : 'לא הפעם.';
    const fall = Math.min(t.pos, LV[q.level].fall);
    if (fall && t.shield) { t.shield = false; m += ' המגן הציל אתכם מנפילה!'; }
    else if (fall) { t.pos -= fall; m += ` ירדתם ${steps(fall)}.`; }
    t.soot = false; G.failMsg = m + burn([G.turn]);
    G.phase = 'steal'; render(); drawHill({ [G.turn]: 'slip' });
  }
}
function steal() {
  show(head(G.failMsg, G.turn) + `<div class="q">${fmt(G.q.q)}</div>` + answers(false) +
    `<h2 class="sm">מי הצביע ראשון? שווה מדרגה!</h2><div class="steal">${G.teams.map((t, i) => i === G.turn || t.pos >= G.H ? '' : `<button data-steal="${i}">${img(t.k)}${esc(t.name)}</button>`).join('')}<button data-steal="-1">אף אחד, לפתרון</button></div>`);
}
function stealAnswer(o) {
  const t = G.teams[G.by], ok = o === G.q.a;
  if (ok) {
    const m = climb(G.by, 1);
    G.res = { ok: true, t: `${esc(t.name)} חטפו מדרגה!`, m }; G.phase = 'result'; render(); drawHill({ [G.by]: 'hop' }); sfx.hop(1); cheer();
  } else { G.q.bad2 = o; sfx.bad(); G.res = { ok: false, t: 'גם זה לא. בואו נראה את הפתרון', m: '' }; G.phase = 'result'; render(); }
}
function result() {
  const last = G.teams.slice(G.turn + 1).every(t => t.pos >= G.H);
  show(`<h2>${G.res.t}</h2>${G.res.m ? `<div class="note">${G.res.m}</div>` : ''}<div class="q">${fmt(G.q.q)}</div>${answers(false, true)}
  <div class="why">${fmt(G.q.why)}</div><button class="go" id="next">${last ? 'לסוף הסיבוב' : 'לקבוצה הבאה'}</button>`);
}
// מי שהלבה השיגה נזרק מדרגה מעליה, מפוחם
function burn(ids) {
  const hit = ids.filter(i => G.lava >= 0 && G.teams[i].pos <= G.lava);
  hit.forEach(i => { const t = G.teams[i]; t.pos = G.lava + 1; t.soot = true; });
  return hit.length ? ` הלבה צרבה את ${hit.map(i => esc(G.teams[i].name)).join(' ואת ')}!` : '';
}
function next() {
  G.note = ''; let i = G.turn + 1;
  while (i < G.teams.length && G.teams[i].pos >= G.H) i++;
  if (i >= G.teams.length) {
    if (G.teams.some(t => t.pos >= G.H)) return finish('top');
    G.lava++; sfx.lava(); G.round++;
    if (G.lava >= G.H - 1) { G.teams.forEach(t => t.soot = true); return finish('lava'); }
    G.note = 'הלבה עלתה מדרגה!' + burn(G.teams.map((_, k) => k)); i = 0;
  }
  G.turn = i; G.phase = 'choose'; render();
}
function finish(why) { G.end = why; G.phase = 'end'; render(); if (why === 'top') { sfx.win(); cheer(); } }
function end() {
  const r = [...G.teams].sort((a, b) => b.pos - a.pos || b.ok - a.ok), w = r.filter(t => t.pos >= G.H);
  const names = w.map(t => esc(t.name)).join(' וגם ');
  show(`<h1>${G.end === 'top' ? `${names} כבשו את ההר!` : 'הלבה הגיעה לפסגה!'}</h1>
  <p>${G.end === 'top' ? 'כל הכבוד לכל המטפסים.' : `הפעם ההר ניצח. הכי קרובים לפסגה: ${esc(r[0].name)}.`}</p>
  <div class="pod">${r.map(t => `<div class="${t.pos >= G.H ? 'w' : ''}">${img(t.k, t.pos >= G.H ? 'jump' : t.soot ? 'soot' : 'idle')}<bdi>${esc(t.name)}</bdi><span>מדרגה ${t.pos}, ${t.ok} מתוך ${t.n} נכונות</span></div>`).join('')}</div>
  <div class="lb">איך הלך לנו בכל נושא (תשובות ראשונות)</div>
  <div class="st">${Object.entries(G.stats).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([k, [a, n]]) => `<span>${BANK[k].name}</span><u><i style="width:${a / n * 100}%"></i></u><span>${a} מתוך ${n}</span>`).join('')}</div>
  <div class="row"><button class="go" id="start">משחק חדש</button><button class="go alt" id="home2">לתפריט</button></div>`);
}

// ---------- קלט ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (b.id === 'snd') { cfg.sound = !cfg.sound; save(); return drawHill(); }
  if (b.id === 'full') return void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()?.catch(() => {}));
  if (b.id === 'home') return menu();
  if (Date.now() < lock) return;                            // מונע לחיצה כפולה בטעות
  if (!d.ans) sfx.tap();
  if (b.id === 'start') return start();
  if (b.id === 'resume') return render();
  if (b.id === 'home2') { G = null; buildHill(); return menu(); }
  if (b.id === 'next') return next();
  if (d.topic) {
    const on = cfg.topics.includes(d.topic); if (on && cfg.topics.length === 1) return;
    cfg.topics = on ? cfg.topics.filter(t => t !== d.topic) : [...cfg.topics, d.topic]; b.setAttribute('aria-pressed', !on); return save();
  }
  if (d.level) return newQ(+d.level);
  if (d.ans) return answer(G.q.opts[+d.ans]);
  if (d.steal) {
    if (+d.steal < 0) { G.res = { ok: false, t: 'הנה הפתרון', m: '' }; G.phase = 'result'; } else { G.by = +d.steal; G.phase = 'stealAsk'; }
    render();
  }
});
document.addEventListener('keydown', e => {
  if (e.repeat || /INPUT|SELECT/.test(e.target.tagName)) return;
  const n = +e.key;
  if (n >= 1 && n <= 4) main.querySelector(`[data-ans="${n - 1}"]:not(:disabled),[data-level="${n}"]:not(:disabled)`)?.click();
});
window.speechSynthesis?.getVoices();

function boot(d) {
  if (d?.cfg) load(d); else try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  if (G?.end) G = null;
  buildHill(); if (d?.playing && G) render(); else menu();
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ cfg, G, playing: !!G && !main.querySelector('#cls') }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
