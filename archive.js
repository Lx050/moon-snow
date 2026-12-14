/* Reading changes the light, never the content. Scrolling backwards unwinds it. */
(() => {
  'use strict';
  const root = document.documentElement;
  const scene = document.getElementById('window');
  const lamp = scene.querySelector('button');
  const quiet = document.getElementById('quiet');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 720px)');
  const chapters = Array.from(document.querySelectorAll('#record > section'));
  const fifth = document.getElementById('c5');
  const names = [...document.querySelectorAll('.n')];
  const pair = [...document.querySelectorAll('.strands path')];
  const crossing = document.querySelector('.strata');
  const clamp = t => Math.min(1,Math.max(0,t));
  const ease = t => { t=clamp(t); return t*t*(3-2*t); };
  let tick = 0, current = -1, measured = null;
  const stop = () => motion.matches || root.classList.contains('still');
  const light = () => {
    const dark = scene.classList.toggle('dark');
    lamp.setAttribute('aria-pressed',String(dark));
    lamp.lastElementChild.textContent = dark ? '点灯' : '熄灯';
  };
  lamp.hidden = quiet.hidden = false;
  lamp.addEventListener('click',light);
  quiet.addEventListener('click',() => {
    const s = root.classList.toggle('still');
    quiet.setAttribute('aria-pressed',String(s));
    quiet.textContent = s ? '图文' : '静读';
    refresh();
  });
  // Two traces (not a chart of invented quantities). No figures, no labels.
  const rail = document.createElement('aside');
  rail.className = 'echo'; rail.setAttribute('aria-hidden','true');
  rail.innerHTML = '<svg viewBox="0 0 78 360" fill="none"><circle cx="39" cy="55" r="28" stroke="var(--line)"/><path class="arc" d="M39 27a28 28 0 0 1 0 56Z" fill="var(--lake)" opacity=".16"/><g stroke-width="1.25"><path class="a" stroke="var(--rust)" d="M12 93C8 132 67 155 40 198S24 250 34 320"/><path class="b" stroke="var(--lake)" d="M66 93C75 150 4 145 33 194S56 276 43 320"/></g><circle class="point-a" fill="var(--rust)" r="3"/><circle class="point-b" fill="var(--lake)" r="3"/><path class="folio" stroke="var(--lake)" d="M22 307H56V340H22ZM26 311H52V336H26Z"/></svg>';
  document.body.append(rail);
  const curves = [rail.querySelector('.a'),rail.querySelector('.b')];
  const pins = [rail.querySelector('.point-a'),rail.querySelector('.point-b')];
  const lens = curves.map(e=>e.getTotalLength());
  const folio = rail.querySelector('.folio');
  const pulse = rail.querySelector('.arc');
  const phase = (at,start,end) => clamp((at-start)/Math.max(1,end-start));
  function geometry(){
    const h = innerHeight, y = scrollY;
    const rect = node => {const r=node.getBoundingClientRect(); return {start:r.top+y,end:r.bottom+y,size:r.height}};
    measured = {h,scene:rect(scene),chapters:chapters.map(rect),table:rect(crossing),fifth:rect(fifth.querySelector('.chat')),pins:names.map(rect),wide:innerWidth>1100};
  }
  function refresh(){
    measured=null;
    if(!tick)tick=requestAnimationFrame(paint);
  }
  function paint(){
    tick=0;
    if (!measured) geometry();
    const m=measured, y=scrollY, height=m.h, line=y+height*.53;
    const quietNow=stop();
    const range=m.chapters;
    const index = range.reduce((i,b,n) => b.start<=line ? n : i,-1);
    if(index!==current) {
      if(current >= 0) chapters[current].classList.remove('current');
      if(index>=0)chapters[index].classList.add('current');
      current=index;
    }
    rail.hidden = quietNow || !m.wide || line<range[0].start || line>range[9].end;
    if (quietNow) {
      scene.style.cssText=''; fifth.style.removeProperty('--lamp-light');
      names.forEach(e=>e.classList.remove('past'));
      pair.forEach(e=>{e.style.strokeDasharray='';e.style.strokeDashoffset=''});
      return;
    }
    if (y<m.scene.end+20) {
      const a=ease(phase(y,0,m.scene.end));
      scene.style.setProperty('--pass',(a*60).toFixed(1)+'px');
      scene.style.setProperty('--bank',(a*9).toFixed(1)+'px');
      scene.style.setProperty('--ripple',(Math.sin(a*6.28)*9).toFixed(1)+'px');
      scene.style.setProperty('--bend',(a*-3.8).toFixed(2)+'deg');
    }
    if (!rail.hidden){
      const from=range[0].start,to=range[9].end;
      const travel=phase(line,from,to);
      curves.forEach((e,i)=>{
        const length=lens[i];
        const p=e.getPointAtLength(length*travel);
        e.style.strokeDasharray=length; e.style.strokeDashoffset=length*(1-travel);
        pins[i].setAttribute('cx',p.x); pins[i].setAttribute('cy',p.y);
      });
      folio.style.opacity=ease((travel-.87)/.09);
      pulse.style.transform='rotate('+(travel*180)+'deg)';
    }
    if (m.fifth.end>y-40 && m.fifth.start<y+height+40) {
      const evening=ease(phase(line,m.fifth.start,m.fifth.end));
      fifth.style.setProperty('--lamp-light',(1-evening*.96).toFixed(3));
    }
    if (m.table.end>y-40 && m.table.start<y+height+40) {
      const f=phase(line,m.table.start-height*.27,m.table.end+height*.12);
      names.forEach((n,i)=>n.classList.toggle('past',narrow.matches?m.pins[i].start<=line:f>i/7));
      pair.forEach(e=>{e.style.strokeDasharray='1';e.style.strokeDashoffset=String(1-ease(f*1.35));});
    }
  }
  pair.forEach(e=>e.setAttribute('pathLength','1'));
  scene.addEventListener('pointermove',e=>{
    if(stop()||e.pointerType!=='mouse')return;
    const r=scene.getBoundingClientRect();
    scene.style.setProperty('--sweep',((e.clientX-r.left)/r.width*18-9).toFixed(1)+'px');
  },{passive:true});
  scene.addEventListener('pointerleave',()=>scene.style.removeProperty('--sweep'));
  function onScroll(){if(!tick&&!stop())tick=requestAnimationFrame(paint)}
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('pageshow',refresh);
  addEventListener('resize',refresh,{passive:true});
  if('ResizeObserver' in window){
    const resize = new ResizeObserver(refresh);
    resize.observe(document.getElementById('record'));resize.observe(scene);
  }
  if(motion.addEventListener)motion.addEventListener('change',refresh);
  if(document.fonts)document.fonts.ready.then(refresh);
  refresh();
})();
