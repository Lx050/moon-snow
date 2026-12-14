(function () {
  var root = document.documentElement;
  var KEY = 'ms-progress', SIZE = 'ms-size', READ = 'ms-read';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // font size
  document.querySelectorAll('.size').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = Math.max(-2, Math.min(2, (parseInt(root.dataset.size || '0', 10) || 0) + parseInt(b.dataset.d, 10)));
      root.dataset.size = s; set(SIZE, s);
    });
  });

  var main = document.querySelector('main[data-ch]');
  var bar = document.querySelector('.prog i');
  if (main) {
    var ch = parseInt(main.dataset.ch, 10);
    var saved = null;
    try { saved = JSON.parse(get(KEY) || 'null'); } catch (e) {}
    if (saved && saved.ch === ch && saved.f > 0.02 && !location.hash) {
      requestAnimationFrame(function () {
        window.scrollTo(0, saved.f * (document.documentElement.scrollHeight - innerHeight));
      });
    }
    var t = null;
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      var f = h > 0 ? Math.min(1, scrollY / h) : 1;
      if (bar) bar.style.width = (f * 100).toFixed(1) + '%';
      document.body.classList.toggle('scrolled', scrollY > 160);
      clearTimeout(t);
      t = setTimeout(function () {
        set(KEY, JSON.stringify({ ch: ch, f: +f.toFixed(3) }));
        if (f > 0.9) {
          var r = {}; try { r = JSON.parse(get(READ) || '{}'); } catch (e) {}
          r[ch] = 1; set(READ, JSON.stringify(r));
        }
      }, 250);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || /input|textarea/i.test(e.target.tagName)) return;
      var a = e.key === 'ArrowLeft' ? document.querySelector('.pager .prev')
            : e.key === 'ArrowRight' ? document.querySelector('.pager .next') : null;
      if (a) location.href = a.href;
    });
  } else {
    addEventListener('scroll', function () { document.body.classList.toggle('scrolled', scrollY > 160); }, { passive: true });
  }

  // home: resume button and read marks
  var resume = document.querySelector('.resume');
  if (resume) {
    var p = null;
    try { p = JSON.parse(get(KEY) || 'null'); } catch (e) {}
    if (p && p.ch && !(p.ch === 1 && p.f < 0.05)) {
      var n = String(p.ch).padStart(2, '0');
      var link = document.querySelector('.part a[href="' + n + '.html"] .ct');
      resume.href = n + '.html';
      resume.textContent = '继续读 · ' + (link ? link.textContent : '第' + p.ch + '章');
      resume.hidden = false;
    }
    var r = {}; try { r = JSON.parse(get(READ) || '{}'); } catch (e) {}
    Object.keys(r).forEach(function (k) {
      var a = document.querySelector('.part a[href="' + String(k).padStart(2, '0') + '.html"]');
      if (a) a.classList.add('read');
    });
  }
})();


/* Fold-outs are separate from the generated text and are not needed to read it.
   This edition never invents a reply or copies a signature. */
