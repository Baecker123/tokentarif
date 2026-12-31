// Kostencheck: reine Rechnung ohne Anzeige, damit sie sich prüfen lässt. Die Regeln stehen offen in /so-rechnen-wir/.
export const NEED=[['multi','Mehrere KI-Anbieter'],['eud','Daten standardmäßig in der EU'],['ms','In Microsoft 365']];
export const M365=[['basic','Business Basic'],['standard','Business Standard'],['premium','Business Premium'],['anders','Anderer Tarif']];
const N='\u00a0',n0=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
export const jahr=v=>n0.format(Math.round(v))+N+'€',maxi=a=>a.stufen.at(-1)[0],name=a=>a.name||(a.tool+' '+a.tarif).trim(),klasse=a=>a.klasse||'team';
const pers=n=>n===1?'1 Person':n0.format(n)+' Personen',liz=n=>n===1?'1 Lizenz':n0.format(n)+' Lizenzen';
// Jahreskosten mit Staffelpreisen: jede Lizenz zum Preis ihrer Stufe
export function liste(a,n,m,kurs){let v=0,p=0;for(const [bis,j,mo] of a.stufen){const k=Math.min(n,bis)-v;if(k<=0)break;p+=k*(m?mo:j);v+=k}const l=a.stufen.at(-1);if(n>v)p+=(n-v)*(m?l[2]:l[1]);return(a.waehrung==='$'?p/kurs:p)*12}
// Ab wann eine Änderung wirkt
export const monatText=s=>{const[j,m]=s.split('-');return new Date(Date.UTC(j,m-1,15)).toLocaleDateString('de-DE',{month:'long',year:'numeric',timeZone:'UTC'})};
export function wirkt(e,a,jetzt=new Date()){
  if(e.bis==='m'||e.bill&&!a.vertrag)return{art:'monat',ab:'nächster Abrechnung'};
  if(/^\d{4}-\d\d$/.test(e.bis)){const[j,m]=e.bis.split('-').map(Number),rest=Math.max(0,(j-jetzt.getFullYear())*12+m-1-jetzt.getMonth())+1;return{art:'datum',ab:monatText(m===12?`${j+1}-01`:`${j}-${String(m+1).padStart(2,'0')}`),ende:monatText(e.bis),rest}}
  return{art:'offen',ab:'Verlängerung'}}
// e: Angaben zu einem Tool. D: {abos,kurs,m365}. grossFirma: mehr als 300 Personen in der Firma
export function pruefe(e,D,grossFirma=0){
  const A=D.abos,a=A.find(x=>x.id===e.abo),K=klasse(a),vt=!!a.vertrag||K==='firma',n=e.users,weiss=!!e.fest,ak=weiss?Math.min(e.aktiv,n):n,frei=n-ak,gross=!!grossFirma||n>300;
  const L=(x,z)=>liste(x,z,e.bill&&!x.vertrag,D.kurs),heute=z=>e.preis?e.preis*z*12:L(a,z),verb=a.verbrauch?e.verb*12:0,m=e.bill?1:0;
  const h=heute(n)+verb,rest=Math.max(ak,Math.min(a.min,n));let nach=heute(rest)+verb;
  if(K==='paket')nach=h-frei*Math.max(0,h/n-D.m365.standard[m]*12);// schlafende Plätze behalten Microsoft 365
  const kurz=h-nach,leer=!!a.individuell&&!e.preis,zuGross=!!(gross&&a.firmaMax);
  const fehlt=x=>NEED.filter(([k])=>e[k]&&!x[k==='eud'?'eu':k]).map(k=>k[1]),darf=x=>ak<=maxi(x)&&!(gross&&x.firmaMax);
  const basis=a.basis&&A.find(x=>x.id===a.basis);
  const V=A.filter(x=>x.id!==a.id&&(K==='premium'?klasse(x)==='premium':K==='plus'||K==='paket'?false:a.id==='copilot-enterprise'?x.id==='copilot':x.vergleich));
  const mit=x=>({x,c:L(x,Math.max(ak,x.min))}),eng=K!=='premium',passt=V.filter(x=>(!eng||!fehlt(x).length)&&darf(x)).map(mit).sort((p,q)=>p.c-q.c);
  const direkt=K==='premium'?passt:passt.filter(p=>p.x.empfehlen||e.ms&&p.x.ms),t=direkt[0],spar=t?nach-t.c:0,abstand=!leer&&spar>=Math.max(200,nach*.15);
  const r={a,K,vt,n,ak,frei,weiss,h,nach,kurz,verb,leer,passt,direkt,t,spar,abstand,basis,zuGross,gross,platz:direkt.filter(p=>p.c<nach-1).length+1,raus:V.filter(x=>eng&&fehlt(x).length),zuViele:V.filter(x=>(!eng||!fehlt(x).length)&&!darf(x)),wechsel:0,art:''};
  if(leer)return{...r,sum:0,danach:0};
  // Copilot einzeln plus Microsoft 365 ist teurer als das Paket aus beidem
  if(a.id==='copilot'&&!gross&&D.m365[e.m]){const pk=e.m==='premium'?D.m365.premiumPaket[m]:(p=>p&&p.stufen[0][1+m])(A.find(x=>x.id==='copilot-paket')),je=pk?D.m365[e.m][m]+heute(rest)/rest/12-pk:0;if(je>.05)Object.assign(r,{paket:{je,preis:pk,alt:D.m365[e.m][m],name:'Microsoft 365 Business '+(e.m==='premium'?'Premium':'Standard')+' mit Copilot'},wechsel:je*12*ak,art:'paket'})}
  // Premium: Wer kommt mit dem einfachen Tarif aus?
  else if(basis){const je=Math.max(0,(heute(rest)-L(basis,rest))/rest),runter=e.viel>=0?Math.max(0,ak-e.viel):0;Object.assign(r,{stufe:{je,runter,bekannt:e.viel>=0},wechsel:runter*je,art:runter?'stufe':''})}
  else if(!vt&&abstand)Object.assign(r,{wechsel:spar,art:'tool'});
  r.sum=kurz+r.wechsel;r.danach=h-r.sum;
  const jz=e.bill&&!vt&&!e.preis&&!r.art?nach-(liste(a,rest,0,D.kurs)+verb):0;r.jz=jz>.5&&K!=='paket'?jz:0;
  return r}
