/* =========================================================
   pos.js - POS terminal UI + cart management
   Two-level nav: top category bar -> right subtype sidebar -> item grid
   ========================================================= */
window.POS = (function () {
  const D = window.DATA, U = window.UTIL, C = window.CUSTOMERS;

  let el = {};
  let diff = null;
  let cart = [];
  let activeCat = null;   // category id
  let activeSub = null;   // subcategory id
  let pending = null;
  let onChangeCb = null;
  let showIcons = true;

  function init(opts) {
    el = {
      cats:     document.getElementById('pos-cats'),
      subs:     document.getElementById('pos-subs'),
      grid:     document.getElementById('pos-grid'),
      modifier: document.getElementById('pos-modifier'),
      lines:    document.getElementById('receipt-lines'),
      subtotal: document.getElementById('receipt-subtotal'),
      tax:      document.getElementById('receipt-tax'),
      total:    document.getElementById('receipt-total'),
      clock:    document.getElementById('receipt-clock'),
    };
    document.getElementById('void-btn').onclick = voidLast;
    document.getElementById('clear-btn').onclick = clearAll;
    onChangeCb = opts && opts.onChange;
  }

  function start(difficultyConfig) {
    diff = difficultyConfig;
    showIcons = (difficultyConfig.label === 'Basic');
    cart = [];
    pending = null;
    activeCat = D.CATEGORIES[0].id;
    activeSub = D.CATEGORIES[0].subs[0].id;
    renderCats();
    renderSubs();
    renderGrid();
    el.modifier.innerHTML = '';
    renderReceipt();
    updateClock();
  }

  function getCat(id) { return D.CATEGORIES.find(function (c) { return c.id === id; }); }
  function getSub(cat, id) { return cat.subs.find(function (s) { return s.id === id; }); }

  function updateClock() {
    const t = new Date();
    el.clock.textContent = t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function renderCats() {
    el.cats.innerHTML = '';
    D.CATEGORIES.forEach(function (cat) {
      const b = document.createElement('button');
      b.className = 'pos-cat' + (cat.id === activeCat ? ' active' : '');
      b.innerHTML = '<span class="cat-ic">' + cat.icon + '</span><span>' + cat.label + '</span>';
      b.onclick = function () {
        activeCat = cat.id;
        activeSub = cat.subs[0].id;
        pending = null; el.modifier.innerHTML = '';
        renderCats(); renderSubs(); renderGrid();
      };
      el.cats.appendChild(b);
    });
  }

  function renderSubs() {
    el.subs.innerHTML = '';
    const cat = getCat(activeCat);
    cat.subs.forEach(function (sub) {
      const b = document.createElement('button');
      b.className = 'pos-sub' + (sub.id === activeSub ? ' active' : '');
      b.textContent = sub.label;
      b.onclick = function () {
        activeSub = sub.id;
        pending = null; el.modifier.innerHTML = '';
        renderSubs(); renderGrid();
      };
      el.subs.appendChild(b);
    });
  }

  function renderGrid() {
    el.grid.innerHTML = '';
    const cat = getCat(activeCat);
    const sub = getSub(cat, activeSub);
    sub.items.forEach(function (item, idx) {
      const b = document.createElement('button');
      b.className = 'pos-item pos-c' + (idx % 6) + (showIcons ? '' : ' no-ic');
      b.innerHTML = (showIcons ? '<span class="ic">' + (item.icon || '') + '</span>' : '') +
                    '<span class="nm">' + item.name + '</span>' +
                    '<span class="pr">' + U.money(item.price) + (item.sized ? '+' : '') + '</span>';
      b.onclick = function () { onItemClick(item); };
      el.grid.appendChild(b);
    });
  }

  function onItemClick(item) {
    const needsSize = item.sized;
    const usableMods = diff.allowMods ? (item.mods || []) : [];
    if (!needsSize && usableMods.length === 0) {
      addLine({ itemId: item.id, mods: {} });
      return;
    }
    openModifier(item, needsSize, usableMods);
  }

  function openModifier(item, needsSize, usableMods) {
    pending = { itemId: item.id, size: needsSize ? 'MD' : null, mods: {} };
    renderModifier(item, needsSize, usableMods);
  }

  function renderModifier(item, needsSize, usableMods) {
    const wrap = document.createElement('div');
    wrap.className = 'mod-card';
    wrap.innerHTML = '<h4>' + (showIcons ? (item.icon || '') + ' ' : '') + item.name + '</h4>' +
                     '<div class="msub">Configure, then press Add to ring it in.</div>';

    if (needsSize) {
      const g = document.createElement('div'); g.className = 'mod-group';
      g.innerHTML = '<span class="lbl">Size</span>';
      const row = document.createElement('div'); row.className = 'chip-row';
      D.SIZES.forEach(function (sz) {
        const c = document.createElement('button');
        c.className = 'chip' + (pending.size === sz.id ? ' on' : '');
        c.textContent = sz.label;
        c.onclick = function () { pending.size = sz.id; renderModifier(item, needsSize, usableMods); };
        row.appendChild(c);
      });
      g.appendChild(row); wrap.appendChild(g);
    }

    usableMods.forEach(function (modId) {
      const def = D.MODS[modId];
      const g = document.createElement('div'); g.className = 'mod-group';
      g.innerHTML = '<span class="lbl">' + def.label + '</span>';
      const row = document.createElement('div'); row.className = 'chip-row';

      if (def.type === 'counter') {
        for (let n = 0; n <= def.max; n++) {
          (function (val) {
            const c = document.createElement('button');
            const cur = pending.mods[modId] || 0;
            c.className = 'chip' + (cur === val ? ' on' : '');
            c.textContent = val;
            c.onclick = function () {
              if (val === 0) delete pending.mods[modId]; else pending.mods[modId] = val;
              renderModifier(item, needsSize, usableMods);
            };
            row.appendChild(c);
          })(n);
        }
      } else {
        def.options.forEach(function (opt) {
          const c = document.createElement('button');
          const cur = pending.mods[modId] || C.DEFAULTS[modId];
          c.className = 'chip' + (cur === opt ? ' on' : '');
          c.textContent = opt;
          c.onclick = function () {
            if (opt === C.DEFAULTS[modId]) delete pending.mods[modId]; else pending.mods[modId] = opt;
            renderModifier(item, needsSize, usableMods);
          };
          row.appendChild(c);
        });
      }
      g.appendChild(row); wrap.appendChild(g);
    });

    const act = document.createElement('div'); act.className = 'mod-actions';
    const cancel = document.createElement('button'); cancel.className = 'ghost-btn'; cancel.textContent = 'Cancel';
    cancel.onclick = function () { pending = null; el.modifier.innerHTML = ''; };
    const add = document.createElement('button'); add.className = 'primary-btn'; add.textContent = 'Add to order';
    add.onclick = function () {
      addLine({ itemId: pending.itemId, size: pending.size, mods: Object.assign({}, pending.mods) });
      pending = null; el.modifier.innerHTML = '';
    };
    act.appendChild(cancel); act.appendChild(add); wrap.appendChild(act);

    el.modifier.innerHTML = '';
    el.modifier.appendChild(wrap);
    if (typeof el.modifier.scrollIntoView === 'function') {
      el.modifier.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function addLine(line) {
    cart.push(line);
    renderReceipt();
    if (onChangeCb) onChangeCb();
  }

  function voidLast() {
    if (cart.length) { cart.pop(); renderReceipt(); if (onChangeCb) onChangeCb(); }
  }

  function clearAll() {
    cart = []; renderReceipt(); if (onChangeCb) onChangeCb();
  }

  function getTotals() {
    let subtotal = 0;
    cart.forEach(function (l) { subtotal += C.priceLine(l); });
    subtotal = Math.round(subtotal * 100) / 100;
    const tax = Math.round(subtotal * D.TAX_RATE * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;
    return { subtotal: subtotal, tax: tax, total: total };
  }

  function renderReceipt() {
    el.lines.innerHTML = '';
    if (!cart.length) {
      const li = document.createElement('li'); li.className = 'receipt-empty';
      li.textContent = 'No items rung in yet.';
      el.lines.appendChild(li);
    } else {
      cart.forEach(function (line) {
        const d = C.describeLine(line);
        const li = document.createElement('li');
        const price = C.priceLine(line);
        let html = '<div class="rl-top"><span>' + d.head + '</span><span>' + U.money(price) + '</span></div>';
        if (d.mods.length) html += '<div class="rl-mods">&#8627; ' + d.mods.join(', ') + '</div>';
        li.innerHTML = html;
        el.lines.appendChild(li);
      });
    }
    const t = getTotals();
    el.subtotal.textContent = U.money(t.subtotal);
    el.tax.textContent = U.money(t.tax);
    el.total.textContent = U.money(t.total);
  }

  function getCart() { return cart.slice(); }
  function isEmpty() { return cart.length === 0; }

  return {
    init: init, start: start, getCart: getCart, getTotals: getTotals,
    isEmpty: isEmpty, clearAll: clearAll, updateClock: updateClock,
  };
})();
