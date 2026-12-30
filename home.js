'use strict';
(()=>{
const build={"private":true,"chunks":["track-6206c837bc-0.bin","track-6206c837bc-1.bin","track-6206c837bc-2.bin","track-6206c837bc-3.bin"],"length":11268390,"bytes":17142672,"sum":"6206c837bc3362aee37f42f87aba546fd8e47268fc0423068b2bb63542888dab","version":"44baa5cbb308fa02"}, el=id=>document.getElementById(id),rev=build.version;
const home=new URL('./',location.href), path=home.pathname, swRoot=home.href,cache='shore:'+path+':'+rev;
const enter=el('play'),install=el('install'),hint=el('help'),status=el('status'),notes=el('notes'),bar=el('meter');
const alone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let eventPrompt,canPlay=false,href=null,reveal=false,good=false,appInstalled=false;
const invited=location.hash.startsWith('#go-')?location.hash.slice(4):'';
const progress=(v,message)=>{status.textContent=message;bar.hidden=false;bar.value=v};
function dialog(){
 const ios=/iPhone|iPod|iPad/.test(navigator.userAgent);
 el('steps').textContent=ios?'בספארי פותחים את תפריט השיתוף, בוחרים ״הוספה למסך הבית״ ומאשרים.':'ב־Chrome בטלפון, פותחים את התפריט ⋮.\nבוחרים ״התקנה ויצירת קיצור דרך״ ואז ״התקנה״. בחלק מהגרסאות מופיעה ״הוספה למסך הבית״.\n\nפתחתם מתוך הודעה? פתחו את הקישור המלא בדפדפן Chrome.';
 if(!hint.open)hint.showModal();
}
el('close').onclick=()=>hint.close();
const done=()=>{appInstalled=true;install.hidden=true;if(hint.open)hint.close();status.textContent='האפליקציה הותקנה. אפשר לפתוח אותה מהסמל בטלפון.'};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();eventPrompt=e;if(good&&!alone()&&!appInstalled){install.hidden=false;if(hint.open){hint.close();status.textContent='כעת אפשר ללחוץ על כפתור ההתקנה.'}}});
window.addEventListener('appinstalled',done);
install.onclick=async()=>{
  if(!canPlay||!good)return;
  try{
    if(typeof navigator.install==='function'){await navigator.install();done();return}
  }catch(e){if(e.name==='AbortError')return}
  if(eventPrompt){
    const e=eventPrompt;eventPrompt=null;
    try{
      await e.prompt();
      const result=await e.userChoice;
      if(result.outcome==='accepted')done();
      return;
    }catch{}
  }
  dialog();
};
function openGame(){
 if(!canPlay||!href||reveal)return;
 reveal=true;
 if(hint.open)hint.close();
 const f=document.createElement('iframe');
 f.title=el('title').textContent;f.setAttribute('allow','fullscreen; autoplay');f.allowFullscreen=true;f.src=href;
 if(!alone())history.pushState({playing:true},'',location.href);
 el('home').hidden=true;document.body.classList.add('inGame');document.body.append(f);
 f.addEventListener('load',()=>f.focus(),{once:true});
}
window.addEventListener('popstate',()=>{
 if(!reveal)return;
 const frame=document.querySelector('iframe');
 if(frame)frame.remove();
 reveal=false;document.body.classList.remove('inGame');el('home').hidden=false;enter.focus();
});
enter.onclick=openGame;
el('retry').onclick=()=>location.reload();
function locked(reason){
  status.textContent=reason;bar.hidden=true;
  notes.textContent='המשחק נפתח בעזרת הקישור המשפחתי המלא, כולל כל מה שאחרי הסימן #.';
}
function decode(str){
 if(!/^[\w-]{43}$/.test(str))throw Error('key-format');
 return crypto.subtle.importKey('raw',Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')+'='),x=>x.charCodeAt(0)),{name:'AES-GCM'},false,['decrypt']);
}
async function storeKey(value){
 return new Promise((ok,no)=>{
   const req=indexedDB.open('shore-access:'+path,1);
   req.onupgradeneeded=()=>req.result.createObjectStore('entry');
   req.onblocked=req.onerror=()=>no(new Error('store-unavailable'));
   req.onsuccess=()=>{
     const db=req.result;let tx,q;
     try{
       tx=db.transaction('entry',value?'readwrite':'readonly');const table=tx.objectStore('entry');
       q=value?table.put(value,'access'):table.get('access');
       tx.oncomplete=()=>{db.close();ok(q.result)};
       tx.onabort=tx.onerror=()=>{db.close();no(new Error('store'))};
     }catch(e){db.close();no(e)}
   };
 });
}
async function shell(){
 if(!('serviceWorker' in navigator)||!window.isSecureContext) return false;
 try{
   const reg=await navigator.serviceWorker.register(new URL('sw.js',home),{scope:path,updateViaCache:'none'});
   const ready=await navigator.serviceWorker.ready;
   if(reg.scope!==swRoot||ready.scope!==swRoot)return false;
   const c=await caches.open(cache);
   return !!(await c.match(swRoot));
 }catch{return false}
}
async function load(){
 let key,keep=false;
 if(!window.isSecureContext||!globalThis.crypto?.subtle){locked('צריך לפתוח את הקישור ב־Chrome בחיבור מאובטח.');return}
 if(!globalThis.DecompressionStream){locked('הגרסה הזו של הדפדפן ישנה. כדאי לעדכן את Chrome ולפתוח שוב את הקישור.');return}
 if(build.private){
   try{key=invited?await decode(invited):await storeKey()}catch{}
   if(!key){locked('פתחו את הקישור שקיבלתם מהמשפחה.');return}
 }
 const shellReady=shell();
 let c;try{c=await caches.open(cache)}catch{}
 let parts=[],toCache=[],loaded=0;
 progress(1,'מכינים את המשחק בטלפון…');
 const pull=async name=>{
   const url=new URL(name,home).href;
   const hit=await c?.match(url).catch(()=>null);
   const result=hit||await fetch(url,{cache:'no-store',referrerPolicy:'no-referrer'});
   if(!result.ok)throw Error('download');
   const data=new Uint8Array(await result.arrayBuffer());
   if(!hit)toCache.push({url,data});
   parts.push(data);loaded+=data.length;
   progress(Math.min(86,Math.round(loaded*86/build.length)),hit?'טוענים מהזיכרון המקומי…':'מורידים את המשחק · '+Math.min(99,Math.floor(loaded*100/build.length))+'%');
 };
 for(const name of build.chunks)await pull(name);
 const packed=new Uint8Array(await new Blob(parts).arrayBuffer());
 if(packed.length!==build.length)throw Error('incomplete');
 progress(90,'בודקים את קובצי המשחק…');
 const hex=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
 if(await hex(packed)!==build.sum){
   if(c)for(const name of build.chunks)await c.delete(new URL(name,home).href);
   throw Error('damaged');
 }
 let gz=packed;
 if(build.private){
   try{
      gz=await crypto.subtle.decrypt({name:'AES-GCM',iv:packed.slice(0,12)},key,packed.subarray(12));
   }catch{locked('הקישור שגוי או חלקי. נסו לפתוח שוב את ההודעה המקורית.');return}
 }
 const plain=await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
 if(plain.size!==build.bytes)throw Error('build');
 href=URL.createObjectURL(plain.slice(0,plain.size,'text/html;charset=utf-8'));
 // The access token stays out of requests, persistent strings and install URLs.
 if(build.private){
  try{
    if(invited)await storeKey(key);
    const reopened=await storeKey();keep=reopened?.algorithm?.name==='AES-GCM'&&reopened.extractable===false;
    if(keep&&location.hash)history.replaceState(null,'',path);
  }catch{}
 }else keep=true;
 const header=(await plain.slice(0,600000).text()).match(/<title>([^<]{1,80})<\/title>/i);
 if(header)el('title').textContent=document.title=header[1];
 progress(97,'שומרים לשימוש בלי אינטרנט…');
 if(c){
  try{for(const a of toCache)await c.put(a.url,new Response(a.data,{headers:{'Content-Type':'application/octet-stream'}}))}catch{c=null}
 }
 parts.length=toCache.length=0;
 good=!!(keep&&c&&await Promise.race([shellReady,new Promise(ok=>setTimeout(()=>ok(false),16000))]));
 canPlay=true;bar.hidden=true;enter.hidden=false;
 if(good){
   status.textContent='המשחק נשמר במכשיר ומוכן גם בלי אינטרנט.';
   install.hidden=alone()||appInstalled;
   notes.textContent='ההתקדמות נשמרת במכשיר הזה. את הקישור המלא שומרים במשפחה.';
   if(alone())openGame();
 }else{
   status.textContent='אפשר לשחק כעת, אך השמירה לשימוש ללא אינטרנט לא הושלמה.';
   notes.textContent='פתחו את הקישור המקורי ב־Chrome מחוץ לגלישה פרטית וודאו שיש מקום פנוי במכשיר.';
   el('retry').hidden=false;
 }
}
load().catch(()=>{
 bar.hidden=true;el('retry').hidden=false;
 status.textContent='לא הצלחנו לטעון את המשחק במלואו.';
 notes.textContent='לפעם הראשונה צריך חיבור לאינטרנט. אחר כך אפשר לפתוח שוב ממסך הבית.';
});
})();