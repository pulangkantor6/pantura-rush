/* Layar utama, pengaturan, tutorial, garasi, dan layar tamat.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* ---------- STYLE ANIMASI & FONT ARCADE PANTURA RUSH ---------- */
(function(){
 var st=document.createElement('style');
 st.textContent='@import url("https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Russo+One&display=swap");'+
 '@keyframes prPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.06);opacity:.62}}'+
 '@keyframes prTitleFloat{0%,100%{transform:translateY(0) skewX(-5deg)}50%{transform:translateY(-4px) skewX(-5deg)}}'+
 '.pr-title{font-family:"Black Ops One","Russo One",Impact,"Arial Black",sans-serif;text-transform:uppercase;line-height:.92;letter-spacing:2px;background:linear-gradient(180deg,#fff7ae 0%,#ffd23f 42%,#ff7b00 88%,#d62828 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 5px 0 #1f0a00) drop-shadow(0 0 18px rgba(255,140,0,.55));animation:prTitleFloat 3s ease-in-out infinite;margin:0}'+
 '.pr-press{font-family:"Russo One",Verdana,sans-serif;letter-spacing:2.5px;text-transform:uppercase;animation:prPulse 1.35s ease-in-out infinite;text-shadow:0 2px 10px rgba(0,0,0,.9),0 0 14px rgba(255,210,63,.7)}';
 document.head.appendChild(st);
})();

