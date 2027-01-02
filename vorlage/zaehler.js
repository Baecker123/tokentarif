// Besucherzähler ohne Cookies (GoatCounter). Eigener kleiner Code statt fremdem Skript: schickt nur Seite, Titel, Herkunft und Klicks zu Anbietern.
// Nie mitschicken: Suchtexte, Antworten, Firmenzahlen, alles nach ? oder # in der Adresse. Ein- und ausschalten: konfig.json, „statistik“
const ZIEL=document.querySelector('script[data-zaehler]')?.dataset.zaehler,AUS='costkoala-nicht-zaehlen';
const aus=()=>{try{return localStorage.getItem(AUS)==='1'}catch{return false}};
const stumm=()=>!ZIEL||aus()||navigator.globalPrivacyControl||navigator.webdriver||window.top!==window||/^(localhost|127\.|\[::1\])/.test(location.hostname)&&!window.ZTEST;
function sende(d){if(stumm())return;
  const url=ZIEL+'?'+new URLSearchParams({...d,rnd:Math.random().toString(36).slice(2,7)});
  if(!navigator.sendBeacon?.(url))new Image().src=url}
function herkunft(){const k=new URLSearchParams(location.search).get('utm_source');if(k&&/^[\w.-]{1,30}$/.test(k))return k;
  try{const r=new URL(document.referrer);return r.host===location.host?'':r.origin+r.pathname}catch{return''}}
function besuch(){sende({p:location.pathname,t:document.title,...(h=>h?{r:h}:{})(herkunft())})}
if(document.visibilityState==='visible')besuch();
else document.addEventListener('visibilitychange',function f(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',f);besuch()}});
// Klicks auf Links zu anderen Seiten, nur der Name der Website
const klick=e=>{if(e.type==='auxclick'&&e.button!==1)return;const a=e.target.closest?.('a[href^="http"]');if(!a||a.host===location.host)return;
  const h=a.host.replace(/^www\./,'');sende({p:'Klick zu '+h,t:'Klick zu '+h,r:location.pathname,e:'true'})};
addEventListener('click',klick,true);addEventListener('auxclick',klick,true);
// Schalter in der Datenschutzerklärung
const S=document.getElementById('zaehl-knopf'),M=document.getElementById('zaehl-stand');
if(S){const zeig=()=>{const a=aus();S.textContent=a?'Wieder mitzählen':'Nicht mitzählen';M.textContent=a?'Dieser Browser wird nicht mitgezählt.':'Dieser Browser wird mitgezählt.'};
  S.hidden=false;zeig();S.addEventListener('click',()=>{try{aus()?localStorage.removeItem(AUS):localStorage.setItem(AUS,'1')}catch{}zeig()})}
