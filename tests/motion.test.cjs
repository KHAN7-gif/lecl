const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync('js/motion.js','utf8');
function harness({reduced=false,kiosk=false}={}){
 const calls=[],events={},winEvents={},rank=[];
 const rect=(x,y,w,h)=>({left:x,top:y,width:w,height:h,right:x+w,bottom:y+h});
 function element(name,bbox,children=[]){
  const classes=new Set();
  const el={name,nodeType:1,hidden:false,open:false,children,classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)},matches:s=>name==='dialog'&&s.includes('dialog'),getBoundingClientRect:()=>bbox,contains:child=>children.includes(child),compareDocumentPosition(other){return rank.indexOf(el)<rank.indexOf(other)?4:2},animate(frames,options){calls.push({name,frames,options});return{cancel(){}}}};
  rank.push(el);return el;
 }
 let head=element('heading',rect(0,0,390,50)),rows=Array.from({length:7},(_,i)=>element('row'+i,rect(0,70+i*50,390,48))),section=element('section',rect(0,70,390,350),rows),button=element('button',rect(10,500,55,40)),dialog=element('dialog',rect(40,150,310,350));
 const main=element('main',rect(0,0,390,600),[head,section]);main.querySelectorAll=()=>rows;
 let callback;
 const context={document:{querySelector:()=>main,documentElement:{classList:{contains:()=>kiosk}},addEventListener:(k,f)=>events[k]=f},window:{innerHeight:650,innerWidth:390,matchMedia:()=>({matches:reduced,addEventListener(){}}),addEventListener:(k,f)=>winEvents[k]=f},Node:{DOCUMENT_POSITION_FOLLOWING:4},MutationObserver:class{constructor(cb){callback=cb}observe(){}},performance:{now:()=>100},WeakMap,WeakSet,Set,Array,Math};
 vm.createContext(context);vm.runInContext(script,context);
 return{calls,events,winEvents,callback,main,head,rows,button,dialog};
}
let h=harness();assert.equal(h.calls.length,8);
assert.deepEqual(h.calls.map(x=>x.options.delay),[0,50,100,150,200,250,250,250]);
assert.ok(h.calls.every(x=>x.options.duration===250&&x.options.easing==='ease-out'));
h.events.pointerdown({button:0,target:{closest:()=>h.button}});assert.ok(h.button.classList.contains('lecl-pressed'));
h.events.pointerup({});assert.ok(!h.button.classList.contains('lecl-pressed'));
h.events.click({target:{closest:()=>h.button}});h.dialog.open=true;
h.callback([{type:'attributes',target:h.dialog}]);let last=h.calls.at(-1);
assert.equal(last.name,'dialog');assert.equal(last.options.duration,270);assert.equal(last.frames[0].transformOrigin,'0% 100%');
assert.equal(harness({reduced:true}).calls.length,0);
assert.equal(harness({kiosk:true}).calls.length,0);
for(const name of ['index.html','tv.html','dist/index.html','dist/tv.html']){const html=fs.readFileSync(name,'utf8');assert.match(html,/styles\/motion\.css\?v=motion-1/);assert.match(html,/js\/motion\.js\?v=motion-1/);}
assert.equal(fs.readFileSync('dist/js/motion.js','utf8'),script);
assert.equal(fs.readFileSync('dist/styles/motion.css','utf8'),fs.readFileSync('styles/motion.css','utf8'));
console.log('PASS: 50ms stagger, 250ms easing, press/release, modal origin, reduced motion and TV kiosk safety.');
