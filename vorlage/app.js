import {koala,figur,reihe} from './koala.js';
import {kauf,ziel} from './kauf.js';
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
const D={task:0,qty:5000,win:900,wout:180,think:600,k:2,eu:0,flex:0,ref:1,q:'',tc:0,te:0,cur:'EUR',sort:'cost',dir:1,all:0,users:20,bill:0,tool:0,abo:'chatgpt',aktiv:14,fest:0,preis:0,multi:0,ms:0,eud:0,bsp:1,verb:0,rabatt:0,abnahme:0,art:0,mehr:0};
let S={...D};

const n0=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
const eur=v=>v>=100?n0.format(v)+'\u00a0€':v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+'\u00a0€';
const cents=v=>{const c=v*100;return c.toLocaleString('de-DE',{maximumSignificantDigits:2})+' Cent'};
const parse=s=>+String(s).replace(/[^\d]/g,'')||0;
const toE=(v,c)=>c==='$'?v/RATE:v;
const needEU=()=>S.eu>0;
function cost(o,eu=needEU(),flex=S.flex,out=S.wout){
  const f=(eu&&o.eu>1?o.eu:1)*(flex&&(eu&&o.eu>1?o.be:o.b)?.5:1);
  return S.qty*(S.win*TPW*toE(o.i,o.c)+(out*TPW+(o.t?S.think:0))*toE(o.o,o.c))/1e6*f;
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
  const L=best(S.k),w=L[0],r=O[S.ref],rc=Math.max(cost(r,false,0)*(1-S.rabatt/100),S.abnahme);
  if(!w){$('winner').innerHTML='<p class="who">Kein Modell erfüllt alle Bedingungen.</p><p>Wählen Sie eine leichtere Aufgabe oder lockern Sie die Vorgabe zur Verarbeitung.</p>';$('list').innerHTML='';$('lh').textContent='';$('peek').textContent='Kein Treffer';summary='';return{w,r,rc}}
  const s=rc-w.c;
  $('winner').innerHTML=`<p>Günstigste passende Option</p><b class="big num">${eur(w.c)}</b><p class="who">${w.o.m} bei ${host(w.o)}</p><p>pro Monat, ${cents(w.c/Math.max(1,S.qty))} je Anfrage. Klasse ${KL[w.o.k]}${w.o.est?' (geschätzt)':''}.</p><p class="save">${s>.005?`Heute mit ${r.m}: ${eur(rc)}. <b>Sie sparen ${eur(s)} im Monat${rc>0?` (${Math.round(s/rc*100)}\u00a0%)`:''}.</b>`:`Mit ${r.m} zahlen Sie ${eur(rc)}. <b>Sie sind schon günstig unterwegs.</b>`}</p>`;
  const top=L.slice(0,7),inTop=top.some(x=>x.o.m===r.m),max=Math.max(...top.map(x=>x.c),rc);
  $('lh').textContent=`${L.length} passende Modelle`;
  $('list').innerHTML=top.map(x=>row(x.o.m,`${host(x.o)} · ${KL[x.o.k]}`,x.c,max)).join('')+row(r.m,`${r.p} · Ihr Modell heute`,rc,max,'ref');
  $('peek').textContent=`Ab ${eur(w.c)} im Monat`;
  summary=`KI-Kosten: ${S.task<0?'eigene Angaben':T[S.task][0]}, ${n0.format(S.qty)} Anfragen im Monat\n`+top.map((x,i)=>`${i+1}. ${x.o.m} (${host(x.o)}): ${eur(x.c)} im Monat`).join('\n')+`\nHeute: ${r.m}: ${eur(rc)}\nPreisstand ${stand}, netto, ohne Gewähr`;
  return{w,r,rc};
}
function levers({w,r,rc}){
  $('levlead').textContent=`Berechnet für ${r.m} mit ${n0.format(S.qty)} Anfragen im Monat. Heute kostet das ${eur(rc)}.${S.abnahme&&rc<=S.abnahme?' Das ist Ihre Mindestabnahme: Einsparungen wirken erst nach einer Vertragsänderung.':''}`;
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
const NEED=[['multi','Mehrere KI-Anbieter'],['eud','Daten standardmäßig in der EU'],['ms','In Microsoft 365']];
const tag=d=>dat(d+'T12:00Z'),jahr=v=>n0.format(Math.round(v))+'\u00a0€';
const abo=()=>A.find(a=>a.id===S.abo)||A[0],api=()=>S.tool===TOOLS.length-2,neu=()=>S.tool===TOOLS.length-1;
// Jahreskosten mit Staffelpreisen: jede Lizenz zum Preis ihrer Stufe
function liste(a,n){let v=0,p=0;for(const [bis,j,m] of a.stufen){const k=Math.min(n,bis)-v;if(k<=0)break;p+=k*(S.bill?m:j);v+=k}const l=a.stufen.at(-1);if(n>v)p+=(n-v)*(S.bill?l[2]:l[1]);return toE(p,a.waehrung)*12}
const verb=()=>abo().verbrauch?S.verb*12:0,heute=n=>S.preis?S.preis*n*12:liste(abo(),n),maxi=a=>a.stufen.at(-1)[0];
function check(){
  const a=abo(),n=S.users,weiss=!neu()&&S.fest,ak=weiss?Math.min(S.aktiv,n):n,frei=n-ak,vt=!neu()&&a.vertrag,h=neu()?0:heute(n)+verb(),nach=neu()?0:heute(Math.max(ak,a.min))+verb(),kurz=h-nach;
  const fehlt=x=>NEED.filter(([k])=>S[k]&&!x[k==='eud'?'eu':k]).map(k=>k[1]),V=A.filter(x=>x.vergleich&&(neu()||x.id!==a.id));
  const passt=V.filter(x=>!fehlt(x).length&&ak<=maxi(x)).map(x=>({x,c:liste(x,Math.max(ak,x.min))})).sort((p,q)=>p.c-q.c);
  const t=passt.find(p=>p.x.empfehlen||S.ms&&p.x.ms),spar=t?nach-t.c:0,gut=!neu()&&spar>=Math.max(200,nach*.15),lohnt=gut&&!vt,sum=kurz+(lohnt?spar:0);
  const jz=!neu()&&S.bill&&!vt&&!S.preis?nach-(()=>{S.bill=0;const v=heute(Math.max(ak,a.min))+verb();S.bill=1;return v})():0;
  const direkt=passt.filter(p=>p.x.empfehlen||S.ms&&p.x.ms),platz=direkt.filter(p=>p.c<nach-1).length+1,erste=direkt[0];
  const N=x=>(x.tool+' '+x.tarif).trim(),lz=frei===1?'1 Lizenz':n0.format(frei)+' Lizenzen';
  const li=(k,v)=>`<li><span>${k}</span><b class="num">${v}</b></li>`;let u,b,z,e='',k='';
  if(neu()){const w=passt.find(p=>p.x.empfehlen)||passt[0];u=w?`Günstigster passender Einstieg: ${N(w.x)}`:'Kein Abo erfüllt alle Anforderungen';if(w)k=kauf(w.x.id,w.x.tool,`${w.x.tool} unverbindlich ansehen`);b=w?jahr(w.c):'';z=w?`im Jahr für ${n0.format(n)} Personen. ${w.x.hinweis}.`:'Nehmen Sie eine Anforderung heraus.'}
  else if(a.individuell&&!S.preis){u=vt?'Tragen Sie Ihren Vertragspreis ein':'Tragen Sie Ihren Preis je Lizenz ein';b='';z=(vt?`${N(a)} hat keinen öffentlichen Preis. `:'')+'Er steht auf Ihrer Rechnung oder im Vertrag.'}
  else{
    if(vt)u=(frei&&kurz>0?`${lz} abgeben`:'')+(gut?(frei&&kurz>0?' und nachverhandeln':'Nachverhandeln lohnt sich'):'')||'Ihr Vertrag passt';else u=frei&&kurz>0?(lohnt?`${lz} kündigen und ${N(t.x)} testen`:`Behalten, aber ${frei===1?'1 schlafende Lizenz':n0.format(frei)+' schlafende Lizenzen'} kündigen`):lohnt?`${N(t.x)} testen`:'Passt so, bleiben Sie dabei';
    if(!(kurz>0)&&!lohnt&&!vt){u=jz>.5?'Auf jährliche Zahlung umstellen':!direkt.length?'Kein anderes Abo erfüllt alle Anforderungen':platz===1?'Günstigstes vergleichbares Abo':spar>=nach*.05?'Etwas teurer als nötig, ein Wechsel lohnt kaum':'Fairer Preis, bleiben Sie dabei'}
    if(lohnt)k=kauf(t.x.id,t.x.tool,`${t.x.tool} unverbindlich ansehen`);
    b=sum>0.5?jahr(sum):jz>.5?jahr(jz):jahr(h);z=sum>0.5?`weniger im Jahr, das sind ${Math.round(sum/h*100)}\u00a0% Ihrer KI-Kosten.`:jz>.5?'weniger im Jahr bei gleicher Leistung, dafür mit längerer Bindung.':`im Jahr für ${n0.format(n)} ${n===1?'Lizenz':'Lizenzen'} ${N(a)}. `+(gut?'Vergleichbare Abos kosten deutlich weniger, enthalten aber oft weniger Kontrolle und Sicherheit.':'');
    e=`<ul>${sum>.5||jz>.5||vt?li(`Heute mit ${N(a)}`,jahr(h)+' im Jahr'):''}${verb()?li('Davon Verbrauch',jahr(verb())):''}${kurz>0?li(frei===1?'1 schlafende Lizenz':`${n0.format(frei)} schlafende Lizenzen`,'−'+jahr(kurz)):''}${vt&&gut?li(`Abstand zu ${N(t.x)}`,jahr(spar)):''}${lohnt?li(`Wechsel zu ${N(t.x)}`,'−'+jahr(spar)):''}${sum>.5?li('Danach',jahr(h-sum)+' im Jahr'):''}${weiss?li('Echter Preis je aktiver Person',eur(h/12/Math.max(1,ak))+' im Monat'):li('Jede ungenutzte Lizenz kostet Sie',jahr(n>a.min?h-heute(n-1)-verb():h/n)+' im Jahr')}${jz>.5?li('Jährlich statt monatlich zahlen','−'+jahr(jz)):''}${direkt.length&&!vt?li('Platz im Preisvergleich',`${platz} von ${direkt.length+1}`):''}${!lohnt&&!vt&&erste&&nach-erste.c>1?li(`Günstigstes vergleichbares: ${N(erste.x)}`,'−'+jahr(nach-erste.c)):''}</ul>`}
  const m=neu()?'zwinker':sum>.5||jz>.5||gut?'wach':weiss?'zwinker':'zu';if(m!==miene){miene=m;$('guck').innerHTML=`<svg viewBox="-8 14 116 63">${figur(m)}</svg>`}
  const wz=weiss?(n?Math.round(ak/n*5):5):neu()?5:2;if(wz!==wachheit&&$('tiere')){wachheit=wz;tiere=[0,1,2,3,4].map(n=>n<wz);$('tiere').innerHTML=reihe(tiere)}
  const kopfe=Math.min(n,30),schlaf=frei?Math.max(1,Math.round(frei/n*kopfe)):0;
  const herde=weiss?`<div class="herde"><div aria-hidden="true">${Array.from({length:kopfe},(_,q)=>q<kopfe-schlaf?koala('wach','#0b0e16','#dbe7ff'):koala('zu','#0b0e16','#dbe7ff','z')).join('')}</div><p>${n0.format(ak)} wach, ${n0.format(frei)} ${frei===1?'schläft':'schlafen'}${n>30?` (ein Koala steht für rund ${n0.format(n/30)} Lizenzen)`:''}</p></div>`:'';
  $('urteil').innerHTML=`<p>${neu()?'Unser Vorschlag':'Unser Urteil'}${S.bsp?' für dieses Beispiel':''}</p><h2>${u}</h2>${b?`<b class="big num">${b}</b>`:''}<p>${z}</p>${k}${herde}${e}${!neu()&&a.tipp?`<p class="tipp"><b>Gut zu wissen:</b> ${a.tipp}</p>`:''}${!neu()&&!weiss&&!(a.individuell&&!S.preis)?'<button class="btn gelb" type="button" id="frage">Schlafende Lizenzen finden</button>':''}`;if($('frage'))$('frage').onclick=()=>$('active').focus();
  const leer=a.individuell&&!S.preis,alle=(neu()||leer?[]:[{x:a,c:nach,ref:1}]).concat(passt),L=S.mehr?alle:alle.slice(0,6),mx=Math.max(1,...L.map(l=>l.c));
  $('alth').textContent=neu()?`Passende Abos für ${n0.format(n)} Personen`:`Alternativen für ${n0.format(ak)} ${weiss?'aktive ':''}${ak===1?'Person':'Personen'}, im Jahr`;
  $('alts').innerHTML=L.map(({x,c,ref})=>{const d=Math.round(c-nach);return row(N(x),ref?(vt?'Ihr Vertrag heute':'Ihr Abo heute'):neu()||leer?`${eur(c/12/Math.max(1,ak))} je Person im Monat`:d<0?`${jahr(-d)} weniger`:d?`${jahr(d)} mehr`:'gleich teuer',c,mx,ref?'ref':'',ref?'':`<span class="n">${x.hinweis}. Preis geprüft am ${tag(x.bestaetigt||x.geprueft)}. ${kauf(x.id,x.tool,'Zum Anbieter','kauf')}</span>`)}).join('');
  $('mehr').hidden=alle.length<=6;$('mehr').textContent=S.mehr?'Weniger anzeigen':`${alle.length-6} weitere anzeigen`;
  const raus=V.filter(x=>fehlt(x).length),gross=V.filter(x=>!fehlt(x).length&&ak>maxi(x));
  $('weg').textContent=(vt?'Diese Abos haben Nutzungsgrenzen und oft weniger Kontrolle als ein Firmenvertrag. Nutzen Sie die Preise als Argument in der Verhandlung. ':'')+(raus.length?`Ausgeblendet, weil eine Anforderung fehlt: ${[...new Set(raus.map(x=>x.tool))].join(', ')}. `:'')+(gross.length?`Listenpreis gilt nicht für so viele Personen: ${gross.map(x=>x.tool).join(', ')}.`:'');
  $('hint').textContent=neu()?'':vt?(a.geschaetzt&&!S.preis?'60 $ ist ein berichteter Richtwert, OpenAI nennt keinen Preis. Tragen Sie Ihren Vertragspreis ein.':a.verbrauch&&!S.verb?'Kommt bei Ihnen Verbrauch dazu? Der Betrag steht auf der Monatsrechnung.':''):S.bsp?'20 Lizenzen sind ein Beispiel. Tragen Sie Ihre Zahlen ein.':!weiss?'„Davon genutzt“ deckt schlafende Lizenzen auf. Die Zahl steht meist in der Verwaltung Ihres Tools.':n>maxi(a)?'Ab dieser Größe gibt es meist individuelle Preise. Tragen Sie Ihren Preis ein.':'';
  return b?`${sum>.5||jz>.5?'Sparpotenzial ':'Heute '}${b} im Jahr`:'Kein Treffer';
}
const r2q=x=>{const v=10**(1+x/20),e=10**(Math.floor(Math.log10(v))-1);return Math.round(v/e)*e},q2r=v=>Math.round((Math.log10(Math.max(10,v))-1)*20);
const act=()=>document.activeElement;
const setv=(id,v)=>{if(act()!==$(id))$(id).value=v};
function draw(){
  setv('qty',n0.format(S.qty));setv('qtyr',q2r(S.qty));setv('win',n0.format(S.win));setv('wout',n0.format(S.wout));
  $('think').value=S.think;$('ref').value=S.ref;setv('seats',n0.format(S.users));setv('active',S.fest?n0.format(Math.min(S.aktiv,S.users)):'');$('fverb').hidden=neu()||!abo()?.verbrauch;setv('verb',S.verb?n0.format(S.verb):'');setv('rabatt',S.rabatt||'');setv('abnahme',S.abnahme?n0.format(S.abnahme):'');setv('price',(S.preis||(A.length?liste(abo(),S.users)/12/S.users:0)).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}));
  press('tasks',S.task);press('cls',S.k-1);press('eu',S.eu);press('flex',S.flex);press('bill',S.bill);
  const ap=api(),TT=A.filter(a=>a.tool===TOOLS[S.tool]);
  press('tools',S.tool);$('fteam').hidden=$('rteam').hidden=$('alles').hidden=ap;$('fapi').hidden=$('rapi').hidden=$('hebel').hidden=!ap;
  $('ftarif').hidden=TT.length<2;$('bill').parentNode.hidden=!neu()&&!!abo()?.vertrag;$('factive').hidden=$('price').parentNode.hidden=neu();$('seatlab').textContent=neu()?'Personen':'Lizenzen';
  if(!$('ftarif').hidden){$('tarif').innerHTML=TT.map(a=>`<button type="button" id="t-${a.id}" aria-pressed="${a.id===S.abo}">${a.tarif}</button>`).join('');TT.forEach(a=>$('t-'+a.id).onclick=()=>{S.abo=a.id;S.preis=S.verb=0;draw();$('t-'+a.id).focus()})}
  NEED.forEach(([k],i)=>$('needs').children[i].setAttribute('aria-pressed',!!S[k]));
  levers(calc());if(!ap&&A.length)$('peek').textContent=check();
  try{localStorage.setItem('costkoala1',JSON.stringify(S))}catch{}
}
const FARBE=['#d8f0e4','#dbe7ff','#ffe9e0','#ffe47a'];pills('tools',TOOLS.map((t,i)=>`<i style="--f:${FARBE[i%4]}" aria-hidden="true">${['?','{}','+'][i-(TOOLS.length-3)]??t.replace('Microsoft ','').replace('Google ','')[0]}</i><span>${t}</span>`),'tool');[...$('tools').children].forEach((b,i)=>b.onclick=()=>{
  S.tool=i;const a=A.find(a=>a.tool===TOOLS[i]);if(a){S.abo=a.id;for(const [k] of NEED)S[k]=a[k==='eud'?'eu':k]}S.preis=S.verb=0;draw()});
