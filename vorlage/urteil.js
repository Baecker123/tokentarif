// Kostencheck: reine Rechnung ohne Anzeige, damit sie sich prüfen lässt. Die Regeln stehen offen in /so-rechnen-wir/.
export const NEED=[['multi','Mehrere KI-Anbieter'],['eud','Daten standardmäßig in der EU']];
export const M365=[['basic','Business Basic'],['standard','Business Standard'],['premium','Business Premium'],['anders','Anderer Tarif']];
export const WORK=[['starter','Business Starter'],['standard','Business Standard oder mehr']];
const N='\u00a0',n0=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
export const jahr=v=>n0.format(Math.round(v))+N+'€',maxi=a=>a.stufen.at(-1)[0],name=a=>a.name||(a.tool+' '+a.tarif).trim(),klasse=a=>a.klasse||'team';
const pers=n=>n===1?'1 Person':n0.format(n)+' Personen',liz=n=>n===1?'1 Lizenz':n0.format(n)+' Lizenzen';
// Jahreskosten mit Staffelpreisen: jede Lizenz zum Preis ihrer Stufe
export function liste(a,n,m,kurs){let v=0,p=0;for(const [bis,j,mo] of a.stufen){const k=Math.min(n,bis)-v;if(k<=0)break;p+=k*(m?mo:j);v+=k}const l=a.stufen.at(-1);if(n>v)p+=(n-v)*(m?l[2]:l[1]);return(a.waehrung==='$'?p/kurs:p)*12}
// Ab wann eine Änderung wirkt
export const monatText=s=>{const[j,m]=s.split('-');return new Date(Date.UTC(j,m-1,15)).toLocaleDateString('de-DE',{month:'long',year:'numeric',timeZone:'UTC'})};
export function wirkt(e,a,jetzt=new Date()){
  if(e.bis==='m'||a.privat||e.bill&&!a.vertrag)return{art:'monat',ab:'nächster Abrechnung'};
  if(/^\d{4}-\d\d$/.test(e.bis)){const[j,m]=e.bis.split('-').map(Number),rest=Math.max(0,(j-jetzt.getFullYear())*12+m-1-jetzt.getMonth())+1;return{art:'datum',ab:monatText(m===12?`${j+1}-01`:`${j}-${String(m+1).padStart(2,'0')}`),ende:monatText(e.bis),rest}}
  return{art:'offen',ab:'Verlängerung'}}
// ---- Wege: Wer braucht welches Tool? T nutzen täglich, G ab und zu. Der günstigste Weg gibt jeder Gruppe nur, was sie braucht.
export const OFFICE=[['ms','Microsoft 365'],['google','Google Workspace'],['andere','Etwas anderes']];
export const gruppen=e=>{const n=e.users,T=e.tgl>=0?Math.min(e.tgl,n):e.sel>=0?n-Math.min(e.sel,n):n,G=e.sel>=0?Math.min(e.sel,n-T):n-T;return{n,T,G,S:n-T-G,bekannt:e.tgl>=0||e.sel>=0}};
// Alle Tarife, die für die tägliche Arbeit in Frage kommen, mit Preis je Person und Monat
export function angebote(e,D,o,grossFirma,N){
  const A=D.abos,a=A.find(x=>x.id===e.abo),K=klasse(a),gross=!!grossFirma||e.users>300,m=e.bill?1:0,L=(x,z)=>z?liste(x,Math.max(z,x.min),e.bill&&!x.vertrag,D.kurs):0;
  const fehlt=x=>NEED.filter(([k])=>e[k]&&!x[k==='eud'?'eu':k]).map(z=>z[0]),R=[];
  const eigen=z=>z?(e.preis?e.preis*z*12:L(a,z))+(a.verbrauch?e.verb*12:0):0;
  R.push({id:a.id,x:a,name:name(a),kosten:eigen,eigen:1,fehlt:[]});
  if(a.id==='innogpt-203'){for(const x of A)if(x.vergleich&&!x.office&&!['copilot','gemini','innogpt'].includes(x.id)&&N<=maxi(x)&&!(gross&&x.firmaMax))R.push({id:x.id,x,name:name(x),kosten:z=>L(x,z),fehlt:['p203']});return R}
  const msTool=a.tool==='Microsoft Copilot';
  if(o==='ms'&&a.id!=='copilot-paket'){const p=A.find(x=>x.id==='copilot-paket'),M=D.m365[e.m];
    if(!gross&&M){const pr=e.m==='premium',je=pr?D.m365.premiumPaket[0]-M[0]:p.stufen[0][1+m]-M[m];R.push({id:'copilot-paket',x:p,name:`Microsoft 365 ${pr?'Premium':'Standard'} mit Copilot`,kosten:z=>je*12*z,auf:1,zusatz:'Aufpreis zu Ihrem Microsoft 365',fehlt:fehlt(p),klein:K==='premium'?1:0})}
    else if(a.id!=='copilot-enterprise'){const c=A.find(x=>x.id==='copilot-enterprise');R.push({id:c.id,x:c,name:name(c),kosten:z=>L(c,z),zusatz:'Zusatz zu Ihrem Microsoft 365',fehlt:fehlt(c),klein:K==='premium'?1:0})}}
  const ws=D.workspace,starter=o==='google'&&e.m==='starter'&&ws&&!gross;
  if(starter&&a.id!=='gemini')R.push({id:'gemini',x:A.find(x=>x.id==='gemini'),name:'Google Workspace Business Standard',titel:'Auf Workspace Business Standard aufstocken',kosten:z=>(ws.standard[m]-ws.starter[m])*12*z,auf:1,zusatz:'Aufpreis zu Ihrem Business Starter',fehlt:fehlt(A.find(x=>x.id==='gemini')),klein:K==='premium'?1:0});
  else if(o==='google'&&a.id!=='gemini')R.push({id:'gemini',x:A.find(x=>x.id==='gemini'),name:'Gemini in Google Workspace',kosten:()=>0,drin:1,zusatz:gross?'in Ihrem Workspace-Tarif schon enthalten':'ab Tarif Business Standard schon enthalten',fehlt:fehlt(A.find(x=>x.id==='gemini')),klein:K==='premium'?1:0});
  if(K==='premium')for(const x of A)if(klasse(x)==='premium'&&x.id!==a.id&&N<=maxi(x))R.push({id:x.id,x,name:name(x),kosten:z=>L(x,z),fehlt:fehlt(x)});
  for(const x of A)if(x.vergleich&&x.id!==a.id&&x.id!=='copilot'&&!(x.id==='gemini'&&(o!=='andere'||msTool))&&N<=maxi(x)&&!(gross&&x.firmaMax))R.push({id:x.id,x,name:name(x),kosten:z=>L(x,z),office:x.id==='gemini'?1:0,zusatz:x.id==='gemini'?'ganze Office-Umgebung mit E-Mail':'',fehlt:fehlt(x),klein:K==='premium'||K==='firma'?1:0});
  return R}
