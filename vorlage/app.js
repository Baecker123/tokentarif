import {koala,figur,reihe} from './koala.js';
import {kauf,SEITE} from './kauf.js';
import {NEED,M365,WORK,OFFICE,liste as roh,maxi,name,klasse,jahr,monatText,wirkt,wege,anteile,buero,satz,rat,mail,rechenwert,ANNAHME} from './urteil.js';
import {MERK,MODELL,MSTAND} from './merkmale.js';
import {LIM} from './limits.js';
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
// gew = Tool angeklickt, tar = Tarif gewählt, bsp = Zahl der Lizenzen fehlt noch, bk und gk = Zahlungsweise und Firmengröße selbst gewählt. Nichts davon ist vorausgewählt
const D={gew:0,tar:0,bk:0,gk:0,ob:0,om:0,task:0,qty:5000,win:900,wout:180,think:600,k:2,eu:0,flex:0,ref:1,q:'',tc:0,te:0,cur:'EUR',sort:'cost',dir:1,all:0,users:20,bill:0,tool:0,abo:'chatgpt',tgl:-1,sel:-1,preis:0,multi:0,eud:0,bsp:1,verb:0,rabatt:0,abnahme:0,mehr:0,viel:-1,m:'standard',bis:'',gross:0,o:'andere',f:15,rech:0,liste:[],akt:0};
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
  if(key==='task'){const t=T[i];Object.assign(S,{task:i,qty:t[1],win:t[2],wout:t[3],think:t[4],k:t[5]})}else S[key]=key==='k'?i+1:i;if(key==='bill')S.bk=1;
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
const DAT={abos:A,kurs:RATE,m365:live?.m365||{},workspace:live?.workspace};
const tag=d=>dat(d+'T12:00Z');
const abo=()=>A.find(a=>a.id===S.abo)||A[0],api=()=>S.tool===TOOLS.length-2,neu=()=>S.tool===TOOLS.length-1;
const liste=(a,n)=>roh(a,n,S.bill&&!a.vertrag,RATE),li=(k,v)=>`<li><span>${k}</span><b class="num">${v}</b></li>`,gross=()=>S.gross||S.users>300?1:0;
// Mehrere Tools: jedes hat eigene Angaben. S hält immer die des gerade offenen Tools.
const FELD=['abo','users','tgl','sel','preis','verb','bill','viel','m','bis','multi','eud','bsp','tar','bk'];
const sichern=()=>{if(!api()&&!neu())S.liste[S.akt]=Object.fromEntries(FELD.map(k=>[k,S[k]]))};
const auf=i=>{S.akt=i;Object.assign(S,S.liste[i]);S.tool=TOOLS.indexOf(abo().tool)};
const frisch=(a,bsp=1)=>({abo:a.id,users:20,tgl:-1,sel:-1,preis:0,verb:0,bill:0,viel:-1,m:'standard',bis:'',multi:a.multi,eud:a.tool==='Microsoft Copilot'?0:a.eu,bsp,tar:bsp?+(A.filter(x=>x.tool===a.tool).length<2):1,bk:bsp?0:1});
const nochLeer=()=>!api()&&!neu()&&!S.gew,nochOffen=()=>!api()&&!neu()&&(!S.gew||!S.tar||!!S.bsp);
const echte=()=>S.liste.map((e,i)=>({e,i})).filter(x=>!x.e.bsp);
const aufraeumen=i=>{const z=S.liste[i];S.liste=S.liste.filter(e=>e===z||!e.bsp);return S.liste.indexOf(z)};
function oeffne(a,neuerTarif){sichern();let i=neuerTarif?-1:S.liste.findIndex(e=>A.find(x=>x.id===e.abo)?.tool===a.tool);if(i<0){S.liste.push(frisch(a));i=S.liste.length-1}auf(aufraeumen(i))}
function entferne(i){const j=S.akt;sichern();S.liste.splice(i,1);if(!S.liste.length)S.liste=[frisch(A[0])];auf(Math.min(j>i?j-1:j,S.liste.length-1));draw()}
const urteilVon=e=>{const r=wege(e,DAT,S.o,gross());return{e,r,an:anteile(r),s:satz(r),rat:rat(r),w:wirkt(e,r.a)}};
const alleTools=()=>echte().map(x=>({...urteilVon(x.e),i:x.i}));
const kurzN=a=>(a.tool.replace('Microsoft ','').replace('Google ','')+' '+a.tarif).trim(),leute=n=>n===1?'1 Person':n0.format(n)+' Personen';
const minus=v=>v>.5?'−'+jahr(v):'–',monat=(c,n)=>{const v=c/12/Math.max(1,n);return v<.005?'0\u00a0€':eur(v)};
function korb(){const L=echte(),K=$('korb');K.hidden=L.length<2&&!(L.length&&S.bsp&&S.gew);if(K.hidden)return;
  K.innerHTML=L.map(({e,i})=>{const a=A.find(x=>x.id===e.abo);return`<span class="stueck${i===S.akt?' an':''}"><button type="button" data-auf="${i}"${i===S.akt?' aria-current="true"':''}>${kurzN(a)} <small>${n0.format(e.users)}</small></button><button type="button" data-weg="${i}" aria-label="${kurzN(a)} entfernen">×</button></span>`}).join('')}
const woher=L=>{const q=k=>L.reduce((p,x)=>p+(x.an?.[k]||0),0),T=[['günstigere Preise',q('preis')],['Gratis-Zugänge',q('frei')],['ungenutzte Lizenzen',q('nie')]].filter(x=>x[1]>.5);return T.length>1?`Davon durch ${T.map(([t,v])=>`${t} ${jahr(v)}`).join(', ')}.`:''};
function summe(){const L=alleTools().filter(x=>!x.r.leer),B=$('summe');B.hidden=L.length<2;if(B.hidden)return null;
  const z=k=>L.reduce((p,x)=>p+x.r[k],0),h=z('heute'),sum=z('sum'),fest=z('fest'),gr=[...L].sort((p,q)=>q.r.heute-q.r.sum-(p.r.heute-p.r.sum))[0];
  B.innerHTML=`<div class="oben"><div><p>Alle ${L.length} Tools zusammen</p><b class="big num">${jahr(sum>.5?sum:h)}</b><p>${sum>.5?`weniger im Jahr möglich, von heute ${jahr(h)}. Das sind ${Math.round(sum/h*100)}\u00a0%. ${woher(L)}`:'im Jahr. Wir finden derzeit nichts zu sparen.'}</p></div><div class="acts"><button class="btn gelb" type="button" data-tu="pdf">Bericht als PDF</button><button class="btn" type="button" data-tu="csv">Tabelle für Excel</button><button class="btn" type="button" data-tu="link">Link zum Teilen</button></div></div>
  <div class="scroll" tabindex="0"><table><thead><tr><th scope="col">Tool</th><th scope="col" class="r">Täglich / ab und zu / nie</th><th scope="col" class="r">Heute im Jahr</th><th scope="col" class="r">Ohne Toolwechsel</th><th scope="col" class="r">Unsere Empfehlung</th><th scope="col">Gilt ab</th></tr></thead><tbody>${L.map(({r,w,i})=>`<tr><td><button type="button" class="kopie" data-auf="${i}">${name(r.a)}</button></td><td class="r">${r.g.bekannt?`${n0.format(r.g.T)} / ${n0.format(r.g.G)} / ${n0.format(r.g.S)}`:n0.format(r.g.n)+' Lizenzen'}</td><td class="r">${jahr(r.heute)}</td><td class="r">${minus(r.fest)}</td><td class="r">${minus(r.sum)}</td><td>${r.sum>.5?w.ab:'–'}</td></tr>`).join('')}<tr class="gesamt"><td>Zusammen</td><td></td><td class="r">${jahr(h)}</td><td class="r">${minus(fest)}</td><td class="r">${minus(sum)}</td><td></td></tr></tbody></table></div>
  <p class="small"><b>Haben dieselben Personen mehrere dieser Tools?</b> Dann prüfen Sie zuerst, ob eines davon reicht. Ohne ${name(gr.r.a)} wären es noch einmal bis zu ${jahr(gr.r.heute-gr.r.sum)} im Jahr weniger.</p>`;return{h,sum,fest,n:L.length}}