/* ---------- MAIN SCREEN (ARCADE START + BACKGROUND VIDEO/GAMBAR + KARTU INSTALL) ---------- */
var installCardDismissed=false;
function applyAppUpdate(){
 var btn=document.getElementById('upd_btn');
 if(btn){btn.textContent='⏳ Memperbarui...';btn.disabled=true}
 var go=function(){window.location.reload()};
 if(swReg&&swReg.waiting){reloadOnCtrl=true;try{swReg.waiting.postMessage({type:'SKIP_WAITING'})}catch(e){}setTimeout(go,1500);return}
 go();
}
function showMainScreen(){
 lastMenu=['main'];
 mainGuardUntil=performance.now()+500;
 hideSq();
 var lowNet=false;try{var cn=navigator.connection;if(cn&&(cn.saveData||/(^|-)2g$/.test(cn.effectiveType||'')))lowNet=true}catch(e){}
 var isStandalone=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone;
 var showInstall=(!isStandalone&&!appInstalledFlag&&!installCardDismissed);

 var installCardHTML='';
 if(showInstall){
  installCardHTML='<div id="inst_card" style="position:relative;z-index:10;width:90%;max-width:312px;background:linear-gradient(135deg,rgba(15,23,42,.95),rgba(30,41,59,.95));border:1.5px solid #2dc653;border-radius:14px;padding:10px 12px;margin-bottom:10px;display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.75);backdrop-filter:blur(4px);text-align:left">'+
   '<div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#2dc653,#1b4332);display:flex;align-items:center;justify-content:center;font-size:19px;flex-shrink:0">📲</div>'+
   '<div style="flex:1;min-width:0">'+
    '<div style="font:bold 11.5px Verdana;color:#fff;margin-bottom:2px">Install Aplikasi</div>'+
    '<div style="font:9.5px Verdana;color:#cbd5e1;line-height:1.3">Pasang di layar utama untuk main offline & layar penuh!</div>'+
   '</div>'+
   '<button id="inst_btn" style="background:#2dc653;color:#081c15;font:bold 11px Verdana;padding:7px 11px;border-radius:8px;margin:0;flex-shrink:0;cursor:pointer">Install</button>'+
   '<button id="inst_close" title="Tutup" style="background:transparent;color:#94a3b8;font:bold 14px Verdana;padding:2px 5px;margin:0;flex-shrink:0;cursor:pointer">✕</button>'+
  '</div>';
 }

 var updateCardHTML='<div id="upd_card" style="position:relative;z-index:10;width:90%;max-width:312px;background:linear-gradient(135deg,rgba(30,58,138,.94),rgba(15,23,42,.95));border:1.5px solid #38bdf8;border-radius:12px;padding:8px 12px;margin-bottom:10px;display:'+(swUpdateReady?'flex':'none')+';align-items:center;justify-content:space-between;gap:8px;box-shadow:0 6px 20px rgba(0,0,0,.7)">'+
  '<div style="text-align:left"><div style="font:bold 11px Verdana;color:#fff">🚀 Pembaruan Tersedia!</div><div style="font:9.5px Verdana;color:#bae6fd">Versi terbaru siap diunduh</div></div>'+
  '<button id="upd_btn" style="background:#38bdf8;color:#082f49;font:bold 11px Verdana;padding:6px 11px;border-radius:8px;margin:0;flex-shrink:0;cursor:pointer">Update</button>'+
 '</div>';

 M.innerHTML=
  '<div id="main_screen" style="position:absolute;inset:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:16px 16px 24px;box-sizing:border-box;cursor:pointer;user-select:none">'+
   '<img id="bg_img" src="'+MENU_BG_PATHS.image+'" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none" onerror="this.style.display=\'none\'">'+
   (lowNet?'':'<video id="bg_vid" autoplay loop muted playsinline preload="metadata" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;pointer-events:none"><source src="'+MENU_BG_PATHS.video+'" type="video/mp4"></video>')+
   '<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 35%,rgba(10,15,28,.25) 0%,rgba(6,10,20,.78) 100%);z-index:2;pointer-events:none"></div>'+

   '<div style="position:relative;z-index:10;width:100%;display:flex;justify-content:space-between;align-items:center">'+
    '<div style="background:rgba(15,23,42,.78);border:1px solid rgba(255,210,63,.45);border-radius:10px;padding:6px 10px;font:bold 11px Verdana;color:#ffd23f;backdrop-filter:blur(3px)">🏆 '+(cfg.gm==='story'?'BINTANG: '+starsTxt(storyStars(cfg.story.stage)):'REKOR: '+bestFor(cfg.gm))+'</div>'+
    '<div style="display:flex;gap:6px;align-items:center">'+
     '<button id="main_garage" title="Pilih Mobil di Garasi" style="height:40px;padding:0 10px;border-radius:12px;background:rgba(15,23,42,.82);border:1.5px solid rgba(250,204,21,.55);color:#fde047;font:bold 11px Verdana;display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;backdrop-filter:blur(4px)">🚘 Garasi</button>'+
     '<button id="main_chk_upd" title="Cek & Unduh Pembaruan" style="height:40px;padding:0 9px;border-radius:12px;background:rgba(15,23,42,.78);border:1.5px solid rgba(56,189,248,.5);color:#38bdf8;font:bold 11px Verdana;display:flex;align-items:center;gap:3px;margin:0;cursor:pointer;backdrop-filter:blur(4px)">🔄</button>'+
     '<button id="main_cfg" title="Pengaturan" style="width:40px;height:40px;border-radius:12px;background:rgba(15,23,42,.78);border:1.5px solid rgba(255,255,255,.32);color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center;padding:0;margin:0;cursor:pointer;backdrop-filter:blur(4px);box-shadow:0 4px 12px rgba(0,0,0,.45)">⚙</button>'+
    '</div>'+
   '</div>'+

   '<div style="position:relative;z-index:5;text-align:center;margin-top:4px;pointer-events:none">'+
    '<div style="display:inline-block;background:rgba(214,40,40,.9);color:#fff;font:bold 10px Verdana;letter-spacing:2.5px;padding:4px 12px;border-radius:20px;margin-bottom:8px;box-shadow:0 3px 10px rgba(0,0,0,.5)">JALUR UTAMA JAWA</div>'+
    '<h1 class="pr-title" style="font-size:48px">PANTURA<br><span style="font-size:56px">RUSH</span></h1>'+
    '<div style="margin-top:8px;font:11px Verdana;color:#e2e8f0;text-shadow:0 2px 6px rgba(0,0,0,.9)">Salip · Klakson · Kumpulkan Koin · Isi BBM</div>'+
    '<div style="margin-top:8px;display:inline-flex;align-items:center;gap:6px;background:rgba(15,23,42,.78);border:1px solid rgba(255,255,255,.22);padding:4px 12px;border-radius:20px;font:bold 10.5px Verdana;color:#fde047">🚘 '+curCar().name+' <span style="color:#94a3b8;font-weight:normal">('+curCar().tag+')</span></div>'+
    '<br><div id="main_mode" style="margin-top:6px;pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;gap:6px;background:rgba(214,40,40,.82);border:1px solid rgba(255,255,255,.35);padding:5px 12px;border-radius:20px;font:bold 10.5px Verdana;color:#fff">🏁 '+modeLabel()+' ▾</div>'+
   '</div>'+

   '<div style="position:relative;z-index:10;width:100%;display:flex;flex-direction:column;align-items:center">'+
    updateCardHTML+
    installCardHTML+
    '<div id="press_start_area" style="padding:11px 24px;border-radius:16px;background:rgba(0,0,0,.5);border:1.5px solid rgba(255,210,63,.6);backdrop-filter:blur(3px);text-align:center">'+
     '<div class="pr-press" style="font-size:19px;color:#ffd23f">PRESS START</div>'+
     '<div style="font:bold 11px Verdana;color:#ffffff;letter-spacing:1.5px;margin-top:3px;opacity:.92">( TOUCH TO START )</div>'+
    '</div>'+
   '</div>'+
  '</div>';

 M.style.display='flex';
 PRAudio.music('menu');

 var vid=document.getElementById('bg_vid');
 if(vid){
  vid.addEventListener('error',function(){vid.style.display='none'},true);
  var srcEl=vid.querySelector('source');
  if(srcEl)srcEl.addEventListener('error',function(){vid.style.display='none'});
  var vp=vid.play();
  if(vp&&vp.catch)vp.catch(function(){});
 }

 var cfgBtn=document.getElementById('main_cfg');
 if(cfgBtn)cfgBtn.onclick=function(e){e.stopPropagation();openSettings('main')};

 var garBtn=document.getElementById('main_garage');
 if(garBtn)garBtn.onclick=function(e){e.stopPropagation();openGarage()};
 var modeBtn=document.getElementById('main_mode');
 if(modeBtn)modeBtn.onclick=function(e){e.stopPropagation();openModes()};

 var chkUpdBtn=document.getElementById('main_chk_upd');
 if(chkUpdBtn)chkUpdBtn.onclick=function(e){
  e.stopPropagation();
  if(!swReg){chkUpdBtn.textContent='ℹ Tidak tersedia';return}
  chkUpdBtn.textContent='⏳ Cek...';
  swReg.update().catch(function(){}).then(function(){
   setTimeout(function(){
    if(swReg.waiting||swReg.installing||swUpdateReady){chkUpdBtn.textContent='⬇ Memperbarui';applyAppUpdate()}
    else{chkUpdBtn.textContent='✔ Sudah terbaru';setTimeout(function(){chkUpdBtn.textContent='🔄 Update'},2200)}
   },1200);
  });
 };

 var updBtn=document.getElementById('upd_btn');
 if(updBtn)updBtn.onclick=function(e){e.stopPropagation();applyAppUpdate()};

 var instCard=document.getElementById('inst_card');
 if(instCard)instCard.onclick=function(e){e.stopPropagation()};

 var instBtn=document.getElementById('inst_btn');
 if(instBtn)instBtn.onclick=function(e){
  e.stopPropagation();
  if(deferredPrompt){
   deferredPrompt.prompt();
   deferredPrompt.userChoice.then(function(res){
    if(res&&res.outcome==='accepted'){appInstalledFlag=true;try{localStorage.setItem('pr_installed','1')}catch(err){}}
    deferredPrompt=null;showMainScreen();
   });
  }else{
   alert('Untuk menginstall aplikasi Pantura Rush:\n\n• Android / Chrome: Ketuk menu titik tiga (⋮) di pojok kanan atas browser lalu pilih "Install aplikasi" atau "Tambahkan ke Layar utama".\n• iPhone / Safari: Ketuk tombol Bagikan (Share) lalu pilih "Add to Home Screen".');
  }
 };

 var instClose=document.getElementById('inst_close');
 if(instClose)instClose.onclick=function(e){
  e.stopPropagation();
  installCardDismissed=true;
  if(instCard)instCard.style.display='none';
 };

 var ms=document.getElementById('main_screen');
 if(ms)ms.onclick=function(){if(performance.now()<mainGuardUntil)return;start()};
}

