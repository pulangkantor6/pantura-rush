/* Jalur aset (gambar, video, audio) dan audio game (klakson, gas, rem, suara sintetis).
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* ---------- JALUR ASET GAMBAR, VIDEO & AUDIO ---------- */
var MENU_BG_PATHS={
 video:'assets/menu/bg_menu.mp4',
 image:'assets/menu/bg_menu.jpg'
};

var ICONS={};
var ICON_PATHS={
 player:'icons/player.png',
 ambulance:'icons/ambulance.png',
 mobil:'icons/mobil.png',
 motor:'icons/motor.png',
 angkot:'icons/angkot.png',
 bus:'icons/bus.png',
 truk:'icons/truk.png',
 becak:'icons/becak.png',
 gas:'icons/gas.png',
 rem:'icons/rem.png',
 klakson:'icons/klakson.png',
 speedo:'icons/speedo.png',
 gapura_tiang:'icons/gapura_tiang.png',
 gapura_datang:'icons/gapura_datang.png',
 gapura_jalan:'icons/gapura_jalan.png',
 item_stopwatch:'icons/item_stopwatch.png',
 item_nos:'icons/item_nos.png',
 kereta_lok:'icons/kereta_lok.png',
 kereta_gerbong:'icons/kereta_gerbong.png',
 shop_fuel:'icons/shop_fuel.png',
 shop_repair:'icons/shop_repair.png',
 shop_armor:'icons/shop_armor.png',
 shop_tank:'icons/shop_tank.png',
 shop_horn:'icons/shop_horn.png',
 shop_jerrycan:'icons/shop_jerrycan.png'
};
for(var ik in ICON_PATHS){(function(k,src){var im=new Image();im.src=src;ICONS[k]=im})(ik,ICON_PATHS[ik])}

var HORN_MAX=1.4;
var seenH={};try{seenH=JSON.parse(localStorage.getItem('pr_seen')||'{}')||{}}catch(e){}
var HINTS={pom:['Pertamina: BBM harga resmi','1 koin = 3 L. Masuk lajur samping'],pertamini:['Pertamini: BBM eceran','2 koin = 3 L (lebih mahal)'],restarea:['Rest Area: BBM, kopi & tambal','Bonus skor & istirahat nyaman'],bengkel:['Bengkel: perbaiki & upgrade','bodi, tangki, klakson, jeriken'],amb:['Ambulance dari belakang!','Pindah dari jalur bertanda panah'],bump:['Polisi tidur: mobil melambat','Terlalu ngebut = kejedot'],gen:['Genangan air: mobil bisa selip','Hindari saat hujan'],lub:['Lubang jalan: memperlambat mobil','Hindari atau kurangi gas']};
HINTS.rail=['Palang kereta: ketuk REM sekali','mobil berhenti; GAS saat palang terbuka'];
HINTS.sw=['Stopwatch: tambah waktu 1-5 detik','Ambil sebelum waktu habis'];
HINTS.nos=['NOS: kecepatan melonjak 3 detik','Gas dan rem dikunci, setir tetap bisa'];
function hint(k,lines){if(seenH[k]||!G||!lines)return;seenH[k]=1;try{localStorage.setItem('pr_seen',JSON.stringify(seenH))}catch(e){}lines.forEach(function(t,i){G.pop.push({x:W/2,y:250+i*18,t:t,l:3.6})})}
var AUDIO_PATHS={
 sfx_gas:'assets/sfx/gas.mp3',
 sfx_rem:'assets/sfx/rem.mp3',
 sfx_horn_0:'assets/sfx/horn_0.mp3',
 sfx_horn_1:'assets/sfx/horn_1.mp3',
 sfx_horn_2:'assets/sfx/horn_2.mp3',
 sfx_horn_3:'assets/sfx/horn_3.mp3',
 mus_warning:'assets/music/warning.mp3',
 sfx_buy_ok:'assets/sfx/buy_ok.mp3',
 sfx_buy_fail:'assets/sfx/buy_fail.mp3'
};
var AUDIOS={},AUDIO_BUFS={},AUDIO_LOADING={},AUDIO_ERR={},SYNTH={gas:null,rem:null,warnTimer:null,warnStep:0,hornBufSrc:null};
function decodeAB(k,ab){
 var ctx=getAC();
 if(!ctx||!ctx.decodeAudioData){AUDIO_LOADING[k]=false;return;}
 ctx.decodeAudioData(ab,function(buf){
  AUDIO_BUFS[k]=buf;
  AUDIO_LOADING[k]=false;
 },function(){
  AUDIO_ERR[k]=true;
  AUDIO_LOADING[k]=false;
 });
}
function loadAudioBuffer(k,src){
 if(AUDIO_BUFS[k]||AUDIO_LOADING[k]||AUDIO_ERR[k])return;
 AUDIO_LOADING[k]=true;
 if(window.fetch){
  fetch(src).then(function(r){
   if(!r.ok)throw new Error('404');
   return r.arrayBuffer();
  }).then(function(ab){decodeAB(k,ab)}).catch(function(){
   try{
    var xhr=new XMLHttpRequest();xhr.open('GET',src,true);xhr.responseType='arraybuffer';
    xhr.onload=function(){if(xhr.response)decodeAB(k,xhr.response);else{AUDIO_ERR[k]=true;AUDIO_LOADING[k]=false;}};
    xhr.onerror=function(){AUDIO_ERR[k]=true;AUDIO_LOADING[k]=false;};
    xhr.send();
   }catch(e){AUDIO_ERR[k]=true;AUDIO_LOADING[k]=false;}
  });
 }
}
for(var ak in AUDIO_PATHS){(function(k,src){
 var au=new Audio();au.preload='auto';au.src=src;
 if(k==='mus_warning'||k==='sfx_gas'||k==='sfx_rem')au.loop=true;
 au.addEventListener('error',function(){AUDIO_ERR[k]=true});
 AUDIOS[k]=au;
 if(k.indexOf('sfx_horn_')===0||k==='sfx_buy_ok'||k==='sfx_buy_fail'){
  loadAudioBuffer(k,src);
 }
})(ak,AUDIO_PATHS[ak])}

