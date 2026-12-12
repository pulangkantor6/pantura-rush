/* Mode Story. Stage 1 "Berangkat Kerja": 06:00-08:00 (2 jam game = 3 menit nyata), tiba sebelum jam 08:00.
   Tanpa koin dan bengkel; antrean pom 0-7 mobil (waktu tetap berjalan, boleh keluar antrean); bintang sesuai jam tiba.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
var STORY=[null,{
 id:1,name:'Berangkat Kerja',t0:6,t1:8,secs:180,target:1900,km:28,fuel:.45,
 star3:7+40/60,star2:7+52/60
}];
var storySkipIntro=false;
var Q_GAP=78,Q_SERVE=[5,7];

function storyDef(){return STORY[cfg.story.stage]||STORY[1]}
function storyProg(){try{return JSON.parse(localStorage.getItem('pr_story')||'{}')||{}}catch(e){return {}}}
function storyStars(stage){return storyProg()['s'+stage]|0}
function storySave(stage,stars){var p=storyProg();p['s'+stage]=Math.max(p['s'+stage]|0,stars);try{localStorage.setItem('pr_story',JSON.stringify(p))}catch(e){}}
function starsTxt(n){var s='';for(var i=0;i<3;i++)s+=(i<n?'★':'☆');return s}
function clockTxt(h){var m=Math.floor(h*60+.0001),hh=Math.floor(m/60)%24,mm=m%60;return (hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm}
function storyKmText(){var g=G,sd=g.sd;return Math.max(0,(sd.target-g.dist)/sd.target*sd.km).toFixed(1)+' km ke kantor'}

HINTS.queue=['Antre di pom: waktu tetap berjalan','Boleh keluar antrean kapan saja'];

/* ---------- bagian mode pilih ---------- */
function storyPanelHtml(){
 var st=storyStars(1);
 var row='display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;border-radius:10px;font:11px Verdana;margin-top:6px;';
 return '<div style="width:100%;margin-top:8px;padding:10px;border-radius:14px;background:rgba(15,23,42,.8);border:1px solid rgba(255,255,255,.14);box-sizing:border-box">'+
  '<div style="font:bold 10px Verdana;letter-spacing:1px;color:#fde047;margin-bottom:2px">PILIH STAGE</div>'+
  '<div id="sy_s1" style="'+row+'background:rgba(45,198,83,.18);border:1.5px solid #4ade80;color:#fff"><span><b>Stage 1</b> · Berangkat Kerja<br><span style="color:#cbd5e1;font-size:9.5px">06:00 - 08:00 · tiba sebelum rapat</span></span><b style="color:#fde047;font-size:15px">'+starsTxt(st)+'</b></div>'+
  '<div style="'+row+'background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);color:#94a3b8;opacity:.7"><span><b>Stage 2</b> · Pulang Kerja</span><b>🔒 segera</b></div>'+
  '<div style="'+row+'background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);color:#94a3b8;opacity:.7"><span><b>Stage 3</b></span><b>🔒 coming soon</b></div>'+
 '</div>';
}

