/* Tombol dan menu jeda.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* ---------- TOMBOL PAUSE DI KANVAS GAME ---------- */
var pauseBtnEl=document.createElement('button');
pauseBtnEl.id='btn_pause';
pauseBtnEl.innerHTML='⏸';
pauseBtnEl.title='Jeda Game (Pause)';
pauseBtnEl.style.cssText='position:absolute;top:58px;right:10px;z-index:26;width:36px;height:36px;padding:0;margin:0;border-radius:10px;background:rgba(15,23,42,.72);color:#fff;border:1.5px solid rgba(255,255,255,.3);font-size:15px;display:none;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(2px);';
pauseBtnEl.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();openPause()});
WR.appendChild(pauseBtnEl);

var stick={on:false,id:null,ox:0,oy:0,x:0,y:0},SR=48;
function stickMove(e){
 var r=WR.getBoundingClientRect(),dx=e.clientX-r.left-stick.ox,dy=e.clientY-r.top-stick.oy,l=Math.hypot(dx,dy)||1,k=Math.min(1,SR/l);
 KN.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
 var vx=cl(dx/SR,-1,1);
 stick.x=Math.abs(vx)<.1?0:(vx>0?1:-1)*(Math.abs(vx)-.1)/.9;
 var vy=cl(-dy/SR,-1,1);
 stick.y=Math.abs(vy)<.15?0:(vy>0?1:-1)*(Math.abs(vy)-.15)/.85;
}
function stickEnd(){
 stick.on=false;stick.id=null;stick.x=0;stick.y=0;
 if(joyAudioState!==0){joyAudioState=0;playCustomAudio('sfx_gas',false);playCustomAudio('sfx_rem',false);}
 KN.style.transform='';if(cfg.mode=='dyn')SB.style.display='none';
}
function isExcludedZone(e){
 var r=WR.getBoundingClientRect();
 var lxPos=e.clientX-r.left,lyPos=e.clientY-r.top;
 var gx=lxPos/r.width*W,gy=lyPos/r.height*H;
 if(Math.hypot(gx-cfg.lay.sp.x,gy-cfg.lay.sp.y)<=56*(cfg.lay.sp.s||1))return true;
 if(gy<54)return true;
 if(gx>W-54&&gy<102)return true;
 var ids=['bh'];
 if(cfg.ctrl!=='joy'){ids.push('bg','br');}
 for(var i=0;i<ids.length;i++){
  var b=document.getElementById(ids[i]);
  if(b&&b.style.display!=='none'){
   var br=b.getBoundingClientRect();
   if(e.clientX>=br.left-8&&e.clientX<=br.right+8&&e.clientY>=br.top-8&&e.clientY<=br.bottom+8)return true;
  }
 }
 return false;
}
SZ.addEventListener('pointerdown',function(e){
 if(stick.on||pauseState||layoutEdit)return;
 if(cfg.mode=='dyn'&&isExcludedZone(e))return;
 e.preventDefault();
 stick.on=true;stick.id=e.pointerId;try{SZ.setPointerCapture(e.pointerId)}catch(x){}
 var r=WR.getBoundingClientRect();
 if(cfg.mode=='dyn'){stick.ox=e.clientX-r.left;stick.oy=e.clientY-r.top;SB.style.left=stick.ox+'px';SB.style.top=stick.oy+'px';SB.style.display='block'}
 else{var b=SB.getBoundingClientRect();stick.ox=b.left+b.width/2-r.left;stick.oy=b.top+b.height/2-r.top}
 stickMove(e)});
SZ.addEventListener('pointermove',function(e){if(stick.on&&e.pointerId===stick.id)stickMove(e)});
['pointerup','pointercancel'].forEach(function(n){SZ.addEventListener(n,function(e){if(e.pointerId===stick.id)stickEnd()})});