function getAC(){return PRAudio.ctx()}
function synthLoop(type,on){
 var ctx=getAC();if(!ctx)return;
 if(type==='gas'){
  if(on){
   if(SYNTH.gas)return;
   var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
   o.type='sawtooth';o.frequency.setValueAtTime(68,ctx.currentTime);o.frequency.linearRampToValueAtTime(118,ctx.currentTime+1.2);
   o2.type='triangle';o2.frequency.setValueAtTime(34,ctx.currentTime);o2.frequency.linearRampToValueAtTime(59,ctx.currentTime+1.2);
   f.type='lowpass';f.frequency.value=320;
   g.gain.setValueAtTime(0.001,ctx.currentTime);g.gain.linearRampToValueAtTime(0.14,ctx.currentTime+0.12);
   o.connect(f);o2.connect(f);f.connect(g);g.connect(ctx.destination);
   o.start();o2.start();
   SYNTH.gas={o:o,o2:o2,g:g};
  }else if(SYNTH.gas){
   try{SYNTH.gas.g.gain.setTargetAtTime(0.0001,ctx.currentTime,0.04);SYNTH.gas.o.stop(ctx.currentTime+0.12);SYNTH.gas.o2.stop(ctx.currentTime+0.12)}catch(e){}
   SYNTH.gas=null;
  }
 }else if(type==='rem'){
  if(on){
   if(SYNTH.rem)return;
   var o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
   o.type='sawtooth';o.frequency.setValueAtTime(210,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(75,ctx.currentTime+0.7);
   f.type='bandpass';f.frequency.value=420;f.Q.value=2.5;
   g.gain.setValueAtTime(0.001,ctx.currentTime);g.gain.linearRampToValueAtTime(0.13,ctx.currentTime+0.08);
   o.connect(f);f.connect(g);g.connect(ctx.destination);
   o.start();
   SYNTH.rem={o:o,g:g};
  }else if(SYNTH.rem){
   try{SYNTH.rem.g.gain.setTargetAtTime(0.0001,ctx.currentTime,0.04);SYNTH.rem.o.stop(ctx.currentTime+0.1)}catch(e){}
   SYNTH.rem=null;
  }
 }else if(type==='warning'){
  if(on){
   if(SYNTH.warnTimer)return;
   var beat=function(){
    if(!cfg.mus)return;
    var c=getAC();if(!c)return;
    var hi=(SYNTH.warnStep%2===0);SYNTH.warnStep++;
    var o=c.createOscillator(),g=c.createGain();
    o.type='square';o.frequency.setValueAtTime(hi?880:660,c.currentTime);
    g.gain.setValueAtTime(0.09,c.currentTime);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.18);
    o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+0.19);
   };
   beat();
   SYNTH.warnTimer=setInterval(beat,340);
  }else if(SYNTH.warnTimer){
   clearInterval(SYNTH.warnTimer);SYNTH.warnTimer=null;SYNTH.warnStep=0;
  }
 }
}
function synthOnce(type){
 var ctx=getAC();if(!ctx)return;
 if(type==='buy_ok'){
  [523.25,659.25,783.99,1046.5].forEach(function(freq,idx){
   var o=ctx.createOscillator(),g=ctx.createGain(),t0=ctx.currentTime+idx*0.06;
   o.type='triangle';o.frequency.setValueAtTime(freq,t0);
   g.gain.setValueAtTime(0.14,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+0.18);
   o.connect(g);g.connect(ctx.destination);o.start(t0);o.stop(t0+0.19);
  });
 }else if(type==='buy_fail'){
  [240,175].forEach(function(freq,idx){
   var o=ctx.createOscillator(),g=ctx.createGain(),t0=ctx.currentTime+idx*0.11;
   o.type='sawtooth';o.frequency.setValueAtTime(freq,t0);
   g.gain.setValueAtTime(0.13,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+0.16);
   o.connect(g);g.connect(ctx.destination);o.start(t0);o.stop(t0+0.17);
  });
 }else if(type.indexOf('horn_')===0){
  var lv=parseInt(type.split('_')[1],10)||0;
  var patterns=[
   [[420,0,0.22]],
   [[392,0,0.16],[493.88,0.17,0.22]],
   [[392,0,0.12],[493.88,0.13,0.12],[587.33,0.26,0.24]],
   [[392,0,0.11],[493.88,0.12,0.11],[587.33,0.24,0.11],[659.25,0.36,0.12],[783.99,0.49,0.26]]
  ];
  stopHornAudio();
  SYNTH.hornNodes=[];
  var seq=patterns[cl(lv,0,3)];
  seq.forEach(function(step){
   var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),t0=ctx.currentTime+step[1];
   o.type='sawtooth';o.frequency.setValueAtTime(step[0],t0);
   o2.type='square';o2.frequency.setValueAtTime(step[0]*0.5,t0);
   g.gain.setValueAtTime(0.14,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+step[2]);
   o.connect(g);o2.connect(g);g.connect(ctx.destination);o.start(t0);o2.start(t0);o.stop(t0+step[2]+0.01);o2.stop(t0+step[2]+0.01);
   SYNTH.hornNodes.push(o,o2);
  });
 }
}

