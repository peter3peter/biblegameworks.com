// 课堂游戏的播放器（动画版）：标题 → 每一回合（开场动画 → 题目 → 选 → 结果动画；选错就换一个再选）→ 结尾。
// 数据在 window.CLASSROOM（tools/build.py 写进页面），场景和动画在 window.SCENE（games/<id>/scene.js）。
// 老师操作和主日学故事一样：← ↓ → / 1 2 3 / A B C 选；翻页笔上一页、下一页是左、右；空格或回车：下一题；
// Backspace 回上一题；F 全屏；M 声音；R 从头再来。全班怎么选由现场决定，不计时。
// #3 打开第 3 回合（从 0 数）；#c3 第 3 回合直接选对；#w3 第 3 回合先选第一个错的；#end 结尾。
// 每局的题目可以不一样：SCENE.plan(G) 每次开始新的一局时排出这一局的回合（没有 plan 就用 G.rounds）。
(() => {
  'use strict';
  const G = window.CLASSROOM, L = G.labels, SC = window.SCENE;
  const stage = document.getElementById('stage');
  // Escaped for HTML; a word with a hyphen or dash (Nô-ê, 6–9) is never broken across lines.
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    .replace(/[^\s·]*[-–][^\s·]*/g, w => `<span class="nb">${w}</span>`);
  let state = 'title', i = 0, muted = false, token = 0;

  // ---- sound: tones and noise from the browser, no files
  let ac = null, rainNode = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  function tones(freqs, len = .16, gap = .1, vol = .12, type = 'sine') {
    if (muted) return;
    try {
      const a = ctx();
      freqs.forEach((f, k) => {
        const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + k * gap;
        o.type = type; o.frequency.setValueAtTime(Array.isArray(f) ? f[0] : f, t);
        if (Array.isArray(f)) o.frequency.exponentialRampToValueAtTime(f[1], t + len);
        o.connect(g); g.connect(a.destination);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.start(t); o.stop(t + len + .02);
      });
    } catch (e) { /* no sound */ }
  }
  function noise(len, freq, vol, type = 'lowpass', loop = false) {
    if (muted && !loop) return null;
    try {
      const a = ctx(), n = Math.floor(a.sampleRate * (loop ? 2 : len)), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (loop ? 1 : 1 - k / n);
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; src.loop = loop; f.type = type; f.frequency.value = freq; g.gain.value = muted ? 0 : vol;
      src.connect(f); f.connect(g); g.connect(a.destination); src.start(); return { src, g };
    } catch (e) { return null; }
  }
  window.SFX = {
    pick: () => tones([440], .09, 0, .1, 'triangle'),
    chime: () => tones([659, 880, 1047], .3, .11),
    ding: () => tones([1318], .5, 0, .08),
    boing: () => tones([[330, 160]], .45, 0, .14, 'triangle'),
    thud: (v = 1) => { noise(.25, 160, .5 * v); tones([[110, 50]], .25, 0, .18 * v); },
    drip: () => tones([[900, 1600], [700, 1400]], .12, .18, .08),
    hammer: () => { noise(.06, 2400, .25, 'bandpass'); tones([[520, 380]], .07, 0, .06, 'square'); },
    shine: () => tones([784, 988, 1175, 1568], .7, .12, .07),
    thunk: () => { noise(.3, 220, .6); tones([[140, 60]], .35, 0, .2); },
    hop: () => tones([[260, 620]], .16, 0, .1, 'triangle'),
    tune: () => tones([523, 659, 784, 659, 784, 1047], .16, .12, .09, 'triangle'),
    sad: () => tones([[392, 370], [370, 349], [349, 262]], .38, .34, .12, 'triangle'),
    munch: () => [0, 1, 2].forEach(k => setTimeout(() => noise(.07, 1800, .3, 'bandpass'), k * 170)),
    pop: () => tones([[500, 900]], .1, 0, .08),
    rain: on => {
      if (on && !rainNode) rainNode = noise(2, 900, .06, 'lowpass', true);
      if (!on && rainNode) { try { rainNode.src.stop(); } catch (e) { /* stopped */ } rainNode = null; }
    },
  };

  // ---- the stage: the scene, and the words on top of it
  stage.innerHTML = `<div id="scene">${SC.svg}</div><div class="qbar"><div class="count"></div><h2></h2></div><div class="toast"></div>` +
    `<div class="opts"></div><div class="verse"></div><button class="next" data-act="next">${esc(L.next)}</button><div class="panel"></div>`;
  const $ = s => stage.querySelector(s);
  let R = G.rounds, N = R.length;
  const plan = () => { R = SC.plan ? SC.plan(G) : G.rounds; N = R.length; };

  function fit() {          // shrink the question and the choices until they fit their boxes
    const u = stage.clientHeight / 100, h = $('.qbar h2');
    h.style.fontSize = ''; let size = parseFloat(getComputedStyle(h).fontSize);
    while (h.offsetHeight > $('.qbar').clientHeight * .9 && size > 2.6 * u) { size -= 1; h.style.fontSize = size + 'px'; }
    stage.querySelectorAll('.opt .txt').forEach(el => {
      el.style.fontSize = ''; let s = parseFloat(getComputedStyle(el).fontSize);
      while ((el.offsetHeight > el.parentElement.clientHeight * .86 || el.scrollWidth > el.clientWidth + 1) && s > 2.4 * u) { s -= 1; el.style.fontSize = s + 'px'; }
    });
  }
  function ui(cls) { stage.className = cls; }
  function fitPanel() {      // the title or ending text shrinks until it clears the line at the bottom (long languages)
    const text = $('.panel .text'), foot = $('.panel .foot');
    if (!text || !foot) return;
    let k = 1; text.style.setProperty('--k', k);
    const room = () => foot.getBoundingClientRect().top - stage.clientHeight / 100 * 2;
    while (text.getBoundingClientRect().bottom > room() && k > .6) { k -= .04; text.style.setProperty('--k', k); }
  }

  function titleScreen() {
    token++; state = 'title'; ui('at-title'); plan(); SC.prepare(0, R);
    $('.panel').innerHTML = `<div class="text"><h1>${esc(G.title)}</h1><div class="sub">${esc(G.subtitle)}</div><ul>${G.howto.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` +
      `<button class="go" data-act="start">${esc(L.start)}</button></div>` +
      `<div class="foot">${esc(L.keys)}<br><a href="${G.category.href}">${esc(G.category.name)}</a> · <a href="${G.creditUrl}">${esc(G.credit)}</a> · <a href="${G.home}">Bible Game Works</a></div>`;
    requestAnimationFrame(fitPanel);
  }

  async function round(k) {
    const my = ++token; i = k; state = 'enter';
    const r = R[i];
    ui('playing'); SC.prepare(i, R);
    $('.count').textContent = L.round.replace('{i}', i + 1).replace('{n}', N);
    $('.qbar h2').innerHTML = esc(r.q);
    $('.verse').innerHTML = '';
    const two = r.options.length === 2, keys = two ? ['←', '→'] : ['1', '2', '3'];
    const cls = n => two ? (n === 0 ? 'c0' : 'c2') : 'c' + n;
    $('.opts').className = `opts n${r.options.length}`;
    $('.opts').innerHTML = r.options.map((o, n) => `<button class="opt ${cls(n)}" data-pick="${n}" disabled><span class="shape">${keys[n]}</span>` +
      `<span class="icon">${SC.icon(r.icons[n])}</span><span class="txt">${esc(o)}</span></button>`).join('');
    requestAnimationFrame(fit);
    await SC.enter(r, i);
    if (my !== token) return;
    state = 'q'; stage.querySelectorAll('.opt').forEach(b => { if (!b.classList.contains('wrong')) b.disabled = false; });
  }

  async function choose(n) {
    const r = R[i], btns = [...stage.querySelectorAll('.opt')];
    if (state !== 'q' || !btns[n] || btns[n].disabled) return;
    const my = token; state = 'anim'; btns.forEach(b => b.disabled = true);
    btns[n].classList.add('picked'); window.SFX.pick(); $('.toast').classList.remove('on');
    const right = n === r.answer;
    await SC.result(r, r.icons[n], right);
    if (my !== token) return;
    btns[n].classList.remove('picked');
    if (!right) {
      btns[n].classList.add('wrong');
      const left = btns.filter(b => !b.classList.contains('wrong'));
      if (left.length === 1) {           // only the right one is left: show it
        left[0].classList.add('picked'); await SC.result(r, r.icons[r.answer], true);
        if (my !== token) return;
        return solved(r, left[0]);
      }
      $('.toast').textContent = L.retry; $('.toast').classList.add('on');
      state = 'q'; left.forEach(b => b.disabled = false);
      return;
    }
    solved(r, btns[n]);
  }
  function solved(r, btn) {
    btn.classList.remove('picked'); btn.classList.add('right'); state = 'done';
    if (r.verse) {
      $('.verse').innerHTML = (r.lead ? `<div class="lead">${esc(r.lead)}</div>` : '') + `<blockquote>${r.verse.lines.map(([v, t]) => `<sup>${esc(v)}</sup>${esc(t)}`).join(' ')}</blockquote><cite>${esc(r.verse.ref)}</cite>`;
      setTimeout(() => { if (state === 'done') ui('playing show-verse'); }, 900);
    }
    ui('playing done');
  }

  async function end() {
    token++; state = 'end'; ui('at-end');
    const v = G.ending.verse;
    $('.panel').innerHTML = `<div class="text"><h1>${esc(G.ending.h)}</h1><blockquote>${v.lines.map(([, t]) => esc(t)).join(' ')}</blockquote><cite>${esc(v.ref)}</cite>` +
      (G.ending.talk && G.ending.talk.length ? `<h2>${esc(L.talk)}</h2><ol>${G.ending.talk.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : '') +
      `<button class="go" data-act="again">${esc(L.again)}</button></div>` +
      `<div class="foot"><a href="${G.category.href}">${esc(G.category.name)}</a> · <a href="${G.creditUrl}">${esc(G.credit)}</a></div>`;
    requestAnimationFrame(fitPanel);
    await SC.finale();
  }

  function next() {
    if (state === 'title') return round(0);
    if (state === 'done') return i + 1 < N ? round(i + 1) : end();
    if (state === 'end') return titleScreen();
  }
  function back() { if (state === 'title') return; SC.stop && SC.stop(); if (state === 'end') return round(N - 1); return i > 0 ? round(i - 1) : titleScreen(); }
  function fullscreen() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, r = R[i], n = (state === 'q' && r) ? r.options.length : 0;
    const left = ['ArrowLeft', 'PageUp', '1', 'a', 'A'], mid = ['ArrowDown', '2', 'b', 'B', '.'], right = ['ArrowRight', 'PageDown', '3', 'c', 'C'];
    let used = true;
    if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'm' || k === 'M') { muted = !muted; window.SFX.rain(false); }
    else if (k === 'r' || k === 'R') { SC.stop && SC.stop(); titleScreen(); }
    else if (k === 'Backspace' || k === 'Home') back();
    else if (state === 'q') {
      if (left.includes(k)) choose(0); else if (right.includes(k)) choose(n - 1);
      else if (mid.includes(k)) choose(n === 3 ? 1 : (k === '2' ? 1 : -1)); else used = false;
    } else if ([' ', 'Enter', 'ArrowRight', 'PageDown'].includes(k)) next();
    else used = false;
    if (used) e.preventDefault();
  });
  stage.addEventListener('click', e => {
    const b = e.target.closest('[data-pick],[data-act]');
    if (!b) return;
    if (b.dataset.pick) choose(+b.dataset.pick); else ({ start: next, next, again: titleScreen })[b.dataset.act]();
  });
  window.addEventListener('resize', () => requestAnimationFrame(() => { fit(); fitPanel(); }));

  const m = location.hash.match(/^#([cw]?)(\d+|end)$/);
  if (!m) titleScreen();
  else if ((plan(), m[2] === 'end')) { SC.prepare(N - 1, R); end(); }
  else round(Math.min(+m[2], N - 1)).then(() => {
    const r = R[i];
    if (m[1] === 'c') choose(r.answer); else if (m[1] === 'w') choose(r.answer === 0 ? 1 : 0);
  });
})();
