/* Gambar objek khusus: ambulance, speedometer, gapura, pom/bengkel, dan HUD layanan.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
function drawAmb(a){
 var w=a.w,h=a.h,f=Math.floor(G.t*8)%2,im=ICONS.ambulance;
 X.save();X.translate(a.x,a.y);
 X.fillStyle='rgba(0,0,0,.25)';X.fillRect(-w/2+3,-h/2+4,w,h);
 if(im&&im.complete&&im.naturalWidth){
  X.drawImage(im,-w/2,-h/2,w,h);
 }else{
  rr(-w/2,-h/2,w,h,6,'#f4f4f4');rr(-w/2+3,-h/2+6,w-6,14,3,'#1d3557');
  X.fillStyle='#d62828';X.fillRect(-2,-4,4,16);X.fillRect(-6,2,12,4);
 }
 X.fillStyle=f?'#ff2a2a':'#2a6bff';X.fillRect(-w/2+3,-h/2+22,12,5);
 X.fillStyle=f?'#2a6bff':'#ff2a2a';X.fillRect(w/2-15,-h/2+22,12,5);
 X.restore();
}
function speedo(){
 var g=G,cx=cfg.lay.sp.x,cy=cfg.lay.sp.y,sc=cfg.lay.sp.s||1,r=40,kmh=Math.round(g.speed*.45),f=cl(kmh/260,0,1),imSp=ICONS.speedo;
 X.save();X.translate(cx,cy);X.scale(sc,sc);X.translate(-cx,-cy);X.lineCap='round';
 if(imSp&&imSp.complete&&imSp.naturalWidth){
  X.drawImage(imSp,cx-r-8,cy-r-8,(r+8)*2,r+14);
  var na=Math.PI+Math.PI*f;
  X.lineWidth=2.5;X.strokeStyle='#ff4d6d';
  X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(na)*(r-11),cy+Math.sin(na)*(r-11));X.stroke();
  X.fillStyle='#ff4d6d';X.beginPath();X.arc(cx,cy,4.5,0,Math.PI*2);X.fill();
  X.fillStyle='#fff';X.textAlign='center';X.font='bold 13px Verdana';X.fillText(kmh,cx,cy-10);
  X.restore();return;
 }
 var bg=X.createRadialGradient(cx,cy,6,cx,cy,r+9);
 bg.addColorStop(0,'rgba(18,24,38,.92)');bg.addColorStop(1,'rgba(8,12,20,.82)');
 X.fillStyle=bg;X.beginPath();X.arc(cx,cy,r+8,Math.PI,2*Math.PI);X.closePath();X.fill();
 X.lineWidth=2;X.strokeStyle='rgba(255,255,255,.22)';X.stroke();
 X.lineWidth=6;X.strokeStyle='rgba(255,255,255,.12)';X.beginPath();X.arc(cx,cy,r-1,Math.PI,2*Math.PI);X.stroke();
 var col=f<.5?'#2ec4b6':f<.8?'#ffbe0b':'#ff3b5c';
 X.save();X.shadowColor=col;X.shadowBlur=8;X.strokeStyle=col;
 X.beginPath();X.arc(cx,cy,r-1,Math.PI,Math.PI+Math.PI*f);X.stroke();X.restore();
 for(var i=0;i<=10;i++){
  var a=Math.PI+Math.PI*i/10,c=Math.cos(a),s=Math.sin(a),maj=i%2==0;
  X.lineWidth=maj?1.6:1;X.strokeStyle=maj?'rgba(255,255,255,.8)':'rgba(255,255,255,.35)';
  X.beginPath();X.moveTo(cx+c*(r-(maj?12:9)),cy+s*(r-(maj?12:9)));X.lineTo(cx+c*(r-5),cy+s*(r-5));X.stroke();
 }
 var na=Math.PI+Math.PI*f;
 X.lineWidth=2.5;X.strokeStyle='#ff4d6d';
 X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(na)*(r-11),cy+Math.sin(na)*(r-11));X.stroke();
 X.fillStyle='#ff4d6d';X.beginPath();X.arc(cx,cy,4.5,0,Math.PI*2);X.fill();
 X.fillStyle='#fff';X.beginPath();X.arc(cx,cy,2,0,Math.PI*2);X.fill();
 X.fillStyle='rgba(0,0,0,.55)';rr(cx-21,cy-25,42,17,5,'rgba(0,0,0,.55)');
 X.fillStyle='#fff';X.textAlign='center';X.font='bold 14px Verdana';X.fillText(kmh,cx,cy-12);
 X.font='bold 8px Verdana';X.fillStyle='#94a3b8';X.fillText('KM/J',cx,cy-1);
 X.restore();
}
function ambHud(){
 var g=G,A=g.am;if(!A||A.st!='warn')return;
 var f=Math.floor(g.t*5)%2,s=sx(H-120);
 X.fillStyle=f?'rgba(214,40,40,.85)':'rgba(40,100,255,.85)';X.fillRect(0,56,W,24);
 X.fillStyle='#fff';X.font='bold 13px Verdana';X.textAlign='center';X.fillText('AMBULANCE DARI BELAKANG! Beri jalan',W/2,73);
 X.fillStyle=f?'rgba(214,40,40,.28)':'rgba(40,100,255,.28)';X.fillRect(RX+LW*A.lane+s,H-260,LW,260);
 X.fillStyle='#fff';X.font='bold 26px Verdana';X.fillText('\u25B2',lx(A.lane)+s,H-150);
}
var SVL=1220,RATE=3,TKC=[15,30,50,75],ARC=[18,35,55,80],HLC=[15,30,50],HR=[170,260,380,520],CB=Math.ceil((100+25*4)/RATE);
function svZone(){var S=G.sv;if(!S||S.st!='on')return false;var e=S.y+SVL;return e>PY-110&&e-960<PY}
function txMin(){if(!G)return RX+16;if(G.auto)return 0;var S=G.sv;return S&&S.st=='on'&&!S.used&&S.side<0&&svZone()?30:RX+16}
function txMax(){if(!G)return RX+LW*N-16;if(G.auto)return W;var S=G.sv;return S&&S.st=='on'&&!S.used&&S.side>0&&svZone()?W-30:RX+LW*N-16}
function leakHit(x){var g=G,sf=Math.pow(g.speed/250,2);if(g.gm==='rush'){timePenalty(rushCfg().pen+(x||0));return}
 if(g.gm==='story'){g.stall=1.2;g.shake=Math.max(g.shake,8);g.pop.push({x:g.px,y:PY-70,t:'Mesin mogok sebentar!',l:1.2});return}g.leak=Math.min(4.5,g.leak+(.32+.52*sf)*(1-.18*g.ar));g.pop.push({x:g.px,y:PY-70,t:'Tangki bocor!',l:1.1})}
var GATE_IMG={};
function gateSlug(n){return String(n).toLowerCase().replace(/[^a-z0-9]+/g,'')}
function gateArt(kind,city){   // gambar khusus per kota (opsional): icons/gapura/<kota>_datang.png / _jalan.png
 var key=kind+'_'+gateSlug(city);
 if(key in GATE_IMG)return GATE_IMG[key];
 GATE_IMG[key]=null;
 try{var im=new Image();im.onload=function(){GATE_IMG[key]=im};im.onerror=function(){GATE_IMG[key]=null};im.src='icons/gapura/'+gateSlug(city)+'_'+(kind==='in'?'datang':'jalan')+'.png'}catch(e){}
 return null;
}
function drawGates(){
 var g=G;if(!g||!g.gates||!g.gates.length)return;
 var cxr=RX+LW*N/2,half=LW*N/2+26;
 g.gates.forEach(function(gt){
  if(gt.y<-70||gt.y>H+70)return;
  var inn=gt.k==='in',art=gateArt(gt.k,gt.city),beamIm=ICONS[inn?'gapura_datang':'gapura_jalan'],pil=ICONS.gapura_tiang;
  X.save();X.translate(sx(gt.y)+cxr,gt.y);X.rotate(slope(gt.y));
  X.fillStyle='rgba(0,0,0,.28)';X.fillRect(-half+6,-4,half*2,36);
  var bw=half*2-20,bh=34;
  X.globalAlpha=.92;
  if(art&&art.complete&&art.naturalWidth){X.drawImage(art,-bw/2,-bh/2,bw,bh)}
  else{
   if(beamIm&&beamIm.complete&&beamIm.naturalWidth)X.drawImage(beamIm,-bw/2,-bh/2,bw,bh);
   else{X.fillStyle=inn?'#14532d':'#7f1d1d';X.fillRect(-bw/2,-bh/2,bw,bh);X.strokeStyle='#fbbf24';X.lineWidth=2;X.strokeRect(-bw/2+2,-bh/2+2,bw-4,bh-4)}
   X.globalAlpha=1;
   X.fillStyle='#fef3c7';X.textAlign='center';
   X.font='bold 7.5px Verdana';X.fillText(inn?'SELAMAT DATANG DI':'SELAMAT JALAN DARI',0,-2.5);
   var nm=gt.city.toUpperCase();X.font='bold '+(nm.length>9?10:12)+'px Verdana';X.fillText(nm,0,8);
  }
  X.globalAlpha=1;
  [-1,1].forEach(function(s){
   var px=s*(half-14);
   if(pil&&pil.complete&&pil.naturalWidth)X.drawImage(pil,px-14,-16,28,32);
   else{X.fillStyle='#57534e';X.fillRect(px-14,-16,28,32);X.fillStyle='#b45309';X.fillRect(px-9,-11,18,22)}
  });
  X.restore();
 });
}
function drawSv(){
 var g=G,S=g.sv;if(!S||S.st!='on')return;
 var cx=S.side<0?29:W-29,e=S.y+SVL,y1=Math.min(e,H+10),ie=S.side<0?RX-3:RX+LW*N+1;
 for(var y=Math.floor(Math.max(S.y,-10)/6)*6;y<y1;y+=6){
  var s=sx(y+3),edge=(y>e-180||y<S.y+120);
  X.fillStyle='#4a4f57';X.fillRect(cx-23+s,y,46,7);
  if(!edge||((Math.floor(y/12))&1)){X.fillStyle=edge?'rgba(255,255,255,.8)':'#f2c230';X.fillRect(ie-1+s,y,3,7)}
  X.fillStyle='rgba(255,255,255,.55)';X.fillRect(S.side<0?cx-23+s:cx+21+s,y,2,7);
 }
}
function svLabel(k){return k=='pom'?'PERTAMINA':(k=='pertamini'?'PERTAMINI':(k=='restarea'?'REST AREA':'BENGKEL'))}
function svAccent(k){return k=='pom'?'#d62828':(k=='pertamini'?'#f59e0b':(k=='restarea'?'#10b981':'#2b6cb0'))}
function drawSvTop(){
 var g=G,S=g.sv;if(!S||S.st!='on')return;
 var cx=S.side<0?29:W-29,pom=S.k=='pom',mini=S.k=='pertamini',rest=S.k=='restarea';
 var nm=svLabel(S.k);
 var acc=svAccent(S.k);
 var ry=S.y+SVL+140;
 if(ry>-60&&ry<H+60){
  var bx=(S.side<0?28:W-28)+sx(ry);
  X.save();X.translate(bx,ry);
  X.fillStyle='#334155';X.fillRect(-3,16,6,18);
  rr(-27,-24,54,42,5,'#0f172a');
  X.lineWidth=2;X.strokeStyle=acc;
  if(X.roundRect){X.beginPath();X.roundRect(-27,-24,54,42,5);X.stroke()}else{X.strokeRect(-27,-24,54,42)}
  rr(-25,-22,50,12,3,acc);
  X.fillStyle='#fff';X.font='bold 7.5px Verdana';X.textAlign='center';
  X.fillText(nm,0,-13);
  X.fillStyle='#fde047';X.font='bold 7px Verdana';
  X.fillText('WELCOME',0,-1);
  X.fillStyle='#fff';X.font='bold 6.5px Verdana';
  X.fillText('DISINI '+(S.side<0?'↖':'↗'),0,8);
  var blink=Math.floor(g.t*5)%2;
  X.fillStyle=blink?'#4ade80':'#fde047';X.font='bold 10px Verdana';
  X.fillText(S.side<0?'⬆ MASUK':'MASUK ⬆',0,16);
  X.restore();
 }
 var cy=S.y+SVL/2;if(cy<-80||cy>H+80)return;
 X.save();X.translate(sx(cy)+cx,cy);
 X.globalAlpha=.72;X.fillStyle=acc;X.fillRect(-32,-56,64,112);
 X.fillStyle=pom?'#f4f4f4':(mini?'#1e3a8a':(rest?'#064e3b':'#cbd5e0'));for(var i=0;i<7;i++)if(i%2)X.fillRect(-32,-56+i*16,64,16);
 X.globalAlpha=1;X.fillStyle='#fff';X.fillRect(-32,-56,64,3);X.fillRect(-32,53,64,3);X.fillRect(-28,-9,56,18);
 X.fillStyle='#111';X.font='bold '+(mini||rest?'8.5px':'11px')+' Verdana';X.textAlign='center';X.fillText(nm,0,4);
 X.restore();
}
function svHud(){
 var g=G,S=g.sv;if(!S)return;
 var f=Math.floor(g.t*4)%2,nm=svLabel(S.k),sd=S.side<0?'kiri':'kanan';
 if(S.st=='warn'){
  X.fillStyle=f?'rgba(0,150,90,.88)':'rgba(0,110,70,.88)';X.fillRect(0,56,W,24);
  var mRem=Math.max(1,Math.ceil(S.distWarn/5)*5);
  X.fillStyle='#fff';X.font='bold 12px Verdana';X.textAlign='center';X.fillText(nm+' '+mRem+' m lagi, lajur '+sd,W/2,73);
  X.font='bold 28px Verdana';X.fillStyle=f?'#fff':'rgba(255,255,255,.4)';X.textAlign=S.side<0?'left':'right';X.fillText(S.side<0?'\u25C0':'\u25B6',S.side<0?8:W-8,330);
 }else if(!S.used&&S.y+SVL>120&&S.y<PY+40){
  X.fillStyle='rgba(0,0,0,.55)';X.fillRect(0,56,W,22);X.fillStyle='#ffd23f';X.font='bold 12px Verdana';X.textAlign='center';X.fillText('Geser ke '+sd+' untuk masuk '+nm,W/2,72);
 }
 if(g.auto){X.fillStyle='rgba(255,255,255,.85)';X.font='bold 11px Verdana';X.textAlign='center';X.fillText('AUTO DRIVE',W/2,H-94)}
}
