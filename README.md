# Tokentarif

Preisvergleich für KI-Modelle. Die Preise werden stündlich geprüft.

## Einrichten
1. Unter **Settings → Pages** bei „Source“ **GitHub Actions** wählen.
2. Unter **Actions → Preise aktualisieren** auf **Run workflow** klicken.
3. Die Adresse der Seite steht danach unter **Settings → Pages**.

## Was automatisch läuft
- **Stündlich:** große Modelle über OpenRouter, Mistral über die offizielle Preisliste, Wechselkurs der EZB.
- **Täglich:** Abgleich, ob die Preise von IONOS, STACKIT, Hetzner, OVHcloud, Scaleway und DeepSeek noch auf deren Seiten stehen. Diese Preise werden nur gemeldet, nicht automatisch geändert.
- Sprünge über 30 % warten auf Freigabe. Hinweise stehen im Issue „Preise prüfen“.

## Von Hand pflegen
- `seite/preise.json`: Preise der Hoster, neue Modelle, Qualitätsklassen
- `seite/index.html`: Team-Abos, Preisänderungen, Impressum und Datenschutz