$('needs').innerHTML=NEED.map(([k,t])=>`<button type="button" id="n-${k}" aria-pressed="false">${t}</button>`).join('');
NEED.forEach(([k])=>$('n-'+k).onclick=()=>{S[k]=S[k]?0:1;draw()});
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
$('verb').addEventListener('input',e=>{S.verb=Math.min(1e7,Math.max(0,euroZahl(e.target.value)));S.bsp=0;draw()});
$('rabatt').addEventListener('input',e=>{S.rabatt=Math.min(90,Math.max(0,euroZahl(e.target.value)));draw()});
$('abnahme').addEventListener('input',e=>{S.abnahme=Math.min(1e8,Math.max(0,euroZahl(e.target.value)));draw()});
for(const i of['seats','active','price','verb','rabatt','abnahme'])$(i).addEventListener('blur',()=>setTimeout(draw));
const kurz=(b,t,z)=>{b.textContent=t;setTimeout(()=>b.textContent=z,1800)};
$('link').onclick=async()=>{const q=new URLSearchParams({a:neu()?'neu':S.abo,l:S.users,b:S.bill,f:NEED.map(([k])=>S[k]?1:0).join('')});if(S.fest)q.set('n',S.aktiv);if(S.preis)q.set('p',S.preis);if(verb())q.set('v',S.verb);
  try{await navigator.clipboard.writeText(location.origin+location.pathname+'?'+q);kurz($('link'),'Link kopiert','Link zum Teilen kopieren')}catch{kurz($('link'),'Kopieren nicht möglich','Link zum Teilen kopieren')}};
