/* Loop utama, kontrol, dan jeda.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* ---------- loop & kontrol ---------- */
var last=0;
function loop(ts){
 var dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(G&&G.on&&!pauseState&&!layoutEdit){update(dt);if(G)draw()}
 requestAnimationFrame(loop);
}
var AC=null,AC_UNLOCKED=false;
function unlockAC(){
 var ctx=getAC();if(!ctx)return;
 if(ctx.state==='suspended')try{ctx.resume()}catch(e){}
 if(!AC_UNLOCKED&&ctx.state==='running'){
  try{
   var b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();
   s.buffer=b;s.connect(ctx.destination);s.start(0);
   AC_UNLOCKED=true;
  }catch(e){}
 }
}
function beep(){
 stopHornAudio();
 var lv=G?cl(G.hl||0,0,3):0;
 if(cfg.sfx){
  playCustomAudio('sfx_horn_'+lv,true);
 }
}
function honk(){
 if(!G||!G.on||G.pause||pauseState||layoutEdit||G.hk>0)return;G.hk=.6;beep();vib(20);
 G.pop.push({x:G.px,y:PY-60,t:'Tiiin!',l:.9});G.hw={t:.5,r:HR[G.hl]};
 G.obs.forEach(function(o){
  if(o.fl||o.y>=PY||PY-o.y>HR[G.hl]||Math.abs(o.x-G.px)>LW*.8)return;
  var big=o.t=='bus'||o.t=='truk';
  if(big&&G.hl<1){
   if(G.t-(o.ht||-9)>2.5)o.hc=0;
   o.ht=G.t;o.hc=(o.hc||0)+1;
   if(o.hc<2){G.pop.push({x:o.x+sx(o.y),y:o.y,t:'Klakson lagi!',l:1});return}
   o.hc=0;
  }
  var d=o.lane<=0?1:o.lane>=N-1?-1:(G.px<o.x?1:-1);
  var nl=cl(o.lane+d,0,N-1);
  if(nl==o.lane||!laneFree(o,nl)){nl=cl(o.lane-d,0,N-1);if(nl==o.lane||!laneFree(o,nl))return}
  o.lane=nl;o.sw=big?.7:1.1;o.ch=rnd(1.5,2.5);
 });
}
var deferredPrompt=null;
var appInstalledFlag=false;
try{appInstalledFlag=localStorage.getItem('pr_installed')==='1'}catch(e){}
window.addEventListener('beforeinstallprompt',function(e){
 e.preventDefault();deferredPrompt=e;
 appInstalledFlag=false;
 try{localStorage.removeItem('pr_installed')}catch(err){}
 var ib=document.getElementById('inst_card');if(ib)ib.style.display='flex';
});
window.addEventListener('appinstalled',function(){
 deferredPrompt=null;appInstalledFlag=true;
 try{localStorage.setItem('pr_installed','1')}catch(e){}
 var ib=document.getElementById('inst_card');if(ib)ib.style.display='none';
});
var swReg=null,swUpdateReady=false,reloadOnCtrl=false;

