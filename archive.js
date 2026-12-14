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


/* Two threads from one window. They pass the address forms and the silence,
   then go under the glass together, still two lines. */
(() => {
  'use strict';
  const root=document.documentElement, body=document.body;
  const scene=document.getElementById('window'), glass=scene?.querySelector('.cut');
  const original=[...document.querySelectorAll('#record > section')];
  const finish=document.querySelector('.framing');
  const head=document.querySelector('.stats');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  if(!glass||!finish||!head||original.length!==10)return;
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('class','archive-binding');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('focusable','false');
  svg.innerHTML='<defs></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round"></g>';
  const defs=svg.querySelector('defs'), layer=svg.querySelector('g');
  const paths=[];
  for(const [label,light,dusk,late,width] of [
    ['warm','#fad8a9','#b5815f','#ad6444',1.28],['cold','#eaf5f5','#6f9ea7','#4e8194',1.18]
  ]){
    const grad=document.createElementNS(ns,'linearGradient');
    grad.id='binding-'+label;
    grad.setAttribute('gradientUnits','userSpaceOnUse');
    for(const [offset,colour] of [[0,light],[.18,dusk],[.47,late],[.84,dusk],[1,light]]){
      const stop=document.createElementNS(ns,'stop');
      stop.setAttribute('offset',offset);
      stop.setAttribute('stop-color',colour);
      grad.appendChild(stop);
    }
    defs.appendChild(grad);
    const color='url(#'+grad.id+')';
    const el=document.createElementNS(ns,'path'),ghost=el.cloneNode(),tint=el.cloneNode(),dot=document.createElementNS(ns,'circle');
    for(const p of [el,ghost,tint]){
      p.setAttribute('stroke',color);
      p.setAttribute('stroke-width',width);
    }
    ghost.classList.add('unread');tint.setAttribute('stroke-width',width*3.7);
    tint.setAttribute('opacity','.15');
    dot.setAttribute('r',label==='warm'?2.8:2.45);
    dot.setAttribute('fill',late);
    layer.append(ghost,tint,el,dot);
    paths.push({el,ghost,tint,dot,grad});
  }
  body.appendChild(svg);
  let geometry=null,frame=0;
  const clamp=(n)=>Math.min(1,Math.max(0,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  const number=n=>Math.round(n*10)/10;
  function geometryFor(path,measurements,i){
    const {gutter,cover,spread,stats,stops,art}=measurements;
    const x=gutter+i*6;
    const start={x:cover.left,y:cover.top+cover.height*(i?746:733)/754};
    const mobile=innerWidth<=720;
    const turn=mobile ? start.y+2 : Math.max(cover.bottom-2,spread.bottom-18);
    const feed=mobile?start.y+14:Math.max(turn+6,stats.top-12);
    const lastX=art.left+art.width*(i?211:204)/608;
    const lastY=art.top+art.width*(i?72:65)/608;
    const elbow=art.top-10;
    let d='M'+number(start.x)+' '+number(start.y),tail=start;
    function to(q,x1,y1,x2,y2){
      if(q.y-tail.y<.5)return;
      const low=tail.y, high=q.y;
      d+=' C'+[x1,Math.min(high,Math.max(low,y1)),x2,Math.min(high,Math.max(low,y2)),q.x,q.y].map(number).join(' ');
      tail=q;
    }
    to({x:start.x,y:turn},start.x,start.y,start.x,turn-1);
    to({x,y:feed},start.x,turn+4,x,feed-2);
    stops.forEach((stop,j)=>{
      const sep=measurements.wide?(j<4?6:j===4?16:j===5?13:j===6?9:6):(j<4?5:j===4?8:j===5?7:j===6?6:5);
      const amp=measurements.wide ? 7.7 : 1.8;
      const y=stop.top+15;
      const nextX=i?(gutter+sep+amp*Math.sin(j*1.7)):gutter-amp*Math.sin(j*1.7);
      const room=y-tail.y;
      to({x:nextX,y},tail.x,tail.y+room*.52,nextX,y-room*.15);
    });
    to({x:art.left-4-i*6,y:elbow},tail.x,tail.y+(elbow-tail.y)*.4,art.left-4-i*6,elbow-30);
    const distance=lastY-elbow;
    to({x:lastX,y:lastY},art.left+10,elbow+distance*.64,lastX-41,lastY-8);
    for(const p of [path.el,path.ghost,path.tint])p.setAttribute('d',d);
    const L=path.el.getTotalLength();
    for(const p of [path.el,path.tint])p.setAttribute('stroke-dasharray',L);
    for(const [key,value] of [['x1',0],['x2',0],['y1',start.y],['y2',lastY]])path.grad.setAttribute(key,value);
    path.length=L;path.start=start.y;path.end=lastY;
    // Sample only when layout changes. The monotone y-table keeps scrolling cheap.
    const count=Math.max(16,Math.ceil((lastY-start.y)/8));
    path.samples=Array.from({length:count+1},(_,j)=>{
      const l=L*j/count;const p=path.el.getPointAtLength(l);
      return {x:p.x,y:p.y,l};
    });
  }
  function measure(){
    const v=document.documentElement,y=scrollY;
    const rect=node=>{
      const b=node.getBoundingClientRect();
      return {top:b.top+y,bottom:b.bottom+y,left:b.left,right:b.right,width:b.width,height:b.height};
    };
    const art=rect(finish.querySelector('svg'));
    const span=rect(document.getElementById('record'));
    const spread=rect(document.querySelector('.spread'));
    const edge=rect(document.querySelector('.archive-root'));
    const width=v.clientWidth,height=Math.ceil(art.bottom+2);
    const gutter=width>1060?Math.max(8,Math.min(span.left-24,edge.left+8)):Math.max(6,Math.min(10,edge.left-13));
    geometry={wide:width>1060,width,height,gutter,spread,cover:rect(glass),stats:rect(head),stops:original.map(rect),art};
    svg.setAttribute('width',width);
    svg.setAttribute('height',height);
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    paths.forEach((p,i)=>geometryFor(p,geometry,i));
  }
  function sample(path,y){
    const a=path.samples;
    if(y<=path.start)return a[0];
    if(y>=path.end)return a.at(-1);
    let lo=0,hi=a.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(a[mid].y<y)lo=mid;else hi=mid;
    }
    const t=clamp((y-a[lo].y)/Math.max(.01,a[hi].y-a[lo].y));
    return {x:mix(a[lo].x,a[hi].x,t),y,l:mix(a[lo].l,a[hi].l,t)};
  }
  function draw(){
    frame=0;
    const still=reduce.matches||root.classList.contains('still');
    svg.toggleAttribute('hidden',still);
    if(still){
      finish.style.removeProperty('--framed');
      original.forEach(e=>e.style.removeProperty('--margin-light'));
      return;
    }
    if(!geometry)measure();
    const {cover,stops,art}=geometry,h=innerHeight, y=scrollY, cursor=y+h*.56;
    svg.style.visibility=cursor>paths[0].start?'visible':'hidden';
    const dark=scene.classList.contains('dark')?.68:1;
    paths.forEach((p,i)=>{
      // The second strand holds through the farewell, then catches up.
      const wait=i===0?24*ease((cursor-stops[4].top+100)/200)*(1-ease((cursor-stops[6].top)/310)):0;
      const q=sample(p,cursor-wait);
      p.dot.setAttribute('cx',number(q.x));p.dot.setAttribute('cy',number(q.y));
      p.dot.setAttribute('opacity',dark*(q.l===p.length?.13:1));
      p.el.setAttribute('stroke-dashoffset',number(p.length-q.l));
      p.tint.setAttribute('stroke-dashoffset',number(p.length-q.l));
    });
    finish.style.setProperty('--framed',ease((cursor-art.top+6)/Math.max(12,art.height*.26)).toFixed(3));
    stops.forEach((r,i)=>{
      const visible=cursor>r.top-120&&cursor<r.bottom+120;
      if(visible)original[i].style.setProperty('--margin-light',ease(1-Math.abs(cursor-(r.top+r.bottom)/2)/Math.max(80,r.height*.61)).toFixed(3));
    });
  }
  function queue(){if(!frame)frame=requestAnimationFrame(draw)}
  function reset(){geometry=null;queue()}
  addEventListener('scroll',()=>{if(!reduce.matches&&!root.classList.contains('still'))queue()},{passive:true});
  addEventListener('resize',reset,{passive:true});
  addEventListener('pageshow',reset);
  document.getElementById('quiet')?.addEventListener('click',reset);
  scene.querySelector('button')?.addEventListener('click',queue);
  reduce.addEventListener?.('change',reset);
  document.fonts?.ready.then(reset);
  if('ResizeObserver' in window){
    const ro=new ResizeObserver(reset);
    [head,glass,...original,finish].forEach(e=>ro.observe(e));
  }
  reset();
})();