// Preis je Person bei allen Anbietern, für genau diese Zahl an Personen
function rangliste(r){const{R,akt,a}=r,P=Math.max(1,akt),ganz=r.buero?(S.preis||liste(a,1)/12):0,innen=r.buero?a.id==='gemini'?{p:0,z:'in Ihrem Büropaket schon enthalten'}:{p:Math.max(0,ganz-DAT.m365.standard[S.bill?1:0]),z:'Anteil für Copilot in Ihrem Paket'}:null,p=x=>x.eigen&&innen?innen.p:x.kosten(P)/12/P,L=R.map(x=>({...x,p:p(x)})).sort((x,y)=>x.p-y.p||(y.eigen||0)-(x.eigen||0)),geht=x=>x.eigen||!x.fehlt.length&&!x.klein&&!x.office,alle=r.leer?L.filter(x=>!x.eigen):L,gut=alle.filter(geht),rest=alle.filter(x=>!geht(x)),ich=L.find(x=>x.eigen);return{P,L:alle,gut,rest,ich,innen,platz:gut.indexOf(ich)+1}}
const zeilen=an=>!an?[]:[...(an.preis>.5?[[an.jahr?'Jährlich statt monatlich zahlen':an.einfach?`Einfacherer Tarif für ${leute(an.pN)}`:`Günstigerer Preis für ${leute(an.pN)}`,an.preis]]:[]),...(an.frei>.5?[[`Gratis-Zugang für ${leute(an.fN)}`,an.frei]]:[]),...(an.nie>.5?[[an.nN===1?'1 ungenutzte Lizenz':`${n0.format(an.nN)} ungenutzte Lizenzen`,an.nie]]:[])];
// Überschrift: immer zuerst der Preisvergleich je Person
// Angekreuzte Vorgaben, die der heutige Tarif selbst nicht erfüllt
const eigenFehlt=a=>a.id==='anderes'?[]:NEED.filter(([k])=>S[k]&&!a[k==='eud'?'eu':k]).map(z=>z[0]);
function kopf({r,an,s},rl,locker){const{a,best,heute}=r;if(best&&!best.wechsel&&!best.teile.some(t=>!t.weg&&!t.frei))return{k:'Unser Preisvergleich',u:r.akt?'Der Gratis-Zugang reicht für alle':'Kündigen Sie dieses Abo',b:jahr(best.spar),z:`weniger im Jahr möglich. ${r.akt?`Niemand nutzt ${name(a)} täglich. Für gelegentliche Fragen reicht ${best.teile.find(t=>t.frei).name}, das haben Sie schon.`:`Nach Ihren Angaben nutzt es niemand.${a.id==='gemini'?' Achtung: An diesem Tarif hängen auch E-Mail und Dateien.':''}`}`};if(r.leer)return{k:'Unser Preisvergleich',u:s.u,z:s.z+' Was andere je Person kosten, sehen Sie schon unten.',b:''};  if(an?.preis>0)return{k:'Unser Preisvergleich',u:`${an.schnitt?'Im Schnitt ':''}${an.neu<.005?'0\u00a0€':eur(an.neu)}${best.plan?.auf?' Aufpreis':''} statt ${eur(an.alt)} je Person im Monat`,b:jahr(best.spar),z:`weniger im Jahr möglich: ${jahr(best.c)} statt ${jahr(heute)}.`};
  const n=rl.gut.find(x=>!x.eigen),i=rl.ich,d=i.p-(n?.p??0),mehr=r.knapp?r.ab-r.knapp.c:d*12*rl.P,spaeter=best?{b:jahr(best.spar),z2:'im Jahr sparen Sie trotzdem, so:'}:{b:''};
  if(r.buero)return{k:'Unser Preisvergleich',u:a.id==='gemini'?'Ihre KI ist im Büropaket schon bezahlt':'Günstiger bekommen Sie Copilot nicht',z:`${a.id==='gemini'?`Sie zahlen ${eur(r.heute/12/r.g.n)} je Person im Monat, mit KI.`:`Im Paket kostet Copilot ${eur(i.p)} je Person im Monat.`}${n?` Ein eigenes KI-Abo käme dazu, ab ${eur(n.p)} (${n.name}).`:''}`,...spaeter};
  if(!n)return{k:'Unser Preisvergleich',u:`${eur(i.p)} je Person im Monat`,z:a.id==='innogpt-203'?'Diese Lizenz gibt es eigens für Berufe mit Schweigepflicht. Andere Anbieter sehen Sie unten, dort müssen Sie die Schweigepflicht zuerst klären.':'Andere Firmenverträge haben meist keinen öffentlichen Preis. Team-Abos sehen Sie unten, auch als Argument beim Verhandeln.',...spaeter};
  const heuteZ=`Sie zahlen heute ${eur(i.p)} je Person im Monat${best?'':`, zusammen ${jahr(heute)} im Jahr`}.`,f=eigenFehlt(a);
  if(rl.platz===1&&f.length)return{k:'Unser Preisvergleich',u:'Ihr Tarif ist günstig, erfüllt aber nicht alle Ihre Wünsche',z:`${heuteZ} ${f.includes('multi')?`Sie wünschen mehrere KI-Anbieter, ${a.tool} bietet nur einen. `:''}${f.includes('eud')?`Ihre Daten liegen bei ${a.tool} nicht automatisch in der EU. `:''}Am günstigsten erfüllt alles ${n.name} für ${eur(n.p)}.`,...spaeter};
  if(rl.platz===1)return{k:'Unser Preisvergleich',u:locker?'Mit Ihren Wünschen haben Sie schon den günstigsten Tarif':'Sie haben schon den günstigsten Tarif',z:`${heuteZ} ${d>-.005?`${n.name} kostet gleich viel.`:`Der nächste passende Tarif kostet ${eur(n.p)} (${n.name}).`}`,...spaeter};
  return{k:'Unser Preisvergleich',u:mehr<200?'Ihr Preis ist gut, ein Wechsel lohnt sich kaum':'Es geht etwas günstiger',z:`${heuteZ} ${n.name} kostet ${n.auf?'nur '+eur(n.p)+' Aufpreis':eur(n.p)}. Der Unterschied: ${jahr(mehr)} im Jahr für ${leute(r.frei&&r.g.T||rl.P)}. ${mehr<200?'':'Das ist ein gutes Argument beim Verhandeln. Zum Wechsel raten wir erst ab 15\u00a0% Ersparnis.'}`,...spaeter}}
function preise({r}){const{R,a}=r,{P,L,gut,rest,ich,innen}=rangliste(r),mx=Math.max(...L.map(x=>x.p),1),MAX=innerWidth<600?5:8,alle=[...gut,...rest];
  $('alles').hidden=!L.length||!r.leer&&!r.akt;if($('alles').hidden)return;const Z=S.mehr?alle:[...new Set([...alle.slice(0,MAX),...(r.leer?[]:[ich])])],FT={multi:'Nur ein KI-Anbieter',eud:'Daten nicht standardmäßig in der EU',p203:'Schweigepflicht zuerst klären'};
  $('alth').textContent='Was kostet eine Person bei wem?';$('altz').textContent=`Preis je Person und Monat bei ${leute(P)}, ${S.bill?'monatlich':'jährlich'} bezahlt.${r.leer?' Vergleichen Sie das mit Ihrer Rechnung.':gut.length>1?` Ihr Tarif liegt auf Platz ${gut.indexOf(ich)+1} von ${gut.length}.`:''}`;
  $('alts').innerHTML=Z.map(x=>{const d=x.p-ich.p,j=Math.round(d*12*P);return`<li class="${x.eigen?'ref':''}"><span><b>${x.name}</b> <small>${x.eigen?'Ihr Tarif heute'+(innen?', '+innen.z:''):x.zusatz||''}</small></span><b class="num">${x.auf||innen&&!x.eigen?'+':''}${eur(x.p)}</b><i style="width:${Math.max(.6,x.p/mx*100)}%${x.fehlt.length||x.klein||x.office?';opacity:.35':''}"></i>${x.eigen?'':`<span class="n">${r.leer?`${jahr(x.p*12*P)} im Jahr`:j<0?`<b class="weniger">${jahr(-j)} weniger im Jahr</b>`:j?`${jahr(j)} mehr im Jahr`:'Gleich teuer'}${x.fehlt.length?`. ${x.fehlt.map(f=>FT[f]).join('. ')}`:x.klein?'. Engere Grenzen als Ihr Tarif':x.office?'. Nur sinnvoll mit neuem Büropaket':''}. ${kauf(x.id==='copilot-paket'||x.x.id===x.id?x.id:x.x.id,x.x.tool,'Zum Anbieter','kauf')}</span>`}</li>`}).join('');
  $('mehr').hidden=alle.length<=MAX;$('mehr').textContent=S.mehr?'Weniger anzeigen':'Alle Anbieter anzeigen';
  $('weg').textContent=(a.vertrag?'Team-Abos haben engere Grenzen und oft weniger Kontrolle als ein Firmenvertrag. ':'')+(innen?'„+“ heißt: Das käme zu Ihrem Büropaket dazu. ':R.some(x=>x.auf)?'„+“ heißt: Aufpreis auf Ihren heutigen Microsoft-365-Tarif, denn dort zahlen Sie das Büropaket schon. ':'')+'Listenpreise, meist netto. Bei jedem Anbieter steht auf der Unterseite, wann wir den Preis geprüft haben.'}
