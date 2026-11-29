'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { lastKjerne, les, iso } = require('./load');

const A = lastKjerne();
const { CORE } = A;
const D = (y, m, d) => CORE.D(y, m, d);
// lister fra vm-konteksten kopieres til vanlige lister før deepEqual
const isoListe = a => Array.from(a, iso);

/* ---------- påske ---------- */
test('Påskedag stemmer med kjente datoer (2019–2040)', () => {
  const kjent = {
    2019: '2019-04-21', 2020: '2020-04-12', 2021: '2021-04-04', 2022: '2022-04-17', 2023: '2023-04-09',
    2024: '2024-03-31', 2025: '2025-04-20', 2026: '2026-04-05', 2027: '2027-03-28', 2028: '2028-04-16',
    2029: '2029-04-01', 2030: '2030-04-21', 2031: '2031-04-13', 2032: '2032-03-28', 2033: '2033-04-17',
    2034: '2034-04-09', 2035: '2035-03-25', 2036: '2036-04-13', 2037: '2037-04-05', 2038: '2038-04-25',
    2039: '2039-04-10', 2040: '2040-04-01',
  };
  for (const [y, v] of Object.entries(kjent)) assert.equal(iso(CORE.easter(+y)), v, y);
});

test('Påskedag er alltid en søndag mellom 22. mars og 25. april (1900–2200)', () => {
  for (let y = 1900; y <= 2200; y++) {
    const e = CORE.easter(y);
    assert.equal(CORE.dow(e), 6, `${y}: ikke søndag`);
    const k = CORE.key(e);
    assert.ok(k >= y * 10000 + 322 && k <= y * 10000 + 425, `${y}: ${iso(e)}`);
  }
});

/* ---------- helligdager ---------- */
test('Hvert år har 13 offentlige helligdager, alle i riktig år', () => {
  for (let y = 2000; y <= 2100; y++) {
    const h = CORE.holidays(y);
    assert.equal(h.length, 13, String(y));
    for (const [d] of h) assert.equal(d.getFullYear(), y);
  }
});

test('Helligdagene 2027 har riktige datoer', () => {
  const f = Object.fromEntries(CORE.holidays(2027).map(([d, n]) => [n, iso(d)]));
  assert.deepEqual(f, {
    'Første nyttårsdag': '2027-01-01', 'Palmesøndag': '2027-03-21', 'Skjærtorsdag': '2027-03-25',
    'Langfredag': '2027-03-26', 'Første påskedag': '2027-03-28', 'Andre påskedag': '2027-03-29',
    'Offentlig høytidsdag': '2027-05-01', 'Grunnlovsdag': '2027-05-17', 'Kristi himmelfartsdag': '2027-05-06',
    'Første pinsedag': '2027-05-16', 'Andre pinsedag': '2027-05-17', 'Første juledag': '2027-12-25', 'Andre juledag': '2027-12-26',
  });
});

test('Bevegelige helligdager faller alltid på samme ukedag', () => {
  for (let y = 2000; y <= 2100; y++) {
    const f = Object.fromEntries(CORE.holidays(y).map(([d, n]) => [n, CORE.dow(d)]));
    assert.equal(f['Palmesøndag'], 6); assert.equal(f['Første påskedag'], 6); assert.equal(f['Første pinsedag'], 6);
    assert.equal(f['Skjærtorsdag'], 3); assert.equal(f['Langfredag'], 4);
    assert.equal(f['Andre påskedag'], 0); assert.equal(f['Andre pinsedag'], 0); assert.equal(f['Kristi himmelfartsdag'], 3);
  }
});

test('Merkedager: morsdag, farsdag, sommertid, vintertid og 1. advent 2026', () => {
  const f = Object.fromEntries(CORE.markdays(2026).map(([d, n]) => [n, iso(d)]));
  assert.equal(f['Morsdag'], '2026-02-08');
  assert.equal(f['Farsdag'], '2026-11-08');
  assert.equal(f['Sommertid (klokka frem 02→03)'], '2026-03-29');
  assert.equal(f['Vintertid (klokka tilbake 03→02)'], '2026-10-25');
  assert.equal(f['1. søndag i advent'], '2026-11-29');
  assert.equal(f['Fastelavnssøndag'], '2026-02-15');
});

/* ---------- ukenummer ---------- */
test('ISO-ukenummer rundt årsskifter', () => {
  const tilf = [[2026, 1, 1, 1], [2026, 12, 31, 53], [2027, 1, 1, 53], [2027, 1, 3, 53], [2027, 1, 4, 1],
    [2020, 12, 31, 53], [2021, 1, 3, 53], [2021, 1, 4, 1], [2024, 12, 30, 1], [2026, 9, 28, 40]];
  for (const [y, m, d, w] of tilf) assert.equal(CORE.isoWeek(D(y, m, d)), w, `${y}-${m}-${d}`);
});