$('pdf').onclick=()=>window.print();$('druckdat').textContent=now.toLocaleDateString('de-AT');
$('qtyr').oninput=e=>{S.qty=r2q(+e.target.value);S.task=-1;draw()};
$('think').onchange=e=>{S.think=+e.target.value;draw()};
$('ref').onchange=e=>{S.ref=+e.target.value;draw()};
$('copy').onclick=async()=>{const b=$('copy');try{if(!summary)throw 0;await navigator.clipboard.writeText(summary);b.textContent='Kopiert'}catch{b.textContent='Kopieren nicht möglich'}setTimeout(()=>b.textContent='Ergebnis kopieren',1800)};
const alt=(now-new Date(live?.geprueft||'2026-12-31T17:00Z'))/36e5;
$('age').textContent=(live?`Zuletzt geprüft am ${dat(live.geprueft)} um ${new Date(live.geprueft).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Vienna'})} Uhr. Hoster und Abos prüfen wir einmal am Tag, soweit ihre Preisseiten automatisch lesbar sind.`:'Abgerufen am 31.12.2026.')+(alt>48?' Die Aktualisierung ist überfällig, einzelne Preise können überholt sein.':'');
const merge=o=>{if(o&&typeof o==='object')for(const k in D)if(typeof o[k]===typeof D[k])S[k]=o[k];if(!O[S.ref])S.ref=1;if(!A.some(a=>a.id===S.abo))S.abo='chatgpt';if(!TOOLS[S.tool])S.tool=0};
const geteilt=()=>{const q=new URLSearchParams(location.search),a=q.get('a');if(q.get('m')==='api'){S.tool=TOOLS.length-2;return}if(!a)return;const x=A.find(y=>y.id===a),z=(k,m)=>Math.min(m,Math.max(0,+q.get(k)||0));if(!x&&a!=='neu')return;S.tool=x?TOOLS.indexOf(x.tool):TOOLS.length-1;if(x)S.abo=x.id;S.users=Math.floor(z('l',100000))||1;S.aktiv=Math.floor(z('n',S.users));S.bill=z('b',1)?1:0;S.preis=z('p',2000);S.verb=z('v',1e7);S.fest=q.has('n')?1:0;S.bsp=+(q.get('e')==='1');NEED.forEach(([k],i)=>S[k]=+(q.get('f')?.[i]==='1'))};
const start=d=>{try{merge(JSON.parse(localStorage.getItem('costkoala1')))}catch{}merge(d);geteilt();draw()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(start):start(hot?.data??{});
})();
