(() => {
'use strict';
const E=window.LigaEngine, official=window.LIGA_1V1;
const standaloneTv=document.documentElement?.hasAttribute('data-lecl-tv-entry')===true;
const isTvView=()=>cur.page==='tv'||cur.page==='player-info'&&cur.profileBack==='tv';
const slots=Array.from({length:36},(_,i)=>({id:'S'+String(i+1).padStart(2,'0'),pot:Math.floor(i/9)+1,number:i+1}));
const labuanGames=E.schedule(slots);
const games=labuanGames;
const localCrests=new Set(["2603790", "50037", "50043", "50051", "50062", "50064", "50067", "50080", "50107", "50124", "50129", "50136", "50137", "50138", "50149", "52265", "52277", "52280", "52319", "52498", "52682", "52683", "52692", "52707", "52747", "52749", "52758", "52919", "63405", "70691", "75797", "7889", "79946"]);
const isReference=()=>false;
let teams,results,meta,group,ko,isDemo=false;
const demoResults=Object.fromEntries(games.map((m,i)=>{
 const h=Number(m.home.slice(1)),a=Number(m.away.slice(1));
 return [m.id,{home:(h*19+a*7+i*3)%6,away:(h*11+a*13+i*5)%5}];
}));
const demoOrder=slots.map(s=>s.id);
const stageDates=['16–17 & 23–24 February 2027','9–10 & 16–17 March 2027','6–7 & 13–14 April 2027','27–28 April & 4–5 May 2027','5 June 2027 · Madrid'];
function demoKnockout(n,final=false){
 const homeWins=n%2===1, score=(home,away)=>homeWins?{home,away}:{home:away,away:home};
 if(final)return {legs:[score(3,2),score(4,2),{home:2,away:2}],extraTime:{home:0,away:0},penalties:{home:5,away:4}};
 if(n%4===1)return {legs:[score(3,0),score(0,2)]};
 const legs=[score(4,0),score(1,0)];
 if(n%4===2)return {legs:[...legs,score(2,1)]};
 if(n%4===3)return {legs:[...legs,{home:1,away:1}],extraTime:score(1,0)};
 return {legs:[...legs,{home:2,away:2}],extraTime:{home:0,away:0},penalties:score(5,4)};
}
function dataset(){
 teams=slots.map(t=>({...t,name:slotLabelOverride(t)||baseProfileData(t).nickname||official.names[t.id]||drawSlotCode(t)}));
 meta=official.metadata;
 results=isDemo?{...demoResults}:official.results;
 group=E.resolve(teams,games,results,isDemo?demoOrder:official.order);
 if(isDemo){
  for(const stage of ['Play-off','Round of 16','Quarter-finals','Semi-finals','Final']){
   for(const m of E.bracket(group,results).filter(x=>x.stage===stage&&x.home&&x.away)){
    const n=Number(m.id.slice(1))||1;
    results[m.id]={homeId:m.home,awayId:m.away,...demoKnockout(n,stage==='Final')};
   }
  }
 }
 ko=E.bracket(group,results);
}
const nav=document.querySelector('#nav'), main=document.querySelector('#main');
document.addEventListener('error',e=>{if(e.target?.classList?.contains('crest-image'))e.target.parentElement?.classList.add('failed');},true);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const name=id=>esc(teams.find(t=>t.id===id)?.name??id);
const pages=[
 ['home','Home',''],
 ['matches','Competition','M5 4h14v17H5zM8 8h8m-8 4h8m-8 4h5'],
 ['tv','LECL.tv','M3 5h18v13H3zM10 8l5 3.5-5 3.5zM9 21h6'],
 ['fantasy','Fantasy','M9 4L3 7l2 5 3-1v9h8v-9l3 1 2-5-6-3M9 4c0 4 6 4 6 0'],
 ['more','More','M4.5 12h1m6 0h1m6 0h1']
];
const icon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
nav.innerHTML=pages.map(([id,label,p])=>'<button data-view="'+id+'">'+(id==='home'?'<img class="nav-lcl-mark" src="assets/lecl-emblem.webp" width="24" height="24" alt="">':icon(p))+esc(label)+'</button>').join('');
const cur={page:'home',matchmode:'round',matchround:'1',playerteam:'all',playerPot:'all',playerState:'all',playerClub:'all',tableMode:'simple',projectTable:false,bracketRound:0,compDate:'2026-09-10',myPot:'1',myPlayer:'S01',racePlayer:'all'};
const compHeader=(view,title)=>{
 const buttons=[['matches','Fixtures &amp; results'],['table','Table'],['top8','Bracket']].map(([id,label])=>id===view?'<span aria-current="page">'+label+'</span>':'<button type="button" data-view="'+id+'">'+label+'</button>').join('');
 const mode='<button class="header-mode" type="button" data-demo-toggle aria-label="'+(isDemo?'Switch to Labuan competition data':'Switch to demo scores')+'">'+(isDemo?'DEMO':'LABUAN')+'</button>';
 return '<div class="competition-banner"><div class="comp-title-row"><h1>'+title+'</h1>'+mode+'</div><nav class="comp-nav" aria-label="Competition views">'+buttons+'</nav></div>';

};
function select(key,label,options){
 return '<label class="control">'+esc(label)+'<select data-key="'+key+'">'+options.map(([val,display])=>'<option value="'+val+'"'+(cur[key]===val?' selected':'')+'>'+esc(display)+'</option>').join('')+'</select></label>';
}
const heading=(title,sub,control='')=>'<div class="heading"><div><h1>'+title+'</h1><p>'+sub+'</p></div>'+control+'</div>';
const leagueHeroArt='<img class="hero-art hero-lecl-emblem" src="assets/lecl-emblem.webp" width="246" height="300" alt="" decoding="async">';
const heroBoard='<svg class="hero-art slide-art" viewBox="0 0 460 340" aria-hidden="true"><g fill="none" stroke="#ded6e8" stroke-width="2"><rect x="91" y="55" width="278" height="230" rx="18" fill="#292035"/><path d="M92 108h276M110 150h238m-238 42h238m-238 42h238" opacity=".35"/><path d="M115 82h64m92 0h74" stroke="#e8e94f" stroke-width="5" stroke-linecap="round"/></g><g font-family="system-ui,sans-serif" font-weight="850" font-size="25" fill="#fff"><text x="115" y="139">01</text><text x="115" y="181">02</text><text x="115" y="223">03</text><text x="115" y="265">04</text></g><g stroke="#e8e94f" stroke-linecap="round" stroke-width="8"><path d="M183 132h143m-143 42h106m-106 42h80m-80 42h55"/></g></svg>';
const heroBracket='<svg class="hero-art slide-art" viewBox="0 0 460 340" aria-hidden="true"><g fill="none" stroke="#d5cce0" stroke-width="3"><path d="M105 75h63v48h66m-129 48h63v-48m-63 96h63v48h66m-129 48h63v-48m66-144v144m0-72h78" opacity=".78"/></g><g fill="#292035" stroke="#e8e94f" stroke-width="3"><rect x="64" y="54" width="63" height="42" rx="8"/><rect x="64" y="150" width="63" height="42" rx="8"/><rect x="64" y="198" width="63" height="42" rx="8"/><rect x="64" y="294" width="63" height="42" rx="8"/></g><g fill="none" stroke="#e8e94f" stroke-width="6" stroke-linejoin="round"><path d="M314 138h76v28c0 29-14 45-38 45s-38-16-38-45zM351 212v27m-24 0h48M314 149h-19v14c0 14 10 22 23 22m72-36h19v14c0 14-10 22-23 22"/></g></svg>';
const heroSlides=[
 {label:'Labuan Efootball Champions League',tag:'1V1 TOURNAMENT · LABUAN',title:'Labuan Efootball<br>Champions League',desc:'Explore Labuan Efootball Champions League fixtures, results and player profiles.',dest:'matches',action:'View fixtures',art:leagueHeroArt},
 {label:'League phase standings',tag:'LEAGUE PHASE · 1V1',title:'36 players, one league',desc:'Eight matchdays. Follow the standings, points and qualification for the round of 16.',dest:'table',action:'View standings',art:heroBoard},
 {label:'Knockout phase',tag:'KNOCKOUT PHASE',title:'Road to the final',desc:'Follow the play-offs, round of 16 and every stage through to the final.',dest:'top8',action:'View bracket',art:heroBracket}
];
let heroIndex=0, heroPlaying=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===false, heroClock=null, heroTouch=null;
function hero(){
 const slides=heroSlides.map((s,i)=>{
  const t=i===0?'h1':'h2';
  return '<div class="hero hero-slide" role="group" aria-label="Slide '+(i+1)+' of '+heroSlides.length+': '+s.label+'"'+(i!==heroIndex?' hidden':'')+'><div class="hero-copy"><p class="overline">'+s.tag+'</p><'+t+' class="hero-title">'+s.title+'</'+t+'><p>'+s.desc+'</p><button class="btn primary" data-view="'+s.dest+'">'+s.action+'</button></div>'+s.art+'</div>';
 }).join('');
 const tabs=heroSlides.map((s,i)=>'<button type="button" class="hero-dot" data-hero-go="'+i+'" aria-label="'+s.label+'" aria-pressed="'+(heroIndex===i)+'"><span aria-hidden="true"></span></button>').join('');
 return '<section class="hero-carousel" aria-label="Labuan Efootball Champions League highlights" aria-roledescription="carousel"><div class="hero-slides" aria-live="'+(heroPlaying?'off':'polite')+'">'+slides+'</div><div class="hero-bar"><div class="hero-dots" role="group" aria-label="Choose a slide">'+tabs+'</div><div class="hero-nav"><button type="button" data-hero-step="-1" aria-label="Previous slide">‹</button><button type="button" data-hero-step="1" aria-label="Next slide">›</button><button type="button" data-hero-play aria-label="'+(heroPlaying?'Pause slideshow':'Play slideshow')+'">'+(heroPlaying?'Ⅱ':'▶')+'</button></div></div></section>';
}
function changeHero(target){
 const root=main.querySelector('.hero-carousel');
 if(!root?.querySelectorAll)return;
 heroIndex=(target+heroSlides.length)%heroSlides.length;
 root.querySelectorAll('.hero-slide').forEach((el,i)=>{el.hidden=i!==heroIndex;});
 root.querySelectorAll('.hero-dot').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===heroIndex)));
}
function syncHero(){
 if(heroClock!==null){window.clearInterval(heroClock);heroClock=null;}
 if(!heroPlaying||cur.page!=='home')return;
 heroClock=window.setInterval(()=>{
  const root=main.querySelector('.hero-carousel');
  if(root&&!document.hidden&&(!root.matches(':hover')||document.activeElement?.matches('[data-hero-play]'))&&(!root.contains(document.activeElement)||document.activeElement?.matches('[data-hero-play]')))changeHero(heroIndex+1);
 },6500);
}
function home(){
 return homeStrip()+hero()+modeNotice()+highlights()+featuredPlayers();
}
function homeStrip(){
 const next=games.find(m=>!E.valid(results[m.id]));
 const md=next?next.round:Math.max(...games.map(m=>m.round));
 const rows=games.filter(m=>m.round===md).slice(0,6);
 return '<section class="match-strip" aria-label="Matchday scores"><div class="home-section-head"><span><strong>Matchday '+md+'</strong>'+(isDemo?' <span class="strip-demo">DEMO</span>':'')+'</span><button type="button" class="link-btn" data-view="matches" data-matchday="'+md+'">View all matches</button></div><div class="strip-track">'+rows.map(m=>{
  const r=results[m.id], ok=E.valid(r);
  const row=(id,x)=>'<span class="strip-team">'+crest(teams.find(t=>t.id===id),false)+'<span>'+name(id)+'</span><strong>'+(ok?x:'–')+'</strong></span>';
  return '<button class="strip-game" type="button" data-view="matches" data-matchday="'+md+'">'+row(m.home,r?.home)+row(m.away,r?.away)+'<small>'+(ok?'FT':'TBC')+'</small></button>';
 }).join('')+'</div></section>';
}
function highlights(){
 const headlines=[['top8','Road to the final','From the play-offs to the final'],['table','League phase standings','36 players, one table'],['players','Meet the players','Individual player profiles'],['tv','Matchday Moments','Match highlights']];
 return '<section class="block"><div class="home-section-head"><h2>Competition highlights</h2></div><div class="editorial-grid"><button class="feature-story" data-view="grouping"><img class="feature-league-mark" src="assets/lecl-logo.webp" width="600" height="539" alt="LECL: Labuan Efootball Champions League" loading="lazy"><span class="overline">GROUPING</span><strong>Explore the league draw</strong><span>Pick a player and reveal their eight opponents.</span></button><div class="headline-panel"><h3>Headlines</h3>'+headlines.map(([view,title,desc])=>'<button type="button" data-view="'+view+'"><strong>'+title+'</strong><small>'+desc+'</small></button>').join('')+'</div></div></section>';
}
function match(m){
 const s=m.score,fmt=x=>x.home+'–'+x.away;
 let detail=m.legs.map((game,i)=>{
  const extra=i===2?m.extraTime:null;
  const goals={home:(i===1?game.away:game.home)+(extra?.home??0),away:(i===1?game.home:game.away)+(extra?.away??0)};
  return '<small class="knock-line">Game '+(i+1)+' · '+fmt(goals)+(extra?' AET':'')+'</small>';
 }).join('');
 if(!m.winner&&m.legs.length===2)detail+='<small class="knock-line">Game 3 required</small>';
 if(!m.winner&&m.legs.length===3)detail+='<small class="knock-line">'+(m.extraTime?'Penalties pending':'Extra time pending')+'</small>';
 if(m.extraTime)detail+='<div class="winner">Extra time · '+fmt(m.extraTime)+' <small>(included in Game 3)</small></div>';
 if(m.penalties)detail+='<div class="winner">Penalties · '+fmt(m.penalties)+'</div>';
 if(m.winner)detail+='<div class="winner">'+(m.stage==='Final'?'Champion: ':'Advances: ')+name(m.winner)+'</div>';
 return '<article class="match"><div class="overline">'+esc(m.id)+' · Best of 3</div><div class="scoreline">'+bracketDetailIdentity(m.home,m.hLabel)+'<strong>'+(s?s.home:'–')+'</strong>'+bracketDetailIdentity(m.away,m.aLabel)+'<strong>'+(s?s.away:'–')+'</strong></div><small>Game wins'+(s?' · '+fmt(s):' · Not completed')+'</small>'+detail+'</article>';
}
function fixtureLine(m){
 const score=results[m.id], played=E.valid(score), info=meta[m.id]||{};
 const date=/^\d{4}-\d{2}-\d{2}$/.test(info.date??'')?info.date.split('-').reverse().join('/'):(info.date||'');
 const when=[date,info.time].filter(Boolean).map(esc);
 const tag=played?(info.sim?'Simulation':'Full time'):(when.length?'Scheduled':'To be confirmed');
 const status=played?(info.sim?'SIM':'FT'):when.length?'Upcoming':'TBC';
 const row=(id,n,winner,loser)=>{
  const team=teams.find(t=>t.id===id);
  return '<div class="fixture-team'+(loser?' fixture-loser':'')+'"><span class="fixture-name">'+competitionIdentity(team,id)+'</span><strong class="fixture-score'+(winner?' fixture-win':'')+'"'+(winner?' aria-label="'+n+', winner"':'')+'>'+(played?n:'–')+'</strong></div>';
 };
 const tile=isReference()&&played?'<div class="fixture-result-tile" aria-hidden="true">'+crest(teams.find(t=>t.id===m.home))+'<strong>'+score.home+'</strong>'+crest(teams.find(t=>t.id===m.away))+'<strong>'+score.away+'</strong><small>'+status+'</small></div>':'';
 return '<article class="fixture-line" aria-label="Matchday '+m.round+'"><div class="fixture-sides">'+row(m.home,score?.home,played&&score.home>score.away,played&&score.home<score.away)+row(m.away,score?.away,played&&score.away>score.home,played&&score.away<score.home)+'</div><div class="fixture-meta">'+tile+'<strong class="fixture-status" aria-label="'+(played?tag:status==='TBC'?'Schedule to be confirmed':status)+'">'+status+'</strong>'+(when.length?'<small class="fixture-time">'+when.join('<br>')+'</small>':'')+ '<small class="fixture-tag">'+tag+'</small>'+(played?'<button type="button" class="fixture-poster-btn" data-result-poster="'+m.id+'" aria-label="Result poster: '+name(m.home)+' vs '+name(m.away)+'">'+icon('M4 4h16v16H4zM12 7v8m-3-3 3 3 3-3M8 17h8')+'<span>Poster</span></button>':'')+'</div>'+(info.venue?'<small class="fixture-venue">'+esc(info.venue)+'</small>':'')+'</article>';
}
const posterSvg=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
function resultPosterModel(id){
 const fixture=games.find(m=>m.id===id);
 const series=fixture?null:ko.find(m=>m.id===id&&m.winner);
 const match=fixture||series, score=series?.score??results[id];
 if(!match||!E.valid(score))return null;
 const players=[match.home,match.away].map(id=>{
  const p=teams.find(t=>t.id===id);
  if(!p)return null;
  const shape=potGlyphs[p.pot-1][(p.number-1)%2], tint=['#cd61ff','#35d8fa','#ff75ba','#46e8a6'][p.pot-1];
  const badge=posterSvg('<svg viewBox="0 0 50 50"><path d="'+shape+'" fill="none" stroke="'+tint+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  return {id,name:displayNickname(p),pot:p.pot,flag:drawFlag(p),portrait:posterSvg(jersey(p)),logo:playerLogo(profileData(p)),badge};
 });
 if(players.some(p=>!p))return null;
 const info=meta[id]||{};
 const details=[datestr(info.date),info.time,info.venue].filter(Boolean).join(' · ');
 const common={id,players,score,demo:isDemo||!!info.sim,details,mark:'assets/lecl-emblem.webp',organizer:'assets/lecl-organizer-mark.svg'};
 if(!series)return {...common,round:fixture.round,rounds:Math.max(...games.map(m=>m.round))};
 const entries=series.legs.map((g,i)=>({
  home:(i===1?g.away:g.home)+(i===2?series.extraTime?.home??0:0),
  away:(i===1?g.home:g.away)+(i===2?series.extraTime?.away??0:0),
  extraTime:i===2&&!!series.extraTime
 }));
 return {...common,stage:series.stage,entries,penalties:series.penalties,winner:players.find(p=>p.id===series.winner)?.name,organizer:'assets/lecl-organizer-mark.svg'};
}
async function openResultPoster(trigger){
 const model=resultPosterModel(trigger.dataset.resultPoster), poster=globalThis.LeclResultPoster;
 if(!model||!poster||main.querySelector('.result-poster-dialog'))return;
 main.insertAdjacentHTML('beforeend','<dialog class="result-poster-dialog" aria-labelledby="result-poster-title"><div class="result-poster-head"><h2 id="result-poster-title">Result poster</h2><form method="dialog"><button type="submit" class="btn" autofocus>Close</button></form></div><div class="result-poster-preview"><canvas aria-label="'+esc(model.players[0].name+' '+model.score.home+'–'+model.score.away+' '+model.players[1].name+(model.demo?' · Demo result':''))+'" hidden></canvas></div><p role="status" class="result-poster-note">Preparing PNG…</p><div class="result-poster-actions"><span>1080 × 1920 · 9:16</span><a class="btn primary result-poster-download" hidden>Download PNG</a></div></dialog>');
 const dialog=main.querySelector('.result-poster-dialog');
 const canvas=dialog.querySelector('canvas'), note=dialog.querySelector('[role="status"]'), link=dialog.querySelector('.result-poster-download');
 let url;
 dialog.addEventListener('close',()=>{
  // Allow a download that was just clicked to finish before releasing its URL.
  if(url)setTimeout(()=>URL.revokeObjectURL(url),60000);
  dialog.remove();trigger.focus({preventScroll:true});
 },{once:true});
 dialog.showModal();
 try{
  await poster.render(canvas,model);
  if(!dialog.open)return;
  const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!dialog.open)return;
  if(!png)throw new Error('PNG unavailable');
  url=URL.createObjectURL(png);link.href=url;link.download=poster.filename(model);
  canvas.hidden=false;note.textContent=model.demo?'Demo result · simulated score':'';link.hidden=false;
 }catch{if(dialog.open)note.textContent='Could not prepare the poster. Close and try again.';}
}
const datestr=(iso,style)=>{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||''))return '';
 const d=new Date(iso+'T00:00:00Z');
 if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==iso)return '';
 const options=style==='short'?{weekday:'short',day:'numeric',month:'short'}:{weekday:'long',day:'numeric',month:'long',year:'numeric'};
 return new Intl.DateTimeFormat('en-GB',{...options,timeZone:'UTC'}).format(d);
};
function knockoutFixtures(stage){
 const fixtures=ko.filter(m=>m.stage===stage);
 return '<section class="comp-day"><h2>'+stage+'</h2><div class="fixture-list knockout-fixture-list"><h3>'+(isDemo?'Demo results':'Knockout phase')+' · '+stage+' · Best of 3</h3>'+fixtures.map(m=>{
  const info=meta[m.id]||{}, date=[datestr(info.date,'short'),info.time].filter(Boolean).map(esc).join(' · ');
  const status=m.winner?'Complete':m.legs.length?(m.legs.length===2?'Game 3 required':m.legs.length===1?'Awaiting next game':'Decider pending'):!m.home||!m.away?'Awaiting qualification':'Upcoming';
  const time=date||(!m.winner&&!m.legs.length?'Date &amp; time TBC':'');
  const poster=m.winner?'<button type="button" class="fixture-poster-btn" data-result-poster="'+m.id+'" aria-label="Result poster: '+name(m.home)+' vs '+name(m.away)+'">Poster</button>':'';
  return '<div class="knockout-fixture" data-ko-fixture="'+m.id+'">'+bracketCard(m)+'<div class="knockout-fixture-meta"><strong>'+m.id+' · '+status+'</strong>'+(time?'<small>'+time+'</small>':'')+poster+'</div></div>';
 }).join('')+'</div></section>';
}
function matches(){
 const rounds=[...new Set(games.map(m=>m.round))];
 const selected=cur.matchmode==='all'?'all':cur.matchround;
 const useDate=isReference()&&!!cur.compDate;
 const rows=games.filter(m=>useDate?m.date===cur.compDate:selected==='all'||String(m.round)===selected);
 const dayOf=r=>{
  const list=games.filter(m=>m.round===r), days=new Set(list.map(m=>meta[m.id]?.date));
  return days.size===1?[...days][0]:'';
 };
 const filters=[['all','All matchdays'],...rounds.map(r=>[String(r),datestr(dayOf(r),'short')||'Matchday '+r]),...knockoutKeys.map((key,i)=>[key,stages[i]])];
 const stage=stages[knockoutKeys.indexOf(selected)];
 const roundToolbar='<div class="match-pills comp-pills" role="group" aria-label="Select a matchday or knockout round">'+filters.map(([v,label])=>{
  const ko=knockoutKeys.includes(v);
  const accessible=ko||v==='all'?label:'Matchday '+v+(label==='Matchday '+v?'':', '+label);
  return '<button type="button"'+(v===knockoutKeys[0]?' class="fixtures-knockout-start"':'')+' data-match-filter="'+v+'" aria-label="'+esc(accessible)+'" aria-pressed="'+(selected===v)+'">'+esc(label)+'</button>';
 }).join('')+'</div>';
 const toolbar=isReference()?'<div class="match-pills comp-pills" role="group" aria-label="Select a fixture date">'+[['all','All'],...[...new Set(games.map(m=>m.date))].map(d=>[d,datestr(d,'short')])].map(([id,label])=>'<button type="button" data-comp-date="'+id+'" aria-pressed="'+(id==='all'?!useDate:id===cur.compDate)+'">'+esc(label)+'</button>').join('')+'</div>':roundToolbar;
 const sourceNote=isReference()?'<p class="comp-ref-note"><a href="'+window.LCL_REFERENCE.source+'" target="_blank" rel="noopener">UEFA reference</a> · MYT · Matchdays 1–6: recorded results. Matchday 7 onwards: simulation. <a href="https://github.com/luukhopman/football-logos">Club crests</a> · <a href="https://www.footylogos.com/logos/sabah-fk">Sabah crest</a>.</p>':'';
 const buckets=new Map();
 for(const m of rows){
  const date=meta[m.id]?.date, key=m.round+'@'+(datestr(date)?date:'');
  if(!buckets.has(key))buckets.set(key,{round:m.round,date,rows:[]});
  buckets.get(key).rows.push(m);
 }
 const content=[...buckets.values()].map(b=>{
  const title=datestr(b.date)||'Matchday '+b.round+' / '+rounds.length;
  const sort=b.rows.slice().sort((a,b)=>(meta[a.id]?.time||'99:99').localeCompare(meta[b.id]?.time||'99:99'));
  return '<section class="comp-day"><h2>'+esc(title)+'</h2><div class="fixture-list"><h3>League phase · Matchday '+b.round+'</h3>'+sort.map(m=>fixtureLine(m)).join('')+'</div></section>';
 }).join('');
 return '<div class="matches-page competition-page">'+compHeader('matches','Competition')+toolbar+(stage?knockoutFixtures(stage):content)+sourceNote+'</div>';
}
function crest(t,showFlag=true){
 if(t?.pot&&/^S\d{2}$/.test(t.id))return '<span class="stand-crest roster-crest pot-'+t.pot+'">'+drawMark(t,showFlag)+'</span>';
 const label=esc(t.crestId?t.name.replace(/[^\p{L}]/gu,'').slice(0,3).toUpperCase():t.id), file=/^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|png|webp|jpe?g)$/i.test(t.logo||'')?esc(t.logo):null;
 const remote=(t.crestId&&/^\d+$/.test(t.crestId)?(localCrests.has(t.crestId)?'assets/uefa/'+t.crestId+'.png':t.crestId==='2609356'?'https://assets.footylogos.com/logos/sabah-fk/sabah-fk-logo-footylogos.svg':'https://img.uefa.com/imgml/TP/teams/logos/140x140/'+t.crestId+'.png'):null);
 const shape='<path d="M5 4h22v12c0 6-5 10-11 13C10 26 5 22 5 16z" fill="#9a125f"/><path d="M7 7h18v3H7z" fill="#ff65bf"/><text x="16" y="20" fill="#fff" font-size="9" font-weight="800" text-anchor="middle">'+label+'</text>';
 if(remote)return '<span class="stand-crest crest-stack" aria-hidden="true"><svg class="crest-fallback" viewBox="0 0 32 32">'+shape+'</svg><img class="crest-image" src="'+esc(remote)+'" width="26" height="26" referrerpolicy="no-referrer" alt=""></span>';
 return file?'<img class="stand-crest" src="'+file+'" width="26" height="26" alt="">':'<svg class="stand-crest" viewBox="0 0 32 32" aria-hidden="true">'+shape+'</svg>';

}
function rankMoves(rows=group.rows,scores=results){
 const last=Math.max(0,...games.filter(m=>E.valid(scores[m.id])).map(m=>m.round));
 if(last<2||games.some(m=>m.round<=last&&!E.valid(scores[m.id])))return null;
 const before=E.resolve(teams,games.filter(m=>m.round<last),scores).rows;
 return Object.fromEntries(rows.map((t,i)=>[t.id,before.findIndex(r=>r.id===t.id)-i]));
}
function movement(delta){
 if(!delta)return '<span class="rank-flat" aria-label="'+(delta===0?'Position unchanged':'No previous ranking')+'">–</span>';
 const label=(delta>0?'Up ':'Down ')+Math.abs(delta)+' places';
 return '<span class="rank-move '+(delta>0?'rank-up':'rank-down')+'" title="'+label+'" aria-label="'+label+'">'+(delta>0?'↑':'↓')+Math.abs(delta)+'</span>';
}
function tableFor(rows,ranked=true,confirmed=false,moves=null){
 const cols=[['PTS','pts','League points'],['P','p','Played'],['W', 'w','Win'],['L', 'l','Loss'],['D', 'd','Draw'],['GF', 'gf','Goals'],['GA', 'ga','Goals against'],['GD', 'gd','Goal difference']];
 return '<div class="table-wrap"><table class="stand-table group-stand"><thead><tr><th scope="col">#</th><th scope="col">Player</th>'+cols.map(([label,key,long])=>'<th scope="col" class="stat-'+key+'" title="'+long+'">'+label+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>{
  const zone=i<8?'direct':i<24?'playoff':'out';
  return '<tr class="zone-'+zone+'"><td><span class="rank-cell">'+(i+1)+(ranked?movement(moves?.[r.id]):'')+'</span></td><td><span class="stand-team">'+crest(r)+'<span>'+esc(r.name)+'</span>'+(confirmed&&i<24?' <span class="badge">'+(i<8?'Round of 16':'Play-off')+'</span>':'')+'</span></td>'+cols.map(([,key])=>'<td class="stat-'+key+'">'+r[key]+'</td>').join('')+'</tr>';
 }).join('')+'</tbody></table></div>';
}
const zoneLabels=['Straight to the round of 16','Knockout play-offs · Seeded','Knockout play-offs · Unseeded','Eliminated'];
const formFor=(id,scores,limit)=>games.filter(m=>(m.home===id||m.away===id)&&E.valid(scores[m.id])).slice(-limit).map(m=>{
 const s=scores[m.id],d=(m.home===id?1:-1)*(s.home-s.away);
 return d>0?['W','Win','win']:d<0?['L','Loss','lose']:['D','Draw','draw'];
});
const statsCols={
 p:['P','Played'],w:['W','Wins'],d:['D','Draws'],l:['L','Losses'],gd:['+/−','Goal difference'],
 gf:['GS','Goals scored'],ga:['GA','Goals against'],form:['FORM','Recent form'],pts:['PTS','Points'],
 ag:['AG','Away goals'],aw:['AW','Away wins'],op:['PO','Opponents’ points'],ogd:['GDO','Opponents’ goal difference'],
 ogf:['GSO','Opponents’ goals scored'],dp:['DP','Disciplinary points'],cc:['CC','Club coefficient']
};
const tieKeys=['pts','gd','gf','ag','w','aw','op','ogd','ogf','dp','cc'];
const visibleTieKeys=tieKeys.filter(key=>!['ogd','ogf','dp','cc'].includes(key));
function decidingKey(rows,i){
 const row=rows[i], peers=[rows[i-1],rows[i+1]].filter(x=>x?.pts===row.pts);
 if(!peers.length)return 'pts';
 let count=0;
 for(const peer of peers){
  const differs=tieKeys.findIndex(k=>Number.isFinite(peer[k])&&Number.isFinite(row[k])&&peer[k]!==row[k]);
  if(differs<0)return null;
  count=Math.max(count,differs);
 }
 return tieKeys[count];
}
function competitionTable(mode,rows,scores){
 const simple=mode==='simple', full=mode==='full', ties=mode==='ties', moves=rankMoves(rows,scores);
 const keys=simple?['p','gd','pts','form']:full?['p','w','d','l','gd','gf','ga','form','pts']:visibleTieKeys;
 const counts=2+keys.length;
 return '<div class="comp-table-scroll'+(!simple?' comp-table-swipe':'')+'" tabindex="0" role="region" aria-label="'+(ties?'Tiebreakers':full?'Full standings':'Simplified standings')+'"><table class="comp-stand comp-'+mode+'"><colgroup><col class="col-rank"><col class="col-player">'+keys.map(k=>'<col class="col-'+k+'">').join('')+'</colgroup><thead><tr><th scope="col" class="comp-rank">#</th><th scope="col" class="comp-player">Player</th>'+keys.map(key=>'<th scope="col" class="comp-num col-'+key+(full&&key==='pts'?' comp-sticky-points':'')+'" title="'+statsCols[key][1]+'">'+statsCols[key][0]+'</th>').join('')+'</tr></thead>'+[[0,8],[8,16],[16,24],[24,36]].map(([start,end],z)=>{
  return '<tbody class="comp-zone comp-zone-'+z+'"><tr class="zone-label"><th scope="rowgroup" colspan="'+counts+'"><span>'+zoneLabels[z]+'</span></th></tr>'+rows.slice(start,end).map((r,i)=>{
   const form=formFor(r.id,scores,full?5:3), keyOfTie=ties?decidingKey(rows,start+i):null;
   return '<tr class="comp-rank-row"><td class="comp-rank">'+(!simple?'<span class="comp-rank-group">':'')+'<span>'+(start+i+1)+'</span>'+movement(moves?.[r.id])+(!simple?competitionEmblems(r)+'</span>':'')+'</td><th scope="row" class="comp-player"><span class="stand-team">'+competitionIdentity(r,r.id,simple)+'</span></th>'+keys.map(key=>{
    if(key==='form')return '<td class="comp-form"><div class="form-dots">'+(form.length?form.map(([char,label,status],n)=>'<span class="form-dot form-'+status+(n===form.length-1?' form-latest':'')+'" aria-label="'+label+'" title="'+label+'">'+char+'</span>').join(''):'<span class="muted">–</span>')+'</div></td>';
    const value=(key==='gd'&&r[key]>0?'+':'')+(r[key]??'—');
    return '<td class="comp-num col-'+key+(key==='pts'?' comp-points':'')+(full&&key==='pts'?' comp-sticky-points':'')+'">'+(key===keyOfTie?'<span class="tie-decisive" title="Deciding criterion: '+statsCols[key][1]+'">'+value+'</span>':value)+'</td>';
   }).join('')+'</tr>';
  }).join('')+'</tbody>';
 }).join('')+'</table></div>';
}
function table(){
 const mode=cur.tableMode, isRef=isReference(), projected=isRef&&cur.projectTable;
 const scores=isRef&&!projected?Object.fromEntries(games.filter(m=>m.round<=6).map(m=>[m.id,results[m.id]])):results;
 const rows=isRef&&!projected?E.resolve(teams,games,scores).rows:group.rows;
 const segments=[['simple','Simplified'],['full','Full'],['ties','Tiebreakers']];
 const nav='<div class="comp-segments" role="group" aria-label="Standings view">'+segments.map(([id,label])=>'<button type="button" data-table-mode="'+id+'" aria-pressed="'+(mode===id)+'">'+label+'</button>').join('')+'</div>';
 const glossary='<details class="tie-panel tie-key"><summary>How standings are determined</summary><p>Highlighted values show a visible criterion that separates players who are level. Some ranking criteria are not shown.</p><dl>'+visibleTieKeys.map(k=>'<div><dt>'+statsCols[k][0]+'</dt><dd>'+statsCols[k][1]+'</dd></div>').join('')+'</dl></details>';
 const note=isRef?'<p class="comp-ref-note">'+(projected?'Projected standings include simulated Matchdays 7 and 8.':'Reference standings · after Matchday 6')+'</p>':'';
 const cta=isRef?'<button class="btn primary" data-table-project aria-pressed="'+projected+'">'+(projected?'Back to Matchday 6':'Simulate results')+'</button>':'<button class="btn primary" data-view="simulator">Simulate results</button>';
 return '<div class="competition-page tournament-stage comp-standings-page">'+compHeader('table','Competition')+nav+note+(mode!=='simple'?'<p class="comp-swipe-hint">Swipe to see all columns</p>':'')+competitionTable(mode,rows,scores)+(mode==='ties'?glossary:'<p class="comp-form-legend">Form: last '+(mode==='full'?'five':'three')+' matches · W Win · D Draw · L Loss</p>')+'<div class="comp-sim-cta">'+cta+'</div></div>';
}
function stats(){
 return '<div class="tournament-stage">'+heading('Stats','Player statistics for the league phase only. Knockout matches are not included.')+tableFor(group.rows,false)+'</div>';
}
const baseProfileData=p=>official.profiles?.[p.id]||{};
function profileData(p){
 const base=baseProfileData(p), edited=slotEdit(p), flag=flagGraphic(getSlotFlag(p));
 return {...base,nickname:slotLabelOverride(p)||base.nickname,teamName:Object.hasOwn(edited,'teamName')?String(edited.teamName||'').trim().slice(0,64):base.teamName,teamLogo:safeLogoLink(edited.logo)||localProfileAsset(base.teamLogo),stateFlag:flag?.src||'',stateName:flag?.label||''};
}
const displayNickname=p=>String(profileData(p).nickname||p.name);
const playerLogo=info=>localProfileAsset(info.teamLogo)||safeLogoLink(info.teamLogo);
function playerMarks(p,showFlag=true){
 return '<span class="roster-player-mark pot-'+p.pot+'">'+drawMark(p,showFlag)+'</span>';
}
function playerInlineFlag(p){
 const flag=drawFlag(p);
 return flag?'<img class="draw-flag roster-inline-flag'+(flag.sample?' draw-sample-flag':'')+'" src="'+esc(flag.src)+'" width="20" height="20" loading="lazy" referrerpolicy="no-referrer" alt="'+esc(flag.label)+'" title="'+esc(flag.label)+'">':'';
}
function competitionEmblems(player){
 if(!player)return '<span class="tree-slot-icon" aria-hidden="true">◇</span>';
 const flag=player.pot?playerInlineFlag(player):'';
 return '<span class="comp-emblems">'+flag+crest(player,false)+'</span>';
}
function competitionIdentity(player,fallback,includeEmblems=true){
 return '<span class="comp-identity">'+(includeEmblems?competitionEmblems(player):'')+'<span class="comp-identity-name">'+esc(player?.name??fallback)+'</span></span>';
}
function bracketDetailIdentity(id,label){
 const player=teams.find(t=>t.id===id);
 return '<span class="bracket-detail-identity">'+competitionIdentity(player,label)+'</span>';
}
const localProfileAsset=value=>typeof value==='string'&&/^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|png|webp|jpe?g)$/i.test(value)?value:'';
function playerHeader(p){
 const info=profileData(p);
 const team=info.teamName||'—',nickname=displayNickname(p),full=info.fullName||official.names[p.id]||'—';
 const fixtures='<button type="button" class="btn pinfo-fixtures-link" data-view="my-fixtures/'+p.id+'">'+icon('M5 5h14v15H5zM8 3v4m8-4v4M5 10h14m-10 4h2m2 0h2')+'<span>My Fixtures</span></button>';
 return '<div class="pinfo-header-row"><div class="pinfo-heading-line">'+playerMarks(p,false)+'<h1>'+esc(nickname)+playerInlineFlag(p)+'</h1></div>'+fixtures+'</div><p class="pinfo-full-name">'+esc(full)+'</p><p class="pinfo-team-name">'+esc(team)+'</p>';
}
function demoPlayerLogs(){
 const logs={};
 const add=(key,h,a,minutes)=>{
  logs[key]=Object.fromEntries([h,a].map((id,i)=>{
   const sample=Number(id.slice(1))*11+Number(key.replace(/\D/g,''))+i*3;
   return [id,{minutes,yellow:sample%5===0?1:0,red:sample%31===0?1:0}];
  }));
 };
 for(const m of games)if(E.valid(results[m.id]))add(m.id,m.home,m.away,90);
 for(const m of ko){
  const s=results[m.id];
  if(!m.home||!m.away||s?.homeId!==m.home||s?.awayId!==m.away)continue;
  const played=m.legs;
  played.forEach((score,i)=>{if(E.valid(score))add(m.id+'-'+(i+1),i===1?m.away:m.home,i===1?m.home:m.away,m.extraTime&&i===played.length-1?120:90);});
 }
 return logs;
}
const nb=p=>Number.isSafeInteger(profileData(p).shirtNumber)&&profileData(p).shirtNumber>=0?profileData(p).shirtNumber:p.number;
const playerLink=(p,label,cls='')=>'<button type="button" class="'+cls+'" data-view="player/'+p.id+'" aria-label="View Player Info for '+esc(displayNickname(p))+'">'+label+'</button>';
function jersey(p){
 const short=esc(displayNickname(p).toUpperCase().slice(0,18));
 const [shirt,trim]=[['#233bac','#29d8ef'],['#55258d','#e9a0ff'],['#106c75','#5cf1cc'],['#334a7c','#9fb6ff']][p.pot-1];
 return `<svg class="player-portrait" viewBox="0 0 270 249" role="img" aria-label="Jersey ${short}, slot ${nb(p)}"><path d="M34 245q10-74 36-96 15-13 39-26l4-25h45l4 25q35 16 48 32 20 29 30 90Z" fill="${shirt}"/><path d="M34 226q27 11 48 5l8-62m148 57q-24 12-48 5l-10-62M109 123l27 27 26-27" fill="none" stroke="${trim}" stroke-width="5"/><path d="M110 121l5-22c-12-12-18-26-18-48 0-24 17-40 38-40s38 16 38 40c0 23-6 38-18 48l7 22-26 25Z" fill="#101c45"/><text x="135" y="202" fill="white" text-anchor="middle" font-size="11" font-weight="800">${nb(p)} · ${short}</text></svg>`;
}
function playerCard(p){
 const row=group.rows.find(r=>r.id===p.id);
 return '<article class="player-card">'+(isDemo?'<span class="demo-tag">DEMO</span>':'')+jersey(p)+'<div class="player-capt"><strong class="player-nr">'+nb(p)+'</strong><div class="player-caption"><h3 class="roster-card-name">'+playerMarks(p,false)+playerLink(p,esc(displayNickname(p))+playerInlineFlag(p),'player-open')+'</h3><small>Pot '+p.pot+' · '+row.p+' played · '+row.pts+' points</small></div></div></article>';
}
const rosterFilterKeys=['playerteam','playerPot','playerState','playerClub'];
function rosterState(p){
 const {country,region}=getSlotFlag(p);
 if(country==='MY'&&region)return region;
 return drawFlag(p)?.sample?sampleRegions[(p.number-1)%sampleRegions.length]:'none';
}
const rosterTeamKey=name=>name?'team:'+name.toLocaleLowerCase('en'):'none';
function playerPage(){
 const roster=teams.map(p=>{const team=profileData(p).teamName?.trim()||'';return {p,state:rosterState(p),team,club:rosterTeamKey(team)};});
 const clubs=new Map(roster.filter(r=>r.team).map(r=>[r.club,r.team]));
 if(cur.playerClub!=='all'&&cur.playerClub!=='none'&&!clubs.has(cur.playerClub))cur.playerClub='all';
 const options=[['all','All teams'],...[...clubs].sort((a,b)=>a[1].localeCompare(b[1])),['none','No team']];
 const controls='<div class="roster-filter-panel"><strong>Filter by</strong><div class="roster-filter-options">'+
 select('playerteam','Player',[['all','All players'],...roster.map(({p})=>[p.id,displayNickname(p)])])+
 select('playerPot','Pot',[['all','All pots'],...drawPots.map(n=>[String(n),'Pot '+n])])+
 select('playerState','State or territory',[['all','All states / territories'],...malaysiaRegions,['none','No state selected']])+
 select('playerClub','Team',options)+'</div></div>';
 const matches=roster.filter(({p,state,club})=>(cur.playerteam==='all'||p.id===cur.playerteam)&&(cur.playerPot==='all'||String(p.pot)===cur.playerPot)&&(cur.playerState==='all'||state===cur.playerState)&&(cur.playerClub==='all'||club===cur.playerClub));
 const info='<div class="roster-filter-summary"><span role="status">'+matches.length+' of '+teams.length+' players</span>'+(rosterFilterKeys.some(k=>cur[k]!=='all')?'<button type="button" class="link-btn" data-roster-clear>Clear filters</button>':'')+'</div>';
 return heading('Players','The same 36 players used in Participant Selection.')+'<button class="btn roster-grouping-link" type="button" data-view="grouping">Participant Selection</button>'+controls+info+(matches.length?'<div class="player-grid">'+matches.map(({p})=>playerCard(p)).join('')+'</div>':'<p class="box">No players match these filters.</p>');
}
function profileRadar(totals,logs){
 const axes=[['games','MP','Matches Played'],['goals','G','Goals'],['conceded','GC','Goals Conceded'],['yellow','YC','Yellow Cards'],['red','RC','Red Cards']];
 const records=teams.map(t=>E.playerTotals(t.id,games,results,ko,logs));
 const highest=axes.map(([key])=>Math.max(1,...records.map(r=>r[key]??0)));
 const pos=(i,r)=>{const a=2*Math.PI*i/axes.length-Math.PI/2;return [110+Math.cos(a)*r,81+Math.sin(a)*r].map(n=>n.toFixed(2));};
 const polygon=r=>axes.map((_,i)=>pos(i,r).join(',')).join(' ');
 const grids=[50,33,17].map(r=>'<polygon class="pinfo-radar-grid" points="'+polygon(r)+'"/>').join('');
 const spokes=axes.map((_,i)=>{const [x,y]=pos(i,50);return '<path class="pinfo-radar-grid" d="M110 81L'+x+' '+y+'"/>';}).join('');
 const points=axes.map(([key],i)=>!totals.games||totals[key]==null?null:pos(i,50*totals[key]/highest[i]));
 const fill=points.every(Boolean)?'<polygon class="pinfo-radar-data" points="'+points.map(p=>p.join(',')).join(' ')+'"/>':'';
 const dots=points.map(p=>p?'<circle class="pinfo-radar-dot" cx="'+p[0]+'" cy="'+p[1]+'" r="2.6"/>':'').join('');
 const labels=axes.map(([key,short],i)=>{const [x,y]=pos(i,64);const anchor=i===0||i*2===axes.length?'middle':i*2<axes.length?'start':'end';return '<text class="pinfo-radar-label" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" dominant-baseline="central">'+short+' '+esc(totals[key]??'—')+'</text>';}).join('');
 const desc=axes.map(([key,,label])=>label+': '+(totals[key]??'not recorded')).join(', ');
 return '<figure class="pinfo-radar"><svg viewBox="0 0 220 158" role="img" aria-label="'+esc(desc)+'">'+grids+spokes+fill+dots+labels+'</svg><figcaption>'+(points.some(Boolean)?(isDemo?'Demo match totals':'Recorded match totals'):'No match totals recorded')+'</figcaption><small>Each axis scales to the highest recorded total.</small></figure>';
}
const pinfoTabs=[['goals','Goals'],['cards','Cards'],['results','Match Results']];
function playerMatchDetails(p,logs){
 const tab=cur.profileTab||'goals', label=pinfoTabs.find(([id])=>id===tab)[1];
 const tabs=pinfoTabs.map(([id,title])=>'<button type="button" role="tab" id="pinfo-tab-'+id+'" aria-selected="'+(tab===id)+'" aria-controls="pinfo-history-panel" tabindex="'+(tab===id?0:-1)+'" data-profile-tab="'+id+'">'+title+'</button>').join('');
 const history=E.playerMatchLog(p.id,games,results,ko,logs).reverse();
 const details=tab==='goals'?['Scored','Conceded']:tab==='cards'?['Yellow','Red']:['Score','Result'];
 const metric=(value)=>value??'—';
 const rows=history.map(m=>{
  const o=teams.find(t=>t.id===m.opponent), opponent=o?displayNickname(o):m.opponent;
  const context=m.stage?m.stage+(m.leg?(m.bestOfThree?' · Game ':' · Leg ')+m.leg:''):'Matchday '+m.round;
  const key=m.goals>m.conceded?'win':m.goals<m.conceded?'loss':'draw';
  const score=m.goals+'–'+m.conceded;
  const cells=tab==='goals'?'<td>'+m.goals+'</td><td>'+m.conceded+'</td>':tab==='cards'?'<td><span class="pinfo-card-mark yellow" aria-hidden="true"></span>'+metric(m.yellow)+'</td><td><span class="pinfo-card-mark red" aria-hidden="true"></span>'+metric(m.red)+'</td>':'<td>'+score+(m.extraTime?'<small>AET</small>':'')+'</td><td><span class="pinfo-outcome '+key+'">'+({win:'Win',loss:'Loss',draw:'Draw'})[key]+'</span>'+(m.penalties?'<small>Pens '+m.penalties.join('–')+'</small>':'')+'</td>';
  return '<tr><th scope="row"><span>'+esc(opponent)+'</span><small>'+esc(context)+'</small></th>'+cells+'</tr>';
 }).join('');
 const intro=tab==='goals'?'Goals scored and conceded per match. Shoot-outs are excluded.':tab==='cards'?'Yellow and red cards per match. A dash means no record.':'Scores are shown with this player’s goals first. Results are per match or leg.';
 return '<section class="pinfo-history" aria-label="Player match statistics"><div class="pinfo-history-tabs" role="tablist" aria-label="Player match statistics">'+tabs+'</div><div class="pinfo-history-body" id="pinfo-history-panel" role="tabpanel" aria-labelledby="pinfo-tab-'+tab+'" tabindex="0"><p>'+esc(intro)+'</p>'+(history.length?'<table aria-label="'+label+' by opponent"><thead><tr><th scope="col">Opponent</th><th scope="col">'+details[0]+'</th><th scope="col">'+details[1]+'</th></tr></thead><tbody>'+rows+'</tbody></table>':'<p class="pinfo-history-empty">No completed matches recorded.</p>')+'</div></section>';
}
function setProfileTab(tab){
 if(!pinfoTabs.some(([name])=>name===tab))return;
 cur.profileTab=tab;render();main.querySelector('[data-profile-tab="'+tab+'"]')?.focus({preventScroll:true});
}
function playerInfo(){
 const p=teams.find(t=>t.id===cur.profileId);
 if(!p)return playerPage();
 const logs=isDemo?demoPlayerLogs():official.playerMatchStats;
 const totals=E.playerTotals(p.id,games,results,ko,logs);
 const foot=Object.hasOwn({left:1,right:1,both:1},profileData(p).dominantFoot)?{left:'Left',right:'Right',both:'Both'}[profileData(p).dominantFoot]:'—';
 const back=['top-scorer','grouping','tv'].includes(cur.profileBack)?cur.profileBack:'players';
 const metric=(label,key,path)=>'<div class="pinfo-metric" data-player-stat="'+key+'">'+icon(path)+'<div><dt>'+label+'</dt><dd>'+esc(totals[key]??'—')+'</dd></div></div>';
 const performance=[
  ['Matches Played','games','M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 15h8'],
  ['Goals','goals','M3 7h18v12H3zM8 7v12m8-12v12M3 13h18'],
  ['Goals Conceded','conceded','M3 7h18v12H3zM7 15l4-4 3 3 4-4']
 ].map(x=>metric(...x)).join('');
 const cards=[['Yellow Cards','yellow'],['Red Cards','red']].map(([label,key])=>metric(label,key,'M7 4h10v16H7z')).join('');
 const backLabel=back==='top-scorer'?'Top Scorer':back==='tv'?'Featured Players':'Players';
 const footPath='M9 3C6 2 3 4 3 7c0 2 1 4 2 6l3 7c1 2 3 2 4 1s1-3 0-5l-2-5c0-3 2-6-1-8Z';
 const footIcon='<svg viewBox="0 0 32 24" aria-hidden="true"><path class="'+(foot==='Left'||foot==='Both'?'dominant':'')+'" d="'+footPath+'"/><path class="'+(foot==='Right'||foot==='Both'?'dominant':'')+'" d="'+footPath+'" transform="translate(32) scale(-1 1)"/></svg>';
 return '<section class="pinfo-page"><div class="pinfo-toolbar"><button type="button" class="scorer-back pinfo-back" data-view="'+back+'" aria-label="Back to '+backLabel+'">'+icon('M15 5l-7 7 7 7')+'<span>'+backLabel+'</span></button>'+moreMode()+'</div><div class="pinfo-layout"><div class="pinfo-portrait">'+jersey(p)+'</div><div class="pinfo-copy"><div class="pinfo-intro"><p class="overline">LABUAN EFOOTBALL CHAMPIONS LEAGUE · 1V1</p>'+playerHeader(p)+'<p class="pinfo-scope">'+(isDemo?'Demo results &amp; stats':'Recorded results')+' · League and knockout</p></div><section class="pinfo-panel"><h2>Performance</h2><dl class="pinfo-metrics">'+performance+'</dl></section><section class="pinfo-panel"><h2>Discipline</h2><dl class="pinfo-metrics">'+cards+'</dl></section><section class="pinfo-panel pinfo-identity"><h2>Player Info</h2><div class="pinfo-detail"><dl class="pinfo-meta"><div class="pinfo-shirt"><dt>Shirt Number</dt><dd>'+esc(nb(p))+'</dd></div><div class="pinfo-foot"><dt>Dominant Foot</dt><dd>'+footIcon+'<span>'+esc(foot)+'</span></dd></div></dl>'+profileRadar(totals,logs)+'</div></section><p class="pinfo-note">— means no complete record. Penalty shoot-out goals are not counted.</p></div></div>'+playerMatchDetails(p,logs)+'</section>';
}
function featuredPlayers(){
 return '<section class="block"><h2>Featured Players'+(isDemo?' · Demo':'')+'</h2><div class="player-grid">'+group.rows.slice(0,4).map(playerCard).join('')+'</div></section>';
}
let simRound=1, simScores={};
function simRank(){
 return E.resolve(teams,games,simScores);
}
function simTable(){
 const x=simRank();
 return '<p class="sim-count">'+Object.values(simScores).filter(E.valid).length+' / 144 simulated scores</p>'+tableFor(x.rows,false,x.confirmed);
}
function simulator(){
 const round=games.filter(m=>m.round===simRound);
 const slotName=id=>{const p=teams.find(t=>t.id===id);return p?esc(drawNickname(p)):esc(id);};
 return '<div class="tournament-stage">'+heading('Score Simulator','Enter 1v1 scores to see how the standings change. Simulations do not affect competition results.')+'<div class="match-pills" role="group" aria-label="Grouping matchday">'+Array.from({length:8},(_,i)=>'<button type="button" data-sim-round="'+(i+1)+'" aria-pressed="'+(simRound===i+1)+'">MD '+(i+1)+'</button>').join('')+'</div><div class="sim-actions"><button class="btn" data-sim-demo>Fill with sample scores</button><button class="btn" data-sim-clear>Clear scores</button></div><div class="sim-fixtures">'+round.map(m=>'<div class="sim-fixture"><label><span>'+slotName(m.home)+'</span><input data-sim-id="'+m.id+'" data-side="home" type="number" min="0" max="99" inputmode="numeric" aria-label="Goals for '+slotName(m.home)+'" value="'+(simScores[m.id]?.home??'')+'"></label><label><span>'+slotName(m.away)+'</span><input data-sim-id="'+m.id+'" data-side="away" type="number" min="0" max="99" inputmode="numeric" aria-label="Goals for '+slotName(m.away)+'" value="'+(simScores[m.id]?.away??'')+'"></label></div>').join('')+'</div><div id="sim-standing">'+simTable()+'</div></div>';
}

