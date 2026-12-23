(function(root){
'use strict';
const WIDTH=1080, HEIGHT=1920;
function loadImage(src){
 if(!src)return Promise.resolve(null);
 return new Promise(resolve=>{
  const img=new Image();
  const finish=value=>{clearTimeout(timer);img.onload=img.onerror=null;resolve(value);};
  const timer=setTimeout(()=>finish(null),2400);
  if(/^https:\/\//.test(src)&&new URL(src).origin!==location.origin)img.crossOrigin='anonymous';
  img.referrerPolicy='no-referrer';
  img.onload=()=>finish(img);img.onerror=()=>finish(null);img.src=src;
 });
}
function fitted(ctx,img,x,y,w,h){
 if(!img)return false;
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 if(!iw||!ih)return false;
 const k=Math.min(w/iw,h/ih);
 ctx.drawImage(img,x+(w-iw*k)/2,y+(h-ih*k)/2,iw*k,ih*k);
 return true;
}
function text(ctx,value,x,y,size,{weight=800,color='#fff',max=930}={}){
 const content=String(value??'');
 ctx.font=weight+' '+size+'px system-ui, sans-serif';
 const measured=ctx.measureText(content).width;
 if(measured>max)ctx.font=weight+' '+Math.max(12,Math.floor(size*max/measured))+'px system-ui, sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(content,x,y,max);
}
function box(ctx,x,y,w,h,fill,stroke){
 ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);}
}
function fallbackPlayer(ctx,x,y,tone){
 ctx.beginPath();ctx.arc(x,y+85,62,0,Math.PI*2);ctx.fillStyle='#111830';ctx.fill();
 ctx.beginPath();ctx.moveTo(x-151,y+361);ctx.lineTo(x-116,y+217);ctx.lineTo(x-53,y+182);ctx.lineTo(x+53,y+182);ctx.lineTo(x+116,y+217);ctx.lineTo(x+151,y+361);ctx.closePath();ctx.fillStyle=tone;ctx.fill();
}
const potInk=['#cd61ff','#35d8fa','#ff75ba','#46e8a6'];
async function renderResult(ctx,model,load){
 const knockout=!!model.stage, final=model.stage==='Final';
 const winnerText=knockout?model.winner+(final?' wins the title':' advances'):'';
 const [mark,organizer,...assets]=await Promise.all([model.mark,model.organizer,...model.players.flatMap(p=>[p.portrait,p.flag?.src,p.logo,p.badge])].map(load));
 const gradient=ctx.createLinearGradient(0,0,WIDTH,HEIGHT);
 gradient.addColorStop(0,'#070e34');gradient.addColorStop(.6,'#111b5c');gradient.addColorStop(1,'#101c50');
 box(ctx,0,0,WIDTH,HEIGHT,gradient);
 const royal=ctx.createRadialGradient(670,655,0,670,655,650);
 royal.addColorStop(0,'#2853efd9');royal.addColorStop(.55,'#2347de75');royal.addColorStop(1,'#2149ec00');
 box(ctx,0,0,WIDTH,HEIGHT,royal);
 box(ctx,0,0,WIDTH,10,'#508cff');
 const waveColors=['#76dbff','#5b93ff','#a779ff','#f984db','#ffaa78','#6de9de'];
 for(let j=0;j<19;j++){
  ctx.beginPath();
  for(let x=0;x<=WIDTH;x+=12){
   const y=1580+j*15+70*Math.sin(x/178+j*.105)+18*Math.sin(x/62+j*.09)+(x-510)/32;
   if(x)ctx.lineTo(x,y);else ctx.moveTo(x,y);
  }
  ctx.strokeStyle=waveColors[Math.floor(j/2)%waveColors.length];ctx.globalAlpha=j%4===3?.33:.23;
  ctx.lineWidth=2;ctx.stroke();
 }
 ctx.globalAlpha=1;
 if(!fitted(ctx,mark,64,38,182,206))text(ctx,'LECL',155,133,40);
 text(ctx,'LECL',369,107,70,{max:209});
 text(ctx,'LABUAN EFOOTBALL',399,170,25,{color:'#c9e8ff',max:280});
 text(ctx,'CHAMPIONS LEAGUE',399,205,25,{color:'#c9e8ff',max:280});
 text(ctx,knockout?'KNOCKOUT':'LEAGUE PHASE',880,104,25,{color:'#83e7ca',max:235});
 text(ctx,knockout?model.stage.toUpperCase():'MATCHDAY '+model.round+'/'+model.rounds,880,164,44,{max:268});
 box(ctx,66,260,948,2,'#415da1');
 text(ctx,knockout?'BEST OF 3':'MATCHDAY '+model.round+' OF '+model.rounds,206,340,31,{color:'#83e7ca',max:280});
 text(ctx,knockout?model.stage.toUpperCase()+' RESULT':'MATCH RESULT',540,440,92,{max:948});
 text(ctx,model.demo?'DEMO RESULT':'FULL TIME',168,564,24,{color:model.demo?'#f8dfa8':'#bfe8fd',max:194});
 text(ctx,knockout?'SERIES WINS':'FINAL SCORE',904,564,24,{color:'#bce4ff',max:210});
 text(ctx,model.score.home,293,678,222,{max:405});
 text(ctx,'–',540,658,104,{color:'#83b8ff',max:110});
 text(ctx,model.score.away,787,678,222,{max:405});
 for(const [i,p] of model.players.entries()){
  const x=i?560:66, [portrait,flag,logo,badge]=assets.slice(i*4,i*4+4), tint=potInk[p.pot-1]||'#83e7ca';
  box(ctx,x,797,454,539,i?'#112b46':'#172c62','#4865a1');
  text(ctx,i?'AWAY':'HOME',x+87,837,27,{color:tint,max:148});
  box(ctx,x+317,815,110,47,tint);
  text(ctx,'POT '+String(p.pot).padStart(2,'0'),x+372,839,24,{color:'#081432',max:105});
  if(!fitted(ctx,flag,x+337,880,70,38)&&p.flag?.label)text(ctx,p.flag.label.replace(/ flag( \(sample\))?$/i,''),x+370,901,22,{color:'#d3e2ff',max:150});
  if(!fitted(ctx,portrait,x+70,903,314,301)){
   ctx.save();ctx.translate(x+227,920);ctx.scale(.72,.72);fallbackPlayer(ctx,0,0,tint);ctx.restore();
  }
  box(ctx,x+26,1218,402,2,'#5067a2');
  fitted(ctx,logo||badge,x+25,1244,67,67);
  text(ctx,p.name,x+256,1279,54,{max:333});
 }
 if(knockout){
 text(ctx,'GAME BREAKDOWN',203,1392,30,{color:'#add4ff',max:274});
 const gameScore=g=>g.home+'–'+g.away;
 for(let i=0;i<3;i++){
  const x=66+i*321,g=model.entries[i];
  box(ctx,x,1431,306,130,'#102961','#4566a4');
  text(ctx,'GAME '+(i+1)+(g?.extraTime?' · AET':''),x+153,1468,24,{color:'#b7d3ff',max:285});
  text(ctx,g?gameScore(g):'Not played',x+153,1522,g?54:33,{max:285});
 }
 box(ctx,66,1591,948,121,'#1c4390','#82b3ff');
 if(model.penalties){
  text(ctx,model.penalties.home,293,1654,78,{max:151});
  text(ctx,'PENALTY SHOOT-OUT',540,1635,32,{color:'#d4e5ff',max:360});
  text(ctx,winnerText,540,1680,26,{color:'#bce9e8',max:346});
  text(ctx,model.penalties.away,787,1654,78,{max:151});
 }else{
  text(ctx,winnerText,540,1652,43,{color:'#e5f5ff',max:775});
 }
 }else{
  box(ctx,66,1431,948,121,'#102961','#4566a4');
  const result=model.score.home===model.score.away?'DRAW':model.players[model.score.home>model.score.away?0:1].name+' wins';
  text(ctx,result,540,1492,46,{color:'#e5f5ff',max:850});
  if(model.details)text(ctx,model.details,540,1615,30,{color:'#d3e2ff',max:910});
  text(ctx,'MATCHDAY '+model.round+' / '+model.rounds,540,1690,26,{color:'#a6c8ff'});
 }
 text(ctx,'ORGANIZER BY',540,1786,25,{max:270});
 if(!fitted(ctx,organizer,386,1810,308,37))text(ctx,'MAIDA ESPORTS',540,1830,36,{max:325});
 text(ctx,model.id,982,1830,24,{color:'#aec5ea',max:55});
}
async function render(canvas,model,imageLoader=loadImage){
 canvas.width=WIDTH;canvas.height=HEIGHT;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Poster canvas unavailable');
 await renderResult(ctx,model,imageLoader);
 return canvas;
}
function filename(model){
 return ['lecl',...(model.stage?[model.stage,model.id]:['matchday',model.round]),...model.players.map(p=>p.name),...(model.demo?['demo']:[])].join('-').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')+'.png';
}
const api={WIDTH,HEIGHT,render,filename};
if(typeof module!=='undefined')module.exports=api;else root.LeclResultPoster=api;
})(globalThis);