function openGarage(){
 var keysCar=['merah','sport','suv','travel','patroli'],now=curCar().id;
 var cards=keysCar.map(function(k){
  var c=CAR_SKINS[k],sel=(now===k),lk=!carUnlocked(k),need=(CAR_UNLOCK[k]||0)-walletTotal;
  var sk=skinSprite(c),src='';
  try{src=sk?(sk.toDataURL?sk.toDataURL():sk.src):''}catch(e){src=''}
  var thumb=src?'<img src="'+src+'" alt="" style="width:30px;height:56px;image-rendering:pixelated;flex-shrink:0;'+(lk?'filter:grayscale(1) brightness(.6);':'')+'">':
   '<span style="width:28px;height:44px;border-radius:6px;background:'+c.body+';border:2px solid '+(sel?'#4ade80':'rgba(255,255,255,.35)')+';display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;overflow:hidden"><span style="width:4px;height:100%;background:'+c.stripe+'"></span></span>';
  var tag=lk?'🔒 '+(CAR_UNLOCK[k])+' koin':c.tag;
  var desc=lk?'Terkunci. Kumpulkan '+need+' koin lagi (dihitung dari semua permainan).':c.desc;
  return '<button id="car_'+k+'" style="display:flex;align-items:center;gap:10px;text-align:left;margin:0;padding:8px 10px;width:100%;border-radius:13px;background:'+(sel?'rgba(45,198,83,.18)':'rgba(255,255,255,.06)')+';border:1.5px solid '+(sel?'#4ade80':'rgba(255,255,255,.14)')+';color:#fff;cursor:pointer;'+(lk?'opacity:.6':'')+'">'+
   thumb+
   '<span style="flex:1;min-width:0">'+
    '<span style="display:flex;align-items:center;justify-content:space-between;gap:4px"><span style="font:bold 12px Verdana;color:#fff">'+c.name+'</span><span style="font:bold 9.5px Verdana;padding:2px 7px;border-radius:10px;background:rgba(255,210,63,.18);color:#fde047;white-space:nowrap">'+tag+'</span></span>'+
    '<span style="display:block;font:10px Verdana;color:#cbd5e1;margin-top:3px;line-height:1.3">'+desc+'</span>'+
   '</span>'+
  '</button>';
 }).join('');
 M.innerHTML='<div style="width:94%;max-width:332px;max-height:92%;overflow-y:auto;background:linear-gradient(180deg,rgba(15,23,42,.97),rgba(10,15,28,.99));border:1.5px solid rgba(255,255,255,.18);border-radius:20px;padding:14px;box-sizing:border-box;position:relative;z-index:20;display:flex;flex-direction:column;align-items:center">'+
  '<div style="font:bold 10px Verdana;letter-spacing:1.5px;color:#fde047;margin-bottom:2px">GARASI PANTURA</div>'+
  '<h1 style="font-size:21px;margin:0 0 4px">PILIH MOBIL</h1>'+
  '<div style="font:10.5px Verdana;color:#94a3b8;margin-bottom:10px">Total koin terkumpul: <b style="color:#ffd23f">'+walletTotal+'</b></div>'+
  '<div style="width:100%;display:flex;flex-direction:column;gap:7px">'+cards+'</div>'+
  '<button id="gar_ok" style="width:100%;background:#2dc653;color:#081c15;margin-top:12px;padding:11px;border-radius:12px;font-size:14px;font-weight:bold;cursor:pointer">✔ Pakai Mobil & Kembali</button>'+
 '</div>';
 M.style.display='flex';
 keysCar.forEach(function(k){
  var el=document.getElementById('car_'+k);
  if(el)el.onclick=function(e){e.stopPropagation();if(!carUnlocked(k))return;cfg.car=k;saveCfg();openGarage()};
 });
 var ok=document.getElementById('gar_ok');
 if(ok)ok.onclick=function(e){e.stopPropagation();showMainScreen()};
}

