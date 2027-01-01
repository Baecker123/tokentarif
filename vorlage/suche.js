// Suche über Themen und Branchen. Umlaute und Schreibweisen (ä, ae, a) gelten als gleich.
export const norm=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/[^a-z0-9]+/g,' ').trim();
const LEER=new Set(norm('ich ein eine einen einem einer der die das den dem für mit und mein meine meinen meinem will möchte kann ki zu zum zur im in von am oder bin wie was mich mir').split(' '));
// 3 = ganzes Wort, 2 = Wortanfang, 1 = steckt im Wort oder umgekehrt („Katzenfutter“ findet „Katze“)
const wert=(w,L)=>{let b=0;for(const t of L){if(t===w)return 3;if(t.startsWith(w))b=2;else if(!b&&(w.length>3&&t.includes(w)||w.length>5&&t.length>3&&w.startsWith(t)))b=1}return b};
// Welche Texte passen? Zuerst müssen alle Wörter vorkommen, sonst reicht eines. Gibt es genaue Treffer, zählen nur diese
export function suche(frage,texte){
  const alle=norm(frage).split(' ').filter(Boolean),W=alle.filter(w=>w.length>1&&!LEER.has(w));if(!W.length)return texte.map(()=>!0);
  const P=texte.map(t=>{const L=norm(t).split(' ');return W.map(w=>wert(w,L))});let S=P.map(p=>Math.min(...p));if(!S.some(Boolean))S=P.map(p=>Math.max(...p));
  const top=Math.max(...S);return S.map(s=>s>0&&(top<3||s===3))}
if(typeof document!=='undefined')for(const I of document.querySelectorAll('[data-suche]')){
  const Z=document.querySelector(I.dataset.suche),K=[...Z.querySelectorAll('[data-w]')],T=K.map(k=>k.dataset.w),G=[...Z.querySelectorAll('.wgruppe')],N=document.getElementById(I.id+'-n'),frage=new URLSearchParams(location.search).get('q');
  const los=()=>{const q=I.value.trim(),an=suche(q,T),n=an.filter(Boolean).length;K.forEach((k,i)=>k.hidden=!an[i]);for(const g of G)g.hidden=!g.querySelector('[data-w]:not([hidden])');N.innerHTML=!q?'':n?`${n} Treffer`:N.dataset.leer};
  I.addEventListener('input',los);I.addEventListener('keydown',e=>{if(e.key==='Enter'){const k=K.find(k=>!k.hidden);if(k&&I.value.trim())location.href=k.href}});if(frage)I.value=frage;los()}
