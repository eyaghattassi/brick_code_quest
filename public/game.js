(() => {
  const PAD = 6,
    CELL = 45,
    GAP = 3,
    HW = 40,
    HZ = 48,
    STEP = CELL + GAP,
    pace = { move: 600, quizOk: 580, quizBad: 1200, codeOk: 700 };
  const L = [
    '########',
    '#S..X..#',
    '#.##...#',
    '#......#',
    '#.#.#..#',
    '#.....G#',
    '########',
  ].map((row) => row.split(''));
  const start = { r: 1, c: 1 };
  const quiz = {
    js: [
      ['Call a function?', ['myFunc()', 'function myFunc', 'call myFunc'], 0],
      ['Constant?', ['let x', 'const x', 'constant x'], 1],
      ['Line comment?', ['//', '#', '--'], 0],
      ['JS booleans?', ['true / false', 'True / False', 'on / off'], 0],
      ['Array?', ['[1,2]', '{1,2}', 'array(1,2)'], 0],
      ['Strict equal?', ['===', '==', '='], 0],
      ['Array length?', ['a.length', 'len(a)', 'a.size'], 0],
      ['Unset value?', ['undefined', 'nil', 'None'], 0],
    ],
    py: [
      ['Blocks use?', ['Indentation', '{ }', 'goto'], 0],
      ['Print?', ['print("x")', 'console.log()', 'println'], 0],
      ['Define function?', ['def hi():', 'function hi()', 'fn hi()'], 0],
      ['True/False?', ['True / False', 'true / false', 'TRUE'], 0],
      ['Comment?', ['#', '//', '--'], 0],
      ['List?', ['[1,2]', '{1,2}', 'list()'], 0],
      ['len(x)?', ['len(x)', 'x.length', 'size(x)'], 0],
      ['None?', ['no value', 'false', '0'], 0],
    ],
  };
  const codeTasks = {
    js: [
      { p: 'Define a constant named score with value equal to 100.', a: 'const score = 100;', c: (s) => /^\s*const\s+score\s*=\s*100\s*;?\s*$/i.test(s) },
      { p: 'Create a variable level and set it to 2.', a: 'let level = 2;', c: (s) => /^\s*let\s+level\s*=\s*2\s*;?\s*$/i.test(s) },
      { p: 'Write a comment that says "ready".', a: '// ready', c: (s) => /^\s*\/\/\s*ready\s*$/i.test(s) },
      { p: 'Create an array named nums with values 10 and 20.', a: 'const nums = [10, 20];', c: (s) => /^\s*const\s+nums\s*=\s*\[\s*10\s*,\s*20\s*\]\s*;?\s*$/i.test(s) },
      { p: 'Write the strict comparison between 3 and "3".', a: '3 === "3"', c: (s) => /3\s*===\s*['"]3['"]/.test(s.replace(/\s/g, '')) },
      { p: 'Call Math.floor with 9.9.', a: 'Math.floor(9.9);', c: (s) => /^\s*Math\.floor\s*\(\s*9\.9\s*\)\s*;?\s*$/i.test(s) },
    ],
    py: [
      { p: 'Create a variable points with value 50.', a: 'points = 50', c: (s) => /^\s*points\s*=\s*50\s*$/.test(s) },
      { p: 'Write a comment that says "start".', a: '# start', c: (s) => /^\s*#\s*start\s*$/i.test(s) },
      { p: 'Print "go".', a: 'print("go")', c: (s) => /^\s*print\s*\(\s*"go"\s*\)\s*$/.test(s) },
      { p: 'Create a list named nums with values 1 and 2.', a: 'nums = [1, 2]', c: (s) => /^\s*nums\s*=\s*\[\s*1\s*,\s*2\s*\]\s*$/.test(s) },
      { p: 'Set count to len("hi").', a: 'count = len("hi")', c: (s) => /^\s*count\s*=\s*len\s*\(\s*"hi"\s*\)\s*$/.test(s) },
      { p: 'Call range with 5.', a: 'range(5)', c: (s) => /^\s*range\s*\(\s*5\s*\)\s*$/.test(s) },
    ],
  };
  const demo = {
    js: ['hero.moveDown(2)', 'hero.moveRight(5)', 'hero.moveDown(2)'].join('\n'),
    py: ['hero.move_down(2)', 'hero.move_right(5)', 'hero.move_down(2)'].join('\n'),
  };

  let hero = { ...start },
    cmds = [],
    qPick,
    selected = -1,
    runSession = 0,
    selectedAgent = null,
    codeQueue = { js: [], py: [] },
    quizQueue = { js: [], py: [] },
    lastCodeIdx = { js: -1, py: -1 },
    lastQuizIdx = { js: -1, py: -1 },
    pending = { quiz: null, code: null, lose: null, win: null, dash: null };
  const $ = (id) => document.getElementById(id);

  let showAll = false;
  let currentView = 'home';

  function updateViews() {
    $('viewHome').hidden = !showAll && currentView !== 'home';
    $('viewPick').hidden = !showAll && currentView !== 'pick';
    $('viewGame').hidden = !showAll && currentView !== 'game';
    const btn = $('navMode');
    if (btn) btn.textContent = showAll ? 'Focus mode' : 'Show all';
  }

  function showView(name) {
    currentView = name;
    updateViews();
    const el = name === 'home' ? $('viewHome') : name === 'pick' ? $('viewPick') : $('viewGame');
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function applySprite(el, img) {
    if (!el) return;
    el.style.backgroundImage = 'url(' + img + ')';
    el.style.backgroundSize = 'contain';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundPosition = 'center';
  }

  function applyHeroSprite() {
    const el = $('heroSprite');
    if (!el || !selectedAgent) return;
    applySprite(el, selectedAgent.img);
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const show = (id, on) => {
    $(id).style.display = on ? 'flex' : 'none';
  };

  function resetLevel() {
    hero = { ...start };
    placeHero();
    $('g1').textContent = '○ Gem';
    $('g2').textContent = '○ Safe';
    $('run').disabled = false;
  }

  function cancelRun() {
    runSession++;
    const pq = pending.quiz;
    pending.quiz = null;
    if (pq) {
      show('mask', false);
      pq(false);
    }
    const pc = pending.code;
    pending.code = null;
    if (pc) {
      show('codemask', false);
      pc(false);
    }
    const pl = pending.lose;
    pending.lose = null;
    if (pl) {
      show('losemask', false);
      pl();
    }
    const pw = pending.win;
    pending.win = null;
    if (pw) {
      show('winmask', false);
      pw();
    }
    const pd = pending.dash;
    pending.dash = null;
    if (pd) {
      show('dashmask', false);
      pd();
    }
    show('mask', false);
    show('codemask', false);
    show('losemask', false);
    show('winmask', false);
    show('dashmask', false);
    resetLevel();
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  async function dashboard(outcome, stats) {
    $('dashTitle').textContent = outcome === 'win' ? '🏆 Dashboard (Win)' : '💀 Dashboard (Lose)';
    $('dashTotals').textContent = 'Right: ' + stats.right + ' • Wrong: ' + stats.wrong;
    $('dashList').innerHTML =
      stats.log.length === 0
        ? '<div class="dashItem"><p class="dashQ">No quizzes answered.</p></div>'
        : stats.log
            .map((x, i) => {
              const ok = x.ok ? 'dashOK' : 'dashBAD';
              const tag = x.ok ? '✓ Right' : '✗ Wrong';
              return (
                '<div class="dashItem">' +
                '<p class="dashQ">' +
                (i + 1) +
                '. ' +
                esc(x.q) +
                ' <span class="' +
                ok +
                '">' +
                tag +
                '</span></p>' +
                '<p class="dashA">Your answer: <b>' +
                esc(x.pick) +
                '</b><br>Correct: <b>' +
                esc(x.correct) +
                '</b></p>' +
                '</div>'
              );
            })
            .join('');
    show('dashmask', true);
    return new Promise((resolve) => {
      pending.dash = resolve;
      $('dashclose').onclick = () => {
        if (pending.dash !== resolve) return;
        pending.dash = null;
        show('dashmask', false);
        resolve();
      };
    });
  }

  async function loseAndRestart() {
    $('g2').textContent = '✗ Ouch';
    $('loserestart').textContent = 'Open dashboard';
    show('losemask', true);
    return new Promise((resolve) => {
      pending.lose = resolve;
      $('loserestart').onclick = () => {
        if (pending.lose !== resolve) return;
        pending.lose = null;
        show('losemask', false);
        resolve();
      };
    });
  }

  async function winAndRestart() {
    $('g1').textContent = '✓ Gem';
    $('g2').textContent = '✓ Safe';
    $('winrestart').textContent = 'Open dashboard';
    show('winmask', true);
    return new Promise((resolve) => {
      pending.win = resolve;
      $('winrestart').onclick = () => {
        if (pending.win !== resolve) return;
        pending.win = null;
        show('winmask', false);
        resolve();
      };
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickTask(lang) {
    const t = codeTasks[lang];
    if (!codeQueue[lang].length) {
      codeQueue[lang] = shuffle([...Array(t.length).keys()]);
      if (t.length > 1 && codeQueue[lang][codeQueue[lang].length - 1] === lastCodeIdx[lang]) {
        const x = codeQueue[lang].length - 1;
        [codeQueue[lang][x], codeQueue[lang][x - 1]] = [codeQueue[lang][x - 1], codeQueue[lang][x]];
      }
    }
    const idx = codeQueue[lang].pop();
    lastCodeIdx[lang] = idx;
    return t[idx];
  }

  function pickQuiz(lang) {
    const t = quiz[lang];
    if (!quizQueue[lang].length) {
      quizQueue[lang] = shuffle([...Array(t.length).keys()]);
      if (t.length > 1 && quizQueue[lang][quizQueue[lang].length - 1] === lastQuizIdx[lang]) {
        const x = quizQueue[lang].length - 1;
        [quizQueue[lang][x], quizQueue[lang][x - 1]] = [quizQueue[lang][x - 1], quizQueue[lang][x]];
      }
    }
    const idx = quizQueue[lang].pop();
    lastQuizIdx[lang] = idx;
    return t[idx];
  }

  async function codeModal(lang) {
    const task = pickTask(lang);
    $('codeprompt').textContent = task.p;
    $('codeanswer').value = '';
    $('codemsg').textContent = '';
    $('codereveal').textContent = '';
    $('codereveal').hidden = true;
    show('codemask', true);
    return new Promise((resolve) => {
      pending.code = resolve;
      const finish = (v) => {
        if (pending.code !== resolve) return;
        pending.code = null;
        show('codemask', false);
        resolve(v);
      };
      $('codecheck').onclick = () => {
        const ok = task.c($('codeanswer').value.trim());
        if (ok) {
          $('codemsg').textContent = '✓';
          setTimeout(() => finish(true), pace.codeOk);
        } else {
          $('codemsg').textContent = '✗ Fix and check again.';
          $('codereveal').textContent = 'Example:\n' + task.a;
          $('codereveal').hidden = false;
          const ta = $('codeanswer');
          ta.focus();
          ta.select();
        }
      };
    });
  }

  async function quizModal(lang, badge) {
    $('quizstep').textContent = badge ? 'Quiz ' + badge : '';
    qPick = pickQuiz(lang);
    selected = -1;
    $('qtext').textContent = qPick[0];
    $('choices').innerHTML = '';
    qPick[1].forEach((t, i) => {
      const lab = document.createElement('label');
      lab.className = 'pick';
      lab.innerHTML = '<input type="radio" name="q"> ' + t;
      lab.querySelector('input').onclick = () => (selected = i);
      $('choices').appendChild(lab);
    });
    $('qmsg').textContent = '';
    show('mask', true);
    return new Promise((resolve) => {
      pending.quiz = resolve;
      const finish = (v) => {
        if (pending.quiz !== resolve) return;
        pending.quiz = null;
        show('mask', false);
        resolve(v);
      };
      $('quizclose').onclick = () => finish(false);
      $('qok').onclick = () => {
        if (selected < 0) return ($('qmsg').textContent = 'Pick one.');
        const ok = selected === qPick[2];
        $('qmsg').textContent = ok ? '✓' : '✗';
        setTimeout(
          () =>
            finish({
              ok,
              q: qPick[0],
              pick: qPick[1][selected],
              correct: qPick[1][qPick[2]],
            }),
          ok ? pace.quizOk : pace.quizBad
        );
      };
    });
  }

  function cellClass(ch) {
    return { '#': 'wall', '.': 'floor', X: 'floor spike', G: 'floor goal', S: 'floor' }[ch] || 'floor';
  }

  function buildBoard() {
    const b = $('board');
    b.innerHTML = '';
    const rows = L.length,
      cols = L[0].length;
    b.style.gridTemplateColumns = 'repeat(' + cols + ',' + CELL + 'px)';
    b.style.gap = GAP + 'px';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = document.createElement('div');
        d.className = 'cell ' + cellClass(L[r][c]);
        if ((r + c) % 2) d.classList.add('brick-alt');
        if (L[r][c] === 'G') d.textContent = '◆';
        b.appendChild(d);
      }
    }
    const h = document.createElement('div');
    h.className = 'hero';
    h.id = 'hero';
    h.innerHTML = '<div class="hero-sprite" id="heroSprite"></div>';
    b.appendChild(h);
    applyHeroSprite();
    placeHero();
  }

  function placeHero() {
    const ix = PAD + (CELL - HW) / 2,
      iy = PAD + (CELL - HZ) / 2;
    $('hero').style.left = ix + hero.c * STEP + 'px';
    $('hero').style.top = iy + hero.r * STEP + 'px';
  }

  function normLine(ln, lang) {
    const cap = { right: 'Right', left: 'Left', up: 'Up', down: 'Down' };
    if (lang === 'py')
      return ln.replace(/\bhero\.move(Right|Left|Up|Down)\b/gi, (_, d) => 'hero.move_' + d.toLowerCase());
    return ln.replace(/\bhero\.move_(right|left|up|down)\b/gi, (_, d) => 'hero.move' + cap[d.toLowerCase()]);
  }

  function parse(src, lang) {
    const cmd = [],
      lines = src.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      reJs = /^hero\.move(Right|Left|Up|Down)\s*\(\s*(\d*)\s*\)\s*;?$/i,
      rePy = /^hero\.move_(right|left|up|down)\s*(\([^)]*\))?\s*;?\s*$/i,
      hint = lang === 'py' ? 'hero.move_down(2)' : 'hero.moveDown(2)',
      dxy = { right: [0, 1], left: [0, -1], up: [-1, 0], down: [1, 0] };
    for (let i = 0; i < lines.length; i++) {
      const ln = normLine(lines[i], lang),
        m = lang === 'js' ? ln.match(reJs) : ln.match(rePy);
      if (!m) throw new Error('Line ' + (i + 1) + ': use ' + hint);
      const face = m[1].toLowerCase();
      let steps = lang === 'js' ? (m[2] === '' ? 1 : +m[2]) : 1;
      if (lang === 'py' && m[2]) {
        const n = /\((\d+)/.exec(m[2]);
        if (n) steps = +n[1];
      }
      if (!steps || steps < 1 || steps > 12) steps = 1;
      const dv = dxy[face];
      if (!dv) throw new Error('Line ' + (i + 1) + ': bad dir');
      for (let k = 0; k < steps; k++) cmd.push(dv);
    }
    return cmd;
  }

  function at(r, c) {
    const row = L[r];
    return !row || row[c] == null ? '#' : row[c];
  }

  async function run() {
    const sid = ++runSession;
    const live = () => sid === runSession;
    $('run').disabled = true;
    hero = { ...start };
    placeHero();
    $('g1').textContent = '○ Gem';
    $('g2').textContent = '○ Safe';
    const lang = $('lang').value;
    try {
      cmds = parse($('code').value, lang);
    } catch (e) {
      alert(e.message);
      $('run').disabled = false;
      return;
    }
    let dead = false,
      gem = false;
    const mid = cmds.length > 3 ? ((cmds.length / 2) | 0) - 1 : -1;
    let midDone = false;
    const stats = { right: 0, wrong: 0, log: [] };
    let movesDone = 0;

    async function step(i) {
      hero.r += cmds[i][0];
      hero.c += cmds[i][1];
      placeHero();
      movesDone = i + 1;
      const ch = at(hero.r, hero.c);
      if (ch === '#' || ch === 'X') dead = true;
      else if (ch === 'G') gem = true;
      await sleep(pace.move);
    }

    async function stepBackOne() {
      if (movesDone <= 0) return;
      const dv = cmds[movesDone - 1];
      hero.r -= dv[0];
      hero.c -= dv[1];
      movesDone--;
      placeHero();
      await sleep(pace.move);
    }

    function sendToStart() {
      hero = { ...start };
      movesDone = 0;
      placeHero();
    }

    async function quizLoop(label) {
      while (live()) {
        const res = await quizModal(lang, label);
        if (!live()) return false;
        if (!res || res.ok == null) return false; // closed
        stats.log.push(res);
        if (res.ok) {
          stats.right++;
          return true;
        }
        stats.wrong++;
        await stepBackOne();
        if (!live()) return false;
        if (stats.wrong >= 3) sendToStart();
        label = ''; // next quiz (no badge spam)
      }
      return false;
    }

    async function after(i) {
      if ((i + 1) % 3 === 0) await codeModal(lang);
      if (!live()) return false;
      if (!midDone && cmds.length > 3 && mid === i) {
        midDone = true;
        if (!(await quizLoop(''))) return false;
      }
      return true;
    }

    for (let q = 0; q < 3; q++) {
      if (!(await quizLoop(q + 1 + '/3'))) {
        if (live()) $('run').disabled = false;
        return;
      }
      if (!live()) return;
      if (q < cmds.length) {
        await step(q);
        if (!live()) return;
        if (dead) {
          await loseAndRestart();
          await dashboard('lose', stats);
          if (!live()) return;
          resetLevel();
          return;
        }
        if (!(await after(q))) {
          if (live()) $('run').disabled = false;
          return;
        }
        if (!live()) return;
      }
    }
    for (let i = 3; i < cmds.length && !dead; i++) {
      await step(i);
      if (!live()) return;
      if (dead) {
        await loseAndRestart();
        await dashboard('lose', stats);
        if (!live()) return;
        resetLevel();
        return;
      }
      if (!(await after(i))) {
        if (live()) $('run').disabled = false;
        return;
      }
      if (!live()) return;
    }
    if (!live()) return;
    $('g2').textContent = '✓ Safe';
    $('g1').textContent = gem ? '✓ Gem' : '○ Gem';
    if (gem) {
      await winAndRestart();
      await dashboard('win', stats);
      if (!live()) return;
      resetLevel();
    }
    else if (live()) $('run').disabled = false;
  }

  function help() {
    $('help').textContent =
      ($('lang').value === 'py' ? 'Python\n' : 'JavaScript\n') + demo[$('lang').value === 'py' ? 'py' : 'js'].split('\n')[0] + ' …';
  }

  $('lang').onchange = () => (($('code').value = demo[$('lang').value]), help());
  $('pageRetry').onclick = cancelRun;
  $('run').onclick = run;
  $('code').value = demo.js;
  help();

  document.querySelectorAll('.agent-sprite').forEach((el) => {
    applySprite(el, el.dataset.img);
  });
  document.querySelectorAll('.agent-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sp = btn.querySelector('.agent-sprite');
      selectedAgent = { img: sp.dataset.img };
      document.querySelectorAll('.agent-card').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('picked', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      $('btnPlay').disabled = false;
    });
  });
  $('btnStart').onclick = () => showView('pick');
  $('btnPickBack').onclick = () => showView('home');
  $('btnPlay').onclick = () => {
    if (!selectedAgent) return;
    showView('game');
    const b = $('board');
    if (!b.querySelector('#hero')) buildBoard();
    else {
      applyHeroSprite();
      resetLevel();
    }
  };
  $('navHome').onclick = () => {
    cancelRun();
    showView('home');
  };
  $('navAgent').onclick = () => {
    cancelRun();
    showView('pick');
  };
  $('navMode').onclick = () => {
    showAll = !showAll;
    updateViews();
  };
  $('feedbackBtn').onclick = () => {
    $('feedbackMask').style.display = 'flex';
    $('feedbackMsg').textContent = '';
    $('fbError').focus();
  };
  $('feedbackClose').onclick = () => {
    $('feedbackMask').style.display = 'none';
  };
  function refreshFeedbackExtras() {
    $('fbLangExtra').hidden = !$('fbOptLang').checked;
    $('fbAgentExtra').hidden = !$('fbOptAgent').checked;
    $('fbFuncExtra').hidden = !$('fbOptFunc').checked;
    $('fbOtherExtra').hidden = !$('fbOptOther').checked;
  }
  $('fbOptLang').onchange = refreshFeedbackExtras;
  $('fbOptAgent').onchange = refreshFeedbackExtras;
  $('fbOptFunc').onchange = refreshFeedbackExtras;
  $('fbOptOther').onchange = refreshFeedbackExtras;
  $('feedbackSend').onclick = () => {
    $('feedbackMsg').textContent = 'Thank you for your feedback.';
    $('fbError').value = '';
    document.querySelectorAll('#fbIdeas input').forEach((x) => (x.checked = false));
    $('fbLangText').value = '';
    $('fbAgentUrl').value = '';
    $('fbFuncText').value = '';
    $('fbOtherText').value = '';
    refreshFeedbackExtras();
  };
  refreshFeedbackExtras();

  showView('home');
})();
