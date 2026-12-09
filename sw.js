const C='planner-v17',F=['./','index.html','manifest.json','icon.svg','icon-192.png','icon-512.png','fonts/oq-fa.woff','fonts/oq-fa-bold.woff','fonts/oq-en.woff'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET'||new URL(q.url).origin!=location.origin)return;
 const nav=q.mode=='navigate'||/index\.html$/.test(q.url);
 e.respondWith(nav?fetch(q,{cache:'no-store'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(h=>h.put('index.html',x))}return r}).catch(()=>caches.match('index.html').then(c=>c||Response.error())):
 caches.match(q,{ignoreSearch:true}).then(c=>{const n=fetch(q).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(h=>h.put(q,x))}return r}).catch(()=>c||Response.error());return c||n}))});
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('planner',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('kv'))r.result.createObjectStore('kv')};r.onsuccess=()=>ok(r.result);r.onerror=no});
const get=(db,k)=>new Promise(ok=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok()});
const put=(db,k,v)=>new Promise(ok=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=ok;t.onerror=ok});
const iso=d=>{const z=d.getTimezoneOffset()*6e4;return new Date(d-z).toISOString().slice(0,10)};
const fa=n=>new Intl.NumberFormat('fa-IR').format(Math.round(n));
function build(S,slot,d){
 const ts=(S.days[d]||{tasks:[]}).tasks,done=ts.filter(x=>x.d).length,left=ts.length-done,nm=S.name||'';
 const miss=S.skills.filter(k=>!k.logs.some(l=>l.date==d)).map(k=>k.name);
 const sk=miss.length?` مهارت «${miss[0]}»${miss.length>1?' و '+fa(miss.length-1)+' مهارت دیگر':''} امروز ثبت نشده.`:'';
 let b='';
 if(slot=='m'){b=ts.length?`صبح بخیر ${nm} ☀️ ${fa(ts.length)} کار برای امروز داری، شروع کن.`:`صبح بخیر ${nm} ☀️ امروز هنوز چک‌لیست آماده نکردی، بیا برنامه‌ات رو بچین.`}
 else if(slot=='d'){
  if(!ts.length)b=`${nm}، هنوز چک‌لیست امروزت رو آماده نکردی. بیا آماده‌ش کن.`;
  else if(!done)b=`کارای امروزت رو شروع کردی؟ ${fa(left)} کار منتظرته.`;
  else if(left)b=`${fa(left)} تا از کارای امروزت مونده، کجایی؟`;
  b+=sk;if(!b.trim())return null}
 else{
  b=ts.length?`شب بخیر 🌙 ${fa(done)} از ${fa(ts.length)} کار امروز انجام شد (${fa(done/ts.length*100)}٪). فعالیت‌هات رو ثبت کردی؟`:`شب بخیر 🌙 امروز هیچ فعالیتی ثبت نکردی. قبل از خواب یه نگاهی به پلنرت بنداز.`;b+=sk;if(S.features?.gratitude!==false&&!S.gratitude?.[d])b+=' قدردانی امشبت رو هم فراموش نکن؛ یک نکته کوچک کافیه.'}
 return b.trim()}
let q0=Promise.resolve();const check=()=>q0=q0.then(run).catch(()=>{});
async function run(){
 if(self.Notification&&Notification.permission!='granted')return;
 const db=await idb(),id=await get(db,'active');if(!id)return;const S=await get(db,'p:'+id);if(!S||S.notif===false)return;
 const n=new Date(),h=n.getHours(),mi=n.getMinutes(),d=iso(n),nt=(S.reminder?.night||'22:00').split(':').map(Number),night=h*60+mi>=((nt[0]||22)*60+(nt[1]||0))&&h<24,slot=h>=8&&h<12?'m':h>=13&&h<16?'d':night?'e':null;if(!slot)return;
 let meta=await get(db,'meta:'+id);if(!meta||meta.day!=d)meta={day:d,sent:[]};if(meta.sent.includes(slot))return;
 const body=build(S,slot,d);meta.sent.push(slot);await put(db,'meta:'+id,meta);
 if(body)await self.registration.showNotification('پلنر ما',{body,icon:'icon.svg',badge:'icon.svg',tag:'planner-'+slot,lang:'fa',dir:'rtl'})}
self.addEventListener('message',e=>{if(e.data=='check')e.waitUntil(check())});
self.addEventListener('periodicsync',e=>{if(e.tag=='planner-check')e.waitUntil(check())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./index.html')))});