// Alle Wege nebeneinander
function wegeTafel({r}){const B=$('wege');B.hidden=r.leer||!r.W.length;if(B.hidden)return;const W=[...new Set([...r.W.slice(0,4),...(r.bleiben?[r.bleiben]:[])])].slice(0,5),mx=r.heute;
  B.innerHTML=`<h3>Ihre Wege im Vergleich</h3><p class="small">Heute zahlen Sie ${jahr(r.heute)} im Jahr. ${r.akt?`Das sind ${monat(r.heute,r.akt)} im Monat für jede Person, die das Tool wirklich nutzt.`:''}</p><ol class="wegliste">${W.map((w,i)=>`<li${w===r.best?' class="top"':''}><div class="wk"><b>${w.titel}</b>${w===r.best?'<span class="warn">Unsere Empfehlung</span>':''}${!w.wechsel&&w.teile.some(t=>!t.weg&&!t.frei)?'<span class="ruhig">Ohne Toolwechsel</span>':''}</div><ul>${w.teile.map(t=>`<li><b>${n0.format(t.n)}</b> ${t.n===1?'Person':'Personen'}: ${t.name}${t.weg?'':t.c>.5?`, ${monat(t.c,t.n)} im Monat${t.text?` (${t.text})`:''}`:`, 0\u00a0€${t.text?` (${t.text})`:''}`}</li>`).join('')}</ul><div class="wp"><b class="num">${jahr(w.c)}</b><small>${w.spar>.5?jahr(w.spar)+' weniger im Jahr':'im Jahr'}</small></div><i style="width:${Math.max(.8,w.c/mx*100)}%"></i></li>`).join('')}</ol>`}
