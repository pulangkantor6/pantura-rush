/* Palang kereta api: peringatan, palang menutup, kereta lewat, palang terbuka.
   Dipakai di Endless (setelah bengkel pertama) dan Rush Hour (jarang).
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
var RAIL_TRAIN_LEN=440;

function railAllowed(g){return !g.sv&&!g.am&&!g.auto&&!g.rl&&!eventBusy(g)&&(g.gm==='rush'||g.gm==='story'||g.tb>=0)}

function updateRail(dt,p){
 var g=G;
 if(!g.rl){
  if(railAllowed(g)){
   g.rlT-=dt;
   if(g.rlT<=0){
    g.rl={st:'warn',t:3,y:-40,arm:0,xh:-30,hit:false,bt:0};
    g.pop.push({x:W/2,y:215,t:'Palang kereta di depan!',l:2});hint('rail',HINTS.rail);PRAudio.play('warn');
   }
  }
  return;
 }
 var R=g.rl;
 if(R.st==='warn'){
  R.t-=dt;R.bt-=dt;
  if(R.bt<=0){R.bt=.4;PRAudio.play('rail_bell',.5)}
  if(R.t<=0){R.st='closed';R.t=1.6;R.y=-40}
  return;
 }
 R.y+=g.speed*dt;
 R.t-=dt;
 if(R.st!=='open'){R.bt-=dt;if(R.bt<=0){R.bt=.4;PRAudio.play('rail_bell',.5)}}
 if(R.st==='closed'){
  R.arm=Math.min(1,R.arm+dt*2.5);
  if(R.t<=0){R.st='train';R.t=2.9;R.xh=-30;PRAudio.play('rail_horn',.8)}
 }else if(R.st==='train'){
  R.arm=1;R.xh+=300*dt;
  if(R.t<=0){R.st='opening';R.t=1.1}
 }else if(R.st==='opening'){
  R.arm=Math.max(0,R.arm-dt*1.8);
  if(R.t<=0){R.st='open';R.arm=0}
 }
 if(!R.hit&&R.st!=='open'&&!g.auto&&g.inv<=0&&Math.abs(R.y-PY)<(16+56)/2){
  R.hit=true;
  railCrash(R.st==='train'&&p.x<R.xh+10&&p.x>R.xh-RAIL_TRAIN_LEN-10);
 }
 if(R.y>H+80){g.rl=null;g.rlT=g.gm==='rush'?rnd(32,48):rnd(70,100)}
}

function railCrash(train){
 var g=G,dd=g.px<RX+LW*N/2?1:-1,spd=g.speed;
 g.inv=1.1;
 if(g.gm==='rush'){timePenalty(rushCfg().pen+(train?3:0))}
 else{leakHit();if(train)g.leak=Math.min(4.5,g.leak+1.6)}
 g.speed*=train?.12:.4;g.shake=train?16:10;vib(train?160:90);
 g.tx-=dd*20;g.px-=dd*12;
 crashFx(g.px,PY-14,dd,train?'#9ca3af':'#f4f4f4',Math.min(1.4,spd/400)+(train?.4:0));
 g.pop.push({x:g.px,y:PY-50,t:train?'Ditabrak kereta!':'Menerobos palang!',l:1.3});
}

/* alas rel di permukaan jalan (digambar di bawah kendaraan) */
function drawRail(){
 var g=G,R=g.rl;if(!R||R.st==='warn'||R.y<-60||R.y>H+60)return;
 var cx=RX+LW*N/2,half=W;
 X.save();X.translate(sx(R.y)+cx,R.y);X.rotate(slope(R.y));
 X.fillStyle='#6b6b6b';X.fillRect(-half,-17,half*2,34);
 X.fillStyle='#3d2b1f';for(var x=-half;x<half;x+=11)X.fillRect(x,-15,5,30);
 X.fillStyle='#cbd5e1';X.fillRect(-half,-9,half*2,3);X.fillRect(-half,6,half*2,3);
 X.fillStyle='rgba(255,255,255,.35)';X.fillRect(-half,-9,half*2,1);X.fillRect(-half,6,half*2,1);
 X.restore();
}

/* palang, lampu, dan kereta (digambar di atas kendaraan) */
function drawRailTop(){
 var g=G,R=g.rl;if(!R||R.st==='warn'||R.y<-80||R.y>H+80)return;
 var cx=RX+LW*N/2,half=LW*N/2;
 X.save();X.translate(sx(R.y)+cx,R.y);X.rotate(slope(R.y));
 if(R.st==='train'){
  var loco=ICONS.kereta_lok,wag=ICONS.kereta_gerbong,unit=88;
  for(var i=0;i<5;i++){
   var img=i===0?loco:wag,ux=R.xh-unit*(i+.5);
   if(ux<-W||ux>W*2)continue;
   X.save();X.translate(ux,0);X.rotate(Math.PI/2);
   X.fillStyle='rgba(0,0,0,.3)';X.fillRect(-18,-36,40,84);
   if(img&&img.complete&&img.naturalWidth)X.drawImage(img,-20,-42,40,84);
   else{X.fillStyle=i===0?'#1e3a8a':'#cbd5e1';X.fillRect(-20,-42,40,84);X.fillStyle=i===0?'#facc15':'#f97316';X.fillRect(-20,-42,40,i===0?18:10)}
   X.restore();
  }
 }
 var L=(half-6)*R.arm;
 [-1,1].forEach(function(s){
  var px=s*(half+10);
  X.fillStyle='#374151';X.fillRect(px-7,-9,14,18);
  for(var k=0;k<L;k+=14){
   var w=Math.min(14,L-k),x0=s<0?px+7+k:px-7-k-w;
   X.fillStyle=((k/14)&1)?'#f8fafc':'#dc2626';X.fillRect(x0,-4,w,8);
  }
  var on=R.st!=='open'&&((Math.floor(g.t*3)+(s<0?0:1))%2);
  X.fillStyle=on?'#ff2a2a':'#5b1a1a';X.beginPath();X.arc(px,-14,4.5,0,7);X.fill();
  X.beginPath();X.arc(px,14,4.5,0,7);X.fill();
 });
 X.restore();
}

function railHud(){
 var g=G,R=g.rl;if(!R)return;
 var f=Math.floor(g.t*4)%2;
 if(R.st==='warn'){
  X.fillStyle=f?'rgba(245,158,11,.92)':'rgba(30,30,30,.92)';X.fillRect(0,56,W,24);
  X.fillStyle=f?'#111':'#fbbf24';X.font='bold 12px Verdana';X.textAlign='center';
  X.fillText('PALANG KERETA '+Math.ceil(R.t)+' dtk lagi - SIAP REM',W/2,73);
 }else if(R.st!=='open'&&R.y<PY&&PY-R.y<360&&!g.rhold){
  X.fillStyle=f?'#ff4d4d':'#fff';X.font='bold 14px Verdana';X.textAlign='center';
  X.fillText(R.st==='opening'?'PALANG SEGERA TERBUKA':'PALANG TERTUTUP - KETUK REM',W/2,H-140);
 }
}
