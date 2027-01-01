// Holt Preise und Wechselkurs, prüft sie und schreibt seite/preise.json.
// Kleine Änderungen gehen automatisch online, große Sprünge nur nach Freigabe.
import {readFileSync,writeFileSync,appendFileSync,existsSync} from 'node:fs';
import {verfolge} from './verlauf.mjs';
const DATEI='seite/preise.json',VERLAUF='seite/verlauf.csv',GRENZE=.3,FREI=process.env.FREIGEBEN==='true';
const jetzt=new Date(),heute=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna'}).format(jetzt);
const D=JSON.parse(readFileSync(DATEI,'utf8')),meldung=[],verlauf=[];let geaendert=false;
const rund=x=>+x.toPrecision(6),gleich=(a,b)=>Math.abs(a-b)<=1e-6*Math.max(1,a,b);
// Abruf mit zwei Wiederholungen, falls eine Seite kurz nicht antwortet
const hole=async(u,n=2)=>{try{const r=await fetch(u,{headers:{'user-agent':'CostKoala-Preispruefung/1.0'},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);return await r.text()}catch(e){if(!n||/HTTP 4(?!29|08)/.test(e.message))throw e;await new Promise(f=>setTimeout(f,4000));return hole(u,n-1)}};
const versuch=async(name,f)=>{try{await f();return true}catch(e){console.log(`::warning::${name}: ${e.message}`);return false}};

function setze(a,i,o,quelle){
  if(![i,o].every(x=>Number.isFinite(x)&&x>0)){meldung.push(`${a.modell} (${a.anbieter}): ungültiger Preis bei ${quelle}`);return}
  i=rund(i);o=rund(o);if(gleich(i,a.input)&&gleich(o,a.output))return;
  const sprung=Math.max(Math.abs(i/a.input-1),Math.abs(o/a.output-1));
  if(sprung>GRENZE&&!FREI){meldung.push(`${a.modell} (${a.anbieter}): ${a.input}/${a.output} → ${i}/${o} ${a.waehrung} laut ${quelle}. Über 30 %, wartet auf Freigabe.`);return}
  verlauf.push([heute,a.modell,a.anbieter,a.input,a.output,i,o,a.waehrung].join(';'));
  a.input=i;a.output=o;a.geaendert=heute;geaendert=true;
}
// 1. Angekündigte Preisänderungen am Stichtag übernehmen
for(const a of D.angebote)if(a.ab&&heute>=a.ab.datum){
  verlauf.push([heute,a.modell,a.anbieter,a.input,a.output,a.ab.input,a.ab.output,a.waehrung].join(';'));
  a.input=a.ab.input;a.output=a.ab.output;a.geaendert=a.ab.datum;delete a.ab;geaendert=true}
// 2. Wechselkurs der EZB
const ezb=await versuch('EZB',async()=>{
  const x=await hole('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml');
  const k=+x.match(/currency=['"]USD['"]\s+rate=['"]([\d.]+)/)?.[1],d=x.match(/time=['"]([\d-]+)/)?.[1];
  if(!k||!d)throw Error('Format unbekannt');
  if(Math.abs(k/D.kurs-1)>.1&&!FREI){meldung.push(`Wechselkurs springt von ${D.kurs} auf ${k}`);return}
  if(k!==D.kurs||d!==D.kursDatum){D.kurs=k;D.kursDatum=d;geaendert=true}
});
// 3. OpenRouter: große Modelle
const or=await versuch('OpenRouter',async()=>{
  let url='https://openrouter.ai/api/v1/models';const alle=new Map();
  for(let n=0;url&&n<20;n++){const j=JSON.parse(await hole(url));for(const m of j.data)alle.set(m.id,m);url=j.links?.next?new URL(j.links.next,'https://openrouter.ai').href:null}
  if(alle.size<20)throw Error('zu wenige Modelle');
  for(const a of D.angebote.filter(a=>a.openrouter)){
    const m=alle.get(a.openrouter);if(!m){meldung.push(`${a.modell}: Kennung ${a.openrouter} bei OpenRouter nicht gefunden`);continue}
    const i=m.pricing.prompt*1e6,o=m.pricing.completion*1e6,fast=(x,y)=>Math.abs(x/y-1)<.005;
    // OpenRouter nennt manchmal den Regionalpreis (+10 %). Gibt es den Grundpreis dort noch, bleibt er stehen.
    if(fast(i,a.input*1.1)&&fast(o,a.output*1.1)){
      const e=JSON.parse(await hole(`https://openrouter.ai/api/v1/models/${a.openrouter}/endpoints`)).data.endpoints;
      if(e.some(x=>fast(x.pricing.prompt*1e6,a.input)&&fast(x.pricing.completion*1e6,a.output))){console.log(`${a.modell}: Regionalpreis übergangen`);continue}
    }
    setze(a,i,o,'OpenRouter')}
});
// 4. Mistral: Europreise aus der offiziellen Preisliste
const mi=await versuch('Mistral',async()=>{
  const zeilen=(await hole('https://docs.mistral.ai/inference/pricing.md')).split('\n').filter(z=>z.trim().startsWith('|'));
  for(const a of D.angebote.filter(a=>a.anbieter==='Mistral')){
    const z=zeilen.find(z=>z.split('|')[1].replace(/\[([^\]]+)\].*/,'$1').trim()===a.modell),p=z&&[...z.matchAll(/([\d.]+)\s*€|€\s*([\d.]+)/g)].map(m=>+(m[1]||m[2]));
    if(!p||p.length<2){meldung.push(`${a.modell} (Mistral): Zeile nicht lesbar`);continue}
    setze(a,p[0],p.at(-1),'Mistral')}
});
// 5. Einmal täglich: stehen unsere Preise noch auf den Seiten der übrigen Anbieter?
const zahl=s=>s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/(\d),(\d)/g,'$1.$2').replace(/\s+/g,' ');
if(D.seitenGeprueft!==heute){
  D.hinweise=[];
  for(const [name,url] of Object.entries(D.seiten)){
    const ok=await versuch(name,async()=>{
      const t=zahl(await hole(url)),kl=t.toLowerCase();
      for(const a of D.angebote.filter(a=>a.anbieter===name)){
        const treffer=(a.namen||[a.modell]).some(n=>{for(let p=-1;(p=kl.indexOf(n.toLowerCase(),p+1))>=0;){
          const z=[...t.slice(p+n.length,p+n.length+(a.fenster||350)).matchAll(/\d+\.\d+/g)].map(m=>+m[0]),i=z.findIndex(x=>gleich(x,a.input));
          if(i>=0&&z.slice(i+1).some(x=>gleich(x,a.output)))return true}return false});
        if(!treffer)D.hinweise.push(`${a.modell} (${name}): ${a.input}/${a.output} ${a.waehrung} nicht bestätigt, bitte ansehen: ${url}`);else a.bestaetigt=heute}
    });
    if(!ok)D.hinweise.push(`${name}: Seite nicht abrufbar, ${url}`)}
  // Abos: Jahres- und Monatspreis müssen mit Währung auf der Preisseite stehen
  const seiten=new Map();
  for(const a of (D.abos||[]).filter(a=>!a.vertrag&&!a.individuell&&!a.privat)){
    if(!seiten.has(a.url)){let x='';await versuch(a.tool,async()=>{x=zahl(await hole(a.url)).replace(/&euro;/g,'€')});seiten.set(a.url,x)}
    const x=seiten.get(a.url),da=p=>{const n=String(p).replace('.','\\.')+(Number.isInteger(p)?'(?:\\.00)?':'0?');return new RegExp(`(?<![\\d.])${n}\\s*(?:€|EUR|\\$)|(?:€|EUR|\\$)\\s*${n}(?![\\d.])`).test(x)};
    if(x&&da(a.stufen[0][1])&&da(a.stufen[0][2]))a.bestaetigt=heute;
    else console.log(`Abo nicht bestätigt: ${a.tool} ${a.tarif}${x?'':' (Seite leer)'}`)}
  D.seitenGeprueft=heute;geaendert=true}
if(or&&mi&&ezb)D.geprueft=jetzt.toISOString();
writeFileSync(DATEI,JSON.stringify(D,null,1)+'\n');
// 6. Verlauf: jede Preisänderung mit Datum festhalten, auch bei Abos
const PV='seite/preisverlauf.json',V=JSON.parse(readFileSync(PV,'utf8')),punkte=verfolge(D,V,heute);
if(punkte){writeFileSync(PV,JSON.stringify(V,null,1).replace(/\[\s+("[\d-]+"),\s+\[\s+([^\]]+?)\s+\](,\s+"\w+")?\s+\]/g,(m,d,w,q)=>`[${d}, [${w.replace(/\s+/g,' ')}]${(q||'').replace(/\s+/g,' ')}]`)+'\n');geaendert=true}
if(verlauf.length){if(!existsSync(VERLAUF))writeFileSync(VERLAUF,'datum;modell;anbieter;input_alt;output_alt;input_neu;output_neu;waehrung\n');appendFileSync(VERLAUF,verlauf.join('\n')+'\n')}
const alles=[...meldung,...D.hinweise];
writeFileSync('meldung.md',alles.length?`Diese Preise bitte prüfen:\n\n${alles.map(x=>'- '+x).join('\n')}\n\nStimmt ein großer Sprung? Dann unter Actions → Preise aktualisieren → Run workflow das Häkchen bei der Freigabe setzen. Andere Preise änderst du in seite/preise.json.\n`:'');
if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,`geaendert=${geaendert}\n`);
console.log(`${verlauf.length} Preisänderungen, ${alles.length} Hinweise, Kurs ${D.kurs}`);