const kl=a=>a.tarif.split(' ').at(-1);
// Urteil in einem Satz: u Überschrift, b große Zahl, z Zusatz, zu Tarif für den Link
export function satz(r,e){
  const{a,K,vt,n,ak,frei,kurz,t,sum,h}=r,lz=liz(frei),weg=frei>0&&kurz>.5,pz=`weniger im Jahr, das sind ${Math.round(sum/h*100)}${N}% Ihrer KI-Kosten.`,jetzt=`im Jahr für ${liz(n)} ${name(a)}.`;
  if(r.leer)return{u:a.vertrag?'Tragen Sie Ihren Vertragspreis ein':'Tragen Sie Ihren Preis je Lizenz ein',b:'',z:(a.vertrag?`${name(a)} hat keinen öffentlichen Preis. `:'')+'Er steht auf Ihrer Rechnung oder im Vertrag.'};
  if(vt){
    if(weg)return{u:`${lz} abgeben`,b:jahr(sum),z:pz};
    if(!r.weiss)return{u:'Prüfen Sie zuerst die Nutzung',b:jahr(h),z:jetzt+' Tragen Sie ein, wie viele Lizenzen wirklich genutzt werden.'};
    return r.abstand?{u:'Alles genutzt. Verhandeln Sie den Preis',b:jahr(h),z:jetzt+' Team-Abos kosten laut Liste weniger. Das ist ein gutes Argument vor der Verlängerung.'}:{u:'Ihr Vertrag passt',b:jahr(h),z:jetzt}}
  if(K==='paket')return weg?{u:`${lz} auf Business Standard ohne Copilot umstellen`,b:jahr(sum),z:pz}:{u:'Passt so, das Paket ist günstig',b:jahr(h),z:jetzt+' Microsoft 365 ist darin enthalten.'};
  if(r.stufe){const g=r.stufe,s=kl(a);
    if(g.bekannt&&g.runter)return{u:`${weg?`${lz} kündigen, `:''}${pers(g.runter)} auf ${r.basis.tarif} umstellen`,b:jahr(sum),z:pz};
    if(weg)return{u:`${lz} kündigen${g.bekannt?'':', dann '+s+' prüfen'}`,b:jahr(sum),z:pz};
    return g.bekannt?{u:`${s} passt, bleiben Sie dabei`,b:jahr(h),z:jetzt}:{u:`Braucht wirklich jeder ${s}?`,b:jahr(g.je),z:`im Jahr spart jede Person, der ${name(r.basis)} reicht. Tragen Sie ein, wie viele ${s} brauchen.`}}
  if(r.art==='paket')return{u:weg?`${lz} kündigen, für den Rest das Paket nehmen`:'Nehmen Sie das Paket mit Microsoft 365',b:jahr(sum),z:pz,zu:'copilot-paket'};
  if(r.art==='tool')return{u:weg?`${lz} kündigen und ${name(t.x)} testen`:`${name(t.x)} testen`,b:jahr(sum),z:pz,zu:t.x.id};
  if(weg)return{u:`${lz} kündigen, das Tool behalten`,b:jahr(sum),z:pz};
  if(r.jz)return{u:'Auf jährliche Zahlung umstellen',b:jahr(r.jz),z:'weniger im Jahr bei gleicher Leistung, dafür mit längerer Bindung.'};
  return{u:!r.direkt.length?'Passt so, bleiben Sie dabei':r.platz===1?'Günstigstes vergleichbares Abo':r.spar>=r.nach*.05?'Etwas teurer als nötig, ein Wechsel lohnt kaum':'Fairer Preis, bleiben Sie dabei',b:jahr(h),z:jetzt}}
// Fertige Mail an den Anbieter
export function mail(r,e){
  const{a,n,ak,frei,kurz}=r,w=wirkt(e,a),weg=frei>0&&kurz>.5;
  return{betreff:`${name(a)}: ${weg?'Lizenzen verringern':'Angebot zur Verlängerung'}`,text:`Guten Tag,

wir nutzen ${name(a)} mit ${liz(n)}. ${weg?`Bei der Prüfung haben wir gesehen, dass nur ${pers(ak)} damit ${ak===1?'arbeitet':'arbeiten'}. Deshalb möchten wir auf ${liz(Math.max(ak,a.min))} verringern.`:'Vor der Verlängerung prüfen wir Preis und Umfang.'}${w.ende?` Unser Vertrag läuft nach unseren Unterlagen bis ${w.ende}.`:''}

Bitte teilen Sie uns mit:
- ${weg?'Ab wann ist das möglich, und bis wann müssen wir es melden?':'Bis wann müssen wir uns für eine Verlängerung entscheiden?'}
- Welcher Preis gilt dann je Lizenz?
- Können wir ungenutzte Lizenzen künftig während der Laufzeit abgeben?
${r.vt&&r.abstand?`
Team-Abos anderer Anbieter kosten laut Listenpreis deutlich weniger. Bitte berücksichtigen Sie das in Ihrem Angebot.
`:''}
Vielen Dank für Ihre Hilfe.

Freundliche Grüße
[Ihr Name]`}}