(() => {
  'use strict';
  const page = document.documentElement;
  const chapter = document.querySelector('.chapter[data-ch]');
  const n = Number(chapter?.dataset.ch || 0);
  const cover = document.querySelector('.hero');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const end = chapter?.querySelector('.fin');
  const clamp = v => Math.min(1,Math.max(0,v));
  const smooth = v => {v=clamp(v); return v*v*(3-2*v)};
  const ink = '#263d4d';

  // Never bind to paragraph numbers: each passage survives a later editorial reflow.
  const keepsakes = {
    1:['校园卡的事还剩个尾巴','card'],
    5:['月色与雪色之外你是唯一','poem'],
    6:['感觉你不喜欢晚安','goodnight'],
    7:['十二月还没过完，他要学的','december'],
    11:['四月的雨下得没规律','rain'],
    14:['现在觉得，看不清的设计','page'],
    19:['有些帮助，只有在后来','december'],
    21:['我想先弄清楚原图里有什么','page'],
    24:['沈知雪买了五月五日','ticket'],
    28:['他把另一把椅子拉过来','seat']
  };
  let passage = null;
  if(keepsakes[n]){
    const [phrase,kind] = keepsakes[n];
    passage = [...chapter.querySelectorAll('.text p')].find(p=>p.textContent.includes(phrase));
    passage?.classList.add('memory',kind);
  }

  if(cover){
    const toc = document.createElement('a');
    toc.className='toc-link';
    toc.href='#toc';
    toc.textContent='目录';
    cover.querySelector('.cta').append(toc);
    cover.addEventListener('pointermove',e=>{
      if(reduce.matches || e.pointerType!=='mouse')return;
      const r=cover.getBoundingClientRect(),pos=clamp((e.clientX-r.left)/r.width);
      cover.style.setProperty('--aspect',((.5-pos)*5).toFixed(1)+'deg');
      cover.style.setProperty('--glow',(10+pos*82).toFixed(1)+'%');
    },{passive:true});
    cover.addEventListener('pointerleave',()=>{
      cover.style.removeProperty('--aspect');
      cover.style.removeProperty('--glow');
    });
  }

  // Deterministic soft-edged ink pools, lit from the right. The same sheet on
  // June 24 and 25, then a fresh sheet and the first stroke at the end of July.
  function dapple(x,y,w,h,amount,seed,colour){
    let d='';
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    const digit=v=>v.toFixed(1);
    for(let k=0;k<amount;k++){
      const angle=rand()*6.283, dist=Math.sqrt(rand());
      const xx=x+w*Math.cos(angle)*dist, yy=y+h*Math.sin(angle)*dist;
      const scale=rand()*1.55+.28;
      d+='<path transform="translate('+digit(xx)+' '+digit(yy)+') rotate('+digit(rand()*130-108)+') scale('+digit(scale)+')" opacity="'+(.15+rand()*.57).toFixed(2)+'" d="M-5 1Q-3 -4 2 -3L11 -1Q6 5 -5 1Z"/>';
    }
    return '<g fill="'+colour+'">'+d+'</g>';
  }
  function paperDefs(){
    return `<defs>
      <linearGradient id="midday" x1="0" y1="1" x2="1" y2="0">
        <stop stop-color="#466177"/><stop offset=".54" stop-color="#819099"/><stop offset="1" stop-color="#f8e8bd"/>
      </linearGradient>
      <linearGradient id="graphite">
        <stop stop-color="#a5b1b2"/><stop offset=".55" stop-color="#384b55"/><stop offset="1" stop-color="#102b38"/>
      </linearGradient>
      <filter id="wick" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence baseFrequency=".065 .13" type="fractalNoise" numOctaves="2" seed="6" result="grain"/>
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="5" xChannelSelector="R" yChannelSelector="B"/>
      </filter>
      <filter id="tooth" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" result="dust" seed="18"/>
        <feColorMatrix in="dust" type="saturate" values="0"/>
      </filter>
    </defs>`;
  }
  function steps(){
    let plane='',pencil='';
    for(let i=0;i<6;i++){
      const x=179-17*i, y=139+34*i, right=442+18*i, tilt=-8+i*2;
      const size=right-x;
      plane+=`<path d="M${x} ${y}l${size} ${tilt} 12 17 -${size+24} ${1-tilt}Z" fill="#f5efde"/>
        <path d="M${x-12} ${y+18}l${size+24} ${tilt-1} 4 15 -${size+33} ${2-tilt}Z" fill="url(#midday)" opacity="${.54+i*.07}"/>`;
      pencil+=`<path class="etched" pathLength="1" d="M${x-13} ${y+18}q${size*.69} ${tilt*.4-2} ${size+26} ${tilt-1}" stroke-width="${1.3+i*.2}"/>
        <path class="etched" pathLength="1" d="M${x-8} ${y+21}l${size-13} ${tilt}" stroke-width=".72" opacity=".67"/>`;
    }
    return `<svg viewBox="0 0 680 440" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${paperDefs()}
    <g class="wash">
      <g fill="#7f9497" opacity=".27" filter="url(#wick)">
        <path d="M108 147L211 126 365 112 431 104 557 129 584 141 412 144Z"/>
        <path d="M68 342L257 317 552 301 598 303 487 345 461 353 247 359 215 366 90 354Z"/>
        <path d="M87 300L128 198 216 105 229 121 176 185 122 307Z"/>
      </g>
      <path d="M151 145L437 133 556 347 65 349Z" fill="#a6b3ad" opacity=".4" filter="url(#wick)"/>
      ${plane}
      <path d="M119 348L498 327 557 348 143 374Z" fill="#758793" opacity=".2" filter="url(#wick)"/>
      <path d="M525 179L488 207 480 225 348 251 398 264 236 297 290 307 185 332 344 306 356 284 448 267 462 241 546 224Z" fill="#405965" opacity=".4" filter="url(#wick)"/>
      <g filter="url(#wick)">
        ${dapple(504,174,77,53,77,47,'#778d87')}
        ${dapple(463,253,72,42,70,56,'#3a515a')}
        ${dapple(375,284,90,37,40,89,'#5c7179')}
        ${dapple(339,320,83,21,39,123,'#819092')}
        ${dapple(478,244,31,22,30,26,'#233946')}
      </g>
      <g opacity=".56" fill="#eee5cc">${dapple(420,266,48,29,15,622,'#fff8e4')}</g>
    </g>
    <g stroke="url(#graphite)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${pencil}
      <path class="etched" pathLength="1" stroke="#536873" stroke-width="1.5" d="M75 351l3 -22 17 -17 1 -17 14 -17 5 -16 13 -18 6 -16 10 -17 5 -17 15 -20 4 -15 15 -21"/>
      <path class="etched" pathLength="1" stroke="#4d616c" stroke-width="1" d="M64 350L171 140 224 125M55 354L145 347M255 352L391 349M493 350L581 344M196 122L415 114M178 133L262 131"/>
      <path class="etched" pathLength="1" stroke="#273f4b" stroke-width="5.6" d="M409 61L447 63L550 253L578 256"/>
      <path class="etched" pathLength="1" stroke="#2a404d" stroke-width="4.1" d="M435 65L435 150M483 133L484 220M540 239L537 318M566 255L565 334"/>
      <path class="etched" pathLength="1" stroke="#415966" stroke-width="1.4" d="M439 93L491 181 546 282M422 58L448 59 557 251M433 61L432 151M536 245L533 319M568 259L569 323"/>
      <path class="etched" pathLength="1" stroke="#2c4654" stroke-width="1.1" d="M515 318l21 -5 13 4 -25 4M472 221l13 -6 9 3 -16 5"/>
      <path class="etched" pathLength="1" stroke="#566672" stroke-width=".8" opacity=".74" d="M78 334l30 -3 -12 4 29 -3 -2 2 49 1 M98 341l75 -4 -23 3 M133 344l38 -2 M74 350l112 -2 -8 2 82 -4"/>
    </g>
    <rect width="680" height="440" filter="url(#tooth)" opacity=".12"/>
    </svg>`;
  }
  function july(){
    return `<svg viewBox="0 0 680 440" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${paperDefs()}
      <g opacity=".94" filter="url(#wick)">
        <path fill="#dfdfce" d="M55 60L309 87L315 238 47 283Z"/>
        <path fill="#ecdfc4" d="M316 98L561 67L571 198 313 240Z"/>
        <path fill="#b0bdb2" d="M72 274L460 204 601 211 343 285 65 306Z"/>
        <path fill="#e8dcc1" d="M140 305L600 202 635 247 439 286 364 293 441 302 246 343Z"/>
        <path fill="#40565d" d="M132 102L240 111 239 249 132 267Z"/>
        <path fill="#9caeaa" d="M135 105L186 127 185 236 135 265Z"/>
        <path fill="#b7c4b3" d="M184 236L225 212 215 142 236 113 239 248 179 259Z"/>
        <path fill="#f5e9c4" d="M200 130L230 122 228 212 199 228Z"/>
        <path fill="#fff4ce" d="M198 228L225 210 386 287 288 306Z"/>
        ${dapple(397,226,89,35,45,934,'#808f88')}
        ${dapple(497,241,92,27,59,41,'#9ca89b')}
      </g>
      <g fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".75">
        <path d="M61 70L311 95 534 74M312 96L315 236 541 199M76 282L288 243M129 268L127 98 244 106 245 247M132 265L135 105 238 114 238 245L137 265M137 107L183 130 181 235 137 263M144 124L177 137 175 168 143 164ZM144 175L175 178 174 228 144 245ZM196 133L228 123 227 211 197 225M76 289L209 267M325 244L553 204M258 300L284 298M490 274L606 253"/>
        <path d="M130 269L139 277 249 253 246 247M126 274L135 282 253 255M117 91L119 258M247 106L249 211M317 124L318 211M69 64L296 90M320 89L451 74" opacity=".44"/>
        <circle cx="168" cy="172" r="2.6" fill="${ink}"/>
      </g>
      <g class="canopy">
        <path fill="#495f62" d="M536 227C514 204 526 162 535 124Q513 91 462 59Q519 81 544 113Q581 64 608 22Q602 63 568 108Q539 154 552 215Z"/>
        <path d="M541 128Q434 107 415 50M556 112L645 66M526 82L521 17M495 78L413 64M595 76L581 27M549 160Q508 133 480 136" fill="none" stroke="#506764" stroke-width="2.9"/>
        ${dapple(502,79,114,57,120,303,'#718679')}
        ${dapple(586,72,63,52,58,811,'#445d59')}
        ${dapple(425,103,65,41,47,52,'#809688')}
        ${dapple(569,140,80,46,45,304,'#607a70')}
      </g>
      <g stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M402 245L443 238 471 247 425 256Z" fill="#b7a17f"/>
        <path d="M403 246L405 252 425 262 471 253 471 247M409 255L402 285M424 263L421 296M461 255L467 284M447 257L449 273M420 278L463 269M404 270L422 279"/>
      </g>
      <g fill="none" stroke-width="1.3" stroke="#586f73" opacity=".46"><path d="M358 296L492 277 555 287M415 295L516 284M413 301L461 294M381 285L389 284M390 282L401 282"/></g>
      <path d="M66 314L396 283 642 372 609 448H120Z" fill="#85999b" opacity=".25"/>
      <path d="M72 319L393 290 656 398 631 446H121Z" fill="#fbf6e9" stroke="#bbbfaf" stroke-width="1.25"/>
      <circle class="ink-dot" cx="218" cy="365" r="4.7" fill="${ink}"/>
      <g fill="none" stroke="${ink}" stroke-linecap="round" pathLength="1" filter="url(#wick)">
        <path class="final-ink" pathLength="1" d="M218 365Q244 362 282 362T381 352" stroke-width="5"/>
        <path class="final-ink" pathLength="1" d="M218 367Q244 362 279 364T392 353" stroke-width="1.8" opacity=".76"/>
      </g>
      <rect width="680" height="440" filter="url(#tooth)" opacity=".105"/>
    </svg>`;
  }
  let panel=null;
  if(end && [29,30,32].includes(n)){
    const turn=n===30;
    panel=document.createElement(turn?'button':'div');
    panel.className='paper-watch '+(n===29?'wash-panel':n===30?'two-dates':'last-stroke');
    const side='<span class="paper-side paper-front">'+(n===32?july():steps())+'</span>';
    if(turn){
      panel.type='button';
      panel.setAttribute('aria-pressed','false');
      panel.setAttribute('aria-label','翻到画背，查看两行铅笔字');
      panel.innerHTML=`<span class="sheet" aria-hidden="true">${side}
        <span class="paper-side paper-back"><span class="inscription">江砚舟<br>二〇二六年六月二十<span class="four">四</span>日</span>
          <span class="received">六月二十五日收到</span>
        </span></span>
        <span class="paper-caption" aria-hidden="true"><svg viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.1">
          <path d="M7 10V2h14v8M7 15v3h14v-3M25 8Q30 14 14 14Q-2 14 3 8M25 3v5h-5"/>
        </svg><span>翻到画背</span></span>`;
      panel.addEventListener('click',()=>{
        const back=panel.getAttribute('aria-pressed')==='false';
        panel.setAttribute('aria-pressed',String(back));
        panel.setAttribute('aria-label',back?'江砚舟，二〇二六年六月二十四日。六月二十五日收到。翻回正面':'翻到画背，查看两行铅笔字');
        panel.querySelector('.paper-caption span').textContent=back?'翻回正面':'翻到画背';
      });
    }else{
      panel.setAttribute('role','img');
      panel.setAttribute('aria-label',n===29?'六月，几级略歪的台阶，扶手下积了一小块墨。':'七月的门开着，树下放了张凳子。新纸上落下第一笔。');
      panel.innerHTML='<span class="sheet">'+side+'</span>';
    }
    end.before(panel);
  }

  // Only animate while the reader is moving. The still scene shows all the ink.
  const breaks=[...document.querySelectorAll('.brk')];
  let frame=0,geometry=null;
  function measure(){
    const top=scrollY;
    const bounds=el=>{
      const r=el.getBoundingClientRect();
      return {mid:r.top+top+r.height/2,h:r.height};
    };
    geometry={h:innerHeight,marks:breaks.map(bounds),passage:passage&&bounds(passage),panel:panel&&bounds(panel)};
  }
  function draw(){
    frame=0;
    if(reduce.matches){
      page.style.removeProperty('--north');page.style.removeProperty('--aspect');
      cover?.style.removeProperty('--aspect');cover?.style.removeProperty('--glow');
      panel?.style.removeProperty('--reveal');passage?.style.removeProperty('--recall');
      breaks.forEach(b=>b.style.removeProperty('--tide'));
      return;
    }
    if(!geometry)measure();
    const g=geometry,h=g.h,y=scrollY,mid=y+h*.55;
    const a=smooth(y/Math.max(1,Math.min(550,h)));
    page.style.setProperty('--north',(a*22).toFixed(1)+'px');
    page.style.setProperty('--aspect',(-a*3).toFixed(1)+'deg');
    breaks.forEach((b,i)=>{
      const d=Math.abs(g.marks[i].mid-mid);
      if(d<=h*.64)b.style.setProperty('--tide',smooth(1-d/(h*.55)).toFixed(3));
    });
    if(passage){
      const d=g.passage.mid-mid;
      const f=n===6?smooth(.5+d/h):smooth(1-Math.abs(d)/(h*.61));
      passage.style.setProperty('--recall',f.toFixed(3));
    }
    if(panel&&n!==30){
      const extent=document.documentElement.scrollHeight-h;
      const from=g.panel.mid-g.panel.h*.24-h;
      const to=Math.max(from+1,Math.min(extent-16,g.panel.mid-h*.5));
      panel.style.setProperty('--reveal',smooth((y-from)/(to-from)).toFixed(3));
    }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(draw)}
  function reset(){geometry=null;queue()}
  addEventListener('scroll',()=>{if(!reduce.matches)queue()},{passive:true});
  addEventListener('resize',reset,{passive:true});
  addEventListener('pageshow',reset);
  reduce.addEventListener?.('change',reset);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(reset);
    observer.observe(chapter||cover||document.body);
  }
  document.fonts?.ready.then(reset);
  reset();
})();
