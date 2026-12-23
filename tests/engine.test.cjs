const E=require('../js/engine.js'),assert=require('node:assert/strict');
const ps=Array.from({length:36},(_,i)=>({id:'S'+String(i+1).padStart(2,'0'),pot:Math.floor(i/9)+1}));
const games=E.schedule(ps);assert.equal(games.length,144);assert.equal(new Set(games.map(m=>m.id)).size,144);
assert.equal(new Set(games.map(m=>[m.home,m.away].sort().join())).size,144);
for(let r=1;r<=8;r++){const list=games.filter(m=>m.round===r);assert.equal(list.length,18);assert.equal(new Set(list.flatMap(m=>[m.home,m.away])).size,36);}
for(const p of ps)for(let pot=1;pot<=4;pot++){
 const inPot=id=>ps.find(t=>t.id===id).pot===pot;
 assert.equal(games.filter(m=>m.home===p.id&&inPot(m.away)).length,1);
 assert.equal(games.filter(m=>m.away===p.id&&inPot(m.home)).length,1);
}
const seen=new Set([ps[0].id]);for(let i=0;i<36;i++)for(const m of games)if(seen.has(m.home)||seen.has(m.away)){seen.add(m.home);seen.add(m.away);}
assert.equal(seen.size,36);
assert(E.valid({home:0,away:0}));assert(E.valid({home:7,away:1}));assert(!E.valid({home:-1,away:1}));
const m=games[0], rows=E.tally(ps,games,{[m.id]:{home:1,away:2}});
assert.equal(rows.find(p=>p.id===m.home).pts,0);assert.equal(rows.find(p=>p.id===m.away).pts,3);
const scores=Object.fromEntries(games.map(m=>[m.id,{home:0,away:0}]));
assert(!E.resolve(ps,games,scores).confirmed);
const liga=E.resolve(ps,games,scores,ps.map(p=>p.id));assert(liga.confirmed);
const bracket=E.bracket(liga,{});assert.equal(bracket.length,23);
assert.equal(bracket.filter(m=>m.home&&m.away).length,8);
const p=bracket[0];
const g=(home,away)=>({home,away});
const play=(legs,additional={})=>{
 const results={[p.id]:{homeId:p.home,awayId:p.away,legs,...additional}};
 const path=E.bracket(liga,results);
 return {results,path,tie:path[0]};
};
assert.equal(play([g(4,0)]).tie.winner,null);
assert.equal(play([g(4,0),g(1,0)]).tie.winner,null); // Equal wins, despite an unequal aggregate.
assert.equal(play([g(0,0),g(1,1)]).tie.winner,null);
assert.equal(play([g(0,0),g(0,1)]).tie.winner,p.home);
const skipped=play([g(2,0),g(0,1),g(0,9)],{extraTime:g(0,1),penalties:g(2,3)});
assert.equal(skipped.tie.winner,p.home);
assert.equal(skipped.tie.legs.length,2);
assert.deepEqual(skipped.tie.score,g(2,0));
assert.equal(skipped.tie.extraTime,null);
assert.equal(skipped.tie.penalties,null);
assert.equal(E.playerMatchLog(p.home,[],skipped.results,skipped.path).length,2);
const regular=play([g(4,0),g(1,0),g(0,2)],{extraTime:g(4,0),penalties:g(5,4)});
assert.equal(regular.tie.winner,p.away);
assert.deepEqual(regular.tie.score,g(1,2));
assert.equal(regular.tie.extraTime,null);
assert.equal(regular.path.find(m=>m.hLabel==='Winner P1').home,p.away);
const et=play([g(4,0),g(1,0),g(1,1)],{extraTime:g(1,0),penalties:g(0,1)});
assert.equal(et.tie.winner,p.home);
assert.equal(et.tie.penalties,null);
assert.deepEqual(E.playerMatchLog(p.home,[],et.results,et.path).map(m=>[m.goals,m.conceded]),[[4,0],[0,1],[2,1]]);
assert.equal(play([g(0,0),g(0,0),g(1,1)],{penalties:g(4,5)}).tie.winner,null);
assert.equal(play([g(0,0),g(0,0),g(1,1)],{extraTime:g(0,0),penalties:g(4,4)}).tie.winner,null);
const pens=play([g(4,0),g(1,0),g(1,1)],{extraTime:g(1,1),penalties:g(4,5)});
assert.equal(pens.tie.winner,p.away);
assert.deepEqual(pens.tie.score,g(1,2));
const deciding=E.playerMatchLog(p.away,[],pens.results,pens.path).at(-1);
assert.deepEqual([deciding.goals,deciding.conceded,deciding.leg,deciding.bestOfThree,deciding.penalties],[2,2,3,true,[5,4]]);
assert.equal(play([g(4,0),g(1,0),g(2,1)],{homeId:p.away}).tie.winner,null);
const example=play([g(3,2),g(4,2),g(1,1)],{extraTime:g(0,0),penalties:g(4,2)});
assert.deepEqual(example.tie.score,g(2,1));
assert.equal(example.tie.winner,p.home);
assert.equal(E.playerTotals(p.home,[],example.results,example.path).goals,6);
assert.equal(E.playerTotals(p.away,[],example.results,example.path).goals,7);
const allScores={};
for(const stage of ['Play-off','Round of 16','Quarter-finals','Semi-finals','Final']){
 const pending=E.bracket(liga,allScores).filter(m=>m.stage===stage);
 assert(pending.every(m=>m.home&&m.away&&m.bestOfThree));
 for(const series of pending){
  allScores[series.id]={homeId:series.home,awayId:series.away,legs:[g(3,0),g(1,0),g(1,1)],extraTime:g(0,0),penalties:g(4,2)};
 }
 const advanced=E.bracket(liga,allScores).filter(m=>m.stage===stage);
 for(const m of advanced){
  assert.equal(m.winner,m.home);
  assert.deepEqual(m.score,g(2,1));
 }
}
const final=E.bracket(liga,allScores).at(-1);
const finalGames=E.playerMatchLog(final.home,[],allScores,[final]);
assert.equal(finalGames.length,3);
assert.equal(E.playerTotals(final.home,[],allScores,[final]).goals,4);
assert.deepEqual(finalGames.at(-1).penalties,[4,2]);
console.log('PASS: Best of 3, advance by wins and shoot-out exclusion in every knockout stage.');