function playCustomAudio(k,on){
 var isMus=(k.indexOf('mus_')===0);
 var enabled=isMus?cfg.mus:cfg.sfx;
 var a=AUDIOS[k];
 if(!enabled){
  if(a&&!a.paused){a.pause();a.currentTime=0}
  if(k==='sfx_gas')synthLoop('gas',false);
  else if(k==='sfx_rem')synthLoop('rem',false);
  else if(k==='mus_warning')synthLoop('warning',false);
  return;
 }
 var isOneShot=(k==='sfx_buy_ok'||k==='sfx_buy_fail'||k.indexOf('sfx_horn_')===0);
 var synthKey=(k==='sfx_buy_ok'?'buy_ok':(k==='sfx_buy_fail'?'buy_fail':k.replace('sfx_','')));
 if(isOneShot){
  var ctx=getAC();
  if(ctx&&AUDIO_BUFS[k]){
   try{
    var srcNode=ctx.createBufferSource(),isHorn=(k.indexOf('sfx_horn_')===0);
    srcNode.buffer=AUDIO_BUFS[k];
    if(isHorn){
     var hg=ctx.createGain(),t0=ctx.currentTime,dur=Math.min(AUDIO_BUFS[k].duration,HORN_MAX);
     hg.gain.setValueAtTime(1,t0);hg.gain.setValueAtTime(1,t0+Math.max(0,dur-.15));hg.gain.linearRampToValueAtTime(0,t0+dur);
     srcNode.connect(hg);hg.connect(ctx.destination);srcNode.start(t0);srcNode.stop(t0+dur+.02);
     SYNTH.hornBufSrc=srcNode;SYNTH.hornGain=hg;SYNTH.hornT0=t0;
    }else{srcNode.connect(ctx.destination);srcNode.start(ctx.currentTime)}
    return;
   }catch(e){}
  }
  if(!AUDIO_BUFS[k]&&!AUDIO_ERR[k])loadAudioBuffer(k,AUDIO_PATHS[k]);
  synthOnce(synthKey);
  return;
 }
 if(on){
  if(a&&!AUDIO_ERR[k]){
   if(a.paused){
    a.currentTime=0;
    var pr=a.play();
    if(pr&&pr.catch)pr.catch(function(){
     if(k==='sfx_gas')synthLoop('gas',true);
     else if(k==='sfx_rem')synthLoop('rem',true);
     else if(k==='mus_warning')synthLoop('warning',true);
    });
   }
  }else{
   if(k==='sfx_gas')synthLoop('gas',true);
   else if(k==='sfx_rem')synthLoop('rem',true);
   else if(k==='mus_warning')synthLoop('warning',true);
  }
 }else{
  if(a&&!a.paused){a.pause();a.currentTime=0}
  if(k==='sfx_gas')synthLoop('gas',false);
  else if(k==='sfx_rem')synthLoop('rem',false);
  else if(k==='mus_warning')synthLoop('warning',false);
 }
}

