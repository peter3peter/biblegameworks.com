// The reading quiz on the story pages and the verse quiz (/<lang>/bible-quiz/). Nothing is stored or sent anywhere.
(function () {
  document.querySelectorAll('.rq').forEach(function (box) {
    box.querySelectorAll('.q').forEach(function (q) {
      var say = q.querySelector('.say');
      q.querySelectorAll('button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (q.classList.contains('done')) return;
          var ok = btn.dataset.ok === '1';
          btn.classList.add(ok ? 'ok' : 'no');
          if (ok) q.classList.add('done'); else btn.disabled = true;
          say.textContent = ok ? box.dataset.right : box.dataset.wrong;
        });
      });
    });
  });

  var root = document.getElementById('vq');
  if (!root) return;
  var w = JSON.parse(root.dataset.words), data, round, at, score, hard = 0, N = 10;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, cls, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function fill(s) { return s.replace('{s}', score).replace('{n}', N); }
  function start(level) {
    hard = level; at = 0; score = 0;
    // One verse per book in a round, so the answers differ.
    var used = {};
    round = shuffle(data.items.filter(function (x) { return x.h === hard; })).filter(function (x) { if (used[x.b]) return false; used[x.b] = 1; return true; }).slice(0, N);
    ask();
  }
  function levels() {
    var p = el('p', 'levels');
    p.appendChild(button(w.easy, 'go', function () { start(0); }));
    p.appendChild(button(w.hard, 'go', function () { start(1); }));
    return p;
  }
  function ask() {
    var x = round[at], names = {}, no = (data.avoid[x.b] || []).concat(x.b);
    data.books.forEach(function (b) { names[b[0]] = b[1]; });
    var wrong = shuffle(data.books.map(function (b) { return b[0]; }).filter(function (c) { return no.indexOf(c) < 0; })).slice(0, 3);
    root.textContent = '';
    var box = el('div', 'q'), say = el('p', 'say');
    say.setAttribute('aria-live', 'polite');
    box.appendChild(el('p', 'count', w.n.replace('{i}', at + 1).replace('{n}', N)));
    box.appendChild(el('p', 'phrase', x.t));
    box.appendChild(el('p', 'ask', w.q));
    var opts = el('div', 'opts');
    shuffle(wrong.concat(x.b)).forEach(function (c) {
      var b = button(names[c], '', function () {
        if (box.classList.contains('done')) return;
        box.classList.add('done');
        if (c === x.b) { score++; b.classList.add('ok'); } else { b.classList.add('no'); opts.querySelector('[data-c="' + x.b + '"]').classList.add('ok'); }
        say.appendChild(el('strong', '', x.r));
        say.appendChild(document.createTextNode(' · '));
        var a = el('a', '', w.story); a.href = w.stories + x.s + '/'; a.target = '_blank'; a.rel = 'noopener';
        say.appendChild(a);
        var next = button(w.next, 'go', function () { at++; if (at < round.length) ask(); else end(); });
        box.appendChild(next); next.focus({ preventScroll: true });
      });
      b.dataset.c = c; opts.appendChild(b);
    });
    box.appendChild(opts); box.appendChild(say); root.appendChild(box);
  }
  function end() {
    root.textContent = '';
    var box = el('div', 'q end');
    box.appendChild(el('p', 'phrase', fill(w.score)));
    var text = fill(w.share_text), url = location.origin + location.pathname;
    var share = button(w.share, 'go', function () {
      if (navigator.share) navigator.share({ title: w.title, text: text, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(function () { share.textContent = w.copied; });
    });
    box.appendChild(share);
    box.appendChild(el('p', 'count', w.again));
    box.appendChild(levels());
    root.appendChild(box);
  }
  fetch(root.dataset.src).then(function (r) { return r.json(); }).then(function (d) { data = d; root.textContent = ''; root.appendChild(levels()); });
})();
