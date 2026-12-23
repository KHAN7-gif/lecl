const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const main={innerHTML:'',listeners:{},addEventListener(k,v){this.listeners[k]=v;},querySelector(){return {focus(){}};}};
const nav={innerHTML:'',querySelectorAll(){return [];},contains(){return false;}},hooks={},clickHooks={},location={hash:''};
const world={location,structuredClone,document:{querySelector:s=>s==='#nav'?nav:main,addEventListener(k,v){clickHooks[k]=v;}},requestAnimationFrame(){},window:{scrollTo(){},addEventListener(k,v){hooks[k]=v;}}};
vm.createContext(world);
for(const file of ['data/individu.js','data/reference-uefa.js','js/engine.js','js/app.js']){
 vm.runInContext(fs.readFileSync(file,'utf8'),world,{filename:file});
 if(file==='js/engine.js')world.window.LigaEngine=world.LigaEngine;
}
function show(id){location.hash='#'+id;hooks.hashchange();}
function click(selector,dataset={}){clickHooks.click({target:{closest:s=>s===selector?{dataset}:null}});}
assert.equal((nav.innerHTML.match(/<button/g)||[]).length,4);
for(const text of ['Home','Competition','My Fixtures','More'])assert(nav.innerHTML.includes(text));
assert.equal((main.innerHTML.match(/data-hero-go=/g)||[]).length,3);
assert.doesNotMatch(main.innerHTML,/hero-organizer|Organized by MAIDA ESPORTS/);
for(const f of ['index.html','tv.html'])assert.match(fs.readFileSync(f,'utf8'),/<header>[^]*?<small class="header-organizer">Organized by MAIDA ESPORTS<\/small>[^]*?<\/header>/);
assert(main.innerHTML.includes('Explore the league draw'));assert.equal((main.innerHTML.match(/class="strip-game"/g)||[]).length,6);
// A stale reference script cannot replace the shared Labuan roster in Demo.
show('matches');assert(!main.innerHTML.includes('Barcelona'));click('[data-demo-toggle]');
assert(main.innerHTML.includes('P1A1'));assert(!main.innerHTML.includes('Barcelona'));
assert.match(main.innerHTML,/>FT<\/strong>/);
show('table');
click('[data-table-mode]',{tableMode:'full'});
assert(main.innerHTML.includes('comp-table-swipe')&&main.innerHTML.includes('comp-sticky-points')&&main.innerHTML.includes('>GS</th>'));
click('[data-table-mode]',{tableMode:'ties'});
assert(main.innerHTML.includes('comp-ties')&&main.innerHTML.includes('>PO</th>'));
assert(!main.innerHTML.includes('>GDO<')&&!main.innerHTML.includes('>GSO<')&&!main.innerHTML.includes('>DP<')&&!main.innerHTML.includes('>CC<'));
show('top8');
for(const stage of ['Play-off','Round of 16','Quarter-finals','Semi-finals','Final'])assert(main.innerHTML.includes('>'+stage+'</button>'));
assert(main.innerHTML.includes('Silver Path')&&main.innerHTML.includes('Blue Path'));
click('[data-bracket-round]',{bracketRound:'4'});assert.match(main.innerHTML,/Champion: P[1-4][A-D][1-9]/);
assert.doesNotMatch(main.innerHTML,/Barcelona|Real Madrid/);
click('[data-demo-toggle]');show('matches');assert.doesNotMatch(main.innerHTML,/>FT<\/strong>/);
console.log('PASS: Demo simulates the Labuan roster, without overwriting recorded results.');
