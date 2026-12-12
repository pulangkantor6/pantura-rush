/* Mode permainan: Endless dan Rush Hour (timer 60 detik, item stopwatch dan NOS), plus pemilih mode di menu.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
var RUSH_TIME=60,NOS_TIME=3,NOS_PY=520;
var RUSH_DIFF=[
 {n:'Santai',ez:.5,pen:2,swK:.85},
 {n:'Normal',ez:.8,pen:3,swK:1},
 {n:'Gila',ez:1,pen:4,swK:1.3}
];
/* nilai stopwatch 1-5 detik, rata-rata 2,5 (1:30%, 2:25%, 3:20%, 4:15%, 5:10%) */
var SW_VALUES=[1,1,1,1,1,1,2,2,2,2,2,3,3,3,3,4,4,4,5,5];

function rushCfg(){return RUSH_DIFF[cl(cfg.rush.diff|0,0,2)]}
function hourLabel(h){return (h<10?'0':'')+h+':00'}
function modeLabel(){if(cfg.gm==='story')return 'Story · Stage '+cfg.story.stage;return cfg.gm==='rush'?'Rush Hour · '+hourLabel(cfg.rush.hour)+' · '+rushCfg().n:'Endless Pantura'}

/* mengurangi detik (menabrak atau ditabrak); NOS berhenti */
function timePenalty(sec){
 var g=G;if(!g||g.gm!=='rush')return;
 g.rt=Math.max(0,g.rt-sec);g.tpen+=sec;g.tfl=-.6;g.nos=0;
 g.pop.push({x:g.px,y:PY-70,t:'-'+sec+' detik',l:1.2});
}

/* dipanggil dari update() setiap frame pada mode Rush Hour */
function updateRush(dt,p){
 var g=G,rc=rushCfg();
 g.swT-=dt;
 if(g.swT<=0){g.swT=rnd(5,9)*rc.swK;g.it.push({k:'sw',x:lx(Math.floor(rnd(0,N))),y:-26,v:SW_VALUES[Math.floor(rnd(0,SW_VALUES.length))]});hint('sw',HINTS.sw)}
 g.nsT-=dt;
 if(g.nsT<=0){g.nsT=rnd(16,24);g.it.push({k:'nos',x:lx(Math.floor(rnd(0,N))),y:-26,v:0});hint('nos',HINTS.nos)}
 g.it.forEach(function(k){
  k.y+=g.speed*dt;
  if(!k.got&&Math.abs(k.x-p.x)<24&&Math.abs(k.y-p.y)<36){
   k.got=1;
   if(k.k==='sw'){g.rt=Math.min(99,g.rt+k.v);g.sws++;g.tfl=.6;g.pop.push({x:p.x,y:p.y-50,t:'+'+k.v+' detik',l:1});PRAudio.play('sw_pick',.8)}
   else{g.nos=NOS_TIME;g.pop.push({x:p.x,y:p.y-50,t:'NOS!',l:1});PRAudio.play('nos',.9)}
  }
 });
 g.it=g.it.filter(function(k){return k.y<H+30&&!k.got});
 g.tfl+=(0-g.tfl)*Math.min(1,dt*3);
 var ci=Math.ceil(g.rt);
 if(g.rt<=10&&ci!==g.lastTick){g.lastTick=ci;PRAudio.play('warn',.45)}
}