/* ---------- cuplikan cerita ---------- */
function storyCard(inner){
 return '<div style="width:92%;max-width:320px;max-height:94%;overflow-y:auto;background:linear-gradient(180deg,rgba(15,23,42,.97),rgba(10,15,28,.99));border:1.5px solid rgba(255,255,255,.18);border-radius:20px;padding:18px 16px;box-sizing:border-box;position:relative;z-index:20;text-align:center">'+inner+'</div>';
}
function showStoryIntro(){
 var pg=0,P=[
  ['⏰','05:58','Alarm berbunyi. Kamu bangun kesiangan!'],
  ['🏢','Rapat jam 08:00','Rapat penting dimulai di kantor jam 08:00. Bensin tinggal sedikit dan jalan Pantura sudah ramai.'],
  ['🛣','Misi: tiba sebelum 08:00','2 jam game berjalan 3 menit nyata. Waspadai antrean pom, perempatan, bundaran, jalan diperbaiki, dan ambulance!']
 ];
 function render(){
  var p=P[pg],last=(pg===P.length-1);
  M.innerHTML=storyCard(
   '<div style="font:bold 10px Verdana;letter-spacing:1.5px;color:#38bdf8">STAGE 1 · BERANGKAT KERJA</div>'+
   '<div style="font-size:54px;margin:10px 0 4px">'+p[0]+'</div>'+
   '<h1 style="font-size:22px;margin:0 0 8px">'+p[1]+'</h1>'+
   '<p style="font:12px/1.5 Verdana;color:#e2e8f0;margin:0 0 14px">'+p[2]+'</p>'+
   '<button id="sy_next" style="width:100%;background:#2dc653;color:#081c15;padding:11px;border-radius:12px;font-size:14px;font-weight:bold;cursor:pointer;margin:0">'+(last?'🚗 Mulai!':'Lanjut ▶')+'</button>'+
   '<button id="sy_back" style="width:100%;background:#2a3441;color:#f4efe0;padding:9px;border-radius:12px;font-size:12px;cursor:pointer;margin:8px 0 0">Kembali</button>');
  M.style.display='flex';
  document.getElementById('sy_next').onclick=function(e){e.stopPropagation();if(last){storySkipIntro=true;start();storySkipIntro=false}else{pg++;render()}};
  document.getElementById('sy_back').onclick=function(e){e.stopPropagation();showMainScreen()};
 }
 hideSq();render();
}

/* ---------- akhir stage ---------- */
function storyCheck(){
 var g=G,sd=g.sd;if(!sd||g.sdone)return false;
 if(g.dist>=sd.target)return finishStory(true);
 if(g.clock>=sd.t1)return finishStory(false,'Jam 08:00 lewat');
 return false;
}
function finishStory(win,why){
 var g=G,sd=g&&g.sd;if(!sd)return false;
 if(g.sdone)return true;
 g.sdone=true;g.on=false;stopAllCustomAudio();PRAudio.siren(false);hideSq();showCtl(false);
 var stars=0;
 if(win){stars=g.clock<sd.star3?3:(g.clock<sd.star2?2:1);storySave(sd.id,stars)}
 var late=(!win&&why==='Jam 08:00 lewat');
 var title=win?'TIBA DI KANTOR!':(late?'TERLAMBAT!':'GAGAL');
 var msg=win?['Rapat belum mulai dan kopi masih hangat!','Pas-pasan, atasan tersenyum.','Nyaris telat! Napas masih ngos-ngosan.'][3-stars]
  :(late?'Jam 08:00 lewat. Rapat sudah dimulai tanpamu.':(why||'Perjalanan gagal')+'.');
 var info=win?'Jam tiba: <b>'+clockTxt(g.clock)+'</b>':'Sisa jarak: <b>'+storyKmText()+'</b>';
 M.innerHTML=storyCard(
  '<div style="font:bold 10px Verdana;letter-spacing:1.5px;color:#38bdf8">STAGE '+sd.id+' · '+sd.name.toUpperCase()+'</div>'+
  '<h1 style="font-size:24px;margin:8px 0 2px;color:'+(win?'#4ade80':'#ff6b6b')+'">'+title+'</h1>'+
  (win?'<div style="font-size:34px;color:#fde047;letter-spacing:4px;margin:4px 0">'+starsTxt(stars)+'</div>':'<div style="font-size:40px;margin:4px 0">'+(late?'⏰':'⛽')+'</div>')+
  '<p style="font:12px/1.5 Verdana;color:#e2e8f0;margin:6px 0">'+msg+'<br>'+info+'</p>'+
  '<p style="font:10px Verdana;color:#94a3b8;margin:4px 0 12px">Bintang: <b>3</b> sebelum 07:40, <b>2</b> sebelum 07:52, <b>1</b> sebelum 08:00</p>'+
  '<button id="sy_retry" style="width:100%;background:#2dc653;color:#081c15;padding:11px;border-radius:12px;font-size:14px;font-weight:bold;cursor:pointer;margin:0">🔄 Ulangi Stage</button>'+
  '<button id="sy_home" style="width:100%;background:#2a3441;color:#f4efe0;padding:10px;border-radius:12px;font-size:13px;cursor:pointer;margin:8px 0 0">🏠 Menu Utama</button>'+
  (win?'<div style="font:10px Verdana;color:#94a3b8;margin-top:8px">Stage 2 · Pulang Kerja: segera hadir</div>':''));
 M.style.display='flex';PRAudio.music('menu');
 document.getElementById('sy_retry').onclick=function(e){e.stopPropagation();storySkipIntro=true;start();storySkipIntro=false};
 document.getElementById('sy_home').onclick=function(e){e.stopPropagation();showMainScreen()};
 return true;
}

