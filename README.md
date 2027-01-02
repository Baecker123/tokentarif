# CostKoala

KI-Finder für Privatpersonen, KI nach Branche und Kostencheck für Firmen. Die Preise werden stündlich geprüft, danach baut sich die ganze Website neu.

## Wo was liegt
- `seite/`: Preise (`preise.json`), Verlauf, Logo, Schrift und Vorschaubild
- `vorlage/`: Aussehen (`stil.css`), Koalas (`koala.js`), Rechner (`kostencheck.html`, `app.js`), Texte der Unterseiten (`inhalte.mjs`), KI-Finder (`finder.js`), Branchen mit Aufgaben und Vorlagen (`branchen.js`, `branchen-texte.mjs`)
- `skripte/aktualisieren.mjs`: holt die Preise
- `skripte/bauen.mjs`: baut alle Seiten nach `dist/`
- `vorlage/kauf.js`: Links zu den Anbietern, später Partnerlinks
- `konfig.json`: Adresse der Website, Schalter `live`, Besucherzähler `statistik` (Kontoname bei GoatCounter, leer = aus; Code in `vorlage/zaehler.js`, Datenschutztext schaltet sich mit)

## Domain und Freigabe für Google
1. Erledigt am 1. Jänner 2027: Die Seite läuft unter https://costkoala.com (DNS bei World4You: vier A-Einträge auf GitHub, `www` als CNAME auf baecker123.github.io). Die Domain steht in GitHub unter Settings → Pages und in `konfig.json` als `adresse`. Mail-Einträge (MX, SPF, DMARC) nie mitändern.
2. Impressum und Datenschutz stehen in `skripte/bauen.mjs` (Abschnitt „Impressum und Datenschutz“). Bei neuen Diensten, Partnerlinks, Besucherzählung oder einem Gewerbe dort mitändern.
3. Erledigt am 1. Jänner 2027: `live` steht auf `true`. Damit verschwindet der Testhinweis, und Google und KI-Suchen dürfen die Seite aufnehmen.
4. Google Search Console ist eingerichtet (Domain bestätigt, `sitemap.xml` eingereicht am 1. Jänner 2027). Den TXT-Eintrag `google-site-verification` bei World4You nicht löschen.

## Empfehlung für Privatpersonen
`vorlage/privat.js`: KIs (`KI`), Punkte je Fähigkeit (`PUNKTE`), Gewichte je Thema (`GEW`), Rechnung (`wahl`). `vorlage/genau.js`: genaue Aufgaben je Thema („Was genau hast du vor?“) mit eigenen Gewichten und Suchmustern. Neue KI: Eintrag in `KI`, `PUNKTE` und `LEICHT`. Nimmt man dort keine eigenen Fragen an (Apps), zusätzlich in `STUMM` in `privatui.js`.

## Feedback
Das Formular liegt unter `/feedback/`. Wohin es geht, steht in `konfig.json` unter `feedback`:
- `mail`: Mailadresse. Beim Absenden öffnet sich das Mailprogramm mit fertigem Text.
- `url`: Adresse eines Formulardienstes. Dann kommt die Nachricht direkt an, ohne Mailprogramm. `url` geht vor `mail`.
- Beides leer: Der Text lässt sich nur kopieren.

## Preisverlauf
`seite/preisverlauf.json` enthält jeden Preis mit Datum. `skripte/verlauf.mjs` vergleicht bei jedem Lauf die heutigen Preise mit dem letzten Eintrag und hängt Änderungen an, auch bei Abos. Daraus entstehen `/preisverlauf/`, `preisverlauf.csv` und der Feed `preisverlauf.xml`.
- **Echte Preisänderung:** nur `seite/preise.json` ändern, der Verlauf ergänzt sich selbst.
- **Eigener Fehler korrigiert:** zusätzlich den letzten Wert in `seite/preisverlauf.json` auf denselben Preis setzen. Sonst steht dort eine Änderung, die es nie gab.
- `chronik` sind Änderungen bei Tarifen, die wir nicht laufend verfolgen. Jeder ältere Eintrag braucht eine Quelle aus `quellen`.

## Was automatisch läuft
- **Zweimal je Stunde gestartet:** GitHub lässt geplante Läufe manchmal aus. Schlägt das Veröffentlichen fehl, wird es nach 45 und nach 120 Sekunden noch einmal versucht.
- **Stündlich:** große Modelle über OpenRouter, Mistral über die offizielle Preisliste, Wechselkurs der EZB.
- **Täglich:** Abgleich der Hoster und Abos, soweit deren Preisseiten lesbar sind. Diese Preise werden nur gemeldet, nicht automatisch geändert.
- Sprünge über 30 % warten auf Freigabe. Hinweise stehen im Issue „Preise prüfen“.

## Lokal ansehen
`node skripte/bauen.mjs`, danach liegt die fertige Website in `dist/`.

## Zwei Welten: Firmen und Privat