// Copilot setzt Microsoft voraus, Gemini in Workspace gehört zu Google
export const buero=(a,o)=>a.tool==='Microsoft Copilot'?'ms':a.id==='gemini'?'google':o;
export function wege(e,D,o,grossFirma=0){
  const g=gruppen(e),{T,G,S,n}=g,a=D.abos.find(x=>x.id===e.abo),K=klasse(a),akt=T+G,msTool=a.tool==='Microsoft Copilot';o=buero(a,o);const R=angebote(e,D,o,grossFirma,Math.max(1,akt)),ich=R[0],heute=ich.kosten(n);
  if(a.individuell&&!e.preis)return{g,a,K,R,akt,heute:0,W:[],leer:1,sum:0,bleiben:null,best:null};
  if(a.id==='gemini'||a.id==='copilot-paket')return paket(e,D,{g,a,K,R,heute,akt,ich});
  // Für „ab und zu“ reicht oft, was schon im Büropaket steckt
  const frei=a.id==='innogpt-203'?null:o==='ms'?{name:'Copilot Chat',text:'schon in Microsoft 365 enthalten'}:o==='google'&&!e.eud?{name:'Gemini in Google Workspace',text:'schon in Workspace enthalten'}:null,W=[];
  // eigener Tarif, bei Premium und Work mit einfachem Tarif für alle, die den großen nicht brauchen
  const basis=a.basis&&D.abos.find(x=>x.id===a.basis),viel=basis&&e.viel>=0?Math.min(e.viel,T):T,B=z=>z&&basis?liste(basis,Math.max(z,basis.min),e.bill,D.kurs):0;
  const eigenT=()=>[...(viel?[{n:viel,name:ich.name,c:ich.kosten(viel)}]:[]),...(T-viel?[{n:T-viel,name:name(basis),c:Math.min(B(T-viel),ich.kosten(T-viel))}]:[])];
  const bau=(id,titel,teile,mehr={})=>{teile=teile.reduce((L,t)=>{const v=L.find(x=>x.name===t.name&&!x.frei===!t.frei);if(v){v.n+=t.n;v.c+=t.c}else L.push({...t});return L},[]);const c=teile.reduce((p,t)=>p+t.c,0);if(heute-c>=-.5||mehr.immer)W.push({id,titel,teile:[...teile,...(S?[{n:S,name:'Lizenz kündigen',c:0,weg:1}]:[])],c,spar:heute-c,...mehr})};
  const gTeil=x=>frei&&G?[{n:G,name:frei.name,c:0,text:frei.text,frei:1}]:G?[{n:G,name:x.name,c:x.kosten(T+G)-x.kosten(T)}]:[];
  if(akt&&(S||viel<T||frei&&G))bau('bleiben',T||!frei?`${a.tool} behalten, aber nur für die, die es brauchen`:`${a.tool} kündigen, ${frei.name} reicht für alle`,[...eigenT(),...gTeil(ich)],{plan:ich});
  if(!akt)bau('bleiben',`${a.tool} kündigen, niemand nutzt es`,[],{plan:ich,ende:1});
  for(const x of R.slice(1)){if(!akt||x.fehlt.length||x.klein||x.office||!T&&frei&&!x.drin)continue;
    if(x.drin)bau('drin',`${x.name} nutzen, das Sie schon bezahlen`,akt?[{n:akt,name:x.name,c:0,text:x.zusatz,frei:1}]:[],{plan:x,wechsel:1});
    else bau('w-'+x.id,x.auf&&msTool?'Copilot im Paket statt als Zusatz buchen':x.titel||(x.auf?'Auf das Paket mit Copilot wechseln':`Zu ${x.name} wechseln`),[...(T?[{n:T,name:x.name,c:x.kosten(T),text:x.zusatz}]:[]),...gTeil(x)],{plan:x,wechsel:x.auf&&msTool?0:1})}
  if(e.bill&&!a.vertrag&&!e.preis){const J=z=>z?liste(a,Math.max(z,a.min),0,D.kurs):0;if(J(n)<heute-1)bau('jahr','Jährlich statt monatlich zahlen',[...(T?[{n:T,name:ich.name,c:J(T)}]:[]),...(frei&&G?[{n:G,name:frei.name,c:0,text:frei.text,frei:1}]:G?[{n:G,name:ich.name,c:J(T+G)-J(T)}]:[])],{plan:ich,jahr:1})}
  W.sort((p,q)=>p.c-q.c||!!p.wechsel-!!q.wechsel);
  // Ein Wechsel muss sich lohnen: mindestens 200 € und 15 % günstiger als das Beste ohne Wechsel
  const bleiben=W.find(w=>!w.wechsel&&w.spar>=1)||null,ab=bleiben?bleiben.c:heute,lohnt=w=>ab-w.c>=Math.max(200,ab*.15);let best=W[0]&&W[0].spar>=1?W[0]:null;const knapp=best?.wechsel&&!lohnt(best)?best:null;if(knapp)best=bleiben;
  return{g,a,K,R,frei,heute,W,best,bleiben,knapp,ab,sum:best?best.spar:0,fest:bleiben?bleiben.spar:0,akt,basis,viel}}