function drawItems(){
 var g=G;if(!g||!g.it)return;
 g.it.forEach(function(k){
  X.save();X.translate(sx(k.y),0);
  var im=ICONS[k.k==='sw'?'item_stopwatch':'item_nos'],bob=Math.sin(g.t*5+k.y*.05)*2,pulse=.35+.25*Math.sin(g.t*6);
  X.strokeStyle=k.k==='sw'?'rgba(74,222,128,'+pulse+')':'rgba(56,189,248,'+pulse+')';X.lineWidth=2;
  X.beginPath();X.arc(k.x,k.y+bob,19,0,7);X.stroke();
  if(im&&im.complete&&im.naturalWidth){X.drawImage(im,k.x-16,k.y-16+bob,32,32)}
  else if(k.k==='sw'){
   X.fillStyle='#f1f5f9';X.beginPath();X.arc(k.x,k.y+bob,13,0,7);X.fill();X.strokeStyle='#1e293b';X.lineWidth=2;X.stroke();
   X.beginPath();X.moveTo(k.x,k.y+bob);X.lineTo(k.x,k.y+bob-8);X.stroke();
  }else{
   X.fillStyle='#2563eb';X.beginPath();X.arc(k.x,k.y+bob,13,0,7);X.fill();X.fillStyle='#fb923c';X.font='bold 14px Verdana';X.textAlign='center';X.fillText('N',k.x,k.y+bob+5);
  }
  if(k.k==='sw'){X.font='bold 11px Verdana';X.textAlign='center';X.lineWidth=3;X.strokeStyle='rgba(0,0,0,.7)';X.strokeText('+'+k.v,k.x,k.y+bob+30);X.fillStyle='#4ade80';X.fillText('+'+k.v,k.x,k.y+bob+30)}
  X.restore();
 });
}

function rushHud(){
 var g=G,t=Math.max(0,g.rt),m=Math.floor(t/60),s=Math.floor(t%60);
 var low=t<=10,blink=low&&Math.floor(g.t*4)%2;
 X.textAlign='center';
 X.fillStyle='#94a3b8';X.font='bold 8px Verdana';X.fillText('WAKTU',W/2,11);
 X.font='bold 26px Verdana';
 X.fillStyle=g.tfl>.08?'#4ade80':(g.tfl<-.08?'#ff6b6b':(blink?'#ff4d4d':(t<=20?'#ffd23f':'#fff')));
 X.fillText(m+':'+(s<10?'0':'')+s,W/2,36);
 if(g.nos>0)bar(100,22,74,g.nos/NOS_TIME*100,'#38bdf8','NOS');
}

