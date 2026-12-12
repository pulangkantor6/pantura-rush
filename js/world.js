/* Logika dunia: efek tabrakan, spawn kendaraan, update() per frame, dan akhir permainan.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
function hexRgb(c){c=c||'#ccc';if(c.charAt(0)!='#')return '200,200,200';if(c.length==4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return parseInt(c.slice(1,3),16)+','+parseInt(c.slice(3,5),16)+','+parseInt(c.slice(5,7),16)}
function crashFx(x,y,dd,col,pw){
 var g=G;g.rg.push({x:x,y:y,t:.35});
 emit(x,y,14,hexRgb(col),260,.7,4,0);emit(x,y,10,'255,77,109',220,.7,3,0);emit(x,y,14,'255,210,100',300,.4,3,1);
 g.hs=.06;g.hf=cfg.fl?.35:0;g.pw=dd*4;g.shake=Math.max(g.shake,10+pw*8);g.smk=3.5;
 if(g.dents.length<6)g.dents.push({x:rnd(-14,6),y:rnd(-26,16),w:rnd(6,12),h:rnd(5,10)});
 PRAudio.play('crash');
}

function tg(id,t,bgCol){return '<button id="'+id+'" style="background:'+(bgCol||'#2a3441')+';color:#f4efe0;font-size:12px;padding:9px 12px;margin:0;width:100%">'+t+'</button>'}
function emit(x,y,n,c,sp,l,s,add){if(!cfg.q)n=Math.ceil(n/2);for(var i=0;i<n;i++)G.pt.push({x:x,y:y,vx:rnd(-sp,sp),vy:rnd(-sp,sp)*.8,l:l*rnd(.6,1),m:l,c:c,s:s,a:add})}
function spawnObs(){
 var r=Math.random(),t=(G.gm==='story')?(r<.24?'mobil':r<.42?'motor':r<.66?'angkot':r<.74?'bus':r<.82?'truk':'becak'):(r<.3?'mobil':r<.52?'motor':r<.67?'angkot':r<.77?'bus':r<.9?'truk':'becak');
 var lane=Math.floor(rnd(0,N));
 if(t=='becak')lane=Math.random()<.5?0:N-1;
 lane=evLane(lane);
 if(G.auto>0&&G.sv){var exL=G.sv.side<0?0:N-1;if(lane==exL)lane=G.sv.side<0?N-1:0;}
 var busy={};
 G.obs.forEach(function(o){if(o.y<120)busy[o.lane]=1});
 if(Object.keys(busy).length>=N-1&&!busy[lane])return;
 if(busy[lane])return;
 var d=TYPES[t];
 G.obs.push({t:t,lane:lane,x:lx(lane),y:-d.h,w:d.w,h:d.h,v:rnd(d.v[0],d.v[1]),v0:0,c:pick(d.c),n:0,br:0,ch:rnd(1,3)});
 var o=G.obs[G.obs.length-1];o.v0=o.v;
}

var joyAudioState=0;
function update(dt){
 var g=G;if(g.pause||pauseState||layoutEdit)return;if(g.hs>0){g.hs-=dt;return}g.t+=dt;g.clock+=dt/(g.gm==='story'?90:14);g.off+=g.speed*dt;
 var ez=g.gm==='story'?cl(.55+g.t/240*.3,.3,.9):g.gm==='rush'?cl(rushCfg().ez+g.t/90*.25,.3,1):(g.tb<0?.35:.35+.65*cl((g.t-g.tb)/240,0,1));
 if(g.gm==='rush'&&!g.auto){g.rt-=dt;if(g.rt<=0){g.rt=0;return over('Waktu habis!')}}
 // cuaca
 g.wTimer-=dt;
 if(g.wTimer<=0){
  var n=pick(['Cerah','Cerah','Mendung','Hujan','Hujan']);
  g.wName=n;g.wTarget=n=='Cerah'?0:n=='Mendung'?.45:1;g.wTimer=rnd(25,40);
  if(n=='Hujan')g.pop.push({x:W/2,y:200,t:'Hujan turun, jalan licin!',l:2.2});
 }
 g.w+=(g.wTarget-g.w)*Math.min(1,dt*.6);
 if(g.w>.85&&Math.random()<dt*.25)g.flash=cfg.fl?.6:0;
 g.flash=Math.max(0,g.flash-dt*2.5);
 if(g.bT==0){g.bTimer-=dt;
  if(g.bTimer<=0){g.bT=pick([-1,-.7,.7,1])*(.5+.5*ez);g.bDur=rnd(10,15);
   g.pop.push({x:W/2,y:200,t:g.bT>0?'Tikungan kanan \u2192':'\u2190 Tikungan kiri',l:2})}}
 else{g.bDur-=dt;if(g.bDur<=0){g.bT=0;g.bTimer=rnd(42,70)}}
 g.bend+=(g.bT-g.bend)*Math.min(1,dt*.5);
 if(!g.auto)g.tx-=g.bend*55*(g.speed/300)*dt;
 if(g.sv){
 var S=g.sv;
 if(S.st=='warn'){S.distWarn-=g.speed*dt/18;S.tk-=dt;if(S.tk<=0){S.tk=1.7;PRAudio.play('warn',.6)}if(S.distWarn<=0)S.st='on'}
 else{
  S.y+=g.speed*dt;
  var cxs=S.side<0?29:W-29,cyb=S.y+SVL/2;
  if(!S.used&&!g.auto&&svZone()&&(S.side<0?g.px<RX-4:g.px>RX+LW*N+4)){S.used=1;g.auto=1}
  if(g.gm==='story'&&(g.auto==1||g.auto==2)){storySvStep(dt,S,cxs)}
  else if(g.auto==1){g.tx=cxs;g.slip=0;var D=PY-cyb;if(D<=3||(D<14&&g.speed<18)){g.speed=0;g.auto=2;g.pause=true;openService()}}
  else if(g.auto==3){g.slip=0;clearExitLane();var mg=PY-S.y<210;g.tx=mg?lx(S.side<0?0:N-1):cxs;if(mg&&Math.abs(g.px-g.tx)<5){g.auto=0;g.tx=g.px;g.inv=Math.max(g.inv,1.8)}}
  if(S.y>H+20){if(S.k=='bengkel'&&g.tb<0)g.tb=g.t;g.sv=null;g.svT=(g.gm==='story'?rnd(46,60):rnd(6,10));if(g.auto)g.auto=0}
 }
}else if(!g.auto&&!g.rl&&!eventBusy(g)){
 g.svT-=dt;
 if(g.svT<=0){g.svN++;var k2='pom';
  if(g.svN==1)k2='pom';
  else if(g.gm==='story')k2='pom';
  else if(g.svN==2)k2='bengkel';
  else{var rsv=Math.random();k2=rsv<.36?'pertamini':(rsv<.64?'bengkel':(rsv<.84?'restarea':'pom'));}
  g.lastK=k2;
  g.cb=cbFor();g.sv={k:k2,side:Math.random()<.5?-1:1,st:'warn',t:3,distWarn:160,y:-SVL,used:0,tk:0,n:0,qs:[],qt:0,ph:0};
  if(g.gm==='story')storyInitQueue(g.sv);
  var popTxt=k2=='pom'?(g.gm==='story'?'Pom bensin di depan! Antrean '+g.sv.n+' mobil':'Pom bensin Pertamina di depan!'):(k2=='pertamini'?'Pertamini di depan!':(k2=='restarea'?'Rest Area di depan!':'Bengkel di depan!'));
  g.pop.push({x:W/2,y:215,t:popTxt,l:2});hint(k2,HINTS[k2]);PRAudio.play('warn')}
}
 // kontrol setir
 var dir=(keys.ArrowRight||keys.d||keys.D?1:0)-(keys.ArrowLeft||keys.a||keys.A?1:0);
 var ax=dir?dir*.62:stick.x;if(ax&&!g.auto)g.tx=cl(g.tx+ax*310*dt,txMin(),txMax());
 var grip=(g.auto?4:dir?6:stick.x?8:11)*(1-.6*g.w);
 if(g.slip>0){g.slip-=dt;g.tx+=Math.sin(g.t*14)*160*dt;grip*=.4}
 g.tx=cl(g.tx,txMin(),txMax());
 g.px+=(g.tx-g.px)*Math.min(1,grip*dt);

 // kecepatan (mendukung mode tombol & mode full joystick)
 var base=(250+Math.min(g.dist/14,150))*(.8+.2*ez)*(curCar().spd||1);
 var thr=0;
 if(!g.auto){
  var keyThr=((keys.ArrowUp||keys.w||keys.W)?1:0)-((keys.ArrowDown||keys.s||keys.S)?1:0);
  if(cfg.ctrl==='joy'){
   thr=keyThr!==0?keyThr:stick.y;
   var jState=(g.fuel>0&&thr>.18)?1:(thr<-.18?-1:0);
   if(jState!==joyAudioState){
    joyAudioState=jState;
    playCustomAudio('sfx_gas',jState===1);
    playCustomAudio('sfx_rem',jState===-1);
   }
  }else{
   thr=(gasOn?1:0)-(brkOn?1:0);
   if(keyThr!==0)thr=keyThr;
  }
 }
 if(g.fuel<=0&&!g.auto){
  thr=Math.min(0,thr);
  if(!g.dryWarn){g.dryWarn=1;g.pop.push({x:g.px,y:PY-65,t:'Bensin habis! Melambat...',l:2.2})}
 }else if(g.fuel>0){
  g.dryWarn=0;
 }
 var B=activeBlock(g),nearB=B&&B.y<PY&&PY-B.y<340;
 if(!g.auto&&!g.rhold&&nearB&&g.nos<=0&&thr<-.3){g.rhold=true;g.pop.push({x:g.px,y:PY-65,t:'Berhenti. GAS saat jalan terbuka',l:2})}
 if(g.rhold){
  if(g.auto||(!g.rl&&!g.xg))g.rhold=false;
  else if(!B){if(thr>.3)g.rhold=false}
  if(g.rhold)thr=0;
 }
 if(g.stall>0){g.stall-=dt;if(!g.auto)thr=0}
 if(g.nos>0){if(!g.auto)g.nos=Math.max(0,g.nos-dt);thr=0}
 g.nosK+=((g.nos>0?1:0)-g.nosK)*Math.min(1,dt*6);
 g.thr+=(thr-g.thr)*Math.min(1,dt*3);
 var bo=(g.fuel>0&&g.thr>.6)||g.nos>0;g.boosting=bo;
 g.py+=((g.auto?PY0:(g.nos>0?NOS_PY:PY0-(g.thr>0?PY0-PYMIN:PYMAX-PY0)*g.thr))-g.py)*Math.min(1,dt*2.5);PY=g.py;
 var tgt=base*(1+(g.thr>0?.35:.45)*g.thr),rate=1.2;
 if(g.nos>0&&!g.auto){tgt=base*2.0;rate=3.5}
 if(g.stall>0&&!g.auto){tgt=0;rate=2.2}
 if(g.rhold){tgt=0;rate=3}
 if(g.fuel<=0&&!g.auto){
  tgt=0;
  rate=(thr<-0.1)?1.4:0.42;
 }else if(g.gm==='story'&&(g.auto==1||g.auto==2)&&g.sv){tgt=cl(storyDD(g.sv)*1.4,0,90);rate=3}
 else if(g.auto==1){tgt=cl((PY-(g.sv.y+SVL/2))*1.4,14,90);rate=3}
 else if(g.auto==3)rate=.45;
 g.speed+=(tgt-g.speed)*Math.min(1,dt*rate);
 g.dist+=g.speed*dt/18;
 if(g.gm==='story'&&storyCheck())return;
 if(g.gm==='story'){}else if(GATES_ON){
  if(g.ci<CITIES.length){
   var wM=CITIES[g.ci][1]/40*1000,gapM=3*cl(g.speed/18,12,30),leadM=(PY+50)/18;
   if(!g.gfs&&g.dist>=wM-gapM-leadM){g.gfs=true;g.gates.push({k:'out',city:g.ci===0?'Jakarta':CITIES[g.ci-1][0],y:-50,done:false})}
   if(!g.gws&&g.dist>=wM-leadM){g.gws=true;g.gates.push({k:'in',city:CITIES[g.ci][0],y:-50,done:false})}
  }
  g.gates.forEach(function(gt){
   gt.y+=g.speed*dt;
   if(!gt.done&&gt.y>=PY){
    gt.done=true;
    if(gt.k==='in'){
     g.pop.push({x:W/2,y:150,t:'Selamat datang di '+gt.city+' - km '+CITIES[g.ci][1]+' (+100)',l:3});
     g.bonus+=100;PRAudio.play('gate_in');g.ci++;g.gfs=false;g.gws=false;
    }else{
     g.pop.push({x:W/2,y:150,t:'Selamat jalan dari '+gt.city,l:2.4});PRAudio.play('gate_out');
    }
    g.glog.push({k:gt.k,city:gt.city,t:g.t});if(g.glog.length>30)g.glog.shift();
   }
  });
  g.gates=g.gates.filter(function(gt){return gt.y<H+60});
 }else{
  var rk=g.dist/1000*40;
  while(g.ci<CITIES.length&&rk>=CITIES[g.ci][1]){g.pop.push({x:W/2,y:150,t:'Memasuki '+CITIES[g.ci][0]+' - km '+CITIES[g.ci][1]+' (+100)',l:3});g.bonus+=100;g.ci++}
 }
 var ssb=false;
 if(!g.auto)g.obs.forEach(function(o){if(!o.fl&&(o.t=='bus'||o.t=='truk')&&o.y<PY&&Math.abs(o.x-g.px)<(o.w+30)/2){var gp=PY-o.y-(o.h+56)/2;if(gp>-4&&gp<100)ssb=true}});
 g.ss=ssb;
 if(g.gm!=='rush'){g.fuel=Math.max(0,g.fuel-dt*((0.7+Math.max(0,g.thr)*0.6)*(g.auto?.3:1)*(ssb?.7:1)*(curCar().fuel||1)+g.leak));
 g.leak=g.leak>.03?g.leak-(g.leak*.05+.005)*dt:0;
 if(g.fuel<=0&&!g.auto&&g.speed<=4)return over('Bensin habis & mobil berhenti');}
 g.hk=Math.max(0,g.hk-dt);g.inv=Math.max(0,g.inv-dt);g.shake=Math.max(0,g.shake-dt*25);
 // spawn
 g.spawn-=dt;
 if(g.spawn<=0){spawnObs();g.spawn=Math.max(.4,1-g.dist/3200)*rnd(.7,1.2)/Math.max(.35,ez)}
 g.hz-=dt;
 if(g.hz<=0){
  var rain=g.w>.5,lane=Math.floor(rnd(0,N));
  if((g.tb>=0||g.gm==='rush')&&Math.random()<.14){g.haz.push({t:'bump',x:RX+LW*N/2,y:-30,w:LW*N,h:14});g.pop.push({x:W/2,y:215,t:'Polisi tidur!',l:1.4});hint('bump',HINTS.bump)}
  else g.haz.push(rain&&Math.random()<.65?{t:'genang',x:lx(lane),y:-30,w:50,h:34}:{t:'lubang',x:lx(lane)+rnd(-12,12),y:-30,w:26,h:18});
  var lh=g.haz[g.haz.length-1];if(lh&&lh.t=='genang')hint('gen',HINTS.gen);else if(lh&&lh.t=='lubang')hint('lub',HINTS.lub);
  g.hz=rnd(1.8,3.4)/Math.max(.4,ez);
 }
 g.cnT-=dt;
 if(g.cnT<=0){g.cnT=rnd(1.8,2.8);
  if(g.cb>0){var cn=Math.min(pick([3,4,5]),g.cb),cln=Math.floor(rnd(0,N)),gold=Math.random()<.12&&g.cb>=cn+4;
   for(var ci=0;ci<cn;ci++){var cv=gold&&ci==0?5:1;g.cn.push({x:lx(cln),y:-24-ci*36,v:cv});g.cb-=cv}}}
 g.dcT-=dt;if(g.dcT<=0){addDecor(-40);g.dcT=rnd(.5,1.2)}
 // objek
 var p={x:g.px,y:PY,w:30,h:56};
 g.dec.forEach(function(d){d.y+=g.speed*dt});
 g.dec=g.dec.filter(function(d){return d.y<H+60});
 g.haz.forEach(function(h){
  h.y+=g.speed*dt;
  if(!h.hit&&Math.abs(h.x-p.x)<(h.w+p.w)/2-6&&Math.abs(h.y-p.y)<(h.h+p.h)/2-6){
   h.hit=1;
   if(h.t=='genang'){g.slip=.9;g.pop.push({x:p.x,y:p.y-50,t:'Selip!',l:1})}
   else if(h.t=='bump'){if(!g.auto){var hsp=g.speed;g.speed*=hsp>380?.7:.88;g.shake=hsp>330?9:5;vib(30);if(hsp>420)g.pop.push({x:p.x,y:p.y-50,t:'Kejedot!',l:1})}}
   else if((g.inv<=0&&!g.auto)){g.speed*=.65;g.shake=8;vib(40)}
  }
 });
 g.haz=g.haz.filter(function(h){return h.y<H+40});
 g.cn.forEach(function(k){k.y+=g.speed*dt;
  if(!k.got&&Math.abs(k.x-p.x)<24&&Math.abs(k.y-p.y)<36){k.got=1;g.coins+=k.v;g.ct+=k.v;PRAudio.play(k.v>1?'coin_gold':'coin',0.25);if(k.v>1)g.pop.push({x:p.x,y:p.y-50,t:'+5 koin',l:.9})}});
 g.cn=g.cn.filter(function(k){return k.y<H+30&&!k.got});
 if(g.gm==='rush')updateRush(dt,p);
 updateRail(dt,p);
 updateEvents(dt,p);
 if(g.gm==='story')storyTick(dt);
 g.obs.forEach(function(o){
  if(o.t=='motor'&&!o.fl){o.ch-=dt;if(o.ch<=0&&o.y>-20&&o.y<300){var nl=cl(o.lane+(Math.random()<.5?-1:1),0,N-1);if(nl!=o.lane&&laneFree(o,nl)){o.lane=nl;o.sw=2.5}o.ch=rnd(1.2,2.5)/Math.max(.35,ez)}}
  if(!o.fl){
   if(o.br>0)o.br-=dt;
   else if(o.t=='angkot'&&o.y>40&&o.y<350&&Math.random()<dt*.35*ez)o.br=1.3;
   var want=o.br>0?30:o.v0;
   for(var m=0;m<g.obs.length;m++){var q=g.obs[m];
    if(q===o||q.fl)continue;
    if(Math.abs(q.x-o.x)<(q.w+o.w)/2+2&&q.y<o.y){
     var gap=o.y-q.y-(o.h+q.h)/2;
     if(gap<45){want=Math.min(want,q.v-(gap<12?25:0));if(gap<2)o.y=q.y+(o.h+q.h)/2+2}
    }}
   if(B&&o.y>B.y+B.off){var gapR=o.y-(B.y+B.off)-o.h/2-10;if(gapR<60){want=Math.min(want,gapR<14?-20:0);if(gapR<2)o.y=B.y+B.off+o.h/2+12}}
   o.v+=(want-o.v)*Math.min(1,dt*4);
  }
  if(o.fl){o.x+=o.kx*dt;o.kx*=Math.pow(.55,dt);o.rot=(o.rot||0)+o.sp*dt;o.sp*=Math.pow(.6,dt);if(Math.random()<dt*14)emit(o.x,o.y,1,'90,90,90',20,.8,6,0)}
  else o.x+=(lx(o.lane)-o.x)*Math.min(1,dt*(o.sw||3));
  if(o.fx>0)o.fx-=dt;o.y+=(g.speed-o.v)*dt;
  var dx=Math.abs(o.x-p.x),dy=Math.abs(o.y-p.y);
  var hw=(o.w+p.w)/2-3,hh=(o.h+p.h)/2-5;
  if(!o.hit&&dx<hw&&dy<hh&&(g.inv<=0&&!g.auto)){
   o.hit=1;g.inv=0.85;leakHit();var spd=g.speed;g.speed*=.58;g.shake=10;vib(90);
   var dd=o.x>p.x?1:o.x<p.x?-1:pick([-1,1]);
   knock(o,dd,1,1);crashFx((o.x+p.x)/2,(o.y+p.y)/2,dd,o.c,spd/480);
   g.tx-=dd*26;g.px-=dd*15;emit(o.x-dd*o.w/2,o.y,10,'255,220,120',200,.4,3,1);
   g.pop.push({x:p.x,y:p.y-50,t:'Brak!',l:.9});emit(p.x,p.y,18,'255,200,80',240,.55,3,1);
  }
  if(!o.n&&!o.hit&&o.y>p.y-10){
   o.n=1;
   var gap=dx-(o.w+p.w)/2;
   if(gap>-2&&gap<16){
    if(g.cb>=2){g.cb-=2;g.coins+=2;g.ct+=2}
    g.cmb=Math.min(5,(g.cmbT>0?g.cmb:0)+1);g.cmbT=3.5;var nbp=25*g.cmb;g.bonus+=nbp;
    g.pop.push({x:o.x,y:p.y-30,t:'Nyaris! '+(g.cmb>1?'x'+g.cmb+' ':'')+'+'+nbp,l:1});vib(10);
    if((o.t=='truk'||o.t=='bus')&&Math.random()<.4)g.pop.push({x:W/2,y:p.y-95,t:pick(JOKES),l:2.2});
   }
  }
 });
 var ob=g.obs;
 for(var i=0;i<ob.length;i++)for(var j=i+1;j<ob.length;j++){
  var a=ob[i],b=ob[j];if(a.fl&&b.fl)continue;
  if(Math.abs(a.x-b.x)<(a.w+b.w)/2-2&&Math.abs(a.y-b.y)<(a.h+b.h)/2-3){
   if(a.fl||b.fl){var f=a.fl?a:b,s2=a.fl?b:a;f.kx*=.6;knock(s2,s2.x>f.x?1:s2.x<f.x?-1:pick([-1,1]),.9)}
   else{var d2=a.x>b.x?1:a.x<b.x?-1:pick([-1,1]);knock(a,d2,.8);knock(b,-d2,.8)}
  }}
 g.obs=g.obs.filter(function(o){return o.y<H+130&&o.y>-300&&!(o.hit&&o.y>p.y+80)});
 g.cp=Math.max(0,g.cp-dt);g.cmbT-=dt;if(g.cmbT<=0)g.cmb=0;
 g.bkT=(g.bkT||4)-dt;if(g.bkT<=0){g.bkT=4;bank()}
 if(!g.am){g.amT-=dt;if(g.amT<=0&&!g.sv&&!g.auto&&!g.rl&&!eventBusy(g)){var al=Math.round(cl((g.px-RX-LW/2)/LW,0,N-1));g.am={st:'warn',t:4.5,lane:al,x:lx(al),y:H+150,w:38,h:78,sir:0};g.pop.push({x:W/2,y:215,t:'Dengar sirene...',l:2});hint('amb',HINTS.amb)}}
 else{
  var A=g.am;A.sir-=dt;
  PRAudio.siren(true);
  if(A.st=='warn'){A.t-=dt;if(A.t<=0)A.st='run'}
  else{
   A.y-=280*dt;
   g.obs.forEach(function(o){
    if(o.fl)return;
    if(o.lane==A.lane&&o.y<A.y&&A.y-o.y<460&&!o.ya){var nl=freeLane(o);if(nl>=0){o.lane=nl;o.sw=1.1;o.ya=1}}
    if(Math.abs(o.x-A.x)<(o.w+A.w)/2-2&&Math.abs(o.y-A.y)<(o.h+A.h)/2-3)knock(o,o.x>=A.x?1:-1,1.2);
   });
   if(!A.hit&&(g.inv<=0&&!g.auto)&&Math.abs(A.x-g.px)<(A.w+30)/2-2&&Math.abs(A.y-PY)<(A.h+56)/2-5){
    A.hit=1;g.inv=0.85;leakHit(1);g.speed*=.72;g.shake=10;vib(90);
    var dd2=A.x>=g.px?1:-1;g.tx-=dd2*45;g.px-=dd2*22;crashFx(g.px,PY,dd2,'#f4f4f4',.85);
    g.pop.push({x:g.px,y:PY-50,t:'Ditabrak ambulance!',l:1.2});emit(g.px,PY,14,'255,200,80',220,.5,3,1);
   }
   if(!A.ok&&!A.hit&&A.y<PY-90){A.ok=1;g.bonus+=60;g.pop.push({x:g.px,y:PY-50,t:'Ambulance lewat +60',l:1.4})}
   if(A.y<-160){g.am=null;g.amT=(g.gm==='story'?rnd(24,38):rnd(55,85));PRAudio.siren(false)}
  }
 }
 g.pop.forEach(function(q){q.l-=dt;q.y-=30*dt});
 g.pop=g.pop.filter(function(q){return q.l>0});
 var sp=g.speed;
 var fuelPct=g.fuel/g.cap;
 /* Peringatan musik & aura bahan bakar: 25% kuning, 20% merah */
 var wm=fuelPct<=.20?'warning':(dark(g.clock)>.6?'night':'day');
 if(wm!==g.mt){
  g.mt=wm;
  if(wm==='warning'){
   PRAudio.music('stop');
   playCustomAudio('mus_warning',true);
  }else{
   playCustomAudio('mus_warning',false);
   PRAudio.music(wm);
  }
 }else if(wm==='warning'){
  playCustomAudio('mus_warning',true);
 }
 g.hf=Math.max(0,g.hf-dt*2);g.pw+=(-g.pr*70-g.pw*8)*dt;g.pr+=g.pw*dt;
 if(g.hw)g.hw.t-=dt;
 if(g.smk>0){g.smk-=dt;if(Math.random()<dt*18)emit(g.px+rnd(-6,6),PY-26,1,'70,70,70',20,.9,rnd(6,10),0)}
 g.rg.forEach(function(r){r.t-=dt});g.rg=g.rg.filter(function(r){return r.t>0});
 if(g.leak>.05&&Math.random()<dt*10*Math.min(1,g.leak))emit(g.px+rnd(-8,8),PY+30,1,'235,200,50',15,.9,3,0);
 if(g.slip>0&&Math.random()<.8)emit(g.px+rnd(-12,12),PY+26,1,'200,200,210',40,.7,rnd(5,9),0);
 if(g.boosting)emit(g.px+rnd(-6,6),PY+34,2,'255,150,40',90,.35,rnd(2,4),1);
 g.pt.forEach(function(q){q.x+=q.vx*dt;q.y+=(q.vy+sp*.7)*dt;q.l-=dt});
 g.pt=g.pt.filter(function(q){return q.l>0});
 g.rain.forEach(function(r){r.y+=900*r.s*dt;r.x-=120*r.s*dt;if(r.y>H){r.y=-20;r.x=rnd(0,W+60)}});
}
function vib(n){try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}}
function score(){return Math.floor(G.dist)+G.bonus}
function over(why){
 if(G.gm==='story'&&!G.sdone)return finishStory(false,why);
 bank();G.on=false;pauseState=false;layoutEdit=false;showCtl(false);stopAllCustomAudio();
 var s=score(),isR=(G.gm==='rush'),nb=s>(isR?bestRush:best);
 if(nb){if(isR){bestRush=s;try{localStorage.setItem('pr_best_rush',bestRush)}catch(e){}}else{best=s;try{localStorage.setItem('pr_best',best)}catch(e){}}}
 showOverMenu(why,s,nb);
}

