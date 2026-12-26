/* AppNest · Cloudflare Pages fix (חלק י״ח): Cloudflare מפנה /index.html ל-/, וכרום מסרב לתגובה "redirected" מה-SW — מנקים את הדגל */
(function(){var NB={101:1,204:1,205:1,304:1};function clean(r){if(!r||!r.redirected||NB[r.status])return r;return r.blob().then(function(b){return new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers});});}
var _f=self.fetch.bind(self);self.fetch=function(i,n){if(i&&typeof i==='object'&&i.mode==='navigate')i=i.url;return _f(i,n).then(clean);};
var cm=Cache.prototype.match;Cache.prototype.match=function(){return cm.apply(this,arguments).then(clean);};var sm=CacheStorage.prototype.match;CacheStorage.prototype.match=function(){return sm.apply(this,arguments).then(clean);};})();
// TrapNest service worker — שם המטמון נגזר מהגרסה בבנייה
const CACHE='trapnest2-v0.2.0';
const CORE=['./','./manifest.json','./icon-192.png','./icon-512.png','./privacy_policy.html'];
const OFF='<!DOCTYPE html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>TrapNest</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#0c0a10;color:#ffd77a;font:700 20px system-ui"><p>🗿 אין חיבור, והמשחק עוד לא נשמר במכשיר<br>No connection yet</p><button onclick="location.reload()" style="font:inherit;padding:12px 20px">נסה שוב · Retry</button>';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const page=()=>caches.match('./').then(r=>r||new Response(OFF,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==location.origin)return;
  if(req.mode==='navigate'){ // רשת קודם, עד 4 שניות, ואז מטמון, ואז דף אופליין
    const isApp=/\/(index\.html)?$/.test(url.pathname),net=fetch(req).then(r=>{if(r&&r.ok&&isApp){const cp=r.clone();caches.open(CACHE).then(c=>c.put('./',cp));}return r;});
    const slow=new Promise(ok=>setTimeout(()=>caches.match(isApp?'./':req).then(r=>ok(r||net)),4000));
    e.respondWith(Promise.race([net,slow]).catch(()=>isApp?page():caches.match(req).then(r=>r||page())));return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{if(res&&res.status===200&&res.type==='basic'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;})));
});
