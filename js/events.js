/* Event jalan: perempatan berlampu, bundaran, dan jalan diperbaiki/ditutup (1-3 lajur).
   Juga menyediakan activeBlock() (penghalang yang membuat mobil dan NPC berhenti: palang kereta dan lampu merah).
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
var EV_CFG={
 endless:{int:[50,75],types:['xing','round','works']},   /* aktif setelah bengkel pertama */
 rush:{int:[26,40],types:['works']},
 story:{int:[20,32],types:['xing','round','works']}
};
HINTS.xing=['Perempatan berlampu: lampu merah di depan','Ketuk REM sekali, GAS saat hijau'];
HINTS.round=['Bundaran: pulau menutup jalur tengah','Ambil jalur kiri atau kanan'];
HINTS.works=['Jalan diperbaiki: 1-3 jalur ditutup','Pindah ke jalur yang terbuka'];

function eventBusy(g){return !!(g.xg||g.rb||g.wk)}
function eventAllowed(g){return !g.sv&&!g.am&&!g.auto&&!g.rl&&!eventBusy(g)&&(g.gm!=='endless'||g.tb>=0)}

/* penghalang aktif yang harus ditunggu: palang kereta tertutup atau lampu perempatan kuning/merah */
function activeBlock(g){
 var R=g.rl;
 if(R&&R.st!=='warn'&&R.st!=='open')return {y:R.y,off:0};
 var Z=g.xg;
 if(Z&&Z.block)return {y:Z.y,off:Z.off};
 return null;
}

/* lajur yang boleh dipakai kendaraan baru saat bundaran/jalan diperbaiki sedang mendekat */
function evLane(lane){
 var g=G,ok=[0,1,2,3];
 if(g.rb&&g.rb.st==='on'&&g.rb.y>-500&&g.rb.y<H+g.rb.ry)ok=ok.filter(function(l){return l===0||l===3});
 if(g.wk&&g.wk.st==='on'&&g.wk.y>-500&&g.wk.y<H+g.wk.len/2)ok=ok.filter(function(l){return g.wk.closed.indexOf(l)<0});
 if(ok.indexOf(lane)>=0)return lane;
 return ok.length?pick(ok):lane;
}

function startEvent(type){
 var g=G;
 if(type==='xing'){
  g.xg={st:'warn',t:3,y:-80,off:48,block:false,cars:[],spawnT:.3,tk:0};
  g.pop.push({x:W/2,y:215,t:'Perempatan berlampu di depan!',l:2});hint('xing',HINTS.xing);
 }else if(type==='round'){
  g.rb={st:'warn',t:3,y:-300,rx:LW-6,ry:96,enter:.6,hit:false,tk:0};
  g.pop.push({x:W/2,y:215,t:'Bundaran di depan!',l:2});hint('round',HINTS.round);
 }else{
  var k=pick([1,1,2,2,3]),s0=Math.floor(rnd(0,N-k+1)),cs=[];
  for(var i=0;i<k;i++)cs.push(s0+i);
  g.wk={st:'warn',t:3,y:-300,len:340,closed:cs,hit:false,mach:pick(['excavator','roller']),tk:0};
  g.pop.push({x:W/2,y:215,t:'Jalan diperbaiki di depan!',l:2});hint('works',HINTS.works);
 }
 PRAudio.play('warn');
}

/* dipanggil dari update() tiap frame */
function updateEvents(dt,p){
 var g=G,cf=EV_CFG[g.gm];
 if(cf&&eventAllowed(g)){
  g.evT-=dt;
  if(g.evT<=0){startEvent(pick(cf.types));g.evT=rnd(cf.int[0],cf.int[1])}
 }
 updateXing(dt,p);updateRound(dt,p);updateWorks(dt,p);
}

