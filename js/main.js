/* Kait uji, pause otomatis saat disembunyikan, dan pendaftaran service worker.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* kait uji otomatis (hanya aktif bila tes menyediakan window.__PR_TEST__) */
if(window.__PR_TEST__){window.__PR_TEST__.state=function(){return G};window.__PR_TEST__.wallet=function(){return walletTotal};window.__PR_TEST__.setWallet=function(n){walletTotal=n};window.__PR_TEST__.cities=CITIES;window.__PR_TEST__.event=startEvent;window.__PR_TEST__.pump=function(n){var g=G;if(!g||g.gm!=='story')return false;g.sv={k:'pom',side:-1,st:'on',t:0,distWarn:0,y:PY-SVL/2-300,used:1,tk:0,n:0,qs:[],qt:0,ph:0};storyInitQueue(g.sv);g.sv.n=n;g.sv.qs=g.sv.qs.slice(0,n);while(g.sv.qs.length<n)g.sv.qs.push({t:'mobil',c:'#d62828',off:0});g.sv.qt=1e9;g.auto=1;return true}}
if(window.__PR_TEST__)window.__PR_TEST__.shop=function(kind){if(!G||!G.on)return false;G.sv={k:kind,side:-1,st:'on',t:0,distWarn:0,y:PY-SVL/2,used:1,tk:0};G.auto=2;G.pause=true;openService();return true};
document.addEventListener('visibilitychange',function(){if(document.hidden&&G&&G.on&&!G.pause&&!pauseState&&!layoutEdit)openPause()});
window.addEventListener('pagehide',function(){if(G&&G.on&&!G.pause&&!pauseState&&!layoutEdit)openPause()});
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',function(){if(reloadOnCtrl)window.location.reload()});
 window.addEventListener('load',function(){
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){
   swReg=r;
   function notifyUpdate(){
    swUpdateReady=true;
    var uc=document.getElementById('upd_card');
    if(uc)uc.style.display='flex';
   }
   if(r.waiting)notifyUpdate();
   r.addEventListener('updatefound',function(){
    var nw=r.installing;
    if(nw)nw.addEventListener('statechange',function(){
     if(nw.state==='installed'&&navigator.serviceWorker.controller)notifyUpdate();
    });
   });
   r.update().catch(function(){});
  }).catch(function(){});
 });
}