/* ---------- røde hverdager og inneklemte dager ---------- */
test('Røde hverdager per år (17. mai og 2. pinsedag på samme dag teller én gang)', () => {
  const forventet = { 2025: 9, 2026: 8, 2027: 6, 2028: 9, 2029: 10, 2030: 10, 2031: 9, 2032: 6, 2033: 7, 2034: 9, 2035: 10, 2036: 9 };
  for (const [y, n] of Object.entries(forventet)) assert.equal(A.buildYear(+y, 'agder').redWeek, n, y);
});

test('Arbeidsdager 2026 og 2027', () => {
  assert.equal(A.buildYear(2026, 'agder').work, 253);
  assert.equal(A.buildYear(2027, 'agder').work, 255);
});

test('Inneklemte dager', () => {
  assert.deepEqual(isoListe(A.buildYear(2026, 'agder').bridges), ['2026-01-02', '2026-05-15']);
  assert.deepEqual(isoListe(A.buildYear(2027, 'agder').bridges), ['2027-05-07']);
  const s = A.buildYear(2027, 'agder').spans[0];
  assert.equal(iso(s.from), '2027-05-06'); assert.equal(iso(s.to), '2027-05-09'); assert.equal(s.len, 4);
});

/* ---------- skoleferier ---------- */
const periode = (y, f, navn) => {
  const p = A.buildYear(y, f).periods.find(x => x.name.startsWith(navn));
  return p && [iso(p.from), iso(p.to)];
};
test('Skoleferier stemmer med kommunale skoleruter', () => {
  assert.deepEqual(periode(2027, 'rogaland', 'Vinterferie'), ['2027-02-15', '2027-02-19']);   // Haugesund uke 7
  assert.deepEqual(periode(2027, 'oslo', 'Vinterferie'), ['2027-02-22', '2027-02-26']);       // Bærum/Oslo uke 8
  assert.deepEqual(periode(2027, 'vestland', 'Vinterferie'), ['2027-03-01', '2027-03-05']);   // Bergen uke 9
  assert.deepEqual(periode(2026, 'oslo', 'Høstferie'), ['2026-09-28', '2026-10-02']);         // uke 40
  assert.deepEqual(periode(2026, 'trondelag', 'Høstferie'), ['2026-10-05', '2026-10-09']);    // uke 41
  assert.deepEqual(periode(2027, 'agder', 'Påskeferie'), ['2027-03-22', '2027-03-29']);
  assert.deepEqual(periode(2027, 'agder', 'Sommerferie'), ['2027-06-19', '2027-08-15']);      // siste skoledag 18. juni, start 16. aug
});

test('Alle fylker har data for høst- og vinterferie i de bekreftede årene', () => {
  for (const [f] of A.FYLKER) {
    for (const y of Object.keys(A.VINTER)) assert.ok([7, 8, 9, 10].includes(A.VINTER[y][f]), `vinter ${y} ${f}`);
    for (const y of Object.keys(A.HOST)) assert.ok([40, 41].includes(A.HOST[y](f)), `høst ${y} ${f}`);
  }
});

test('År uten data merkes som anslått', () => {
  const m = A.buildYear(2030, 'agder');
  assert.equal(m.vEst, true); assert.equal(m.hEst, true);
  assert.equal(A.buildYear(2027, 'agder').vEst, false);
});

/* ---------- Feriesmart ---------- */
test('Feriesmart: påsken 2027 – 3 feriedager gir 10 dager fri', () => {
  const p = A.feriesmart(2027).find(g => g.name === 'Påske');
  const s = p.steps.find(x => x.cost === 3);
  assert.equal(s.len, 10);
  assert.equal(iso(s.from), '2027-03-20'); assert.equal(iso(s.to), '2027-03-29');
  assert.deepEqual(isoListe(s.work), ['2027-03-22', '2027-03-23', '2027-03-24']);
});

test('Feriesmart: dagen etter Kristi himmelfart 2027 gir 4 dager fri for 1 feriedag', () => {
  const g = A.feriesmart(2027).find(x => x.name === 'Kristi himmelfart');
  assert.equal(g.steps[0].cost, 1); assert.equal(g.steps[0].len, 4);
  assert.deepEqual(isoListe(g.steps[0].work), ['2027-05-07']);
});

test('Feriesmart: jula 2026 strekker seg inn i 2027, og 2027 viser den ikke på nytt', () => {
  const jul = A.feriesmart(2026).find(g => g.name === 'Jul');
  const s = jul.steps.find(x => x.cost === 4);
  assert.equal(s.len, 10); assert.equal(iso(s.to), '2027-01-03');
  for (const g of A.feriesmart(2027)) for (const st of g.steps) assert.equal(st.from.getFullYear(), 2027, g.name);
});

test('Feriesmart: alle forslag er gyldige for mange år', () => {
  for (let y = 2025; y <= 2045; y++) {
    for (const g of A.feriesmart(y)) {
      let forrige = null;
      for (const s of g.steps) {
        assert.ok(s.cost >= 1 && s.cost <= 5, `${y} ${g.name}: kostnad ${s.cost}`);
        assert.equal(s.work.length, s.cost);
        assert.equal(Math.round((s.to - s.from) / 864e5) + 1, s.len);
        for (const w of s.work) assert.ok(CORE.dow(w) < 5, `${y}: feriedag i helg`);
        assert.ok(s.len > s.cost, `${y} ${g.name}: gir ikke ekstra fri`);
        if (forrige) assert.ok((s.len - forrige.len) / (s.cost - forrige.cost) >= 2, `${y} ${g.name}: dårlig trinn`);
        forrige = s;
      }
    }
  }
});