/* ---------- perempatan berlampu ---------- */
function updateXing(dt,p){
 var g=G,Z=g.xg;if(!Z)return;
 if(Z.st==='warn'){Z.t-=dt;Z.tk-=dt;if(Z.tk<=0){Z.tk=1;PRAudio.play('warn',.4)}if(Z.t<=0){Z.st='green';Z.t=.6;Z.y=-80}return}
 Z.y+=g.speed*dt;Z.t-=dt;
 if(Z.st==='green'&&Z.t<=0){Z.st='yellow';Z.t=1.6}
 else if(Z.st==='yellow'&&Z.t<=0){Z.st='red';Z.t=7;Z.spawnT=.3}
 else if(Z.st==='red'){
  Z.spawnT-=dt;
  if(Z.spawnT<=0&&Z.t>1.8){
   Z.spawnT=rnd(.5,1.1);
   var ty=pick(['mobil','mobil','angkot','motor','truk']),d=TYPES[ty],dir=Math.random()<.5?1:-1;
   Z.cars.push({t:ty,w:d.w,h:d.h,c:pick(d.c),dir:dir,lx:dir>0?-W/2-d.h:W/2+d.h,dy:dir>0?-15:15,vx:dir*rnd(170,230),hit:false});
  }
  if(Z.t<=0){Z.st='clear';Z.t=1.6}
 }else if(Z.st==='clear'&&Z.t<=0)Z.st='open';
 Z.block=(Z.st==='yellow'||Z.st==='red'||Z.st==='clear');
 var cxr=RX+LW*N/2;
 Z.cars.forEach(function(v){
  v.lx+=v.vx*dt;
  var vx=cxr+sx(Z.y)+v.lx,vy=Z.y+v.dy;
  if(!v.hit&&!g.auto&&g.inv<=0&&Math.abs(p.x-vx)<(v.h/2+15)-3&&Math.abs(PY-vy)<(v.w/2+28)-3){v.hit=true;xingCrash(v)}
 });
 Z.cars=Z.cars.filter(function(v){return Math.abs(v.lx)<W/2+160});
 if(Z.y>H+120)g.xg=null;
}
function xingCrash(v){
 var g=G,dd=v.dir>0?-1:1,spd=g.speed;
 g.inv=1.1;leakHit();
 g.speed*=.3;g.shake=12;vib(100);g.tx+=dd*14;
 crashFx(g.px,PY-10,dd,'#fde68a',Math.min(1.3,spd/400));
 g.pop.push({x:g.px,y:PY-50,t:'Ditabrak dari samping!',l:1.3});
}

/* ---------- bundaran ---------- */
function updateRound(dt,p){
 var g=G,B=g.rb;if(!B)return;
 if(B.st==='warn'){B.t-=dt;B.tk-=dt;if(B.tk<=0){B.tk=1;PRAudio.play('warn',.4)}if(B.t<=0){B.st='on';B.y=-B.ry-60}return}
 B.y+=g.speed*dt;
 var cxr=RX+LW*N/2;
 B.enter-=dt;
 if(B.enter<=0&&B.y>-30&&B.y<H*.65){            /* kendaraan masuk dari sisi bundaran */
  B.enter=rnd(1.4,2.6);
  var side=Math.random()<.5?-1:1,ln=side<0?0:N-1,ty=pick(['mobil','angkot','motor']),d=TYPES[ty];
  var o={t:ty,lane:ln,x:side<0?-40:W+40,y:B.y+rnd(-30,80),w:d.w,h:d.h,v:rnd(d.v[0],d.v[1]),v0:0,c:pick(d.c),n:0,br:0,ch:rnd(1,3),sw:1.6};
  o.v0=o.v;
  if(laneFree(o,ln))g.obs.push(o);
 }
 g.obs.forEach(function(o){                       /* NPC menghindari pulau */
  if(o.fl||(o.lane!==1&&o.lane!==2))return;
  if(o.y>B.y-B.ry-340&&o.y<B.y+B.ry+30){
   var order=o.x<cxr?[0,3]:[3,0];
   for(var i=0;i<2;i++){if(laneFree(o,order[i])){o.lane=order[i];o.sw=2.4;break}}
  }
 });
 var ex=(p.x-cxr)/(B.rx+14),ey=(PY-B.y)/(B.ry+28);
 if(!B.hit&&!g.auto&&g.inv<=0&&ex*ex+ey*ey<1){B.hit=true;roundCrash()}
 if(B.y>H+B.ry+80)g.rb=null;
}
function roundCrash(){
 var g=G,cxr=RX+LW*N/2,dd=g.px<cxr?1:-1,spd=g.speed;
 g.inv=1.1;leakHit();
 g.speed*=.3;g.shake=12;vib(100);g.tx=g.px<cxr?lx(0):lx(N-1);
 crashFx(g.px,PY-10,dd,'#86efac',Math.min(1.3,spd/400));
 g.pop.push({x:g.px,y:PY-50,t:'Menabrak pulau bundaran!',l:1.3});
}

