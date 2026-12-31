// KI-Finder: Fragen, Regeln und Anzeige. Die Regeln stehen offen in /so-rechnen-wir/.
import {figur} from './koala.js';
export const ZWECK=[
['mails','E-Mails und Texte','Formuliere aus diesen Stichworten eine freundliche Antwort an einen Kunden, höchstens 120 Wörter: [Stichworte einfügen]'],
['angebot','Angebote und Berichte','Mach aus diesen Notizen einen gegliederten Entwurf für ein Angebot. Frag nach, wenn Angaben fehlen: [Notizen einfügen]'],
['protokoll','Besprechungen zusammenfassen','Fasse diese Mitschrift zusammen: Entscheidungen, offene Punkte und wer was bis wann macht: [Mitschrift einfügen]'],
['excel','Excel und Zahlen','Erkläre mir Schritt für Schritt eine Excel-Formel, die offene Rechnungen älter als 30 Tage summiert. Spalte A ist das Datum, B der Betrag, C der Status.'],
['recherche','Recherche','Vergleiche drei Möglichkeiten für [Thema] in einer Tabelle und nenne zu jeder Angabe die Quelle.'],
['werbung','Werbung und Social Media','Schreib drei kurze Beiträge über [Angebot] für unsere Kunden in [Region]. Sachlich und ohne Übertreibung.'],
['akten','Eigene Dateien durchsuchen','Welche Fristen und Pflichten stehen in diesem Dokument? Nenne jeweils die Seite. [Datei anhängen]'],
['telefon','Telefon und Website-Chat','']];
export const OFFICE=[['ms','Microsoft 365'],['google','Google Workspace'],['andere','Etwas anderes']];
export const DATEN=[['allgemein','Nur Allgemeines'],['kunden','Auch Kundendaten'],['heikel','Besonders heikle Daten']];
export const START={w:['mails'],o:'ms',n:5,d:'kunden'};
const inE=(v,w,k)=>w==='$'?v/k:v,maxi=a=>a.stufen.at(-1)[0];
export function monat(a,n,k,m=0){let v=0,p=0;for(const s of a.stufen){const z=Math.min(n,s[0])-v;if(z<=0)break;p+=z*s[m?2:1];v+=z}return inE(p,a.waehrung,k)}
// Reine Entscheidung ohne Anzeige, damit sie sich prüfen lässt
export function empfehlung(S,A,k){
  const id=x=>A.find(a=>a.id===x),n=S.n,geht=a=>a.vergleich&&!a.vertrag&&a.min<=n&&maxi(a)>=n&&!a.ms&&a.id!=='gemini',bill=f=>A.filter(a=>geht(a)&&f(a)).sort((x,y)=>monat(x,n,k)-monat(y,n,k));
  const eu=bill(a=>a.eu&&a.multi),euAlle=bill(a=>a.eu),alle=bill(()=>true),ms=S.o==='ms',go=S.o==='google',tief=S.w.includes('protokoll')||S.w.includes('akten');
  if(S.w.length===1&&S.w[0]==='telefon')return{art:'spezial'};
  if(n>300&&(S.d==='heikel'||!(go||ms&&!tief)))return{art:'gross'};
  if(S.d==='heikel')return eu.length?{art:'eu',a:eu[0],alt:eu.slice(1,3)}:{art:'gross'};
  if(ms)return tief?{art:'copilot',a:id('copilot'),alt:euAlle.slice(0,2)}:{art:'chat',alt:[id('copilot'),euAlle[0]]};
  if(go)return{art:'gemini',alt:euAlle.slice(0,2)};
  const L=S.d==='kunden'?euAlle:alle;return L.length?{art:S.d==='kunden'?'eu':'preis',a:L[0],alt:L.slice(1,3)}:{art:'gross'}}