// Profile stats include genuine extra-time goals, not shoot-out kicks, and respect leg orientation.
{
 const {playerTotals}=require('../js/engine.js');
 const games=[{id:'L1-1',home:'S01',away:'S02'}];
 const scores={'L1-1':{home:3,away:0},R1:{homeId:'S01',awayId:'S02',legs:[{home:2,away:1},{home:2,away:1}]}};
 const ties=[{id:'R1',home:'S01',away:'S02',extraTime:{home:1,away:1},penalties:{home:5,away:4}}];
 const logs={'L1-1':{S01:{minutes:90,yellow:0,red:0}},'R1-1':{S01:{minutes:90,yellow:1,red:0}},'R1-2':{S01:{minutes:120,yellow:0,red:0}}};
 assert.deepEqual(playerTotals('S01',games,scores,ties,logs),{games:3,goals:7,conceded:4,minutes:300,yellow:1,red:0});
 assert.deepEqual(playerTotals('S02',games,scores,ties,logs),{games:3,goals:4,conceded:7,minutes:null,yellow:null,red:null});
 assert.equal(playerTotals('S03',games,scores,ties,logs).goals,null);
}
// Matchday history is cumulative, not an isolated table per matchday.
const hist=E.rankHistory(ps,games,scores,ps.map(p=>p.id));
assert.equal(hist.length,8);
assert.deepEqual(hist.map(m=>m.round),[1,2,3,4,5,6,7,8]);
for(const md of hist){
 assert.equal(md.rows.length,36); assert.equal(new Set(md.rows.map(x=>x.rank)).size,36);
 assert(md.rows.every(x=>x.pts===md.round));
}
const finalRanks=E.resolve(ps,games,scores,ps.map(p=>p.id)).rows;
assert.deepEqual(hist.at(-1).rows.map(x=>x.id),finalRanks.map(x=>x.id));
const partial={...scores};delete partial[games.find(x=>x.round===4).id];
assert.equal(E.rankHistory(ps,games,partial).length,3);
assert.deepEqual(E.rankHistory(ps,games,{}),[]);