/* ---------- pemilih mode ---------- */
function openModes(){
 var gm=cfg.gm,rc=rushCfg(),hr=cfg.rush.hour;
 function card(id,icon,ttl,desc,sel,lock){
  return '<button id="'+id+'" style="display:flex;align-items:center;gap:10px;text-align:left;margin:0;padding:10px 11px;width:100%;border-radius:14px;background:'+(sel?'rgba(45,198,83,.18)':'rgba(255,255,255,.06)')+';border:1.5px solid '+(sel?'#4ade80':'rgba(255,255,255,.14)')+';color:#fff;cursor:'+(lock?'default':'pointer')+';'+(lock?'opacity:.55':'')+'">'+
   '<span style="font-size:24px;flex-shrink:0">'+icon+'</span>'+
   '<span style="flex:1;min-width:0"><span style="display:block;font:bold 13px Verdana;color:#fff">'+ttl+(lock?' · SEGERA HADIR':'')+'</span>'+
   '<span style="display:block;font:10px Verdana;color:#cbd5e1;margin-top:3px;line-height:1.35">'+desc+'</span></span></button>';
 }
 var sm='margin:0;padding:8px 12px;border-radius:10px;font:bold 12px Verdana;cursor:pointer;';
 var rush=(gm==='rush')?
  '<div style="width:100%;margin-top:8px;padding:10px;border-radius:14px;background:rgba(15,23,42,.8);border:1px solid rgba(255,255,255,.14);box-sizing:border-box">'+
   '<div style="font:bold 10px Verdana;letter-spacing:1px;color:#fde047;margin-bottom:6px">PENGATURAN RUSH HOUR</div>'+
   '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><span style="font:11px Verdana;color:#e2e8f0">Jam mulai</span>'+
    '<span style="display:flex;align-items:center;gap:6px"><button id="rh_dn" style="'+sm+'background:#2a3441;color:#fff">◀</button><b style="font:bold 14px Verdana;color:#fff;min-width:52px;text-align:center">'+hourLabel(hr)+'</b><button id="rh_up" style="'+sm+'background:#2a3441;color:#fff">▶</button></span></div>'+
   '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:8px"><span style="font:11px Verdana;color:#e2e8f0">Kesulitan</span>'+
    '<span style="display:flex;gap:5px">'+RUSH_DIFF.map(function(r,i){return '<button id="rd_'+i+'" style="'+sm+'padding:7px 9px;background:'+(cfg.rush.diff===i?'#2dc653':'#2a3441')+';color:'+(cfg.rush.diff===i?'#081c15':'#f4efe0')+'">'+r.n+'</button>'}).join('')+'</span></div>'+
   '<div style="font:9.5px Verdana;color:#94a3b8;margin-top:8px;line-height:1.4">Tabrakan = -'+rc.pen+' detik. Jam mulai mengatur terang atau gelap dan hujan; waktu game berjalan selama 60 detik nyata.</div>'+
  '</div>':'';
 M.innerHTML='<div style="width:94%;max-width:332px;max-height:94%;overflow-y:auto;background:linear-gradient(180deg,rgba(15,23,42,.97),rgba(10,15,28,.99));border:1.5px solid rgba(255,255,255,.18);border-radius:20px;padding:14px;box-sizing:border-box;position:relative;z-index:20;display:flex;flex-direction:column;align-items:center">'+
  '<div style="font:bold 10px Verdana;letter-spacing:1.5px;color:#38bdf8;margin-bottom:2px">MODE PERMAINAN</div>'+
  '<h1 style="font-size:21px;margin:0 0 10px">PILIH MODE</h1>'+
  '<div style="width:100%;display:flex;flex-direction:column;gap:7px">'+
   card('mode_endless','🛣','Endless Pantura','Tempuh Jakarta sampai Surabaya sejauh mungkin. Koin, pom bensin, bengkel, dan garasi.',gm==='endless',false)+
   card('mode_story','📖','Story','Berangkat kerja sebelum jam 08:00: antre di pom, perempatan, bundaran, jalan diperbaiki. Stage 1 tersedia.',gm==='story',false)+
   card('mode_rush','⏱','Rush Hour','Balapan melawan waktu: 60 detik. Ambil stopwatch +1 sampai 5 detik dan NOS. Tanpa koin, pom, dan bengkel.',gm==='rush',false)+
  '</div>'+rush+(gm==='story'?storyPanelHtml():'')+
  '<button id="mode_ok" style="width:100%;background:#2dc653;color:#081c15;margin-top:12px;padding:11px;border-radius:12px;font-size:14px;font-weight:bold;cursor:pointer">✔ Pilih & Kembali</button>'+
 '</div>';
 M.style.display='flex';
 var $=function(i){return document.getElementById(i)};
 $('mode_endless').onclick=function(e){e.stopPropagation();cfg.gm='endless';saveCfg();openModes()};
 $('mode_rush').onclick=function(e){e.stopPropagation();cfg.gm='rush';saveCfg();openModes()};
 $('mode_story').onclick=function(e){e.stopPropagation();cfg.gm='story';saveCfg();openModes()};
 if(gm==='rush'){
  $('rh_dn').onclick=function(e){e.stopPropagation();cfg.rush.hour=cl(cfg.rush.hour-1,5,22);saveCfg();openModes()};
  $('rh_up').onclick=function(e){e.stopPropagation();cfg.rush.hour=cl(cfg.rush.hour+1,5,22);saveCfg();openModes()};
  [0,1,2].forEach(function(i){$('rd_'+i).onclick=function(e){e.stopPropagation();cfg.rush.diff=i;saveCfg();openModes()}});
 }
 $('mode_ok').onclick=function(e){e.stopPropagation();showMainScreen()};
}
