// „So starten Sie“: vier Schritte je Tool. Von Hand an den Hilfeseiten der Anbieter geprüft, Stand siehe SSTAND.
export const SSTAND='2026-12-31';
const x=(t,h)=>`<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
const TEST=['Klein testen','Zwei bis fünf Personen, zwei Wochen, eine Aufgabe. Schreiben Sie auf, wie lange sie vorher und nachher dauert. Erst dann mehr Lizenzen nehmen.'];
export const START={
'copilot-paket':{q:[['Microsoft: Lizenzen zuweisen','https://learn.microsoft.com/en-us/microsoft-365/copilot/microsoft-365-copilot-setup'],['Microsoft: Für wen es Copilot Business gibt','https://learn.microsoft.com/en-us/microsoft-365/copilot/copilot-business-faq']],s:[
 ['Tarif wählen','Neu bei Microsoft? Nehmen Sie das Paket „Business Standard mit Copilot“. Haben Sie schon Microsoft 365, sehen Sie zuerst nach, wann Ihr Abo endet, und wechseln zur Verlängerung. Beides geht nur bis 300 Nutzer.'],
 ['Lizenzen vergeben','Öffnen Sie das Microsoft 365 Admin Center, dann „Abrechnung“ und „Lizenzen“. Wählen Sie dort die Personen aus. Bis Copilot in Word und Outlook erscheint, kann ein Tag vergehen.'],
 ['Datenschutz klären',`Der ${x('Vertrag zur Auftragsverarbeitung','https://aka.ms/DPA')} gehört bei Microsoft zu den Bedingungen. Prüfen Sie vorher die Freigaben: Copilot findet alle Dateien, die eine Person öffnen darf.`],TEST]},
'copilot-chat':{q:[['Microsoft: Copilot Chat öffnen','https://learn.microsoft.com/en-us/copilot/overview'],['Microsoft: Datenschutz in Copilot Chat','https://learn.microsoft.com/en-us/copilot/plan/privacy-and-protections']],s:[
 ['Copilot Chat öffnen',`Melden Sie sich unter ${x('m365.cloud.microsoft/chat','https://m365.cloud.microsoft/chat')} mit Ihrem Firmenkonto an. In Outlook und Teams heißt der Knopf „Copilot“.`],
 ['Auf den Schutz achten','Oben muss ein grünes Schild zu sehen sein. Dann sind Sie mit dem Firmenkonto angemeldet, und Ihre Eingaben werden nicht zum Training verwendet.'],
 ['Datenschutz klären',`Der ${x('Vertrag zur Auftragsverarbeitung','https://aka.ms/DPA')} gehört bei Microsoft zu den Bedingungen. Legen Sie trotzdem fest, welche Kundendaten hineindürfen.`],TEST]},
'gemini':{q:[['Google: Gemini in Workspace einschalten','https://knowledge.workspace.google.com/admin/generative-ai/gemini-for-business/about-gemini-for-business?hl=en'],['Google: Datenschutzvertrag annehmen','https://knowledge.workspace.google.com/admin/compliance/privacy-compliance-and-records-for-google-workspace-and-cloud-identity']],s:[
 ['Tarif prüfen','Sehen Sie in der Google-Admin-Konsole unter „Abrechnung“ nach, welchen Tarif Sie haben. Ab Business Standard ist Gemini ausführlich enthalten.'],
 ['Gemini einschalten','Als Admin finden Sie den Schalter in der Admin-Konsole beim Bereich für generative KI. Danach erscheint Gemini in Gmail und Docs.'],
 ['Datenschutz klären','Der Vertrag zur Auftragsverarbeitung heißt bei Google „Cloud Data Processing Addendum“. Ist er nicht schon Teil Ihres Vertrags, nehmen Sie ihn in der Admin-Konsole unter „Rechtliches und Compliance“ an.'],TEST]},
'gemini-business':{q:[['Google: Gemini Team buchen','https://docs.cloud.google.com/gemini-enterprise/client/team/admin/sign-up'],['Google: Was Gemini Team enthält','https://docs.cloud.google.com/gemini-enterprise/client/team']],s:[
 ['Test starten','Melden Sie sich online mit Ihrer Firmen-Mail an und wählen Sie „Team Standard“. Bis zu fünf Personen testen 30 Tage gratis.'],
 ['Team einladen','Laden Sie Ihre Leute in der Admin-Konsole ein. Ab der sechsten Person beginnt das bezahlte Abo.'],
 ['Datenschutz klären',`Google verarbeitet die Daten weltweit, den Ort können Sie in diesem Tarif nicht wählen. Für Kundendaten vorher Rat holen und den ${x('Vertrag zur Auftragsverarbeitung','https://cloud.google.com/terms/data-processing-addendum')} lesen.`],TEST]},
'chatgpt':{q:[['OpenAI: Mitglieder einladen','https://help.openai.com/en/articles/8542216-managing-members-seat-types-and-roles-in-chatgpt-business'],['OpenAI: Datenschutz in ChatGPT Business','https://help.openai.com/en/articles/8798634-managing-data-sharing-and-privacy-in-chatgpt-business']],s:[
 ['Arbeitsbereich anlegen',`Öffnen Sie ${x('ChatGPT Business','https://chatgpt.com/de-DE/business/')} und legen Sie einen Arbeitsbereich für Ihre Firma an. Er braucht mindestens zwei Personen.`],
 ['Team einladen','Unter „Workspace settings“ und „Members“ laden Sie Ihre Leute per Mail ein. Nehmen Sie den normalen Platz, Premium brauchen nur Vielnutzer.'],
 ['Datenschutz klären',`Mit Ihren Firmendaten trainiert OpenAI ab Werk nicht. Den ${x('Vertrag zur Auftragsverarbeitung','https://openai.com/policies/data-processing-addendum/')} schließen Sie über ein Formular auf dieser Seite ab.`],TEST]},
'chatgpt-gratis':{q:[['OpenAI: Training abschalten','https://help.openai.com/en/articles/8983130-what-if-i-want-to-keep-my-history-on-but-disable-model-training']],s:[
 ['Anmelden',`Öffnen Sie ${x('chatgpt.com','https://chatgpt.com/')} und legen Sie ein Konto an.`],
 ['Training abschalten','Unter „Einstellungen“ und „Datenkontrollen“ schalten Sie „Modell für alle verbessern“ aus.'],
 ['Grenze festlegen','Keine Kundendaten, keine Namen, keine Firmengeheimnisse. Dafür brauchen Sie einen Firmentarif mit Vertrag.'],
 ['Ausprobieren','Nehmen Sie eine unserer Vorlagen. Nutzen Sie das Tool nach zwei Wochen täglich, lohnt sich ein Firmentarif.']]},
'claude':{q:[['Claude: Team-Tarif starten','https://support.claude.com/de/articles/9267247-erste-schritte-mit-dem-team-plan'],['Claude: Mitglieder verwalten','https://support.claude.com/en/articles/13133750-manage-members-on-team-and-enterprise-plans']],s:[
 ['Konto anlegen',`Melden Sie sich unter ${x('claude.ai/login','https://claude.ai/login')} mit Ihrer Firmen-Mail an und wählen Sie „Team“. Adressen wie Gmail gehen nicht. Der Tarif gilt ab zwei Personen.`],
 ['Team einladen','Unter „Organization settings“ und „Members“ fügen Sie Ihre Leute hinzu. Die Einladung gilt 21 Tage.'],
 ['Datenschutz klären',`Der ${x('Vertrag zur Auftragsverarbeitung','https://www.anthropic.com/legal')} ist Teil der Geschäftsbedingungen. Die Daten werden in den USA gespeichert, klären Sie das für Kundendaten vorher.`],TEST]},
'langdock-core':{q:[['Langdock: Workspace einrichten','https://docs.langdock.com/de/administration/workspace-setup'],['Langdock: Nutzungsbedingungen','https://langdock.com/documents/Langdock_Nutzungsbedingungen-Terms.pdf']],s:[
 ['Test starten','Sieben Tage sind gratis, ohne Kreditkarte. Starten Sie mit „Core“, Work brauchen meist nur einzelne Personen.'],
 ['Team einladen','Als Admin laden Sie Ihre Leute in den Einstellungen unter „Nutzer“ ein. Dort legen Sie auch fest, wer welchen Plan bekommt.'],
 ['Datenschutz klären',`Der ${x('Vertrag zur Auftragsverarbeitung','https://langdock.com/dpa')} gilt automatisch, sobald Sie den Vertrag abschließen. Stellen Sie die Modelle auf die EU ein.`],TEST]},
'vibe':{q:[['Mistral: Organisation anlegen','https://docs.mistral.ai/admin/set-up-organization/create-organization'],['Mistral: Training abschalten','https://help.mistral.ai/en/articles/455207-can-i-opt-out-of-my-input-or-output-data-being-used-for-training']],s:[
 ['Organisation anlegen','Legen Sie bei Mistral eine Organisation für Ihre Firma an und wählen Sie den Tarif „Team“. Er gilt ab zwei Personen.'],
 ['Team einladen','Im Admin-Bereich unter „Administration“ und „Members“ laden Sie Ihre Leute ein.'],
 ['Training abschalten',`Das ist wichtig: Im Admin-Bereich unter „Vibe“ und „Privacy“ schalten Sie das Training mit Ihren Daten ab. Der ${x('Vertrag zur Auftragsverarbeitung','https://legal.mistral.ai/terms/data-processing-addendum/')} gehört zu den Bedingungen.`],TEST]},
'innogpt':{q:[['innoGPT: Preise und Test','https://www.innogpt.de/at/preis'],['innoGPT: KI für kleine Firmen','https://www.innogpt.de/at/ki-fuer-kmu']],s:[
 ['Test starten','Sieben Tage sind gratis, ohne Zahlungsdaten. Im Test laufen nur die Standard-Modelle.'],
 ['Team einladen','Die Einrichtung dauert laut Anbieter wenige Minuten. Eine kurze Schulung für Ihr Team bietet innoGPT mit an.'],
 ['Datenschutz klären','Lassen Sie sich den Vertrag zur Auftragsverarbeitung schicken und stellen Sie die Löschfristen ein.'],TEST]},
'innogpt-203':{q:[['innoGPT: Preise und Test','https://www.innogpt.de/at/preis']],s:[
 ['Lizenz anfragen','Fragen Sie nach der Lizenz für Berufe mit Schweigepflicht. Der Modus nach § 203 wird auf Anfrage eingeschaltet.'],
 ['Nur mit Beispielen testen','Der Gratis-Test erfüllt § 203 noch nicht. Verwenden Sie erfundene Fälle, keine echten.'],
 ['Verträge abschließen','Sie brauchen zwei Dinge schriftlich: die Verpflichtung zur Verschwiegenheit und den Vertrag zur Auftragsverarbeitung. In Österreich vorher bei Ihrer Kammer nachfragen.'],TEST]},
'meingpt':{q:[['meinGPT: Preise und Test','https://meingpt.com/preise'],['meinGPT: Sicherheit','https://meingpt.com/security']],s:[
 ['Test starten','14 Tage sind gratis für bis zu fünf Personen, mit 10 € KI-Budget.'],
 ['Team einladen','Laden Sie Ihre Leute ein und legen Sie fest, welche Modelle sie nutzen dürfen.'],
 ['Datenschutz klären','Der Vertrag zur Auftragsverarbeitung ist laut Anbieter enthalten. Lassen Sie ihn sich vor dem ersten Einsatz mit Kundendaten schicken.'],TEST]}};
START.copilot=START['copilot-paket'];
export const anleitung=id=>START[id];
export const schritte=id=>{const s=START[id];return s?`<ol class="weg">${s.s.map(([t,p])=>`<li><b>${t}</b><p>${p}</p></li>`).join('')}</ol>`:''};