/* ---------- HUD ---------- */
function storyHud(){
 var g=G,sd=g.sd;if(!sd)return;
 var left=Math.max(0,sd.t1-g.clock),mins=Math.ceil(left*60-.0001),hh=Math.floor(mins/60),mm=mins%60;
 var low=mins<=20,crit=mins<=10,blink=crit&&Math.floor(g.t*4)%2;
 X.textAlign='center';X.fillStyle='#94a3b8';X.font='bold 8px Verdana';X.fillText('SISA WAKTU',232,11);
 X.font='bold 24px Verdana';X.fillStyle=blink?'#ff4d4d':(low?'#ffd23f':'#fff');
 X.fillText(hh+':'+(mm<10?'0':'')+mm,232,34);
 var pr=cl(g.dist/sd.target,0,1);
 X.fillStyle='rgba(0,0,0,.5)';X.fillRect(0,52,W,5);X.fillStyle='#38bdf8';X.fillRect(0,52,W*pr,5);
}

/* ---------- antrean pom ---------- */
function storyInitQueue(S){
 S.n=Math.floor(rnd(0,8));S.qt=rnd(3,6);S.qs=[];S.ph=0;S.lv=null;S.sqKey='';
 for(var i=0;i<S.n;i++){var t=pick(['mobil','mobil','angkot','motor']);S.qs.push({t:t,c:pick(TYPES[t].c),off:0})}
}
function storyDD(S){
 var cyb=S.y+SVL/2,stop=S.n>0?PY-80-Q_GAP*(S.n-1):PY;
 return stop-cyb;
}
function storyTick(dt){
 var g=G,S=g.sv;if(!S||S.st!=='on'||!S.qs)return;
 if(S.n>0){
  S.qt-=dt;
  if(S.qt<=0){S.qt=rnd(Q_SERVE[0],Q_SERVE[1]);S.n--;var c=S.qs.shift();S.lv={t:0,c:c};S.qs.forEach(function(q){q.off+=Q_GAP})}
 }
 S.qs.forEach(function(q){q.off*=Math.pow(.04,dt)});
 if(S.lv){S.lv.t+=dt;if(S.lv.t>1.6)S.lv=null}
}
function storySvStep(dt,S,cxs){
 var g=G;g.tx=cxs;g.slip=0;
 var dd=storyDD(S);
 if(g.auto===1&&(dd<=3||(dd<14&&g.speed<18))){g.auto=2;S.ph=S.n>0?0:1;S.sqKey='';hint('queue',HINTS.queue)}
 if(g.auto===2){
  if(S.ph===0&&S.n===0&&dd<=3){S.ph=1;S.sqKey=''}
  if(S.ph===2){
   S.fillT-=dt;
   if(S.fillT<=0){g.fuel=Math.min(g.cap,g.fuel+S.fillL);PRAudio.play('coin_gold',.7);storyLeave();return}
  }
  updateSqUi(S);
 }
}
function storyLeave(){
 var g=G;if(!g||!g.sv)return;
 hideSq();g.auto=3;g.inv=Math.max(g.inv,2.5);clearExitLane();
}
function storyFill(L){var S=G.sv;if(!S)return;S.ph=2;S.fillL=L;S.fillT=2+L*.1;S.sqKey=''}