function showOverMenu(why,s,nb){
 lastMenu=['over',why,s,nb];
 M.innerHTML=
  '<div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;box-sizing:border-box">'+
   '<button id="over_cfg" title="Pengaturan" style="position:absolute;top:16px;right:16px;width:40px;height:40px;border-radius:12px;background:rgba(15,23,42,.78);border:1.5px solid rgba(255,255,255,.32);color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center;padding:0;margin:0;cursor:pointer">⚙</button>'+
   '<h1 style="font-size:34px;margin-bottom:6px">TAMAT</h1>'+
   '<p>'+why+'.<br>Skor <b>'+s+'</b> · Trip <b>'+(G.dist/1000).toFixed(2)+' km</b> ('+Math.floor(G.dist)+' m)'+(G.gm==='rush'?' · '+G.sws+' stopwatch · '+G.tpen+' detik hilang':' · '+G.ct+' koin')+(nb?'<br><span style="color:#4ade80;font-weight:bold">🏆 Rekor Baru!</span>':'<br>Rekor: '+bestFor(G.gm))+'</p>'+
   '<button id="go" style="margin-top:8px">Main Lagi</button>'+
   '<button id="share" style="background:#3a86ff;color:#fff;font-size:13px;padding:10px 18px;margin-top:8px">📤 Bagikan Skor</button>'+
   '<button id="to_home" style="background:#2a3441;color:#f4efe0;font-size:13px;padding:10px 18px;margin-top:8px">🏠 Menu Utama</button>'+
  '</div>';
 M.style.display='flex';
 PRAudio.music('menu');
 document.getElementById('go').onclick=start;
 document.getElementById('over_cfg').onclick=function(){openSettings('over')};
 document.getElementById('to_home').onclick=showMainScreen;
 document.getElementById('share').onclick=function(){
  var t='Aku mencetak '+s+' poin dan menempuh '+(G.dist/1000).toFixed(2)+' km di Pantura Rush! Bisa kamu kalahkan?',u=location.href.split('#')[0];
  if(navigator.share){navigator.share({title:'Pantura Rush',text:t,url:u}).catch(function(){})}
  else if(navigator.clipboard){navigator.clipboard.writeText(t+' '+u).then(function(){var b=document.getElementById('share');if(b)b.textContent='✔ Tersalin'}).catch(function(){})}
 };
}

