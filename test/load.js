'use strict';
/* Testoppsett for Fridagsjakt
   Henter appens eget <script> fra index.html uendret og kjører beregningsdelen (alt før temaene og UI)
   i en egen node:vm-kontekst. Da testes nøyaktig den koden som ligger ute. Ingen avhengigheter. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const les = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

function lastKjerne() {
  const html = les('index.html');
  const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const kjerne = js.split('/* ================= TEMAER')[0];
  const ctx = vm.createContext({});
  vm.runInContext(kjerne + '\n;globalThis.__app = { VERSION, CHANGELOG, CORE, FYLKER, HOST, VINTER, schoolHolidays, buildYear, feriesmart, egneFridager, lesHash, lagHash };', ctx);
  return ctx.__app;
}

/* Datoer fra vm-konteksten sammenlignes som tekst "ÅÅÅÅ-MM-DD" */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

module.exports = { lastKjerne, les, iso, ROOT };
