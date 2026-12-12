/* Penggambaran frame (jalan, kendaraan, cuaca, malam) dan HUD.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* ---------- gambar ---------- */
function rr(x,y,w,h,r,c){X.fillStyle=c;X.beginPath();X.roundRect?X.roundRect(x,y,w,h,r):X.rect(x,y,w,h);X.fill()}
function drawVeh(o){
 var x=o.x,y=o.y,w=o.w,h=o.h,t=o.t,im=ICONS[t];
 X.save();X.translate(x,y);
 X.fillStyle='rgba(0,0,0,.25)';X.fillRect(-w/2+3,-h/2+4,w,h);
 if(im&&im.complete&&im.naturalWidth){
  X.drawImage(im,-w/2,-h/2,w,h);
 }else if(t=='motor'){
  rr(-4,-h/2,8,h,4,o.c);X.fillStyle='#e0b48a';X.beginPath();X.arc(0,-2,6,0,7);X.fill();
  X.fillStyle=o.c;X.beginPath();X.arc(0,-4,5,0,7);X.fill();
 }else if(t=='becak'){
  rr(-w/2,-h/2,w,h,5,o.c);rr(-w/2+3,-h/2+8,w-6,h*.5,6,'#1d3557');rr(-w/2+4,h/2-14,w-8,10,3,'#e0b48a');
 }else{
  rr(-w/2,-h/2,w,h,t=='mobil'?9:5,o.c);
  if(t=='angkot'){rr(-w/2+2,-h/2+14,w-4,10,2,'#1d3557');X.fillStyle='#2b9348';X.fillRect(-w/2,-4,w,5)}
  else if(t=='bus'){X.fillStyle='#1d3557';for(var i=0;i<4;i++)X.fillRect(-w/2+4,-h/2+12+i*22,w-8,12);X.fillStyle='rgba(255,255,255,.5)';X.fillRect(-w/2,h/2-30,w,4)}
  else if(t=='truk'){rr(-w/2+2,-h/2+2,w-4,28,4,'#b8c0c8');rr(-w/2+3,-h/2+34,w-6,h-40,2,'#d9c9a3');X.strokeStyle='rgba(0,0,0,.3)';X.strokeRect(-w/2+3,-h/2+34,w-6,h-40)}
  else{rr(-w/2+4,-h/2+10,w-8,12,3,'#1d3557');rr(-w/2+5,h/2-20,w-10,8,3,'#1d3557')}
 }
 X.restore();
}
function drawPlayer(){
 var g=G,car=curCar(),im=ICONS.player;if(g.inv>0&&Math.floor(g.t*14)%2)return;
 X.save();X.translate(g.px+sx(PY),PY);X.rotate((g.tx-g.px)*.004+slope(PY)+g.pr);
 if(g.boosting){var gr=X.createLinearGradient(0,28,0,80);gr.addColorStop(0,'rgba(255,160,40,.9)');gr.addColorStop(1,'rgba(255,60,0,0)');X.fillStyle=gr;X.fillRect(-9,28,18,52+Math.random()*14+(g.nosK||0)*40)}
 X.fillStyle='rgba(0,0,0,.3)';X.fillRect(-14,-24,34,60);
 var sk=skinSprite(car);
 if(sk){
  X.drawImage(sk,-16,-30,32,60);
 }else{
  rr(-16,-30,32,60,car.id==='suv'||car.id==='travel'?6:9,car.body);
  X.fillStyle=car.stripe;
  if(car.id==='patroli'){X.fillRect(-16,-8,32,18);X.fillStyle=Math.floor(g.t*10)%2?'#ff2a2a':'#38bdf8';X.fillRect(-9,-4,8,4);X.fillStyle=Math.floor(g.t*10)%2?'#38bdf8':'#ff2a2a';X.fillRect(1,-4,8,4);}
  else{X.fillRect(-2,-30,4,60);}
  rr(-12,-15,24,11,3,car.glass);rr(-12,11,24,8,3,car.glass);
  X.fillStyle='#fef08a';X.fillRect(-13,-29,6,3);X.fillRect(7,-29,6,3);
  X.fillStyle='#ef4444';X.fillRect(-13,27,6,3);X.fillRect(7,27,6,3);
 }
 g.dents.forEach(function(d){X.fillStyle='rgba(30,0,10,.55)';X.fillRect(d.x,d.y,d.w,d.h);X.strokeStyle='rgba(255,255,255,.5)';X.lineWidth=1;X.beginPath();X.moveTo(d.x,d.y);X.lineTo(d.x+d.w,d.y+d.h);X.stroke()});
 X.restore();
}
function drawDecor(d){
 X.save();X.translate(d.x,d.y);
 if(d.t=='pohon'){X.fillStyle='rgba(0,0,0,.2)';X.beginPath();X.arc(4,4,18,0,7);X.fill();X.fillStyle='#2d6a2f';X.beginPath();X.arc(0,0,17,0,7);X.fill();X.fillStyle='#3f8f3a';X.beginPath();X.arc(-4,-4,9,0,7);X.fill()}
 else if(d.t=='warung'){rr(-20,-16,40,32,3,'#c9a66b');rr(-22,-18,44,12,2,'#b5442e');X.fillStyle='#fff3';X.fillRect(-14,0,28,8)}
 else{X.fillStyle='#555';X.fillRect(-2,-2,4,4);X.fillStyle='#777';X.fillRect(d.s<0?0:-14,-2,14,3)}
 X.restore();
}
function draw(){
 var g=G,d=dark(g.clock),dusk=(d>0&&d<1)?Math.sin(d*Math.PI):0;
 var nk=g.nosK||0;
 X.save();
 if(g.shake>0)X.translate(rnd(-g.shake,g.shake)*.5,rnd(-g.shake,g.shake)*.5);
 g.dec.forEach(function(d){d.ex=d.x+sx(d.y)});
 var rw=LW*N;
 for(var y=0;y<H;y+=6){
  var s=sx(y+3),st=(Math.floor((y-g.off)/40))&1,dh=(Math.floor((y-g.off)/30))&1;
  X.fillStyle=st?'#69a846':'#5c9a3c';X.fillRect(-20,y,W+40,7);
  X.fillStyle='#41454b';X.fillRect(RX+s,y,rw,7);
  if(g.w>0){X.fillStyle='rgba(20,35,60,'+(g.w*.4)+')';X.fillRect(RX+s,y,rw,7)}
  X.fillStyle='#e8e8e8';X.fillRect(RX+s+2,y,3,7);X.fillRect(RX+s+rw-5,y,3,7);
  X.fillStyle='#f2c230';X.fillRect(RX+s+LW*2-1,y,2,7);
  if(dh){X.fillStyle='rgba(255,255,255,.7)';X.fillRect(RX+s+LW-1,y,2,7);X.fillRect(RX+s+LW*3-1,y,2,7)}
 }
 g.dec.forEach(function(d){X.save();X.translate(sx(d.y),0);drawDecor(d);X.restore()});drawSv();drawStoryQueue();
 g.haz.forEach(function(h){X.save();X.translate(sx(h.y),0);
  if(h.t=='genang'){X.fillStyle='rgba(120,160,200,.45)';X.beginPath();X.ellipse(h.x,h.y,h.w/2,h.h/2,0,0,7);X.fill();X.strokeStyle='rgba(255,255,255,.4)';X.stroke()}
  else if(h.t=='bump'){X.fillStyle='#2b2b2b';X.fillRect(RX,h.y-7,LW*N,14);X.fillStyle='#f2c230';for(var bx=RX;bx<RX+LW*N;bx+=28)X.fillRect(bx,h.y-7,14,14)}
  else{X.fillStyle='#1d1f22';X.beginPath();X.ellipse(h.x,h.y,h.w/2,h.h/2,0,0,7);X.fill()}
  X.restore();
 });
 g.cn.forEach(function(k){X.save();X.translate(sx(k.y),0);var sw=Math.abs(Math.sin(g.t*5+k.y*.05))*.7+.3,r=k.v>1?9:7;X.fillStyle=k.v>1?'#ff9f1c':'#ffd23f';X.beginPath();X.ellipse(k.x,k.y,r*sw,r,0,0,7);X.fill();X.strokeStyle='rgba(120,70,0,.6)';X.lineWidth=1.5;X.stroke();X.restore()});
 drawItems();drawRail();drawEvents();
 if(nk>.05)g.obs.forEach(function(o){if(o.fl)return;[2,1].forEach(function(gi){X.save();X.globalAlpha=nk*.16*(3-gi);X.translate(sx(o.y)+o.x,o.y-gi*13);X.rotate(slope(o.y));X.translate(-o.x,-o.y);drawVeh(o);X.restore()})});
 g.obs.forEach(function(o){var a=slope(o.y)+(o.fl?0:(lx(o.lane)-o.x)*.012)+(o.rot||0);X.save();X.translate(sx(o.y)+o.x,o.y);X.rotate(a);X.translate(-o.x,-o.y);drawVeh(o);if(o.dm){X.fillStyle='rgba(20,0,0,.4)';X.fillRect(o.x-o.w/2+2,o.y-o.h/2+3,o.w*.5,7);X.fillRect(o.x+o.w/6,o.y+o.h/6,o.w*.3,6)}if(o.fx>0){X.fillStyle='rgba(255,255,255,'+Math.min(1,o.fx*5)+')';X.fillRect(o.x-o.w/2,o.y-o.h/2,o.w,o.h)}X.restore()});
 if(g.am&&g.am.st=='run'){var A=g.am;X.save();X.translate(sx(A.y)+A.x,A.y);X.rotate(slope(A.y));X.translate(-A.x,-A.y);drawAmb(A);X.restore()}
 drawPlayer();drawSvTop();drawGates();drawRailTop();drawEventsTop();
 // partikel
 g.rg.forEach(function(r){X.strokeStyle='rgba(255,255,255,'+Math.min(1,r.t*3)+')';X.lineWidth=3;X.beginPath();X.arc(r.x+sx(r.y),r.y,(.35-r.t)*170,0,7);X.stroke()});
 if(g.hw&&g.hw.t>0){var hk=1-g.hw.t/.5;X.strokeStyle='rgba(255,255,255,'+Math.min(.7,g.hw.t*1.4)+')';X.lineWidth=2;X.beginPath();X.arc(g.px,PY-20,40+(g.hw.r-40)*hk,Math.PI*1.15,Math.PI*1.85);X.stroke()}
 g.pt.forEach(function(q){var a=cl(q.l/q.m,0,1);X.globalCompositeOperation=q.a?'lighter':'source-over';X.fillStyle='rgba('+q.c+','+(a*(q.a?1:.45))+')';X.beginPath();X.arc(q.x,q.y,q.s*(q.a?a:2-a),0,7);X.fill()});
 X.globalCompositeOperation='source-over';
 // garis kecepatan
 var sl=Math.max(cl((g.speed-300)/260,0,.55),nk*.85);
 if(sl>.02){X.strokeStyle='rgba(255,255,255,'+sl*.5+')';X.lineWidth=1;X.beginPath();for(var i=0;i<16+Math.floor(nk*18);i++){var lx2=(i*67+13)%W,ly=((i*131+g.off*2.2)%(H+120))-60;X.moveTo(lx2,ly);X.lineTo(lx2,ly+30+g.speed/9+nk*70)}X.stroke()}
 // gelap malam + lampu
 var a=d*.82+g.w*.12;
 if(a>.01){
  OX.globalCompositeOperation='source-over';OX.clearRect(0,0,W,H);
  OX.fillStyle='rgba(4,8,28,'+a+')';OX.fillRect(0,0,W,H);
  OX.globalCompositeOperation='destination-out';
  var px=g.px,py=PY-26,cone=d>.05?1:0;
  if(cone){
   var gr=OX.createLinearGradient(0,py,0,py-300);gr.addColorStop(0,'rgba(0,0,0,'+d+')');gr.addColorStop(1,'rgba(0,0,0,0)');
   OX.fillStyle=gr;OX.beginPath();OX.moveTo(px-12,py);OX.lineTo(px-70,py-300);OX.lineTo(px+70,py-300);OX.lineTo(px+12,py);OX.fill();
   var rg=OX.createRadialGradient(px,PY,5,px,PY,60);rg.addColorStop(0,'rgba(0,0,0,'+d*.7+')');rg.addColorStop(1,'rgba(0,0,0,0)');
   OX.fillStyle=rg;OX.fillRect(px-70,PY-70,140,140);
   g.dec.forEach(function(e){if(e.t=='tiang'){var r2=OX.createRadialGradient(e.ex,e.y,2,e.ex,e.y,70);r2.addColorStop(0,'rgba(0,0,0,'+d*.9+')');r2.addColorStop(1,'rgba(0,0,0,0)');OX.fillStyle=r2;OX.fillRect(e.ex-70,e.y-70,140,140)}});
  }
  if(d>.12){g.obs.forEach(function(o){if(o.fl||o.t=='becak')return;
   var ox=o.x+sx(o.y),ang=slope(o.y)+(lx(o.lane)-o.x)*.012+(o.rot||0),hy=-o.h/2,hw=o.t=='motor'?5:o.w/2-5;
   OX.save();OX.translate(ox,o.y);OX.rotate(ang);
   var lg=OX.createLinearGradient(0,hy,0,hy-130);lg.addColorStop(0,'rgba(0,0,0,'+d*.75+')');lg.addColorStop(1,'rgba(0,0,0,0)');
   OX.fillStyle=lg;OX.beginPath();OX.moveTo(-hw,hy);OX.lineTo(-hw-24,hy-130);OX.lineTo(hw+24,hy-130);OX.lineTo(hw,hy);OX.fill();
   var rg2=OX.createRadialGradient(0,0,3,0,0,o.h*.7);rg2.addColorStop(0,'rgba(0,0,0,'+d*.5+')');rg2.addColorStop(1,'rgba(0,0,0,0)');OX.fillStyle=rg2;OX.fillRect(-60,-80,120,160);
   OX.restore()});
   if(g.am&&g.am.st=='run'){var A3=g.am,amx=A3.x+sx(A3.y),ahy=-A3.h/2,ahw=A3.w/2-5;
    OX.save();OX.translate(amx,A3.y);OX.rotate(slope(A3.y));
    var alg=OX.createLinearGradient(0,ahy,0,ahy-210);alg.addColorStop(0,'rgba(0,0,0,'+d*.9+')');alg.addColorStop(1,'rgba(0,0,0,0)');
    OX.fillStyle=alg;OX.beginPath();OX.moveTo(-ahw,ahy);OX.lineTo(-ahw-42,ahy-210);OX.lineTo(ahw+42,ahy-210);OX.lineTo(ahw,ahy);OX.fill();
    var arg=OX.createRadialGradient(0,0,5,0,0,95);arg.addColorStop(0,'rgba(0,0,0,'+d*.8+')');arg.addColorStop(1,'rgba(0,0,0,0)');OX.fillStyle=arg;OX.fillRect(-95,-95,190,190);
    OX.restore()}
   if(g.sv&&g.sv.st=='on'){var cy2=g.sv.y+SVL/2,cx2=(g.sv.side<0?29:W-29)+sx(cy2);var r4=OX.createRadialGradient(cx2,cy2,5,cx2,cy2,110);r4.addColorStop(0,'rgba(0,0,0,.95)');r4.addColorStop(1,'rgba(0,0,0,0)');OX.fillStyle=r4;OX.fillRect(cx2-110,cy2-110,220,220)}
   g.gates.forEach(function(gt){var gx=RX+LW*N/2+sx(gt.y),r5=OX.createRadialGradient(gx,gt.y,10,gx,gt.y,170);r5.addColorStop(0,'rgba(0,0,0,.95)');r5.addColorStop(1,'rgba(0,0,0,0)');OX.fillStyle=r5;OX.fillRect(gx-170,gt.y-170,340,340)});
   if(g.rl&&g.rl.st!=='warn'){var rcx=RX+LW*N/2+sx(g.rl.y),r6=OX.createRadialGradient(rcx,g.rl.y,10,rcx,g.rl.y,200);r6.addColorStop(0,'rgba(0,0,0,.92)');r6.addColorStop(1,'rgba(0,0,0,0)');OX.fillStyle=r6;OX.fillRect(rcx-200,g.rl.y-200,400,400)}}
  OX.globalCompositeOperation='source-over';
  X.drawImage(O,0,0,W,H);
  if(d>.05){X.globalCompositeOperation='lighter';
   g.obs.forEach(function(v){if(v.fl)return;var vx=v.x+sx(v.y),ang=slope(v.y)+(lx(v.lane)-v.x)*.012+(v.rot||0),by=v.h/2;
    var c=v.br>0?'rgba(255,40,40,.95)':'rgba(255,40,40,.6)';
    X.save();X.translate(vx,v.y);X.rotate(ang);
    X.fillStyle='rgba(255,60,60,'+.25*g.w+')';X.fillRect(-v.w/2+3,by,5,28*g.w);X.fillRect(v.w/2-8,by,5,28*g.w);
    X.fillStyle=c;if(v.t=='motor'){X.fillRect(-2,by-3,4,3)}else{X.fillRect(-v.w/2+2,by-4,7,4);X.fillRect(v.w/2-9,by-4,7,4)}
    X.restore()});
   g.obs.forEach(function(v){if(v.fl||v.t=='becak'||d<=.12)return;var vx=v.x+sx(v.y),ang=slope(v.y)+(lx(v.lane)-v.x)*.012+(v.rot||0),fy=-v.h/2+2;
    X.save();X.translate(vx,v.y);X.rotate(ang);
    X.fillStyle='rgba(255,244,190,'+Math.min(1,d*1.2)+')';
    if(v.t=='motor'){X.fillRect(-2,fy,4,4)}else{X.fillRect(-v.w/2+3,fy,7,4);X.fillRect(v.w/2-10,fy,7,4)}
    var gg=X.createRadialGradient(0,fy,1,0,fy,26);gg.addColorStop(0,'rgba(255,240,170,'+d*.35+')');gg.addColorStop(1,'rgba(255,240,170,0)');X.fillStyle=gg;X.fillRect(-26,fy-26,52,52);
    X.restore()});
   g.gates.forEach(function(gt){if(d<=.12)return;var gx=RX+LW*N/2+sx(gt.y);[-1,1].forEach(function(s){var lx2=gx+s*(LW*N/2+12),gg2=X.createRadialGradient(lx2,gt.y,1,lx2,gt.y,34);gg2.addColorStop(0,'rgba(255,214,120,'+d*.7+')');gg2.addColorStop(1,'rgba(255,200,100,0)');X.fillStyle=gg2;X.fillRect(lx2-34,gt.y-34,68,68)})});
   g.dec.forEach(function(e){if(e.t=='tiang'){var r3=X.createRadialGradient(e.ex,e.y,1,e.ex,e.y,22);r3.addColorStop(0,'rgba(255,220,130,'+d*.9+')');r3.addColorStop(1,'rgba(255,200,100,0)');X.fillStyle=r3;X.fillRect(e.ex-22,e.y-22,44,44)}});
   X.globalCompositeOperation='source-over'}
 }
 if(g.am&&g.am.st=='run'){var A2=g.am,fx=Math.floor(g.t*8)%2,ax=A2.x+sx(A2.y),afy=-A2.h/2+2,aby=A2.h/2;
  X.save();X.translate(ax,A2.y);X.rotate(slope(A2.y));
  X.globalCompositeOperation='lighter';
  var sa=.45+d*.5,sr=55+d*45,sy=-A2.h/2+24;
  var gl1=X.createRadialGradient(-9,sy,2,-9,sy,sr);gl1.addColorStop(0,fx?'rgba(255,35,35,'+sa+')':'rgba(40,110,255,'+sa+')');gl1.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=gl1;X.fillRect(-9-sr,sy-sr,sr*2,sr*2);
  var gl2=X.createRadialGradient(9,sy,2,9,sy,sr);gl2.addColorStop(0,fx?'rgba(40,110,255,'+sa+')':'rgba(255,35,35,'+sa+')');gl2.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=gl2;X.fillRect(9-sr,sy-sr,sr*2,sr*2);
  if(d>.05){
   X.fillStyle='rgba(255,248,200,'+Math.min(1,d*1.3)+')';X.fillRect(-A2.w/2+3,afy,8,5);X.fillRect(A2.w/2-11,afy,8,5);
   var hlg=X.createRadialGradient(0,afy,2,0,afy,42);hlg.addColorStop(0,'rgba(255,245,180,'+d*.55+')');hlg.addColorStop(1,'rgba(255,245,180,0)');X.fillStyle=hlg;X.fillRect(-42,afy-42,84,84);
   X.fillStyle='rgba(255,40,40,'+Math.min(1,d*1.1)+')';X.fillRect(-A2.w/2+3,aby-4,8,4);X.fillRect(A2.w/2-11,aby-4,8,4);
  }
  X.restore()}
 if(dusk>0){X.fillStyle='rgba(255,110,30,'+dusk*.2+')';X.fillRect(0,0,W,H)}
 if(g.w>.05){X.fillStyle='rgba(60,75,90,'+g.w*.22+')';X.fillRect(0,0,W,H);
  if(g.w>.5){X.strokeStyle='rgba(200,220,255,'+(.15+g.w*.3)+')';X.lineWidth=1;X.beginPath();
   var n=Math.floor(g.rain.length*g.w*(cfg.q?1:.5));for(var k=0;k<n;k++){var r=g.rain[k];X.moveTo(r.x,r.y);X.lineTo(r.x+3,r.y-14)}X.stroke()}}
 if(g.flash>0){X.fillStyle='rgba(255,255,255,'+g.flash+')';X.fillRect(0,0,W,H)}
 if(g.hf>0){X.fillStyle='rgba(255,60,60,'+g.hf*.5+')';X.fillRect(0,0,W,H)}
 var vg=X.createRadialGradient(W/2,H*.55,H*.35,W/2,H*.55,H*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,'+(.3+d*.25+(g.boosting?.2:0)+nk*.25)+')');X.fillStyle=vg;X.fillRect(-20,-20,W+40,H+40);

 /* LAYAR AURA BENSIN: KUNING DI 25% DAN MERAH DI 20% */
 var fp=g.fuel/g.cap;
 if(fp<=.25){
  var isRed=(fp<=.20);
  var pulse=.55+.45*Math.sin(g.t*(isRed?10:6));
  var auraRgb=isRed?'255,30,45':'255,205,0';
  var auraAlpha=(isRed?.52:.42)*pulse;
  var ag=X.createRadialGradient(W/2,H/2,Math.min(W,H)*.28,W/2,H/2,Math.max(W,H)*.72);
  ag.addColorStop(0,'rgba('+auraRgb+',0)');
  ag.addColorStop(.68,'rgba('+auraRgb+','+(auraAlpha*.35)+')');
  ag.addColorStop(1,'rgba('+auraRgb+','+auraAlpha+')');
  X.fillStyle=ag;X.fillRect(0,0,W,H);
  X.save();X.strokeStyle='rgba('+auraRgb+','+(0.45+0.45*pulse)+')';X.lineWidth=isRed?8:6;
  X.strokeRect(3,3,W-6,H-6);X.restore();
 }
 X.restore();
 hud();ambHud();svHud();railHud();eventsHud();
}
function bar(x,y,w,v,c,lab){X.fillStyle='rgba(0,0,0,.55)';X.fillRect(x,y,w,9);X.fillStyle=c;X.fillRect(x,y,w*cl(v/100,0,1),9);X.fillStyle='#fff';X.font='bold 9px Verdana';X.textAlign='left';X.fillText(lab,x,y-3)}
function hud(){
 var g=G;X.textAlign='left';X.fillStyle='rgba(0,0,0,.45)';X.fillRect(0,0,W,52);
 var h=Math.floor(g.clock)%24,m=Math.floor((g.clock%1)*60/10)*10;
 X.fillStyle='#fff';X.font='bold 20px Verdana';
 X.fillText((h<10?'0':'')+h+':'+(m<10?'0':'')+m,10,24);
 var d=dark(g.clock),per=d>.9?'Malam':d<.1?'Siang':(g.clock%24>=12?'Senja':'Subuh');
 X.font='11px Verdana';X.fillStyle='#ffd166';X.fillText(per+' · '+g.wName,10,43);
 X.textAlign='right';X.fillStyle='#fff';X.font='bold 18px Verdana';X.fillText(score(),W-10,21);
 X.font='bold 9px Verdana';X.fillStyle='#38bdf8';X.fillText(g.gm==='story'?storyKmText():'Km '+Math.floor(g.dist/1000*40)+(g.ci<CITIES.length?' > '+CITIES[g.ci][0]:' · Tiba!'),W-10,48);
 speedo();
 if(g.gm==='rush')rushHud();
 if(g.gm==='story')storyHud();
 if(g.gm!=='rush')bar(100,22,74,g.fuel/g.cap*100,g.fuel/g.cap<=.20?'#ff4d4d':(g.fuel/g.cap<=.25?'#ffbe0b':'#2dc653'),'BBM '+Math.ceil(g.fuel)+'/'+g.cap+' L');
 if(g.gm==='endless'){X.fillStyle='#ffd23f';X.beginPath();X.arc(194,17,6,0,7);X.fill();X.fillStyle='#fff';X.textAlign='left';X.font='bold 14px Verdana';X.fillText(g.coins,204,22);}
 if(g.leak>.05){X.fillStyle=Math.floor(g.t*4)%2?'#ff4d4d':'#ffb3b3';X.font='bold 10px Verdana';X.fillText('BOCOR -'+g.leak.toFixed(1),186,43)}
 if(g.ss&&g.gm!=='rush'){X.fillStyle='#7dd3fc';X.font='bold 10px Verdana';X.textAlign='center';X.fillText('SLIPSTREAM  BBM -30%',W/2,H-112)}
 if(g.cmb>1&&g.cmbT>0){X.fillStyle='#ffd23f';X.font='bold 12px Verdana';X.textAlign='center';X.fillText('COMBO x'+g.cmb,W/2,H-126)}
 g.pop.forEach(function(q){X.globalAlpha=cl(q.l,0,1);X.fillStyle='#ffd166';X.font='bold 14px Verdana';X.textAlign='center';X.fillText(q.t,q.x,q.y);X.globalAlpha=1});
}