/* ---------- jalan diperbaiki / ditutup ---------- */
function updateWorks(dt,p){
 var g=G,K=g.wk;if(!K)return;
 if(K.st==='warn'){K.t-=dt;K.tk-=dt;if(K.tk<=0){K.tk=1;PRAudio.play('warn',.4)}if(K.t<=0){K.st='on';K.y=-K.len/2-40}return}
 K.y+=g.speed*dt;
 var top=K.y-K.len/2,bot=K.y+K.len/2;
 g.obs.forEach(function(o){                       /* NPC pindah ke lajur terbuka */
  if(o.fl||K.closed.indexOf(o.lane)<0)return;
  if(o.y>top-300&&o.y<bot+40){
   var best=-1,bd=9;
   for(var l=0;l<N;l++){if(K.closed.indexOf(l)>=0)continue;var dl=Math.abs(l-o.lane);if(dl<bd&&laneFree(o,l)){bd=dl;best=l}}
   if(best>=0){o.lane=best;o.sw=2.4}
   else if(o.y-o.h/2<bot+6&&o.y>top){o.y=bot+6+o.h/2;o.v+=(0-o.v)*.5}
  }
 });
 if(!K.hit&&!g.auto&&g.inv<=0&&PY+28>top&&PY-28<bot){
  for(var i=0;i<K.closed.length;i++){
   var l2=K.closed[i],x0=RX+LW*l2+3,x1=RX+LW*(l2+1)-3;
   if(p.x+15>x0&&p.x-15<x1){K.hit=true;worksCrash();break}
  }
 }
 if(K.y>H+K.len/2+100)g.wk=null;
}
function worksCrash(){
 var g=G,spd=g.speed,best=0,bd=1e9;
 for(var l=0;l<N;l++){if(G.wk.closed.indexOf(l)>=0)continue;var d=Math.abs(lx(l)-g.px);if(d<bd){bd=d;best=l}}
 var dd=lx(best)<g.px?-1:1;
 g.inv=1.1;leakHit();
 g.speed*=.35;g.shake=11;vib(90);g.tx=lx(best);
 crashFx(g.px,PY-14,dd,'#fb923c',Math.min(1.3,spd/400));
 g.pop.push({x:g.px,y:PY-50,t:'Menabrak barikade!',l:1.3});
}

/* ---------- gambar ---------- */
function evSlices(y0,y1,fn){for(var y=Math.floor(y0/8)*8;y<y1;y+=8)fn(y,sx(y+4))}

