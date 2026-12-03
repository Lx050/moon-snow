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
