// Harte Merkmale je Tarif, von Hand auf den Seiten der Anbieter gelesen. Was dort nicht steht, bleibt „nicht angegeben“.
export const MSTAND='2026-12-31';
export const MERK={
'chatgpt-plus':{sso:'Nein',train:'An, bis Sie es abschalten',meet:'Nicht angegeben',test:'Gratis-Zugang'},
'google-aipro':{sso:'Nein',train:'An, bis Sie es abschalten',meet:'Nicht angegeben',test:'Gratis-Zugang'},
'claude-pro':{sso:'Nein',train:'In den Einstellungen wählbar',meet:'Nicht angegeben',test:'Gratis-Zugang'},
'chatgpt':{sso:'Enthalten',train:'Aus',meet:'Aufnahme und Zusammenfassung',test:'Kein Gratis-Test'},
'chatgpt-premium':{sso:'Enthalten',train:'Aus',meet:'Aufnahme und Zusammenfassung',test:'Kein Gratis-Test'},
'copilot':{sso:'Mit Microsoft-Konto',train:'Aus',meet:'In Teams',test:'Nur im Paket: 1 Monat'},
'copilot-paket':{sso:'Mit Microsoft-Konto',train:'Aus',meet:'In Teams',test:'1 Monat'},
'copilot-enterprise':{sso:'Mit Microsoft-Konto',train:'Aus',meet:'In Teams',test:'Beim Anbieter fragen'},
'gemini':{sso:'Mit Google-Konto',train:'Aus',meet:'Nicht angegeben',test:'Workspace-Test für bis zu 10 Personen'},
'gemini-business':{sso:'Nicht angegeben',train:'Aus',meet:'Nicht angegeben',test:'30 Tage, bis 5 Personen'},
'claude':{sso:'Enthalten',train:'Aus',meet:'Nicht angegeben',test:'Kein Gratis-Test'},
'claude-premium':{sso:'Enthalten',train:'Aus',meet:'Nicht angegeben',test:'Kein Gratis-Test'},
'langdock-core':{sso:'Enthalten',train:'Nie',meet:'10 Besprechungen im Monat',test:'7 Tage'},
'langdock-work':{sso:'Enthalten',train:'Nie',meet:'Praktisch unbegrenzt',test:'7 Tage'},
'vibe':{sso:'Erst im Enterprise-Tarif',train:'An, bis ein Admin es abschaltet',meet:'Nicht angegeben',test:'Gratis-Tarif zum Probieren'},
'innogpt':{sso:'Gegen Aufpreis',train:'Nie',meet:'Nicht angegeben',test:'7 Tage'},
'meingpt':{sso:'Enthalten',train:'Nie',meet:'5 Stunden im Monat',test:'14 Tage, bis 5 Personen'}};
// Starkes Alltagsmodell je Tool: damit rechnen wir aus, was die Nutzung an reiner Rechenleistung kostet
export const MODELL={'ChatGPT':'GPT-6.2 Sol','Microsoft Copilot':'GPT-6.2 Sol','Google Gemini':'Gemini 4 Hydrogen','Claude':'Claude Sonnet 5.6','Mistral Vibe':'Mistral 5 Flash'};