var tapLast={t:0,x:0,y:0},tapDown=null;
WR.addEventListener('pointerdown',function(e){
 if(cfg.ctrl!=='joy'||!G||!G.on||G.pause||pauseState||layoutEdit||M.style.display!=='none')return;
 if(e.target&&e.target.id==='btn_pause')return;
 tapDown={t:performance.now(),x:e.clientX,y:e.clientY,id:e.pointerId};
},true);
WR.addEventListener('pointerup',function(e){
 if(!tapDown||tapDown.id!==e.pointerId)return;
 var d=tapDown;tapDown=null;
 var now=performance.now();
 if(now-d.t>260||Math.hypot(e.clientX-d.x,e.clientY-d.y)>22){tapLast.t=0;return}
 if(now-tapLast.t<320&&Math.hypot(e.clientX-tapLast.x,e.clientY-tapLast.y)<70){tapLast.t=0;unlockAC();honk()}
 else{tapLast={t:now,x:e.clientX,y:e.clientY}}
},true);
function applyControlLayout(){
 var bg=document.getElementById('bg'),br=document.getElementById('br'),bh=document.getElementById('bh');
 if(!PAD||!bg||!br||!bh)return;
 PAD.style.inset='0';
 PAD.style.width='100%';
 PAD.style.height='100%';
 PAD.style.pointerEvents='none';

 function placeEl(el,key,visible){
  var sc=cfg.lay[key].s||1;
  el.style.position='absolute';
  el.style.left=(cfg.lay[key].x/W*100)+'%';
  el.style.top=(cfg.lay[key].y/H*100)+'%';
  el.style.transform='translate(-50%,-50%) scale('+sc+')';
  el.style.transformOrigin='center center';
  el.style.pointerEvents=visible?'auto':'none';
  el.style.display=visible?'flex':'none';
 }
 var showPedals=(cfg.ctrl!=='joy');
 placeEl(bg,'gas',showPedals);
 placeEl(br,'rem',showPedals);
 placeEl(bh,'horn',cfg.ctrl!=='joy');
}

function showCtl(v){
 PAD.style.display=v?'block':'none';
 SZ.style.display=v?'block':'none';
 pauseBtnEl.style.display=(v&&G&&G.on&&!G.pause)?'flex':'none';
 if(v)applyControlLayout();
 if(SZ){
  if(cfg.mode=='dyn'){SZ.style.left='0';SZ.style.top='0';SZ.style.right='0';SZ.style.bottom='0';SZ.style.width='100%';SZ.style.height='100%';}
  else{SZ.style.left='0';SZ.style.top='0';SZ.style.right='';SZ.style.bottom='0';SZ.style.width='50%';SZ.style.height='100%';}
 }
 stickEnd();gasOn=false;brkOn=false;
 SB.className=cfg.mode=='fix'?'fix':'';SB.style.left='';SB.style.top='';SB.style.display=(v&&cfg.mode=='fix')?'block':'none';
}