// Büropakete mit KI: Wer sie nicht nutzt, braucht das Büropaket meist trotzdem
function paket(e,D,r){const{g:{T,G,S,n},a,heute,ich}=r,m=e.bill?1:0,W=[],ohne=D.m365.standard[m]*12;
  if(a.id==='copilot-paket'&&G+S&&ohne<heute/n)W.push({id:'bleiben',titel:'Copilot nur für die, die es täglich brauchen',plan:ich,teile:[...(T?[{n:T,name:name(a),c:ich.kosten(T)}]:[]),{n:G+S,name:'Business Standard ohne Copilot',c:ohne*(G+S),text:'Copilot Chat ist auch dort enthalten'}]});
  if(a.id==='gemini'&&S)W.push({id:'bleiben',titel:'Konten kündigen, die niemand mehr nutzt',plan:ich,teile:[...(T+G?[{n:T+G,name:name(a),c:ich.kosten(T+G)}]:[]),{n:S,name:'Konto kündigen',c:0,weg:1}]});
  if(e.bill&&!e.preis){const c=liste(a,n,0,D.kurs);if(c<heute-1)W.push({id:'jahr',titel:'Jährlich statt monatlich zahlen',plan:ich,jahr:1,teile:[{n,name:name(a),c}]})}
  for(const w of W){w.c=w.teile.reduce((p,t)=>p+t.c,0);w.spar=heute-w.c}W.sort((p,q)=>p.c-q.c);const best=W[0]&&W[0].spar>=1?W[0]:null;
  return{...r,W,best,bleiben:best,sum:best?best.spar:0,fest:best?best.spar:0,buero:1}}