function hornRelease(){
 var ctx=getAC(),gn=SYNTH.hornGain;
 if(!gn||!ctx)return;
 var wait=Math.max(0,(SYNTH.hornT0||0)+.35-ctx.currentTime);
 setTimeout(function(){
  if(SYNTH.hornGain!==gn)return;
  try{var n=ctx.currentTime;gn.gain.cancelScheduledValues(n);gn.gain.setValueAtTime(gn.gain.value,n);gn.gain.linearRampToValueAtTime(0,n+.08);SYNTH.hornBufSrc.stop(n+.1)}catch(e){}
  SYNTH.hornGain=null;SYNTH.hornBufSrc=null;
 },wait*1000);
}
function stopHornAudio(){
 if(SYNTH.hornBufSrc){
  try{SYNTH.hornBufSrc.stop(0)}catch(e){}
  SYNTH.hornBufSrc=null;SYNTH.hornGain=null;
 }
 for(var i=0;i<=3;i++){
  var ha=AUDIOS['sfx_horn_'+i];
  if(ha&&!ha.paused){try{ha.pause();ha.currentTime=0}catch(e){}}
 }
 if(SYNTH.hornNodes){
  SYNTH.hornNodes.forEach(function(n){try{n.stop()}catch(e){}});
  SYNTH.hornNodes=null;
 }
}
function stopAllCustomAudio(){
 PRAudio.siren(false);
 playCustomAudio('sfx_gas',false);
 playCustomAudio('sfx_rem',false);
 playCustomAudio('mus_warning',false);
 stopHornAudio();
}

var TYPES={
 mobil:{w:34,h:60,v:[130,190],c:['#d62828','#2a9d8f','#e9c46a','#8d99ae','#f1f1f1']},
 motor:{w:18,h:40,v:[190,240],c:['#222','#c1121f','#0077b6']},
 angkot:{w:38,h:68,v:[120,150],c:['#f4d35e']},
 bus:{w:42,h:104,v:[150,180],c:['#e76f51','#3a86ff','#2d6a4f']},
 truk:{w:44,h:112,v:[100,125],c:['#9c6644','#6c757d','#bc4749']},
 becak:{w:26,h:52,v:[40,60],c:['#ffbe0b','#fb5607']}
};

