// Preisverlauf: hält jede Änderung in seite/preisverlauf.json fest und rechnet „vor 30 Tagen“ aus.
// Ein Punkt ist [Datum, [Werte], Quelle]. Werte: privat [Monat], Firma [Jahr, Monat], Modell [Eingabe, Ausgabe].
// Ohne Quelle stammt der Punkt aus unserer eigenen Aufzeichnung.
export const schluessel={privat:x=>'p:'+x.id,firma:x=>`f:${x.tool} ${x.tarif}`,modell:x=>`m:${x.anbieter} ${x.modell}`};
const gleich=(a,b)=>a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<=1e-6*Math.max(1,x));
// Heutige Preise mit dem letzten Punkt vergleichen. Gibt die Zahl der neuen Punkte zurück
export function verfolge(D,V,heute){let neu=0;
  const merke=(k,name,waehrung,werte)=>{const e=V.preise[k]??=(neu++,{name,waehrung,p:[[heute,werte]]}),l=e.p.at(-1);e.name=name;
    if(gleich(l[1],werte))return;neu++;
    // Zweite Änderung am selben Tag ersetzt die erste. Andere Währung beginnt neu
    if(e.waehrung!==waehrung){e.waehrung=waehrung;e.p=[[heute,werte]]}else if(l[0]===heute&&e.p.length>1)l[1]=werte;else e.p.push([heute,werte])};
  for(const x of D.privat)merke(schluessel.privat(x),`${x.tool} ${x.tarif}`,x.waehrung||'€',[x.preis]);
  for(const x of D.abos)if(!x.vertrag&&!x.individuell&&!x.privat&&x.tarif)merke(schluessel.firma(x),`${x.tool} ${x.tarif}`,x.waehrung,x.stufen[0].slice(1,3));
  for(const x of D.angebote)merke(schluessel.modell(x),x.modell,x.waehrung,[x.input,x.output]);
  return neu}
export const tage=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*864e5).toISOString().slice(0,10);
// Preis an einem Tag, oder null, wenn er damals noch nicht bekannt war
export const am=(e,d)=>e.p.filter(x=>x[0]<=d).at(-1)?.[1]??null;
export const wandel=(alt,neu)=>{const i=alt.map((a,i)=>neu[i]/a-1);return i.reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a,0)};
// Alle Änderungen ab 2 %, neueste zuerst. Kleinere sind meist nur Umrechnung
export const aenderungen=V=>[...Object.entries(V.preise).flatMap(([k,e])=>e.p.slice(1).map((x,i)=>({art:k[0],id:k,name:e.name,waehrung:e.waehrung,datum:x[0],alt:e.p[i][1],neu:x[1],quelle:x[2]}))),...V.chronik].map(x=>({...x,w:wandel(x.alt,x.neu)})).filter(x=>Math.abs(x.w)>=.02).sort((a,b)=>b.datum.localeCompare(a.datum)||a.name.localeCompare(b.name));
