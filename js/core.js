/* Dasar: konstanta, kanvas, variabel global, daftar kota dan petunjuk.
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
var W=360,H=640,RX=56,LW=62,N=4,PY=480;
var DPR=Math.min(window.devicePixelRatio||1,2);
var C=document.getElementById('c'),X=C.getContext('2d');
var O=document.createElement('canvas'),OX=O.getContext('2d');
C.width=O.width=W*DPR;C.height=O.height=H*DPR;
X.setTransform(DPR,0,0,DPR,0,0);OX.setTransform(DPR,0,0,DPR,0,0);
var M=document.getElementById('m'),lastMenu=null;
var best=0;try{best=+localStorage.getItem('pr_best')||0}catch(e){}
var bestRush=0;try{bestRush=+localStorage.getItem('pr_best_rush')||0}catch(e){}
function bestFor(gm){return gm==='rush'?bestRush:best}
function lx(i){return RX+LW*i+LW/2}
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function cl(v,a,b){return Math.max(a,Math.min(b,v))}
var G=null,keys={},gasOn=false,brkOn=false,PY0=480,PYMIN=150,PYMAX=545;
var APP_VER='15';
var GATES_ON=true;   // gapura kota (mode Endless; mode lain dapat menyalakannya)
var LOWEND=false;try{LOWEND=!!((navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4))}catch(e){}
var JOKES=['Pelan-pelan, rejeki nggak ke mana','Jangan ngebut, ingat anak istri','Sabar, Pantura memang panjang','Jarak aman: seikhlasnya','Doa ibu menyertai perjalananmu','Ngebut boleh, asal selamat','Kutunggu di Semarang','Kejar setoran, bukan kejar setan','Truk ini bukan jodohmu, salip saja','Jangan lupa lampu sen, Kak'];
var CITIES=[['Bekasi',20],['Karawang',55],['Subang',120],['Indramayu',190],['Cirebon',260],['Brebes',310],['Tegal',340],['Pemalang',385],['Pekalongan',430],['Batang',470],['Kendal',520],['Semarang',560],['Demak',590],['Kudus',620],['Pati',660],['Rembang',710],['Tuban',790],['Lamongan',850],['Gresik',900],['Surabaya',920]];
var CAR_SKINS={
 merah:{id:'merah',name:'MPV Merah',tag:'Seimbang',body:'#ff4d6d',stripe:'#ffffff',glass:'#14213d',spd:1.00,fuel:1.00,cap:0,ar:0,hl:0,useSprite:true,desc:'Mobil keluarga andalan Pantura. Seimbang di segala kondisi.'},
 sport:{id:'sport',name:'Turbo Putih',tag:'Kencang +10%',body:'#f8fafc',stripe:'#ef4444',glass:'#0f172a',spd:1.10,fuel:1.06,cap:0,ar:0,hl:0,useSprite:true,tint:{h:0,s:.06,l:1.5,la:.08,stripe:[239,68,68]},desc:'Kecepatan +10% untuk kejar skor tinggi, tapi BBM 6% lebih boros.'},
 suv:{id:'suv',name:'SUV Tangguh',tag:'Bodi Baja',body:'#1e293b',stripe:'#f59e0b',glass:'#38bdf8',spd:0.97,fuel:1.02,cap:15,ar:1,hl:0,useSprite:true,tint:{h:215,s:.28,l:.6,la:0,stripe:[245,158,11]},desc:'Bodi ekstra kuat (bonus Armor Lv+1) & tangki +15 L.'},
 travel:{id:'travel',name:'Travel Kuning',tag:'Irit & Jumbo',body:'#facc15',stripe:'#1d4ed8',glass:'#1e293b',spd:0.98,fuel:0.86,cap:30,ar:0,hl:0,useSprite:true,tint:{h:48,s:1,l:.92,la:0,stripe:[29,78,216]},desc:'Tangki +30 L dan konsumsi BBM 14% lebih irit.'},
 patroli:{id:'patroli',name:'Patroli Biru',tag:'Klakson Jauh',body:'#2563eb',stripe:'#ffffff',glass:'#0f172a',spd:1.04,fuel:0.98,cap:10,ar:0,hl:1,useSprite:true,tint:{h:221,s:.9,l:.95,la:0,stripe:null},desc:'Klakson otomatis Lv+1 & kecepatan +4% untuk membuka jalan.'}
};
var CAR_UNLOCK={merah:0,sport:150,suv:400,travel:800,patroli:1400};
var walletTotal=0;try{walletTotal=+localStorage.getItem('pr_total')||0}catch(e){}
function carUnlocked(id){return walletTotal>=(CAR_UNLOCK[id]||0)}
function curCar(){var c=CAR_SKINS[cfg.car]||CAR_SKINS.merah;return carUnlocked(c.id)?c:CAR_SKINS.merah}
function cbFor(){return Math.ceil(((curCar().cap||0)+100+25*4)/RATE)}
/*TINT_BEGIN*/
function hsl2rgb(h,s,l){h=((h%360)+360)%360/360;var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;function f(t){if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p}return[Math.round(f(h+1/3)*255),Math.round(f(h)*255),Math.round(f(h-1/3)*255)]}
function tintPixels(d,w,h,sp){
 for(var y=6;y<h-9;y++)for(var x=0;x<w;x++){
  var i=(y*w+x)*4;if(d[i+3]<10)continue;
  var r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=0,hh=0,dl=mx-mn;
  if(dl>0){s=l>.5?dl/(2-mx-mn):dl/(mx+mn);hh=mx===r?((g-b)/dl+(g<b?6:0)):mx===g?((b-r)/dl+2):((r-g)/dl+4);hh*=60}
  var body=s>.35&&(hh<=18||hh>=335)&&l>.12&&l<.85;
  if(body){var c=hsl2rgb(sp.h,Math.min(1,s*sp.s),Math.min(.95,Math.max(.03,l*sp.l+(sp.la||0))));d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}
  else if(sp.stripe&&s<.15&&l>.78){d[i]=sp.stripe[0];d[i+1]=sp.stripe[1];d[i+2]=sp.stripe[2]}
 }
}
/*TINT_END*/
var SKIN_CACHE={};
function skinSprite(car){
 var im=ICONS.player;
 if(!im||!im.complete||!im.naturalWidth)return null;
 if(!car.tint)return im;
 if(car.id in SKIN_CACHE)return SKIN_CACHE[car.id]||null;
 try{
  var cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
  var cx=cv.getContext('2d');cx.drawImage(im,0,0);
  var id=cx.getImageData(0,0,cv.width,cv.height);tintPixels(id.data,cv.width,cv.height,car.tint);cx.putImageData(id,0,0);
  SKIN_CACHE[car.id]=cv;return cv;
 }catch(e){SKIN_CACHE[car.id]=false;return null}
}
function bank(){
 if(!G)return;var d=G.ct-(G.ctB||0);if(d<=0)return;
 var before=walletTotal;walletTotal+=d;G.ctB=G.ct;
 try{localStorage.setItem('pr_total',String(walletTotal))}catch(e){}
 for(var k in CAR_UNLOCK){if(before<CAR_UNLOCK[k]&&walletTotal>=CAR_UNLOCK[k])G.pop.push({x:W/2,y:170,t:'Mobil baru: '+CAR_SKINS[k].name+'! (Garasi)',l:3.5})}
}