function drawEvents(){      /* alas di bawah kendaraan */
 var g=G,cxr=RX+LW*N/2,hw=LW*N/2,Z=g.xg,B=g.rb,K=g.wk;
 if(Z&&Z.st!=='warn'&&Z.y>-120&&Z.y<H+120){
  X.save();X.translate(sx(Z.y)+cxr,Z.y);X.rotate(slope(Z.y));
  X.fillStyle='#4b5058';X.fillRect(-W,-38,W*2,76);
  X.fillStyle='rgba(255,255,255,.55)';
  for(var x=-W;x<-hw-6;x+=22)X.fillRect(x,-2,12,4);
  for(var x2=hw+6;x2<W;x2+=22)X.fillRect(x2,-2,12,4);
  for(var zx=-hw+6;zx<hw-6;zx+=14){X.fillRect(zx,26,8,12);X.fillRect(zx,-38,8,12)}
  X.fillStyle='#f8fafc';X.fillRect(-hw,44,hw*2,5);
  X.restore();
 }
 if(B&&B.st==='on'&&B.y>-B.ry-60&&B.y<H+B.ry+60){
  X.save();X.translate(sx(B.y)+cxr,B.y);X.rotate(slope(B.y));
  X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(5,7,B.rx+6,B.ry+6,0,0,7);X.fill();
  X.fillStyle='#b8bcc2';X.beginPath();X.ellipse(0,0,B.rx+6,B.ry+6,0,0,7);X.fill();
  X.fillStyle='#4d8f3a';X.beginPath();X.ellipse(0,0,B.rx,B.ry,0,0,7);X.fill();
  X.fillStyle='#5aa244';X.beginPath();X.ellipse(0,0,B.rx-14,B.ry-16,0,0,7);X.fill();
  [[-26,-52],[26,-44],[-24,50],[28,58]].forEach(function(t){X.fillStyle='#2f6b2a';X.beginPath();X.arc(t[0],t[1],10,0,7);X.fill();X.fillStyle='#3f8f39';X.beginPath();X.arc(t[0]-2,t[1]-2,6,0,7);X.fill()});
  X.fillStyle='#e5e7eb';X.beginPath();X.arc(0,0,17,0,7);X.fill();
  X.fillStyle='#b91c1c';X.beginPath();X.arc(0,0,11,0,7);X.fill();
  X.fillStyle='#fbbf24';X.beginPath();X.arc(0,0,4,0,7);X.fill();
  [-1,1].forEach(function(s){for(var i=-2;i<=2;i++){X.fillStyle=(i&1)?'#111827':'#facc15';X.fillRect(i*10-4,s*(B.ry+10)-3,8,6)}});
  X.restore();
 }
 if(K&&K.st==='on'&&K.y>-K.len/2-80&&K.y<H+K.len/2+80){
  var top=K.y-K.len/2,bot=K.y+K.len/2;
  K.closed.forEach(function(l){
   var x0=RX+LW*l+2,w=LW-4;
   evSlices(top,bot,function(y,s){
    X.fillStyle='#6b4f35';X.fillRect(x0+s,y,w,9);
    if(((y/8)|0)%3===0){X.fillStyle='#7c5d40';X.fillRect(x0+s+((y*7)%(w-12)),y+2,8,4)}
    X.fillStyle='#3f2d1c';X.fillRect(x0+s,y,2,9);X.fillRect(x0+s+w-2,y,2,9);
   });
  });
 }
}

function evCone(x,y){X.fillStyle='#f97316';X.beginPath();X.arc(x,y,5,0,7);X.fill();X.fillStyle='#fff';X.fillRect(x-3,y-1,6,2)}

