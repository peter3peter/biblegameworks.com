// 课堂游戏的播放器：标题 → 每一回合（题目 → 选 → 揭晓经文）→ 结尾。数据在 window.CLASSROOM（tools/build.py 写进页面）。
// 老师操作：← ↓ → / 1 2 3 / A B C 选；翻页笔的上一页、下一页是左、右（三个选项时 B 键或句号是中间）；
// 空格或回车：揭晓后进下一题；Backspace 回上一题；F 全屏；M 声音；R 从头再来。鼠标和触屏也能点。
// 全班怎么选（举手、站队、喊）由现场决定，游戏不规定，也不计时（用户 2026-12-23）。
(() => {
  'use strict';
  const G = window.CLASSROOM, L = G.labels;
  const stage = document.getElementById('stage');
  if (/[?&]still\b/.test(location.search)) document.documentElement.classList.add('still');   // screenshots: no transitions
  const N = G.rounds.filter(r => r.kind !== 'story').length;
  let state = 'title', i = 0, picked = null, busy = false, muted = false, steps = [];

  G.images.forEach(src => { const im = new Image(); im.src = src; });     // all pictures before the first question

  // ---- sound: a few tones from the browser, no files
  let ac = null;
  function tones(freqs, len = .16, gap = .1, vol = .12, type = 'sine') {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, k) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * gap;
        o.type = type; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.start(t); o.stop(t + len + .02);
      });
    } catch (e) { /* no sound */ }
  }
  const sfx = { pick: () => tones([440], .09, 0, .1, 'triangle'), right: () => tones([659, 880, 1047], .28, .11),
                think: () => tones([523, 659, 784], .5, .08, .08) };

  // Escaped for HTML; a word with a hyphen or dash (Giô-sép, 41–50) is never broken across lines.
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    .replace(/[^\s·]*[-–][^\s·]*/g, w => `<span class="nb">${w}</span>`);
  const joinText = (a, b) => a + (/^(zh|ja)/.test(G.lang) ? '' : ' ') + b;
  const later = (ms, f) => steps.push(setTimeout(f, ms));
  function clear() { steps.forEach(clearTimeout); steps = []; }

  function pic(src, next) {
    return `<div class="pic"><div class="blur now" style="background-image:url('${src}')"></div>` +
      (next ? `<div class="blur next" style="background-image:url('${next}')"></div>` : '') +
      `<img class="now" src="${src}" alt="">` + (next ? `<img class="next" src="${next}" alt="">` : '') + '</div>';
  }
  function verse(v, note) {
    return (note ? `<div class="note">${esc(note)}</div>` : '') +
      `<blockquote>${v.lines.map(([n, t]) => `<sup>${esc(n)}</sup>${esc(t)}`).join(' ')}</blockquote><cite>${esc(v.ref)}</cite>`;
  }
  // Shrink the words of an element until they fit its box
  function fit(el, min) {
    let size = parseFloat(getComputedStyle(el).fontSize);
    while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && size > min) { size -= 1; el.style.fontSize = size + 'px'; }
  }
  function fitAll() {
    const u = stage.clientHeight / 100;
    stage.querySelectorAll('.q h2').forEach(el => fitBox(el, el.parentElement, 2.6 * u));
    stage.querySelectorAll('.opt .txt').forEach(el => {     // against the card, not the text box (CJK glyphs overhang their line)
      let size = parseFloat(getComputedStyle(el).fontSize);
      while ((el.offsetHeight > el.parentElement.clientHeight * .86 || el.scrollWidth > el.clientWidth + 1) && size > 2.4 * u) { size -= 1; el.style.fontSize = size + 'px'; }
    });
    stage.querySelectorAll('.verse').forEach(box => {          // the panel's own size; its parts are in em
      const inner = box.firstElementChild; if (!inner) return;
      let size = parseFloat(getComputedStyle(box).fontSize);
      while (inner.offsetHeight > box.clientHeight && size > 2.2 * u) { size -= 1; box.style.fontSize = size + 'px'; }
    });
    stage.querySelectorAll('.end .text').forEach(box => {     // verse and questions shrink together
      const parts = [...box.querySelectorAll('h2, blockquote, cite, ol')], base = parts.map(p => parseFloat(getComputedStyle(p).fontSize));
      for (let k = .96; box.scrollHeight > box.clientHeight + 1 && k > .5; k -= .04) parts.forEach((p, n) => { p.style.fontSize = base[n] * k + 'px'; });
    });
  }
  function fitBox(el, box, min) {
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.offsetHeight > box.clientHeight * .92 && size > min) { size -= 1; el.style.fontSize = size + 'px'; }
  }

  function show(html) { stage.innerHTML = html; requestAnimationFrame(fitAll); }

  function title() {
    clear(); state = 'title'; i = 0;
    const other = G.langs.filter(l => l.code !== G.lang).map(l => `<a href="${l.href}">${esc(l.name)}</a>`).join('');
    show(`<div class="screen title">${pic(G.cover)}<div class="shade"></div><div class="text"><h1>${esc(G.title)}</h1><div class="sub">${esc(G.subtitle)}</div>` +
      `<ul>${G.howto.map(h => `<li>${esc(h)}</li>`).join('')}</ul><button class="go" data-act="start">${esc(L.start)}</button></div>` +
      `<div class="foot"><div class="langs">${other}</div>${esc(L.keys)}<br><a href="${G.category.href}">${esc(G.category.name)}</a> · <a href="${G.creditUrl}">${esc(G.credit)}</a> · <a href="${G.home}">Bible Game Works</a></div></div>`);
  }

  function round() {
    clear(); picked = null; busy = false;
    const r = G.rounds[i];
    if (!r) return end();
    const k = G.rounds.slice(0, i + 1).filter(x => x.kind !== 'story').length;
    if (r.kind === 'story') {
      state = 'story';
      return show(`<div class="screen q story"><div class="top"><h2>${esc(G.title)}</h2></div>${pic(r.pic)}` +
        `<div class="verse"><div><div class="say">${esc(r.q)}</div></div></div><button class="next" data-act="next">${esc(L.next)}</button></div>`);
    }
    state = 'q';
    const two = r.options.length === 2, keys = two ? ['←', '→'] : ['1', '2', '3'];
    const cls = n => two ? (n === 0 ? 'c0' : 'c2') : 'c' + n;
    show(`<div class="screen q ${r.kind === 'think' ? 'think-q' : ''}"><div class="count">${esc(L.round.replace('{i}', k).replace('{n}', N))}</div>` +
      `<div class="top"><h2>${esc(r.q)}</h2></div>${pic(r.pic, r.reveal)}` +
      `<div class="opts n${r.options.length}">${r.options.map((o, n) => `<button class="opt ${cls(n)}" data-pick="${n}"><span class="shape">${keys[n]}</span><span class="txt">${esc(o)}</span></button>`).join('')}</div>` +
      `<div class="verse"><div>${verse(r.verse, r.kind === 'think' ? (r.note ? joinText(L.think, r.note) : L.think) : r.note)}</div></div>` +
      `<button class="next" data-act="next">${esc(L.next)}</button></div>`);
  }

  function choose(n) {
    const r = G.rounds[i];
    if (state !== 'q' || busy || n < 0 || n >= r.options.length) return;
    busy = true; picked = n;
    const s = stage.querySelector('.q'), opts = [...s.querySelectorAll('.opt')];
    opts[n].classList.add('picked'); sfx.pick();
    later(700, () => {
      s.classList.add('revealed');
      if (r.kind === 'think') { s.classList.add('think'); sfx.think(); }
      else { opts[r.answer].classList.add('right'); if (n === r.answer) sfx.right(); else tones([392, 330], .3, .16, .08); }
    });
    later(2300, () => {
      s.classList.add('show-verse'); state = 'reveal';
      const p = s.querySelector('.pic'); if (r.reveal) p.classList.add('swap');
      requestAnimationFrame(fitAll);
    });
  }

  function end() {
    clear(); state = 'end';
    const v = G.ending.verse;
    show(`<div class="screen end">${pic(G.ending.pic)}<div class="text"><h2>${esc(L.remember)}</h2><blockquote>${v.lines.map(([, t]) => esc(t)).join(' ')}</blockquote>` +
      `<cite>${esc(v.ref)}</cite><h2 style="margin-top:calc(var(--u)*5)">${esc(L.talk)}</h2><ol>${G.ending.talk.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>` +
      `<div class="foot"><a href="${G.creditUrl}">${esc(G.credit)}</a>` + (G.story ? ` · <a href="${G.story}">${esc(L.storyPage)}</a>` : '') +
      ` · <a href="${G.category.href}">${esc(G.category.name)}</a></div>` +
      `<button class="again" data-act="again">${esc(L.again)}</button></div>`);
  }

  function next() { if (state === 'title') { i = 0; return round(); } if (state === 'story' || state === 'reveal') { i += 1; return round(); } if (state === 'end') return title(); }
  function back() { if (state === 'title') return; if (state === 'end') { i = G.rounds.length - 1; return round(); } if (state === 'reveal') return round(); if (i > 0) { i -= 1; round(); } else title(); }

  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, r = G.rounds[i];
    const n = state === 'q' ? r.options.length : 0;
    const left = ['ArrowLeft', 'PageUp', '1', 'a', 'A'], mid = ['ArrowDown', '2', 'b', 'B', '.'], right = ['ArrowRight', 'PageDown', '3', 'c', 'C'];
    let used = true;
    if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'm' || k === 'M') muted = !muted;
    else if (k === 'r' || k === 'R') title();
    else if (k === 'Backspace' || k === 'Home') back();
    else if (state === 'q') {
      if (left.includes(k)) choose(0);
      else if (right.includes(k)) choose(n - 1);
      else if (mid.includes(k)) choose(n === 3 ? 1 : (k === '2' ? 1 : -1));
      else used = false;
    } else if ([' ', 'Enter', 'ArrowRight', 'PageDown', 'ArrowDown'].includes(k)) next();
    else if (['ArrowLeft', 'PageUp'].includes(k)) back();
    else used = false;
    if (used) e.preventDefault();
  });
  stage.addEventListener('click', e => {
    const b = e.target.closest('[data-pick],[data-act]');
    if (!b) return;
    if (b.dataset.pick) choose(+b.dataset.pick);
    else ({ start: next, next, again: title })[b.dataset.act]();
  });
  window.addEventListener('resize', () => requestAnimationFrame(fitAll));
  // #3 opens round 3 (counting from 0, the story round included); #r3 the same round after its answer; #end the ending
  const m = location.hash.match(/^#(r?)(\d+|end)$/);
  if (!m) title();
  else if (m[2] === 'end') end();
  else { i = Math.min(+m[2], G.rounds.length); round(); if (m[1] && state === 'q') choose(G.rounds[i].answer ?? G.rounds[i].options.length - 1); }
})();
