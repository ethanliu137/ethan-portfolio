(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function tr(en, zh) { return window.siteLang === 'zh' ? zh : en; }
  function onLang(fn) { document.addEventListener('langchange', fn); }

  /* ---------- Nav: mobile menu + current section ---------- */
  (function () {
    var nav = document.querySelector('.topnav');
    var toggle = $('navToggle');
    var links = Array.prototype.slice.call(nav.querySelectorAll('ul a'));

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });

    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var queued = false;
    function update() {
      queued = false;
      var current = -1;
      sections.forEach(function (s, i) {
        if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = i;
      });
      var doc = document.documentElement;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) current = links.length - 1;
      links.forEach(function (a, i) {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ---------- kHTTPd race: replays the htstress results in real time ---------- */
  (function () {
    var TOTAL = 500000;
    var lanes = [
      { el: $('laneBefore'), seconds: 8.195 },
      { el: $('laneAfter'), seconds: 2.631 }
    ];
    var button = $('raceRun'), result = $('raceResult'), frame = null, elapsedNow = 0, finished = false;

    function label() {
      button.textContent = frame ? tr('Running…', '執行中…') : finished ? tr('Run again', '再跑一次') : tr('Run the race', '開始競速');
      result.textContent = finished ? tr('61,013 → 190,077 requests per second. About 3.1× the throughput.', '每秒 61,013 → 190,077 次請求，吞吐量約 3.1 倍。') : '';
    }

    function draw(lane, elapsed) {
      var t = Math.min(elapsed, lane.seconds), p = t / lane.seconds;
      lane.el.querySelector('.lane-fill').style.transform = 'scaleX(' + p + ')';
      lane.el.querySelector('.lane-count').textContent = Math.round(TOTAL * p).toLocaleString('en-US') + tr(' requests', ' 次請求');
      lane.el.querySelector('.lane-time').textContent = t.toFixed(2) + tr(' s', ' 秒');
      lane.el.classList.toggle('is-done', p === 1);
      return p === 1;
    }
    function finish() {
      frame = null;
      button.disabled = false;
      finished = true;
      label();
    }
    button.addEventListener('click', function () {
      if (frame) return;
      if (reduceMotion) { lanes.forEach(function (l) { draw(l, l.seconds); }); elapsedNow = 10; finish(); return; }
      button.disabled = true;
      finished = false;
      var start = performance.now();
      var tick = function (now) {
        elapsedNow = Math.max(0, now - start) / 1000;
        var done = lanes.map(function (l) { return draw(l, elapsedNow); });
        if (done.every(Boolean)) finish();
        else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      label();
    });

    function show() {
      lanes.forEach(function (l) { draw(l, elapsedNow); });
      label();
    }
    onLang(show);
    show();
  })();

  /* ---------- futex_lab: priority inversion, with and without inheritance ---------- */
  (function () {
    var root = $('demo-futex'), slider = $('fxTime'), play = $('fxPlay'), frame = null, lock = 'plain';
    var PLAY_MS = 7000;

    // [from, to, state] on a 0-100 timeline
    var runs = {
      plain: {
        low: [[0, 10, 'run'], [10, 20, 'hold'], [20, 76, 'ready'], [76, 86, 'hold'], [86, 94, 'ready'], [94, 100, 'run']],
        medium: [[20, 26, 'ready'], [26, 76, 'run']],
        high: [[20, 26, 'run'], [26, 86, 'wait'], [86, 94, 'hold']],
        steps: [
          [0, 'The low priority thread starts and takes the lock.',
            '低優先權執行緒開始執行，拿到鎖。'],
          [20, 'The medium and high threads arrive. High runs first and tries to take the lock.',
            '中、高優先權執行緒出現。高優先權先執行，並嘗試拿鎖。'],
          [26, 'High goes to sleep, waiting for the lock. Medium does not need the lock, so it takes the CPU.',
            '高優先權睡著等鎖。中優先權不需要鎖，直接占用 CPU。'],
          [40, 'Low cannot run, so it cannot release the lock. High is stuck behind medium. This is priority inversion.',
            '低優先權輪不到執行，也就無法放鎖，高優先權因此被中優先權卡住。這就是優先權反轉。'],
          [76, 'The test ends and medium stops. Low can finally finish and release the lock.',
            '測試時間結束，中優先權停止。低優先權終於能做完並放鎖。'],
          [86, 'High gets the lock, but only after the test is over. Test failed.',
            '高優先權拿到鎖，但測試時間已經結束。測試失敗。']
        ]
      },
      pi: {
        low: [[0, 10, 'run'], [10, 20, 'hold'], [20, 26, 'ready'], [26, 38, 'hold'], [38, 84, 'ready'], [84, 100, 'run']],
        medium: [[20, 50, 'ready'], [50, 84, 'run']],
        high: [[20, 26, 'run'], [26, 38, 'wait'], [38, 50, 'hold']],
        steps: [
          [0, 'The low priority thread starts and takes the lock.',
            '低優先權執行緒開始執行，拿到鎖。'],
          [20, 'The medium and high threads arrive. High runs first and tries to take the lock.',
            '中、高優先權執行緒出現。高優先權先執行，並嘗試拿鎖。'],
          [26, 'High calls FUTEX_LOCK_PI. The kernel lends its priority to low, so low runs ahead of medium.',
            '高優先權呼叫 FUTEX_LOCK_PI。核心把它的優先權借給低優先權，讓低優先權排在中優先權前面執行。'],
          [38, 'Low releases the lock and drops back to its own priority. High gets the lock right away.',
            '低優先權放鎖，並降回原本的優先權。高優先權立刻拿到鎖。'],
          [50, 'High is done, so medium runs next. Low still has work left, but it must wait its turn.',
            '高優先權做完，接著換中優先權。低優先權還有工作，但要排隊等。'],
          [84, 'Medium is done, and low finishes last at its own priority. Test passed.',
            '中優先權做完，低優先權以原本的優先權最後收尾。測試通過。']
        ]
      }
    };

    function draw() {
      var now = Number(slider.value), run = runs[lock], current = '';
      root.querySelectorAll('.fx-track').forEach(function (track) {
        track.style.clipPath = 'inset(0 ' + (100 - now) + '% 0 0)';
      });
      run.steps.forEach(function (s) { if (now >= s[0]) current = tr(s[1], s[2]); });
      if ($('fxText').textContent !== current) $('fxText').textContent = current;
      slider.setAttribute('aria-valuetext', current);
    }

    function build() {
      root.querySelectorAll('.fx-track').forEach(function (track) {
        track.textContent = '';
        runs[lock][track.getAttribute('data-thread')].forEach(function (s) {
          var bar = document.createElement('div');
          bar.className = 'fx-bar is-' + s[2];
          bar.style.left = s[0] + '%';
          bar.style.width = (s[1] - s[0]) + '%';
          track.appendChild(bar);
        });
      });
      root.querySelectorAll('[data-lock]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-lock') === lock));
      });
    }

    function label() {
      play.textContent = frame ? tr('Pause', '暫停') : Number(slider.value) >= 100 ? tr('Play again', '再播一次') : tr('Play', '播放');
    }

    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = null;
      label();
    }

    function start() {
      if (Number(slider.value) >= 100) slider.value = 0;
      if (reduceMotion) { slider.value = 100; draw(); stop(); return; }
      var from = Number(slider.value), begin = performance.now();
      frame = requestAnimationFrame(function tick(now) {
        slider.value = Math.min(100, from + Math.max(0, now - begin) / PLAY_MS * 100);
        draw();
        if (Number(slider.value) >= 100) stop();
        else frame = requestAnimationFrame(tick);
      });
      label();
    }

    play.addEventListener('click', function () { if (frame) stop(); else start(); });
    slider.addEventListener('input', function () { stop(); draw(); });
    root.querySelectorAll('[data-lock]').forEach(function (b) {
      b.addEventListener('click', function () {
        stop();
        lock = b.getAttribute('data-lock');
        slider.value = 0;
        build();
        draw();
        start();
      });
    });

    onLang(function () { draw(); label(); });
    build();
    draw();
    label();
  })();

  /* ---------- Anti-loss device: same rules as the firmware, simulated signal ----------
     One tick is one second on the device; the demo runs at 2x speed.              */
  (function () {
    var RANGE = 30, LINK_LIMIT = 24, TICK_MS = 500;
    var FORGOT_BELOW = -80, NORMAL_ABOVE = -70, STOLEN_DROP = 15, WINDOW = 5;
    var root = $('demo-stm32'), field = $('simField'), line = $('simLine');
    var handles = { phone: $('simPhone'), tag: $('simTag') };
    var pos, samples, mode, tick, lastMove, moveStart, baseline, connected, glide = null;
    var soundOn = false, audio = null, visible = false;

    var text = {
      NORMAL: ['You and your item are together. The buzzer is off.', '你和物品在一起，蜂鳴器關閉。'],
      FORGOT: ['You left without it. The buzzer beeps, slower as the signal weakens.', '你離開時忘了帶走它。蜂鳴器間歇鳴叫，訊號越弱間隔越長。'],
      STOLEN: ['It is moving away without you. The alarm stays on until B1 is pressed.', '物品正被帶離你身邊。警報會持續，直到按下 B1。']
    };

    function distance() { return Math.max(0.5, Math.abs(pos.phone - pos.tag)); }
    function average() { return samples.reduce(function (a, b) { return a + b; }, 0) / samples.length; }
    function moving() { return tick - lastMove < WINDOW; }

    function reset() {
      glide = null;
      pos = { phone: 3, tag: 5 };
      samples = [-58, -58, -58, -58, -58];
      mode = 'NORMAL'; tick = 0; lastMove = -99; moveStart = -99; baseline = -58; connected = true;
      place(); render();
    }

    function place() {
      Object.keys(handles).forEach(function (k) {
        handles[k].style.left = 'calc(24px + (100% - 48px) * ' + (pos[k] / RANGE) + ')';
        handles[k].setAttribute('aria-valuenow', pos[k].toFixed(0));
        handles[k].setAttribute('aria-valuetext', pos[k].toFixed(0) + tr(' metres', ' 公尺'));
      });
      var w = field.clientWidth - 48;
      line.setAttribute('x1', 24 + w * pos.phone / RANGE);
      line.setAttribute('x2', 24 + w * pos.tag / RANGE);
      $('simDistance').textContent = distance().toFixed(1) + ' m';
    }

    function move(which, metres) {
      metres = Math.max(0, Math.min(RANGE, metres));
      if (Math.abs(metres - pos[which]) < 0.05) return;
      if (which === 'tag') {
        if (!moving()) { moveStart = tick; baseline = average(); }
        lastMove = tick;
      }
      pos[which] = metres;
      place();
    }

    function render() {
      root.setAttribute('data-mode', mode);
      root.classList.toggle('is-offline', !connected);
      var name = tr(mode, { NORMAL: '正常', FORGOT: '遺忘', STOLEN: '被偷' }[mode]);
      if ($('simMode').textContent !== name) {
        $('simMode').textContent = name;
        $('simText').textContent = tr(text[mode][0], text[mode][1]);
      }
      $('simRssi').textContent = connected ? Math.round(average()) + ' dBm' : tr('Disconnected', '已斷線');
      $('simMotion').textContent = moving() ? tr('Moving', '移動中') : tr('Still', '靜止');
      $('simB1').disabled = mode !== 'STOLEN';
    }

    function beep(length) {
      root.classList.add('is-beeping');
      setTimeout(function () { root.classList.remove('is-beeping'); }, length);
      if (!soundOn || !audio) return;
      var osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = 2300;
      gain.gain.value = 0.04;
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(); osc.stop(audio.currentTime + length / 1000);
    }

    function update() {
      tick += 1;
      connected = distance() <= LINK_LIMIT;
      if (connected) {
        samples.push(-50 - 27 * Math.log(distance()) / Math.LN10 + (Math.random() * 3 - 1.5));
        samples.shift();
      }
      var avg = average();
      var dropped = moving() && tick - moveStart <= WINDOW && baseline - avg > STOLEN_DROP;
      if (mode !== 'STOLEN') {
        if ((!connected && moving()) || dropped) mode = 'STOLEN';
        else if (!connected || avg < FORGOT_BELOW) mode = 'FORGOT';
        else if (avg >= NORMAL_ABOVE) mode = 'NORMAL';
      }
      if (mode === 'STOLEN') beep(TICK_MS);
      else if (mode === 'FORGOT') {
        var gap = !connected || avg < -86 ? 4 : avg < -82 ? 3 : 2;
        if (tick % gap === 0) beep(160);
      }
      render();
    }

    Object.keys(handles).forEach(function (which) {
      var el = handles[which], dragging = false;
      function toMetres(e) {
        var r = field.getBoundingClientRect();
        return (e.clientX - r.left - 24) / (r.width - 48) * RANGE;
      }
      el.addEventListener('pointerdown', function (e) {
        glide = null; dragging = true; el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', function (e) { if (dragging) move(which, toMetres(e)); });
      ['pointerup', 'pointercancel'].forEach(function (n) {
        el.addEventListener(n, function () { dragging = false; });
      });
      el.addEventListener('keydown', function (e) {
        var by = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2 }[e.key];
        if (!by) return;
        e.preventDefault(); glide = null; move(which, pos[which] + by);
      });
    });

    function glideTo(which, target) {
      reset();
      var from = pos[which], start = performance.now(), token = {};
      glide = token;
      requestAnimationFrame(function step(now) {
        if (glide !== token) return;
        var p = Math.min(1, Math.max(0, now - start) / 1600);
        move(which, from + (target - from) * p);
        if (p < 1) requestAnimationFrame(step); else glide = null;
      });
    }
    $('simWalk').addEventListener('click', function () { glideTo('phone', 23); });
    $('simSteal').addEventListener('click', function () { glideTo('tag', 26); });
    $('simReset').addEventListener('click', reset);
    $('simB1').addEventListener('click', function () {
      mode = 'NORMAL'; lastMove = -99; moveStart = -99; render();
    });
    $('simSound').addEventListener('click', function () {
      soundOn = !soundOn;
      this.setAttribute('aria-pressed', String(soundOn));
      soundLabel();
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (soundOn && Ctx) { audio = audio || new Ctx(); audio.resume(); }
    });

    function soundLabel() {
      $('simSound').textContent = soundOn ? tr('Sound on', '聲音開') : tr('Sound off', '聲音關');
    }
    onLang(function () { place(); render(); soundLabel(); });
    soundLabel();
    reset();
    window.addEventListener('resize', place);
    // The project filter hides this item; redraw when it comes back into view.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) place();
      }).observe(root);
    } else { visible = true; }
    setInterval(function () { if (visible && !document.hidden) update(); }, TICK_MS);
  })();
})();
