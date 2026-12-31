// Links zum Anbieter, an EINER Stelle. Bekommen wir einen Partnerlink: url ersetzen und partner auf 1 setzen.
// Dann erscheint automatisch „Anzeige“ am Link. Vorher den Text zur Unabhängigkeit auf der Website anpassen.
export const KAUF={
'ChatGPT':{url:'https://chatgpt.com/de-DE/pricing/?type=business',partner:0},
'Microsoft Copilot':{url:'https://www.microsoft.com/de-de/copilot/pricing/business',partner:0},
'Google Gemini':{url:'https://workspace.google.com/intl/de/pricing',partner:0},
'gemini-business':{url:'https://cloud.google.com/gemini-enterprise/business',partner:0},
'gemini-standard':{url:'https://cloud.google.com/gemini-enterprise',partner:0},
'chatgpt-gratis':{url:'https://chatgpt.com/',partner:0},
'chatgpt-enterprise':{url:'https://openai.com/enterprise',partner:0},
'Claude':{url:'https://claude.com/pricing',partner:0},
'claude-enterprise':{url:'https://claude.com/solutions/enterprise',partner:0},
'Langdock':{url:'https://langdock.com/de/pricing',partner:0},
'Mistral Vibe':{url:'https://mistral.ai/pricing',partner:0},
'innoGPT':{url:'https://innogpt.de/preis',partner:0},
'meinGPT':{url:'https://meingpt.com/preise',partner:0}};
export const ziel=(id,tool)=>KAUF[id]||KAUF[tool];
export function kauf(id,tool,text,klasse='btn voll'){const z=ziel(id,tool);return z?`<a class="${klasse}" href="${z.url}" target="_blank" rel="noopener${z.partner?' sponsored':''}" data-kauf="${id}">${text}${z.partner?' (Anzeige)':''} <span aria-hidden="true">↗</span><span class="nurvor"> öffnet neuen Tab</span></a>`:''}