// Woher die Ersparnis kommt: besserer Tarif, Gratis-Zugang oder ungenutzte Lizenzen. Dazu der Preis je Person vorher und nachher
export function anteile(r){const b=r.best;if(!b)return null;const pl=r.heute/r.g.n,zahlt=b.teile.filter(t=>!t.weg&&!t.frei),gratis=b.teile.filter(t=>t.frei),nN=b.teile.filter(t=>t.weg).reduce((p,t)=>p+t.n,0),fN=zahlt.length||!b.wechsel?gratis.reduce((p,t)=>p+t.n,0):0;
  let nie=nN*pl,frei=fN*pl,preis=b.spar-nie-frei;
  if(preis<1&&nie+frei>0){const k=b.spar/(nie+frei);nie*=k;frei*=k;preis=0}
  const z=zahlt.reduce((p,t)=>p+t.n,0),einfach=!b.wechsel&&!b.jahr&&preis>0,pN=einfach?zahlt.slice(1).reduce((p,t)=>p+t.n,0)||z:z||gratis.reduce((p,t)=>p+t.n,0);
  return{preis,frei,nie,nN,fN,pN,einfach,jahr:b.jahr&&!b.wechsel?1:0,neu:z?zahlt.reduce((p,t)=>p+t.c,0)/z/12:0,alt:pl/12,schnitt:zahlt.length>1}}
// Was die Nutzung an reiner Rechenleistung kostet, zum aktuellen Tokenpreis des Modells. f = Fragen am Arbeitstag
export const ANNAHME={lesen:1200,schreiben:300,denken:600,tpw:1.6,tage:21};
export const rechenwert=(m,f,kurs)=>{const w=m.waehrung==='$'?1/kurs:1,t=ANNAHME;return f*t.tage*(t.lesen*t.tpw*m.input+(t.schreiben*t.tpw+(m.denkt?t.denken:0))*m.output)*w/1e6};
// Urteil in Worten: u Überschrift, b große Zahl, z Zusatz
export function satz(r){const{a,heute,best,g}=r;
  if(r.leer)return{u:a.vertrag?'Tragen Sie Ihren Vertragspreis ein':'Tragen Sie Ihren Preis je Lizenz ein',b:'',z:(a.vertrag?`${name(a)} hat keinen öffentlichen Preis. `:'')+'Er steht auf Ihrer Rechnung oder im Vertrag.'};
  if(!best)return{u:'Sie zahlen schon den besten Preis',b:jahr(heute),z:`im Jahr. ${r.buero?'Ihre KI steckt schon im Büropaket. Ein zweites KI-Abo brauchen Sie nur, wenn Ihnen etwas Konkretes fehlt.':r.knapp?`${r.knapp.plan.name} wäre ${jahr(r.knapp.spar)} günstiger. Dafür lohnt sich ein Wechsel kaum.`:'Wir finden keinen günstigeren Weg, der alles erfüllt, was Sie brauchen.'}`};
  return{u:`${jahr(best.c)} statt ${jahr(heute)} im Jahr`,b:jahr(best.spar),z:`weniger im Jahr möglich, das sind ${Math.round(best.spar/heute*100)}${N}%.`}}
export const teilText=t=>`${pers(t.n)}: ${t.name}`;
export const rat=r=>r.leer?'Preis eintragen':r.best?`${r.best.titel} (${r.best.teile.map(teilText).join('; ')})`:'So lassen, der Preis passt';
// Fertige Mail an den Anbieter
export function mail(r,e){const{a,g,bleiben,akt}=r,w=wirkt(e,a),ziel=bleiben?bleiben.teile.filter(t=>!t.weg&&!t.frei).reduce((p,t)=>p+t.n,0):akt,weg=ziel<g.n;
  return{betreff:`${name(a)}: ${weg?'Lizenzen verringern':'Angebot zur Verlängerung'}`,text:`Guten Tag,

wir nutzen ${name(a)} mit ${liz(g.n)}. ${weg?`Bei der Prüfung haben wir gesehen, dass nur ${pers(ziel)} den Zugang wirklich ${ziel===1?'braucht':'brauchen'}. Deshalb möchten wir auf ${liz(Math.max(ziel,a.min))} verringern.`:'Vor der Verlängerung prüfen wir Preis und Umfang.'}${w.ende?` Unser Vertrag läuft nach unseren Unterlagen bis ${w.ende}.`:''}

Bitte teilen Sie uns mit:
- ${weg?'Ab wann ist das möglich, und bis wann müssen wir es melden?':'Bis wann müssen wir uns für eine Verlängerung entscheiden?'}
- Welcher Preis gilt dann je Lizenz?
- Können wir ungenutzte Lizenzen künftig während der Laufzeit abgeben?

${r.R.slice(1).some(x=>!x.fehlt.length&&!x.office&&x.kosten(Math.max(1,akt))<r.R[0].kosten(Math.max(1,akt))-1)?'Wir haben mehrere Anbieter verglichen und günstigere Angebote gefunden. Bitte nennen Sie uns deshalb Ihren besten Preis.':'Wir vergleichen derzeit mehrere Anbieter. Bitte nennen Sie uns Ihren besten Preis.'}

Vielen Dank für Ihre Hilfe.

Freundliche Grüße
[Ihr Name]`}}