- `/` ist die Startseite für Privatpersonen (KI-Finder), `/privat/<thema>/` die Themen. `/branchen/` enthält alle Berufe, `/firmen/` den Kostencheck. Die drei Reiter und Menüs stehen in `huelle` in `skripte/bauen.mjs` (`welt`, `nav`, `reiter`). `/privat/` und alte Kostencheck-Links auf `/` leiten weiter.
- `vorlage/urteil.js` rechnet den Kostencheck (ohne Anzeige, prüfbar). Das Team hat drei Gruppen: täglich, ab und zu, nie. `wege()` baut alle Wege mit Kosten, `anteile()` trennt die Ersparnis in günstigeren Preis, Gratis-Zugang und ungenutzte Lizenzen. Empfohlen wird ein Wechsel erst ab 15 % und 200 € Vorteil gegenüber dem besten Weg ohne Wechsel.
- `vorlage/app.js` zeigt alles an: Preis je Person im Vergleich, Preis der eigenen Vorgaben, Wege, Punkt für Punkt, Wert der Nutzung, Wachstum, mehrere Tools, Bericht, Excel-Tabelle und Mail.
- `vorlage/merkmale.js` enthält die Merkmale je Tarif (Anmeldung, Training, Besprechungen, Test) mit Lesedatum `MSTAND`.
- `vorlage/starten.js` enthält „So starten Sie“ je Firmentarif.
- `vorlage/privat.js` enthält die privaten Themen (zwei Gruppen: Alltag und „Selber machen“) und die privaten KIs. `PUNKTE` bewertet je KI jede Fähigkeit mit 0 bis 10 und einem Satz, `GEW` gewichtet sie je Thema. `wahl()` liefert immer genau eine KI. Bei einem einzelnen Thema muss der Sieger zu `ki` in `ZWECKE` passen. `vorlage/privatui.js` zeigt beides an, dazu den privaten Abo-Check.
- `vorlage/code.js` und `vorlage/codeui.js`: Programmier-Finder unter `/privat/programmieren/` mit Punkten je Vorhaben und Erfahrung (`fit`, `wie`), genau einer Empfehlung (`wahl()`) und Kosten je Abend aus den stündlichen Modellpreisen.
- `vorlage/pp.js` entsteht beim Bauen aus `seite/preise.json` (Feld `privat`) und liegt nicht im Repo. Private Preise nur dort ändern. `nurpreis: 1` heißt: erscheint nicht im Abo-Check.
- Preise stehen nur in `seite/preise.json`: `abos` (Firmen), `m365` (Microsoft 365 mit und ohne Copilot), `workspace` (Google Workspace Starter und Standard) und `privat` (private Abos). Die Texte zu Gratis-Grenzen stehen in `vorlage/limits.js` und `vorlage/privat.js`.
- Private Abos im Kostencheck (`abos` mit Feld `privat`) bekommen ihren Preis beim Bauen aus dem Feld `privat`, geteilt durch 1,2. Preis also nur dort ändern. Auf Vergleichsseiten erscheinen sie nicht.
- Neue Branche: Aufgaben in `vorlage/branchen-mehr.js`, Texte in `vorlage/branchen-mehr-texte.mjs`, Gruppe in `BGR` und Suchwörter in `BSUCH` (`vorlage/branchen.js`), Koala in `DING` (`vorlage/koala.js`).
- Neues privates Thema: Eintrag in `ZWECKE`, Gewichte in `GEW`, Gruppe in `GRP`, Suchwörter in `SUCH` (`vorlage/privat.js`), Kurzname in `KURZ` (`vorlage/privatui.js`). Der Sieger muss gleich `ki` sein.
- `vorlage/suche.js`: Suche über Themen und Branchen. Versteht ganze Sätze und Tippfehler. Enter führt direkt zur Empfehlung. `SUCH` enthält die Wörter je Thema, Einträge mit Bindestrich sind Wendungen (alle Teile müssen vorkommen), `WENDUNG` feste Regeln, `SONDER` heikle Anfragen (Krise, Notfall, Verbotenes). „Als Bild teilen“ (`teilen` in `vorlage/privatui.js`) zeichnet das Ergebnis im Browser als Story-Bild.
- **Nichts ist vorausgewählt.** Alle Rechner starten leer und zeigen so lange einen schlafenden Koala. Firmen-KI-Finder: `start()` ist leer, `typisch()` liefert die üblichen Angaben je Branche (Knopf „Typische Angaben einsetzen“ und Texte der Seiten). Kostencheck: `gew` (Tool geklickt), `tar` (Tarif gewählt), `bsp` (Lizenzen fehlen). Die Gruppe „Das nutzen die meisten“ steht in `MEISTE` (`vorlage/privat.js`), Grundlage ist die Bitkom-Umfrage 2026.
- Anrede: Privatbereich (`/`, `/privat/…`, `/ueber-uns/`) mit „du“, Branchen und Firmen mit „Sie“.
