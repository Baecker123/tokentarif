// KI-Finder: Fragen, Regeln und Anzeige. Die Regeln stehen offen in /so-rechnen-wir/.
import {figur} from './koala.js';
import {BRANCHEN} from './branchen.js';
import {LIM} from './limits.js';
import {kauf,SEITE} from './kauf.js';
import {schritte,anleitung} from './starten.js';
export const OFFICE=[['ms','Microsoft 365'],['google','Google Workspace'],['andere','Etwas anderes']];
export const DATEN=[['allgemein','Nur Allgemeines'],['kunden','Auch Kundendaten'],['heikel','Besonders heikle Daten']];
// Welcher Microsoft-Tarif ist da? Davon hängt ab, was Copilot wirklich extra kostet. Preise in preise.json unter m365.
export const MTARIF=[['weiss','Weiß ich nicht'],['basic','Business Basic'],['standard','Business Standard'],['premium','Business Premium'],['enterprise','Enterprise']];
export const OFT=[['selten','Ab und zu'],['taeglich','Jeden Tag']];
export const branche=id=>BRANCHEN.find(b=>b.id===id)||BRANCHEN.at(-1);
// Vorauswahl einer Branche: typische Aufgaben und üblicher Datenschutzbedarf
export const start=(b='andere')=>({b,w:branche(b).tasks.filter(t=>t[5]).map(t=>t[0]),o:'ms',m:'weiss',h:'taeglich',n:5,d:branche(b).d});
// Copilot für tägliche Arbeit: Paket mit Microsoft 365, bei Enterprise-Tarifen als Zusatz. extra = Aufpreis je Person und Monat
export function copilot(S,A){const p=A.find(a=>a.id==='copilot-paket'),M=A.m365;if(S.m==='enterprise'){const e=A.find(a=>a.id==='copilot-enterprise');return{a:e,extra:e.stufen[0][1],kurz:'Copilot als Zusatz'}}
  const pr=S.m==='premium',a=pr?{...p,name:'Microsoft 365 Business Premium mit Copilot',stufen:[[300,M.premiumPaket[0],0]]}:p,alt=(M[S.m]||M.standard)[0];return{a,bisher:alt,extra:a.stufen[0][1]-alt,bekannt:!!M[S.m],kurz:(pr?'Business Premium':'Business Standard')+' mit Copilot'}}
const inE=(v,w,k)=>w==='$'?v/k:v,maxi=a=>a.stufen.at(-1)[0];
export function monat(a,n,k,m=0){let v=0,p=0;for(const s of a.stufen){const z=Math.min(n,s[0])-v;if(z<=0)break;p+=z*s[m?2:1];v+=z}return inE(p,a.waehrung,k)}
// Reine Entscheidung ohne Anzeige, damit sie sich prüfen lässt
export function empfehlung(S,A,k){
  const B=branche(S.b),T=B.tasks.filter(t=>S.w.includes(t[0])),n=S.n,id=x=>A.find(a=>a.id===x),geht=a=>a.vergleich&&!a.vertrag&&a.min<=n&&maxi(a)>=n&&!a.ms&&a.id!=='gemini',bill=f=>A.filter(a=>geht(a)&&f(a)).sort((x,y)=>monat(x,n,k)-monat(y,n,k));
  const eu=bill(a=>a.eu&&a.multi),euAlle=bill(a=>a.eu),alle=bill(()=>true),ms=S.o==='ms',go=S.o==='google',geheim=S.d==='heikel'&&B.g,tief=!geheim&&T.some(t=>t[4]==='t');
  if(T.length&&T.every(t=>t[4]==='s'))return{art:'spezial'};
  const oft=S.h!=='selten';
  if(n>300&&(oft||S.d==='heikel'||tief))return{art:'gross'};
  // Gesetzliche Schweigepflicht: für tägliche Arbeit ein Anbieter mit eigenem Modus dafür
  if(geheim&&oft){const x=id('innogpt-203');if(x&&maxi(x)>=n)return{art:'eu',a:x,geheim:1,modus:1,alt:eu.filter(a=>a.tool!==x.tool).slice(0,2)}}
  const basis=()=>{
    if(ms)return oft||tief?{art:'copilot',...copilot(S,A),alt:euAlle.slice(0,2)}:{art:'chat',alt:[id('copilot-paket'),euAlle[0]]};
    if(go)return oft?{art:'workspace',a:id('gemini'),alt:euAlle.slice(0,2)}:{art:'gemini',alt:[id('gemini'),euAlle[0]]};
    if(!oft&&S.d==='allgemein')return{art:'frei',alt:alle.slice(0,2)};
    const L=S.d==='allgemein'?alle:euAlle;return L.length?{art:S.d==='allgemein'?'preis':'eu',a:L[0],alt:L.slice(1,3)}:{art:'gross'}};
  if(geheim){const r=basis();return r.art==='gross'?r:{...r,geheim:1,alt:eu.slice(0,2)}}
  if(S.d==='heikel')return eu.length?{art:'eu',a:eu[0],alt:eu.slice(1,3)}:{art:'gross'};
  return basis()}
