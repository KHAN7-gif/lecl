(function(root){
'use strict';
const valid=s=>!!s&&[s.home,s.away].every(x=>Number.isInteger(x)&&x>=0);
function schedule(players){
 if(players.length!==36||new Set(players.map(p=>p.id)).size!==36)throw Error('36 unique player IDs are required.');
 // Four pots of nine. Build eight matchings from K(4,4,4), then link
 // three copies in the final round without changing the pot pairings.
 const ring=[0,1,2,3,4,5], base=[];
 for(let r=0;r<5;r++){
  const pairs=ring.slice(0,3).map((a,i)=>[a,ring[5-i]]);
  if(r===0){
   pairs.forEach(([a,b],i)=>{ring[a]=2*i;ring[b]=2*i+1;});
   // Relabel original vertices below; restore ring before rotating it.
   const labels=ring.slice();
   ring.splice(0,6,0,1,2,3,4,5);
   base.labels=labels;
  }else base.push(pairs.map(([a,b])=>[base.labels[a],base.labels[b]]));
  ring.splice(1,0,ring.pop());
 }
 const games=[];
 base.forEach((pairs,r)=>[0,1].forEach(shift=>{
  const round=r*2+shift+1;
  pairs.forEach(([a,b],j)=>[0,1].forEach(k=>[0,1,2].forEach(c=>{
   const aa=Math.floor(a/2),bb=Math.floor(b/2);
   const pa=2*(a%2)+k,pb=2*(b%2)+(k^shift);
   const cc=round===8&&pa!==pb?(c+1)%3:c;
   games.push({id:'L'+round+'-'+(games.length%18+1),round,home:players[pa*9+c*3+aa].id,away:players[pb*9+cc*3+bb].id});
  })));
 }));
 const pots=new Map(players.map((p,i)=>[p.id,Math.floor(i/9)]));
 const buckets=new Map();
 for(const m of games){
  const key=[pots.get(m.home),pots.get(m.away)].sort().join('-');
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(m);
 }
 // Orient each 2-regular opponent-pot graph as cycles: 1 home + 1 away per pot.
 for(const edges of buckets.values()){
  const next=new Map(), used=new Set();
  for(const e of edges)for(const id of [e.home,e.away]){
   if(!next.has(id))next.set(id,[]);next.get(id).push(e);
  }
  for(const first of edges){
   if(used.has(first))continue;
   let edge=first,from=edge.home;
   while(edge){
    const to=edge.home===from?edge.away:edge.home;
    edge.home=from;edge.away=to;used.add(edge);
    from=to;edge=next.get(from).find(x=>!used.has(x));
   }
  }
 }
 return games;
}
function tally(players,games,results){
 const rows=Object.fromEntries(players.map(p=>[p.id,{...p,p:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,pts:0,ag:0,aw:0,op:0,ogd:0,ogf:0}]));
 const opponents=Object.fromEntries(players.map(p=>[p.id,[]]));
 for(const m of games){
  const s=results[m.id],h=rows[m.home],a=rows[m.away];
  if(!valid(s)||!h||!a)continue;
  for(const [t,x,y] of [[h,s.home,s.away],[a,s.away,s.home]]){
   t.p++;t.gf+=x;t.ga+=y;t.gd+=x-y;
   if(x>y){t.w++;t.pts+=3;}else if(x===y){t.d++;t.pts++;}else t.l++;
  }
  a.ag+=s.away;if(s.away>s.home)a.aw++;
  opponents[h.id].push(a);opponents[a.id].push(h);
 }
 for(const row of Object.values(rows))for(const o of opponents[row.id]){row.op+=o.pts;row.ogd+=o.gd;row.ogf+=o.gf;}
 return Object.values(rows);
}
const criteria=['pts','gd','gf','ag','w','aw','op','ogd','ogf'];
function compare(a,b){for(const k of criteria){const d=b[k]-a[k];if(d)return d;}return 0;}
function resolve(players,games,results,order=[]){
 const rows=tally(players,games,results);
 const reached=games.length>0&&games.every(m=>valid(results[m.id]));
 const decided=Array.isArray(order)&&order.length===players.length&&new Set(order).size===players.length&&order.every(id=>players.some(p=>p.id===id));
 rows.sort((a,b)=>compare(a,b)||(decided?order.indexOf(a.id)-order.indexOf(b.id):a.id.localeCompare(b.id)));
 const ties=rows.some((x,i)=>i>0&&i<=24&&compare(rows[i-1],x)===0);
 return {rows,reached,confirmed:reached&&(!ties||decided)};
}
// Historical league positions use the same ranking criteria as the table.
// Only contiguous, fully completed matchdays are included; no invented positions.
function rankHistory(players,games,results,order=[]){
 const rounds=[...new Set(games.map(m=>m.round))].sort((a,b)=>a-b), history=[];
 for(const round of rounds){
  const fixtures=games.filter(m=>m.round<=round);
  if(fixtures.some(m=>!valid(results[m.id])))break;
  const final=round===rounds.at(-1);
  const rows=resolve(players,fixtures,results,final?order:[]).rows;
  history.push({round,rows:rows.map((p,i)=>({id:p.id,rank:i+1,pts:p.pts}))});
 }
 return history;
}
// Score a knockout series by game wins, not by the total number of goals.
function bestOfThreeSeries(m,s){
 let home=0,away=0;
 for(let i=0;i<2&&valid(s.legs[i]);i++){
  const game=s.legs[i];
  m.legs.push(game);
  const diff=(game.home-game.away)*(i===1?-1:1);
  if(diff>0)home++;else if(diff<0)away++;
 }
 if(!m.legs.length)return;
 if(m.legs.length===2){
  if(home!==away)m.winner=home>away?m.home:m.away;
  else if(valid(s.legs[2])){
   const game=s.legs[2];
   m.legs.push(game);
   let diff=game.home-game.away;
   if(!diff&&valid(s.extraTime)){
    m.extraTime=s.extraTime;
    diff=s.extraTime.home-s.extraTime.away;
    if(!diff&&valid(s.penalties)&&s.penalties.home!==s.penalties.away){
     m.penalties=s.penalties;
     diff=s.penalties.home-s.penalties.away;
    }
   }
   if(diff>0){home++;m.winner=m.home;}
   else if(diff<0){away++;m.winner=m.away;}
  }
 }
 m.score={home,away};
}
function bracket(league,results){
 const matches=[], rank=n=>league.confirmed?league.rows[n-1]?.id:null;
 const add=(id,stage,h,a,hLabel,aLabel)=>{
  const m={id,stage,home:h,away:a,hLabel,aLabel,bestOfThree:true,legs:[],score:null,extraTime:null,penalties:null,winner:null};
  const s=results[id];
  if(h&&a&&s?.homeId===h&&s.awayId===a&&Array.isArray(s.legs))bestOfThreeSeries(m,s);
  matches.push(m);return m.winner;
 };
 // Seeded demonstration draw; each route displays an example pairing.
 const po=[];for(let i=0;i<8;i++)po.push(add('P'+(i+1),'Play-off',rank(24-i),rank(9+i),'#'+(24-i),'#'+(9+i)));
 const pathway=[6,7,4,5,2,3,0,1];
 const r16=pathway.map((p,i)=>add('R'+(i+1),'Round of 16',po[p],rank(i+1),'Winner P'+(p+1),'#'+(i+1)));
 const q=[];for(const [i,a,b] of [[1,0,7],[2,3,4],[3,1,6],[4,2,5]])q.push(add('Q'+i,'Quarter-finals',r16[a],r16[b],'Winner R'+(a+1),'Winner R'+(b+1)));
 const s1=add('S1','Semi-finals',q[0],q[1],'Winner Q1','Winner Q2');
 const s2=add('S2','Semi-finals',q[2],q[3],'Winner Q3','Winner Q4');
 add('F','Final',s1,s2,'Winner S1','Winner S2');
 return matches;
}
// Match history and totals use the same completed games and per-leg statistics.
const playerLogFields=['minutes','yellow','red'];
function playerMatchLog(id,games,results,knockouts,logs={}){
 const rows=[];
 const add=(key,h,a,score,context)=>{
  if((id!==h&&id!==a)||!valid(score))return;
  const home=id===h,meta=logs?.[key]?.[id];
  const stats=Object.fromEntries(playerLogFields.map(field=>[field,Number.isSafeInteger(meta?.[field])&&meta[field]>=0?meta[field]:null]));
  rows.push({key,opponent:home?a:h,goals:home?score.home:score.away,conceded:home?score.away:score.home,...context,...stats});
 };
 for(const m of games)add(m.id,m.home,m.away,results[m.id],{round:m.round});
 for(const m of knockouts){
  const s=results[m.id];
  if(!m.home||!m.away||s?.homeId!==m.home||s?.awayId!==m.away||!Array.isArray(s.legs))continue;
  const last=m.bestOfThree?m.legs.length-1:m.single?0:1;
  for(let i=0;i<=last;i++){
   let score=m.bestOfThree?m.legs[i]:s.legs[i];
   if(!valid(score))continue;
   const reverse=i===1, decider=m.bestOfThree?i===2:i===last;
   const et=decider?m.extraTime:null, shootout=decider?m.penalties:null;
   if(et)score={home:score.home+(reverse?et.away:et.home),away:score.away+(reverse?et.home:et.away)};
   const penalties=shootout?(id===m.home?[shootout.home,shootout.away]:[shootout.away,shootout.home]):null;
   add(m.id+'-'+(i+1),reverse?m.away:m.home,reverse?m.home:m.away,score,{stage:m.stage,leg:m.single?null:i+1,...(m.bestOfThree?{bestOfThree:true}:{}),extraTime:!!et,penalties});
  }
 }
 return rows;
}
function playerTotals(id,games,results,knockouts,logs={}){
 const rows=playerMatchLog(id,games,results,knockouts,logs);
 const total={games:rows.length};
 for(const k of ['goals','conceded',...playerLogFields])
  total[k]=rows.length&&rows.every(m=>m[k]!==null)?rows.reduce((sum,m)=>sum+m[k],0):null;
 return total;
}
const model={schedule,valid,tally,resolve,rankHistory,bracket,playerTotals,playerMatchLog};
if(typeof module!=='undefined')module.exports=model;else root.LigaEngine=model;
})(globalThis);