function drawEventsTop(){   /* di atas kendaraan: lampu, kereta silang, barikade, mesin */
 var g=G,cxr=RX+LW*N/2,hw=LW*N/2,Z=g.xg,K=g.wk;
 if(Z&&Z.st!=='warn'&&Z.y>-120&&Z.y<H+120){
  X.save();X.translate(sx(Z.y)+cxr,Z.y);X.rotate(slope(Z.y));
  Z.cars.forEach(function(v){
   X.save();X.translate(v.lx,v.dy);X.rotate(v.dir>0?Math.PI/2:-Math.PI/2);
   drawVeh({t:v.t,x:0,y:0,w:v.w,h:v.h,c:v.c,br:0});X.restore();
  });
  var on={g:(Z.st==='green'||Z.st==='open'),y:Z.st==='yellow',r:(Z.st==='red'||Z.st==='clear')};
  [-1,1].forEach(function(s){
   var px=s*(hw+18),py=54;
   X.fillStyle='#374151';X.fillRect(px-2,py-4,4,22);X.fillStyle='#111827';X.fillRect(px-8,py-30,16,34);
   [['r','#ef4444'],['y','#facc15'],['g','#22c55e']].forEach(function(l,i){X.fillStyle=on[l[0]]?l[1]:'#2a2f38';X.beginPath();X.arc(px,py-24+i*10,4,0,7);X.fill()});
  });
  X.restore();
 }
 if(K&&K.st==='on'&&K.y>-K.len/2-120&&K.y<H+K.len/2+160){
  var top=K.y-K.len/2,bot=K.y+K.len/2,s0=sx(K.y),cs=K.closed,a=RX+LW*cs[0],b=RX+LW*(cs[cs.length-1]+1);
  X.save();X.translate(s0,0);
  [top,bot].forEach(function(yy){                        /* papan penghalang di kedua ujung */
   cs.forEach(function(l){var bx=RX+LW*l+3;for(var k=0;k<4;k++){X.fillStyle=(k&1)?'#f8fafc':'#f97316';X.fillRect(bx+k*14,yy-5,14,10)}});
  });
  for(var yy=top+20;yy<bot;yy+=38){evCone(a-4,yy);evCone(b+4,yy)}   /* kerucut di tepi lajur terbuka */
  for(var xx=a+10;xx<b;xx+=18)evCone(xx,bot+26);                     /* barisan kerucut sebelum zona */
  var mid=(a+b)/2,my=K.y+Math.sin(g.t*.6)*50;
  if(K.mach==='roller'){
   X.fillStyle='#6b7280';X.fillRect(mid-17,my-6,34,14);X.fillStyle='#f59e0b';X.fillRect(mid-13,my+8,26,24);X.fillStyle='#1f2937';X.fillRect(mid-8,my+12,16,12);
  }else{
   X.fillStyle='#f59e0b';X.fillRect(mid-14,my,28,38);X.fillStyle='#1f2937';X.fillRect(mid-9,my+6,18,12);
   X.save();X.translate(mid,my);X.rotate(Math.sin(g.t*1.5)*.5);X.fillStyle='#d97706';X.fillRect(-3,-36,6,38);X.fillRect(-9,-42,18,8);X.restore();
  }
  [[a+14,top+40],[b-14,bot-50]].forEach(function(w,i){var wx=w[0]+Math.sin(g.t*1.2+i*2)*6,wy=w[1]+Math.cos(g.t+i)*8;X.fillStyle='#f97316';X.beginPath();X.arc(wx,wy,5,0,7);X.fill();X.fillStyle='#facc15';X.beginPath();X.arc(wx,wy-1,3,0,7);X.fill()});
  X.fillStyle='#374151';X.fillRect(RX-34,bot+126,3,16);               /* rambu di bahu jalan */
  X.fillStyle='#f97316';X.fillRect(RX-52,bot+100,50,28);X.strokeStyle='#111827';X.lineWidth=2;X.strokeRect(RX-52,bot+100,50,28);
  X.fillStyle='#111827';X.font='bold 7px Verdana';X.textAlign='center';X.fillText('JALAN',RX-27,bot+112);X.fillText('DIPERBAIKI',RX-27,bot+122);
  X.restore();
 }
}

function eventsHud(){
 var g=G,f=Math.floor(g.t*4)%2,Z=g.xg,B=g.rb,K=g.wk;
 function banner(txt,c1,c2,f1,f2){X.fillStyle=f?c1:c2;X.fillRect(0,56,W,24);X.fillStyle=f?f1:f2;X.font='bold 11.5px Verdana';X.textAlign='center';X.fillText(txt,W/2,73)}
 if(Z&&Z.st==='warn')banner('PERSIMPANGAN BERLAMPU '+Math.ceil(Z.t)+' dtk lagi - SIAP BERHENTI','rgba(22,163,74,.92)','rgba(20,60,35,.92)','#fff','#bbf7d0');
 else if(B&&B.st==='warn')banner('BUNDARAN '+Math.ceil(B.t)+' dtk lagi - JALUR TENGAH TERTUTUP','rgba(37,99,235,.92)','rgba(20,40,90,.92)','#fff','#bfdbfe');
 else if(K&&K.st==='warn')banner('JALAN DIPERBAIKI '+Math.ceil(K.t)+' dtk lagi - '+K.closed.length+' JALUR DITUTUP','rgba(234,88,12,.92)','rgba(60,30,10,.92)','#fff','#fed7aa');
 X.textAlign='center';X.font='bold 13px Verdana';
 if(g.rhold){
  X.fillStyle=f?'#fde047':'#fff';
  X.fillText(activeBlock(g)?'MENUNGGU... (PALANG/LAMPU MERAH)':'JALAN TERBUKA - TEKAN GAS',W/2,H-140);
 }else if(Z&&Z.block&&Z.y<PY&&PY-Z.y<360){
  X.fillStyle=f?'#ff4d4d':'#fff';X.fillText('LAMPU MERAH - KETUK REM',W/2,H-140);
 }
}