const N='\u00a0',eur=v=>v.toLocaleString('de-DE',{minimumFractionDigits:v<100?2:0,maximumFractionDigits:v<100?2:0})+N+'€',name=a=>a.name||(a.tool+' '+a.tarif).trim();
// Kurzfassung für Tabellen: [Name, Preis]
export function kurz(S,A,k){const r=empfehlung(S,A,k);return r.art==='chat'?['Copilot Chat','0'+N+'€ extra']:r.art==='gemini'?['Gemini in Workspace','0'+N+'€ extra']:r.art==='frei'?['ChatGPT gratis','0'+N+'€']:r.a?[name(r.a),eur(monat(r.a,S.n,k))]:['Firmenangebot einholen','auf Anfrage']}
export function vorlagen(S){const B=branche(S.b),gh=B.g&&S.d==='heikel',P=B.tasks.filter(z=>S.w.includes(z[0])&&z[3]&&!(gh&&z[4]==='g'));return P.length?`<h3>Gleich ausprobieren</h3><p class="small">Fertige Aufträge für die KI. Kopieren, Klammern ersetzen, Ergebnis prüfen.</p><div class="dreier">${P.slice(0,3).map(z=>`<div class="auftrag"><b>${z[1]}</b><p>${z[3]}</p><button type="button" class="kopie">Text kopieren</button></div>`).join('')}</div>`:''}
// Zweite Reihe unter Fragen und Empfehlung: Gratis-Grenzen und Alternativen
export function mehr(S,A,k,basis){const r=empfehlung(S,A,k),n=S.n,a=r.a,leute=n===1?'eine Person':n+' Personen',seite=x=>basis+'/kosten/'+SEITE[x.tool]+'/',tool=a?a.tool:({chat:'Microsoft Copilot',gemini:'Google Gemini',frei:'ChatGPT'})[r.art],lim=LIM[tool];
  return lim?`<div class="split" style="margin:0"><div><h3>Wie viel ist bei ${tool} gratis?</h3><div class="auftrag"><b>Gratis</b><p>${lim.frei}</p></div><div class="auftrag"><b>Bezahlt</b><p>${lim.voll}</p></div><p style="margin-top:12px"><a href="${basis}/gratis/">Alle Gratis-Grenzen vergleichen</a></p></div><div>${r.alt?.filter(Boolean).length?`<h3>${r.geheim?'Anbieter mit Daten in der EU, die Sie dazu fragen können':'Wenn das nicht passt'}</h3><ul class="bars">${r.alt.filter(Boolean).map(x=>`<li><span><b><a href="${seite(x)}">${name(x)}</a></b></span><b class="num">${eur(monat(x,n,k))}</b><span class="n">${x.euText}. ${x.hinweis}.<br>${kauf(x.id,x.tool,'Zum Anbieter','kauf')}</span></li>`).join('')}</ul><p class="small">Im Monat für ${leute} bei jährlicher Zahlung.</p>`:''}</div></div>`:''}
