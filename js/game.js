/* =========================================================
   game.js - engine: turn/step controller, scoring, days,
   paycheck, bank cutscene, endless, timers, minigame steps
   ========================================================= */
window.GAME = (function () {
  const D = window.DATA, U = window.UTIL, C = window.CUSTOMERS;

  let s = null;
  let timer = null;

  function el(id) { return document.getElementById(id); }

  function startGame(mode, difficultyKey) {
    s = {
      mode: mode, difficultyKey: difficultyKey,
      diff: D.DIFFICULTY[difficultyKey],
      day: 0, customersToday: 0, customerIndex: 0,
      bank: 0, dayScores: [], dayTips: 0,
      current: null,
      endless: { served: 0, strikes: 0, points: 0 },
    };
    POS.start(s.diff);
    if (mode === 'standard') beginDay(); else beginEndless();
  }

  /* ---------- day system ---------- */
  function beginDay() {
    s.day += 1;
    s.customersToday = D.customersForDay(s.day);
    s.customerIndex = 0; s.dayScores = []; s.dayTips = 0;
    el('day-intro-title').textContent = 'Day ' + s.day + ' of ' + D.STANDARD_DAYS;
    el('day-intro-sub').textContent = s.customersToday + ' customers on the schedule.';
    el('day-intro-flavor').textContent = D.DAY_FLAVOR[(s.day - 1) % D.DAY_FLAVOR.length];
    showScreen('screen-day-intro');
  }
  function startDay() { showScreen('screen-game'); updateHud(); nextCustomer(); }

  function beginEndless() { s.day = null; showScreen('screen-game'); updateHud(); nextCustomer(); }
  function endlessTimerSeconds() {
    const e = D.ENDLESS;
    const steps = Math.floor(s.endless.served / e.timerStepEvery);
    return Math.max(e.minTimer, e.baseTimer - steps * e.timerStep);
  }
  function timedSeconds() { return s.mode === 'endless' ? endlessTimerSeconds() : s.diff.timer; }

  /* ---------- customer turn ---------- */
  const REWARDS_PROMPTS = [
    'Hi! Before you ring me in, could you scan my rewards card?',
    'Oh - can I scan my rewards first?',
    'Could you scan my rewards app for me, please?',
  ];
  function loadPrompt(amt) {
    return U.choice([
      'Could I load ' + U.money(amt) + ' onto my gift card?',
      'Can you put ' + U.money(amt) + ' on my Tom card, please?',
      'I would like to load ' + U.money(amt) + ' on my card.',
    ]);
  }

  function nextCustomer() {
    POS.clearAll(); POS.updateClock();
    const order = C.generateOrder(s.difficultyKey);

    const steps = [];
    if (order.requests.rewards) steps.push('rewards');
    if (order.lines.length > 0) steps.push('order');
    if (order.requests.loadAmount) steps.push('loadcard');
    if (steps.length === 0) steps.push('order');

    s.current = { order: order, steps: steps, stepIndex: 0, results: {}, scored: false, speedRatio: 1 };

    el('customer-avatar').textContent = order.avatar;
    el('customer-name').textContent = order.name;
    el('customer-mood').textContent = order.mood;
    renderOrderDisplay(order);
    updateHud();
    runStep();
  }

  function renderOrderDisplay(order) {
    const head = el('spoken-order').previousElementSibling; // the <h3>
    const ul = el('spoken-order'); ul.innerHTML = '';

    if (order.lines.length === 0) {
      if (head) head.textContent = 'The request';
      const li = document.createElement('li');
      li.className = 'speech';
      li.textContent = 'This customer only wants to load a gift card - see their request.';
      ul.appendChild(li);
      el('ticket-note').textContent = 'Handle their request from the prompt.';
      return;
    }

    if (s.difficultyKey === 'master' && order.speech) {
      if (head) head.textContent = 'What they say';
      const li = document.createElement('li');
      li.className = 'speech';
      li.textContent = '"' + order.speech + '"';
      ul.appendChild(li);
      el('ticket-note').textContent = 'Listen carefully, then ring it in exactly.';
    } else {
      if (head) head.textContent = 'The order';
      order.lines.forEach(function (line) {
        const d = C.describeLine(line);
        const li = document.createElement('li');
        let html = '<span class="qty">1x</span><span>' + d.head;
        if (d.mods.length) html += '<span class="mods">' + d.mods.join(', ') + '</span>';
        html += '</span>';
        li.innerHTML = html;
        ul.appendChild(li);
      });
      el('ticket-note').textContent = s.mode === 'endless'
        ? 'Endless Rush - keep the line moving!'
        : 'Ring it in exactly, then press Ring Up.';
    }
  }

  function runStep() {
    if (!s.current) return;
    if (s.current.stepIndex >= s.current.steps.length) { finalizeCustomer(); return; }
    const step = s.current.steps[s.current.stepIndex];
    const order = s.current.order;

    if (step === 'rewards') {
      stopTimer();
      MINIGAMES.showDialogue({
        avatar: order.avatar, name: order.name,
        text: U.choice(REWARDS_PROMPTS), actionLabel: 'Open QR scanner',
        onAction: function () {
          MINIGAMES.qrScan(function (res) { s.current.results.rewards = res; advanceStep(); });
        },
      });
    } else if (step === 'order') {
      MINIGAMES.hideDialogue();
      const secs = timedSeconds();
      if (secs) startTimer(secs); else stopTimer();
    } else if (step === 'loadcard') {
      stopTimer();
      MINIGAMES.showDialogue({
        avatar: order.avatar, name: order.name,
        text: loadPrompt(order.requests.loadAmount), actionLabel: 'Open card loader',
        onAction: function () {
          MINIGAMES.loadCard(order.requests.loadAmount, function (res) { s.current.results.loadcard = res; advanceStep(); });
        },
      });
    }
  }

  function advanceStep() { s.current.stepIndex += 1; runStep(); }

  /* ---------- timer ---------- */
  function startTimer(seconds) {
    stopTimer();
    el('timer-wrap').classList.remove('hidden');
    timer = { remaining: seconds, total: seconds, last: performance.now() };
    el('timer-fill').classList.remove('warn');
    function tick(now) {
      if (!timer) return;
      const dt = (now - timer.last) / 1000; timer.last = now;
      timer.remaining -= dt;
      if (timer.remaining <= 0) { timer.remaining = 0; renderTimer(); onTimeout(); return; }
      renderTimer();
      timer.raf = requestAnimationFrame(tick);
    }
    timer.raf = requestAnimationFrame(tick);
    renderTimer();
  }
  function renderTimer() {
    if (!timer) return;
    const pct = (timer.remaining / timer.total) * 100;
    const fill = el('timer-fill');
    fill.style.width = pct + '%';
    fill.classList.toggle('warn', pct < 35);
    el('timer-label').textContent = Math.ceil(timer.remaining) + 's';
  }
  function stopTimer() {
    if (timer && timer.raf) cancelAnimationFrame(timer.raf);
    timer = null;
    el('timer-wrap').classList.add('hidden');
  }
  function timerRatio() { return timer ? Math.max(0, timer.remaining / timer.total) : 1; }

  function onTimeout() {
    stopTimer();
    if (!s.current || s.current.results.order) return;
    s.current.results.order = { score: 0, grade: 'F', timedOut: true,
      breakdown: [{ label: 'Customer ran out of patience and left', pts: 0, neg: true }], tip: 0 };
    // customer leaves: skip any remaining steps
    s.current.stepIndex = s.current.steps.length;
    finalizeCustomer();
  }

  /* ---------- Ring Up -> checkout ---------- */
  function onTotal() {
    if (!s.current) return;
    if (s.current.steps[s.current.stepIndex] !== 'order') return;
    if (POS.isEmpty()) { flashFeedback('Ring in at least one item first', false); return; }
    const totals = POS.getTotals();
    s.current.speedRatio = timerRatio();
    stopTimer();
    const tender = C.decideTender(totals.total, s.diff);
    s.current.tender = tender;
    CHECKOUT.open({ total: totals.total, tender: tender, done: onCheckoutDone, hideChangeHint: s.difficultyKey === 'master' });
  }

  function onCheckoutDone(payResult) {
    s.current.results.order = scoreOrder(POS.getCart(), s.current.order.lines, payResult, s.current.speedRatio);
    advanceStep();
  }

  /* ---------- scoring ---------- */
  function multisetCounts(sigs) { const m = {}; sigs.forEach(function (x) { m[x] = (m[x] || 0) + 1; }); return m; }

  function scoreOrder(cart, target, pay, speedRatio) {
    const targetSigs = target.map(C.lineSignature);
    const cartSigs = cart.map(C.lineSignature);
    const tCount = multisetCounts(targetSigs);
    const cCount = multisetCounts(cartSigs);
    let matched = 0;
    Object.keys(tCount).forEach(function (sig) { matched += Math.min(tCount[sig], cCount[sig] || 0); });
    const targetTotal = targetSigs.length, cartTotal = cartSigs.length;
    const extras = Math.max(0, cartTotal - matched);
    const missing = targetTotal - matched;
    const breakdown = [];

    const perLine = 60 / Math.max(1, targetTotal);
    let itemPts = Math.round(perLine * matched);
    breakdown.push({ label: 'Items correct: ' + matched + ' / ' + targetTotal, pts: itemPts, neg: false });
    if (missing > 0) breakdown.push({ label: 'Missing / wrong: ' + missing, pts: 0, neg: true });

    let extrasPen = extras * 12;
    if (extras > 0) breakdown.push({ label: 'Extra items rung in: ' + extras, pts: -extrasPen, neg: true });

    let payPts = 25;
    if (pay.tenderMismatch) { payPts -= 10; breakdown.push({ label: 'Wrong tender type used', pts: -10, neg: true }); }
    if (!pay.changeCorrect) {
      payPts -= 20;
      breakdown.push({ label: pay.method === 'cash'
        ? 'Change wrong (gave ' + U.money(pay.changeGiven) + ', needed ' + U.money(pay.changeDue) + ')'
        : 'Payment not completed', pts: -20, neg: true });
    } else {
      breakdown.push({ label: pay.method === 'cash' ? 'Correct change given' : 'Card payment approved', pts: Math.max(0, payPts), neg: false });
    }
    payPts = Math.max(0, payPts);

    let speedPts = (s.diff.timer || s.mode === 'endless') ? Math.round(15 * (speedRatio == null ? 1 : speedRatio)) : 15;
    if (s.diff.timer || s.mode === 'endless') breakdown.push({ label: 'Speed bonus', pts: speedPts, neg: false });

    let score = Math.max(0, Math.min(100, itemPts - extrasPen + payPts + speedPts));

    let tip = 0;
    if (score >= 80 && Math.random() < s.diff.tipChance) {
      tip = U.roundCash(U.randInt(25, 150) / 100);
      breakdown.push({ label: 'Customer left a tip!', pts: 0, neg: false, tip: tip });
    }
    return { score: score, grade: gradeFor(score), breakdown: breakdown, tip: tip, perfect: score === 100 };
  }

  function gradeFor(score) {
    if (score >= 90) return 'A';
    if (score >= 75) return 'B';
    if (score >= 60) return 'C';
    if (score >= 45) return 'D';
    return 'F';
  }

  /* ---------- combine tasks for the customer ---------- */
  function finalizeCustomer() {
    const r = s.current.results;
    const parts = [];
    let breakdown = [];
    let tip = 0, timedOut = false;

    if (r.order) {
      r.order.breakdown.forEach(function (b) { breakdown.push(b); });
      parts.push(r.order.score);
      tip = r.order.tip || 0;
      timedOut = !!r.order.timedOut;
    }
    if (r.rewards) {
      parts.push(r.rewards.success ? 100 : 0);
      breakdown.push({ label: r.rewards.success ? 'Rewards card scanned' : 'Rewards scan missed', pts: 0, neg: !r.rewards.success });
    }
    if (r.loadcard) {
      const L = r.loadcard;
      parts.push(L.success ? 100 : 40);
      breakdown.push({ label: 'Gift card load: ' + (L.success
        ? 'loaded ' + U.money(L.requested)
        : (L.chosenAmount == null ? 'no amount picked' : 'wrong amount (' + U.money(L.chosenAmount) + ' vs ' + U.money(L.requested) + ')')),
        pts: 0, neg: !L.success });
    }

    const score = parts.length ? Math.round(parts.reduce(function (a, b) { return a + b; }, 0) / parts.length) : 0;
    finishOrder({ score: score, grade: gradeFor(score), breakdown: breakdown, tip: tip, perfect: score === 100, timedOut: timedOut });
  }

  /* ---------- result overlay + day accounting ---------- */
  function finishOrder(result) {
    s.dayScores.push(result.score);
    s.dayTips += result.tip || 0;
    if (s.mode === 'endless') {
      s.endless.served += 1;
      s.endless.points += result.score;
      if (result.score < 45) s.endless.strikes += 1;
    }
    const grade = el('result-grade');
    grade.textContent = result.grade;
    grade.className = 'result-grade ' + result.grade.toLowerCase();
    el('result-title').textContent = result.timedOut ? 'Customer walked out!' : (result.perfect ? 'Perfect! Five stars.' : 'Customer served');
    const ul = el('result-breakdown'); ul.innerHTML = '';
    result.breakdown.forEach(function (b) {
      const li = document.createElement('li');
      const ptsTxt = b.tip ? '+' + U.money(b.tip) : (b.pts > 0 ? '+' + b.pts : (b.pts < 0 ? b.pts : ''));
      li.innerHTML = '<span>' + b.label + '</span><span class="pts ' + (b.neg ? 'neg' : 'pos') + '">' + ptsTxt + '</span>';
      ul.appendChild(li);
    });
    const scoreLi = document.createElement('li');
    scoreLi.innerHTML = '<span><strong>Customer score</strong></span><span class="pts ' + (result.score >= 60 ? 'pos' : 'neg') + '"><strong>' + result.score + '/100</strong></span>';
    ul.appendChild(scoreLi);

    el('result-next').textContent = (s.mode === 'endless' && s.endless.strikes >= D.ENDLESS.maxStrikes) ? 'See results' : 'Next customer';
    document.getElementById('result-overlay').classList.add('active');
    updateHud();
  }

  function proceedAfterResult() {
    document.getElementById('result-overlay').classList.remove('active');
    if (s.mode === 'endless') {
      if (s.endless.strikes >= D.ENDLESS.maxStrikes) { endEndless(); return; }
      nextCustomer(); return;
    }
    s.customerIndex += 1;
    if (s.customerIndex >= s.customersToday) endDay(); else nextCustomer();
  }

  /* ---------- end of day ---------- */
  function endDay() {
    stopTimer();
    const avg = s.dayScores.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, s.dayScores.length);
    const stars = starsFor(avg);
    el('summary-title').textContent = 'Day ' + s.day + ' complete';
    el('summary-stars').textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);
    el('summary-score-line').textContent = 'Average score: ' + Math.round(avg) + ' / 100 over ' + s.dayScores.length + ' customers.';
    const hours = Math.round(s.customersToday * 0.5 * 10) / 10;
    const rate = 16.55;
    const base = Math.round(hours * rate * 100) / 100;
    const bonus = Math.round((avg / 100) * hours * 2.5 * 100) / 100;
    const tips = Math.round(s.dayTips * 100) / 100;
    const net = Math.round((base + bonus + tips) * 100) / 100;
    el('pay-hours').textContent = hours + ' hrs';
    el('pay-base').textContent = U.money(base) + '  (' + U.money(rate) + '/hr)';
    el('pay-bonus').textContent = U.money(bonus);
    el('pay-tips').textContent = U.money(tips);
    el('pay-net').textContent = U.money(net);
    renderBankFlow(net);
    el('summary-next-btn').textContent = (s.day >= D.STANDARD_DAYS) ? 'Finish shift' : 'Next day';
    showScreen('screen-summary');
  }
  function starsFor(avg) {
    if (avg >= 88) return 5; if (avg >= 74) return 4; if (avg >= 58) return 3; if (avg >= 42) return 2; return 1;
  }
  function renderBankFlow(net) {
    const flow = el('bank-flow'); flow.innerHTML = '';
    const start = s.bank;
    let bal = Math.round((start + net) * 100) / 100;
    const lines = [];
    lines.push({ label: 'Bank balance', amt: start, cls: '' });
    lines.push({ label: 'Paycheck deposited', amt: net, cls: 'in', sign: '+' });
    const leftover = U.roundCash(U.randInt(200, 400) / 100);
    let toSpend = Math.round((bal - leftover) * 100) / 100;
    if (toSpend > 0) {
      const picks = U.shuffle(D.ESSENTIALS).slice(0, U.randInt(3, 5));
      let remaining = toSpend;
      picks.forEach(function (name, i) {
        let amt;
        if (i === picks.length - 1) amt = Math.round(remaining * 100) / 100;
        else amt = Math.round((remaining * (0.2 + Math.random() * 0.4)) * 100) / 100;
        amt = Math.max(0.5, amt);
        if (amt > remaining) amt = remaining;
        remaining = Math.round((remaining - amt) * 100) / 100;
        lines.push({ label: name, amt: amt, cls: 'spend', sign: '-' });
      });
      bal = leftover;
    }
    lines.push({ label: 'Remaining balance', amt: bal, cls: '', balance: true });
    lines.forEach(function (ln, i) {
      const div = document.createElement('div');
      div.className = 'bank-line' + (ln.balance ? ' balance' : '');
      div.style.animationDelay = (i * 0.28) + 's';
      div.innerHTML = '<span>' + ln.label + '</span><span class="amt ' + ln.cls + '">' + (ln.sign || '') + U.money(ln.amt) + '</span>';
      flow.appendChild(div);
    });
    s.bank = bal; updateHud();
  }

  function nextDayOrFinish() {
    if (s.day >= D.STANDARD_DAYS) {
      showGameOver({ title: 'Shift complete - 7 days done!',
        sub: 'You made it through the full week at Tom Burtons.',
        stats: [['Final bank balance', U.money(s.bank)], ['Difficulty', s.diff.label]] });
    } else beginDay();
  }

  function endEndless() {
    stopTimer();
    const best = saveBest(s.endless.served);
    showGameOver({ title: 'Out of strikes!',
      sub: 'You served ' + s.endless.served + ' customers before the line got the better of you.',
      stats: [['Customers served', String(s.endless.served)], ['Total points', String(s.endless.points)],
        ['Best run', String(best) + ' served'], ['Difficulty', s.diff.label]] });
  }
  function saveBest(served) {
    try {
      const key = 'tomburtons_best_' + s.difficultyKey;
      const prev = parseInt(localStorage.getItem(key) || '0', 10);
      const best = Math.max(prev, served);
      localStorage.setItem(key, String(best));
      return best;
    } catch (e) { return served; }
  }
  function showGameOver(o) {
    el('gameover-title').textContent = o.title;
    el('gameover-sub').textContent = o.sub;
    const box = el('gameover-stats'); box.innerHTML = '';
    o.stats.forEach(function (kv) {
      const r = document.createElement('div'); r.className = 'row';
      r.innerHTML = '<span>' + kv[0] + '</span><span>' + kv[1] + '</span>';
      box.appendChild(r);
    });
    showScreen('screen-gameover');
  }

  function updateHud() {
    el('hud-mode').textContent = s.mode === 'endless' ? 'Endless' : 'Standard';
    if (s.mode === 'endless') {
      el('hud-day').textContent = 'Served: ' + s.endless.served;
      el('hud-customer').textContent = 'Run in progress';
      el('hud-strikes').textContent = 'Strikes: ' + '✕'.repeat(s.endless.strikes) + '·'.repeat(D.ENDLESS.maxStrikes - s.endless.strikes);
      el('hud-strikes').classList.remove('hidden');
    } else {
      el('hud-day').textContent = 'Day ' + s.day + '/' + D.STANDARD_DAYS;
      el('hud-customer').textContent = 'Customer ' + (s.customerIndex + 1) + ' / ' + s.customersToday;
      el('hud-strikes').classList.add('hidden');
    }
    el('hud-bank').textContent = U.money(s.bank);
  }

  function flashFeedback(text, good) {
    const div = document.createElement('div');
    div.className = 'float-pts';
    div.style.color = good ? 'var(--green-2)' : 'var(--gold)';
    div.style.left = '50%'; div.style.top = '60%'; div.style.transform = 'translateX(-50%)';
    div.textContent = text;
    document.body.appendChild(div);
    setTimeout(function () { div.remove(); }, 1000);
  }

  function quit() { stopTimer(); showScreen('screen-start'); }

  return {
    startGame: startGame, startDay: startDay, onTotal: onTotal,
    proceedAfterResult: proceedAfterResult, nextDayOrFinish: nextDayOrFinish,
    quit: quit, _state: function () { return s; },
  };
})();
