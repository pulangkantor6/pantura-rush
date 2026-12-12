/* Editor tata letak tombol dan speedometer (seret dan lepas).
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* ---------- EDITOR TATA LETAK DRAG & DROP + SKALA 50% - 200% ---------- */
var layoutOverlay=null;
function openLayoutEditor(from){
 layoutEdit=true;
 M.style.display='none';
 showCtl(false);
 if(G)draw();

 if(layoutOverlay)layoutOverlay.remove();
 layoutOverlay=document.createElement('div');
 layoutOverlay.style.cssText='position:absolute;inset:0;z-index:40;background:rgba(5,10,20,.65);touch-action:none;user-select:none;';

 var selectedKey='gas';
 var proxyEls={};
 var keyNames={sp:'SPEEDOMETER',gas:'TOMBOL GAS',rem:'TOMBOL REM',horn:'TOMBOL KLAKSON'};

 var banner=document.createElement('div');
 banner.style.cssText='position:absolute;top:56px;left:10px;right:10px;background:rgba(15,23,42,.95);border:1px solid rgba(255,255,255,.28);border-radius:12px;padding:9px 10px;text-align:center;color:#fff;font-family:Verdana,sans-serif;font-size:11px;z-index:45;box-shadow:0 6px 20px rgba(0,0,0,.6);';
 banner.innerHTML='<b>ATUR POSISI & UKURAN</b><br><span style="color:#ffd166;font-size:10px">Ketuk/seret komponen lalu atur ukuran (50% - 200%)</span>'+
  '<div style="margin-top:8px;padding:6px 8px;background:rgba(255,255,255,.07);border-radius:8px">'+
   '<div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:4px">'+
    '<span id="ly_sel_lbl" style="color:#38bdf8;font-weight:bold">TOMBOL GAS</span>'+
    '<span id="ly_sc_val" style="color:#fde047;font-weight:bold">125%</span>'+
   '</div>'+
   '<div style="display:flex;align-items:center;gap:6px">'+
    '<button id="ly_min" style="background:#334155;color:#fff;font-size:12px;padding:3px 9px;margin:0;border-radius:6px">-</button>'+
    '<input id="ly_rng" type="range" min="50" max="200" step="5" value="125" style="flex:1;margin:0;accent-color:#fde047">'+
    '<button id="ly_pls" style="background:#334155;color:#fff;font-size:12px;padding:3px 9px;margin:0;border-radius:6px">+</button>'+
   '</div>'+
  '</div>'+
  '<div style="display:flex;gap:8px;justify-content:center;margin-top:8px">'+
  '<button id="ly_rst" style="background:#64748b;color:#fff;font-size:11px;padding:6px 10px;margin:0">Reset Default</button>'+
  '<button id="ly_ok" style="background:#2dc653;color:#081c15;font-size:11px;padding:6px 14px;margin:0;font-weight:bold">Simpan</button>'+
  '</div>';
 layoutOverlay.appendChild(banner);

 function selectProxy(key){
  selectedKey=key;
  var scPct=Math.round((cfg.lay[key].s||1)*100);
  var lbl=document.getElementById('ly_sel_lbl');
  var valEl=document.getElementById('ly_sc_val');
  var rng=document.getElementById('ly_rng');
  if(lbl)lbl.textContent=keyNames[key]||key.toUpperCase();
  if(valEl)valEl.textContent=scPct+'%';
  if(rng)rng.value=scPct;
  for(var k in proxyEls){
   proxyEls[k].style.border=(k===key)?'2.5px solid #38bdf8':'2px dashed #fde047';
   proxyEls[k].style.zIndex=(k===key)?'44':'42';
  }
 }

 function updateProxyScale(key,pct){
  var clPct=cl(Math.round(pct/5)*5,50,200);
  var sc=clPct/100;
  cfg.lay[key].s=sc;
  var el=proxyEls[key];
  if(el)el.style.transform='translate(-50%,-50%) scale('+sc+')';
  var valEl=document.getElementById('ly_sc_val');
  var rng=document.getElementById('ly_rng');
  if(valEl)valEl.textContent=clPct+'%';
  if(rng)rng.value=clPct;
  if(key==='sp'&&G)draw();
 }

 function createProxy(key,label,w,h,bgCol,isCircle){
  var el=document.createElement('div');
  var pxLeft=(cfg.lay[key].x/W*100),pxTop=(cfg.lay[key].y/H*100);
  var sc=cfg.lay[key].s||1;
  el.style.cssText='position:absolute;left:'+pxLeft+'%;top:'+pxTop+'%;transform:translate(-50%,-50%) scale('+sc+');transform-origin:center center;width:'+w+'px;height:'+h+'px;background:'+bgCol+';border:2px dashed #fde047;border-radius:'+(isCircle?'50%':'12px')+';display:flex;align-items:center;justify-content:center;color:#fff;font:bold 10px Verdana;text-align:center;cursor:grab;box-shadow:0 4px 12px rgba(0,0,0,.6);z-index:42;';
  el.textContent=label;
  if(cfg.ctrl==='joy'&&(key==='gas'||key==='rem'||key==='horn')){
   el.style.opacity='0.45';
   el.innerHTML=label+'<br><span style="font-size:8px;color:#fde047">'+(key==='horn'?'(Ketuk 2x layar)':'(Tersembunyi)')+'</span>';
  }
  proxyEls[key]=el;
  var dragging=false;
  el.addEventListener('pointerdown',function(e){
   e.preventDefault();e.stopPropagation();
   selectProxy(key);
   dragging=true;try{el.setPointerCapture(e.pointerId)}catch(err){}
  });
  el.addEventListener('pointermove',function(e){
   if(!dragging)return;
   var r=WR.getBoundingClientRect();
   var gx=cl((e.clientX-r.left)/r.width*W,20,W-20);
   var gy=cl((e.clientY-r.top)/r.height*H,64,H-16);
   cfg.lay[key].x=Math.round(gx);
   cfg.lay[key].y=Math.round(gy);
   el.style.left=(gx/W*100)+'%';
   el.style.top=(gy/H*100)+'%';
   if(key==='sp'&&G)draw();
  });
  ['pointerup','pointercancel'].forEach(function(ev){
   el.addEventListener(ev,function(){dragging=false});
  });
  layoutOverlay.appendChild(el);
 }

 createProxy('sp','SPEEDO',92,50,'rgba(15,23,42,.88)',false);
 createProxy('gas','GAS',54,78,'rgba(27,67,50,.9)',false);
 createProxy('rem','REM',52,62,'rgba(89,13,34,.9)',false);
 createProxy('horn','KLAKSON',50,50,'rgba(30,58,138,.9)',true);

 WR.appendChild(layoutOverlay);
 selectProxy('gas');

 document.getElementById('ly_rng').oninput=function(e){
  updateProxyScale(selectedKey,+e.target.value);
 };
 document.getElementById('ly_min').onclick=function(){
  updateProxyScale(selectedKey,Math.round((cfg.lay[selectedKey].s||1)*100)-5);
 };
 document.getElementById('ly_pls').onclick=function(){
  updateProxyScale(selectedKey,Math.round((cfg.lay[selectedKey].s||1)*100)+5);
 };
 document.getElementById('ly_rst').onclick=function(){
  resetLayout();
  openLayoutEditor(from);
 };
 document.getElementById('ly_ok').onclick=function(){
  saveCfg();applyControlLayout();
  if(layoutOverlay){layoutOverlay.remove();layoutOverlay=null;}
  layoutEdit=false;
  openSettings(from);
 };
}

function start(){if(cfg.gm==='story'&&!storySkipIntro){showStoryIntro();return}PRAudio.init();var bv=document.getElementById('bg_vid');if(bv){try{bv.pause()}catch(e){}}reset();hideSq();M.innerHTML='';M.style.display='none';showCtl(true);draw()}
var PAD=document.getElementById('pad'),SZ=document.getElementById('zone'),SB=document.getElementById('stick'),KN=document.getElementById('knob'),WR=document.getElementById('w');