export function ergebnis(S,A,k,basis,hier){
  const B=branche(S.b),r=empfehlung(S,A,k),n=S.n,a=r.a,test=Math.min(n,Math.max(a?.min||1,Math.min(5,Math.ceil(n/3)))),cp=r.art==='copilot',gn=v=>eur(v*n),T=B.tasks.filter(t=>S.w.includes(t[0])),spez=T.filter(t=>t[4]==='s'),leute=n===1?'eine Person':n+' Personen';
  let t,b,u,g=[];const seite=x=>basis+'/kosten/'+SEITE[x.tool]+'/';
  if(r.art==='spezial'){t='Hier brauchen Sie Spezialsoftware';b='';u='Diese Aufgabe erledigt kein normales KI-Abo. Spezialanbieter vergleichen wir noch nicht. Wählen Sie links Büroaufgaben dazu, dann finden wir die passende KI dafür.'}
  else if(r.art==='gross'){t='Holen Sie ein Firmenangebot ein';b='';u='In dieser Größe lohnt sich ein verhandelter Vertrag. Starten Sie trotzdem mit einer kleinen Testgruppe.'}
  else if(r.art==='chat'){t='Starten Sie mit Copilot Chat';b='0'+N+'€ extra';u='Er steckt schon in den meisten Firmentarifen von Microsoft 365. Für gelegentliche Fragen reicht das.';g=['Kein neuer Vertrag und keine neuen Zugänge','Bei hoher Auslastung kann der Zugang zeitweise gesperrt sein','Wer täglich damit arbeitet, braucht eher ein Paket mit Copilot']}
  else if(r.art==='gemini'){t='Starten Sie mit Gemini in Workspace';b='0'+N+'€ extra';u='Gemini ist in den Firmentarifen von Google Workspace schon enthalten. Für gelegentliche Fragen reicht das.';g=['Kein neuer Vertrag und keine neuen Zugänge','Der Umfang hängt von Ihrem Workspace-Tarif ab','Ein zweites KI-Abo brauchen Sie erst, wenn Ihnen etwas Konkretes fehlt']}
  else if(r.art==='frei'){t='Starten Sie mit ChatGPT gratis';b='0'+N+'€';u='Für gelegentliche, allgemeine Aufgaben brauchen Sie noch kein Abo.';g=['Nur Texte ohne Kundendaten und ohne Firmengeheimnisse','Schalten Sie in den Einstellungen das Training mit Ihren Eingaben ab','Wer täglich damit arbeitet oder Kundendaten braucht, nimmt einen Firmentarif']}
  else if(cp){t=S.m==='enterprise'?'Nehmen Sie Copilot als Zusatz':(r.bekannt?'Wechseln Sie auf ':'Nehmen Sie ')+r.kurz;b=gn(r.bekannt||S.m==='enterprise'?r.extra:a.stufen[0][1]);
    u=S.m==='enterprise'?`im Monat für ${leute}, zusätzlich zu Ihrem Enterprise-Tarif.`:r.bekannt?`mehr im Monat für ${leute}. Sie zahlen dann ${eur(a.stufen[0][1])} statt ${eur(r.bisher)} je Person, Microsoft 365 ist enthalten.`:`im Monat für ${leute} bei jährlicher Zahlung. Microsoft 365 ist darin schon enthalten. Haben Sie heute Business Standard, sind es nur ${gn(r.extra)} mehr.`;
    g=['Arbeitet in Word, Excel, Outlook und Teams mit Ihren Mails und Dateien',S.m==='enterprise'?'Der günstigere Tarif Copilot Business gilt nur für Business-Tarife bis 300 Nutzer':`Günstiger als Copilot einzeln dazuzukaufen (${eur(A.find(x=>x.id==='copilot').stufen[0][1])} je Person)`,'Nur für Personen, die täglich damit arbeiten. Den anderen reicht Copilot Chat']}
  else{t=r.art==='workspace'?'Nehmen Sie Workspace Business Standard':'Nehmen Sie '+name(a);b=eur(monat(a,n,k));u=`im Monat für ${leute} bei jährlicher Zahlung.`;
    g=r.art==='workspace'?['Haben Sie diesen Tarif schon, zahlen Sie nichts extra','E-Mail und Office-Programme sind im Preis enthalten','Im kleineren Tarif Business Starter ist Gemini stärker eingeschränkt']:r.art==='eu'?[a.euText,a.multi?'Modelle mehrerer Anbieter in einem Zugang':a.hinweis,'Günstigstes Abo, das Ihre Angaben erfüllt']:['Kein verglichenes Team-Abo ist günstiger',a.hinweis,'Geben Sie hier keine Kundendaten ein, bevor der Datenschutz geklärt ist']}
  if(r.modus)g=['Eigene Lizenz für Berufe mit Schweigepflicht nach § 203 StGB. Bei 1 bis 20 Lizenzen zahlen Sie jährlich im Voraus',a.euText,'In Österreich vorab klären, ob der Vertrag auch Ihr Berufsrecht abdeckt'];
  else if(r.art==='chat'&&T.some(z=>z[4]==='b'))g[2]='Soll die KI Besprechungen in Teams selbst mitschreiben, brauchen Sie ein Paket mit Copilot';
  if(r.geheim&&!r.modus)g=[`Zuerst nur Texte ohne ${B.wer} und ohne erkennbaren Fall`,...(a?[a.euText,a.hinweis]:[g[0]]),'Fragen Sie den Hersteller Ihrer Fachsoftware, ob dort schon KI eingebaut ist'];
  const min=a?Math.ceil((cp?r.extra:monat(a,n,k)/n)/40*60):0,hin=r.art==='spezial'?'':r.geheim?`<p class="tipp"><b>${B.wer} erst mit Vertrag:</b> Der Anbieter muss sich schriftlich zur Verschwiegenheit verpflichten, dazu kommt ein Vertrag zur Auftragsverarbeitung. Ein Server in der EU allein genügt nicht.</p>`:S.d==='heikel'?'<p class="tipp"><b>Vorher klären:</b> Für besonders heikle Daten brauchen Sie eine Rechtsgrundlage und einen Vertrag zur Auftragsverarbeitung. Holen Sie dafür Rat zum Datenschutz ein.</p>':S.d==='kunden'?`<p class="tipp"><b>Vorher klären:</b> Für ${B.wer} brauchen Sie einen Vertrag zur Auftragsverarbeitung. Darin verspricht der Anbieter, Ihre Daten zu schützen und nur für Sie zu verarbeiten. Wo Sie ihn finden, steht unten bei Schritt 3.</p>`:'';
  return`<div class="guck hut" aria-hidden="true"><svg viewBox="-8 -20 116 97">${figur(b.startsWith('0')?'wach':'zwinker',B.koala)}</svg></div><div class="win urteil"><p>${S.bsp?`Beispiel für einen Betrieb mit ${leute}`:S.b==='andere'?'Unsere Empfehlung':'Unsere Empfehlung für '+B.fuer}</p><h2>${t}</h2>${b?`<b class="big num">${b}</b>`:''}<p>${u}</p>${a?kauf(a.id,a.tool,(r.art==='workspace'?'Google Workspace':cp?'Microsoft 365 mit Copilot':a.tool)+' unverbindlich ansehen'):r.art==='chat'?kauf('copilot-chat','Microsoft Copilot','Copilot Chat öffnen'):r.art==='gemini'?kauf('gemini','Google Gemini','Gemini bei Google ansehen'):r.art==='frei'?kauf('chatgpt-gratis','ChatGPT','ChatGPT gratis öffnen'):''}${g.length?`<ul class="punkte">${g.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${a?`<ul>${r.modus?'<li><span>7-Tage-Test</span><b>nur ohne geschützte Daten</b></li>':cp?(S.m==='enterprise'?'':'<li><span>Vorher testen</span><b>1 Monat gratis</b></li>'):`<li><span>Test mit ${test===1?'einer Person':test+' Personen'}, monatlich bezahlt</span><b>${eur(monat(a,test,k,1))} im Monat</b></li>`}<li><span>Rechnet sich ab</span><b>${min} Minuten je Person im Monat</b></li></ul><p class="small" style="margin-top:8px">Eingesparte Arbeitszeit bei angenommenen 40 € je Stunde.</p>`:''}${hin}${spez.length&&r.art!=='spezial'?`<p class="tipp"><b>${spez.map(z=>z[1]).join(', ')}:</b> Dafür brauchen Sie eigene Spezialsoftware. Diese vergleichen wir noch nicht.</p>`:''}</div>
<div class="acts">${S.b!=='andere'?S.b===hier?'<a class="btn gelb" href="#aufgaben">Alle Vorlagen ansehen</a>':`<a class="btn gelb" href="${basis}/branchen/${S.b}/">Mehr für Ihre Branche</a>`:a?`<a class="btn gelb" href="${seite(a)}">Alles zu ${a.tool}</a>`:r.art==='chat'?`<a class="btn gelb" href="${basis}/kosten/microsoft-copilot/">Alles zu Copilot</a>`:r.art==='gemini'?`<a class="btn gelb" href="${basis}/kosten/google-gemini/">Alles zu Gemini</a>`:''}<button class="btn" type="button" id="fi-link">Link zum Teilen kopieren</button></div>`}
// Dritte Reihe: vier Schritte vom Tarif bis zum ersten Test
export function los(S,A,k){const r=empfehlung(S,A,k),id=r.modus?'innogpt-203':({chat:'copilot-chat',gemini:'gemini',frei:'chatgpt-gratis',workspace:'gemini'})[r.art]||r.a?.id,w=id==='copilot-enterprise'?'copilot-paket':id;return anleitung(w)?`<h3>So starten Sie</h3>${schritte(w)}<p class="small">Nachgelesen bei: ${anleitung(w).q.map(([t,h])=>`<a href="${h}" rel="noopener">${t}</a>`).join(', ')}</p>`:''}
const kn=(k,v,t,an)=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${an}">${t}</button>`;
const aufgaben=S=>branche(S.b).tasks.map(z=>kn('w',z[0],z[1],S.w.includes(z[0]))).join('');
export const finder=(A,k,basis,b='andere')=>{const S={...start(b),bsp:b==='andere'?1:0};return`<div class="werkzeug" id="finder" data-start="${b}"><div class="form"><div><label class="lab" for="fi-b"><span class="schritt">1</span>In welcher Branche arbeiten Sie?</label><select class="f gross-wahl" id="fi-b">${b==='andere'?'<option value="">Bitte wählen</option>':''}${BRANCHEN.map(x=>`<option value="${x.id}"${x.id===b&&b!=='andere'?' selected':''}>${x.name}</option>`).join('')}</select></div>
<fieldset><legend><span class="schritt">2</span>Wobei soll KI helfen?</legend><div class="pills" id="fi-w">${aufgaben(S)}</div><p class="hint">Typische Aufgaben sind schon angehakt. Ändern Sie, was nicht passt.</p></fieldset>
<fieldset><legend><span class="schritt">3</span>Womit arbeiten Sie im Büro?</legend><div class="pills">${OFFICE.map(z=>kn('o',z[0],z[1],S.o===z[0])).join('')}</div><div id="fi-m" class="unter"><p class="lab">Welcher Microsoft-Tarif?</p><div class="pills">${MTARIF.map(z=>kn('m',z[0],z[1],S.m===z[0])).join('')}</div></div></fieldset>
<fieldset><legend><span class="schritt">4</span>Welche Daten sieht die KI?</legend><div class="pills">${DATEN.map(z=>kn('d',z[0],z[1],S.d===z[0])).join('')}</div><p class="hint">Heikel sind zum Beispiel Gesundheitsdaten, Mandantenakten und Personalakten.</p></fieldset>
<fieldset><legend><span class="schritt">5</span>Wie oft arbeitet jemand damit?</legend><div class="pills">${OFT.map(z=>kn('h',z[0],z[1],S.h===z[0])).join('')}</div></fieldset>
<div style="margin-top:22px"><label class="lab" for="fi-n"><span class="schritt">6</span>Wie viele Personen sollen KI nutzen?</label><input class="f num" id="fi-n" inputmode="numeric" autocomplete="off" value="${S.n}" style="max-width:180px"></div>
<a class="peek" href="#fi-erg"><span>Empfehlung ist fertig</span><span>Ansehen</span></a></div><div class="res" id="fi-erg" aria-live="polite">${ergebnis(S,A,k,basis,b)}</div><div class="alts" id="fi-los">${los(S,A,k)}</div><div class="alts" id="fi-mehr">${mehr(S,A,k,basis)}</div>${b==='andere'?`<div class="alts" id="fi-vor">${vorlagen(S)}</div>`:''}</div>`};
if(typeof document!=='undefined'){
  const kopier=async(b,t)=>{const alt=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Kopiert'}catch{b.textContent='Bitte von Hand kopieren'}setTimeout(()=>b.textContent=alt,1800)};
  document.addEventListener('click',e=>{const b=e.target.closest('.kopie');if(b)kopier(b,b.previousElementSibling.textContent)});
  if(document.getElementById('finder'))(async()=>{
  const D=await fetch(new URL('preise.json',import.meta.url),{cache:'no-cache'}).then(r=>r.json()).then(d=>{d.abos.m365=d.m365;return d}),basis=new URL('.',import.meta.url).pathname.replace(/\/$/,''),$=i=>document.getElementById(i),F=$('finder'),E=$('fi-erg'),I=$('fi-n'),W=$('fi-b'),q=new URLSearchParams(location.search),S={...start(F.dataset.start),bsp:F.dataset.start==='andere'&&!q.has('b')?1:0};
  const gibts=(L,v)=>L.some(z=>z[0]===v);
  if(BRANCHEN.some(b=>b.id===q.get('b')))Object.assign(S,start(q.get('b')));
  if(q.has('w')){const w=q.get('w').split('.').filter(x=>gibts(branche(S.b).tasks,x));if(w.length)S.w=w}
  if(gibts(OFFICE,q.get('o')))S.o=q.get('o');if(gibts(MTARIF,q.get('m')))S.m=q.get('m');if(gibts(DATEN,q.get('d')))S.d=q.get('d');if(gibts(OFT,q.get('h')))S.h=q.get('h');if(q.has('n'))S.n=Math.min(100000,Math.max(1,parseInt(q.get('n'))||5));I.value=S.n;
  const zeig=neu=>{if(neu){$('fi-w').innerHTML=aufgaben(S);if(q.has('b')||W.value||S.b!=='andere')W.value=S.b}F.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==='w'?S.w.includes(b.dataset.v):S[b.dataset.k]===b.dataset.v));E.innerHTML=ergebnis(S,D.abos,D.kurs,basis,F.dataset.start);$('fi-m').hidden=S.o!=='ms'||S.h==='selten';const G=$('fi-los');G.innerHTML=los(S,D.abos,D.kurs);G.hidden=!G.innerHTML;const M=$('fi-mehr');M.innerHTML=mehr(S,D.abos,D.kurs,basis);M.hidden=!M.innerHTML;const V=$('fi-vor');if(V){V.innerHTML=vorlagen(S);V.hidden=!V.innerHTML}};
  W.addEventListener('change',()=>{const{b,w,d}=start(W.value||'andere');Object.assign(S,{b,w,d,bsp:0});zeig(1)});
  F.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;if(k)S.bsp=0;
    if(k==='w'){S.w=S.w.includes(v)?S.w.filter(x=>x!==v):[...S.w,v];if(!S.w.length)S.w=[v];zeig()}else if(k){S[k]=v;zeig()}
    else if(b.id==='fi-link')kopier(b,`${location.origin}${basis}/ki-finder/?b=${S.b}&w=${S.w.join('.')}&o=${S.o}&m=${S.m}&d=${S.d}&h=${S.h}&n=${S.n}`)});
  I.addEventListener('input',()=>{const v=+I.value.replace(/\D/g,'');if(!v)return;S.n=Math.min(100000,v);S.bsp=0;zeig()});I.addEventListener('blur',()=>{I.value=S.n});zeig(1);
  const c=$('w-check'),f=$('w-finder');
  if(c){const w=an=>{document.body.classList.toggle('sucht',an);c.setAttribute('aria-pressed',!an);f.setAttribute('aria-pressed',an);F.hidden=!an;$('check').hidden=an;const t=document.querySelector('.held h1');if(t)t.textContent=an?'Welche KI passt zu Ihrer Firma?':'Zahlt Ihre Firma zu viel für KI?'};c.onclick=()=>w(false);f.onclick=()=>w(true);
    const hash=()=>location.hash==='#ki-finder'&&(w(true),$('kostencheck').scrollIntoView());hash();addEventListener('hashchange',hash);
    $('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.nextElementSibling)w(true)})}
})()}