// Punkt für Punkt gegen die stärksten Alternativen
function punkte({r}){const B=$('punkte'),ich=r.R[0];B.hidden=!!r.leer||!MERK[ich.id]||!r.akt;if(B.hidden)return;const P=Math.max(1,r.akt),and=r.R.slice(1).filter(x=>!x.fehlt.length&&!x.klein&&MERK[x.id]).sort((p,q)=>p.kosten(P)-q.kosten(P)),L=[ich,...and.slice(0,innerWidth<700?2:3)];if(L.length<2){B.hidden=true;return}
  const pr=(x,m)=>x.drin?'enthalten':x.auf?(m?'–':'+'+eur(x.kosten(1)/12)):x.x.individuell?'auf Anfrage':x.eigen&&S.preis?(m?'–':eur(S.preis)):x.x.vertrag&&m?'nur Jahr':eur(roh(x.x,1,m,RATE)/12),Z=[['Preis im Monat, jährlich bezahlt',x=>`<b>${pr(x,0)}</b>`],['Preis im Monat, monatlich bezahlt',x=>pr(x,1)],['Kosten je Arbeitstag',x=>x.drin?'0\u00a0€':eur(x.kosten(P)/P/252)],['Kosten für '+leute(P)+' im Jahr',x=>jahr(x.kosten(P))],['So viel Nutzung ist drin',x=>LIM[x.x.tool]?.voll||'–'],['KI-Modelle',x=>x.x.multi?'Mehrere Anbieter':'Ein Anbieter'],['Wo liegen die Daten?',x=>x.x.euText],['Lernt die KI aus Ihren Daten?',x=>MERK[x.id].train],['Anmeldung mit Firmenkonto (SSO)',x=>MERK[x.id].sso],['Besprechungen mitschreiben',x=>MERK[x.id].meet],['Gratis testen',x=>MERK[x.id].test],['Teamgröße',x=>x.x.vertrag?`ab ${x.x.min}`:`${x.x.min} bis ${n0.format(maxi(x.x))} Personen`]];
  B.innerHTML=`<details${innerWidth<700?'':' open'}><summary><h3>Punkt für Punkt verglichen</h3></summary><div class="scroll" tabindex="0"><table class="punkt"><thead><tr><th><span class="nurvor">Merkmal</span></th>${L.map(x=>`<th scope="col">${x.name}${x.eigen?'<small>Ihr Tarif</small>':''}</th>`).join('')}</tr></thead><tbody>${Z.map(([t,f])=>`<tr><th scope="row">${t}</th>${L.map(x=>`<td${x.eigen?' class="ich"':''}>${f(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small">Merkmale von Hand gelesen am ${tag(MSTAND)}. „Nicht angegeben“ heißt: Auf der Preisseite steht dazu nichts.</p></details>`}
// Preis der reinen Rechenleistung gegen den Abopreis
function wert({r}){const B=$('wert'),t=r.a.tool,mo=O.find(o=>o.m===(MODELL[t]||'GPT-6.2 Sol'));B.hidden=!!r.leer||!mo||!!r.buero||!r.akt;if(B.hidden)return;const m={waehrung:mo.c,input:mo.i,output:mo.o,denkt:mo.t},P=Math.max(1,r.akt),abo=r.R[0].kosten(P)/12/P,w=rechenwert(m,S.f,RATE),grenze=Math.round(abo/rechenwert(m,1,RATE));setv('fragen',S.f);$('fragenz').textContent=S.f;
  $('wertz').innerHTML=`<div class="paarbar"><p><span>Ihr Abo</span><i style="width:${Math.min(100,100*abo/Math.max(abo,w))}%"></i><b class="num">${eur(abo)}</b></p><p class="hell"><span>Rechenleistung</span><i style="width:${Math.max(1,100*w/Math.max(abo,w))}%"></i><b class="num">${eur(w)}</b></p></div><p class="satz">${w<abo?`Sie zahlen das <b>${(abo/w).toLocaleString('de-DE',{maximumFractionDigits:abo/w<10?1:0})}-Fache</b> der reinen Rechenleistung.${grenze<=400?` Erst ab rund <b>${n0.format(grenze)} Fragen am Tag</b> wäre das Abo billiger als eine Abrechnung nach Verbrauch.`:''}`:'So viel Nutzung wäre nach Verbrauch teurer. Ihr Abo lohnt sich.'}</p>`;
  $('wertn').innerHTML=`Je Person und Monat, gerechnet mit ${mo.m} zu ${mo.i.toLocaleString('de-DE')} und ${mo.o.toLocaleString('de-DE')} ${mo.c} je Million Token. Annahme je Frage: ${n0.format(ANNAHME.lesen)} Wörter lesen, ${ANNAHME.schreiben} Wörter schreiben, dazu Nachdenken. Im Abo stecken auch Oberfläche, Support und Verwaltung. Abrechnung nach Verbrauch eignet sich für Firmen mit eigener IT: <a href="${basis}/firmen/?m=api#kostencheck">Eigene Software berechnen</a>`}
// Preis je Person, wenn das Team wächst
function wachsen({r}){const B=$('wachsen'),G=[5,10,25,50,100,200,300],L=r.R.filter(x=>!x.fehlt.length&&!x.klein&&!x.drin);B.hidden=!!r.leer||L.length<2||!!r.buero||!r.akt;if(B.hidden)return;const p=(x,n)=>!x.eigen&&!x.auf&&n>maxi(x.x)?null:(x.eigen&&S.preis?S.preis:x.kosten(n)/12/n),min=G.map(n=>Math.min(...L.map(x=>p(x,n)??1e9)));
  B.innerHTML=`<details${innerWidth<700?'':' open'}><summary><h3>Was, wenn Ihr Team wächst?</h3></summary><p class="small">Preis je Person und Monat. Gelb ist der günstigste in dieser Größe. Manche Anbieter geben Mengenrabatt, andere nicht.</p><div class="scroll" tabindex="0"><table class="punkt"><thead><tr><th><span class="nurvor">Merkmal</span></th>${G.map(n=>`<th scope="col" class="r">${n} Personen</th>`).join('')}</tr></thead><tbody>${L.sort((x,y)=>x.kosten(25)-y.kosten(25)).map(x=>`<tr><th scope="row">${x.name}${x.eigen?'<small>Ihr Tarif</small>':''}</th>${G.map((n,i)=>{const v=p(x,n);return`<td class="r${v!==null&&v<=min[i]+.005?' gut':''}">${v===null?'–':(x.auf?'+':'')+eur(v)}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></details>`}
// Was nach dem Urteil zu tun ist
function weiter({r,e,w}){const B=$('weiter'),a=r.a,slug=SEITE[a.tool],b=r.best;B.hidden=r.leer||!!S.bsp;if(B.hidden)return;const neuer=b?.plan&&b.plan!==r.R[0]?b.plan.x:null,M=mail(r,e),K=[],n=r.g.n,T=r.g.T||r.akt,probe=T<3?'':T<20?'Zwei bis fünf Personen testen':T<100?'Fünf bis zehn Personen testen':'Zehn bis zwanzig Personen aus verschiedenen Abteilungen testen';
  if(b?.jahr)K.push(['Sicher sein, dass Sie bleiben','Mit jährlicher Zahlung binden Sie sich meist für zwölf Monate. Weniger Lizenzen gehen dann erst zur Verlängerung.']);
  else if(n>1&&b&&a.privat)K.push(['Nachfragen, wer es nutzt','Bei privaten Abos gibt es keine gemeinsame Übersicht. Fragen Sie jede Person, wie oft sie das Abo braucht und was darin gespeichert ist.']);
  else if(n>1&&b)K.push(['Nutzung bestätigen',`Sehen Sie im Adminbereich nach, wer täglich, ab und zu oder nie arbeitet. Denken Sie an Urlaub und Krankenstand.${slug?` <a href="${basis}/kosten/${slug}/#finden">So geht es bei ${a.tool}</a>`:''}`]);
  if(neuer)K.push([probe?'Klein testen':'Selbst testen',`${probe?probe+' zwei Wochen lang':'Testen Sie zwei Wochen lang'} ${b.plan.name}${probe?'':', bevor Sie das alte Abo kündigen'}.${anleitung(neuer.id)?` <a href="${basis}/kosten/${SEITE[neuer.tool]}/#starten">So starten Sie</a>`:''}`]);
  if(!a.privat)K.push(['Frist nachsehen',w.art==='datum'?`Ihr Vertrag endet im ${w.ende}. Im Vertrag steht, wie lange vorher Sie Bescheid geben müssen.`:w.art==='monat'?'Bei monatlicher Zahlung gilt eine Änderung meist ab der nächsten Abrechnung.':'Vertragsende und Kündigungsfrist stehen im Vertrag oder auf der Rechnung. Tragen Sie das Ende oben ein.']);
  if(!b)K.push(['Einmal im Jahr prüfen','Preise ändern sich oft. Speichern Sie den Link zu Ihrem Ergebnis und öffnen Sie ihn vor der Verlängerung noch einmal.']);
  if(a.privat&&!b)K.push(['Vor Kundendaten auf einen Firmentarif wechseln','Nur Firmentarife bieten den Vertrag zur Auftragsverarbeitung. Was sie kosten, sehen Sie oben im Vergleich.']);
  else if(a.privat)K.push(['Privates Abo kündigen','Das geht dort, wo Sie es gekauft haben: auf der Website, im App Store oder bei Google Play. Sichern Sie vorher wichtige Chats.']);
  else if(b||a.vertrag)K.push(slug&&!a.vertrag?[n===1?'Abo umstellen':'Lizenzen anpassen',`Das geht im Adminbereich. <a href="${basis}/kosten/${slug}/#abbestellen">So geht es bei ${a.tool}</a>`]:['Anbieter anschreiben',`Die Mail ist schon fertig. Ergänzen Sie nur Ihren Namen.${a.vertrag?` <a href="${basis}/firmenvertraege/#pruefen">Fragen vor der Unterschrift</a>`:''}`]);
  B.innerHTML=`<h3>${b?'So setzen Sie es um':'So bleibt es günstig'}</h3><ol class="weg">${K.map(([t,p])=>`<li><b>${t}</b><p>${p}</p></li>`).join('')}</ol>${(a.vertrag||!slug)&&(b||a.vertrag)?`<details class="post"><summary>Fertige Mail an den Anbieter</summary><p class="betreff"><b>Betreff:</b> ${M.betreff}</p><pre id="mailtext">${M.text}</pre><div class="acts"><button type="button" class="btn" data-tu="mail">Text kopieren</button><a class="btn" href="mailto:?subject=${encodeURIComponent(M.betreff)}&body=${encodeURIComponent(M.text)}">Im Mailprogramm öffnen</a></div></details>`:''}`}
function check(){
  const E=neu()?null:S.liste[S.akt];korb();const TIEF=['wege','punkte','wert','wachsen','weiter','summe'];
  if(neu()){const V=A.filter(x=>x.vergleich&&!(gross()&&x.firmaMax)&&S.users<=maxi(x)&&!NEED.some(([k])=>S[k]&&!x[k==='eud'?'eu':k])).map(x=>({x,c:liste(x,Math.max(S.users,x.min))})).sort((p,q)=>p.c-q.c),w=V.find(p=>p.x.empfehlen)||V[0],mx=Math.max(1,...V.map(l=>l.c));
    $('urteil').innerHTML=`<p>Unser Vorschlag</p><h2>${w?`Günstigster passender Einstieg: ${name(w.x)}`:'Kein Abo erfüllt alle Anforderungen'}</h2>${w?`<b class="big num">${jahr(w.c)}</b><p>im Jahr für ${leute(S.users)}. ${w.x.hinweis}.</p>${kauf(w.x.id,w.x.tool,`${w.x.tool} unverbindlich ansehen`)}`:'<p>Nehmen Sie eine Anforderung heraus.</p>'}`;
    $('alles').hidden=false;$('alth').textContent=`Passende Abos für ${leute(S.users)}`;$('altz').textContent='Im Jahr';$('alts').innerHTML=V.map(({x,c})=>row(name(x),`${monat(c,S.users)} je Person im Monat`,c,mx)).join('');$('mehr').hidden=true;$('weg').textContent='';TIEF.forEach(i=>$(i).hidden=true);miene='';return w?`${jahr(w.c)} im Jahr`:'Kein Treffer'}
  if(nochOffen()){const leer=nochLeer(),t=leer?null:abo(),m=leer?'zu':'wach';if(m!==miene){miene=m;$('guck').innerHTML=`<svg viewBox="-8 14 116 63">${figur(m)}</svg>`}
    $('urteil').innerHTML=leer?'<h2>Hier steht gleich Ihr Preisvergleich</h2><p>Klicken Sie an, was Sie heute nutzen. Dann vergleichen wir Ihren Preis mit allen anderen.</p>':`<p>${t.tool}${S.tar?' '+t.tarif:''}</p><h2>${!S.tar?'Welchen Tarif haben Sie?':'Wie viele Lizenzen zahlen Sie?'}</h2><p>${!S.tar?'Der Name steht auf der Rechnung oder in der Verwaltung Ihres Tools. Sind Sie unsicher, nehmen Sie den kleineren.':'Tragen Sie die Zahl ein. Dann sehen Sie sofort, was andere kosten und was Sie sparen können.'}</p>`;
    $('alles').hidden=true;TIEF.forEach(i=>$(i).hidden=true);$('hint').textContent='';return''}
  const U=urteilVon(E),{r,s,w}=U,{a,g,best,bleiben,heute,akt}=r,ges=summe(),plan=best?.plan&&best.plan!==r.R[0]?best.plan:null;
  const rl=rangliste(r),Z=zeilen(U.an);
  // Lohnt es sich, eine Anforderung zu überdenken?
  let ohne='';if(!r.leer&&(S.multi||S.eud)&&a.id!=='innogpt-203'){const jetzt=best?.c??heute,V=[...(S.multi?[['Mehrere KI-Anbieter',{multi:0},'nurein']]:[]),...(S.eud?[['Daten in der EU',{eud:0},'ohneeu']]:[]),...(S.multi&&S.eud?[['Beides zusammen',{multi:0,eud:0},'locker']]:[])].map(([t,x,tu])=>{const q=wege({...E,...x},DAT,S.o,gross()),z=anteile(q);return{t,tu,d:jetzt-(q.best?.c??q.heute),q,z}}).filter(v=>v.d>=50);
    const L=V.filter((v,i)=>!V.slice(0,i).some(w=>w.d>=v.d-1));if(L.length)ohne=`<div class="tipp vorg"><b>So wird es günstiger</b>${L.map(v=>`<p><span>${v.t==='Beides zusammen'?'Ohne beide Wünsche':`Ohne den Wunsch „${v.t}“`} sparen Sie <b>${jahr(v.d)} im Jahr</b>.<small>Dann passt ${v.q.best.plan.name} für ${eur(v.z.neu)}${v.q.best.plan.auf?' Aufpreis':''} je Person im Monat.</small></span><button type="button" class="kopie" data-tu="${v.tu}" aria-label="Ohne ${v.t} ansehen">So rechnen</button></p>`).join('')}</div>`}
  const luecke=eigenFehlt(a),K=kopf(U,rl,!!ohne);
  const teil=t=>`<li><b class="kreis">${n0.format(t.n)}</b><span>${t.weg?'Lizenz kündigen':t.name}<small>${t.weg?'nutzen es nie':t.c>.5?`${plan?.auf&&!t.frei?'+':''}${monat(t.c,t.n)} je Person im Monat${t.text?', '+t.text:''}`:`0\u00a0€, ${t.text||''}`}</small></span></li>`;
  const e=r.leer?'':`${best?`<ul class="teile">${best.teile.map(teil).join('')}</ul>`:''}${plan?kauf(plan.x.id,plan.x.tool,`${plan.id==='copilot-paket'?'Microsoft 365 mit Copilot':plan.id==='gemini'?'Google Workspace':plan.x.tool} unverbindlich ansehen`):''}<ul>${rl.platz>1&&akt&&!luecke.length?li('Ihr Preis im Vergleich',`Platz ${rl.platz} von ${rl.gut.length}`):''}${!akt?'':best?li('Kosten je Person, die es nutzt',`${eur(heute/12/Math.max(1,akt))} → ${eur(best.c/12/Math.max(1,akt))}`):''}${best?.wechsel&&bleiben?li('Ohne Toolwechsel möglich','−'+jahr(bleiben.spar)):''}${best?li('Gilt ab',w.ab):''}</ul>`;
  const m=best?'wach':'zwinker';if(m!==miene){miene=m;$('guck').innerHTML=`<svg viewBox="-8 14 116 63">${figur(m)}</svg>`}
  const wz=g.bekannt?Math.round(akt/g.n*5):2;if(wz!==wachheit&&$('tiere')){wachheit=wz;tiere=[0,1,2,3,4].map(n=>n<wz);$('tiere').innerHTML=reihe(tiere)}
  const k=Math.min(g.n,30),kT=Math.round(g.T/g.n*k),kG=Math.min(k-kT,Math.round(g.G/g.n*k)),herde=g.bekannt?`<div class="herde"><div aria-hidden="true">${Array.from({length:k},(_,q)=>q<kT?koala('wach','#0b0e16','#dbe7ff'):q<kT+kG?koala('zwinker','#2453e0','#dbe7ff'):koala('zu','#0b0e16','#dbe7ff','z')).join('')}</div><p>${[[g.T,'täglich'],[g.G,'ab und zu'],[g.S,'nie']].filter(x=>x[0]).map(x=>n0.format(x[0])+' '+x[1]).join(', ')}</p></div>`:'';
  $('urteil').innerHTML=`<p>${K.k}</p><h2>${K.u}</h2>${K.z2||!K.b?`<p>${K.z}</p>${K.b?'':ohne}`:''}${K.b?`<b class="big num">${K.b}</b><p>${K.z2||K.z}</p>`:''}${Z.length>1?`<ul class="woher">${Z.map(([t,v])=>li(t,'−'+jahr(v))).join('')}</ul>`:''}${herde}${e}${K.b?ohne:''}${r.basis&&S.viel<0?`<p class="tipp"><b>Braucht wirklich jeder ${a.tarif.split(' ').at(-1)}?</b> Jede Person, der ${name(r.basis)} reicht, spart ${jahr(Math.max(0,(S.preis?S.preis*12:liste(a,1))-liste(r.basis,1)))} im Jahr. Tragen Sie links ein, wie viele es wirklich brauchen.</p>`:''}${r.knapp&&best&&!K.z2?`<p class="tipp"><b>Noch etwas günstiger:</b> Mit ${r.knapp.plan.name} wären es ${jahr(best.c-r.knapp.c)} weniger. Dafür lohnt sich ein Wechsel kaum.</p>`:''}${a.vertrag&&plan?'<p class="tipp"><b>Bitte beachten:</b> Ein Firmenvertrag bietet mehr Kontrolle und Sicherheit als ein Team-Abo. Prüfen Sie das mit Ihrer IT. Der Preisabstand ist auch ein gutes Argument beim Verhandeln.</p>':''}${best?.jahr?'<p class="tipp"><b>Bitte beachten:</b> Bei jährlicher Zahlung binden Sie sich meist für zwölf Monate.</p>':''}${a.privat?`<p class="tipp"><b>Privates Abo in der Firma:</b> ${name(a)} hat keinen Vertrag zur Auftragsverarbeitung. Kundendaten gehören dort nicht hinein. ${(z=>z?`Firmentarife mit diesem Vertrag gibt es ab ${eur(z.p)}${z.auf?' Aufpreis':z.p>0?'':' extra'} je Person (${z.name}).`:'Firmentarife bieten diesen Vertrag.')(rangliste(r).gut.find(x=>!x.eigen))}</p>`:''}${plan?.auf&&plan.id==='copilot-paket'&&!S.ob?`<p class="tipp"><b>Angenommen:</b> Sie arbeiten mit Microsoft 365 Business ${S.m==='basic'?'Basic':S.m==='premium'?'Premium':'Standard'}. Stimmt das nicht, ändern Sie es bei Frage 3.</p>`:''}${!S.bk&&!a.vertrag||!S.gk?`<p class="small" style="margin-top:12px">Gerechnet mit ${[!S.bk&&!a.vertrag&&'jährlicher Zahlung',!S.gk&&'höchstens 300 Personen in der Firma'].filter(Boolean).join(' und ')}. Stimmt das nicht, wählen Sie es aus.</p>`:''}${!S.ob&&!S.om&&!r.leer&&!r.buero&&abo().tool!=='Microsoft Copilot'?'<p class="tipp"><b>Vielleicht geht es noch günstiger:</b> Sagen Sie uns bei Frage 3, womit Sie im Büro arbeiten. In Microsoft 365 und Google Workspace ist KI oft schon enthalten oder billiger.</p>':''}${plan?.drin?'<p class="tipp"><b>Angenommen:</b> Sie haben Workspace Business Standard oder mehr. Haben Sie Business Starter, ändern Sie es bei Frage 3. Testen Sie Gemini, bevor Sie kündigen.</p>':''}${gross()&&a.firmaMax?`<p class="tipp"><b>Bitte prüfen:</b> ${name(a)} gibt es laut Anbieter nur für Firmen bis 300 Nutzer.</p>`:''}${!g.bekannt&&!r.leer&&!r.buero?'<p class="tipp"><b>Es wird noch genauer:</b> Tragen Sie ein, wie viele es täglich und wie viele es nur ab und zu nutzen. <button type="button" class="kopie" id="frage">Jetzt eintragen</button></p>':''}${ges?`<a class="gesamtlink" href="#summe">Alle ${ges.n} Tools zusammen: <b>${jahr(ges.sum)} weniger</b> ↓</a>`:''}`;if($('frage'))$('frage').onclick=()=>$('tgl').focus();
  preise(U);wegeTafel(U);punkte(U);wert(U);wachsen(U);weiter(U);
  $('hint').textContent=a.privat?`${name(a)} kostet ${eur(a.brutto)} mit Steuer. Damit der Vergleich stimmt, rechnen wir ohne Steuer.`:S.users<a.min?`${name(a)} gibt es erst ab ${a.min} Lizenzen. Sie zahlen also ${a.min}, auch wenn Sie weniger brauchen.`:a.geschaetzt&&!S.preis?'60 $ ist ein berichteter Richtwert, OpenAI nennt keinen Preis. Tragen Sie Ihren Vertragspreis ein.':S.tgl>=0&&S.sel<0&&g.G?`Die übrigen ${n0.format(g.G)} zählen wir als „ab und zu“, bis Sie etwas anderes eintragen.`:!g.bekannt?'Eine Schätzung reicht. Genaue Zahlen stehen in der Verwaltung Ihres Tools.':S.users>maxi(a)?'Ab dieser Größe gibt es meist individuelle Preise. Tragen Sie Ihren Preis ein.':a.verbrauch&&!S.verb?'Kommt Verbrauch dazu? Der Betrag steht auf der Monatsrechnung.':'';
  return ges?`Alle ${ges.n} Tools: ${jahr(ges.sum)} weniger`:s.b?(best?`${s.b} weniger im Jahr`:'Ihr Ergebnis ist fertig'):'Zahlen eintragen'}
// Bericht zum Drucken: alle Tools, Preisvergleich, nächste Schritte, Annahmen, Prüfdatum
function bericht(){const L=(echte().length?alleTools():[urteilVon(S.liste[S.akt])]).filter(x=>!x.r.leer),z=k=>L.reduce((p,x)=>p+x.r[k],0),h=z('heute'),sum=z('sum'),fest=z('fest'),fehlt=L.filter(x=>!x.r.g.bekannt);
  $('bericht').innerHTML=`<p class="marke"><img src="${basis}/logo.svg" width="38" height="38" alt=""><b>CostKoala</b> KI-Kostencheck vom ${now.toLocaleDateString('de-AT',{day:'numeric',month:'long',year:'numeric'})}</p>
<h1>${sum>.5?`${jahr(sum)} weniger KI-Kosten im Jahr möglich`:`KI-Kosten: ${jahr(h)} im Jahr`}</h1><p>${sum>.5?`Heute zahlt die Firma ${jahr(h)} im Jahr für ${L.length===1?name(L[0].r.a):L.length+' KI-Tools'}. Ohne ein Tool zu wechseln sind ${jahr(fest)} weniger möglich, mit unserer Empfehlung ${jahr(sum)}. ${woher(L)}`:'Mit den eingetragenen Zahlen finden wir derzeit nichts zu sparen.'}</p>
<table><thead><tr><th>Tool</th><th class="r">Täglich / ab und zu / nie</th><th class="r">Heute</th><th class="r">Ohne Wechsel</th><th class="r">Unsere Empfehlung</th></tr></thead><tbody>${L.map(({r})=>`<tr><td>${name(r.a)}</td><td class="r">${r.g.bekannt?`${r.g.T} / ${r.g.G} / ${r.g.S}`:r.g.n+' Lizenzen'}</td><td class="r">${jahr(r.heute)}</td><td class="r">${minus(r.fest)}</td><td class="r">${minus(r.sum)}</td></tr>`).join('')}${L.length>1?`<tr class="gesamt"><td>Zusammen</td><td></td><td class="r">${jahr(h)}</td><td class="r">${minus(fest)}</td><td class="r">${minus(sum)}</td></tr>`:''}</tbody></table><p class="klein">Alle Beträge im Jahr.</p>
${L.map(({r,w})=>`<h2>${name(r.a)}</h2>${r.best?`<p>${r.best.titel}: ${jahr(r.best.c)} statt ${jahr(r.heute)} im Jahr. Gilt ab ${w.art==='datum'?w.ab:'der '+w.ab.replace('nächster','nächsten')}.</p><ul>${r.best.teile.map(t=>`<li>${leute(t.n)}: ${t.name}${t.weg?'':`, ${monat(t.c,t.n)} je Person im Monat`}${t.text?` (${t.text})`:''}</li>`).join('')}</ul>`:'<p>So lassen, der Preis passt.</p>'}<p class="klein">Preis je Person im Monat bei ${leute(Math.max(1,r.akt))}: ${r.R.filter(x=>!x.fehlt.length&&!x.klein).map(x=>({n:x.name,p:x.kosten(Math.max(1,r.akt))/12/Math.max(1,r.akt),a:x.auf})).sort((p,q)=>p.p-q.p).slice(0,6).map(x=>`${x.n} ${x.a?'+':''}${eur(x.p)}`).join(', ')}.</p>`).join('')}
<h2>Nächste Schritte</h2><ol><li>Nutzung der letzten 30 Tage im Adminbereich bestätigen.</li><li>Den empfohlenen Weg mit zwei bis fünf Personen zwei Wochen testen.</li><li>Vertragsende und Kündigungsfrist je Tool in den Kalender eintragen.</li><li>Vor einer Änderung einbeziehen: IT, Datenschutz und, falls vorhanden, den Betriebsrat.</li></ol>
<h2>Annahmen</h2><p>Preise meist netto und laut Liste, außer bei selbst eingetragenen Preisen. Dollarpreise umgerechnet mit 1 € = ${RATE.toLocaleString('de-DE')} $. ${fehlt.length?`Ohne Angabe zur Nutzung, gerechnet mit täglicher Nutzung für alle: ${fehlt.map(x=>name(x.r.a)).join(', ')}. `:''}Die Zahlen zu Lizenzen und Nutzung stammen von Ihnen.</p><p class="klein">Preise geprüft: ${L.map(({r})=>`${name(r.a)} am ${tag(r.a.bestaetigt||r.a.geprueft)}`).join(', ')}. Ohne Gewähr. Rechenweg: ${location.host+basis}/so-rechnen-wir/</p>`}
const csv=()=>{const z=v=>v.toFixed(2).replace('.',','),L=alleTools().filter(x=>!x.r.leer),t=[['Tool','Lizenzen','Täglich','Ab und zu','Nie','Heute im Jahr (EUR)','Ersparnis ohne Toolwechsel (EUR)','Ersparnis mit Empfehlung (EUR)','Gilt ab','Empfehlung'],...L.map(({r,rat,w})=>[name(r.a),r.g.n,r.g.bekannt?r.g.T:'',r.g.bekannt?r.g.G:'',r.g.bekannt?r.g.S:'',z(r.heute),z(r.fest),z(r.sum),r.sum>.5?w.ab:'',rat])].map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv;charset=utf-8'}));a.download='KI-Kosten.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const r2q=x=>{const v=10**(1+x/20),e=10**(Math.floor(Math.log10(v))-1);return Math.round(v/e)*e},q2r=v=>Math.round((Math.log10(Math.max(10,v))-1)*20);
const act=()=>document.activeElement;
const setv=(id,v)=>{if(act()!==$(id))$(id).value=v};
function draw(){
  sichern();
  setv('qty',n0.format(S.qty));setv('qtyr',q2r(S.qty));setv('win',n0.format(S.win));setv('wout',n0.format(S.wout));
  $('think').value=S.think;$('ref').value=S.ref;setv('seats',S.bsp&&!neu()?'':n0.format(S.users));setv('tgl',S.tgl>=0?n0.format(S.tgl):'');setv('sel',S.sel>=0?n0.format(S.sel):'');$('fverb').hidden=neu()||!abo()?.verbrauch;setv('viel',S.viel>=0?n0.format(S.viel):'');$('fviel').hidden=neu()||!abo()?.basis;$('viellab').textContent=`Davon brauchen ${abo()?.tarif.split(' ').at(-1)}`;$('fbis').hidden=neu()||S.bill&&!abo()?.vertrag||!!abo()?.privat;$('bis').value=S.bis;$('zusatz').hidden=neu();const bu=neu()?S.o:buero(abo(),S.o),fix=!neu()&&(S.abo==='gemini'||S.abo==='copilot-paket');$('fbuero').hidden=neu()||fix;$('buero').hidden=!neu()&&abo()?.tool==='Microsoft Copilot';const ba=S.ob||S.om||neu();press('buero',ba?OFFICE.findIndex(z=>z[0]===bu):-1);const fest=!neu()&&abo()?.tool==='Microsoft Copilot';$('fm').hidden=neu()||bu!=='ms'||!!gross()||!(ba||fest);$('fg').hidden=neu()||bu!=='google'||!!gross()||!(ba||fix);press('wsp',S.ob?(S.m==='starter'?0:1):-1);$('fneeds').hidden=!neu()&&(fix||klasse(abo())==='premium');setv('rech',S.rech||'');setv('verb',S.verb?n0.format(S.verb):'');setv('rabatt',S.rabatt||'');setv('abnahme',S.abnahme?n0.format(S.abnahme):'');const zp=v=>v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});setv('price',S.preis?zp(S.preis):'');$('price').placeholder=A.length?'Liste: '+zp(liste(abo(),S.users)/12/S.users):'';
  press('tasks',S.task);press('cls',S.k-1);press('eu',S.eu);press('flex',S.flex);press('bill',S.bk||neu()?S.bill:-1);press('gross',S.gk?gross():-1);press('m365',S.ob?M365.findIndex(z=>z[0]===S.m):-1);
  const ap=api(),TT=A.filter(a=>a.tool===TOOLS[S.tool]);
  const lr=nochLeer(),of=nochOffen();$('check').classList.toggle('ohne',of);for(const i of['mengen','zusatz'])$(i).classList.toggle('weg',!neu()&&!S.tar);for(const i of['fbuero','fneeds'])$(i).classList.toggle('weg',of);for(const i of['gross','bill'])$(i).parentNode.classList.toggle('weg',of);$('link').parentNode.classList.toggle('weg',of);
  press('tools',lr?-1:S.tool);[...$('tools').children].forEach((b,i)=>b.classList.toggle('drin',echte().some(({e})=>A.find(a=>a.id===e.abo)?.tool===TOOLS[i])));$('viele').hidden=ap||neu();$('zweit').hidden=!!S.bsp||TT.length<2||echte().filter(({e})=>TT.some(a=>a.id===e.abo)).length>=TT.length;$('fteam').hidden=ap||lr;$('rteam').hidden=$('alles').hidden=ap;if(ap)['wege','punkte','wert','wachsen','weiter','summe'].forEach(i=>$(i).hidden=true);$('fapi').hidden=$('rapi').hidden=$('hebel').hidden=!ap;
  $('ftarif').hidden=TT.length<2;$('bill').parentNode.hidden=!neu()&&!!abo()?.vertrag;$('ftgl').hidden=$('fsel').hidden=$('price').parentNode.hidden=neu();$('seatlab').textContent=neu()?'Personen':'Bezahlte Lizenzen';
  if(!$('ftarif').hidden){$('tarif').innerHTML=TT.map(a=>`<button type="button" id="t-${a.id}" aria-pressed="${!!S.tar&&a.id===S.abo}">${a.tarif}</button>`).join('');TT.forEach(a=>$('t-'+a.id).onclick=()=>{S.abo=a.id;S.tar=1;S.preis=S.verb=0;S.viel=-1;S.multi=a.multi;S.eud=a.tool==='Microsoft Copilot'?0:a.eu;draw();$('t-'+a.id).focus()})}
  NEED.forEach(([k],i)=>$('needs').children[i].setAttribute('aria-pressed',!!S[k]));
  levers(calc());if(!ap&&A.length)$('peek').textContent=check();
  try{localStorage.setItem('costkoala4',JSON.stringify(S))}catch{}
}
const FARBE=['#d8f0e4','#dbe7ff','#ffe9e0','#ffe47a'];pills('tools',TOOLS.map((t,i)=>`<i style="--f:${FARBE[i%4]}" aria-hidden="true">${['?','{}','+'][i-(TOOLS.length-3)]??t.replace('Microsoft ','').replace('Google ','')[0]}</i><span>${t}</span>`),'tool');[...$('tools').children].forEach((b,i)=>b.onclick=()=>{
  const a=A.find(a=>a.tool===TOOLS[i]);if(a)oeffne(a);else{sichern();S.tool=i}S.gew=1;S.mehr=0;draw()});
$('needs').innerHTML=NEED.map(([k,t])=>`<button type="button" id="n-${k}" aria-pressed="false">${t}</button>`).join('');
NEED.forEach(([k])=>$('n-'+k).onclick=()=>{S[k]=S[k]?0:1;draw()});
$('m365').innerHTML=M365.map(([k,t])=>`<button type="button" id="m-${k}">${t}</button>`).join('');M365.forEach(([k])=>$('m-'+k).onclick=()=>{S.m=k;S.ob=1;draw()});
[...$('gross').children].forEach((b,i)=>b.onclick=()=>{S.gross=i;S.gk=1;draw()});
$('zweit').onclick=()=>{const da=S.liste.map(e=>e.abo),a=A.find(a=>a.tool===TOOLS[S.tool]&&!da.includes(a.id));if(a){oeffne(a,1);S.tar=1;draw();$('seats').focus()}};
$('bis').innerHTML='<option value="">Weiß ich nicht</option><option value="m">Monatlich kündbar</option>'+Array.from({length:37},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()+i,15),v=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;return`<option value="${v}">${monatText(v)}</option>`}).join('');
$('bis').onchange=e=>{S.bis=e.target.value;draw()};
$('mehr').onclick=()=>{S.mehr=S.mehr?0:1;draw()};
pills('tasks',T.map(t=>t[0]),'task');pills('cls',['Einfach','Solide','Stark','Spitze'],'k');pills('eu',['Egal','In der EU','Nur europäische Anbieter'],'eu');pills('flex',['Sofort','Bis zu 24 Stunden'],'flex');pills('bill',['Jährlich','Monatlich'],'bill');
$('ref').innerHTML=O.map(o=>`<option value="${o.id}">${o.m} (${o.p})</option>`).join('');
// Schlafende Koalas lassen sich wecken
$('tiere')?.addEventListener('click',e=>{const t=e.target.closest('.tier');if(!t)return;tiere[t.dataset.n]=!tiere[t.dataset.n];$('tiere').innerHTML=reihe(tiere)});
const num=(id,key,min,max)=>{$(id).addEventListener('input',e=>{const v=Math.min(max,parse(e.target.value));if(!v&&key!=='win')return;S[key]=Math.max(min,v);if(key!=='users')S.task=-1;draw()});$(id).addEventListener('blur',()=>{$(id).value=n0.format(S[key])})};
num('qty','qty',1,1e8);num('win','win',0,60000);num('wout','wout',1,20000);const zahlen=(id,f)=>$(id).addEventListener('input',e=>{const v=parse(e.target.value);if(v){S.bsp=0;f(Math.min(100000,v));draw()}});
zahlen('seats',v=>{S.users=v;for(const k of['tgl','sel','viel'])if(S[k]>v)S[k]=v;if(S.tgl>=0&&S.sel>=0&&S.tgl+S.sel>v)S.sel=v-S.tgl});
$('seats').addEventListener('input',e=>{if(!e.target.value.trim()&&!neu()){S.bsp=1;draw()}});
for(const k of['tgl','sel'])$(k).addEventListener('input',e=>{const t=e.target.value.trim(),o=k==='tgl'?'sel':'tgl';const mx=S.bsp?1e5:S.users;S[k]=t?Math.min(mx,parse(t)):-1;if(S[k]>=0&&S[o]>=0&&S[k]+S[o]>mx)S[o]=mx-S[k];draw()});
$('fragen').addEventListener('input',e=>{S.f=+e.target.value;draw()});
$('buero').innerHTML=OFFICE.map(([k,t])=>`<button type="button" id="o-${k}">${t}</button>`).join('');OFFICE.forEach(([k])=>$('o-'+k).onclick=()=>{S.o=k;S.m='standard';S.om=1;S.ob=k==='ms'||k==='google'?0:1;draw()});
$('wsp').innerHTML=WORK.map(([k,t])=>`<button type="button" id="g-${k}">${t}</button>`).join('');WORK.forEach(([k])=>$('g-'+k).onclick=()=>{S.m=k;S.ob=1;draw()});
$('price').addEventListener('input',e=>{const v=parseFloat(e.target.value.replace(/\./g,'').replace(',','.'));S.preis=v>0&&v<2000?v:0;draw()});
const euroZahl=t=>parseFloat(t.replace(/\./g,'').replace(',','.'))||0;
$('viel').addEventListener('input',e=>{const t=e.target.value.trim();S.viel=t?Math.min(S.bsp?1e5:S.users,parse(t)):-1;draw()});
$('rech').addEventListener('input',e=>{S.rech=Math.min(1e8,Math.max(0,euroZahl(e.target.value)));draw()});
$('verb').addEventListener('input',e=>{S.verb=Math.min(1e7,Math.max(0,euroZahl(e.target.value)));draw()});
$('rabatt').addEventListener('input',e=>{S.rabatt=Math.min(90,Math.max(0,euroZahl(e.target.value)));draw()});
$('abnahme').addEventListener('input',e=>{S.abnahme=Math.min(1e8,Math.max(0,euroZahl(e.target.value)));draw()});
for(const i of['seats','tgl','sel','price','verb','rabatt','abnahme','viel','rech'])$(i).addEventListener('blur',()=>setTimeout(draw));
const kurz=(b,t,z)=>{b.textContent=t;setTimeout(()=>b.textContent=z,1800)};
// Der Link trägt die Zahlen hinter dem #. Dieser Teil bleibt im Browser und erreicht keinen Server.
const teil=()=>{sichern();const L=echte().map(x=>x.e);return location.origin+location.pathname+'#t='+(L.length?L:[S.liste[S.akt]]).map(e=>[e.abo,e.users,e.tgl>=0?e.tgl:'',e.sel>=0?e.sel:'',e.bill,e.preis||'',e.verb||'',e.viel>=0?e.viel:'',e.m,e.bis,NEED.map(([k])=>e[k]?1:0).join('')].join('_')).join('~')+(S.om?'&o='+S.o:'')+(gross()?'&g=1':'')};
const teilen=async b=>{const alt=b.textContent;try{await navigator.clipboard.writeText(teil());kurz(b,'Link kopiert',alt)}catch{kurz(b,'Kopieren nicht möglich',alt)}},drucke=()=>{sichern();bericht();window.print()};
$('link').onclick=()=>teilen($('link'));$('pdf').onclick=drucke;addEventListener('beforeprint',()=>{if(!api()&&!neu()&&!nochOffen())bericht()});
$('check').addEventListener('click',async e=>{const b=e.target.closest('[data-tu],[data-auf],[data-weg]');if(!b)return;const d=b.dataset;
  if(d.weg!==undefined)entferne(+d.weg);else if(d.auf!==undefined){sichern();auf(+d.auf);auf(aufraeumen(S.akt));draw();if(b.closest('#summe'))$('kostencheck').scrollIntoView()}
  else if(d.tu==='pdf')drucke();else if(d.tu==='csv')csv();else if(d.tu==='link')teilen(b);else if(['locker','nurein','ohneeu'].includes(d.tu)){if(d.tu!=='ohneeu')S.multi=0;if(d.tu!=='nurein')S.eud=0;draw()}else if(d.tu==='mail')try{await navigator.clipboard.writeText($('mailtext').textContent);kurz(b,'Kopiert','Text kopieren')}catch{kurz(b,'Bitte von Hand kopieren','Text kopieren')}});
$('qtyr').oninput=e=>{S.qty=r2q(+e.target.value);S.task=-1;draw()};
$('think').onchange=e=>{S.think=+e.target.value;draw()};
$('ref').onchange=e=>{S.ref=+e.target.value;draw()};
$('copy').onclick=async()=>{const b=$('copy');try{if(!summary)throw 0;await navigator.clipboard.writeText(summary);b.textContent='Kopiert'}catch{b.textContent='Kopieren nicht möglich'}setTimeout(()=>b.textContent='Ergebnis kopieren',1800)};
const alt=(now-new Date(live?.geprueft||'2026-12-31T17:00Z'))/36e5;
$('age').textContent=(live?`Zuletzt geprüft am ${dat(live.geprueft)} um ${new Date(live.geprueft).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Vienna'})} Uhr. Hoster und Abos prüfen wir einmal am Tag, soweit ihre Preisseiten automatisch lesbar sind.`:'Abgerufen am 31.12.2026.')+(alt>48?' Die Aktualisierung ist überfällig, einzelne Preise können überholt sein.':'');
const merge=o=>{if(o&&typeof o==='object')for(const k in D)if(typeof o[k]===typeof D[k])S[k]=o[k];if(!O[S.ref])S.ref=1;if(!A.some(a=>a.id===S.abo))S.abo='chatgpt';if(!TOOLS[S.tool])S.tool=0;S.liste=(Array.isArray(S.liste)?S.liste:[]).filter(e=>e&&A.some(a=>a.id===e.abo)).map(e=>({...frisch(A.find(a=>a.id===e.abo)),...e}));if(!S.liste.length)S.liste=[frisch(A.find(a=>a.id===S.abo)||A[0])];S.akt=Math.min(Math.max(0,S.akt|0),S.liste.length-1);const ohne=S.tool>=TOOLS.length-2?S.tool:-1;auf(S.akt);if(ohne>=0)S.tool=ohne;if(echte().length)S.gew=1};
const geteilt=()=>{const hs=location.hash.match(/^#t=([^&]+)(?:&o=(\w+))?(&g=1)?/);if(hs){const L=decodeURIComponent(hs[1]).split('~').slice(0,20).map(t=>{const[id,l,n,k,b,p,v,vi,m,bi,f]=t.split('_'),x=A.find(y=>y.id===id),z=(w,mx)=>Math.min(mx,Math.max(0,+w||0));if(!x)return null;const us=Math.floor(z(l,1e5))||1;return{...frisch(x,0),users:us,tgl:n===''?-1:Math.floor(z(n,us)),sel:k===''?-1:Math.floor(z(k,us)),bill:b==='1'?1:0,preis:z(p,2000),verb:z(v,1e7),viel:vi===''||vi===undefined?-1:Math.floor(z(vi,us)),m:[...M365,...WORK].some(k=>k[0]===m)?m:'standard',bis:/^(m|\d{4}-\d\d)$/.test(bi)?bi:'',...Object.fromEntries(NEED.map(([k],i)=>[k,+(f?.[i]==='1')]))}}).filter(Boolean);if(L.length){S.liste=L;S.gew=S.gk=1;S.om=+!!hs[2];S.gross=hs[3]?1:0;if(OFFICE.some(x=>x[0]===hs[2]))S.o=hs[2];auf(0);setTimeout(()=>$('kostencheck').scrollIntoView(),60);return}}
  const q=new URLSearchParams(location.search),a=q.get('a');if(q.get('m')==='api'){S.tool=TOOLS.length-2;return}if(!a)return;const x=A.find(y=>y.id===a),z=(k,m)=>Math.min(m,Math.max(0,+q.get(k)||0));if(!x&&a!=='neu')return;S.gew=1;if(x){S.liste=[{...frisch(x),tar:1}];auf(0)}S.tool=x?TOOLS.indexOf(x.tool):TOOLS.length-1;if(x)S.abo=x.id;S.users=Math.floor(z('l',100000))||1;S.tgl=q.has('n')?Math.floor(z('n',S.users)):-1;S.sel=-1;S.bill=z('b',1)?1:0;S.preis=z('p',2000);S.verb=z('v',1e7);S.bsp=+(q.get('e')==='1');NEED.forEach(([k],i)=>S[k]=+(q.get('f')?.[i]==='1'))};
const start=d=>{try{merge(JSON.parse(localStorage.getItem('costkoala4')))}catch{}merge(d);geteilt();draw()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(start):start(hot?.data??{});
})();
