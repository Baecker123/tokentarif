// Feedback-Formular. Ziel steht in konfig.json: erst „url“ (Formulardienst), sonst „mail“ (öffnet das Mailprogramm), sonst nur Kopieren
const F=document.getElementById('fb');
if(F){
  const T=document.getElementById('fb-text'),A=document.getElementById('fb-mail'),H=document.getElementById('fb-h'),D=document.getElementById('fb-danke'),S={};
  const von=(()=>{try{const r=new URL(document.referrer);return r.origin===location.origin&&r.pathname!==location.pathname?r.pathname:''}catch{return''}})();
  F.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const{k,v}=b.dataset;S[k]=S[k]===v?'':v;F.querySelectorAll(`[data-k=${k}]`).forEach(x=>x.setAttribute('aria-pressed',S[k]===x.dataset.v))});
  const text=()=>[S.note&&'Eindruck: '+S.note,S.was&&'Thema: '+S.was,von&&'Seite: '+von,'',T.value.trim(),A.value.trim()&&'\nAntwort an: '+A.value.trim()].filter(x=>typeof x==='string').join('\n').trim();
  const zeig=(h,p)=>{D.querySelector('h2').textContent=h;D.querySelector('p').textContent=p;D.querySelector('pre').textContent=text();F.hidden=true;D.hidden=false;D.focus()};
  F.addEventListener('submit',async e=>{e.preventDefault();H.textContent='';
    if(!T.value.trim()){H.textContent='Schreib uns bitte noch einen Satz dazu.';T.focus();return}
    if(A.value.trim()&&!/^\S+@\S+\.\S+$/.test(A.value.trim())){H.textContent='Die Mailadresse sieht nicht vollständig aus.';A.focus();return}
    const{url,mail}=F.dataset;
    if(url){const b=F.querySelector('[type=submit]');b.disabled=true;try{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({_subject:'CostKoala Feedback',nachricht:text(),...(A.value.trim()?{email:A.value.trim()}:{})})});if(!r.ok)throw 0;zeig('Danke dir!','Deine Nachricht ist angekommen. Wir lesen jede einzelne.')}catch{zeig('Das hat leider nicht geklappt','Kopier deinen Text und probier es später noch einmal.')}b.disabled=false}
    else if(mail){const an=atob(mail);location.href=`mailto:${an}?subject=${encodeURIComponent('CostKoala Feedback')}&body=${encodeURIComponent(text())}`;zeig('Fast geschafft','Dein Mailprogramm öffnet sich. Drück dort auf Senden. Falls nichts passiert, kopier den Text und schick ihn an '+an+'.')}
    else zeig('Danke dir!','Das Absenden schalten wir frei, sobald CostKoala offiziell online ist. Kopier deinen Text und schick ihn uns bis dahin direkt.')});
  D.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='fb-neu'){D.hidden=true;F.hidden=false;T.focus();return}const alt=b.textContent;try{if(b.id==='fb-teilen')await navigator.share({text:text()});else{await navigator.clipboard.writeText(text());b.textContent='Kopiert'}}catch(x){if(x?.name!=='AbortError')b.textContent='Bitte von Hand kopieren'}setTimeout(()=>b.textContent=alt,1800)});
  if(navigator.share)document.getElementById('fb-teilen').hidden=false}