const drawPots=[1,2,3,4], drawModes=[['pots','Pots'],['opponents','Opponents'],['matchups','Matchups'],['scores','Score Simulator']];
const drawPools={demo:new Map(),labuan:new Map()};
const drawnByPot=()=>isDemo?drawPools.demo:drawPools.labuan;
let drawPhase='pots',drawPot=1,drawMatrixPot=0,drawPick='S01',editingSlots=false,slotEditorId='';
const drawSlotKey=()=> 'lcl.grouping.slots.v1.labuan';
const drawSlotMaps=new Map();
const resetBackups=new Map();
const resetActionAllowed=()=>cur.page==='grouping'&&drawPhase==='pots'&&editingSlots;
function storeSlotEdits(key,edits){
 if(!window.localStorage)throw new Error('No browser storage');
 window.localStorage.setItem(key,JSON.stringify(edits));
 drawSlotMaps.set(key,edits);
}
function openResetSlots(){
 if(!resetActionAllowed())return;
 const count=Object.keys(drawSlotEdits()).length;
 if(!count)return;
 const key=drawSlotKey();
 main.insertAdjacentHTML('beforeend','<dialog class="slot-dialog slot-reset-dialog" aria-labelledby="slot-reset-title"><h2 id="slot-reset-title">Reset all slots?</h2><p>This restores default names, logos and flags across all four pots in this browser in both Labuan and Demo. Fixtures, scores and draw progress stay unchanged.</p><p class="slot-error" role="alert" hidden></p><div class="slot-actions"><button type="button" class="btn" data-slot-reset-cancel autofocus>Cancel</button><button type="button" class="btn slot-reset-danger" data-slot-reset-confirm>Reset all slots</button></div></dialog>');
 const dialog=main.querySelector('.slot-reset-dialog');
 dialog.addEventListener('close',()=>{dialog.remove();(main.querySelector('[data-slot-undo]')||main.querySelector('[data-slot-reset-all]'))?.focus({preventScroll:true});},{once:true});
 dialog.querySelector('[data-slot-reset-confirm]').addEventListener('click',()=>{
  if(!resetActionAllowed()||drawSlotKey()!==key)return;
  const before=drawSlotEdits();
  try{storeSlotEdits(key,{});}
  catch{const error=dialog.querySelector('.slot-error');error.hidden=false;error.textContent='Browser storage is unavailable. No slots were reset.';return;}
  resetBackups.set(key,before);dialog.close();dataset();render();
  main.querySelector('[data-slot-undo]')?.focus({preventScroll:true});
 });
 dialog.showModal();
}