const N='\u00a0',eur=v=>v.toLocaleString('de-DE',{minimumFractionDigits:v<100?2:0,maximumFractionDigits:v<100?2:0})+N+'€',name=a=>(a.tool+' '+a.tarif).trim();
export function ergebnis(S,A,k,basis){
  const r=empfehlung(S,A,k),n=S.n,a=r.a,test=Math.min(n,Math.max(a?.min||1,Math.min(5,Math.ceil(n/3)))),tel=S.w.includes('telefon');
  let t,b,u,g=[];
  const seite=x=>basis+'/kosten/'+({'ChatGPT':'chatgpt','Microsoft Copilot':'microsoft-copilot','Google Gemini':'google-gemini','Claude':'claude','Langdock':'langdock','Mistral Vibe':'mistral-vibe','innoGPT':'innogpt','meinGPT':'meingpt'})[x.tool]+'/';
  if(r.art==='spezial'){t='Hier brauchen Sie Spezialsoftware';b='';u='Ein normales KI-Abo nimmt keine Anrufe an und beantwortet keinen Chat auf Ihrer Website. Diese Anbieter vergleichen wir noch nicht. Haben Sie daneben Büroarbeit, wählen Sie sie links dazu.'}
  else if(r.art==='gross'){t='Holen Sie ein Firmenangebot ein';b='';u='In dieser Größe lohnt sich ein verhandelter Vertrag. Starten Sie trotzdem mit einer kleinen Testgruppe.'}
  else if(r.art==='chat'){t='Starten Sie mit Copilot Chat';b='0'+N+'€ extra';u='Er steckt schon in den meisten Firmentarifen von Microsoft 365.';g=['Kein neuer Vertrag und keine neuen Zugänge','Für Texte, Fragen und hochgeladene Dateien reicht das zum Start','Erst wenn jemand an Grenzen stößt, kaufen Sie für diese Person Copilot Business dazu']}
  else if(r.art==='gemini'){t='Starten Sie mit Gemini in Workspace';b='0'+N+'€ extra';u='Gemini ist in den Firmentarifen von Google Workspace schon enthalten.';g=['Kein neuer Vertrag und keine neuen Zugänge','Der Umfang hängt von Ihrem Workspace-Tarif ab','Ein zweites KI-Abo brauchen Sie erst, wenn Ihnen etwas Konkretes fehlt']}
  else{const m=monat(a,n,k);t='Testen Sie '+name(a);b=eur(m);u=`im Monat für ${n===1?'eine Person':n+' Personen'} bei jährlicher Zahlung.`;
    g=r.art==='copilot'?['Arbeitet mit den Mails, Dateien und Besprechungen, auf die jemand Zugriff hat','Ihre Microsoft-365-Lizenz brauchen Sie weiterhin','Für alle anderen Personen reicht zuerst Copilot Chat ohne Aufpreis']:r.art==='eu'?[a.euText,a.multi?'Modelle mehrerer Anbieter in einem Zugang':a.hinweis,'Günstigstes Abo, das Ihre Angaben erfüllt']:['Günstigstes Team-Abo ohne besondere Anforderungen',a.hinweis,'Geben Sie hier keine Kundendaten ein, bevor der Datenschutz geklärt ist']}
  const min=a?Math.ceil(monat(a,n,k)/n/40*60):0,P=ZWECK.filter(z=>S.w.includes(z[0])&&z[2]).slice(0,3);
  return`<div class="guck" aria-hidden="true"><svg viewBox="-8 14 116 63">${figur(b.startsWith('0')?'wach':'zwinker')}</svg></div><div class="win urteil"><p>Unsere Empfehlung</p><h2>${t}</h2>${b?`<b class="big num">${b}</b>`:''}<p>${u}</p>${g.length?`<ul class="punkte">${g.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${a?`<ul><li><span>Test mit ${test===1?'einer Person':test+' Personen'}, monatlich bezahlt</span><b>${eur(monat(a,test,k,1))} im Monat</b></li><li><span>Rechnet sich ab</span><b>${min} Minuten je Person im Monat</b></li></ul><p class="small" style="margin-top:8px">Eingesparte Arbeitszeit bei angenommenen 40 € je Stunde.</p>`:''}${S.d==='heikel'&&r.art!=='spezial'?'<p class="tipp"><b>Vorher klären:</b> Bei Gesundheitsdaten, Mandantenakten oder Personalakten holen Sie zuerst Rat zum Datenschutz und zu Ihrer Schweigepflicht ein. Ein Server in der EU allein genügt nicht.</p>':S.d==='kunden'&&r.art!=='spezial'?'<p class="tipp"><b>Vorher klären:</b> Für Kundendaten brauchen Sie einen Vertrag zur Auftragsverarbeitung. Private Gratis-Zugänge sind dafür ungeeignet.</p>':''}${tel&&r.art!=='spezial'?'<p class="tipp"><b>Telefon und Website-Chat</b> brauchen eigene Spezialsoftware. Diese vergleichen wir noch nicht.</p>':''}</div>
${P.length?`<h3 style="margin-top:26px">Gleich ausprobieren</h3>${P.map(z=>`<div class="auftrag"><b>${z[1]}</b><p>${z[2]}</p><button type="button" class="kopie">Text kopieren</button></div>`).join('')}`:''}
${r.alt?.filter(Boolean).length?`<h3 style="margin-top:26px">Wenn das nicht passt</h3><ul class="bars">${r.alt.filter(Boolean).map(x=>`<li><span><b><a href="${seite(x)}">${name(x)}</a></b></span><b class="num">${eur(monat(x,n,k))}</b><span class="n">${x.euText}. ${x.hinweis}.</span></li>`).join('')}</ul><p class="small">Im Monat für ${n===1?'eine Person':n+' Personen'} bei jährlicher Zahlung.</p>`:''}
<div class="acts">${a?`<a class="btn gelb" href="${seite(a)}">Alles zu ${a.tool}</a>`:r.art==='chat'?`<a class="btn gelb" href="${basis}/kosten/microsoft-copilot/">Alles zu Copilot</a>`:r.art==='gemini'?`<a class="btn gelb" href="${basis}/kosten/google-gemini/">Alles zu Gemini</a>`:''}<button class="btn" type="button" id="fi-link">Link zum Teilen kopieren</button></div>`}
const kn=(k,v,t,an)=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${an}">${t}</button>`;
export const finder=(A,k,basis)=>`<div class="werkzeug" id="finder"><div class="form"><fieldset><legend><span class="schritt">1</span>Wobei soll KI helfen?</legend><div class="pills">${ZWECK.map(z=>kn('w',z[0],z[1],START.w.includes(z[0]))).join('')}</div><p class="hint">Mehrere sind möglich.</p></fieldset>
<fieldset><legend><span class="schritt">2</span>Womit arbeiten Sie im Büro?</legend><div class="pills">${OFFICE.map(z=>kn('o',z[0],z[1],START.o===z[0])).join('')}</div></fieldset>
<fieldset><legend><span class="schritt">3</span>Welche Daten sieht die KI?</legend><div class="pills">${DATEN.map(z=>kn('d',z[0],z[1],START.d===z[0])).join('')}</div><p class="hint">Heikel sind zum Beispiel Gesundheitsdaten, Mandantenakten und Personalakten.</p></fieldset>
<div style="margin-top:22px"><label class="lab" for="fi-n"><span class="schritt">4</span>Wie viele Personen sollen KI nutzen?</label><input class="f num" id="fi-n" inputmode="numeric" autocomplete="off" value="${START.n}" style="max-width:180px"></div>
<a class="peek" href="#fi-erg"><span>Empfehlung ist fertig</span><span>Ansehen</span></a></div><div class="res" id="fi-erg" aria-live="polite">${ergebnis(START,A,k,basis)}</div></div>`;
if(typeof document!=='undefined'&&document.getElementById('finder'))(async()=>{
  const D=await fetch(new URL('preise.json',import.meta.url),{cache:'no-cache'}).then(r=>r.json()),basis=new URL('.',import.meta.url).pathname.replace(/\/$/,''),F=document.getElementById('finder'),E=document.getElementById('fi-erg'),I=document.getElementById('fi-n'),S=structuredClone(START),q=new URLSearchParams(location.search);
  if(q.has('w')){const w=q.get('w').split('.').filter(x=>ZWECK.some(z=>z[0]===x));if(w.length)S.w=w;if(OFFICE.some(z=>z[0]===q.get('o')))S.o=q.get('o');if(DATEN.some(z=>z[0]===q.get('d')))S.d=q.get('d');S.n=Math.min(100000,Math.max(1,parseInt(q.get('n'))||5));I.value=S.n}
  const zeig=()=>{F.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==='w'?S.w.includes(b.dataset.v):S[b.dataset.k]===b.dataset.v));E.innerHTML=ergebnis(S,D.abos,D.kurs,basis)};
  const kopier=async(b,t)=>{const alt=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Kopiert'}catch{b.textContent='Bitte von Hand kopieren'}setTimeout(()=>b.textContent=alt,1800)};
  F.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;
    if(k==='w'){S.w=S.w.includes(v)?S.w.filter(x=>x!==v):[...S.w,v];if(!S.w.length)S.w=[v];zeig()}else if(k){S[k]=v;zeig()}
    else if(b.id==='fi-link')kopier(b,`${location.origin}${basis}/ki-finder/?w=${S.w.join('.')}&o=${S.o}&d=${S.d}&n=${S.n}`);
    else if(b.className==='kopie')kopier(b,b.previousElementSibling.textContent)});
  I.addEventListener('input',()=>{S.n=Math.min(100000,Math.max(1,+I.value.replace(/\D/g,'')||1));zeig()});zeig();
  const c=document.getElementById('w-check'),f=document.getElementById('w-finder');
  if(c){const w=an=>{document.body.classList.toggle('sucht',an);c.setAttribute('aria-pressed',!an);f.setAttribute('aria-pressed',an);document.getElementById('finder').hidden=!an;document.getElementById('check').hidden=an};c.onclick=()=>w(false);f.onclick=()=>w(true);
    const hash=()=>location.hash==='#ki-finder'&&(w(true),document.getElementById('kostencheck').scrollIntoView());hash();addEventListener('hashchange',hash);
    document.getElementById('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.nextElementSibling)w(true)})}
})();
