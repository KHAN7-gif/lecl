(() => {
  'use strict';
  const main = document.querySelector('#main');
  if (!main || typeof MutationObserver !== 'function') return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const duration = 250, stagger = 50, delayLimit = 250, maxAnimated = 18;
  const selector = '.fixture-line,.knockout-fixture,.my-fixture-row,.scorer-row,.player-card,.strip-game,.headline-panel>button,.tile,.match,.draw-slot,.draw-player-card,.comp-stand tbody>tr:not(.zone-label),.stand-table tbody>tr:not(.zone-label),.pinfo-metric,.feature-story';
  const pressSelector = 'button:not(:disabled), .btn:not([aria-disabled="true"]), a[role="button"]:not([aria-disabled="true"])';
  let pressed = null, source = null, sourceTime = 0;
  const animations = new WeakMap();
  const openDialogs = new WeakSet();
  const allow = () => !reduce?.matches && !document.documentElement.classList.contains('lecl-kiosk');
  const bounds = el => el.getBoundingClientRect();
  const inView = el => {
    const r = bounds(el);
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  };
  function run(el, frames, options) {
    if (!allow() || !el?.animate) return;
    animations.get(el)?.cancel();
    let animation; try { animation = el.animate(frames, { duration, easing: 'ease-out', fill: 'backwards', ...options }); } catch { return; }
    animations.set(el, animation);
    animation.onfinish = () => { if (animations.get(el) === animation) animations.delete(el); };
  }
  function enter(el, delay=0) {
    run(el, [{opacity: 0.45, translate: '0 7px'}, {opacity: 1, translate: '0 0'}], {delay});
  }
  function animateView() {
    if (!allow()) return;
    const leaf = Array.from(main.querySelectorAll(selector)).filter(inView);
    const items = [...Array.from(main.children).filter(el => {
      if(el.matches('dialog,[hidden]') || !inView(el)) return false;
      // Animate a card or its children, never both. Most sections have their own cards.
      return !leaf.some(child => child !== el && el.contains(child));
    }), ...leaf];
    const ordered = Array.from(new Set(items)).filter(el => !items.some(parent => parent !== el && parent.contains(el)));
    ordered.sort((a,b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    ordered.slice(0,maxAnimated).forEach((el, i) => enter(el, Math.min(i * stagger, delayLimit)));
  }
  function stampSource(event) {
    const target=event.target?.closest?.('button,a,[role="button"]');
    if (!target || target.matches(':disabled,[aria-disabled="true"]')) return;
    const r=bounds(target);
    source={x:r.left+r.width/2,y:r.top+r.height/2}; sourceTime=performance.now();
  }
  function revealDialog(dialog) {
    if(!dialog.open || openDialogs.has(dialog)) return;
    openDialogs.add(dialog);
    if(!allow()) return;
    const r=bounds(dialog);
    const anchor=source && performance.now()-sourceTime<1200 ? source : {x:r.left+r.width/2,y:r.top+r.height/2};
    const clamp=v=>Math.max(0,Math.min(100,v));
    const origin=clamp(100*(anchor.x-r.left)/Math.max(1,r.width))+'% '+clamp(100*(anchor.y-r.top)/Math.max(1,r.height))+'%';
    run(dialog,[{opacity:.15,scale:.94,translate:'0 7px',transformOrigin:origin},{opacity:1,scale:1,translate:'0 0',transformOrigin:origin}],{duration:270});
  }
  function release() {
    pressed?.classList.remove('lecl-pressed');
    pressed=null;
  }
  function press(event) {
    if (!allow() || event.button!==0) return;
    const target=event.target?.closest?.(pressSelector);
    if (!target || target.matches(':disabled,[aria-disabled="true"]')) return;
    release(); pressed=target; pressed.classList.add('lecl-pressed');
  }
  document.addEventListener('click',stampSource,true);
  document.addEventListener('pointerdown',press,{capture:true,passive:true});
  for(const event of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(event,release,{capture:true,passive:true});
  window.addEventListener('blur',release);
  reduce?.addEventListener?.('change',release);
  const observer = new MutationObserver(records => {
    let replaced = false;
    for (const r of records) {
      if(r.type==='childList' && r.target===main && Array.from(r.addedNodes).some(n=>n.nodeType===1&&!n.matches('dialog'))) replaced=true;
      if(r.type==='attributes' && r.target.matches('dialog')) {
        if(r.target.open) revealDialog(r.target); else openDialogs.delete(r.target);
      }
      if(r.type==='attributes' && r.target.matches('.hero-slide') && !r.target.hidden) enter(r.target);
      if(r.type==='childList') for (const node of r.addedNodes) if(node.nodeType===1 && node.matches('dialog')) revealDialog(node);
    }
    if(replaced) { release(); animateView(); }
  });
  observer.observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open']});
  animateView();
})();
