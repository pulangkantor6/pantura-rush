/* Konfigurasi, tata letak, state game (reset), dan fungsi bantu dunia (sx, slope, knock, dll).
   Dimuat sebagai skrip klasik (cakupan global bersama berkas js/ lain); urutan muat ada di index.html. */
/* ---------- KONFIGURASI & TATA LETAK ---------- */
var DEF_LAY={
 sp:{x:150,y:622,s:1.22},
 gas:{x:316,y:578,s:1.25},
 rem:{x:242,y:588,s:1.22},
 horn:{x:316,y:485,s:1.10}
};
var cfg={
 mode:'dyn',
 ctrl:'btn',
 car:'merah',
 sfx:1,
 mus:1,
 q:LOWEND?0:1,
 fl:1,
 gm:'endless',
 rush:{hour:12,diff:1},
 story:{stage:1},
 lay:JSON.parse(JSON.stringify(DEF_LAY))
};
try{
 var sc=JSON.parse(localStorage.getItem('pr_cfg')||'null');
 if(sc){
  for(var kk in sc){
   if(kk==='lay'&&sc.lay){
    for(var lk in DEF_LAY){
     if(sc.lay[lk]){
      cfg.lay[lk]={
       x:sc.lay[lk].x,
       y:sc.lay[lk].y,
       s:cl(sc.lay[lk].s||DEF_LAY[lk].s,0.5,2.0)
      };
     }
    }
   }else{
    cfg[kk]=sc[kk];
   }
  }
 }
}catch(e){}
if(cfg.gm!=='rush'&&cfg.gm!=='story')cfg.gm='endless';
cfg.story=Object.assign({stage:1},cfg.story||{});cfg.story.stage=1;
cfg.rush=Object.assign({hour:12,diff:1},cfg.rush||{});cfg.rush.hour=cl(cfg.rush.hour|0,5,22);cfg.rush.diff=cl(cfg.rush.diff|0,0,2);
function applyQ(){DPR=cfg.q?Math.min(window.devicePixelRatio||1,2):1;C.width=O.width=Math.round(W*DPR);C.height=O.height=Math.round(H*DPR);X.setTransform(DPR,0,0,DPR,0,0);OX.setTransform(DPR,0,0,DPR,0,0)}
applyQ();
function saveCfg(){try{localStorage.setItem('pr_cfg',JSON.stringify(cfg))}catch(e){}PRAudio.setCfg(cfg)}
function resetLayout(){cfg.lay=JSON.parse(JSON.stringify(DEF_LAY));saveCfg();applyControlLayout()}

var pauseState=false;
var layoutEdit=false;

function reset(){
 pauseState=false;layoutEdit=false;PRAudio.siren(false);
 var car=curCar(),initCap=100+(car.cap||0),rush=(cfg.gm==='rush'),story=(cfg.gm==='story'),sd=story?STORY[1]:null;
 G={on:true,gm:(rush?'rush':(story?'story':'endless')),t:0,clock:(rush?cfg.rush.hour:(story?sd.t0:12)),dist:0,bonus:0,speed:200,fuel:(story?Math.round(initCap*sd.fuel):initCap),inv:0,
  px:lx(1),tx:lx(1),slip:0,shake:0,flash:0,
  obs:[],haz:[],cn:[],dec:[],pop:[],rain:[],
  w:0,wTarget:0,wName:'Cerah',wTimer:20,spawn:0.5,hz:1.5,cnT:1.5,dcT:0,coins:0,ct:0,cap:initCap,baseCap:initCap,tl:0,ar:car.ar||0,leak:0,svT:(rush?1e9:(story?24:5)),svN:0,sv:null,auto:0,pause:false,cb:((rush||story)?0:cbFor()),tb:-1,py:480,thr:0,hl:car.hl||0,hs:0,hf:0,pr:0,pw:0,smk:0,dents:[],rg:[],rt:RUSH_TIME,tpen:0,sws:0,nos:0,nosK:0,tfl:0,swT:2.5,nsT:9,it:[],lastTick:99,xg:null,rb:null,wk:null,evT:(rush?rnd(14,22):(story?rnd(14,20):rnd(30,45))),rhold:false,stall:0,sd:sd,sdone:false,rl:null,rlT:(rush?rnd(22,32):(story?rnd(55,80):rnd(40,60))),gates:[],gfs:false,gws:false,glog:[],hw:null,mt:'',cmb:0,cmbT:0,ci:0,ss:0,off:0,pt:[],bend:0,bT:0,bTimer:35,bDur:0,hk:0,cp:0,am:null,amT:(story?16:45)};
 PY=480;
 for(var i=0;i<90;i++)G.rain.push({x:rnd(0,W),y:rnd(0,H),s:rnd(.7,1.3)});
 for(var j=0;j<10;j++)addDecor(rnd(0,H));
}
function addDecor(y){
 var side=Math.random()<.5?-1:1;
 var t=pick(['pohon','pohon','pohon','warung','tiang','tiang']);
 G.dec.push({x:side<0?28:W-28,y:y,t:t,s:side});
}
function dark(h){h=((h%24)+24)%24;if(h>=19||h<5)return 1;if(h>=17)return(h-17)/2;if(h>=5&&h<7)return 1-(h-5)/2;return 0}

function sx(y){return G.bend*120*Math.pow(Math.max(0,(H-y)/H),2)}
function slope(y){return Math.atan(G.bend*240*Math.max(0,H-y)/(H*H))}
function laneFree(o,lane){var x=lx(lane);for(var i=0;i<G.obs.length;i++){var q=G.obs[i];if(q===o||q.fl)continue;if((q.lane==lane||Math.abs(q.x-x)<(q.w+o.w)/2+6)&&Math.abs(q.y-o.y)<(q.h+o.h)/2+40)return false}return true}
function freeLane(o){var c=Math.random()<.5?[-1,1]:[1,-1];for(var i=0;i<2;i++){var nl=o.lane+c[i];if(nl>=0&&nl<N&&laneFree(o,nl))return nl}return -1}
function knock(o,dd,m,silent){
 if(o.fl)return;
 o.fl=1;o.kx=dd*(o.t=='motor'||o.t=='becak'?380:o.t=='bus'||o.t=='truk'?210:300)*m;o.sp=dd*rnd(3,6);o.rot=0;o.v+=120;
 emit(o.x-dd*o.w/2,o.y,8,'255,220,120',180,.4,3,1);o.fx=.18;o.dm=1;G.rg.push({x:o.x,y:o.y,t:.3});emit(o.x,o.y,8,hexRgb(o.c),200,.7,3,0);if(!silent)PRAudio.play('crash',.6);
 if(!silent&&G.cp<=0){G.cp=1.6;G.pop.push({x:o.x+sx(o.y),y:Math.max(o.y,90),t:'Beruntun!',l:1})}
}
function tone(f,d,v){try{var AC=getAC();if(!AC)return;var o=AC.createOscillator(),k=AC.createGain();o.type='sine';o.frequency.value=f;k.gain.setValueAtTime(v,AC.currentTime);k.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(k);k.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
