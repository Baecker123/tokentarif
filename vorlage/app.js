import {koala,figur,reihe} from './koala.js';
import {kauf,SEITE} from './kauf.js';
import {NEED,M365,liste as roh,maxi,name,klasse,jahr,monatText,wirkt,pruefe,satz,mail} from './urteil.js';
import {anleitung} from './starten.js';
(async()=>{
// Stündlich aktualisierte Daten; ohne sie gelten die eingebauten Preise vom 31.12.2026
const live=await fetch(new URL('preise.json',import.meta.url),{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
const dat=d=>new Date(d).toLocaleDateString('de-AT',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Vienna'});
const $=i=>document.getElementById(i),RATE=live?.kurs||1.0585,TPW=1.6,KL=['','Einfach','Solide','Stark','Spitze'];
const now=new Date(),after=now>=new Date(2027,0,1);
// Anbieter: h = Sitz, eu = europäischer Anbieter, u = Preisquelle
const P={
OpenAI:{h:'USA',u:'https://developers.openai.com/api/docs/pricing'},
Anthropic:{h:'USA',via:'über Google Cloud',u:'https://platform.claude.com/docs/en/about-claude/pricing'},
Google:{h:'USA',u:'https://ai.google.dev/gemini-api/docs/pricing'},
Mistral:{h:'Frankreich',eu:1,u:'https://docs.mistral.ai/inference/pricing'},
DeepSeek:{h:'China',u:'https://api-docs.deepseek.com/quick_start/pricing/'},
IONOS:{h:'Deutschland',eu:1,u:'https://cloud.ionos.de/preise'},
STACKIT:{h:'Deutschland',eu:1,u:'https://stackit.com/de/produkte/data-ai/stackit-ai-model-serving'},
Hetzner:{h:'Deutschland',eu:1,u:'https://www.hetzner.com/ai/inference-api/'},
OVHcloud:{h:'Frankreich',eu:1,u:'https://www.ovhcloud.com/en/public-cloud/ai-endpoints/catalog/'},
Scaleway:{h:'Frankreich',eu:1,u:'https://www.scaleway.com/en/pricing/model-as-a-service/'},
SpaceXSI:{h:'USA',u:'https://openrouter.ai/models',s:1},
Moonshot:{h:'China',u:'https://openrouter.ai/models',s:1},
Alibaba:{h:'China',u:'https://openrouter.ai/models',s:1}};
// [Modell, Anbieter, Input, Output, Währung, Klasse, geschätzt, EU (0 nein, 1 immer, 1.1 Aufpreis), Wartrabatt global, Wartrabatt EU, denkt mit]
const O=(live?live.angebote.map(a=>[a.modell,a.anbieter,a.input,a.output,a.waehrung,a.klasse,a.geschaetzt,a.eu,a.rabatt,a.rabattEu,a.denkt]):[
['GPT-6.3 Astra','OpenAI',8,40,'$',4,0,1.1,1,0,1],
['GPT-6.2 Sol','OpenAI',2,10,'$',3,0,1.1,1,1,1],
['GPT-6.1 Terra','OpenAI',1,5,'$',3,0,1.1,1,1,1],
['GPT-6 Luna','OpenAI',.1,.5,'$',1,0,1.1,1,1,1],
['Claude Fable 5.2','Anthropic',8,40,'$',4,0,0,1,0,1],
['Claude Opus 5.6','Anthropic',4,20,'$',4,0,1.1,1,0,1],
['Claude Sonnet 5.6','Anthropic',2,10,'$',4,0,1.1,1,0,1],
['Claude Haiku 5.5','Anthropic',.1,.5,'$',2,0,1.1,1,0,1],
['Gemini 4 Carbon','Google',4,20,'$',4,0,0,0,0,1],
['Gemini 4 Neon','Google',3,15,'$',4,0,0,0,0,1],
['Gemini 4 Hydrogen','Google',1.5,7.5,'$',3,0,1.1,0,0,1],
['Gemini 3.8 Flash','Google',after?1.5:.75,after?7.5:3.75,'$',2,1,1.1,1,0,1],
['Gemini 3.5 Flash-Lite','Google',.3,2.5,'$',1,1,1.1,1,0,1],
['Mistral Large 4','Mistral',.595,1.785,'€',1,0,1.1,1,0,1],
['Mistral 5 Flash','Mistral',.1785,.51,'€',2,0,1.1,1,0,1],
['Mistral 5 Nano','Mistral',.0892,.255,'€',2,0,1.1,1,0,1],
['Mistral Small 4','Mistral',.1275,.51,'€',1,1,1.1,1,0,1],
['DeepSeek V4.1 Flash','DeepSeek',.3,1.2,'$',2,0,0,1,0,1],
['Grok 4.7','SpaceXSI',2,6,'$',2,0,0,0,0,1],
['Kimi K3.1 Pro','Moonshot',2,10,'$',3,0,0,0,0,1],
['Qwen4-Max','Alibaba',1.41,4.24,'$',2,0,0,0,0,1],
['gpt-oss-120b','IONOS',.15,.65,'€',1,1,1,0,0,1],
['Llama 3.3 70B','IONOS',.65,.65,'€',1,1,1,0,0,0],
['Mistral Small 24B','IONOS',.1,.3,'€',1,1,1,0,0,0],
['Qwen3.5-9B','IONOS',.1,.15,'€',1,1,1,0,0,1],
['Qwen3.8-27B','IONOS',.4,2.7,'€',1,1,1,0,0,1],
['Qwen3.5-397B','IONOS',.6,3.6,'€',1,1,1,0,0,1],
['gpt-oss-120b','STACKIT',.45,.65,'€',1,1,1,0,0,1],
['Llama 3.3 70B','STACKIT',.45,.65,'€',1,1,1,0,0,0],
['Qwen3.8-27B','STACKIT',.45,.65,'€',1,1,1,0,0,1],
['GLM 5.3 Flash','Hetzner',.1,.4,'€',1,0,1,0,0,1],
['GLM 5.3','Hetzner',.63,2.52,'€',2,1,1,0,0,1],
['Qwen4-35B','Hetzner',.055,.33,'€',1,0,1,0,0,1],
['gpt-oss-120b','OVHcloud',.08,.4,'€',1,1,1,0,0,1],
['Mistral Small 24B','OVHcloud',.09,.28,'€',1,1,1,0,0,0],
['Qwen3.5-9B','OVHcloud',.1,.15,'€',1,1,1,0,0,1],
['DeepSeek V4.1 Flash','OVHcloud',.27,1.08,'€',2,0,1,0,0,1],
['gpt-oss-120b','Scaleway',.15,.6,'€',1,1,1,1,1,1],
['Llama 3.3 70B','Scaleway',.9,.9,'€',1,1,1,1,1,0],
['Mistral Small 24B','Scaleway',.15,.35,'€',1,1,1,1,1,0],
['Qwen3.8-27B','Scaleway',.6,3.3,'€',1,1,1,1,1,1],
['GLM 5.3','Scaleway',1.8,5.5,'€',2,1,1,1,1,1],
['DeepSeek V4.1 Flash','Scaleway',.6,1.8,'€',2,0,1,1,1,1]
]).map((a,id)=>({id,m:a[0],p:a[1],i:a[2],o:a[3],c:a[4],k:a[5],est:a[6],eu:a[7],b:a[8],be:a[9],t:a[10]}));
// [Name, Menge, Wörter rein, Wörter raus, Denk-Token, Klasse]
const T=[['Support-Mails beantworten',5000,900,180,600,2],['E-Mails und Belege sortieren',20000,300,20,100,1],['Dokumente zusammenfassen',1000,4000,300,600,2],['Texte schreiben',500,300,400,600,2],['Firmenwissen abfragen',8000,2500,250,600,3],['Verträge prüfen',100,8000,900,3000,3]];
const D={task:0,qty:5000,win:900,wout:180,think:600,k:2,eu:0,flex:0,ref:1,q:'',tc:0,te:0,cur:'EUR',sort:'cost',dir:1,all:0,users:20,bill:0,tool:0,abo:'chatgpt',aktiv:14,fest:0,preis:0,multi:0,ms:0,eud:0,bsp:1,verb:0,rabatt:0,abnahme:0,art:0,mehr:0,viel:-1,m:'standard',bis:'',gross:0,rech:0,liste:[],akt:0};
let S={...D};

const n0=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
const eur=v=>v>=100?n0.format(v)+'\u00a0€':v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+'\u00a0€';
const basis=new URL('.',import.meta.url).pathname.replace(/\/$/,'');
const cents=v=>{const c=v*100;return c.toLocaleString('de-DE',{maximumSignificantDigits:2})+' Cent'};
const parse=s=>+String(s).replace(/[^\d]/g,'')||0;
const toE=(v,c)=>c==='$'?v/RATE:v;
const needEU=()=>S.eu>0;
let SK=1;
function cost(o,eu=needEU(),flex=S.flex,out=S.wout){
  const f=(eu&&o.eu>1?o.eu:1)*(flex&&(eu&&o.eu>1?o.be:o.b)?.5:1);
  return S.qty*(S.win*TPW*toE(o.i,o.c)+(out*TPW+(o.t?S.think:0))*toE(o.o,o.c))/1e6*f*SK;
}
const okEU=(o,e)=>e==0||(e==1&&o.eu>0)||(e==2&&P[o.p].eu);
function best(kmin,kmax=4){
  const by={};
  for(const o of O)if(o.k>=kmin&&o.k<=kmax&&okEU(o,S.eu)){const c=cost(o);if(!by[o.m]||c<by[o.m].c)by[o.m]={o,c}}
  return Object.values(by).sort((a,b)=>a.c-b.c);
}
const host=o=>o.p+(needEU()&&P[o.p].via?' '+P[o.p].via:'');
const pills=(id,arr,key)=>{$(id).innerHTML=arr.map((t,i)=>`<button type="button" id="${id}-${i}" aria-pressed="${S[key]==i}">${t}</button>`).join('');[...$(id).children].forEach((b,i)=>b.onclick=()=>{
  if(key==='task'){const t=T[i];Object.assign(S,{task:i,qty:t[1],win:t[2],wout:t[3],think:t[4],k:t[5]})}else S[key]=key==='k'?i+1:i;
  draw()})};
const press=(id,i)=>[...$(id).children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
const row=(name,sub,c,max,cls='',extra='')=>`<li class="${cls}"><span><b>${name}</b> <small>${sub}</small></span><b class="num">${eur(c)}</b><i style="width:${Math.max(.4,c/max*100)}%"></i>${extra}</li>`;
let wachheit=2,tiere=[1,1,0,0,0];
let miene='';
let summary='';
const stand=live?dat(live.geprueft):'31.12.2026';
if(live)$('kurs').textContent=`zum EZB-Kurs vom ${dat(live.kursDatum)} (1 € = ${RATE.toLocaleString('de-DE',{minimumFractionDigits:4})} $)`;

function calc(){
  SK=1;if(S.rech){const v=cost(O[S.ref],false,0)*(1-S.rabatt/100);if(v>0)SK=S.rech/v}
  const L=best(S.k),w=L[0],r=O[S.ref],rc=Math.max(cost(r,false,0)*(1-S.rabatt/100),S.abnahme);
  if(!w){$('winner').innerHTML='<p class="who">Kein Modell erfüllt alle Bedingungen.</p><p>Wählen Sie eine leichtere Aufgabe oder lockern Sie die Vorgabe zur Verarbeitung.</p>';$('list').innerHTML='';$('lh').textContent='';$('peek').textContent='Kein Treffer';summary='';return{w,r,rc}}
  const s=rc-w.c;
  $('winner').innerHTML=`<p>Günstigste passende Option</p><b class="big num">${eur(w.c)}</b><p class="who">${w.o.m} bei ${host(w.o)}</p><p>pro Monat${S.rech?', gerechnet mit Ihrer Rechnung':`, ${cents(w.c/Math.max(1,S.qty))} je Anfrage`}. Klasse ${KL[w.o.k]}${w.o.est?' (geschätzt)':''}.</p><p class="save">${s>.005?`Heute mit ${r.m}: ${eur(rc)}. <b>Sie sparen ${eur(s)} im Monat${rc>0?` (${Math.round(s/rc*100)}\u00a0%)`:''}.</b>`:`Mit ${r.m} zahlen Sie ${eur(rc)}. <b>Sie sind schon günstig unterwegs.</b>`}</p>`;
  const top=L.slice(0,7),inTop=top.some(x=>x.o.m===r.m),max=Math.max(...top.map(x=>x.c),rc);
  $('lh').textContent=`${L.length} passende Modelle`;
  $('list').innerHTML=top.map(x=>row(x.o.m,`${host(x.o)} · ${KL[x.o.k]}`,x.c,max)).join('')+row(r.m,`${r.p} · Ihr Modell heute`,rc,max,'ref');
  $('peek').textContent=`Ab ${eur(w.c)} im Monat`;
  summary=`KI-Kosten: ${S.task<0?'eigene Angaben':T[S.task][0]}, ${n0.format(S.qty)} Anfragen im Monat\n`+top.map((x,i)=>`${i+1}. ${x.o.m} (${host(x.o)}): ${eur(x.c)} im Monat`).join('\n')+`\nHeute: ${r.m}: ${eur(rc)}\nPreisstand ${stand}, netto, ohne Gewähr`;
  return{w,r,rc};
}
function levers({w,r,rc}){
  $('levlead').textContent=`Berechnet für ${r.m} mit ${S.rech?'Ihrer Rechnung':n0.format(S.qty)+' Anfragen im Monat'}. Heute kostet das ${eur(rc)}.${S.abnahme&&rc<=S.abnahme?' Das ist Ihre Mindestabnahme: Einsparungen wirken erst nach einer Vertragsänderung.':''}`;
  const vt=v=>Math.max(v*(1-S.rabatt/100),S.abnahme),short=rc-vt(cost(r,false,0,S.wout*.7)),li=(v,h,t)=>`<li><b class="v num">${v}</b><h3>${h}</h3><p class="small">${t}</p></li>`;
  const d=w?rc-w.c:0;
  $('lev').innerHTML=li(d>.005?eur(d):'0 €','Passendes Modell wählen',w&&d>.005?`Wechsel zu ${w.o.m}. Nur sinnvoll, wenn die Qualität in Ihrem Test reicht.`:'Ihr Modell ist für diese Vorgaben schon günstig.')
  +li(r.b?eur(rc-vt(cost(r,false,0)/2)):'Kein Rabatt belegt','Auf das Ergebnis warten',r.b?'Halber Preis für Aufgaben, die über Nacht laufen dürfen.':`Für ${r.m} haben wir keinen Wartrabatt gefunden.`)
  +li(eur(short),'Kürzere Antworten verlangen','30 % weniger geschriebener Text. Bei den meisten großen Anbietern kostet Schreiben das Fünffache vom Lesen.')
  +`<li><h3>Gleichbleibenden Text zwischenspeichern</h3><p class="small">Schicken Sie immer dieselbe Anleitung mit, kostet sie bei OpenAI und Anthropic beim Wiederlesen nur 2,5 bis 10 % des normalen Preises. Im Rechner nicht enthalten.</p></li>`;
  const Q=[1,2,3,4].map(k=>[k,best(k,k)[0]]),max=Math.max(...Q.map(q=>q[1]?.c||0));
  $('ladder').innerHTML=Q.map(([k,x])=>x?row(KL[k],`${x.o.m}, ${host(x.o)}`,x.c,max):`<li><span><b>${KL[k]}</b> <small>Kein Angebot mit dieser Verarbeitung</small></span></li>`).join('');
}
const A=live?.abos||[],TOOLS=[...new Set(A.map(a=>a.tool))].concat('Eigene Software (API)','Noch keine KI');
const DAT={abos:A,kurs:RATE,m365:live?.m365||{}};
const tag=d=>dat(d+'T12:00Z');
const abo=()=>A.find(a=>a.id===S.abo)||A[0],api=()=>S.tool===TOOLS.length-2,neu=()=>S.tool===TOOLS.length-1;
const liste=(a,n)=>roh(a,n,S.bill&&!a.vertrag,RATE),li=(k,v)=>`<li><span>${k}</span><b class="num">${v}</b></li>`,gross=()=>S.gross||S.users>300?1:0;
// Mehrere Tools: jedes hat eigene Angaben. S hält immer die des gerade offenen Tools.
const FELD=['abo','users','aktiv','fest','preis','verb','bill','viel','m','bis','multi','eud','ms','bsp'];
const sichern=()=>{if(!api()&&!neu())S.liste[S.akt]=Object.fromEntries(FELD.map(k=>[k,S[k]]))};
const auf=i=>{S.akt=i;Object.assign(S,S.liste[i]);S.tool=TOOLS.indexOf(abo().tool)};
const frisch=(a,bsp=1)=>({abo:a.id,users:20,aktiv:20,fest:0,preis:0,verb:0,bill:0,viel:-1,m:'standard',bis:'',multi:a.multi,eud:a.eu,ms:a.ms,bsp});
const echte=()=>S.liste.map((e,i)=>({e,i})).filter(x=>!x.e.bsp);
const aufraeumen=i=>{const z=S.liste[i];S.liste=S.liste.filter(e=>e===z||!e.bsp);return S.liste.indexOf(z)};
function oeffne(a,neuerTarif){sichern();let i=neuerTarif?-1:S.liste.findIndex(e=>A.find(x=>x.id===e.abo)?.tool===a.tool);if(i<0){S.liste.push(frisch(a));i=S.liste.length-1}auf(aufraeumen(i))}
function entferne(i){const j=S.akt;sichern();S.liste.splice(i,1);if(!S.liste.length)S.liste=[frisch(A[0])];auf(Math.min(j>i?j-1:j,S.liste.length-1));draw()}
const urteilVon=e=>{const r=pruefe(e,DAT,gross());return{e,r,s:satz(r,e),w:wirkt(e,r.a)}};
const alleTools=()=>echte().map(x=>({...urteilVon(x.e),i:x.i}));
const kurzN=a=>(a.tool.replace('Microsoft ','').replace('Google ','')+' '+a.tarif).trim();
const minus=v=>v>.5?'−'+jahr(v):'–';
function korb(){const L=echte(),K=$('korb');K.hidden=L.length<2&&!(L.length&&S.bsp);if(K.hidden)return;
  K.innerHTML=L.map(({e,i})=>{const a=A.find(x=>x.id===e.abo);return`<span class="stueck${i===S.akt?' an':''}"><button type="button" data-auf="${i}"${i===S.akt?' aria-current="true"':''}>${kurzN(a)} <small>${n0.format(e.users)}</small></button><button type="button" data-weg="${i}" aria-label="${kurzN(a)} entfernen">×</button></span>`}).join('')}
function summe(){const L=alleTools().filter(x=>!x.r.leer),B=$('summe');B.hidden=L.length<2;if(B.hidden)return null;
  const h=L.reduce((p,x)=>p+x.r.h,0),k=L.reduce((p,x)=>p+x.r.kurz,0),w=L.reduce((p,x)=>p+x.r.wechsel,0),sum=k+w;
  B.innerHTML=`<div class="oben"><div><p>Alle ${L.length} Tools zusammen</p><b class="big num">${jahr(sum>.5?sum:h)}</b><p>${sum>.5?`weniger im Jahr, von heute ${jahr(h)}. Das sind ${Math.round(sum/h*100)}\u00a0%.`:'im Jahr. Wir finden derzeit nichts zu sparen.'}</p></div><div class="acts"><button class="btn gelb" type="button" data-tu="pdf">Bericht als PDF</button><button class="btn" type="button" data-tu="csv">Tabelle für Excel</button><button class="btn" type="button" data-tu="link">Link zum Teilen</button></div></div>
  <div class="scroll" tabindex="0"><table><thead><tr><th scope="col">Tool</th><th scope="col" class="r">Genutzt</th><th scope="col" class="r">Heute im Jahr</th><th scope="col" class="r">Schlafende Lizenzen</th><th scope="col" class="r">Besserer Tarif</th><th scope="col">Gilt ab</th></tr></thead><tbody>${L.map(({r,e,w,i})=>`<tr><td><button type="button" class="kopie" data-auf="${i}">${name(r.a)}</button></td><td class="r">${r.weiss?n0.format(r.ak):'?'} von ${n0.format(r.n)}</td><td class="r">${jahr(r.h)}</td><td class="r">${minus(r.kurz)}</td><td class="r">${minus(r.wechsel)}</td><td>${r.sum>.5?w.ab:'–'}</td></tr>`).join('')}<tr class="gesamt"><td>Zusammen</td><td></td><td class="r">${jahr(h)}</td><td class="r">${minus(k)}</td><td class="r">${minus(w)}</td><td></td></tr></tbody></table></div>
  <p class="small">Schlafende Lizenzen sparen Sie sicher, sobald sie gekündigt sind. Ein anderer Tarif spart nur, wenn er im Test überzeugt.</p>`;return{h,k,w,sum,n:L.length}}
// Was nach dem Urteil zu tun ist
function weiter({r,e,w}){const B=$('weiter'),a=r.a,weg=r.frei>0&&r.kurz>.5,neuer=r.art==='tool'?r.t.x:r.art==='paket'?A.find(x=>x.id==='copilot-paket'):null,slug=SEITE[a.tool],hat=weg||r.vt||r.wechsel>.5;B.hidden=!hat||r.leer||!!S.bsp;if(B.hidden)return;
  const M=mail(r,e),post=r.vt||weg&&!slug,K=[];
  K.push(['Nutzung prüfen',`Sehen Sie im Adminbereich nach, wer in den letzten 30 Tagen aktiv war. Denken Sie an Urlaub und Krankenstand.${slug?` <a href="${basis}/kosten/${slug}/#finden">So geht es bei ${a.tool}</a>`:''}`]);
  K.push(['Frist nachsehen',w.art==='datum'?`Ihr Vertrag endet im ${w.ende}. Im Vertrag steht, wie lange vorher Sie Bescheid geben müssen.`:w.art==='monat'?'Bei monatlicher Zahlung gilt eine Änderung meist ab der nächsten Abrechnung.':'Vertragsende und Kündigungsfrist stehen im Vertrag oder auf der Rechnung. Tragen Sie das Ende oben ein, dann rechnen wir genauer.']);
  if(post&&(r.vt||!slug))K.push(['Anbieter anschreiben',`Die Mail ist schon fertig. Ergänzen Sie nur Ihren Namen.${r.vt?` <a href="${basis}/firmenvertraege/#pruefen">Fragen vor der Unterschrift</a>`:''}`]);
  else if(weg)K.push(['Plätze abbestellen',`Das geht im Adminbereich. <a href="${basis}/kosten/${slug}/#abbestellen">So geht es bei ${a.tool}</a>`]);
  if(neuer)K.push([r.art==='tool'?'Klein testen':'Paket ansehen',`${r.art==='tool'?'Zwei bis fünf Personen, zwei Wochen, eine Aufgabe.':'Fragen Sie nach, ob Sie sofort oder erst zur Verlängerung wechseln können.'}${anleitung(neuer.id)?` <a href="${basis}/kosten/${SEITE[neuer.tool]}/#starten">So starten Sie</a>`:''}`]);
  if(r.art==='stufe')K.push(['Kurz mit dem Team reden','Fragen Sie, wer regelmäßig an Grenzen stößt. Nur diese Personen behalten den teuren Tarif.']);
  B.innerHTML=`<h3>So geht es weiter</h3><ol class="weg">${K.map(([t,p])=>`<li><b>${t}</b><p>${p}</p></li>`).join('')}</ol>${post?`<details class="post"><summary>Fertige Mail an den Anbieter</summary><p class="betreff"><b>Betreff:</b> ${M.betreff}</p><pre id="mailtext">${M.text}</pre><div class="acts"><button type="button" class="btn" data-tu="mail">Text kopieren</button><a class="btn" href="mailto:?subject=${encodeURIComponent(M.betreff)}&body=${encodeURIComponent(M.text)}">Im Mailprogramm öffnen</a></div></details>`:''}`}
function check(){
  const E=neu()?null:S.liste[S.akt];korb();
  if(neu()){const V=A.filter(x=>x.vergleich&&!(gross()&&x.firmaMax)&&S.users<=maxi(x)&&!NEED.some(([k])=>S[k]&&!x[k==='eud'?'eu':k])).map(x=>({x,c:liste(x,Math.max(S.users,x.min))})).sort((p,q)=>p.c-q.c),w=V.find(p=>p.x.empfehlen)||V[0],mx=Math.max(1,...V.map(l=>l.c));
    $('urteil').innerHTML=`<p>Unser Vorschlag</p><h2>${w?`Günstigster passender Einstieg: ${name(w.x)}`:'Kein Abo erfüllt alle Anforderungen'}</h2>${w?`<b class="big num">${jahr(w.c)}</b><p>im Jahr für ${n0.format(S.users)} Personen. ${w.x.hinweis}.</p>${kauf(w.x.id,w.x.tool,`${w.x.tool} unverbindlich ansehen`)}`:'<p>Nehmen Sie eine Anforderung heraus.</p>'}`;
    $('alth').textContent=`Passende Abos für ${n0.format(S.users)} Personen`;$('alts').innerHTML=V.map(({x,c})=>row(name(x),`${eur(c/12/S.users)} je Person im Monat`,c,mx)).join('');$('mehr').hidden=true;$('weg').textContent='';$('weiter').hidden=true;$('summe').hidden=true;miene='';return w?`${jahr(w.c)} im Jahr`:'Kein Treffer'}
  const U=urteilVon(E),{r,s,w}=U,{a,K,vt,n,ak,frei,weiss,h,nach,kurz}=r,ges=summe(),b=s.b;
  let e='';if(!r.leer){const g=r.stufe;e=`<ul>${r.sum>.5||r.jz||vt||g?li(`Heute mit ${name(a)}`,jahr(h)+' im Jahr'):''}${r.verb?li('Davon Verbrauch',jahr(r.verb)):''}${kurz>.5?li(frei===1?'1 schlafende Lizenz':`${n0.format(frei)} schlafende Lizenzen`,'−'+jahr(kurz)):''}${r.art==='tool'?li(`Wechsel zu ${name(r.t.x)}`,'−'+jahr(r.wechsel)):''}${r.art==='paket'?li(`Paket für ${eur(r.paket.preis)} statt ${eur(r.paket.alt)} und ${eur(r.paket.preis+r.paket.je-r.paket.alt)} einzeln`,'−'+jahr(r.wechsel)):''}${r.art==='stufe'?li(`${g.runter} × ${r.basis.tarif} statt ${a.tarif}`,'−'+jahr(r.wechsel)):''}${r.sum>.5?li('Danach',jahr(r.danach)+' im Jahr'):''}${r.sum>.5?li('Gilt ab',w.ab):''}${r.kurz>.5&&w.rest?li(`Schlafende Lizenzen kosten bis ${w.ende} noch`,jahr(kurz/12*w.rest)):''}${weiss?li('Echter Preis je aktiver Person',eur(h/12/Math.max(1,ak))+' im Monat'):K!=='paket'?li('Jede ungenutzte Lizenz kostet Sie',jahr(n>a.min?h-r.verb-(S.preis?S.preis*(n-1)*12:liste(a,n-1)):h/n)+' im Jahr'):''}${r.jz?li('Jährlich statt monatlich zahlen','−'+jahr(r.jz)):''}${r.direkt.length&&K==='team'?li('Platz im Preisvergleich',`${r.platz} von ${r.direkt.length+1}`):''}${K==='team'&&!r.art&&r.t&&nach-r.t.c>1?li(`Günstigstes vergleichbares: ${name(r.t.x)}`,'−'+jahr(nach-r.t.c)):''}</ul>`}
  const m=r.sum>.5||r.jz||r.abstand||r.stufe&&!r.stufe.bekannt?'wach':weiss?'zwinker':'zu';if(m!==miene){miene=m;$('guck').innerHTML=`<svg viewBox="-8 14 116 63">${figur(m)}</svg>`}
  const wz=weiss?(n?Math.round(ak/n*5):5):2;if(wz!==wachheit&&$('tiere')){wachheit=wz;tiere=[0,1,2,3,4].map(n=>n<wz);$('tiere').innerHTML=reihe(tiere)}
  const kopfe=Math.min(n,30),schlaf=frei?Math.max(1,Math.round(frei/n*kopfe)):0;
  const herde=weiss?`<div class="herde"><div aria-hidden="true">${Array.from({length:kopfe},(_,q)=>q<kopfe-schlaf?koala('wach','#0b0e16','#dbe7ff'):koala('zu','#0b0e16','#dbe7ff','z')).join('')}</div><p>${n0.format(ak)} wach, ${n0.format(frei)} ${frei===1?'schläft':'schlafen'}${n>=45?` (ein Koala steht für rund ${n0.format(n/30)} Lizenzen)`:''}</p></div>`:'';
  const zu=s.zu&&A.find(x=>x.id===s.zu);
  $('urteil').innerHTML=`<p>Unser Urteil${S.bsp?' für dieses Beispiel':''}</p><h2>${s.u}</h2>${b?`<b class="big num">${b}</b>`:''}<p>${s.z}</p>${zu?kauf(zu.id,zu.tool,`${zu.id==='copilot-paket'?'Microsoft 365 mit Copilot':zu.tool} unverbindlich ansehen`):''}${herde}${e}${r.zuGross?`<p class="tipp"><b>Bitte prüfen:</b> ${name(a)} gibt es laut Anbieter nur für Firmen bis 300 Nutzer.</p>`:a.tipp&&!r.stufe?`<p class="tipp"><b>Gut zu wissen:</b> ${a.tipp}</p>`:''}${!weiss&&!r.leer?'<button class="btn gelb" type="button" id="frage">Schlafende Lizenzen finden</button>':''}${ges?`<a class="gesamtlink" href="#summe">Alle ${ges.n} Tools zusammen: <b>${jahr(ges.sum)} weniger</b> ↓</a>`:''}`;if($('frage'))$('frage').onclick=()=>$('active').focus();
  weiter(U);
  const extra=r.basis?[{x:r.basis,c:liste(r.basis,Math.max(ak,r.basis.min)),klein:1}]:[],alle=(r.leer?[]:[{x:a,c:nach,ref:1}]).concat(r.passt,extra),MAX=innerWidth<600?3:6,L=S.mehr?alle:alle.slice(0,MAX),mx=Math.max(1,...L.map(l=>l.c));
  $('alles').hidden=alle.length<2&&(!r.raus.length||a.ms);$('alth').textContent=`${K==='premium'?'Tarife im Vergleich':vt?'Zum Vergleich: Team-Abos':'Alternativen'} für ${n0.format(ak)} ${weiss?'aktive ':''}${ak===1?'Person':'Personen'}, im Jahr`;
  $('alts').innerHTML=L.map(({x,c,ref,klein})=>{const d=Math.round(c-nach);return row(name(x),ref?(vt?'Ihr Vertrag heute':'Ihr Abo heute'):r.leer?`${eur(c/12/Math.max(1,ak))} je Person im Monat`:d<0?`${jahr(-d)} weniger`:d?`${jahr(d)} mehr`:'gleich teuer',c,mx,ref?'ref':'',ref?'':`<span class="n">${klein?'Weniger Nutzung oder weniger Funktionen als Ihr Tarif':x.hinweis}. Preis geprüft am ${tag(x.bestaetigt||x.geprueft)}. ${kauf(x.id,x.tool,'Zum Anbieter','kauf')}</span>`)}).join('');
  $('mehr').hidden=alle.length<=MAX;$('mehr').textContent=S.mehr?'Weniger anzeigen':`${alle.length-MAX} weitere anzeigen`;
  $('weg').textContent=(vt?'Team-Abos haben engere Nutzungsgrenzen und oft weniger Kontrolle als ein Firmenvertrag. Wir zählen sie deshalb nicht als Ersparnis. ':K==='premium'?'Premium-Tarife vergleichen wir nur miteinander, weil einfache Tarife engere Grenzen haben. ':'')+(r.raus.length?`Ausgeblendet, weil eine Anforderung fehlt: ${[...new Set(r.raus.map(x=>x.tool))].join(', ')}. `:'')+(r.zuViele.length?`Nicht für diese Firmengröße: ${[...new Set(r.zuViele.map(x=>x.tool))].join(', ')}.`:'');
  $('hint').textContent=S.bsp?'20 Lizenzen sind ein Beispiel. Tragen Sie Ihre Zahlen ein.':a.geschaetzt&&!S.preis?'60 $ ist ein berichteter Richtwert, OpenAI nennt keinen Preis. Tragen Sie Ihren Vertragspreis ein.':!weiss?'„Davon genutzt“ deckt schlafende Lizenzen auf. Die Zahl steht meist in der Verwaltung Ihres Tools.':r.stufe&&!r.stufe.bekannt?`Schätzen Sie: Wer stößt regelmäßig an Grenzen? Nur diese Personen brauchen ${a.tarif.split(' ').at(-1)}.`:n>maxi(a)?'Ab dieser Größe gibt es meist individuelle Preise. Tragen Sie Ihren Preis ein.':a.verbrauch&&!S.verb?'Kommt Verbrauch dazu? Der Betrag steht auf der Monatsrechnung.':'';
  return ges?`Alle ${ges.n} Tools: ${jahr(ges.sum)} weniger`:b?`${r.sum>.5||r.jz?'Sparpotenzial ':'Heute '}${r.stufe&&!r.stufe.bekannt&&!(r.kurz>.5)?jahr(h):b} im Jahr`:'Zahlen eintragen'}
// Bericht zum Drucken: alle Tools, nächste Schritte, Annahmen, Prüfdatum
function bericht(){const E=echte().length?alleTools():[urteilVon(S.liste[S.akt])],L=E.filter(x=>!x.r.leer),h=L.reduce((p,x)=>p+x.r.h,0),k=L.reduce((p,x)=>p+x.r.kurz,0),w=L.reduce((p,x)=>p+x.r.wechsel,0),sum=k+w,fehlt=L.filter(x=>!x.r.weiss);
  $('bericht').innerHTML=`<p class="marke"><img src="${basis}/logo.svg" width="38" height="38" alt=""><b>CostKoala</b> KI-Kostencheck vom ${now.toLocaleDateString('de-AT',{day:'numeric',month:'long',year:'numeric'})}</p>
<h1>${sum>.5?`${jahr(sum)} weniger KI-Kosten im Jahr möglich`:`KI-Kosten: ${jahr(h)} im Jahr`}</h1><p>${sum>.5?`Heute zahlt die Firma ${jahr(h)} im Jahr für ${L.length===1?name(L[0].r.a):L.length+' KI-Tools'}. ${k>.5?`${jahr(k)} davon entfallen auf Lizenzen, die niemand nutzt. `:''}${w>.5?`${jahr(w)} bringt ein passenderer Tarif, wenn er im Test überzeugt.`:''}`:'Mit den eingetragenen Zahlen finden wir derzeit nichts zu sparen.'}</p>
<table><thead><tr><th>Tool</th><th class="r">Genutzt</th><th class="r">Heute</th><th class="r">Schlafend</th><th class="r">Tarif</th><th class="r">Danach</th></tr></thead><tbody>${L.map(({r})=>`<tr><td>${name(r.a)}</td><td class="r">${r.weiss?n0.format(r.ak):'?'} von ${n0.format(r.n)}</td><td class="r">${jahr(r.h)}</td><td class="r">${minus(r.kurz)}</td><td class="r">${minus(r.wechsel)}</td><td class="r">${jahr(r.danach)}</td></tr>`).join('')}${L.length>1?`<tr class="gesamt"><td>Zusammen</td><td></td><td class="r">${jahr(h)}</td><td class="r">${minus(k)}</td><td class="r">${minus(w)}</td><td class="r">${jahr(h-sum)}</td></tr>`:''}</tbody></table><p class="klein">Alle Beträge im Jahr.</p>
<h2>Empfehlung je Tool</h2><ul>${L.map(({r,s,w})=>`<li><b>${name(r.a)}:</b> ${s.u}.${r.sum>.5?` Gilt ab ${w.art==='datum'?w.ab:'der '+w.ab.replace('nächster','nächsten')}.`:''}</li>`).join('')}</ul>
<h2>Nächste Schritte</h2><ol><li>Nutzung der letzten 30 Tage im Adminbereich bestätigen.</li><li>Vertragsende und Kündigungsfrist je Tool in den Kalender eintragen.</li><li>Anbieter anschreiben oder Plätze im Adminbereich verringern.</li>${w>.5?'<li>Neuen Tarif mit zwei bis fünf Personen zwei Wochen testen.</li>':''}<li>Vor einer Änderung einbeziehen: IT, Datenschutz und, falls vorhanden, den Betriebsrat.</li></ol>
<h2>Annahmen</h2><p>Preise meist netto und laut Liste, außer bei selbst eingetragenen Preisen. Dollarpreise umgerechnet mit 1 € = ${RATE.toLocaleString('de-DE')} $. ${fehlt.length?`Ohne Angabe zur Nutzung: ${fehlt.map(x=>name(x.r.a)).join(', ')}. `:''}Die Zahlen zu Lizenzen und Nutzung stammen von Ihnen.</p><p class="klein">Preise geprüft: ${L.map(({r})=>`${name(r.a)} am ${tag(r.a.bestaetigt||r.a.geprueft)}`).join(', ')}. Ohne Gewähr. Rechenweg: ${location.host+basis}/so-rechnen-wir/</p>`}
const csv=()=>{const z=v=>v.toFixed(2).replace('.',','),L=alleTools().filter(x=>!x.r.leer),t=[['Tool','Lizenzen','Genutzt','Heute im Jahr (EUR)','Schlafende Lizenzen (EUR)','Besserer Tarif (EUR)','Danach (EUR)','Gilt ab','Empfehlung'],...L.map(({r,s,w})=>[name(r.a),r.n,r.weiss?r.ak:'',z(r.h),z(r.kurz),z(r.wechsel),z(r.danach),r.sum>.5?w.ab:'',s.u])].map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv;charset=utf-8'}));a.download='KI-Kosten.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const r2q=x=>{const v=10**(1+x/20),e=10**(Math.floor(Math.log10(v))-1);return Math.round(v/e)*e},q2r=v=>Math.round((Math.log10(Math.max(10,v))-1)*20);
const act=()=>document.activeElement;
const setv=(id,v)=>{if(act()!==$(id))$(id).value=v};
function draw(){
  sichern();
  setv('qty',n0.format(S.qty));setv('qtyr',q2r(S.qty));setv('win',n0.format(S.win));setv('wout',n0.format(S.wout));
  $('think').value=S.think;$('ref').value=S.ref;setv('seats',n0.format(S.users));setv('active',S.fest?n0.format(Math.min(S.aktiv,S.users)):'');$('fverb').hidden=neu()||!abo()?.verbrauch;setv('viel',S.viel>=0?n0.format(S.viel):'');$('fviel').hidden=neu()||!abo()?.basis;$('viellab').textContent=`Davon brauchen ${abo()?.tarif.split(' ').at(-1)}`;$('fbis').hidden=neu()||S.bill&&!abo()?.vertrag;$('bis').value=S.bis;$('zusatz').hidden=neu();$('fm').hidden=neu()||S.abo!=='copilot'||!!gross();$('fneeds').hidden=!neu()&&['premium','plus','paket'].includes(klasse(abo()));setv('rech',S.rech||'');setv('verb',S.verb?n0.format(S.verb):'');setv('rabatt',S.rabatt||'');setv('abnahme',S.abnahme?n0.format(S.abnahme):'');setv('price',(S.preis||(A.length?liste(abo(),S.users)/12/S.users:0)).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}));
  press('tasks',S.task);press('cls',S.k-1);press('eu',S.eu);press('flex',S.flex);press('bill',S.bill);press('gross',gross());press('m365',M365.findIndex(z=>z[0]===S.m));
  const ap=api(),TT=A.filter(a=>a.tool===TOOLS[S.tool]);
  press('tools',S.tool);[...$('tools').children].forEach((b,i)=>b.classList.toggle('drin',echte().some(({e})=>A.find(a=>a.id===e.abo)?.tool===TOOLS[i])));$('viele').hidden=ap||neu();$('zweit').hidden=!!S.bsp||TT.length<2||echte().filter(({e})=>TT.some(a=>a.id===e.abo)).length>=TT.length;$('fteam').hidden=$('rteam').hidden=$('alles').hidden=ap;if(ap)$('weiter').hidden=$('summe').hidden=true;$('fapi').hidden=$('rapi').hidden=$('hebel').hidden=!ap;
  $('ftarif').hidden=TT.length<2;$('bill').parentNode.hidden=!neu()&&!!abo()?.vertrag;$('factive').hidden=$('price').parentNode.hidden=neu();$('seatlab').textContent=neu()?'Personen':'Lizenzen';
  if(!$('ftarif').hidden){$('tarif').innerHTML=TT.map(a=>`<button type="button" id="t-${a.id}" aria-pressed="${a.id===S.abo}">${a.tarif}</button>`).join('');TT.forEach(a=>$('t-'+a.id).onclick=()=>{S.abo=a.id;S.preis=S.verb=0;S.viel=-1;for(const [k] of NEED)S[k]=a[k==='eud'?'eu':k];draw();$('t-'+a.id).focus()})}
  NEED.forEach(([k],i)=>$('needs').children[i].setAttribute('aria-pressed',!!S[k]));
  levers(calc());if(!ap&&A.length)$('peek').textContent=check();
  try{localStorage.setItem('costkoala2',JSON.stringify(S))}catch{}
}
const FARBE=['#d8f0e4','#dbe7ff','#ffe9e0','#ffe47a'];pills('tools',TOOLS.map((t,i)=>`<i style="--f:${FARBE[i%4]}" aria-hidden="true">${['?','{}','+'][i-(TOOLS.length-3)]??t.replace('Microsoft ','').replace('Google ','')[0]}</i><span>${t}</span>`),'tool');[...$('tools').children].forEach((b,i)=>b.onclick=()=>{
  const a=A.find(a=>a.tool===TOOLS[i]);if(a)oeffne(a);else{sichern();S.tool=i}S.mehr=0;draw()});
$('needs').innerHTML=NEED.map(([k,t])=>`<button type="button" id="n-${k}" aria-pressed="false">${t}</button>`).join('');
NEED.forEach(([k])=>$('n-'+k).onclick=()=>{S[k]=S[k]?0:1;draw()});
$('m365').innerHTML=M365.map(([k,t])=>`<button type="button" id="m-${k}">${t}</button>`).join('');M365.forEach(([k])=>$('m-'+k).onclick=()=>{S.m=k;S.bsp=0;draw()});
[...$('gross').children].forEach((b,i)=>b.onclick=()=>{S.gross=i;draw()});
$('zweit').onclick=()=>{const da=S.liste.map(e=>e.abo),a=A.find(a=>a.tool===TOOLS[S.tool]&&!da.includes(a.id));if(a){oeffne(a,1);draw();$('seats').focus()}};
$('bis').innerHTML='<option value="">Weiß ich nicht</option><option value="m">Monatlich kündbar</option>'+Array.from({length:37},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()+i,15),v=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;return`<option value="${v}">${monatText(v)}</option>`}).join('');
$('bis').onchange=e=>{S.bis=e.target.value;draw()};
$('mehr').onclick=()=>{S.mehr=S.mehr?0:1;draw()};
pills('tasks',T.map(t=>t[0]),'task');pills('cls',['Einfach','Solide','Stark','Spitze'],'k');pills('eu',['Egal','In der EU','Nur europäische Anbieter'],'eu');pills('flex',['Sofort','Bis zu 24 Stunden'],'flex');pills('bill',['Jährlich','Monatlich'],'bill');
$('ref').innerHTML=O.map(o=>`<option value="${o.id}">${o.m} (${o.p})</option>`).join('');
// Schlafende Koalas lassen sich wecken
$('tiere')?.addEventListener('click',e=>{const t=e.target.closest('.tier');if(!t)return;tiere[t.dataset.n]=!tiere[t.dataset.n];$('tiere').innerHTML=reihe(tiere)});
const num=(id,key,min,max)=>{$(id).addEventListener('input',e=>{const v=Math.min(max,parse(e.target.value));if(!v&&key!=='win')return;S[key]=Math.max(min,v);if(key!=='users')S.task=-1;draw()});$(id).addEventListener('blur',()=>{$(id).value=n0.format(S[key])})};
num('qty','qty',1,1e8);num('win','win',0,60000);num('wout','wout',1,20000);const zahlen=(id,f)=>$(id).addEventListener('input',e=>{const v=parse(e.target.value);if(v||id==='active'){S.bsp=0;f(Math.min(100000,v));draw()}});
zahlen('seats',v=>{S.users=v;S.aktiv=S.fest?Math.min(S.aktiv,v):v});$('active').addEventListener('input',e=>{const t=e.target.value.trim();S.fest=t?1:0;S.aktiv=t?Math.min(parse(t),S.users):S.users;S.bsp=0;draw()});
$('price').addEventListener('input',e=>{const v=parseFloat(e.target.value.replace(/\./g,'').replace(',','.'));S.preis=v>0&&v<2000?v:0;S.bsp=0;draw()});
const euroZahl=t=>parseFloat(t.replace(/\./g,'').replace(',','.'))||0;
$('viel').addEventListener('input',e=>{const t=e.target.value.trim();S.viel=t?Math.min(S.users,parse(t)):-1;S.bsp=0;draw()});
$('rech').addEventListener('input',e=>{S.rech=Math.min(1e8,Math.max(0,euroZahl(e.target.value)));draw()});
$('verb').addEventListener('input',e=>{S.verb=Math.min(1e7,Math.max(0,euroZahl(e.target.value)));S.bsp=0;draw()});
$('rabatt').addEventListener('input',e=>{S.rabatt=Math.min(90,Math.max(0,euroZahl(e.target.value)));draw()});
$('abnahme').addEventListener('input',e=>{S.abnahme=Math.min(1e8,Math.max(0,euroZahl(e.target.value)));draw()});
for(const i of['seats','active','price','verb','rabatt','abnahme','viel','rech'])$(i).addEventListener('blur',()=>setTimeout(draw));
const kurz=(b,t,z)=>{b.textContent=t;setTimeout(()=>b.textContent=z,1800)};
// Der Link trägt die Zahlen hinter dem #. Dieser Teil bleibt im Browser und erreicht keinen Server.
const teil=()=>{sichern();const L=echte().map(x=>x.e);return location.origin+location.pathname+'#t='+(L.length?L:[S.liste[S.akt]]).map(e=>[e.abo,e.users,e.fest?e.aktiv:'',e.bill,e.preis||'',e.verb||'',e.viel>=0?e.viel:'',e.m,e.bis,NEED.map(([k])=>e[k]?1:0).join('')].join('_')).join('~')+(gross()?'&g=1':'')};
const teilen=async b=>{const alt=b.textContent;try{await navigator.clipboard.writeText(teil());kurz(b,'Link kopiert',alt)}catch{kurz(b,'Kopieren nicht möglich',alt)}},drucke=()=>{sichern();bericht();window.print()};
$('link').onclick=()=>teilen($('link'));$('pdf').onclick=drucke;addEventListener('beforeprint',()=>{if(!api()&&!neu())bericht()});
$('check').addEventListener('click',async e=>{const b=e.target.closest('[data-tu],[data-auf],[data-weg]');if(!b)return;const d=b.dataset;
  if(d.weg!==undefined)entferne(+d.weg);else if(d.auf!==undefined){sichern();auf(+d.auf);auf(aufraeumen(S.akt));draw();if(b.closest('#summe'))$('kostencheck').scrollIntoView()}
  else if(d.tu==='pdf')drucke();else if(d.tu==='csv')csv();else if(d.tu==='link')teilen(b);else if(d.tu==='mail')try{await navigator.clipboard.writeText($('mailtext').textContent);kurz(b,'Kopiert','Text kopieren')}catch{kurz(b,'Bitte von Hand kopieren','Text kopieren')}});
$('qtyr').oninput=e=>{S.qty=r2q(+e.target.value);S.task=-1;draw()};
$('think').onchange=e=>{S.think=+e.target.value;draw()};
$('ref').onchange=e=>{S.ref=+e.target.value;draw()};
$('copy').onclick=async()=>{const b=$('copy');try{if(!summary)throw 0;await navigator.clipboard.writeText(summary);b.textContent='Kopiert'}catch{b.textContent='Kopieren nicht möglich'}setTimeout(()=>b.textContent='Ergebnis kopieren',1800)};
const alt=(now-new Date(live?.geprueft||'2026-12-31T17:00Z'))/36e5;
$('age').textContent=(live?`Zuletzt geprüft am ${dat(live.geprueft)} um ${new Date(live.geprueft).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Vienna'})} Uhr. Hoster und Abos prüfen wir einmal am Tag, soweit ihre Preisseiten automatisch lesbar sind.`:'Abgerufen am 31.12.2026.')+(alt>48?' Die Aktualisierung ist überfällig, einzelne Preise können überholt sein.':'');
const merge=o=>{if(o&&typeof o==='object')for(const k in D)if(typeof o[k]===typeof D[k])S[k]=o[k];if(!O[S.ref])S.ref=1;if(!A.some(a=>a.id===S.abo))S.abo='chatgpt';if(!TOOLS[S.tool])S.tool=0;S.liste=(Array.isArray(S.liste)?S.liste:[]).filter(e=>e&&A.some(a=>a.id===e.abo)).map(e=>({...frisch(A.find(a=>a.id===e.abo)),...e}));if(!S.liste.length)S.liste=[frisch(A.find(a=>a.id===S.abo)||A[0])];S.akt=Math.min(Math.max(0,S.akt|0),S.liste.length-1);const ohne=S.tool>=TOOLS.length-2?S.tool:-1;auf(S.akt);if(ohne>=0)S.tool=ohne};
const geteilt=()=>{const hs=location.hash.match(/^#t=([^&]+)(&g=1)?/);if(hs){const L=decodeURIComponent(hs[1]).split('~').slice(0,20).map(t=>{const[id,l,n,b,p,v,vi,m,bi,f]=t.split('_'),x=A.find(y=>y.id===id),z=(w,mx)=>Math.min(mx,Math.max(0,+w||0));if(!x)return null;const us=Math.floor(z(l,1e5))||1;return{...frisch(x,0),users:us,aktiv:n===''?us:Math.floor(z(n,us)),fest:n===''?0:1,bill:b==='1'?1:0,preis:z(p,2000),verb:z(v,1e7),viel:vi===''||vi===undefined?-1:Math.floor(z(vi,us)),m:M365.some(k=>k[0]===m)?m:'standard',bis:/^(m|\d{4}-\d\d)$/.test(bi)?bi:'',...Object.fromEntries(NEED.map(([k],i)=>[k,+(f?.[i]==='1')]))}}).filter(Boolean);if(L.length){S.liste=L;S.gross=hs[2]?1:0;auf(0);setTimeout(()=>$('kostencheck').scrollIntoView(),60);return}}
  const q=new URLSearchParams(location.search),a=q.get('a');if(q.get('m')==='api'){S.tool=TOOLS.length-2;return}if(!a)return;const x=A.find(y=>y.id===a),z=(k,m)=>Math.min(m,Math.max(0,+q.get(k)||0));if(!x&&a!=='neu')return;if(x){S.liste=[frisch(x)];auf(0)}S.tool=x?TOOLS.indexOf(x.tool):TOOLS.length-1;if(x)S.abo=x.id;S.users=Math.floor(z('l',100000))||1;S.aktiv=Math.floor(z('n',S.users));S.bill=z('b',1)?1:0;S.preis=z('p',2000);S.verb=z('v',1e7);S.fest=q.has('n')?1:0;S.bsp=+(q.get('e')==='1');NEED.forEach(([k],i)=>S[k]=+(q.get('f')?.[i]==='1'))};
const start=d=>{try{merge(JSON.parse(localStorage.getItem('costkoala2')))}catch{}merge(d);geteilt();draw()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(start):start(hot?.data??{});
})();