function sqEl(){
 var e=document.getElementById('sq');
 if(!e){
  e=document.createElement('div');e.id='sq';
  e.style.cssText='position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:27;display:none;width:min(92%,330px);padding:10px;border-radius:14px;background:rgba(10,15,28,.94);border:1.5px solid rgba(255,255,255,.2);color:#f4efe0;font:12px Verdana;text-align:center;box-sizing:border-box';
  WR.appendChild(e);
 }
 return e;
}
function hideSq(){var e=sqEl();e.style.display='none';e.innerHTML='';if(typeof G!=='undefined'&&G&&G.sv)G.sv.sqKey=''}
function updateSqUi(S){
 var g=G,e=sqEl(),room=Math.floor(g.cap-g.fuel),key=S.ph+'|'+S.n+'|'+(S.ph===1?room:0);
 var bs='margin:3px;padding:9px 12px;border-radius:10px;font:bold 12px Verdana;border:0;cursor:pointer;';
 var opts=[];
 if(S.sqKey!==key){
  S.sqKey=key;e.style.display='block';
  var h='<div id="sq_info" style="font-weight:bold;margin-bottom:8px"></div>';
  if(S.ph===1&&room>=1){
   [Math.min(25,room),Math.min(50,room),room].forEach(function(L){if(L>=1&&opts.indexOf(L)<0)opts.push(L)});
   opts.forEach(function(L,i){h+='<button id="sq_f'+i+'" style="'+bs+'background:#2dc653;color:#081c15">+'+L+' L ('+(2+L*.1).toFixed(1)+' dtk)</button>'});
  }
  if(S.ph!==2)h+='<button id="sq_exit" style="'+bs+'background:'+(S.ph===1&&room<1?'#3a86ff':'#e63946')+';color:#fff">'+(S.ph===1&&room<1?'▶ Lanjut jalan':'↩ Keluar antrean')+'</button>';
  e.innerHTML=h;
  var $=function(i){return document.getElementById(i)};
  var ex=$('sq_exit');if(ex)ex.onclick=function(ev){ev.stopPropagation();storyLeave()};
  opts.forEach(function(L,i){var b=$('sq_f'+i);if(b)b.onclick=function(ev){ev.stopPropagation();storyFill(L)}});
 }
 var inf=document.getElementById('sq_info');
 if(inf){
  if(S.ph===0)inf.textContent='Antrean di depan: '+S.n+' mobil (± '+Math.ceil(S.qt+Math.max(0,S.n-1)*(Q_SERVE[0]+Q_SERVE[1])/2)+' dtk)';
  else if(S.ph===1)inf.textContent=room>=1?'Giliranmu! Pilih jumlah BBM:':'Tangki sudah penuh.';
  else inf.textContent='Mengisi BBM... '+Math.ceil(S.fillT)+' dtk';
 }
}

/* ---------- gambar antrean (di strip layanan) ---------- */
function drawStoryQueue(){
 var g=G,S=g.sv;if(g.gm!=='story'||!S||S.st!=='on'||!S.qs)return;
 var cxs=S.side<0?29:W-29,cyb=S.y+SVL/2;
 function dq(q,y){if(y<-60||y>H+60)return;var d=TYPES[q.t];X.save();X.translate(sx(y),0);drawVeh({t:q.t,x:cxs,y:y,w:d.w,h:d.h,c:q.c,br:0});X.restore()}
 S.qs.forEach(function(q,j){dq(q,cyb+Q_GAP*j+(q.off||0))});
 if(S.lv)dq(S.lv.c,cyb-S.lv.t*170);
}
