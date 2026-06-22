/* =========================================================
   checkout.js - tender selection, card swipe + cash drag-to-count change
   ========================================================= */
window.CHECKOUT = (function () {
  const D = window.DATA, U = window.UTIL;

  let el = {};
  let ctx = null;
  let tray = {};        // denomId -> count placed on the counter
  let onDone = null;

  function init() {
    el = {
      overlay:   document.getElementById('checkout-overlay'),
      due:       document.getElementById('checkout-due'),
      tenderStep:document.getElementById('tender-step'),
      tenderPrompt: document.getElementById('tender-prompt'),
      cardStep:  document.getElementById('card-step'),
      cashStep:  document.getElementById('cash-step'),
      cardScreen:document.getElementById('card-screen'),
      cardSwipe: document.getElementById('card-swipe'),
      cashGiven: document.getElementById('cash-given'),
      cashChangeDue: document.getElementById('cash-change-due'),
      register:  document.getElementById('register-denoms'),
      counter:   document.getElementById('counter-cash'),
      regZone:   document.getElementById('cash-register'),
      counterZone: document.getElementById('cash-counter'),
      changeBuilt: document.getElementById('change-built'),
      changeRemaining: document.getElementById('change-remaining'),
    };
    document.getElementById('checkout-cancel').onclick = close;
    document.getElementById('pay-cash').onclick = function () { beginCash(); };
    document.getElementById('pay-card').onclick = function () { beginCard(); };
    document.getElementById('change-reset').onclick = function () { tray = {}; renderCounter(); };
    document.getElementById('change-confirm').onclick = function () { finishCash(); };
  }

  function open(opts) {
    ctx = opts;
    onDone = opts.done;
    tray = {};
    el.due.textContent = U.money(ctx.total);
    el.tenderStep.classList.remove('hidden');
    el.cardStep.classList.add('hidden');
    el.cashStep.classList.add('hidden');
    el.tenderPrompt.textContent = ctx.tender.method === 'cash'
      ? 'The customer is paying with CASH. Ring it through.'
      : 'The customer is paying with CARD. Ring it through.';
    el.overlay.classList.add('active');
  }

  function close() { el.overlay.classList.remove('active'); }

  /* ---- CARD: swipe minigame ---- */
  function beginCard() {
    if (ctx.tender.method !== 'card') ctx.tenderMismatch = true;
    el.tenderStep.classList.add('hidden');
    el.cardStep.classList.remove('hidden');
    el.cardScreen.textContent = 'Awaiting card swipe...';
    window.MINIGAMES.buildSwipe(el.cardSwipe, finishCard);
  }
  function finishCard() {
    el.cardScreen.textContent = 'APPROVED ✓';
    setTimeout(function () {
      close();
      onDone({ method: 'card', changeCorrect: true, changeGiven: 0, tenderMismatch: !!ctx.tenderMismatch });
    }, 500);
  }

  /* ---- CASH ---- */
  function beginCash() {
    if (ctx.tender.method !== 'cash') ctx.tenderMismatch = true;
    el.tenderStep.classList.add('hidden');
    el.cashStep.classList.remove('hidden');
    const given = ctx.tender.method === 'cash' ? ctx.tender.given : U.roundCash(ctx.total);
    const changeDue = ctx.tender.method === 'cash'
      ? ctx.tender.change
      : Math.round((given - U.roundCash(ctx.total)) * 100) / 100;
    ctx._given = given;
    ctx._changeDue = Math.round(changeDue * 100) / 100;
    el.cashGiven.textContent = U.money(given);
    el.cashChangeDue.textContent = U.money(ctx._changeDue);
    tray = {};
    renderRegister();
    renderCounter();
  }

  function denomById(id) {
    return D.DENOMS.bills.concat(D.DENOMS.coins).find(function (d) { return d.id === id; });
  }

  function chipEl(den, placedCount) {
    const isBill = D.DENOMS.bills.indexOf(den) !== -1;
    const c = document.createElement('div');
    c.className = 'money-chip ' + (isBill ? 'bill' : 'coin');
    c.setAttribute('data-denom', den.id);
    c.textContent = den.label;
    if (placedCount) {
      const b = document.createElement('span');
      b.className = 'cnt';
      b.textContent = placedCount;
      c.appendChild(b);
    }
    return c;
  }

  // The register has an endless supply of each denomination to drag from.
  function renderRegister() {
    el.register.innerHTML = '';
    D.DENOMS.bills.concat(D.DENOMS.coins).forEach(function (den) {
      const c = chipEl(den, 0);
      c.classList.add('src');
      attachDrag(c, den.id, 'register');
      el.register.appendChild(c);
    });
  }

  // The counter shows what's been placed; dragging a chip back removes one.
  function renderCounter() {
    el.counter.innerHTML = '';
    const all = D.DENOMS.bills.concat(D.DENOMS.coins);
    let any = false;
    all.forEach(function (den) {
      const n = tray[den.id] || 0;
      if (!n) return;
      any = true;
      const c = chipEl(den, n);
      c.classList.add('placed');
      attachDrag(c, den.id, 'counter');
      el.counter.appendChild(c);
    });
    if (!any) {
      const ph = document.createElement('div');
      ph.className = 'counter-empty';
      ph.textContent = 'Drag change here from the register';
      el.counter.appendChild(ph);
    }
    updateTotals();
  }

  function addToCounter(id) { tray[id] = (tray[id] || 0) + 1; renderCounter(); }
  function removeFromCounter(id) { if (tray[id]) { tray[id]--; if (!tray[id]) delete tray[id]; } renderCounter(); }

  /* ---- pointer drag with a floating clone + drop-zone hit test ---- */
  function attachDrag(chip, id, from) {
    function pt(e) {
      if (e.clientX != null) return { x: e.clientX, y: e.clientY };
      const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      return t ? { x: t.clientX, y: t.clientY } : { x: 0, y: 0 };
    }
    function start(e) {
      if (e.preventDefault) e.preventDefault();
      const clone = chip.cloneNode(true);
      clone.classList.add('drag-clone');
      document.body.appendChild(clone);
      function place(p) { clone.style.left = (p.x - 26) + 'px'; clone.style.top = (p.y - 20) + 'px'; }
      place(pt(e));
      function move(ev) { place(pt(ev)); }
      function up(ev) {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        document.removeEventListener('touchmove', move);
        document.removeEventListener('touchend', up);
        if (clone.parentNode) clone.parentNode.removeChild(clone);
        const p = pt(ev);
        const cRect = el.counterZone.getBoundingClientRect();
        const rRect = el.regZone.getBoundingClientRect();
        if (from === 'register' && inRect(p, cRect)) addToCounter(id);
        else if (from === 'counter' && inRect(p, rRect)) removeFromCounter(id);
      }
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
      document.addEventListener('touchmove', move, { passive: false });
      document.addEventListener('touchend', up);
    }
    chip.addEventListener('mousedown', start);
    chip.addEventListener('touchstart', start, { passive: false });
  }

  function inRect(p, r) {
    if (!r || (r.width === 0 && r.height === 0)) return false;
    return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
  }

  function trayTotal() {
    let sum = 0;
    const all = D.DENOMS.bills.concat(D.DENOMS.coins);
    Object.keys(tray).forEach(function (id) {
      const den = all.find(function (d) { return d.id === id; });
      sum += den.value * tray[id];
    });
    return Math.round(sum * 100) / 100;
  }

  function updateTotals() {
    const built = trayTotal();
    el.changeBuilt.textContent = U.money(built);
    if (ctx && ctx.hideChangeHint) { el.changeRemaining.textContent = ''; return; }
    const remaining = Math.round((ctx._changeDue - built) * 100) / 100;
    if (Math.abs(remaining) < 0.001) {
      el.changeRemaining.textContent = '  OK exact';
      el.changeRemaining.style.color = 'var(--green)';
    } else if (remaining > 0) {
      el.changeRemaining.textContent = '  (need ' + U.money(remaining) + ' more)';
      el.changeRemaining.style.color = 'var(--muted)';
    } else {
      el.changeRemaining.textContent = '  (over by ' + U.money(-remaining) + ')';
      el.changeRemaining.style.color = 'var(--red)';
    }
  }

  function finishCash() {
    const built = trayTotal();
    const correct = Math.abs(built - ctx._changeDue) < 0.001;
    close();
    onDone({
      method: 'cash', changeCorrect: correct, changeGiven: built,
      changeDue: ctx._changeDue, coinCount: Object.values(tray).reduce(function (a, b) { return a + b; }, 0),
      tenderMismatch: !!ctx.tenderMismatch,
    });
  }

  return { init: init, open: open, close: close };
})();
