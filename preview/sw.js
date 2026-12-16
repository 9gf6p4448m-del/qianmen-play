// 千門 service worker（由 tools/build.py 產生 dist/sw.js，請改這份樣板）
// 每版的快取名稱帶建置編號：版本一換，sw.js 內容就變，手機會下載新版並等使用者按「立即更新」。
// 正式版（/qianmen-play/）和預覽版（/qianmen-play/preview/）在同一個網域：快取名帶上 scope 路徑，只清自己路徑的
// 前綴用 qm-：v47 以前的舊版會刪光所有 qianmen- 開頭的快取，換掉前綴，舊版就刪不到新版的快取
var SCOPE=new URL(self.registration.scope).pathname;
var CACHE='qm-49-c88dbd01b2@'+SCOPE;
var FONT_CACHE='qianmen-fonts';
var ASSETS=["./", "./index.html", "./manifest.webmanifest", "./img/back.webp", "./img/cloth1g.webp", "./img/cloth2g.webp", "./img/cloth3g.webp", "./img/coins.webp", "./img/cup.webp", "./img/di.webp", "./img/face.webp", "./img/lantern-off.webp", "./img/lantern-on.webp", "./img/leaf2.webp", "./img/seal-a.webp", "./img/seal-d.webp", "./img/seal-s.webp", "./img/seal-t.webp", "./img/wood.jpg", "./img/p/boss.webp", "./img/p/chu.webp", "./img/p/da.webp", "./img/p/fan.webp", "./img/p/feng.webp", "./img/p/huo.webp", "./img/p/lao.webp", "./img/p/liu.webp", "./img/p/pa.webp", "./img/p/qi.webp", "./img/p/shen.webp", "./img/p/ti.webp", "./img/p/tie.webp", "./img/p/tuo.webp", "./img/p/yao.webp", "./img/p/yaoj.webp", "./img/p/ying.webp", "./img/p/zheng.webp", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512-maskable.png", "./icons/icon-512.png"];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(ASSETS.map(function(u){return new Request(u,{cache:'reload'})}));
  }));
});
self.addEventListener('message',function(e){if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',function(e){
  // 接管頁面不綁在清舊快取上（r1 F3）：claim 先做；清理另外跑、吞掉錯誤，卡住或失敗都不擋啟用
  e.waitUntil(self.clients.claim());
  caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return(k.indexOf('qm-')===0||k.indexOf('qianmen-')===0)&&k!==CACHE&&k!==FONT_CACHE}).map(function(k){
      var at=k.indexOf('@');
      if(at>=0)return k.slice(at+1)===SCOPE?caches.delete(k):null;
      // 舊格式（名字沒帶路徑）：裡面有自己路徑的首頁才算自己的
      return caches.open(k).then(function(c){return c.match(new URL('index.html',self.registration.scope).href)}).then(function(m){return m?caches.delete(k):null});
    }));
  }).catch(function(){});
});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin===self.location.origin){
    if(/\/version\.json$/.test(u.pathname))return; // 版本檔永遠走網路
    e.respondWith(caches.open(CACHE).then(function(c){
      return c.match(r,{ignoreSearch:true}).then(function(m){
        if(m)return m;
        return fetch(r).catch(function(){
          return r.mode==='navigate'?c.match('./index.html'):Response.error();
        });
      });
    }));
    return;
  }
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(FONT_CACHE).then(function(c){
      return c.match(r).then(function(m){
        var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(function(){return m});
        return m||net;
      });
    }));
  }
});