/* ---------- versjon og faner ---------- */
test('Versjonsnummeret er likt overalt, og endringsloggen er ført nyeste først', () => {
  const V = JSON.parse(les('package.json')).version;
  assert.match(V, /^\d+\.\d+\.\d+$/);
  assert.equal(A.VERSION, V);
  assert.equal(A.CHANGELOG[0][0], V);
  assert.ok(les('sw.js').includes(`"fridagsjakt-${V}"`), 'sw.js CACHE');
  assert.ok(les('CHANGELOG.md').includes(`## v${V} `), 'CHANGELOG.md');
  assert.ok(les('README.md').startsWith(`# Fridagsjakt v${V}`), 'README.md');
  const v = A.CHANGELOG.map(c => c[0].split('.').map(Number));
  for (let i = 1; i < v.length; i++) {
    const [a, b] = [v[i - 1], v[i]];
    assert.ok(a[0] > b[0] || (a[0] === b[0] && (a[1] > b[1] || (a[1] === b[1] && a[2] > b[2]))), `${a} før ${b}`);
  }
});

test('Fanene står i rekkefølgen Oversikt, 10 år, Kalender', () => {
  const faner = [...les('index.html').matchAll(/<button data-tab="(\w+)">/g)].map(m => m[1]);
  assert.deepEqual(faner, ['oversikt', 'trend', 'kalender']);
});

test('Temavalget er en egen knapp som åpner et valgvindu', () => {
  const h = les('index.html');
  assert.match(h, /<button id="temaBtn" class="temab"/);
  assert.match(h, /<dialog id="temaDlg"/);
  assert.ok(!h.includes('<select id="tema"'), 'gammel nedtrekksliste er borte');
});

/* ---------- 1.9.0: julaften og nyttårsaften ---------- */
test('Julaften og nyttårsaften fri: færre arbeidsdager, røde hverdager uendret', () => {
  assert.equal(A.buildYear(2026, 'agder', { aftener: true }).work, 251);   // to. 24.12 og to. 31.12
  assert.equal(A.buildYear(2027, 'agder', { aftener: true }).work, 253);   // fr. 24.12 og fr. 31.12
  assert.equal(A.buildYear(2028, 'agder', { aftener: true }).work, A.buildYear(2028, 'agder').work);  // begge i helg
  assert.equal(A.buildYear(2027, 'agder', { aftener: true }).redWeek, 6);
  assert.equal(A.buildYear(2027, 'agder', { aftener: true }).map.get(20271224).own, 'Julaften');
  assert.equal(A.egneFridager(2027).length, 0);
});

test('Feriesmart med julaften og nyttårsaften fri gir bedre jul', () => {
  const g = A.feriesmart(2026, 5, { aftener: true }).find(x => x.name === 'Jul og Nyttår');
  const s = g.steps.find(x => x.cost === 3);
  assert.equal(s.len, 11); assert.equal(iso(s.from), '2026-12-24'); assert.equal(iso(s.to), '2027-01-03');
  assert.deepEqual(isoListe(s.work), ['2026-12-28', '2026-12-29', '2026-12-30']);
  // 2027: jula faller i helg, men julaften og nyttårsaften er fredager
  assert.ok(!A.feriesmart(2027).some(x => /Jul/.test(x.name)));
  assert.ok(A.feriesmart(2027, 5, { aftener: true }).some(x => /Jul/.test(x.name)));
});

/* ---------- 1.9.0: lenker ---------- */
test('Lenker: #år og #fane-år leses og lages riktig', () => {
  const L = h => { const r = A.lesHash(h); return r && { tab: r.tab, year: r.year }; };
  assert.deepEqual(L('#2027'), { tab: null, year: 2027 });
  assert.deepEqual(L('#kalender'), { tab: 'kalender', year: null });
  assert.deepEqual(L('#kalender-2027'), { tab: 'kalender', year: 2027 });
  assert.deepEqual(L('#trend-2030'), { tab: 'trend', year: 2030 });
  for (const feil of ['', '#', '#tull', '#20271', '#1800', '#kalender-abc']) assert.equal(A.lesHash(feil), null, feil);
  assert.equal(A.lagHash('oversikt', 2026, 2026), '');
  assert.equal(A.lagHash('oversikt', 2027, 2026), '#2027');
  assert.equal(A.lagHash('kalender', 2026, 2026), '#kalender');
  assert.equal(A.lagHash('trend', 2028, 2026), '#trend-2028');
  for (const t of ['oversikt', 'trend', 'kalender']) for (const y of [2026, 2031]) {
    const h = A.lagHash(t, y, 2026), r = h ? A.lesHash(h) : { tab: null, year: null };
    assert.equal(r.tab || 'oversikt', t); assert.equal(r.year || 2026, y);
  }
});