function openPause(){
 if(!G||!G.on||G.pause||pauseState||layoutEdit)return;
 pauseState=true;bank();hideSq();
 gasOn=false;brkOn=false;joyAudioState=0;
 stopAllCustomAudio();
 showCtl(false);
 M.innerHTML='<h1 style="font-size:28px">JEDA</h1>'+
  '<p>Skor: <b>'+score()+'</b> · Koin: <b>'+G.coins+'</b> · BBM: <b>'+Math.ceil(G.fuel)+'/'+G.cap+' L</b></p>'+
  '<div style="display:flex;flex-direction:column;gap:10px;width:230px;margin-top:8px">'+
  '<button id="p_res" style="background:#2dc653;color:#081c15;width:100%">▶ Lanjut Main</button>'+
  '<button id="p_set" style="background:#3a86ff;color:#fff;width:100%">⚙ Pengaturan</button>'+
  '<button id="p_hom" style="background:#d62828;color:#fff;width:100%">🏠 Kembali ke Menu</button>'+
  '</div>';
 M.style.display='flex';
 document.getElementById('p_res').onclick=resumeGame;
 document.getElementById('p_set').onclick=function(){openSettings('pause')};
 document.getElementById('p_hom').onclick=function(){
  pauseState=false;G.on=false;stopAllCustomAudio();showCtl(false);
  showMainScreen();
 };
}

function resumeGame(){
 if(!G||!G.on)return;
 pauseState=false;layoutEdit=false;
 M.style.display='none';
 showCtl(true);
 last=performance.now();
}

var settingsOrigin='main';
var mainGuardUntil=0;
function openSettings(from){
 if(from)settingsOrigin=from;
 var origin=settingsOrigin;
 var backLabel=(origin==='pause')?'▶ Selesai & Lanjut Main':'✔ Selesai & Kembali';
 M.innerHTML='<div style="position:relative;z-index:20;width:100%;height:100%;overflow-y:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;pointer-events:auto">'+
  '<h1 style="font-size:24px;margin-bottom:10px">PENGATURAN</h1>'+
  '<div style="display:flex;flex-direction:column;gap:8px;width:260px">'+
  tg('st_ctrl','Kontrol Gas & Rem: '+(cfg.ctrl==='joy'?'Full Joystick':'Tombol Layar'),cfg.ctrl==='joy'?'#2b6cb0':'#2a3441')+
  tg('st_joy','Posisi Joystick: '+(cfg.mode=='dyn'?'Dinamis (Sentuh Bebas)':'Tetap (Kiri Bawah)'))+
  tg('st_sfx','Efek Suara (SFX): '+(cfg.sfx?'Hidup':'Mati'))+
  tg('st_mus','Musik & Peringatan: '+(cfg.mus?'Hidup':'Mati'))+
  tg('st_q','Grafis: '+(cfg.q?'Normal':'Hemat (lebih ringan)'))+
  tg('st_fl','Kilat & Kilatan Layar: '+(cfg.fl?'Hidup':'Mati'))+
  tg('st_tut','📖 Tutorial & Info Objek','#7c3aed')+
  tg('st_lay','📐 Atur Tata Letak Tombol & Speedo','#d97706')+
  '</div>'+
  '<div style="margin-top:12px;font:10px Verdana;color:#94a3b8">Versi '+APP_VER+(LOWEND?' · perangkat terdeteksi hemat':'')+'</div>'+
  '<button id="st_back" type="button" style="position:relative;z-index:30;background:#2dc653;color:#081c15;margin-top:16px;width:260px;min-height:46px;font-weight:bold;font-size:14px;cursor:pointer;touch-action:manipulation">'+backLabel+'</button>'+
 '</div>';
 M.style.display='flex';
 var $=function(i){return document.getElementById(i)};
 $('st_ctrl').onclick=function(e){
  e.stopPropagation();
  cfg.ctrl=(cfg.ctrl==='btn'?'joy':'btn');
  saveCfg();applyControlLayout();openSettings(origin);
 };
 $('st_joy').onclick=function(e){
  e.stopPropagation();
  cfg.mode=(cfg.mode=='dyn'?'fix':'dyn');
  saveCfg();openSettings(origin);
 };
 $('st_sfx').onclick=function(e){
  e.stopPropagation();
  cfg.sfx=cfg.sfx?0:1;saveCfg();openSettings(origin);
 };
 $('st_mus').onclick=function(e){
  e.stopPropagation();
  cfg.mus=cfg.mus?0:1;if(!cfg.mus)playCustomAudio('mus_warning',false);
  saveCfg();openSettings(origin);
 };

 $('st_q').onclick=function(e){e.stopPropagation();cfg.q=cfg.q?0:1;saveCfg();applyQ();openSettings(origin)};
 $('st_fl').onclick=function(e){e.stopPropagation();cfg.fl=cfg.fl?0:1;saveCfg();openSettings(origin)};
 $('st_tut').onclick=function(e){e.stopPropagation();openTutorial(origin,0)};
 $('st_lay').onclick=function(e){e.stopPropagation();openLayoutEditor(origin)};
 var backDone=false;
 var goBack=function(e){
  if(e){e.preventDefault();e.stopPropagation();}
  if(backDone)return;
  backDone=true;
  if(origin==='pause'&&G&&G.on)resumeGame();
  else if(origin==='over'&&lastMenu&&lastMenu[0]==='over')showOverMenu(lastMenu[1],lastMenu[2],lastMenu[3]);
  else showMainScreen();
 };
 var backBtn=$('st_back');
 backBtn.addEventListener('pointerdown',goBack,{passive:false});
 backBtn.onclick=goBack;
}


