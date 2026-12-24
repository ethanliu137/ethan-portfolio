(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function goTo(id) { $(id).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }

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

  /* ---------- Hero terminal ---------- */
  (function () {
    var out = $('termOut'), form = $('termForm'), input = $('termInput');
    var bootLines = Array.prototype.map.call(out.children, function (el) { return el.textContent; });
    var history = [], cursor = 0, bootTimer = null;

    function print(text, cls) {
      var line = document.createElement('div');
      if (cls) line.className = cls;
      line.textContent = text;
      out.appendChild(line);
      out.scrollTop = out.scrollHeight;
      return line;
    }

    var commands = {
      help: function () {
        print('about      who I am');
        print('projects   everything I have built');
        print('khttpd     race the kernel HTTP server');
        print('stm32      try the anti-loss device');
        print('contact    how to reach me');
        print('clear      clear the screen');
      },
      about: function () {
        print('Master\'s student at NCKU EE. Former equipment engineer at Macronix.');
        print('I like finding the bottleneck, in a fab or in a kernel.');
        goTo('about');
      },
      projects: function () { print('Opening projects...'); goTo('projects'); },
      khttpd: function () { print('Press Run to start the race.'); goTo('demo-khttpd'); },
      stm32: function () { print('Drag the phone or the item.'); goTo('demo-stm32'); },
      contact: function () { print('Email and GitHub are at the bottom.'); goTo('contact'); },
      whoami: function () { print('guest'); },
      ls: function () { print('about  projects  khttpd  stm32  contact'); },
      clear: function () { out.textContent = ''; },
      'rmmod yushan': function () { print('rmmod: ERROR: Module yushan is in use by: curiosity', 'is-warn'); }
    };

    function finishBoot() {
      if (bootTimer === null) return;
      clearTimeout(bootTimer);
      bootTimer = null;
      out.textContent = '';
      bootLines.forEach(function (t, i) { print(t, i === 0 ? 'is-cmd' : ''); });
    }

    function run(raw) {
      finishBoot();
      var text = raw.trim().replace(/\s+/g, ' ');
      if (!text) return;
      print('$ ' + text, 'is-cmd');
      history.push(text);
      cursor = history.length;
      var key = text.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(commands, key)) commands[key]();
      else if (key.split(' ')[0] === 'sudo') print('guest is not in the sudoers file.', 'is-warn');
      else print(text + ': command not found. Try help.', 'is-warn');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      run(input.value);
      input.value = '';
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] || '';
    });
    document.querySelectorAll('[data-cmd]').forEach(function (b) {
      b.addEventListener('click', function () { run(b.getAttribute('data-cmd')); });
    });

    if (!reduceMotion) {
      out.textContent = '';
      var first = print('', 'is-cmd'), chars = 0, next = 1;
      var step = function () {
        if (chars < bootLines[0].length) {
          first.textContent = bootLines[0].slice(0, ++chars);
          bootTimer = setTimeout(step, 45);
        } else if (next < bootLines.length) {
          print(bootLines[next++]);
          bootTimer = setTimeout(step, 260);
        } else {
          bootTimer = null;
        }
      };
      bootTimer = setTimeout(step, 700);
    }
  })();

  /* ---------- kHTTPd race: replays the htstress results in real time ---------- */
  (function () {
    var TOTAL = 500000;
    var lanes = [
      { el: $('laneBefore'), seconds: 8.195 },
      { el: $('laneAfter'), seconds: 2.631 }
    ];
    var button = $('raceRun'), result = $('raceResult'), frame = null;

    function draw(lane, elapsed) {
      var t = Math.min(elapsed, lane.seconds), p = t / lane.seconds;
      lane.el.querySelector('.lane-fill').style.transform = 'scaleX(' + p + ')';
      lane.el.querySelector('.lane-count').textContent = Math.round(TOTAL * p).toLocaleString('en-US') + ' requests';
      lane.el.querySelector('.lane-time').textContent = t.toFixed(2) + ' s';
      lane.el.classList.toggle('is-done', p === 1);
      return p === 1;
    }
    function finish() {
      frame = null;
      button.disabled = false;
      button.textContent = 'Run again';
      result.textContent = '61,013 → 190,077 requests per second. About 3.1× the throughput.';
    }
    button.addEventListener('click', function () {
      if (frame) return;
      if (reduceMotion) { lanes.forEach(function (l) { draw(l, l.seconds); }); finish(); return; }
      button.disabled = true;
      button.textContent = 'Running…';
      result.textContent = '';
      var start = performance.now();
      var tick = function (now) {
        var elapsed = Math.max(0, now - start) / 1000;
        var done = lanes.map(function (l) { return draw(l, elapsed); });
        if (done.every(Boolean)) finish();
        else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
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
      NORMAL: 'You and your item are together. The buzzer is off.',
      FORGOT: 'You left without it. The buzzer beeps, slower as the signal weakens.',
      STOLEN: 'It is moving away without you. The alarm stays on until B1 is pressed.'
    };

    function distance() { return Math.max(0.5, Math.abs(pos.phone - pos.tag)); }
    function average() { return samples.reduce(function (a, b) { return a + b; }, 0) / samples.length; }
    function moving() { return tick - lastMove < WINDOW; }

    function reset() {
      glide = null;
      pos = { phone: 5, tag: 3 };
      samples = [-58, -58, -58, -58, -58];
      mode = 'NORMAL'; tick = 0; lastMove = -99; moveStart = -99; baseline = -58; connected = true;
      place(); render();
    }

    function place() {
      Object.keys(handles).forEach(function (k) {
        handles[k].style.left = 'calc(24px + (100% - 48px) * ' + (pos[k] / RANGE) + ')';
        handles[k].setAttribute('aria-valuenow', pos[k].toFixed(0));
        handles[k].setAttribute('aria-valuetext', pos[k].toFixed(0) + ' metres');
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
      if ($('simMode').textContent !== mode) {
        $('simMode').textContent = mode;
        $('simText').textContent = text[mode];
      }
      $('simRssi').textContent = connected ? Math.round(average()) + ' dBm' : 'Disconnected';
      $('simMotion').textContent = moving() ? 'Moving' : 'Still';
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
    $('simWalk').addEventListener('click', function () { glideTo('phone', 21); });
    $('simSteal').addEventListener('click', function () { glideTo('tag', 26); });
    $('simReset').addEventListener('click', reset);
    $('simB1').addEventListener('click', function () {
      mode = 'NORMAL'; lastMove = -99; moveStart = -99; render();
    });
    $('simSound').addEventListener('click', function () {
      soundOn = !soundOn;
      this.setAttribute('aria-pressed', String(soundOn));
      this.textContent = soundOn ? 'Sound on' : 'Sound off';
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (soundOn && Ctx) { audio = audio || new Ctx(); audio.resume(); }
    });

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