function hold(id,on,off){var b=document.getElementById(id);b.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch(x){}on()});['pointerup','pointercancel'].forEach(function(n){b.addEventListener(n,off)})}
(function(){
 var bg=document.getElementById('bg'),br=document.getElementById('br'),bh=document.getElementById('bh'),pd=document.getElementById('pad');
 if(pd&&bg&&br&&bh){
  pd.innerHTML='';
  pd.appendChild(bh);
  pd.appendChild(br);
  pd.appendChild(bg);
 }
 function setBtnIcon(el,path,svgFallback,w,h,label){
  el.innerHTML='';
  var img=document.createElement('img');
  img.src=path;img.alt=label;
  img.style.width=w+'px';img.style.height=h+'px';img.style.objectFit='contain';img.style.pointerEvents='none';
  img.onerror=function(){
   el.innerHTML=svgFallback+(label?'<span style="font:bold 9px Verdana;letter-spacing:.5px">'+label+'</span>':'');
  };
  el.appendChild(img);
  if(label){
   var sp=document.createElement('span');
   sp.style.cssText='font:bold 9px Verdana;letter-spacing:.5px';
   sp.textContent=label;
   el.appendChild(sp);
  }
 }
 if(bg){
  bg.style.width='54px';bg.style.height='78px';bg.style.padding='4px';bg.style.borderRadius='12px';
  bg.style.flexDirection='column';bg.style.alignItems='center';bg.style.justifyContent='center';bg.style.gap='3px';
  setBtnIcon(bg,ICON_PATHS.gas,'<svg width="28" height="42" viewBox="0 0 36 56" fill="none"><rect x="4" y="2" width="28" height="52" rx="7" fill="#1b4332" stroke="#95d5b2" stroke-width="2.5"/><rect x="9" y="8" width="18" height="40" rx="4" fill="#2dc653"/><line x1="12" y1="15" x2="24" y2="15" stroke="#081c15" stroke-width="2.5" stroke-linecap="round"/><line x1="12" y1="23" x2="24" y2="23" stroke="#081c15" stroke-width="2.5" stroke-linecap="round"/><line x1="12" y1="31" x2="24" y2="31" stroke="#081c15" stroke-width="2.5" stroke-linecap="round"/><line x1="12" y1="39" x2="24" y2="39" stroke="#081c15" stroke-width="2.5" stroke-linecap="round"/></svg>',30,44,'GAS');
 }
 if(br){
  br.style.width='52px';br.style.height='62px';br.style.padding='4px';br.style.borderRadius='12px';
  br.style.flexDirection='column';br.style.alignItems='center';br.style.justifyContent='center';br.style.gap='3px';
  setBtnIcon(br,ICON_PATHS.rem,'<svg width="32" height="30" viewBox="0 0 44 40" fill="none"><rect x="3" y="4" width="38" height="32" rx="7" fill="#590d22" stroke="#ffb3c1" stroke-width="2.5"/><rect x="8" y="9" width="28" height="22" rx="4" fill="#ff4d6d"/><line x1="14" y1="13" x2="14" y2="27" stroke="#590d22" stroke-width="2.5" stroke-linecap="round"/><line x1="22" y1="13" x2="22" y2="27" stroke="#590d22" stroke-width="2.5" stroke-linecap="round"/><line x1="30" y1="13" x2="30" y2="27" stroke="#590d22" stroke-width="2.5" stroke-linecap="round"/></svg>',32,30,'REM');
 }
 if(bh){
  bh.style.width='46px';bh.style.height='46px';bh.style.padding='4px';bh.style.borderRadius='50%';
  bh.style.alignItems='center';bh.style.justifyContent='center';
  setBtnIcon(bh,ICON_PATHS.klakson,'<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 10v4h3l5 4V6L7 10H4zm12.5 2c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 4.45v2.06c2.89.86 5 3.54 5 6.49s-2.11 5.63-5 6.49v2.06c4.01-.91 7-4.49 7-8.55s-2.99-7.64-7-8.55z" fill="#fff"/></svg>',26,26,'');
 }
 applyControlLayout();
})();
hold('bg',function(){if(pauseState||layoutEdit)return;gasOn=true;playCustomAudio('sfx_gas',true)},function(){gasOn=false;playCustomAudio('sfx_gas',false)});
hold('br',function(){if(pauseState||layoutEdit)return;brkOn=true;playCustomAudio('sfx_rem',true)},function(){brkOn=false;playCustomAudio('sfx_rem',false)});
hold('bh',function(){unlockAC();honk()},hornRelease);
WR.addEventListener('contextmenu',function(e){e.preventDefault()});
['pointerdown','touchstart','keydown'].forEach(function(n){window.addEventListener(n,function(){
 PRAudio.init();
 unlockAC();
 for(var k in AUDIO_PATHS){
  if((k.indexOf('sfx_horn_')===0||k==='sfx_buy_ok'||k==='sfx_buy_fail')&&!AUDIO_BUFS[k]&&!AUDIO_ERR[k]){
   loadAudioBuffer(k,AUDIO_PATHS[k]);
  }
 }
},{passive:true})});

window.addEventListener('keydown',function(e){
 if((e.key=='Escape'||e.key=='p'||e.key=='P')&&G&&G.on&&!G.pause&&!layoutEdit){
  if(pauseState)resumeGame();else openPause();
  return;
 }
 if(pauseState||layoutEdit)return;
 if(!keys[e.key]){
  if(e.key=='ArrowUp'||e.key=='w'||e.key=='W')playCustomAudio('sfx_gas',true);
  if(e.key=='ArrowDown'||e.key=='s'||e.key=='S')playCustomAudio('sfx_rem',true);
 }
 keys[e.key]=true;if(e.key=='h'||e.key=='H')honk();if(e.key==' ')e.preventDefault()
});
window.addEventListener('keyup',function(e){
 keys[e.key]=false;
 if(e.key=='ArrowUp'||e.key=='w'||e.key=='W')playCustomAudio('sfx_gas',false);
 if(e.key=='ArrowDown'||e.key=='s'||e.key=='S')playCustomAudio('sfx_rem',false);
});
reset();G.on=false;saveCfg();draw();
showMainScreen();
requestAnimationFrame(loop);
