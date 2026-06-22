/* =========================================================
   main.js - boot, start-screen selection, screen routing
   ========================================================= */
(function () {
  let chosenMode = null;
  let chosenDifficulty = null;

  window.showScreen = function (id) {
    document.querySelectorAll('.screen').forEach(function (sec) { sec.classList.remove('active'); });
    document.getElementById(id).classList.add('active');
    window.scrollTo(0, 0);
  };

  function refreshStartButton() {
    const btn = document.getElementById('start-btn');
    const hint = document.getElementById('start-hint');
    const ready = chosenMode && chosenDifficulty;
    btn.disabled = !ready;
    hint.textContent = ready
      ? 'Ready: ' + (chosenMode === 'standard' ? 'Standard Shift' : 'Endless Rush') + ' / ' + chosenDifficulty + ' difficulty.'
      : 'Pick a mode and a difficulty to begin.';
  }

  function wireStartScreen() {
    document.querySelectorAll('#mode-options .opt-btn').forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll('#mode-options .opt-btn').forEach(function (x) { x.classList.remove('selected'); });
        b.classList.add('selected');
        chosenMode = b.dataset.mode;
        refreshStartButton();
      };
    });
    document.querySelectorAll('#difficulty-options .opt-btn').forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll('#difficulty-options .opt-btn').forEach(function (x) { x.classList.remove('selected'); });
        b.classList.add('selected');
        chosenDifficulty = b.dataset.difficulty;
        refreshStartButton();
      };
    });
    document.getElementById('start-btn').onclick = function () {
      if (chosenMode && chosenDifficulty) GAME.startGame(chosenMode, chosenDifficulty);
    };
  }

  function wireButtons() {
    document.getElementById('day-start-btn').onclick = function () { GAME.startDay(); };
    document.getElementById('total-btn').onclick = function () { GAME.onTotal(); };
    const keyEnter = document.getElementById('key-enter');
    if (keyEnter) keyEnter.onclick = function () { GAME.onTotal(); };
    document.getElementById('result-next').onclick = function () { GAME.proceedAfterResult(); };
    document.getElementById('summary-next-btn').onclick = function () { GAME.nextDayOrFinish(); };
    document.getElementById('gameover-restart').onclick = function () { window.showScreen('screen-start'); };
    document.getElementById('quit-btn').onclick = function () {
      if (confirm('Quit this shift and return to the main menu?')) GAME.quit();
    };
    document.getElementById('how-to-btn').onclick = function () { document.getElementById('howto-overlay').classList.add('active'); };
    document.getElementById('howto-close').onclick = function () { document.getElementById('howto-overlay').classList.remove('active'); };
  }

  function fillHowTo() {
    document.getElementById('howto-body').innerHTML =
      '<h3>The goal</h3>' +
      '<p>You are the cashier at Tom Burtons. Read each customer\'s order, ring it into the terminal exactly, take payment, and make correct change.</p>' +
      '<h3>Ringing in an order</h3>' +
      '<p>Pick a category button, tap an item. Drinks ask for a <strong>size</strong>; on Expert and Master you also set <strong>modifications</strong> (cream, sugar, milk, shots, toasted, cheese, combos). Press <strong>Add to order</strong> to ring it onto the order list. Use <strong>Void</strong> or <strong>Clear</strong> to fix mistakes.</p>' +
      '<h3>Checkout</h3>' +
      '<p>Press <strong>Ring Up</strong> (or the green ENTER). The customer pays by <strong>cash</strong> or <strong>card</strong>. For card, approve the payment. For cash, the drawer opens - click bills and coins to build the <strong>exact change</strong> (right-click a denomination to remove one). Canadian-style: cash rounds to the nearest 5 cents, no pennies.</p>' +
      '<h3>Scoring</h3>' +
      '<p>Each order is graded out of 100: items correct (60), payment and change (25), and speed (15). Wrong, missing, or extra items cost points. Great orders may earn a tip.</p>' +
      '<h3>Standard Shift</h3>' +
      '<p>Seven days. Each day brings more customers. At day\'s end you get a 1-5 star rating and a paycheck (longer day = bigger cheque) - which promptly disappears on rent and groceries.</p>' +
      '<h3>Endless Rush</h3>' +
      '<p>No days - just a shrinking timer and rising pressure. Score under 45 on an order and you get a strike. Three strikes and your shift is over. Beat your best run!</p>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    POS.init({ onChange: function () {} });
    CHECKOUT.init();
    MINIGAMES.init();
    wireStartScreen();
    wireButtons();
    fillHowTo();
    refreshStartButton();
    const td = document.getElementById('till-date');
    if (td) {
      const now = new Date();
      const opts = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
      td.textContent = now.toLocaleString([], opts);
    }
  });
})();
