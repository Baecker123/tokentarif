# CostKoala

Der KI-Kostencheck für Firmen. Die Preise werden stündlich geprüft, danach baut sich die ganze Website neu.

## Wo was liegt
- `seite/`: Preise (`preise.json`), Verlauf, Logo, Schrift und Vorschaubild
- `vorlage/`: Aussehen (`stil.css`), Koalas (`koala.js`), Rechner (`kostencheck.html`, `app.js`), Texte der Unterseiten (`inhalte.mjs`), KI-Finder (`finder.js`), Branchen mit Aufgaben und Vorlagen (`branchen.js`, `branchen-texte.mjs`)
- `skripte/aktualisieren.mjs`: holt die Preise
- `skripte/bauen.mjs`: baut alle Seiten nach `dist/`
- `vorlage/kauf.js`: Links zu den Anbietern, später Partnerlinks
- `konfig.json`: Adresse der Website und Schalter `live`

## Domain und Freigabe für Google
1. In `konfig.json` die `adresse` auf die neue Domain ändern.
2. Impressum und Datenschutz ergänzen.
3. Erst dann `live` auf `true` setzen. Damit verschwindet der Testhinweis, und Google und KI-Suchen dürfen die Seite aufnehmen.

## Was automatisch läuft
- **Stündlich:** große Modelle über OpenRouter, Mistral über die offizielle Preisliste, Wechselkurs der EZB.
- **Täglich:** Abgleich der Hoster und Abos, soweit deren Preisseiten lesbar sind. Diese Preise werden nur gemeldet, nicht automatisch geändert.
- Sprünge über 30 % warten auf Freigabe. Hinweise stehen im Issue „Preise prüfen“.

## Lokal ansehen
`node skripte/bauen.mjs`, danach liegt die fertige Website in `dist/`.
