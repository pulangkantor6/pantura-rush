/* Toko: alur masuk/keluar layanan dan layar Pertamina/Pertamini/Rest Area/Bengkel.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
function openService(){showCtl(false);stopAllCustomAudio();renderService()}
function clearExitLane(){
 var g=G;if(!g||!g.sv)return;
 var exitLane=g.sv.side<0?0:N-1;
 g.obs=g.obs.filter(function(o){
  if(o.fl)return true;
  if(o.lane==exitLane||Math.abs(o.x-lx(exitLane))<LW*1.15){
   if(o.y>-120&&o.y<PY+140){
    var moved=false;
    var cands=g.sv.side<0?[2,3,1]:[1,0,2];
    for(var i=0;i<cands.length;i++){
     var nl=cands[i];
     if(nl!=exitLane&&laneFree(o,nl)){o.lane=nl;o.x=lx(nl);moved=true;break;}
    }
    if(!moved)return false;
   }
  }
  return true;
 });
}
function closeService(){var g=G;if(!g||!g.pause)return;M.style.display='none';g.pause=false;showCtl(true);g.auto=3;g.inv=Math.max(g.inv,2.5);clearExitLane()}
var SHOP_SVGS={
 shop_fuel:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33a2.5 2.5 0 0 0 2.5 2.5c.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5z"/></svg>',
 shop_repair:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>',
 shop_armor:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>',
 shop_tank:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M20 6h-3V4c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM9 4h6v2H9V4zm7 11h-3v3h-2v-3H8v-2h3v-3h2v3h3v2z"/></svg>',
 shop_horn:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>',
 shop_jerrycan:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M18 4h-4V2h-4v2H6C4.9 4 4 4.9 4 6v14c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-5 13h-2v-3H8v-2h3V9h2v3h3v2h-3v3z"/></svg>'
};
function shopIconHtml(key,sz){
 var s=sz||42;
 var src=ICON_PATHS[key]||'';
 var svg=SHOP_SVGS[key]||SHOP_SVGS.shop_repair;
 return '<span style="width:'+s+'px;height:'+s+'px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))">'+
  '<img src="'+src+'" alt="" style="width:'+s+'px;height:'+s+'px;object-fit:contain;display:block" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-flex\'">'+
  '<span style="display:none;align-items:center;justify-content:center;transform:scale(1.45)">'+svg+'</span>'+
 '</span>';
}
function renderService(msg){
 var g=G;if(!g||!g.pause||!g.sv)return;var k=g.sv.k,isFuel=(k=='pom'||k=='pertamini'),isRest=(k=='restarea'),rt=(k=='pertamini'?1.5:RATE);
 var title=k=='pom'?'Pom Bensin Pertamina':(k=='pertamini'?'Pertamini Eceran':(isRest?'Rest Area Jalur Pantura':'Bengkel & Toko'));
 var accent=k=='pom'?'#ef4444':(k=='pertamini'?'#f59e0b':(isRest?'#10b981':'#38bdf8'));
 var subHead=isFuel?'PENGISIAN BAHAN BAKAR':(isRest?'ISTIRAHAT · BBM · SERVIS RINGAN':'SERVIS & UPGRADE');
 var h='<div style="width:92%;max-width:324px;max-height:92%;overflow-y:auto;background:linear-gradient(180deg,rgba(15,23,42,.96),rgba(10,15,28,.98));border:1.5px solid rgba(255,255,255,.16);border-radius:20px;padding:14px 14px 16px;box-sizing:border-box;box-shadow:0 16px 40px rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center">';
 h+='<div style="width:100%;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.1);text-align:center">'+
  '<div style="font:bold 10px Verdana;letter-spacing:1.5px;color:'+accent+';text-transform:uppercase;margin-bottom:3px">'+subHead+'</div>'+
  '<h1 style="font-size:21px;margin:0 0 8px;line-height:1.15">'+title+'</h1>'+
  '<div style="display:flex;justify-content:center;gap:8px;font:bold 11.5px Verdana">'+
   '<span style="background:rgba(255,210,63,.14);border:1px solid rgba(255,210,63,.35);color:#ffd23f;padding:4px 10px;border-radius:20px">🪙 '+g.coins+' Koin</span>'+
   '<span style="background:rgba(45,198,83,.14);border:1px solid rgba(45,198,83,.35);color:#4ade80;padding:4px 10px;border-radius:20px">⛽ '+Math.ceil(g.fuel)+'/'+g.cap+' L</span>'+
  '</div>'+
 '</div>';
 if(msg)h+='<div style="width:100%;background:rgba(255,255,255,.07);border-radius:10px;padding:6px 10px;margin-top:8px;color:'+msg.c+';font-weight:bold;font-size:12px;text-align:center">'+msg.t+'</div>';
 if(isFuel){
  var mx=Math.floor(Math.min(g.cap-g.fuel,g.coins*rt));
  var note=k=='pertamini'?'Tarif eceran: 2 koin = 3 Liter':'Tarif resmi: 1 koin = '+RATE+' Liter';
  h+='<div style="width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:12px;margin-top:10px;box-sizing:border-box;text-align:center">'+
   '<div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px">'+
    shopIconHtml('shop_fuel',52)+
    '<div style="text-align:left"><div style="font:bold 13px Verdana;color:#fff">'+note+'</div><div style="font:11px Verdana;color:#94a3b8;margin-top:2px">Geser untuk atur liter</div></div>'+
   '</div>'+
   '<input id="fs" type="range" min="0" max="'+mx+'" value="'+mx+'" style="width:100%;margin:6px 0;accent-color:#ffd23f"'+(mx<=0?' disabled':'')+'>'+
   '<p id="fc" style="font:bold 14px Verdana;color:#ffd23f;margin:6px 0 10px"></p>'+
   '<button id="fb" style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:11px;border-radius:12px;font-size:14px;'+(mx<=0?'opacity:.5':'')+'"><span>⛽ Isi Bensin Sekarang</span></button>'+
  '</div>';
 }else if(isRest){
  var btR=function(id,ico,titleTxt,subTxt,c,ok){
   var canBuy=(ok&&g.coins>=c);
   return '<button id="'+id+'" style="display:flex;align-items:center;gap:11px;text-align:left;margin:0;padding:8px 10px;width:100%;border-radius:13px;background:'+(canBuy?'rgba(255,255,255,.08)':'rgba(255,255,255,.03)')+';border:1px solid '+(canBuy?'rgba(255,255,255,.18)':'rgba(255,255,255,.07)')+';color:#fff;'+(canBuy?'':'opacity:.52;')+'">'+
    shopIconHtml(ico,42)+
    '<span style="flex:1;min-width:0"><span style="display:block;font:bold 12px Verdana;color:#fff;line-height:1.25">'+titleTxt+'</span><span style="display:block;font:10px Verdana;color:#cbd5e1;margin-top:2px;line-height:1.25">'+subTxt+'</span></span>'+
    '<span style="background:rgba(255,210,63,.16);border:1px solid rgba(255,210,63,.4);color:#ffd23f;padding:5px 8px;border-radius:9px;font:bold 11px Verdana;white-space:nowrap;flex-shrink:0">'+c+' 🪙</span>'+
   '</button>';
  };
  h+='<div style="width:100%;display:flex;flex-direction:column;gap:7px;margin-top:10px">'+
   '<div style="font:11px Verdana;color:#a7f3d0;text-align:center;margin-bottom:2px">Paket lengkap Rest Area: BBM, kopi segar & tambal cepat</div>'+
   btR('r1','shop_fuel','Isi BBM +25 L','Tarif standar Rest Area (25 L)',9,g.fuel<g.cap)+
   btR('r2','shop_jerrycan','Isi Penuh Tangki','Langsung penuh ke '+g.cap+' L',Math.max(4,Math.ceil((g.cap-g.fuel)/2.5)),g.fuel<g.cap)+
   btR('r3','shop_repair','Tambal Bocor & Cek Ban','Hentikan kebocoran tangki',7,g.leak>.02||g.dents.length>0)+
   btR('r4','shop_armor','Ngopi & Istirahat (+250 Skor)','Fokus penuh & kebal 4 dtk saat keluar',5,!g.sv.rested)+
  '</div>';
 }else{
  var bt=function(id,ico,titleTxt,subTxt,c,ok){
   var canBuy=(ok&&g.coins>=c);
   return '<button id="'+id+'" style="display:flex;align-items:center;gap:11px;text-align:left;margin:0;padding:8px 10px;width:100%;border-radius:13px;background:'+(canBuy?'rgba(255,255,255,.08)':'rgba(255,255,255,.03)')+';border:1px solid '+(canBuy?'rgba(255,255,255,.18)':'rgba(255,255,255,.07)')+';color:#fff;'+(canBuy?'':'opacity:.52;')+'">'+
    shopIconHtml(ico,42)+
    '<span style="flex:1;min-width:0"><span style="display:block;font:bold 12px Verdana;color:#fff;line-height:1.25">'+titleTxt+'</span><span style="display:block;font:10px Verdana;color:#cbd5e1;margin-top:2px;line-height:1.25">'+subTxt+'</span></span>'+
    '<span style="background:rgba(255,210,63,.16);border:1px solid rgba(255,210,63,.4);color:#ffd23f;padding:5px 8px;border-radius:9px;font:bold 11px Verdana;white-space:nowrap;flex-shrink:0">'+c+' 🪙</span>'+
   '</button>';
  };
  h+='<div style="width:100%;display:flex;flex-direction:column;gap:7px;margin-top:10px">'+
   '<div style="font:11px Verdana;color:'+(g.leak>.02?'#fca5a5':'#94a3b8')+';text-align:center;margin-bottom:2px">Kebocoran tangki: <b>'+g.leak.toFixed(1)+' L/dtk</b></div>'+
   bt('b1','shop_repair','Perbaiki Bodi & Bocor','Tambal tangki & hilangkan penyok',8,g.leak>.02||g.dents.length>0)+
   bt('b2','shop_armor','Perkuat Bodi (Lv '+g.ar+'/4)','Kurangi risiko bocor -18%',ARC[Math.min(g.ar,3)],g.ar<4)+
   bt('b3','shop_tank','Tangki +25 L (Lv '+g.tl+'/4)','Kapasitas saat ini '+g.cap+' L',TKC[Math.min(g.tl,3)],g.tl<4)+
   bt('b4','shop_horn','Upgrade Klakson (Lv '+g.hl+'/3)','Jangkauan '+HR[g.hl]+(g.hl<3?' → '+HR[g.hl+1]:'')+' · Bus/Truk 1x',HLC[Math.min(g.hl,2)],g.hl<3)+
   bt('b5','shop_jerrycan','Bensin Eceran (+15 L)','Isi darurat langsung ke tangki',7,g.fuel<g.cap)+
  '</div>';
 }
 h+='<button id="lv" style="width:100%;background:#3a86ff;color:#fff;margin-top:12px;padding:11px;border-radius:12px;font-size:14px">▶ Lanjut Jalan</button></div>';
 M.innerHTML=h;M.style.display='flex';
 var $=function(i){return document.getElementById(i)};
 if(isFuel){
  var fs=$('fs'),fc=$('fc'),up=function(){var v=+fs.value;fc.textContent='+'+v+' L = '+Math.ceil(v/rt)+' koin'};
  fs.oninput=up;up();
  $('fb').onclick=function(){
   var v=+fs.value,c=Math.ceil(v/rt);
   if(v>0&&c<=g.coins){g.coins-=c;g.fuel=Math.min(g.cap,g.fuel+v);playCustomAudio('sfx_buy_ok',true);renderService({t:'Berhasil isi +'+v+' L bensin!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.fuel>=g.cap?'Tangki sudah penuh!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
 }else if(isRest){
  $('r1').onclick=function(){
   if(g.fuel<g.cap&&g.coins>=9){g.coins-=9;g.fuel=Math.min(g.cap,g.fuel+25);playCustomAudio('sfx_buy_ok',true);renderService({t:'Berhasil isi +25 L BBM!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.fuel>=g.cap?'Tangki sudah penuh!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
  $('r2').onclick=function(){
   var c=Math.max(4,Math.ceil((g.cap-g.fuel)/2.5));
   if(g.fuel<g.cap&&g.coins>=c){g.coins-=c;g.fuel=g.cap;playCustomAudio('sfx_buy_ok',true);renderService({t:'Tangki terisi penuh!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.fuel>=g.cap?'Tangki sudah penuh!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
  $('r3').onclick=function(){
   if((g.leak>.02||g.dents.length>0)&&g.coins>=7){g.coins-=7;g.leak=0;g.dents=[];playCustomAudio('sfx_buy_ok',true);renderService({t:'Bocor berhasil ditambal!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.coins<7?'Koin tidak cukup!':'Tidak ada kerusakan!',c:'#ff6b6b'})}
  };
  $('r4').onclick=function(){
   if(!g.sv.rested&&g.coins>=5){g.coins-=5;g.sv.rested=1;g.bonus+=250;g.inv=Math.max(g.inv,4);playCustomAudio('sfx_buy_ok',true);renderService({t:'Segar kembali! +250 poin bonus!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.sv.rested?'Sudah istirahat di sini!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
 }else{
  $('b1').onclick=function(){
   if((g.leak>.02||g.dents.length>0)&&g.coins>=8){g.coins-=8;g.leak=0;g.dents=[];playCustomAudio('sfx_buy_ok',true);renderService({t:'Bodi & tangki berhasil diperbaiki!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.coins<8?'Koin tidak cukup!':'Mobil masih dalam kondisi prima!',c:'#ff6b6b'})}
  };
  $('b2').onclick=function(){
   var c=ARC[g.ar];
   if(g.ar<4&&g.coins>=c){g.coins-=c;g.ar++;playCustomAudio('sfx_buy_ok',true);renderService({t:'Bodi berhasil diperkuat!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.ar>=4?'Level bodi sudah maksimal!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
  $('b3').onclick=function(){
   var c=TKC[g.tl];
   if(g.tl<4&&g.coins>=c){g.coins-=c;g.tl++;g.cap=(g.baseCap||100)+25*g.tl;playCustomAudio('sfx_buy_ok',true);renderService({t:'Kapasitas tangki bertambah!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.tl>=4?'Kapasitas tangki sudah maksimal!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
  $('b4').onclick=function(){
   var c=HLC[g.hl];
   if(g.hl<3&&g.coins>=c){g.coins-=c;g.hl++;playCustomAudio('sfx_buy_ok',true);renderService({t:'Klakson berhasil di-upgrade!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.hl>=3?'Level klakson sudah maksimal!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
  $('b5').onclick=function(){
   if(g.fuel<g.cap&&g.coins>=7){g.coins-=7;g.fuel=Math.min(g.cap,g.fuel+15);playCustomAudio('sfx_buy_ok',true);renderService({t:'Berhasil beli +15 L bensin eceran!',c:'#4ade80'})}
   else{playCustomAudio('sfx_buy_fail',true);renderService({t:g.fuel>=g.cap?'Tangki sudah penuh!':'Koin tidak cukup!',c:'#ff6b6b'})}
  };
 }
 $('lv').onclick=closeService;
}
