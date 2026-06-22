/* =========================================================
   minigames.js - card swipe, QR rewards scan, gift-card load,
   and the customer dialogue prompt.
   ========================================================= */
window.MINIGAMES = (function () {
  const U = window.UTIL;
  let el = {};

  function init() {
    el = {
      dlgOverlay: document.getElementById('dialogue-overlay'),
      dlgAvatar:  document.getElementById('dlg-avatar'),
      dlgName:    document.getElementById('dlg-name'),
      dlgText:    document.getElementById('dlg-text'),
      dlgAction:  document.getElementById('dlg-action'),
      qrOverlay:  document.getElementById('qr-overlay'),
      qrStage:    document.getElementById('qr-stage'),
      qrStatus:   document.getElementById('qr-status'),
      loadOverlay:document.getElementById('loadcard-overlay'),
      loadHint:   document.getElementById('load-hint'),
      loadAmounts:document.getElementById('load-amounts'),
      loadSwipe:  document.getElementById('load-swipe'),
      loadStatus: document.getElementById('load-status'),
    };
  }

  /* ---- generic drag-to-swipe: the draggable must be dragged RIGHT across
     the full width of its track before it completes. Success and the visual
     position stay in sync, so the card must travel the whole reader. ---- */
  function attachSwipe(cardEl, onSuccess, opts) {
    opts = opts || {};
    let dragging = false, startX = 0, done = false, travel = 160;
    function pointX(e) {
      if (e.clientX != null) return e.clientX;
      if (e.touches && e.touches[0]) return e.touches[0].clientX;
      if (e.changedTouches && e.changedTouches[0]) return e.changedTouches[0].clientX;
      return 0;
    }
    function measure() {
      const track = cardEl.parentElement;
      const cardRect = cardEl.getBoundingClientRect();
      const cw = cardRect.width || 92;
      if (opts.target) {
        // complete when the card's centre lines up with the scanner's centre
        const t = opts.target.getBoundingClientRect();
        const targetCenter = t.left + t.width / 2;
        const cardCenter = cardRect.left + cw / 2;
        travel = Math.max(60, Math.round(targetCenter - cardCenter));
      } else {
        const tw = track ? track.getBoundingClientRect().width : 0;
        travel = Math.max(140, Math.round(tw - cw - 16));
      }
    }
    function down(e) {
      if (done) return;
      measure();
      dragging = true; startX = pointX(e);
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
      if (e.preventDefault) e.preventDefault();
    }
    function move(e) {
      if (!dragging || done) return;
      const dx = Math.max(0, pointX(e) - startX);
      cardEl.style.transform = 'translateX(' + Math.min(dx, travel) + 'px)';
      if (dx >= travel) succeed();
    }
    function up() {
      dragging = false;
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      if (!done) cardEl.style.transform = 'translateX(0)';
    }
    function succeed() {
      if (done) return;
      done = true; dragging = false;
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      cardEl.style.transform = 'translateX(' + travel + 'px)';
      cardEl.classList.add('swiped');
      setTimeout(onSuccess, 380);
    }
    cardEl.addEventListener('mousedown', down);
    cardEl.addEventListener('touchstart', down);
    cardEl.addEventListener('touchmove', move);
    cardEl.addEventListener('touchend', up);
  }

  function buildSwipe(container, onSuccess) {
    container.innerHTML =
      '<div class="reader">' +
        '<div class="reader-rail"></div>' +
        '<div class="swipe-card"><span>CARD</span></div>' +
        '<div class="reader-arrow">swipe all the way &#8594;</div>' +
      '</div>';
    const card = container.querySelector('.swipe-card');
    attachSwipe(card, onSuccess);
    return card;
  }

  /* ---- customer dialogue prompt ---- */
  function showDialogue(opts) {
    el.dlgAvatar.textContent = opts.avatar || '🙂';
    el.dlgName.textContent = opts.name || 'Customer';
    el.dlgText.textContent = opts.text || '';
    el.dlgAction.textContent = opts.actionLabel || 'OK';
    el.dlgAction.onclick = function () {
      hideDialogue();
      if (opts.onAction) opts.onAction();
    };
    el.dlgOverlay.classList.add('active');
  }
  function hideDialogue() { el.dlgOverlay.classList.remove('active'); }

  /* ---- QR rewards scan: card on the LEFT, scanner on the RIGHT,
     so dragging the card to the right moves it onto the scanner. ---- */
  function qrScan(onDone) {
    el.qrStatus.textContent = '';
    el.qrStage.innerHTML =
      '<div class="qr-card" id="qr-card"><div class="qr-grid"></div><span>Rewards</span></div>' +
      '<div class="qr-scanner"><div class="qr-beam"></div><span>SCANNER</span></div>';
    const qrCard = el.qrStage.querySelector('#qr-card');
    const scanner = el.qrStage.querySelector('.qr-scanner');
    attachSwipe(qrCard, function () {
      el.qrStatus.textContent = 'Scanned! ✓ Points added.';
      setTimeout(function () { el.qrOverlay.classList.remove('active'); onDone({ success: true }); }, 500);
    }, { target: scanner });
    el.qrOverlay.classList.add('active');
  }

  /* ---- load a gift card ---- */
  function loadCard(requested, onDone) {
    el.loadStatus.textContent = '';
    el.loadHint.textContent = 'Customer wants to load ' + U.money(requested) +
      ' on their card. Pick the amount, then swipe the card.';
    let chosen = null;
    el.loadAmounts.innerHTML = '';
    [5, 10, 20, 50, 100].forEach(function (amt) {
      const b = document.createElement('button');
      b.className = 'load-amt';
      b.textContent = '$' + amt;
      b.onclick = function () {
        chosen = amt;
        [].forEach.call(el.loadAmounts.children, function (c) { c.classList.remove('sel'); });
        b.classList.add('sel');
      };
      el.loadAmounts.appendChild(b);
    });
    buildSwipe(el.loadSwipe, function () {
      const ok = (chosen === requested);
      el.loadStatus.textContent = ok
        ? ('Loaded ' + U.money(requested) + ' ✓')
        : (chosen == null ? 'No amount selected!' : 'Loaded ' + U.money(chosen) + ' (wrong amount)');
      setTimeout(function () {
        el.loadOverlay.classList.remove('active');
        onDone({ success: ok, chosenAmount: chosen, requested: requested });
      }, 600);
    });
    el.loadOverlay.classList.add('active');
  }

  return {
    init: init, buildSwipe: buildSwipe, attachSwipe: attachSwipe,
    showDialogue: showDialogue, hideDialogue: hideDialogue,
    qrScan: qrScan, loadCard: loadCard,
  };
})();