function drawSlotEdits(){
 const key=drawSlotKey();
 if(!drawSlotMaps.has(key)){
  try{const parsed=JSON.parse(window.localStorage?.getItem(key)||'{}');drawSlotMaps.set(key,parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{});}
  catch{drawSlotMaps.set(key,{});}
 }
 return drawSlotMaps.get(key);
}
function safeLogoLink(value){
 if(typeof value!=='string'||!value.trim()||value.length>2048)return '';
 try{const url=new URL(value.trim());return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';}
 catch{return '';}
}
const slotEdit=p=>drawSlotEdits()[p.id]||{};
const slotLabelOverride=p=>typeof slotEdit(p).name==='string'?slotEdit(p).name.trim().slice(0,48):'';
const countryNames=new Intl.DisplayNames(['en'],{type:'region'});
const flagCountries=new Map([['MY','Malaysia'],...('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' ').map(code=>[code,countryNames.of(code)]).sort((a,b)=>a[1].localeCompare(b[1],'en'))]);
const vectorRegions=new Set(['negeri-sembilan','perak','terengganu','kuala-lumpur','labuan']);
const malaysiaRegions=new Map([["johor","Johor"],["kedah","Kedah"],["kelantan","Kelantan"],["melaka","Melaka"],["negeri-sembilan","Negeri Sembilan"],["pahang","Pahang"],["penang","Penang"],["perak","Perak"],["perlis","Perlis"],["sabah","Sabah"],["sarawak","Sarawak"],["selangor","Selangor"],["terengganu","Terengganu"],["kuala-lumpur","Kuala Lumpur"],["labuan","Labuan"],["putrajaya","Putrajaya"]]);
function getSlotFlag(p){
 const current=slotEdit(p), info=baseProfileData(p);
 if(!Object.hasOwn(current,'country')){
  const token=String(info.stateName||'').trim().toLowerCase().replace(/^(?:w\.?p\.?|wilayah persekutuan|federal territory of)\s+/,'').replace(/ +/g,'-');
  if(malaysiaRegions.has(token))return {country:'MY',region:token};
  const legacy=localProfileAsset(info.stateFlag);
  return legacy?{country:'',region:'',src:legacy,label:info.stateName||'Player flag'}:{country:'',region:''};
 }
 return {country:flagCountries.has(current.country)?current.country:'',region:current.country==='MY'&&malaysiaRegions.has(current.region)?current.region:''};
}
function flagGraphic(selection){
 const {country,region,src,label}=selection;
 if(src)return {src,label};
 if(country==='MY'){
  return region?{src:'assets/region-flags/'+region+(vectorRegions.has(region)?'.svg':'.png'),label:malaysiaRegions.get(region)+' flag'}:{src:'assets/region-flags/malaysia.png',label:'Malaysia flag'};
 }
 return country?{src:'https://flagcdn.com/w80/'+country.toLowerCase()+'.png',label:flagCountries.get(country)+' flag'}:null;
}
function flagOptions(values,selected){
 return [...values].map(([key,label])=>'<option value="'+esc(key)+'"'+(key===selected?' selected':'')+'>'+esc(label)+'</option>').join('');
}
function slotFlagFields(p){
 const selection=getSlotFlag(p), flag=flagGraphic(selection);
 return '<div class="slot-flag-fields"><label>Country<select name="slotCountry">'+flagOptions([['','No flag'],...flagCountries],selection.country)+'</select></label><label data-slot-region'+(selection.country==='MY'?'':' hidden')+'>State or federal territory<select name="slotRegion"'+(selection.country==='MY'?'':' disabled')+'>'+flagOptions([['','Malaysia national flag'],...malaysiaRegions],selection.region)+'</select></label></div><div class="slot-flag-preview" aria-live="polite"'+(flag?'':' hidden')+'><img alt="" width="32" height="18" referrerpolicy="no-referrer"'+(flag?' src="'+esc(flag.src)+'"':'')+'><span>'+esc(flag?.label||'')+'</span></div>';
}
function updateSlotFlagFields(form){
 const country=form.elements.slotCountry.value, region=form.elements.slotRegion;
 const my=country==='MY';
 form.querySelector('[data-slot-region]').hidden=!my;
 region.disabled=!my;
 if(!my)region.value='';
 const flag=flagGraphic({country,region:region.value}), preview=form.querySelector('.slot-flag-preview'), img=preview.querySelector('img');
 preview.hidden=!flag;
 if(flag){img.src=flag.src;preview.querySelector('span').textContent=flag.label;}
 else{img.removeAttribute('src');preview.querySelector('span').textContent='';}
}
const vacantSlot=p=>!!p&&!official.names[p.id]&&!baseProfileData(p).nickname&&!slotLabelOverride(p);
const drawSlotCode=p=>'P'+p.pot+'ABCD'[p.pot-1]+((p.number-1)%9+1);
const sampleRegions=['labuan','sabah','sarawak','johor','selangor','penang','perak','kedah','kelantan','melaka','negeri-sembilan','pahang','perlis','terengganu','kuala-lumpur','putrajaya'];
function drawFlag(p){
 const selection=getSlotFlag(p);
 const actual=flagGraphic(selection);
 if(actual||!vacantSlot(p)||Object.hasOwn(slotEdit(p),'country'))return actual;
 const sample=flagGraphic({country:'MY',region:sampleRegions[(p.number-1)%sampleRegions.length]});
 return {...sample,label:sample.label+' (sample)',sample:true};
}

const drawNickname=p=>vacantSlot(p)?drawSlotCode(p):typeof slotEdit(p).name==='string'&&slotEdit(p).name.trim()?slotEdit(p).name.trim().slice(0,48):displayNickname(p);

const availableSlotCodes=slots.map(drawSlotCode);
function slotNameFields(name){
 const choices=drawPots.map(n=>'<optgroup label="Pot '+n+'">'+flagOptions(availableSlotCodes.slice((n-1)*9,n*9).map(code=>[code,code]),name)+'</optgroup>').join('');
 return '<div class="slot-name-fields"><label>Display name<input name="slotName" type="text" maxlength="48" autocomplete="off" placeholder="Player nickname" value="'+esc(name)+'" autofocus></label><label>Slot code<select name="slotCode"><option value="">Choose a code</option>'+choices+'</select></label></div>';
}
function slotForm(p){
 const current=slotEdit(p);
 return '<dialog class="slot-dialog" aria-labelledby="slot-editor-title"><form data-slot-form><h2 id="slot-editor-title">Edit Slot '+drawSlotCode(p)+'</h2><p>Changes are saved in this browser only.</p>'+slotNameFields(drawNickname(p))+'<label>Team name <small>(optional)</small><input name="slotTeamName" type="text" maxlength="64" value="'+esc(profileData(p).teamName||'')+'"></label><label>Logo link<input name="logoLink" type="url" inputmode="url" maxlength="2048" placeholder="https://example.com/logo.png" value="'+esc(safeLogoLink(current.logo))+'" aria-describedby="slot-logo-hint"></label><small id="slot-logo-hint">Paste a direct HTTPS image link. Leave empty to use the default badge.</small>'+slotFlagFields(p)+'<div class="slot-preview" hidden><img alt="Logo preview" referrerpolicy="no-referrer"><span role="status"></span></div><p class="slot-error" role="alert" hidden></p><div class="slot-actions"><button type="button" class="btn" data-slot-preview>Preview logo</button><button type="button" class="btn" data-slot-cancel>Cancel</button><button type="submit" class="btn primary">Save slot</button></div></form></dialog>';
}
function openSlotEditor(id){
 const player=teams.find(t=>t.id===id);
 if(!player||(!editingSlots&&!vacantSlot(player)))return;
 main.querySelector('.slot-dialog')?.remove();
 slotEditorId=id;
 main.insertAdjacentHTML('beforeend',slotForm(player));
 const dialog=main.querySelector('.slot-dialog');
 dialog.addEventListener('close',()=>{dialog.remove();slotEditorId='';main.querySelector('[data-draw-player="'+id+'"]')?.focus({preventScroll:true});},{once:true});
 dialog.showModal();
}
function slotLogoPreview(form,link){
 const preview=form.querySelector('.slot-preview'), img=preview.querySelector('img'), status=preview.querySelector('[role=status]');
 preview.hidden=false;img.hidden=true;img.removeAttribute('src');
 img.onload=()=>{img.hidden=false;status.textContent='Logo ready.';};
 img.onerror=()=>{status.textContent='Image unavailable. Check that the link opens the image directly.';};
 status.textContent=link?'Loading image…':'Using the default badge.';
 if(link)img.src=link;
}
const potGlyphs=[
 ['M25 4a21 21 0 1 0 0 42 21 21 0 0 0 0-42ZM25 10 40 25 25 40 10 25Z','M7 19q9-3 18-7 10 4 18 7v7c0 9-8 15-18 21C15 41 7 35 7 26ZM14 8v1m11-4v1m11 2v1'],
 ['M25 5 44 18v19L25 48 6 37V18ZM6 18h38','M25 5 43 14v13c0 9-7 15-18 20C14 42 7 36 7 27V14ZM10 37l32-22'],
 ['M8 18h34v17L25 48 8 35ZM13 8v1m12-4v1m12 2v1','M25 5 42 16v19L25 47 8 35V16ZM25 5v42'],
 ['M25 5 43 25 25 46 7 25ZM25 5v41','M6 17q10-1 19-5 9 4 19 5v9c0 8-8 15-19 21C14 41 6 34 6 26ZM13 8v1m12-4v1m12 2v1']
];
function drawMark(p,showFlag=true){
 const info=profileData(p), logo=playerLogo(info), flag=showFlag?drawFlag(p):null;
 const shape=potGlyphs[p.pot-1][(p.number-1)%2];
 const shield='<svg class="draw-glyph" viewBox="0 0 50 50" aria-hidden="true"><path d="'+shape+'"/></svg>';
 const badge=logo?'<img class="draw-crest crest-image" src="'+esc(logo)+'" alt="" width="46" height="46" loading="lazy" referrerpolicy="no-referrer">'+shield:shield;
 return '<span class="draw-mark'+(logo?' with-logo':'')+(flag?' has-flag':'')+'">'+badge+(flag?'<img class="draw-flag'+(flag.sample?' draw-sample-flag':'')+'" src="'+esc(flag.src)+'" width="24" height="24" loading="lazy" referrerpolicy="no-referrer" alt="'+esc(flag.label)+'" title="'+esc(flag.label)+'">':'')+'</span>';
}
function drawNames(p){
 return drawMark(p)+'<span class="draw-name">'+esc(drawNickname(p))+'</span>';
}
function drawOpponentPairs(id,players){
 const pots=drawPots.map(()=>({home:null,away:null}));
 for(const f of labuanGames){
  const side=f.home===id?'home':f.away===id?'away':null;
  if(!side)continue;
  const opponent=players.get(side==='home'?f.away:f.home);
  if(opponent)pots[opponent.pot-1][side]={opponent,round:f.round};
 }
 return pots;
}
function groupingPage(){
 const players=new Map(teams.map(p=>[p.id,p]));
 const p=players.get(drawPick)||teams[0];
 const filled=n=>teams.filter(t=>t.pot===n&&!vacantSlot(t)).length;
 const renderTile=(entry)=>'<button type="button" class="draw-tile pot-'+entry.pot+(vacantSlot(entry)?' vacant-slot':'')+'" data-draw-player="'+entry.id+'" aria-label="'+(drawPhase==='pots'&&(editingSlots||(!isDemo&&vacantSlot(entry)))?(vacantSlot(entry)?'Add player to ':'Edit slot '):'Show matchups for ')+esc(drawNickname(entry))+'">'+drawNames(entry)+(drawnByPot().get(entry.pot)?.has(entry.id)?'<small class="draw-revealed">Revealed</small>':'')+'</button>';
 const switcher='<div class="draw-tabs" role="group" aria-label="Grouping views">'+drawModes.map(([key,l])=>'<button type="button" data-draw-view="'+key+'" aria-pressed="'+(key===drawPhase)+'">'+l+'</button>').join('')+'</div>';
 const potFilters='<div class="draw-pot-filters" role="group" aria-label="Choose pot">'+drawPots.map(n=>'<button type="button" class="pot-'+n+'" data-draw-pot="'+n+'" aria-pressed="'+(drawPot===n)+'">Pot '+n+'</button>').join('')+'</div>';
 const count=drawnByPot().get(drawPot)?.size||0;
 const bowl='<svg class="draw-bowl" viewBox="0 0 190 87" aria-hidden="true"><path d="M13 15a86 86 0 0 0 164 0M57 81h76" fill="none" stroke="#f0f5ff" stroke-width="3.5" stroke-linecap="round"/>'+[[60,46],[79,51],[99,57],[119,52],[139,46],[72,29],[93,37],[114,33],[133,26]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="8" class="'+(i>=9-count?'draw-ball-used':'')+'"/>').join('')+'</svg>';
 const cell=(item,side)=>item?drawNames(item.opponent)+(side?'<small>Matchday '+item.round+'</small>':''):'<span>—</span>';
 let body;
 if(drawPhase==='scores'){
  body=simulator();
 }else if(drawPhase==='opponents'){
  const filtered=teams.filter(t=>!drawMatrixPot||t.pot===drawMatrixPot);
  const matrixFilters='<div class="draw-pot-filters draw-matrix-filters" role="group" aria-label="Filter players by pot">'+[0,...drawPots].map(n=>'<button type="button" class="'+(n?'pot-'+n:'draw-all-pots')+'" data-draw-matrix-pot="'+n+'" aria-pressed="'+(drawMatrixPot===n)+'">'+(n?'Pot '+n:'All 36')+'</button>').join('')+'</div>';
  const matrixCell=(item,pot,side)=>'<td class="pot-'+pot+'">'+(item?drawNames(item.opponent)+'<small class="draw-matrix-md">MD '+item.round+'</small>':'<span>—</span>')+'</td>';
  const row=t=>'<tr data-matrix-player="'+t.id+'"><th scope="row" class="pot-'+t.pot+'">'+renderTile(t)+'<small class="draw-matrix-pot">Pot '+t.pot+'</small></th>'+drawOpponentPairs(t.id,players).map((pair,i)=>matrixCell(pair.home,i+1,'home')+matrixCell(pair.away,i+1,'away')).join('')+'</tr>';
  const rows=drawPots.map(n=>filtered.filter(t=>t.pot===n)).filter(group=>group.length).map(group=>'<tbody>'+group.map(row).join('')+'</tbody>').join('');
  body='<div class="draw-section-heading"><h2>Opponents</h2>'+matrixFilters+'</div><p class="draw-note" id="draw-matrix-note">'+filtered.length+' of 36 players · 8 opponents per player. Scroll sideways for every pot, or select a player for Matchups.</p><div class="draw-swipe draw-all-matrix" tabindex="0" role="region" aria-label="Players and opponents by pot" aria-describedby="draw-matrix-note"><table class="draw-matrix"><thead><tr><th rowspan="2" scope="col">Player</th>'+drawPots.map(n=>'<th scope="colgroup" colspan="2" class="pot-'+n+'">Pot '+n+'</th>').join('')+'</tr><tr>'+drawPots.map(()=>'<th scope="col">Home</th><th scope="col">Away</th>').join('')+'</tr></thead>'+rows+'</table></div>';
 }else if(drawPhase==='matchups'){
  const matches=drawOpponentPairs(p.id,players).map((pair,i)=>'<section class="draw-pair pot-'+(i+1)+'"><h3>Pot '+(i+1)+'</h3><div><span class="draw-side">Home</span>'+cell(pair.home,'home')+'</div><div><span class="draw-side">Away</span>'+cell(pair.away,'away')+'</div></section>').join('');
  body='<div class="draw-selection pot-'+p.pot+'" tabindex="-1" data-draw-focus><span class="draw-mode-label">Selected player · Pot '+p.pot+'</span>'+drawNames(p)+'<em>8 opponents · 4 home · 4 away</em><div><button class="btn" type="button" data-draw-view="pots">Back to Pots</button><button class="btn" type="button" data-draw-all>All 36 players</button>'+playerLink(p,'Player Info','btn')+'<button class="btn" type="button" data-draw-ball '+(count>=9?'disabled':'')+'>Draw next from Pot '+drawPot+'</button>'+'</div></div><p class="draw-row-hint" id="draw-row-hint">Swipe sideways to see all eight opponents.</p><div class="draw-matchup-scroll" tabindex="0" role="region" aria-label="Eight opponents by pot" aria-describedby="draw-row-hint"><div class="draw-pair-grid">'+matches+'</div></div>';
 }else{
  body='<div class="draw-section-heading"><h2>Participant Selection</h2><div class="slot-toolbar">'+potFilters+'<button type="button" class="btn" data-view="my-fixtures/pot-'+drawPot+'">Fixtures</button><button type="button" class="btn" data-slot-mode aria-pressed="'+editingSlots+'">'+(editingSlots?'Done editing':'Edit slots')+'</button>'+(editingSlots?'<button type="button" class="btn slot-reset-outline" data-slot-reset-all '+(Object.keys(drawSlotEdits()).length?'':'disabled')+'>Reset all slots</button>':'')+'</div></div>'+(editingSlots&&resetBackups.has(drawSlotKey())?'<div class="slot-reset-notice" role="status">All slots reset. <button type="button" class="btn" data-slot-undo>Undo reset</button><span class="slot-error" data-slot-undo-error hidden></span></div>':'')+'<p class="draw-note">'+(editingSlots?'Choose a slot to change its name, logo or flag. Edits stay in this browser and update the player in both Labuan and Demo.':(isDemo?'Pick a participant from any pot to reveal their opponents.':'Empty slots show sample flags. Choose a slot to add a player or set their flag.'))+'</p><div class="draw-pot-grid'+(editingSlots?' slot-editing':'')+'">'+drawPots.map(n=>'<section class="draw-pot pot-'+n+(drawPot===n?' draw-pot-active':'')+'" id="draw-pot-'+n+'"><h3>Pot '+n+' <small>'+(isDemo?'9 players':filled(n)+' / 9 filled')+'</small></h3><div>'+teams.filter(t=>t.pot===n).map(renderTile).join('')+'</div></section>').join('')+'</div>'+'<div class="draw-random pot-'+drawPot+'">'+bowl+'<div><h3>Pot '+drawPot+' · '+(isDemo?'Demo Draw':'Slot Draw')+'</h3><p aria-live="polite">'+(9-count)+' of 9 '+(isDemo?'players':'slots')+' left to reveal. Fixtures stay unchanged.</p><button class="btn" type="button" data-draw-ball '+(count>=9?'disabled':'')+'>'+(isDemo?'Draw player':'Draw slot')+'</button>'+(count?'<button class="btn draw-reset" type="button" data-draw-reset>Reset Pot '+drawPot+'</button>':'')+'</div></div>';
 }
 return '<section class="draw-page" aria-label="Grouping"><header class="draw-hero"><span>LABUAN EFOOTBALL CHAMPIONS LEAGUE</span><h1>Grouping</h1><p>League phase draw · 36 players · 4 pots · 8 opponents each</p><strong class="draw-status">'+(isDemo?'DEMO DRAW':'PROVISIONAL FIXTURES')+'</strong></header>'+switcher+'<div class="draw-body">'+body+'</div></section>';
}
function openDrawPlayer(id){
 const player=teams.find(t=>t.id===id);
 if(!player)return;
 drawPick=id;drawPot=player.pot;drawPhase='matchups';render();
 main.querySelector('[data-draw-focus]')?.focus({preventScroll:true});
 main.querySelector('.draw-tabs')?.scrollIntoView?.({block:'nearest'});
}

const stages=['Play-off','Round of 16','Quarter-finals','Semi-finals','Final'];
const knockoutKeys=['play-off','round-of-16','quarter-finals','semi-finals','final'];
const priorIds=m=>[m.hLabel,m.aLabel].map(x=>/^Winner (\w+)$/.exec(x)?.[1]).filter(Boolean);
function orderedBracket(root='F'){
 const order=Object.fromEntries(stages.map(x=>[x,[]]));
 const matches=new Map(ko.map(m=>[m.id,m]));
 function walk(id){
  const m=matches.get(id);if(!m||order[m.stage].includes(m))return;
  order[m.stage].push(m);priorIds(m).forEach(walk);
 }
 walk(root);return order;
}
function bracketCard(m){
 const penaltyMark=pens=>pens!=null?'<small class="tree-penalty-score" aria-hidden="true">('+pens+')</small>':'';
 const row=(id,label,score)=>{
  const player=teams.find(t=>t.id===id), side=id===m.home?'home':'away';
  const gameScores=Array.from({length:3},(_,i)=>{
   const game=m.legs[i], atVenue=i===1?(side==='home'?'away':'home'):side;
   const goals=game?game[atVenue]+(i===2?(m.extraTime?.[side]??0):0):null;
   const pens=i===2?m.penalties?.[side]:null;
   const description=goals===null?'Game '+(i+1)+': not played':'Game '+(i+1)+': '+goals+(i===2&&m.extraTime?' after extra time':'')+(pens!=null?', '+pens+' in the shoot-out':'');
   return '<span class="tree-game-score" data-game="'+(i+1)+'" aria-label="'+esc(description)+'">'+(goals??'–') +penaltyMark(pens)+'</span>';
  }).join('');
  const result='<strong'+(score!=null?' aria-label="'+score+(score===1?' game win':' game wins')+'"':'')+'>'+(score??'–')+'</strong>';
  return '<span class="tree-player'+(m.winner===id&&id?' tree-winner':'')+'">'+competitionIdentity(player,label)+gameScores+result+'</span>';
 };
 const home=row(m.home,m.hLabel,m.score?.home), away=row(m.away,m.aLabel,m.score?.away);
 const columns=['G1','G2','G3','W'];
 const labels='<div class="tree-score-head" aria-hidden="true"><span></span>'+columns.map(x=>'<span>'+x+'</span>').join('')+'</div>';
 return '<article class="tree-card tree-card-series" aria-label="'+esc(m.stage)+' '+esc(m.id)+'">'+labels +home+away+'</article>';
}
function top8(){
 const current=cur.bracketRound, leftTitle=stages[current], rightTitle=stages[current+1], order=orderedBracket(), left=order[leftTitle];
 const tabs='<div class="bracket-stage-tabs" role="group" aria-label="Knockout rounds">'+stages.map((stage,i)=>'<button type="button" data-bracket-round="'+i+'" aria-pressed="'+(current===i)+'">'+stage+'</button>').join('')+'</div>';
 const column=(rows,title)=>'<div class="tree-column"><h2>'+title+(isReference()?'<small>'+stageDates[stages.indexOf(title)]+'</small>':'')+'</h2><div class="tree-lanes">'+rows.map(m=>'<div class="tree-slot">'+bracketCard(m)+'</div>').join('')+'</div></div>';
 const mid=(i,n)=>1000*(i+.5)/n;
 const draw=(l,r,label,tone)=>{
  if(!l.length)return '';
  const lines=r.flatMap((m,j)=>priorIds(m).map(id=>{
   const i=l.findIndex(x=>x.id===id);
   return i<0?'':'<path d="M0 '+mid(i,l.length)+' H17 V'+mid(j,r.length)+' H34"/>';
  })).join('');
  const links='<div class="tree-links" aria-hidden="true"><svg viewBox="0 0 34 1000" preserveAspectRatio="none">'+lines+'</svg></div>';
  return '<section class="bracket-path '+tone+'">'+(label?'<h2 class="bracket-path-title">'+label+'</h2>':'')+'<div class="tree-scroll" role="region" tabindex="0" aria-label="Bracket: '+(label?label+', ':'')+leftTitle+'"><div class="tree-grid'+(r.length?' two-stages tree-with-series':'')+'" style="--tree-height:'+Math.max(100,l.length*104)+'px">'+column(l,leftTitle)+(r.length?links+column(r,rightTitle):'')+'</div></div></section>';
 };
 const rule='<p class="comp-subtle"><strong>Best of 3 · Game wins</strong><br>Games 1 and 2: no extra time or penalties. If level on wins, Game 3 goes to extra time and then penalties if needed.<br>G1–G3: match goals including extra time. Numbers in brackets: penalty shoot-out, not counted as goals. W: game wins.</p>';
 const champ=ko.find(m=>m.id==='F').winner;
 const summary=current===4&&champ?'<p class="callout">Champion: '+name(champ)+'</p>':'';
 const paths=current===4?draw(left,[],'','final-path'):['S1','S2'].map((id,i)=>{
  const half=orderedBracket(id);
  return draw(half[leftTitle],half[rightTitle]||[],i?'Blue Path':'Silver Path',i?'blue-path':'silver-path');
 }).join('');
 return '<div class="competition-page knockout-page">'+compHeader('top8','Competition')+tabs+'<p class="comp-subtle">'+(isDemo?'Simulated bracket and results, not an official draw.':'Winners appear once results are confirmed.')+'</p>'+rule+summary+paths+'<details class="round-details"><summary>Details: '+leftTitle+'</summary><div class="bracket">'+left.map(match).join('')+'</div></details></div>';
}
const moreItems=[
 ['my-fixtures','My Fixtures','M5 5h14v16H5zM8 3v4m8-4v4M5 10h14m-11 4h3m2 0h3m-8 3h3'],
 ['players','Players','M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z'],
 ['top-scorer','Top scorer','M8 2l2 5m4 0 2-5M4 4l3 4m10 0 3-4M19 15a7 7 0 1 1-7-7 7 7 0 0 1 7 7zM12 12l.9 1.8 2 .3-1.5 1.4.3 2-1.7-.9-1.7.9.3-2-1.5-1.4 2-.3z'],
 ['race-to-qualify','Race to Qualify','M4 3v17h17M6 6l5 8 4-5 5 3M6 15l5-6 4 6 5-10'],
 ['stats','Stats','M5 20v-6m7 6V5m7 15v-9'],
 ['grouping','Grouping','M3 4h18v16H3zM7 9h4m-4 6h10m-2-6h2'],
 ['format','Competition Format','M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4']
];
const moreMode=()=>'<button type="button" class="more-mode" data-demo-toggle aria-label="'+(isDemo?'Switch to Labuan competition data':'Switch to demo')+'">'+(isDemo?'Demo':'Labuan')+'</button>';
function more(){
 const row=([id,title,path])=>'<button type="button" class="more-item" data-view="'+id+'">'+icon(path)+'<span>'+title+'</span></button>';
 return '<section class="more-page more-hub"><div class="more-title"><h1>More</h1>'+moreMode()+'</div><nav class="more-list" aria-label="More competition tools">'+moreItems.slice(0,-1).map(row).join('')+'<h2>About the competition</h2>'+row(moreItems.at(-1))+'</nav></section>';
}
// Race to Qualify: the league-phase table at each completed matchday.
function raceToQualify(){
 const history=E.rankHistory(teams,games,results,isDemo?demoOrder:official.order);
 const latest=history.at(-1), roundCount=Math.max(...games.map(m=>m.round));
 const selected=teams.find(p=>p.id===cur.racePlayer);
 const width=1000, left=54, right=760, top=52, step=24, bottom=top+36*step;
 const x=r=>left+55+(r-1)*(right-left-85)/(roundCount-1);
 const y=r=>top+(r-.5)*step;
 const colors=['#52d9ff','#ffb65c','#ae9bff','#ff77b1','#71e4ac','#ffff83','#92b3ff','#ff727b','#d0feff'];
 const color=p=>colors[(p.number-1)%9];
 const zones=[[1,8,'#143c69','ROUND OF 16'],[9,24,'#152b64','PLAY-OFF'],[25,36,'#281d4d','ELIMINATION']];
 const header='<div class="race-header"><div><p class="overline">LEAGUE PHASE · 36 PLAYERS</p><h1>Race to Qualify</h1><p>'+(latest?'Matchday 1–'+latest.round:'Awaiting Matchday 1')+' · '+(isDemo?'Demo results':'Official results')+'</p></div><img src="assets/lecl-emblem.webp" alt="LECL" width="57" height="70"></div>';
 const back='<button type="button" class="scorer-back" data-view="more" aria-label="Back to More">'+icon('M15 5l-7 7 7 7')+'<span>More</span></button>';
 const controls='<div class="race-controls">'+select('racePlayer','Highlight player',[['all','All 36 players'],...teams.map(p=>[p.id,displayNickname(p)])])+'<span>'+history.length+' / '+roundCount+' matchdays complete</span></div>';
 const legend='<div class="race-legend"><span class="race-zone direct">1–8 · Round of 16</span><span class="race-zone playoff">9–24 · Play-off</span><span class="race-zone out">25–36 · Elimination</span></div>';
 const grid=zones.map(([a,b,fill,label])=>'<rect x="'+left+'" y="'+(top+(a-1)*step)+'" width="'+(width-left-12)+'" height="'+((b-a+1)*step)+'" fill="'+fill+'" opacity=".5"/>').join('')+
  Array.from({length:37},(_,i)=>'<path d="M'+left+' '+(top+i*step)+'H'+(width-12)+'" stroke="#6881b8" stroke-opacity="'+(i===8||i===24?'.9':'.19')+'"'+(i===8||i===24?' stroke-dasharray="6 5"':'')+'/>').join('')+
  Array.from({length:36},(_,i)=>'<text x="37" y="'+y(i+1)+'" text-anchor="end" dominant-baseline="middle" class="race-axis">'+(i+1)+'</text>').join('')+
  Array.from({length:roundCount},(_,i)=>'<path d="M'+x(i+1)+' '+top+'V'+bottom+'" stroke="#7295d7" stroke-opacity=".3"/><text x="'+x(i+1)+'" y="33" text-anchor="middle" class="race-axis '+(i<history.length?'':'race-pending')+'">MD'+(i+1)+'</text>').join('')+
  '<text x="28" y="33" text-anchor="middle" class="race-axis">#</text><text x="800" y="33" class="race-axis">PLAYER</text><text x="972" y="33" text-anchor="end" class="race-axis">PTS</text>';
 const order=selected?[...teams.filter(p=>p.id!==selected.id),selected]:teams;
 const traces=order.map(p=>{
  const positions=history.map(md=>md.rows.find(r=>r.id===p.id));
  if(!positions.length)return '';
  const last=positions.at(-1), pointX=x(latest.round), pointY=y(last.rank), active=!selected||selected.id===p.id, tint=color(p);
  const points=positions.map((r,i)=>x(history[i].round)+','+y(r.rank)).join(' ');
  const logo=playerLogo(profileData(p)), shape=potGlyphs[p.pot-1][(p.number-1)%2];
  const endpoint='<g transform="translate('+(pointX-9)+' '+(pointY-9)+')"><rect width="18" height="18" rx="4" fill="#08133d" stroke="'+tint+'" stroke-width="1"/><svg x="2" y="2" width="14" height="14" viewBox="0 0 50 50"><path d="'+shape+'" stroke="'+tint+'" fill="none" stroke-width="3"/></svg>'+(logo?'<image x="2" y="2" width="14" height="14" href="'+esc(logo)+'" preserveAspectRatio="xMidYMid meet"/>':'')+'</g>';
  const short=displayNickname(p).length>19?displayNickname(p).slice(0,18)+'…':displayNickname(p);
  return '<g class="race-trace" data-race-id="'+p.id+'" opacity="'+(active?1:.12)+'"><title>'+esc(displayNickname(p))+' · '+positions.map((r,i)=>'MD'+history[i].round+': #'+r.rank+' ('+r.pts+' pts)').join(' · ')+'</title><polyline points="'+points+'" fill="none" stroke="'+tint+'" stroke-width="'+(selected?.id===p.id?4:2)+'" stroke-linejoin="round" stroke-linecap="round"/>'+endpoint+'<text x="800" y="'+pointY+'" dominant-baseline="middle" class="race-player" fill="'+tint+'">'+esc(short)+'</text><text x="972" y="'+pointY+'" text-anchor="end" dominant-baseline="middle" class="race-player" fill="#fff">'+last.pts+'</text></g>';
 }).join('');
 const chart='<div class="race-chart-wrap" tabindex="0" role="region" aria-label="Rank progression chart; swipe horizontally to view all matchdays"><svg class="race-chart" viewBox="0 0 '+width+' '+(bottom+22)+'" role="img" aria-label="League ranking by matchday from 1 to 36"><rect width="'+width+'" height="'+(bottom+22)+'" rx="16" fill="#07143d"/>'+grid+traces+(!latest?'<rect x="190" y="385" width="620" height="136" rx="14" fill="#0b2455" stroke="#527bb6"/><text x="500" y="441" text-anchor="middle" class="race-empty">Awaiting completed Matchday 1</text><text x="500" y="477" text-anchor="middle" class="race-axis">Rankings will appear when all 18 matches have results.</text>':'')+'</svg></div>';
 const detail=selected&&latest?'<div class="race-selected"><strong>'+esc(displayNickname(selected))+'</strong><div>'+history.map(md=>{const r=md.rows.find(q=>q.id===selected.id);return '<span>MD'+md.round+' <b>#'+r.rank+'</b><small>'+r.pts+' PTS</small></span>';}).join('')+'</div></div>':'';
 return '<section class="race-page"><div class="pinfo-toolbar">'+back+moreMode()+'</div>'+header+controls+legend+detail+'<p class="race-swipe">Swipe across to see all matchdays, players and points.</p>'+chart+'<p class="race-note">Positions use the competition table ranking rules. Only completed matchdays are plotted; zones are provisional until the league phase ends.</p></section>';
}
function personalScore(goals,conceded,pens=null,single=false){
 if(goals==null||conceded==null)return '<span class="my-score is-unplayed" aria-label="Not played">–</span>';
 const difference=pens?pens[0]-pens[1]:goals-conceded;
 const outcome=difference>0?'win':difference<0?'loss':'draw';
 const score=goals+'–'+conceded;
 return '<span class="my-score is-'+outcome+'" aria-label="'+outcome+': '+score+(pens?', '+pens.join('–')+' on penalties':'')+'">'+(single?goals:score)+(pens?'<small>('+ (single?pens[0]:pens.join('–')) +')</small>':'')+'</span>';
}
function myKnockoutFixtures(player,rounds,next){
 return rounds.map(m=>{
  const home=m.home===player.id, side=home?'home':'away', other=home?'away':'home';
  const rival=teams.find(p=>p.id===m[other]);
  const info=meta[m.id]||{}, date=[datestr(info.date,'short'),info.time].filter(Boolean).map(esc).join(' · ');
  const status=m.winner?(m.winner===player.id?'Won series ':'Lost series ')+m.score[side]+'–'+m.score[other]:!rival?'Opponent TBC':m.legs.length?'Series not complete':'Upcoming';
  const scores=Array.from({length:3},(_,i)=>{
   const game=m.legs[i], extra=i===2?m.extraTime:null;
   const goals=game?game[i===1?other:side]+(extra?.[side]??0):null;
   const conceded=game?game[i===1?side:other]+(extra?.[other]??0):null;
   const pens=game&&i===2&&m.penalties?[m.penalties[side],m.penalties[other]]:null;
   return {goals,conceded,pens};
  });
  const own=scores.map(({goals,conceded,pens},i)=>'<span class="my-series-cell" data-my-game="'+(i+1)+'">'+personalScore(goals,conceded,pens,true)+'</span>').join('');
  const opposing=scores.map(({conceded,pens})=>'<span class="my-series-cell my-series-opponent-goals" aria-label="'+(conceded??'Not played')+(pens?', '+pens[1]+' on penalties':'')+'">'+(conceded??'–')+(pens?'<small>('+pens[1]+')</small>':'')+'</span>').join('');
  const name=competitionIdentity(rival,rival?.id||m[home?'aLabel':'hLabel']);
  const board='<div class="my-league-board my-series-board" aria-label="Series scoreboard"><div class="my-series-labels" aria-hidden="true"><span></span><span>G1</span><span>G2</span><span>G3</span><span>W</span></div><div class="my-league-score-row my-league-self"><span class="my-fixture-name">'+competitionIdentity(player,player.id)+'</span>'+own+'<strong class="my-series-wins" aria-label="Your game wins">'+(m.score?.[side]??'–')+'</strong></div><div class="my-league-score-row"><span class="my-fixture-name">'+name+'</span>'+opposing+'<strong class="my-series-wins" aria-label="Opponent game wins">'+(m.score?.[other]??'–')+'</strong></div></div>';
  return '<li class="my-fixture-row my-fixture-knockout" data-my-ko-fixture="'+m.id+'"'+(m===next?' data-next-fixture':'')+'><div class="my-fixture-day"><strong>'+esc(m.stage)+'</strong>'+(m===next?'<span class="my-next-label">Next series</span>':'')+'<small>'+(date||(!m.winner?'Date TBC':''))+'</small></div>'+board+'<div class="my-fixture-status my-league-meta"><small>'+status+'</small></div></li>';
 }).join('');
}
function myFixtures(){
 const pool=teams.filter(p=>String(p.pot)===cur.myPot);
 const player=pool.find(p=>p.id===cur.myPlayer)||pool[0];
 if(!player)return '';
 cur.myPlayer=player.id;
 const controls=select('myPot','Pot',drawPots.map(n=>[String(n),'Pot '+n]))+select('myPlayer','Player',pool.map(p=>[p.id,displayNickname(p)]));
 const fixtures=games.filter(m=>m.home===player.id||m.away===player.id).sort((a,b)=>a.round-b.round);
 const next=fixtures.find(m=>!E.valid(results[m.id]));
 const knockout=ko.filter(m=>m.home===player.id||m.away===player.id);
 const nextKnockout=next?null:knockout.find(m=>!m.winner);

 const rows=fixtures.map(m=>{
  const home=m.home===player.id, rival=teams.find(p=>p.id===(home?m.away:m.home));
  const score=results[m.id], played=E.valid(score), info=meta[m.id]||{};
  const when=[datestr(info.date,'short'),info.time].filter(Boolean).map(esc).join(' · ');
  const ours=played?(home?score.home:score.away):null, theirs=played?(home?score.away:score.home):null;
  const row=(participant,score,own)=>'<div class="my-league-score-row'+(own?' my-league-self':'')+'"><span class="my-fixture-name">'+competitionIdentity(participant,participant.id)+'</span>'+score+'</div>';
  const board=row(player,personalScore(ours,theirs,null,true),true)+row(rival,'<strong class="my-league-opponent-score" aria-label="'+(played?'Opponent goals: '+theirs:'Not played')+'">'+(theirs??'–')+'</strong>',false);
  return '<li class="my-fixture-row"'+(m===next?' data-next-fixture':'')+'><div class="my-fixture-day"><strong>Matchday '+m.round+'</strong>'+(m===next?'<span class="my-next-label">Next match</span>':'')+'<small>'+(when||'Date TBC')+'</small></div><div class="my-league-board">'+board+'</div><div class="my-fixture-status my-league-meta"><small>Pot '+rival.pot+' · '+(home?'Home':'Away')+'</small><small>'+(played?(isDemo?'Demo result':'Full time'):'Not played')+'</small></div></li>';
 }).join('');
 const back='<button type="button" class="scorer-back" data-view="more" aria-label="Back to More">'+icon('M15 5l-7 7 7 7')+'</button>';
 return '<section class="scorer-page my-fixtures"><div class="scorer-heading"><div class="scorer-controls">'+back+moreMode()+'</div><h1>My Fixtures</h1><p>'+(isDemo?'Demo · Simulated results':'Labuan competition')+'</p></div><div class="my-fixtures-filters">'+controls+'</div><p class="my-fixtures-summary"><strong>'+esc(displayNickname(player))+'</strong> · '+fixtures.length+' league fixtures · '+fixtures.filter(m=>m.home===player.id).length+' home · '+fixtures.filter(m=>m.away===player.id).length+' away</p><ol class="my-fixtures-list" aria-label="Your fixtures; your score is shown first">'+rows+myKnockoutFixtures(player,knockout,nextKnockout)+'</ol></section>';
}
function scorerIdentity(p,tag){
 return '<'+tag+' class="scorer-identity">'+playerInlineFlag(p)+playerMarks(p,false)+playerLink(p,esc(displayNickname(p)),'scorer-open')+'</'+tag+'>';
}
function topScorer(){
 const rows=group.rows.filter(r=>r.p>0).sort((a,b)=>b.gf-a.gf||a.name.localeCompare(b.name));
 const leader=rows[0]?.gf>0?rows[0]:null;
 const totalFirst=leader?rows.filter(r=>r.gf===leader.gf).length:0;
 const metaLabel='League phase · '+(isDemo?'Demo data':'Labuan competition');
 const back='<button type="button" class="scorer-back" data-view="more" aria-label="Back to More">'+icon('M15 5l-7 7 7 7')+'</button>';
 const header='<div class="scorer-heading"><div class="scorer-controls">'+back+moreMode()+'</div><h1>Top Scorer</h1><p>'+metaLabel+'</p></div>';
 if(!leader)return '<section class="scorer-page">'+header+'<p class="scorer-empty">No goals recorded yet. Players will appear here after results are recorded.</p></section>';
 const feature='<article class="scorer-hero"><div class="scorer-art">'+jersey(leader)+'<span>#1 '+(totalFirst>1?'Joint Top Scorer':'Top Scorer')+'</span></div><div class="scorer-info"><div><small>Labuan Efootball Champions League</small>'+scorerIdentity(leader,'h2')+'</div><div class="scorer-total"><strong>'+leader.gf+'</strong><span>'+ (leader.gf===1?'goal':'goals') +'</span></div></div></article>';
 let last=leader.gf,rank=1;
 const rest=rows.slice(1).filter(p=>p.gf>0).map((p,i)=>{
  if(p.gf!==last)rank=i+2;
  last=p.gf;
  return '<li class="scorer-row"><span class="scorer-rank">#'+rank+'</span><div class="scorer-avatar" aria-hidden="true">'+jersey(p).replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"')+'</div>'+scorerIdentity(p,'strong')+'<span class="scorer-goals" aria-label="'+p.gf+' goals">'+p.gf+'</span></li>';
 }).join('');
 return '<section class="scorer-page">'+header+feature+(rest?'<ol class="scorer-list" aria-label="Goal scorers">'+rest+'</ol>':'')+'</section>';
}
function holding(title,tag,copy,path){return '<section class="holding-page"><div class="holding-art">'+icon(path)+'</div><div><p class="overline">'+tag+'</p><h1>'+title+'</h1><p>'+copy+'</p><span class="badge">Coming soon</span></div></section>';}
function tv(){
 const ids=group.rows.slice(0,4);
 const cards=ids.map(p=>'<button type="button" class="lecl-tv-card pot-'+p.pot+'" data-view="player/'+p.id+'" aria-label="View Player Info for '+esc(displayNickname(p))+'"><span class="lecl-tv-portrait">'+jersey(p)+'</span><span class="lecl-tv-player"><b class="lecl-tv-number">'+nb(p)+'</b><span class="lecl-tv-identity"><strong>'+playerMarks(p,false)+esc(displayNickname(p))+playerInlineFlag(p)+'</strong><small>Pot '+p.pot+' · '+p.p+' Played · '+p.pts+' Pts</small></span></span></button>').join('');
 return '<section class="lecl-tv-featured" aria-labelledby="lecl-tv-title"><div class="lecl-tv-heading"><div class="lecl-tv-brand"><img src="assets/lecl-emblem.webp" width="246" height="300" alt=""><div><p>LABUAN EFOOTBALL CHAMPIONS LEAGUE</p><h1 id="lecl-tv-title">Featured Players</h1></div></div><div class="lecl-tv-actions"><span class="lecl-tv-mode">'+(isDemo?'DEMO':'OFFICIAL')+'</span><button class="btn" type="button" data-demo-toggle>'+(isDemo?'View official':'View demo')+'</button><button class="btn" type="button" data-lecl-fullscreen>'+(document.fullscreenElement?'Exit full screen':'Full screen')+'</button></div></div><p class="lecl-tv-help" data-lecl-fullscreen-status role="status" hidden></p><div class="lecl-tv-grid">'+cards+'</div><div class="lecl-tv-foot"><span>LECL TV</span><a href="./#home">Web version</a></div></section>';
}
async function toggleLeclFullscreen(button){
 const root=document.documentElement, status=main.querySelector('[data-lecl-fullscreen-status]');
 const fallback=()=>{status.textContent='Use your TV browser’s full-screen option.';status.hidden=false;};
 try{
  if(document.fullscreenElement){await document.exitFullscreen();return;}
  if(!root.requestFullscreen){fallback();return;}
  await root.requestFullscreen();
  status.hidden=true;
 }catch{fallback();}
}
document.addEventListener('fullscreenchange',()=>{
 const button=main.querySelector('[data-lecl-fullscreen]');
 if(button)button.textContent=document.fullscreenElement?'Exit full screen':'Full screen';
});
const fantasy=()=>holding('Fantasy','Labuan Efootball Champions League','Fantasy is not open for entries yet.',pages[3][2]);
const format=()=>heading('Competition Format','Demo format for 36 individual players (1v1).')+'<div class="box"><h2>League phase</h2><p>All 36 players share one table. Each faces eight different opponents: four at home and four away.</p><p>A win is worth three points, a draw one and a loss zero.</p><h2>Knockout phase</h2><p>Players ranked 1–8 go straight to the round of 16, 9–24 enter the play-offs, and 25–36 are eliminated. All knockout rounds from the play-offs to the final are Best of 3, decided by game wins. Games 1 and 2 have no extra time or penalties. If wins are level after two games, play Game 3 with extra time and penalties if needed.</p></div>';
const renderers={home,matches,table,stats,players:playerPage,top8,grouping:groupingPage,more,tv,fantasy,format,'top-scorer':topScorer,'player-info':playerInfo,'my-fixtures':myFixtures,'race-to-qualify':raceToQualify};
function modeNotice(){return '<div class="mode-strip"><span><strong>'+(isDemo?'DEMO MODE':'OFFICIAL VIEW')+'</strong> '+(isDemo?'Same Labuan players · simulated scores and stats.':'Sample scores are hidden. Fixtures and player slots are provisional.')+'</span><button class="btn" type="button" data-demo-toggle>'+(isDemo?'View official':'View demo')+'</button></div>';}
function render(){
 document.documentElement?.classList.toggle('lecl-kiosk',isTvView());
 nav.querySelectorAll('button').forEach(b=>{const area=['table','top8'].includes(cur.page)?'matches':(cur.page==='player-info'||moreItems.some(([id])=>id===cur.page))?'more':cur.page;const active=b.dataset.view===area;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 const comp=['matches','table','top8'].includes(cur.page);
 main.innerHTML=(cur.page==='home'||cur.page==='more'||cur.page==='top-scorer'||cur.page==='my-fixtures'||cur.page==='race-to-qualify'||cur.page==='player-info'||cur.page==='tv'||comp?'':modeNotice())+renderers[cur.page]();
}
function view(id){
 if(standaloneTv&&!id)id='tv';
 if(id.startsWith('matches/')){
  const round=id.slice('matches/'.length);
  if(knockoutKeys.includes(round)){
   cur.matchmode='round';cur.matchround=round;cur.compDate='';id='matches';
  }
 }
 const potSchedule=/^my-fixtures\/pot-([1-4])$/.exec(id);
 if(potSchedule){cur.myPot=potSchedule[1];id='my-fixtures';}
 const personal=/^my-fixtures\/(S(?:0[1-9]|[12]\d|3[0-6]))$/.exec(id);
 if(personal){const p=teams.find(t=>t.id===personal[1]);cur.myPlayer=p.id;cur.myPot=String(p.pot);id='my-fixtures';}
 const profile=/^player\/(S(?:0[1-9]|[12]\d|3[0-6]))$/.exec(id);
 if(profile){if(cur.page!=='player-info')cur.profileBack=cur.page;if(cur.profileId!==profile[1]||cur.page!=='player-info')cur.profileTab='goals';cur.profileId=profile[1];id='player-info';}else if(id==='player-info'){id='players';}
 if(id==='teams')id='players';if(id==='bracket')id='top8';if(id==='simulator'){drawPhase='scores';id='grouping';}if(id==='opponents'){drawPhase='opponents';drawMatrixPot=0;id='grouping';}
 if(!Object.hasOwn(renderers,id))id='home';
 if(id==='grouping'&&cur.page!=='grouping'){
  editingSlots=false;
  if(!['simulator','opponents'].includes(location.hash.slice(1)))drawPhase='pots';
 }
 cur.page=id;render();syncHero();window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const fullButton=e.target.closest('[data-lecl-fullscreen]');
 if(fullButton){void toggleLeclFullscreen(fullButton);return;}
 const posterButton=e.target.closest('[data-result-poster]');
 if(posterButton){void openResultPoster(posterButton);return;}
 const slider=e.target.closest('.hero-carousel button');
 if(slider){
   if(slider.hasAttribute('data-hero-go')){changeHero(Number(slider.dataset.heroGo));return;}
   if(slider.hasAttribute('data-hero-step')){changeHero(heroIndex+Number(slider.dataset.heroStep));return;}
   if(slider.hasAttribute('data-hero-play')){
    heroPlaying=!heroPlaying; slider.textContent=heroPlaying?'Ⅱ':'▶';
    slider.setAttribute('aria-label',heroPlaying?'Pause slideshow':'Play slideshow');
    main.querySelector('.hero-slides').setAttribute('aria-live',heroPlaying?'off':'polite');
    syncHero();return;
   }
 }
 if(e.target.closest('[data-demo-toggle]')){isDemo=!isDemo;dataset();render();main.querySelector('[data-demo-toggle]').focus();return;}
 if(e.target.closest('[data-roster-clear]')){
  for(const key of rosterFilterKeys)cur[key]='all';
  render();main.querySelector('[data-key="playerteam"]')?.focus({preventScroll:true});return;
 }
 const profileTab=e.target.closest('[data-profile-tab]');
 if(profileTab){setProfileTab(profileTab.dataset.profileTab);return;}
 const drawMode=e.target.closest('[data-draw-view]');
 if(drawMode&&drawModes.some(([k])=>k===drawMode.dataset.drawView)){
  drawPhase=drawMode.dataset.drawView;render();main.querySelector('.draw-tabs [data-draw-view="'+drawPhase+'"]')?.focus({preventScroll:true});return;
 }
 const matrixPot=e.target.closest('[data-draw-matrix-pot]');
 if(matrixPot&&[0,...drawPots].includes(Number(matrixPot.dataset.drawMatrixPot))){
  drawMatrixPot=Number(matrixPot.dataset.drawMatrixPot);render();
  main.querySelector('[data-draw-matrix-pot="'+drawMatrixPot+'"]')?.focus({preventScroll:true});return;
 }
 if(e.target.closest('[data-draw-all]')){
  drawMatrixPot=0;drawPhase='opponents';render();
  main.querySelector('.draw-all-matrix')?.focus();return;
 }
 const dp=e.target.closest('[data-draw-pot]');
 if(dp&&drawPots.includes(Number(dp.dataset.drawPot))){
  drawPot=Number(dp.dataset.drawPot);render();main.querySelector('[data-draw-pot="'+drawPot+'"]')?.focus({preventScroll:true});
  if(drawPhase==='pots')main.querySelector('#draw-pot-'+drawPot)?.scrollIntoView?.({block:'nearest',inline:'nearest'});return;
 }
 if(e.target.closest('[data-slot-reset-all]')){openResetSlots();return;}
 if(e.target.closest('[data-slot-reset-cancel]')){main.querySelector('.slot-reset-dialog')?.close();return;}
 if(e.target.closest('[data-slot-undo]')){
  const key=drawSlotKey(), before=resetBackups.get(key);
  if(!resetActionAllowed()||!before)return;
  try{storeSlotEdits(key,before);}
  catch{const error=main.querySelector('[data-slot-undo-error]');error.hidden=false;error.textContent='Browser storage is unavailable. Try Undo again.';return;}
  resetBackups.delete(key);dataset();render();main.querySelector('[data-slot-reset-all]')?.focus({preventScroll:true});return;
 }
 if(e.target.closest('[data-slot-mode]')){
  editingSlots=!editingSlots;render();main.querySelector('[data-slot-mode]')?.focus({preventScroll:true});return;
 }
 if(e.target.closest('[data-slot-cancel]')){main.querySelector('.slot-dialog')?.close();return;}
 if(e.target.closest('[data-slot-preview]')){
  const form=main.querySelector('[data-slot-form]');
  if(!form)return;
  const value=form.elements.logoLink.value.trim(), link=safeLogoLink(value), error=form.querySelector('.slot-error');
  error.hidden=!value||!!link;error.textContent=error.hidden?'':'Enter a direct HTTPS image link.';
  if(error.hidden)slotLogoPreview(form,link);
  return;
 }
 const drawPlayer=e.target.closest('[data-draw-player]');
 if(drawPlayer){
  const id=drawPlayer.dataset.drawPlayer, player=teams.find(t=>t.id===id);
  if(drawPhase==='pots'&&(editingSlots||(!isDemo&&vacantSlot(player)))){openSlotEditor(id);return;}
  if(isDemo&&drawPhase==='pots'&&player){
   if(!drawnByPot().has(player.pot))drawnByPot().set(player.pot,new Set());
   drawnByPot().get(player.pot).add(id);
  }
  openDrawPlayer(id);return;
 }
 if(e.target.closest('[data-draw-reset]')&&cur.page==='grouping'){drawnByPot().delete(drawPot);render();main.querySelector('[data-draw-ball]')?.focus({preventScroll:true});return;}
 if(e.target.closest('[data-draw-ball]')&&cur.page==='grouping'){
  if(!drawnByPot().has(drawPot))drawnByPot().set(drawPot,new Set());
  const used=drawnByPot().get(drawPot), pool=teams.filter(t=>t.pot===drawPot&&!used.has(t.id));
  if(pool.length){const player=pool[Math.floor(Math.random()*pool.length)];used.add(player.id);openDrawPlayer(player.id);}return;
 }
 const round=e.target.closest('[data-sim-round]');
 if(round){simRound=Number(round.dataset.simRound);render();main.querySelector('[data-sim-round="'+simRound+'"]')?.focus();return;}
 if(e.target.closest('[data-sim-demo]')){simScores=structuredClone(demoResults);render();main.querySelector('[data-sim-demo]')?.focus();return;}
 if(e.target.closest('[data-sim-clear]')){simScores={};render();main.querySelector('[data-sim-clear]')?.focus();return;}
 if(e.target.closest('[data-table-project]')){cur.projectTable=!cur.projectTable;render();main.querySelector('[data-table-project]')?.focus({preventScroll:true});return;}
 const tableMode=e.target.closest('[data-table-mode]');
 if(tableMode){cur.tableMode=tableMode.dataset.tableMode;render();main.querySelector('[data-table-mode="'+cur.tableMode+'"]')?.focus();return;}
 const bracketRound=e.target.closest('[data-bracket-round]');
 if(bracketRound){
  const previous=main.querySelector('.bracket-stage-tabs')?.scrollLeft||0;
  cur.bracketRound=Number(bracketRound.dataset.bracketRound);render();
  const rail=main.querySelector('.bracket-stage-tabs'), selected=main.querySelector('[data-bracket-round="'+cur.bracketRound+'"]');
  if(rail)rail.scrollLeft=previous;
  selected?.focus({preventScroll:true});
  if(rail?.getBoundingClientRect&&selected?.getBoundingClientRect){
   const box=rail.getBoundingClientRect(), item=selected.getBoundingClientRect(), margin=10;
   if(item.left<box.left+margin)rail.scrollLeft-=box.left+margin-item.left;
   else if(item.right>box.right-margin)rail.scrollLeft+=item.right-box.right+margin;
  }
  return;
 }
 const calendar=e.target.closest('[data-comp-date]');
 if(calendar){const value=calendar.dataset.compDate;cur.compDate=value==='all'?'':value;cur.matchmode='all';cur.matchround='all';render();main.querySelector('[data-comp-date="'+value+'"]')?.focus();return;}
 const filter=e.target.closest('[data-match-filter]');
 if(filter){
  const value=filter.dataset.matchFilter, before=main.querySelector('.comp-pills')?.scrollLeft||0;
  cur.matchround=value;cur.matchmode=value==='all'?'all':'round';render();
  const rail=main.querySelector('.comp-pills'), active=main.querySelector('[data-match-filter="'+value+'"]');
  if(rail)rail.scrollLeft=before;
  active?.focus({preventScroll:true});
  if(rail?.getBoundingClientRect&&active?.getBoundingClientRect){
   const box=rail.getBoundingClientRect(), pill=active.getBoundingClientRect();
   if(pill.right>box.right)rail.scrollLeft+=pill.right-box.right+8;
   else if(pill.left<box.left)rail.scrollLeft-=box.left-pill.left+8;
  }
  return;
 }
 const b=e.target.closest('[data-view]');if(!b)return;
 const id=b.dataset.view;
 if(id==='matches'&&b.dataset.matchday){cur.matchmode='round';cur.matchround=b.dataset.matchday;cur.compDate='';}
 if(id==='players'){
   if(b.dataset.team)cur.playerteam=b.dataset.team;
 }
 if(location.hash.slice(1)!==id)location.hash='#'+id;else view(id);
 if(!nav.contains(b))requestAnimationFrame(()=>{const t=main.querySelector('select,button');if(t)t.focus();else {main.tabIndex=-1;main.focus();}});
});
main.addEventListener('submit',e=>{
 const form=e.target;
 if(!form.matches('[data-slot-form]'))return;
 e.preventDefault();
 const id=slotEditorId;if(!slots.some(s=>s.id===id))return;
 const label=form.elements.slotName.value.trim(), value=form.elements.logoLink.value.trim(), link=safeLogoLink(value), error=form.querySelector('.slot-error');
 const failed=message=>{error.textContent=message;error.hidden=false;};
 const teamName=form.elements.slotTeamName?.value.trim();
 if(!label&&(link||form.elements.slotCountry.value||teamName))return failed('Enter a display name before adding player details.');
 if(teamName?.length>64)return failed('Use 64 characters or fewer for the team name.');
 if(label.length>48)return failed('Use 48 characters or fewer for the name.');
 if(value&&!link)return failed('Enter a direct HTTPS image link.');
 const next={...drawSlotEdits()};
 const country=form.elements.slotCountry.value, region=form.elements.slotRegion.value;
 if(country&&!flagCountries.has(country)||country==='MY'&&region&&!malaysiaRegions.has(region))return failed('Choose a valid country or region.');
 next[id]={name:label,logo:link,country,region:country==='MY'?region:'',...(teamName===undefined?{}:{teamName})};
 try{storeSlotEdits(drawSlotKey(),next);}
 catch{return failed('Browser storage is unavailable. The edit was not saved.');}
 resetBackups.delete(drawSlotKey());
 form.closest('dialog').close();
 dataset();render();
 main.querySelector('[data-draw-player="'+id+'"]')?.focus({preventScroll:true});
});
main.addEventListener('change',e=>{
 const form=e.target.form;
 if(form?.matches('[data-slot-form]')&&e.target.name==='slotCode'){
  if(availableSlotCodes.includes(e.target.value))form.elements.slotName.value=e.target.value;
  return;
 }
 if(['slotCountry','slotRegion'].includes(e.target.name)&&e.target.form?.matches('[data-slot-form]')){updateSlotFlagFields(e.target.form);return;}
 const key=e.target.dataset.key;if(!key)return;cur[key]=e.target.value;render();main.querySelector('[data-key="'+key+'"]').focus();});
main.addEventListener('input',e=>{
 if(e.target.name==='slotName'&&e.target.form?.matches('[data-slot-form]')){
  const code=e.target.value.trim();e.target.form.elements.slotCode.value=availableSlotCodes.includes(code)?code:'';return;
 }
 const {simId,side}=e.target.dataset;
 if(!simId||!simId.startsWith('L')||!['home','away'].includes(side))return;
 const val=e.target.valueAsNumber;
 simScores[simId]??={};
 if(Number.isInteger(val)&&val>=0&&val<=99)simScores[simId][side]=val;else delete simScores[simId][side];
 main.querySelector('#sim-standing').innerHTML=simTable();
});
window.addEventListener('hashchange',()=>view(location.hash.slice(1)));
main.addEventListener('touchstart',e=>{
 if(e.touches.length===1&&e.target.closest('.hero-slides')&&!e.target.closest('button')){
  const t=e.touches[0];heroTouch={x:t.clientX,y:t.clientY};
 }else heroTouch=null;
},{passive:true});
main.addEventListener('touchcancel',()=>{heroTouch=null;},{passive:true});
main.addEventListener('touchend',e=>{
 if(!heroTouch)return;
 const t=e.changedTouches[0], dx=t.clientX-heroTouch.x, dy=t.clientY-heroTouch.y;heroTouch=null;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)changeHero(heroIndex+(dx<0?1:-1));
},{passive:true});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)||e.target.closest?.('.slot-dialog, .draw-matchup-scroll, .draw-all-matrix'))return;
 const profileTab=e.target.closest?.('[data-profile-tab]');
 if(profileTab&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
  e.preventDefault();
  const i=pinfoTabs.findIndex(([name])=>name===profileTab.dataset.profileTab);
  const next=e.key==='Home'?0:e.key==='End'?pinfoTabs.length-1:(i+(e.key==='ArrowLeft'?-1:1)+pinfoTabs.length)%pinfoTabs.length;
  setProfileTab(pinfoTabs[next][0]);return;
 }
 const direction={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
 if(!direction)return;
 const onDot=e.target.closest?.('.hero-dot');
 if(onDot&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
  e.preventDefault();changeHero(heroIndex+(e.key==='ArrowRight'?1:-1));main.querySelector('[data-hero-go="'+heroIndex+'"]').focus();return;
 }
 const focusable=[...document.querySelectorAll('button,select,a[href]')].filter(el=>!el.disabled&&!el.closest('[hidden]')&&el.getClientRects().length);
 if(!focusable.includes(document.activeElement)){
  const initial=isTvView()?main.querySelector('.lecl-tv-card, .pinfo-back'):nav.querySelector('.active');
  if(initial){initial.focus();e.preventDefault();}return;
 }
 const from=document.activeElement.getBoundingClientRect(),cx=from.x+from.width/2,cy=from.y+from.height/2;
 let best=null,cost=Infinity;
 for(const n of focusable){
 if(n===document.activeElement)continue;
 const rect=n.getBoundingClientRect(),dx=rect.x+rect.width/2-cx,dy=rect.y+rect.height/2-cy;
 const forward=dx*direction[0]+dy*direction[1], side=Math.abs(dx*direction[1]+dy*direction[0]);
 if(forward>4&&forward+side*2.5<cost){cost=forward+side*2.5;best=n;}
 }
 if(best){e.preventDefault();best.focus();}
});
dataset();
view(location.hash.slice(1));
})();