var TUT=[
 {t:'Tujuan & Dasar',ic:['player','bus'],l:[
  '🏁 Tempuh jalur Pantura dari Jakarta ke Surabaya sejauh mungkin. Kecepatan naik seiring waktu.',
  '⛽ Kamu <b>kalah jika bensin habis</b> dan mobil berhenti. Tidak ada nyawa.',
  '🪙 Kumpulkan koin di jalan untuk beli bensin dan upgrade.',
  '🏆 Skor = jarak tempuh + bonus (nyaris tabrak, kota, ambulance).']},
 {t:'Kontrol',ic:['gas','rem','klakson'],l:[
  '🕹 <b>Joystick</b> (kiri): geser kiri/kanan untuk belok. Mode dinamis muncul di tempat jempol menyentuh, mode tetap ada di kiri bawah.',
  '⬆ <b>GAS</b>: mobil makin cepat dan naik ke depan layar (lebih berisiko, lebih boros). <b>REM</b>: melambat dan mundur ke belakang layar.',
  '📣 <b>Klakson</b>: kendaraan di depan pindah jalur pelan-pelan, sejauh jangkauan klakson.',
  '🎮 <b>Full Joystick</b> (Pengaturan): tombol gas, rem, dan klakson disembunyikan. Geser joystick ke atas untuk gas, ke bawah untuk rem, dan <b>ketuk layar 2x</b> untuk klakson.',
  '⌨ PC: panah kiri/kanan atau A/D, panah atas/bawah atau W/S, H untuk klakson.',
  '⏸ Tombol jeda di kanan atas. Game otomatis jeda saat aplikasi disembunyikan.']},
 {t:'Bensin & Koin',ic:['shop_fuel','shop_jerrycan'],l:[
  '⛽ Bar <b>BBM</b> terus berkurang, dan lebih cepat saat gas ditekan. Di bawah 20% terdengar peringatan.',
  '💧 <b>Tabrakan membuat tangki bocor</b> (tulisan BOCOR di layar). Makin cepat saat menabrak, makin parah. Perbaiki di bengkel.',
  '🪙 Koin kuning bernilai 1, koin oranye bernilai 5. Jumlah koin per siklus dibatasi, jadi ambil sebanyak mungkin.',
  '✨ Nyaris menabrak kendaraan memberi +2 koin dan poin.']},
 {t:'Pertamina, Pertamini & Bengkel',ic:['shop_fuel','shop_jerrycan','shop_repair'],l:[
  'Saat muncul peringatan hijau dengan panah, geser mobil ke <b>lajur samping</b> sesuai sisi yang ditunjuk. Mobil akan auto drive, berhenti, lalu toko terbuka. Setelah selesai mobil kembali ke jalan otomatis.',
  '🔴 <b>Pertamina</b>: isi bensin <b>harga resmi</b>, 1 koin = 3 L. Paling hemat, tapi paling jarang muncul.',
  '🟠 <b>Pertamini</b>: bensin <b>eceran</b>, 2 koin = 3 L. Lebih mahal, tapi lebih sering muncul.',
  '🟢 <b>Rest Area</b>: paket lengkap di tengah jalan — isi BBM, tambal bocor, dan ngopi (+250 skor & kebal sementara).',
  '🔧 <b>Bengkel & Toko</b>: Perbaiki bodi & bocor, Perkuat bodi (bocor -18% tiap level), Tangki +25 L (maks 4 level), Upgrade klakson (jangkauan makin jauh; Bus/Truk cukup 1x klakson), dan Bensin eceran jeriken +15 L untuk keadaan darurat.']},
 {t:'Kendaraan di Jalan',ic:['mobil','motor','angkot','bus','truk','becak'],l:[
  '🚗 <b>Mobil</b>: kendaraan biasa.',
  '🏍 <b>Motor</b>: sering zig-zag pindah jalur.',
  '🚐 <b>Angkot</b>: bisa mengerem mendadak.',
  '🚌🚚 <b>Bus & Truk</b>: besar dan lambat. Dengan klakson standar harus 2x sebelum minggir; setelah upgrade klakson cukup 1x.',
  '🛺 <b>Becak</b>: sangat lambat, biasanya di jalur pinggir.',
  '💥 Kendaraan juga bisa saling menabrak dan terpental beruntun. Kalau kamu menabrak, tangki bocor.']},
 {t:'Bahaya di Jalan',ic:[],l:[
  '🕳 <b>Lubang</b>: memperlambat mobil.',
  '💦 <b>Genangan air</b> (saat hujan): mobil selip dan setir sulit dikendalikan sebentar.',
  '🚧 <b>Polisi tidur</b> (muncul setelah bengkel pertama): memotong kecepatan. Kalau terlalu ngebut, mobil "kejedot" dan bergoyang. Tidak membuat bocor.',
  '↪ <b>Tikungan</b>: jalan berbelok dan mobil terdorong ke sisi luar; imbangi dengan joystick.',
  '🚆 <b>Palang kereta api</b> (muncul setelah bengkel pertama): lampu dan lonceng berbunyi, palang menutup, lalu kereta lewat. <b>Ketuk REM sekali</b> di dekat palang: mobil berhenti sendiri. Setelah palang terbuka, <b>tekan GAS</b> dan mobil jalan normal. Menerobos palang = tabrakan, tertabrak kereta jauh lebih parah. Kendaraan lain ikut antre.',
  '🌧 <b>Hujan</b>: setir lebih licin dan genangan muncul. ⚡ Petir bisa mengedipkan layar (bisa dimatikan di Pengaturan).']},
 {t:'Event di Jalan',ic:['mobil','truk'],l:[
  '🚦 <b>Perempatan berlampu</b>: lampu kuning lalu merah, kendaraan melintas dari samping. Ketuk REM sekali untuk berhenti di garis henti, tekan GAS saat lampu hijau. Kendaraan lain ikut berhenti.',
  '⭕ <b>Bundaran</b>: pulau di tengah menutup dua jalur tengah. Ambil jalur kiri atau kanan; kendaraan lain masuk dari sisi. Menabrak pulau = tabrakan.',
  '🚧 <b>Jalan diperbaiki</b>: 1 sampai 3 jalur ditutup barikade, kerucut, dan alat berat. Pindah ke jalur yang terbuka sebelum zona. Menabrak barikade = tabrakan.',
  '🚆 <b>Palang kereta</b> dan semua event di atas muncul dengan peringatan dulu. Event hanya muncul satu per satu.']},
 {t:'Mode Story',ic:['player','angkot'],l:[
  '📖 Pilih lewat tombol <b>Mode</b> di menu utama. <b>Stage 1 · Berangkat Kerja</b>: mulai jam 06:00, tiba di kantor sebelum jam 08:00. 2 jam game = 3 menit nyata.',
  '🚫 Tanpa koin dan bengkel. Bensin awal hanya 45%; isi di pom bensin.',
  '⏳ <b>Antrean pom</b> 0 sampai 7 mobil. Waktu tetap berjalan selama antre. Mobil tidak bisa menabrak selama di jalur pom, dan kamu bisa memilih <b>Keluar antrean</b> kapan saja untuk lanjut tanpa isi bensin. Mengisi BBM juga memakan waktu (makin banyak makin lama).',
  '💥 Tabrakan membuat mesin mogok sebentar. Ambulance lebih sering, lebih banyak becak dan angkot, plus perempatan, bundaran, dan jalan diperbaiki.',
  '⭐ Bintang: 3 jika tiba sebelum 07:40, 2 sebelum 07:52, 1 sebelum 08:00. Terlambat atau bensin habis = gagal. Stage 2 dan 3 segera hadir.']},
 {t:'Mode Rush Hour',ic:['item_stopwatch','item_nos'],l:[
  '⏱ Pilih lewat tombol <b>Mode</b> di menu utama. Waktu kamu hanya <b>60 detik</b>; saat habis, permainan tamat.',
  '🚫 Tanpa koin, pom bensin, dan bengkel. Bensin tidak habis.',
  '⏱ <b>Stopwatch</b> di jalan menambah waktu <b>1 sampai 5 detik</b> (angkanya tertulis di item).',
  '⚡ <b>NOS</b>: kecepatan melonjak selama 3 detik, mobil terkunci di bawah layar, gas dan rem tidak bisa dipakai, setir tetap bisa. Ada efek garis kecepatan dan bayangan.',
  '💥 Menabrak atau ditabrak mengurangi detik (Santai -2, Normal -3, Gila -4; kereta lebih besar) dan menghentikan NOS.',
  '🕐 Di pengaturan mode kamu bisa memilih <b>jam mulai</b> (05:00 sampai 22:00) yang mengatur terang, gelap, dan cuaca, serta <b>kesulitan</b> (Santai, Normal, Gila).',
  '🏛 Gapura kota dan palang kereta tetap muncul di mode ini.']},
 {t:'Garasi & Mobil',ic:['player'],l:[
  '🚘 Pilih mobil lewat tombol <b>Garasi</b> di menu utama. Mobil terkunci akan terbuka otomatis berdasarkan <b>total koin yang kamu kumpulkan di semua permainan</b>.',
  '🔴 <b>MPV Merah</b> (awal): seimbang. ⚪ <b>Turbo Putih</b> (150 koin): kencang +10%, BBM lebih boros.',
  '⚫ <b>SUV Tangguh</b> (400 koin): bodi lebih kuat dan tangki +15 L. 🟡 <b>Travel Kuning</b> (800 koin): tangki +30 L dan irit 14%.',
  '🔵 <b>Patroli Biru</b> (1400 koin): klakson langsung Lv 1 dan kecepatan +4%.',
  '🪙 Koin disimpan otomatis tiap beberapa detik, saat jeda, dan saat permainan tamat.']},
 {t:'Event & Bonus',ic:['ambulance'],l:[
  '🚑 <b>Ambulance</b>: ada sirene dan pita merah-biru, jalurnya ditandai panah. Pindah dari jalur itu sebelum ambulance lewat. Berhasil menghindar +60 poin; kena membuat tangki bocor.',
  '🏛 <b>Gapura kota</b>: tiap pergantian kota ada gapura <b>Selamat Jalan</b> (kota yang ditinggalkan) lalu sekitar 3 detik kemudian <b>Selamat Datang</b> (kota berikutnya). Melewati gapura Selamat Datang memberi +100 poin. Km rute dan kota berikutnya tampil di kanan atas layar.',
  '🔥 <b>Combo</b>: nyaris tabrak beruntun dalam 3,5 detik menaikkan pengali sampai x5.',
  '🌀 <b>Slipstream</b>: ikuti dekat di belakang bus atau truk, bensin 30% lebih irit.',
  '🌙 <b>Siang-malam & cuaca</b> berganti otomatis; malam hari semua kendaraan menyalakan lampu.',
  '📈 Kesulitan mudah di awal sampai bengkel pertama, lalu naik bertahap.']}
];
function openTutorial(origin,pg){
 pg=cl(pg||0,0,TUT.length-1);var p=TUT[pg],last=(pg===TUT.length-1);
 var bs='margin:0;padding:10px 8px;border-radius:12px;font-size:12px;flex:1;';
 M.innerHTML='<div style="width:94%;max-width:330px;max-height:94%;overflow-y:auto;background:linear-gradient(180deg,rgba(15,23,42,.97),rgba(10,15,28,.98));border:1.5px solid rgba(255,255,255,.16);border-radius:20px;padding:14px 14px 16px;box-sizing:border-box;position:relative;z-index:20;text-align:left">'+
  '<div style="font:bold 10px Verdana;letter-spacing:1.5px;color:#38bdf8;text-align:center">TUTORIAL '+(pg+1)+'/'+TUT.length+'</div>'+
  '<h1 style="font-size:20px;margin:4px 0 8px;text-align:center">'+p.t+'</h1>'+
  (p.ic.length?'<div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-bottom:8px">'+p.ic.map(function(n){return '<img src="icons/'+n+'.png" alt="" onerror="this.remove()" style="height:34px;max-width:56px;object-fit:contain">'}).join('')+'</div>':'')+
  p.l.map(function(x){return '<div style="font:11px/1.5 Verdana;color:#e2e8f0;margin:6px 0">'+x+'</div>'}).join('')+
  '<div style="display:flex;gap:8px;margin-top:12px">'+
   '<button id="tut_prev" style="'+bs+'background:#2a3441;color:#f4efe0;'+(pg>0?'':'opacity:.4')+'">◀ Sebelumnya</button>'+
   '<button id="tut_next" style="'+bs+'background:#2dc653;color:#081c15">'+(last?'Selesai':'Lanjut ▶')+'</button>'+
  '</div>'+
  (last?'<button id="tut_reset" style="'+bs+'background:#2a3441;color:#f4efe0;width:100%;margin-top:8px">Tampilkan petunjuk objek lagi</button>':'')+
  '<button id="tut_back" style="'+bs+'background:#3a86ff;color:#fff;width:100%;margin-top:8px">⚙ Kembali ke Pengaturan</button>'+
 '</div>';
 M.style.display='flex';
 var $=function(i){return document.getElementById(i)};
 $('tut_prev').onclick=function(e){e.stopPropagation();if(pg>0)openTutorial(origin,pg-1)};
 $('tut_next').onclick=function(e){e.stopPropagation();if(last)openSettings(origin);else openTutorial(origin,pg+1)};
 $('tut_back').onclick=function(e){e.stopPropagation();openSettings(origin)};
 var rs=$('tut_reset');
 if(rs)rs.onclick=function(e){e.stopPropagation();seenH={};try{localStorage.removeItem('pr_seen')}catch(x){}rs.textContent='✔ Petunjuk akan muncul lagi'};
}

