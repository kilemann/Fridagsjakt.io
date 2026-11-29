# Fridagsjakt v1.9.0
Hvor mye fri kan du forvente hvert år?

Årsoversikt over norske helligdager, merkedager, skoleferier per fylke og inneklemte dager.
Alle helligdager beregnes lokalt ut fra påskedatoen, så appen virker uten nett (PWA).

Nettside: https://kilemann.github.io/Fridagsjakt.io/

## Lenker
`#2027` åpner 2027, `#kalender` eller `#trend` åpner en fane, og `#kalender-2027` åpner begge deler.

## Filer
- `index.html` – hele appen (HTML/CSS/JS)
- `manifest.webmanifest`, `sw.js`, `icon.svg` – installering og offline
- `package.json` – versjonen (leses av samlesida)
- `CHANGELOG.md` – endringslogg

## Versjon står her
`package.json`, `VERSION` og `CHANGELOG` i `index.html`, `CACHE` i `sw.js`, `CHANGELOG.md` og tittelen i denne fila. En test sjekker at alle er like.

## Tester
```
npm test
```
Krever Node 22 eller nyere, ingen avhengigheter. Testene laster koden rett fra `index.html` og kjører også på GitHub (Actions → Test) ved hver push. Gratis siden repoet er offentlig.

## Skoleferie-data
`HOST` og `VINTER` i `index.html` (uke per fylke). År uten data blir merket «anslått».

## Versjoner
- 1.9.0 – Valg for julaften/nyttårsaften, lenker til år og fane, rettet neste fridag.
- 1.8.0 – Tydeligere temaknapp med valgvindu.
- 1.7.0 – Feriesmart, fanene byttet om, automatiske tester.
- 1.6.0 – Tegnede bakgrunnsscener per måned, levende nordlys og tullete regnbue.
- 1.5.0 – Fem temaer, med Årstid (følger måneden) som standard.
- 1.4.0 – Ny fane «10 år» med kurve og markering av dagene.
- 1.3.0 – Fokus på røde hverdager, med endring mot året før.
- 1.2.0 – Renere forside med kategoriknapper som folder ut datoene.
- 1.1.0 – Ny forside med sammendrag og datoer, kalender i egen fane, Agder som standard.
- 1.0.0 – Første versjon.
