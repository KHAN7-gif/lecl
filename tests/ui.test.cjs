const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const main={innerHTML:'',listeners:{},addEventListener(k,v){this.listeners[k]=v;},querySelector(){return {focus(){}};}};
const nav={innerHTML:'',querySelectorAll(){return [];},contains(){return false;}},hooks={},clickHooks={},location={hash:''};
const world={location,structuredClone,URL,document:{querySelector:s=>s==='#nav'?nav:main,addEventListener(k,v){clickHooks[k]=v;}},requestAnimationFrame(){},window:{scrollTo(){},addEventListener(k,v){hooks[k]=v;}}};
vm.createContext(world);
for(const file of ['data/individu.js','js/engine.js','js/app.js']){
 vm.runInContext(fs.readFileSync(file,'utf8'),world,{filename:file});
 if(file==='js/engine.js')world.window.LigaEngine=world.LigaEngine;
}
function show(id){location.hash='#'+id;hooks.hashchange();}
function click(selector,dataset={}){clickHooks.click({target:{closest:s=>s===selector?{dataset}:null}});}
const profileCss=fs.readFileSync('styles/league.css','utf8');
assert.doesNotMatch(profileCss,/\.pinfo-metric[^{}]*svg[^{}]*\{[^}]*display\s*:\s*none/);
assert.match(profileCss,/\(orientation:portrait\)\s*\{\s*\.pinfo-metrics \.pinfo-metric\{\s*display:grid/);
for(const demo of [false,true]){
 show('player/S01');if(demo)click('[data-demo-toggle]');
 const rendered=[...main.innerHTML.matchAll(/data-player-stat="([^"]+)"><svg[^>]*aria-hidden="true">/g)].map(m=>m[1]);
 assert.deepEqual(rendered,['games','goals','conceded','yellow','red']);
 if(demo)click('[data-demo-toggle]');
}
show('more');assert.match(main.innerHTML,/data-view="race-to-qualify"[^]*?Race to Qualify/);
show('race-to-qualify');assert.match(main.innerHTML,/Awaiting completed Matchday 1/);
assert.doesNotMatch(main.innerHTML,/data-race-id=/);
click('[data-demo-toggle]');
assert.match(main.innerHTML,/8 \/ 8 matchdays complete/);
assert.equal((main.innerHTML.match(/data-race-id=/g)||[]).length,36);
assert.match(main.innerHTML,/MD8/);
assert.match(main.innerHTML,/1–8 · Round of 16/);
assert.match(main.innerHTML,/9–24 · Play-off/);
assert.match(main.innerHTML,/25–36 · Elimination/);
main.listeners.change({target:{dataset:{key:'racePlayer'},value:'S01'}});
assert.match(main.innerHTML,/class="race-selected"/);
assert.match(main.innerHTML,/data-race-id="S01" opacity="1"/);
assert.match(main.innerHTML,/data-race-id="S02" opacity="0.12"/);
click('[data-demo-toggle]');
assert.doesNotMatch(main.innerHTML,/data-race-id=/);

show('home');
show('more');assert.match(main.innerHTML,/data-view="fantasy"[^]*?Fantasy/);assert.doesNotMatch(main.innerHTML,/data-view="my-fixtures"/);assert.match(nav.innerHTML,/data-view="my-fixtures"[^]*?My Fixtures/);assert.doesNotMatch(nav.innerHTML,/data-view="(?:tv|fantasy)"/);show('fantasy');assert.match(main.innerHTML,/Fantasy is not open/);show('tv');assert.match(main.innerHTML,/lecl-tv-featured/);
show('grouping');click('[data-draw-pot]',{drawPot:'2'});
assert.match(main.innerHTML,/data-view="my-fixtures\/pot-2">Fixtures/);
show('my-fixtures/pot-2');assert.match(main.innerHTML,/value="2" selected/);
show('grouping');click('[data-draw-pot]',{drawPot:'1'});

for(let i=1;i<=36;i++){
 const id='S'+String(i).padStart(2,'0'), pot=Math.ceil(i/9);
 show('my-fixtures/'+id);
 assert.equal((main.innerHTML.match(/class="my-fixture-row"/g)||[]).length,8);
 assert.deepEqual([...main.innerHTML.matchAll(/<strong>Matchday (\d)<\/strong>/g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8]);
 assert.equal((main.innerHTML.match(/ · Home<\/small>/g)||[]).length,4);
 assert.equal((main.innerHTML.match(/ · Away<\/small>/g)||[]).length,4);
 assert.match(main.innerHTML,new RegExp('value="'+id+'" selected'));
 assert.match(main.innerHTML,new RegExp('value="'+pot+'" selected'));
 assert.equal((main.innerHTML.match(/Next match/g)||[]).length,1);
}
show('player/S07');assert.match(main.innerHTML,/<div class="pinfo-header-row"><div class="pinfo-heading-line">[^]*?<\/h1><\/div><button[^>]+data-view="my-fixtures\/S07"><svg[^]*?<span>My Fixtures<\/span><\/button><\/div>/);
assert.equal((main.innerHTML.match(/class="btn pinfo-fixtures-link"/g)||[]).length,1);
click('[data-view]',{view:'my-fixtures/S07'});hooks.hashchange();assert.match(main.innerHTML,/value="S07" selected/);
show('my-fixtures/S07');click('[data-demo-toggle]');
assert.equal((main.innerHTML.match(/<small>Demo result<\/small>/g)||[]).length,8);
assert.doesNotMatch(main.innerHTML,/Next match/);
main.listeners.change({target:{dataset:{key:'myPot'},value:'2'}});
assert.match(main.innerHTML,/value="S10" selected/);
main.listeners.change({target:{dataset:{key:'myPlayer'},value:'S18'}});
assert.match(main.innerHTML,/value="S18" selected/);
show('my-fixtures/S32');
assert.equal((main.innerHTML.match(/class="my-fixture-row"/g)||[]).length,8);
assert.match(main.innerHTML,/value="S32" selected/);
assert.deepEqual([...main.innerHTML.matchAll(/data-my-ko-fixture="([^"]+)"/g)].map(x=>x[1][0]),['P','R','Q','S','F']);
assert.doesNotMatch(main.innerHTML,/View knockout fixtures|Knockout fixtures|Best of 3/);
assert.match(main.innerHTML,/<ol class="my-fixtures-list"[^]*?Matchday 8[^]*?data-my-ko-fixture="P\d"[^]*?data-my-ko-fixture="F"[^]*?<\/ol>/);
const leagueCard=main.innerHTML.match(/<li class="my-fixture-row"[^]*?Matchday 1[^]*?<\/li>/)[0];
assert.deepEqual([...leagueCard.matchAll(/class="comp-identity-name">([^<]+)</g)].map(x=>x[1]),['P4D5','P2B4']);
assert.match(leagueCard,/class="my-score is-win" aria-label="win: 4–3">4<\/span>/);
assert.match(leagueCard,/aria-label="Opponent goals: 3">3<\/strong>/);
assert.match(main.innerHTML,/class="my-score is-loss" aria-label="loss: 0–3"/);
const personalFinal=main.innerHTML.match(/data-my-ko-fixture="F"[^]*?<\/li>/)[0];
assert.match(personalFinal,/<strong>Final<\/strong>/);
assert.match(personalFinal,/Won series 2–1/);
const finalPlayers=[...personalFinal.matchAll(/class="comp-identity-name">([^<]+)</g)].map(x=>x[1]);
assert.equal(finalPlayers.length,2);
assert.equal(finalPlayers[0],'P4D5');
assert.notEqual(finalPlayers[1],'P4D5');
assert.match(personalFinal,/aria-label="Your game wins">2<\/strong>/);
assert.match(personalFinal,/aria-label="Opponent game wins">1<\/strong>/);
assert.match(personalFinal,/<span>G1<\/span><span>G2<\/span><span>G3<\/span><span>W<\/span>/);
assert.match(personalFinal,/class="my-score is-win" aria-label="win: 2–2, 5–4 on penalties"/);
let earlyExit=false, noKnockout=false, drawn=false, seriesLost=false;
for(let i=1;i<=36;i++){
 show('my-fixtures/S'+String(i).padStart(2,'0'));
 const rounds=[...main.innerHTML.matchAll(/data-my-ko-fixture="([^"]+)"/g)].map(m=>m[1]);
 if(rounds.length===1&&!rounds.includes('F'))earlyExit=true;
 if(!rounds.length)noKnockout=true;
 if(main.innerHTML.includes('class="my-score is-draw"'))drawn=true;
 if(main.innerHTML.includes('Lost series 1–2'))seriesLost=true;
}
assert(earlyExit&&noKnockout&&drawn&&seriesLost);
show('my-fixtures/S32');
click('[data-demo-toggle]');
assert.doesNotMatch(main.innerHTML,/Knockout fixtures|data-my-ko-fixture=/);
show('home');
assert.equal((nav.innerHTML.match(/<button/g)||[]).length,4);
assert.match(nav.innerHTML,/<button data-view="home"><img class="nav-lcl-mark" src="assets\/lecl-emblem\.webp"/);
assert.match(fs.readFileSync('index.html','utf8'),/rel="icon" href="assets\/lecl-icon\.png"/);
assert.match(fs.readFileSync('index.html','utf8'),/class="brand"><img src="assets\/lecl-emblem\.webp"/);
for (const f of ['lecl-emblem.webp','lecl-logo.webp','lecl-icon.png']) {
 const asset=fs.readFileSync('assets/'+f);
 assert(asset.length>500);
 assert(asset.equals(fs.readFileSync('dist/assets/'+f)));
}
function assertLeagueBrand() {
 assert.match(main.innerHTML,/hero-lecl-emblem" src="assets\/lecl-emblem\.webp"/);
 assert.match(main.innerHTML,/Competition highlights[^]*?class="feature-league-mark" src="assets\/lecl-logo\.webp"/);
}
assertLeagueBrand();
click('[data-demo-toggle]');assertLeagueBrand();
click('[data-demo-toggle]');assertLeagueBrand();

for(const text of ['Home','Competition','My Fixtures','More'])assert(nav.innerHTML.includes(text));
assert.equal((main.innerHTML.match(/data-hero-go=/g)||[]).length,3);
assert(main.innerHTML.includes('Explore the league draw'));assert.match(main.innerHTML,/Competition highlights[^]*?class="feature-league-mark" src="assets\/lecl-logo\.webp"/);assert.match(main.innerHTML,/data-view="grouping">[^]*?GROUPING/);assert.equal((main.innerHTML.match(/class="strip-game"/g)||[]).length,6);
show('matches');assert.match(main.innerHTML,/>LABUAN<\/button>/);assert.match(main.innerHTML,/P1A1/);
assert.doesNotMatch(main.innerHTML,/data-result-poster=/);
click('[data-demo-toggle]');
assert.match(main.innerHTML,/data-result-poster="L1-1" aria-label="Result poster: P1A1 vs P3C2"/);
click('[data-match-filter]',{matchFilter:'all'});assert.equal((main.innerHTML.match(/class="fixture-line"/g)||[]).length,144);
assert.match(main.innerHTML,/>All Matches<\/button>/);
assert.equal((main.innerHTML.match(/data-ko-fixture=/g)||[]).length,23);
assert.match(main.innerHTML,/League phase · Matchday 8[^]*?data-ko-fixture="P1"[^]*?data-ko-fixture="F"/);
click('[data-demo-toggle]');assert.equal((main.innerHTML.match(/data-ko-fixture=/g)||[]).length,23);assert.match(main.innerHTML,/Awaiting qualification/);assert.doesNotMatch(main.innerHTML,/data-result-poster=/);click('[data-demo-toggle]');
click('[data-match-filter]',{matchFilter:'8'});assert.equal((main.innerHTML.match(/class="fixture-line"/g)||[]).length,18);
assert(main.innerHTML.includes('Matchday 8 / 8'));
const filters=[...main.innerHTML.matchAll(/data-match-filter="([^"]+)"/g)].map(x=>x[1]);
assert.deepEqual(filters.slice(-6),['8','play-off','round-of-16','quarter-finals','semi-finals','final']);
for(const [key,count] of [['play-off',8],['round-of-16',8],['quarter-finals',4],['semi-finals',2],['final',1]]){
 click('[data-match-filter]',{matchFilter:key});
 assert.equal((main.innerHTML.match(/data-ko-fixture=/g)||[]).length,count);
 assert.match(main.innerHTML,/Demo results[^<]*Best of 3/);
 assert.equal((main.innerHTML.match(/data-game="[123]"/g)||[]).length,count*6);
 assert.doesNotMatch(main.innerHTML,/class="fixture-line"/);
}
show('matches/final');
assert.match(main.innerHTML,/data-ko-fixture="F"/);
assert.match(main.innerHTML,/2<small class="tree-penalty-score" aria-hidden="true">\(5\)/);
click('[data-demo-toggle]');
assert.match(main.innerHTML,/Awaiting qualification/);
assert.match(main.innerHTML,/Date &amp; time TBC/);
assert.doesNotMatch(main.innerHTML,/class="tree-penalty-score"/);
click('[data-demo-toggle]');click('[data-match-filter]',{matchFilter:'8'});

show('table');assert.equal((main.innerHTML.match(/class="comp-rank-row"/g)||[]).length,36);
assert.equal((main.innerHTML.match(/class="form-dot form-/g)||[]).length,108);
assert(main.innerHTML.includes('Straight to the round of 16'));assert(main.innerHTML.includes('Knockout play-offs · Unseeded'));
click('[data-table-mode]',{tableMode:'full'});assert(main.innerHTML.includes('comp-full'));
click('[data-table-mode]',{tableMode:'ties'});assert(main.innerHTML.includes('Opponents’ points'));
show('top8');assert.equal((main.innerHTML.match(/class="tree-card(?: tree-card-series| tree-card-legs| tree-card-final)?"/g)||[]).length,16);
assert.equal((main.innerHTML.match(/class="tree-card tree-card-series"/g)||[]).length,16);
assert.equal((main.innerHTML.match(/data-game="[123]"/g)||[]).length,96);
assert.match(main.innerHTML,/class="tree-card tree-card-series" aria-label="Play-off P1">[^]*?Game 3: not played/);
const playOff4=main.innerHTML.match(/aria-label="Play-off P4">([\s\S]*?)<\/article>/)[1];
assert.match(playOff4,/Game 3: 2 after extra time, 4 in the shoot-out">2<small class="tree-penalty-score" aria-hidden="true">\(4\)/);
assert.match(playOff4,/Game 3: 2 after extra time, 5 in the shoot-out">2<small class="tree-penalty-score" aria-hidden="true">\(5\)/);
assert.match(playOff4,/aria-label="2 game wins">2/);
assert.match(main.innerHTML,/Game 3: 2 after extra time">2<\/span>/);
assert.match(main.innerHTML,/Best of 3 · Game wins/);
assert.match(main.innerHTML,/Games 1 and 2: no extra time or penalties/);
assert.match(main.innerHTML,/Game 3 · \d–\d/);
const p3Details=main.innerHTML.match(/P3 · Best of 3[^]*?<\/article>/)[0];
assert.match(p3Details,/Game 3 · 2–1 AET/);
assert.match(p3Details,/Extra time · 1–0 <small>\(included in Game 3\)/);
const p8Details=main.innerHTML.match(/P8 · Best of 3[^]*?<\/article>/)[0];
assert.match(p8Details,/Game 3 · 2–2 AET/);
assert.match(p8Details,/Penalties · 4–5/);
assert.match(main.innerHTML,/Penalties · 4–5/);

assert.equal((main.innerHTML.match(/<path d="M0 /g)||[]).length,8);
for(const stage of ['1','2','3','4']){
 click('[data-bracket-round]',{bracketRound:stage});
 assert.match(main.innerHTML,/class="tree-card tree-card-series"/);
 assert.match(main.innerHTML,/<span>G1<\/span><span>G2<\/span><span>G3<\/span><span>W<\/span>/);
 assert.match(main.innerHTML,/Best of 3 · Game wins/);
 assert.doesNotMatch(main.innerHTML,/<span>Agg<\/span>/);
}
assert.equal((main.innerHTML.match(/class="tree-card tree-card-series"/g)||[]).length,1);
assert(main.innerHTML.includes('Penalties · 5–4'));
assert.match(main.innerHTML,/Game 3: 2 after extra time, 5 in the shoot-out">2<small class="tree-penalty-score" aria-hidden="true">\(5\)/);
assert(main.innerHTML.includes('Champion:'));
show('players');click('[data-demo-toggle]');assert.equal((main.innerHTML.match(/class="player-card"/g)||[]).length,36);
assert.match(main.innerHTML,/>P1A1<|P1A1/);assert.match(main.innerHTML,/View demo/);
click('[data-demo-toggle]');
show('player/S07');assert.deepEqual([...main.innerHTML.matchAll(/data-player-stat="([^"]+)"/g)].map(m=>m[1]),['games','goals','conceded','yellow','red']);assert.doesNotMatch(main.innerHTML,/Minutes Played|pinfo-matches/);assert(main.innerHTML.includes('Dominant Foot'));assert(!main.innerHTML.includes('Squad role'));assert(main.innerHTML.includes('P1A7'));assert(main.innerHTML.includes('Shirt Number'));
show('more');assert(main.innerHTML.includes('Grouping'));assert(main.innerHTML.includes('Competition Format'));
click('[data-view]',{view:'top-scorer'});hooks.hashchange();
assert(main.innerHTML.includes('<h1>Top Scorer</h1>'));
assert(main.innerHTML.includes('League phase · Demo data'));
assert(main.innerHTML.includes('scorer-hero'));assert.equal((main.innerHTML.match(/class="scorer-row"/g)||[]).length,35);
const scorerIdentities=[...main.innerHTML.matchAll(/<(h2|strong) class="scorer-identity">([\s\S]*?)<\/\1>/g)];
assert.equal(scorerIdentities.length,36);
assert.equal(scorerIdentities[0][1],'h2');
for(const [, , identity] of scorerIdentities){
 assert.match(identity,/^<img class="draw-flag roster-inline-flag[^>]*><span class="roster-player-mark[^>]*>[\s\S]+?<button type="button" class="scorer-open"/);
 assert.equal((identity.match(/class="draw-flag/g)||[]).length,1);
}
const goals=Array.from(main.innerHTML.matchAll(/class="scorer-goals" aria-label="(\d+) goals"/g),m=>Number(m[1]));
assert.deepEqual(goals,[...goals].sort((a,b)=>b-a));
const ranks=Array.from(main.innerHTML.matchAll(/class="scorer-rank">#(\d+)/g),m=>Number(m[1]));
ranks.forEach((rank,i)=>{if(i>0)assert.equal(rank,goals[i]===goals[i-1]?ranks[i-1]:i+2);});
click('[data-demo-toggle]');assert(main.innerHTML.includes('No goals recorded yet'));assert(!main.innerHTML.includes('Demo Player'));
click('[data-demo-toggle]');click('[data-view]',{view:'more'});hooks.hashchange();
assert(main.innerHTML.includes('<h1>More</h1>'));
show('grouping');click('[data-demo-toggle]');assert.match(main.innerHTML,/<h1>Grouping<\/h1>/);
assert.equal((main.innerHTML.match(/data-draw-player=/g)||[]).length,36);
assert.equal((main.innerHTML.match(/0 \/ 9 filled/g)||[]).length,4);
assert.equal((main.innerHTML.match(/vacant-slot/g)||[]).length,36);
assert.doesNotMatch(main.innerHTML,/assets\/demo-teams/);
assert.equal((main.innerHTML.match(/draw-sample-flag/g)||[]).length,36);
for(const label of ['Labuan','Sabah','Sarawak','Kuala Lumpur','Putrajaya'])assert(main.innerHTML.includes('alt="'+label+' flag (sample)"'));
for(const [i,l] of [...'ABCD'].entries())for(let j=1;j<=9;j++)assert(main.innerHTML.includes('aria-label="Add player to P'+(i+1)+l+j+'"'));
assert.doesNotMatch(main.innerHTML,/Add player to Slot|P2C9|PDD1/);
assert.match(main.innerHTML,/Pot 1 · Slot Draw/);
for(const [idx,letter] of [...'ABCD'].entries()){
 const pot=idx+1;
 click('[data-draw-view]',{drawView:'pots'});click('[data-draw-pot]',{drawPot:String(pot)});
 const picked=new Set();
 for(let i=0;i<9;i++){
  click('[data-draw-ball]');
  const selected=main.innerHTML.match(/data-draw-focus[^]*?class="draw-name">(P[1-4][A-D][1-9])/);
  assert(selected&&selected[1].startsWith('P'+pot+letter));picked.add(selected[1]);
  assert.equal((main.innerHTML.match(/class="draw-side"/g)||[]).length,8);
  assert.equal((main.innerHTML.match(/class="draw-glyph"/g)||[]).length,9);
  assert.match(main.innerHTML,/draw-pair-grid/);
  assert.match(main.innerHTML,/draw-matchup-scroll[^>]*aria-label="Eight opponents by pot"/);
  assert.equal((main.innerHTML.match(/<section class="draw-pair pot-[1-4]">/g)||[]).length,4);
  assert.equal((main.innerHTML.match(/class="draw-side">Home/g)||[]).length,4);
  assert.equal((main.innerHTML.match(/class="draw-side">Away/g)||[]).length,4);

 }
 assert.equal(picked.size,9);assert.match(main.innerHTML,/data-draw-ball disabled/);
}
click('[data-draw-view]',{drawView:'pots'});click('[data-draw-pot]',{drawPot:'1'});
assert.match(main.innerHTML,/0 of 9 slots left/);
click('[data-draw-reset]');assert.match(main.innerHTML,/9 of 9 slots left/);
click('[data-draw-pot]',{drawPot:'2'});assert.match(main.innerHTML,/0 of 9 slots left/);
click('[data-draw-pot]',{drawPot:'1'});

let editorMarkup='';
const dialog={showModal(){},addEventListener(){},remove(){}};
main.insertAdjacentHTML=(_,html)=>{editorMarkup=html;};
const originalQuery=main.querySelector;
main.querySelector=selector=>selector==='.slot-dialog'?dialog:originalQuery(selector);
click('[data-draw-player]',{drawPlayer:'S01'});
main.querySelector=originalQuery;
assert.match(editorMarkup,/name="slotName"[^>]*value="P1A1"/);
assert.match(editorMarkup,/name="slotCode"/);
assert.match(editorMarkup,/value="P1A1" selected/);
assert.equal((editorMarkup.match(/value="P[1-4][A-D][1-9]"/g)||[]).length,37);
assert.equal((editorMarkup.match(/<optgroup label="Pot [1-4]">/g)||[]).length,4);
const elements={slotName:{value:'P1A1'},slotCode:{value:'P4D9'}};
const form={elements,matches:selector=>selector==='[data-slot-form]'};
main.listeners.change({target:{name:'slotCode',value:'P4D9',form}});
assert.equal(elements.slotName.value,'P4D9');
main.listeners.input({target:{name:'slotName',value:'Custom player',form}});
assert.equal(elements.slotCode.value,'');

click('[data-demo-toggle]');
assert.match(main.innerHTML,/P1A1/);
assert.doesNotMatch(main.innerHTML,/Anchor01/);
assert.match(main.innerHTML,/9 of 9 players left/);
assert.equal((main.innerHTML.match(/vacant-slot/g)||[]).length,36);

click('[data-draw-player]',{drawPlayer:'S23'});
assert.match(main.innerHTML,/Selected player · Pot 3/);assert.match(main.innerHTML,/P3C5/);
assert.equal((main.innerHTML.match(/class="draw-side"/g)||[]).length,8);
click('[data-draw-all]');
assert.match(main.innerHTML,/36 of 36 players/);
assert.equal((main.innerHTML.match(/data-matrix-player=/g)||[]).length,36);
assert.equal((main.innerHTML.match(/<td class="pot-/g)||[]).length,288);
for(const row of main.innerHTML.matchAll(/data-matrix-player="(S\d+)"([^]*?)<\/tr>/g)){
 assert.equal((row[2].match(/<td class="pot-/g)||[]).length,8);
 assert.equal(new Set([...row[2].matchAll(/draw-matrix-md">MD (\d+)/g)].map(x=>x[1])).size,8);
}
click('[data-draw-matrix-pot]',{drawMatrixPot:'3'});
assert.match(main.innerHTML,/9 of 36 players/);
assert.equal((main.innerHTML.match(/<td class="pot-/g)||[]).length,72);
show('opponents');
assert.match(main.innerHTML,/36 of 36 players/);
click('[data-draw-view]',{drawView:'pots'});click('[data-draw-pot]',{drawPot:'3'});click('[data-draw-reset]');
const reveals=new Set();
for(let i=0;i<9;i++){click('[data-draw-ball]');const selected=main.innerHTML.match(/data-draw-focus[^]*?class="draw-name">([^<]+)/);assert(selected);reveals.add(selected[1]);}
assert.equal(reveals.size,9);
assert.match(main.innerHTML,/data-draw-ball disabled/);
show('simulator');assert.match(main.innerHTML,/<h1>Grouping<\/h1>/);assert(main.innerHTML.includes('0 / 144 simulated scores'));
click('[data-sim-demo]');assert(main.innerHTML.includes('144 / 144 simulated scores'));
click('[data-sim-clear]');assert(main.innerHTML.includes('0 / 144 simulated scores'));
show('matches');click('[data-demo-toggle]');assert(!main.innerHTML.includes('>FT</strong>'));
assert(main.innerHTML.includes('>LABUAN</button>'));
for(const p of ['fantasy']){show(p);assert(main.innerHTML.includes('Coming soon'));}
world.window.LIGA_1V1.metadata['L8-1']={date:'2026-12-10',time:'21:00'};
click('[data-demo-toggle]');click('[data-demo-toggle]');show('matches');
assert(main.innerHTML.includes('Thursday, 10 December 2026'));
for(const id of ['home','matches','table','top8','players','stats','simulator','more','format','tv','fantasy']){
 show(id);assert(!/\b(?:Pemain|Keputusan|Kedudukan|Jadual|Perlawanan|Kalah|Rasmi|Pusingan)\b/.test(main.innerHTML),id);
}
assert(fs.readFileSync('index.html','utf8').includes('lang="en"'));
console.log('PASS: English labels and dates across all views, fixture filters, standings, bracket and simulator.');
show('players');
if(main.innerHTML.includes("OFFICIAL VIEW"))click("[data-demo-toggle]");
for(let n=1;n<=36;n++){
 show('player/S'+String(n).padStart(2,'0'));
 assert.match(main.innerHTML,/draw-glyph/);assert.match(main.innerHTML,/pinfo-full-name/);
 assert.match(main.innerHTML,/draw-flag/);assert.match(main.innerHTML,/pinfo-team-name/);
 assert.match(main.innerHTML,/pinfo-radar-data/);
 const playedCount=Number(main.innerHTML.match(/data-player-stat="games"[^]*?<dt>Matches Played<\/dt><dd>(\d+)<\/dd>/)[1]);
assert(playedCount>=8&&playedCount<=23);
assert.equal(playedCount,(main.innerHTML.match(/<tr><th scope="row">/g)||[]).length);
 assert.match(main.innerHTML,/pinfo-shirt/);assert.match(main.innerHTML,/Dominant Foot/);
 assert.doesNotMatch(main.innerHTML,/>FOR<|Squad role/i);
 assert.match(main.innerHTML,/Demo results &(?:amp;)? stats/);
}
click('[data-demo-toggle]');
assert.doesNotMatch(main.innerHTML,/assets\/demo-teams|Demo profile & stats/);

assert.match(main.innerHTML,/No match totals recorded/);
assert.match(main.innerHTML,/<dt>Matches Played<\/dt><dd>0<\/dd>/);
assert.doesNotMatch(main.innerHTML,/pinfo-radar-data|pinfo-radar-dot/);
assert.match(main.innerHTML,/No completed matches recorded/);
click('[data-demo-toggle]');
show('player/S23');
assert.match(main.innerHTML,/aria-label="Goals by opponent"/);
assert.equal((main.innerHTML.match(/<th scope="row">/g)||[]).length,10);
click('[data-profile-tab]',{profileTab:'cards'});
assert.match(main.innerHTML,/aria-label="Cards by opponent"/);
assert.match(main.innerHTML,/pinfo-card-mark yellow/);
click('[data-profile-tab]',{profileTab:'results'});
assert.match(main.innerHTML,/aria-label="Match Results by opponent"/);
assert.match(main.innerHTML,/pinfo-outcome/);

// Editing, confirmation and undo affect only the current Grouping data.
const slotStorage=new Map();
world.window.localStorage={getItem:k=>slotStorage.get(k),setItem:(k,v)=>slotStorage.set(k,v)};
show('grouping');
if(main.innerHTML.includes('DEMO MODE'))click('[data-demo-toggle]');
click('[data-slot-mode]');
let confirmReset, closeReset, resetMarkup='';
const resetDialog={
 addEventListener(name,fn){if(name==='close')closeReset=fn;},
 querySelector(){return {addEventListener(name,fn){if(name==='click')confirmReset=fn;}};},
 showModal(){},close(){closeReset?.();},remove(){}
};
main.insertAdjacentHTML=(_,html)=>{resetMarkup=html;};
main.querySelector=selector=>selector==='.slot-dialog'?dialog:selector==='.slot-reset-dialog'?resetDialog:originalQuery(selector);
click('[data-draw-player]',{drawPlayer:'S01'});
main.listeners.submit({
 target:{matches:()=>true,elements:{slotName:{value:'Test Labuan Name'},slotTeamName:{value:'Labuan Strikers'},logoLink:{value:'https://example.com/labuan.png'},slotCountry:{value:'MY'},slotRegion:{value:'labuan'}},querySelector:()=>({}),closest:()=>({close(){}})},
 preventDefault(){}
});
const testKey='lcl.grouping.slots.v1.labuan', demoKey='lcl.grouping.slots.v1.demo';
slotStorage.set(demoKey,'{"S01":{"name":"Separate demo"}}');
assert.match(main.innerHTML,/Test Labuan Name/);
assert.match(main.innerHTML,/data-slot-reset-all[^>]*>Reset all slots/);
click('[data-slot-reset-all]');
assert.match(resetMarkup,/Reset all slots\?/);
assert.match(slotStorage.get(testKey),/Test Labuan Name/);
click('[data-slot-reset-cancel]');
assert.match(slotStorage.get(testKey),/Test Labuan Name/);
click('[data-slot-reset-all]');confirmReset();
assert.equal(slotStorage.get(testKey),'{}');
assert.match(main.innerHTML,/Add player to P1A1/);
assert.match(main.innerHTML,/Undo reset/);
assert.match(slotStorage.get(demoKey),/Separate demo/);
click('[data-slot-undo]');
assert.match(slotStorage.get(testKey),/Test Labuan Name/);
assert.match(main.innerHTML,/Test Labuan Name/);
console.log('PASS: reset confirmation, cancel, separate modes and undo.');

show('opponents');
assert.match(main.innerHTML,/Test Labuan Name/);
assert.match(main.innerHTML,/https:\/\/example\.com\/labuan\.png/);
assert.match(main.innerHTML,/Labuan flag/);
show('players');
assert.match(main.innerHTML,/View Player Info for Test Labuan Name">Test Labuan Name<img class="draw-flag roster-inline-flag"/);
assert.match(main.innerHTML,/https:\/\/example\.com\/labuan\.png/);
show('player/S01');
assert.match(main.innerHTML,/<h1>Test Labuan Name<img class="draw-flag roster-inline-flag"/);
assert.match(main.innerHTML,/Labuan flag/);
assert.match(main.innerHTML,/https:\/\/example\.com\/labuan\.png/);
show('matches');
click('[data-match-filter]',{matchFilter:'all'});
assert.match(main.innerHTML,/Test Labuan Name/);
assert.match(main.innerHTML,/https:\/\/example\.com\/labuan\.png/);
assert.match(main.innerHTML,/Labuan flag/);
assert.match(main.innerHTML,/roster-crest pot-1/);
assert.match(main.innerHTML,/draw-glyph/);
assert.doesNotMatch(main.innerHTML,/>FT<\/strong>/);
console.log('PASS: a single slot identity in Players, Player Info, Opponents and Fixtures.');
show('table');
assert.match(main.innerHTML,/Test Labuan Name/);
assert.match(main.innerHTML,/https:\/\/example\.com\/labuan\.png/);
const fixtureSlots=Array.from({length:36},(_,i)=>({id:'S'+String(i+1).padStart(2,'0'),pot:Math.floor(i/9)+1,number:i+1}));
world.window.LIGA_1V1.order=fixtureSlots.map(p=>p.id);
for(const m of world.window.LigaEngine.schedule(fixtureSlots))world.window.LIGA_1V1.results[m.id]=m.home==='S01'?{home:2,away:0}:m.away==='S01'?{home:0,away:2}:{home:0,away:0};
click('[data-demo-toggle]');click('[data-demo-toggle]');
show('top8');click('[data-bracket-round]',{bracketRound:'1'});
assert(main.innerHTML.includes('Test Labuan Name'));
show('stats');assert(main.innerHTML.includes('Test Labuan Name'));assert.match(main.innerHTML,/Labuan flag/);
show('top-scorer');assert(main.innerHTML.includes('Test Labuan Name'));
assert.match(main.innerHTML,/Labuan flag/);
assert.match(main.innerHTML,/16 goals|>16</);
console.log('PASS: same roster in Table, qualified Bracket, Stats and Top Scorer.');

show('home');const badge=main.innerHTML.match(/<img class="feature-league-mark"[^>]*>/)[0];click('[data-demo-toggle]');assert(main.innerHTML.includes(badge));

const rosterCss=fs.readFileSync("styles/league.css","utf8");
assert.match(rosterCss,/\.pinfo-heading-line h1 \.roster-inline-flag\{[^}]*object-fit:contain;border-radius:0/);
assert.match(rosterCss,/\.draw-pot \.draw-mark \.draw-flag\{[^}]*border-radius:50%/);
assert.match(rosterCss,/\.roster-inline-flag\{[^}]*object-fit:contain;border-radius:0/);
assert.match(rosterCss,/\.draw-mark \.draw-flag\{left:50%[^}]*border-radius:0[^}]*object-fit:contain/);

click('[data-demo-toggle]');
for(const view of ['players','player/S01','opponents','matches','table','stats','top-scorer']){
 show(view);
 if(view==='matches'){click('[data-match-filter]',{matchFilter:'all'});}
 assert.match(main.innerHTML,/Test Labuan Name/,view);
 assert.match(main.innerHTML,/https:\/\/example\.com\/labuan\.png/,view);
 assert.match(main.innerHTML,/Labuan flag/,view);
 assert.doesNotMatch(main.innerHTML,/Barcelona|Anchor01/,view);
}
show('grouping');assert.match(main.innerHTML,/Test Labuan Name/);
console.log('PASS: Labuan and Demo share the same player identity and artwork.');

for(const view of ['matches','table','top8']){
 show(view);
 if(view==='matches')click('[data-match-filter]',{matchFilter:'all'});
 if(view==='top8')click('[data-bracket-round]',{bracketRound:'0'});
 const visible=main.innerHTML;
 assert.match(visible,/class="comp-emblems"><img class="draw-flag roster-inline-flag[^>]*>[^]*?class="stand-crest roster-crest[^]*?class="comp-identity-name">/,view);
 assert.doesNotMatch(visible,/class="stand-crest roster-crest[^>]*"><span class="draw-mark[^"]*has-flag/,view);
}
console.log('PASS: Competition identity is flag, logo, name in Fixtures, Table and Bracket.');

show('table');for(const mode of ['full','ties']){click('[data-table-mode]',{tableMode:mode});assert.match(main.innerHTML,/class="comp-rank-group"[^]*?class="comp-emblems"><img[^]*?class="stand-crest roster-crest[^]*?<th scope="row" class="comp-player/);}

for(let i=0;i<2;i++){
 show('home');
 const matchStrip=main.innerHTML.match(/<section class="match-strip"[^]*?<\/section>/)[0];
 assert.doesNotMatch(matchStrip,/draw-flag|has-flag/);
 assert.equal((matchStrip.match(/class="strip-team"/g)||[]).length,12);
 assert.match(matchStrip,/roster-crest/);
 click('[data-demo-toggle]');
}
console.log('PASS: Home Matchday cards retain player marks without flags in both modes.');

show('players');
for(const key of ['playerPot','playerState','playerClub'])assert(main.innerHTML.includes('data-key="'+key+'"'));
const filter=(key,value)=>main.listeners.change({target:{dataset:{key},value}});
filter('playerPot','1');assert.match(main.innerHTML,/9 of 36 players/);
filter('playerState','labuan');assert.match(main.innerHTML,/1 of 36 players/);
filter('playerClub','team:labuan strikers');assert.match(main.innerHTML,/1 of 36 players/);assert.match(main.innerHTML,/View Player Info for Test Labuan Name/);
filter('playerPot','2');assert.match(main.innerHTML,/No players match these filters/);
click('[data-roster-clear]');assert.match(main.innerHTML,/36 of 36 players/);
console.log('PASS: Pot, state and team filters combine and clear.');

show('tv');
assert.match(main.innerHTML,/<h1 id="lecl-tv-title">Featured Players/);
assert.equal((main.innerHTML.match(/class="lecl-tv-card pot-/g)||[]).length,4);
assert.match(main.innerHTML,/data-lecl-fullscreen>Full screen/);
assert.doesNotMatch(main.innerHTML,/No videos have been added/);
click('[data-demo-toggle]');assert.match(main.innerHTML,/lecl-tv-mode">DEMO/);
assert.equal((main.innerHTML.match(/class="lecl-tv-card pot-/g)||[]).length,4);
click('[data-demo-toggle]');
assert.match(profileCss,/\.lecl-tv-grid\{[^}]*repeat\(4,minmax\(0,1fr\)\)/);

assert.match(fs.readFileSync('tv.html','utf8'),/data-lecl-tv-entry/);
assert.match(profileCss,/\.tv-mode\.lecl-kiosk #app>header[^\n]*\{display:none!important/);
show('player/S01');
assert.match(main.innerHTML,/class="scorer-back pinfo-back" data-view="tv"/);
assert.match(main.innerHTML,/aria-label="Back to Featured Players"/);
show('home');assert.doesNotMatch(main.innerHTML,/lecl-tv-featured/);

show('matches/play-off');
assert.doesNotMatch(main.innerHTML,/data-result-poster="P4"/);
click('[data-demo-toggle]');
assert.match(main.innerHTML,/data-result-poster="P4"/);
click('[data-demo-toggle]');
assert.doesNotMatch(main.innerHTML,/data-result-poster="P4"/);

click('[data-demo-toggle]');
for(const [route,id] of [['round-of-16','R1'],['quarter-finals','Q1'],['semi-finals','S1'],['final','F']]){
 show('matches/'+route);
 assert.match(main.innerHTML,new RegExp('data-result-poster="'+id+'"'),route);
}
click('[data-demo-toggle]');
assert.doesNotMatch(main.innerHTML,/data-result-poster="F"/);
