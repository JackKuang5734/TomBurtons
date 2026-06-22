/* =========================================================
   customers.js - order generation, pricing, matching, speech
   ========================================================= */
window.UTIL = {
  randInt: function (min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
  choice: function (arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle: function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  },
  money: function (n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); },
  roundCash: function (n) { return Math.round(n * 20) / 20; },
};

window.CUSTOMERS = (function () {
  const D = window.DATA, U = window.UTIL;

  const DEFAULTS = {
    cream: 0, milkmod: 0, sugar: 0, sweet: 0, milk: 'Whole', shot: 0,
    flavour: 'None', temp: 'Hot', whip: 'With whip', toasted: 'Toasted',
    spread: 'No spread', cheese: 'With cheese', addbacon: 'No bacon', toastlevel: 'Toasted',
    egg: 'Folded egg', sauce: 'No sauce', combo: 'No combo',
  };

  function modPrice(modId, value) {
    switch (modId) {
      case 'shot':     return 0.85 * Number(value);
      case 'flavour':  return value && value !== 'None' ? 0.60 : 0;
      case 'milk':     return /\+0\.70/.test(value) ? 0.70 : 0;
      case 'addbacon': return value === 'Add bacon' ? 1.20 : 0;
      case 'combo':    return /Combo/.test(value) ? 3.20 : 0;
      default:         return 0;
    }
  }

  function priceLine(line) {
    const it = D.ITEM_INDEX[line.itemId];
    let p = it.price;
    if (it.sized && line.size) {
      const s = D.SIZES.find(function (s) { return s.id === line.size; });
      if (s) p += s.delta;
    }
    const mods = line.mods || {};
    Object.keys(mods).forEach(function (k) { p += modPrice(k, mods[k]); });
    return Math.round(p * 100) / 100;
  }

  function lineSignature(line) {
    const it = D.ITEM_INDEX[line.itemId];
    const parts = [line.itemId];
    if (it.sized) parts.push('sz:' + (line.size || 'MD'));
    const mods = line.mods || {};
    const keys = Object.keys(mods).filter(function (k) {
      return String(mods[k]) !== String(DEFAULTS[k]) && !(DEFAULTS[k] === 0 && Number(mods[k]) === 0);
    });
    keys.sort();
    keys.forEach(function (k) { parts.push(k + '=' + mods[k]); });
    return parts.join('|');
  }

  function describeLine(line) {
    const it = D.ITEM_INDEX[line.itemId];
    let head = it.name;
    if (it.sized && line.size) {
      const s = D.SIZES.find(function (s) { return s.id === line.size; });
      head = s.label + ' ' + it.name;
    }
    const t = [];
    const m = line.mods || {};
    if (m.cream) t.push(m.cream + ' cream');
    if (m.milkmod) t.push(m.milkmod + ' milk');
    if (m.sugar) t.push(m.sugar + ' sugar');
    if (m.sweet) t.push(m.sweet + ' sweetener');
    if (m.milk && m.milk !== 'Whole') t.push(m.milk.replace(/ \(\+0\.70\)/, '') + ' milk');
    if (m.shot) t.push(m.shot + ' extra shot' + (m.shot > 1 ? 's' : ''));
    if (m.flavour && m.flavour !== 'None') t.push(m.flavour + ' flavour');
    if (m.whip && m.whip !== 'With whip') t.push('no whip');
    if (m.temp && m.temp !== 'Hot') t.push(m.temp.toLowerCase());
    if (m.toasted && m.toasted !== 'Toasted') t.push('not toasted');
    if (m.toastlevel && m.toastlevel !== 'Toasted') t.push(m.toastlevel.toLowerCase());
    if (m.spread && m.spread !== 'No spread') t.push(m.spread.toLowerCase());
    if (m.cheese && m.cheese !== 'With cheese') t.push('no cheese');
    if (m.addbacon === 'Add bacon') t.push('add bacon');
    if (m.egg && m.egg !== 'Folded egg') t.push(m.egg.toLowerCase());
    if (m.sauce && m.sauce !== 'No sauce') t.push(m.sauce.toLowerCase());
    if (m.combo && /Combo/.test(m.combo)) t.push('as a combo');
    return { head: head, mods: t };
  }

  /* ---------- natural-language speech ---------- */
  const SIZE_WORDS = { XS: 'extra small', SM: 'small', MD: 'medium', LG: 'large', XL: 'extra large' };
  const BREW_SHORT = { bh_orig: 'coffee', bh_dark: 'dark roast', bh_decaf: 'decaf coffee' };

  function naturalList(arr) {
    if (arr.length === 0) return '';
    if (arr.length === 1) return arr[0];
    if (arr.length === 2) return arr[0] + ' and ' + arr[1];
    return arr.slice(0, -1).join(', ') + ', and ' + arr[arr.length - 1];
  }

  function articleFor(phrase) {
    return /^[aeiou]/i.test(phrase) ? 'an' : 'a';
  }

  function speechFragment(line) {
    const it = D.ITEM_INDEX[line.itemId];
    const m = line.mods || {};
    let base = BREW_SHORT[line.itemId] || it.name.toLowerCase();

    let modList = describeLine(line).mods.slice();

    // Tim-style coffee lingo for brewed coffee with equal cream & sugar
    let lingo = null;
    if (BREW_SHORT[line.itemId] && m.cream && m.sugar && m.cream === m.sugar) {
      if (m.cream === 1) lingo = 'regular';
      else if (m.cream === 2) lingo = 'double-double';
      else if (m.cream === 3) lingo = 'triple-triple';
    }
    if (lingo) {
      modList = modList.filter(function (x) { return !/\d+ cream$/.test(x) && !/\d+ sugar$/.test(x); });
    }

    const withList = [], plainList = [];
    modList.forEach(function (raw) {
      const x = raw.toLowerCase();
      if (/^no /.test(x) || /^not /.test(x) || /toasted$/.test(x) || x === 'extra hot' || x === 'as a combo') plainList.push(x);
      else withList.push(x);
    });
    if (lingo) plainList.unshift(lingo);

    let core = base;
    if (it.sized && line.size) core = SIZE_WORDS[line.size] + ' ' + base;

    let clause = '';
    if (withList.length) clause += ' with ' + naturalList(withList);
    if (plainList.length) clause += ', ' + naturalList(plainList);

    return articleFor(core) + ' ' + core + clause;
  }

  const OPENERS = [
    'hi there, can I get {x}', 'morning! can I grab {x}', 'hey, I will have {x}',
    'hello, could I please get {x}', 'yeah, lemme get {x}', 'hi, can I do {x}',
    'good morning, I will take {x}', 'can I get {x}', 'hiya, I would like {x}',
  ];
  const TAILS = ['.', ', please.', '. Thanks!', '. That is it, thanks.', ' please.'];
  const LAST_BREAKS = ['Oh, and ', 'Also, ', 'And ', 'Oh I will also take '];

  function speechForOrder(lines) {
    if (!lines.length) return '';
    const frags = lines.map(speechFragment);
    let s = U.choice(OPENERS).replace('{x}', frags[0]);
    for (let i = 1; i < frags.length; i++) {
      const last = (i === frags.length - 1);
      if (last && frags.length > 1 && Math.random() < 0.4) {
        s += '. ' + U.choice(LAST_BREAKS) + frags[i];
      } else if (last) {
        s += U.choice([', and ', ' and ']) + frags[i];
      } else {
        s += ', ' + frags[i];
      }
    }
    s += U.choice(TAILS);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ---------- order build ---------- */
  function randomModValue(modId) {
    const def = D.MODS[modId];
    if (def.type === 'counter') return U.randInt(1, def.max);
    const opts = def.options.filter(function (o) { return o !== DEFAULTS[modId]; });
    return U.choice(opts);
  }

  function buildLine(item, diff) {
    const line = { itemId: item.id, mods: {} };
    if (item.sized) line.size = U.choice(D.SIZES).id;
    if (diff.allowMods && item.mods && item.mods.length) {
      const candidates = U.shuffle(item.mods);
      const maxMods = diff.label === 'Master' ? 3 : 2;
      let applied = 0;
      for (let i = 0; i < candidates.length; i++) {
        if (applied >= maxMods) break;
        const chance = diff.label === 'Master' ? 0.6 : 0.45;
        if (Math.random() < chance) { line.mods[candidates[i]] = randomModValue(candidates[i]); applied++; }
      }
    }
    return line;
  }

  function generateOrder(diffKey) {
    const diff = D.DIFFICULTY[diffKey];
    let pool = [];
    D.CATEGORIES.forEach(function (cat) {
      if (cat.orderable === false) return;
      if (diff.pool === 'simple' && !cat.simple) return;
      cat.subs.forEach(function (sub) { sub.items.forEach(function (it) { pool.push(it); }); });
    });

    // optional minigame requests (Expert / Master only)
    const requests = { rewards: false, loadAmount: null, loadOnly: false };
    if (diff.label !== 'Basic') {
      requests.rewards = Math.random() < 0.28;
      if (Math.random() < 0.16) requests.loadAmount = U.choice([5, 10, 20, 50, 100]);
      if (Math.random() < 0.08) { requests.loadOnly = true; requests.loadAmount = requests.loadAmount || U.choice([5, 10, 20, 50, 100]); }
    }

    let lines = [];
    if (!requests.loadOnly) {
      const count = U.randInt(diff.itemsMin, diff.itemsMax);
      for (let i = 0; i < count; i++) lines.push(buildLine(U.choice(pool), diff));
    }

    return {
      lines: lines,
      requests: requests,
      speech: (diffKey === 'master' && lines.length) ? speechForOrder(lines) : null,
      name: U.choice(D.FIRST_NAMES),
      mood: U.choice(D.MOODS),
      avatar: U.choice(['🙂','😀','🧑','👩','👨','🧓','👵','🧔','👱','🙋','🧑‍🦱','👩‍🦰']),
    };
  }

  // Weighted pick of a single bill >= due, so customers sometimes hand a 20/50/100.
  function pickBill(due, allowBig) {
    const opts = [{ v: 5, w: 30 }, { v: 10, w: 26 }, { v: 20, w: 22 }];
    if (allowBig) { opts.push({ v: 50, w: 14 }); opts.push({ v: 100, w: 8 }); }
    const usable = opts.filter(function (o) { return o.v >= due; });
    if (!usable.length) return Math.ceil(due / 50) * 50; // total exceeds biggest bill
    let tw = 0; usable.forEach(function (o) { tw += o.w; });
    let r = Math.random() * tw;
    for (let i = 0; i < usable.length; i++) { r -= usable[i].w; if (r <= 0) return usable[i].v; }
    return usable[usable.length - 1].v;
  }

  function decideTender(total, diff) {
    const method = Math.random() < 0.5 ? 'cash' : 'card';
    if (method === 'card') return { method: method, given: total, change: 0 };
    const due = U.roundCash(total);
    const allowBig = !diff.cashRoundBill; // Expert/Master see more big bills
    let given;
    const roll = Math.random();
    if (roll < 0.30) given = Math.ceil(due / 5) * 5;   // round up to next $5
    else if (roll < 0.48) given = Math.ceil(due);      // next whole dollar
    else given = pickBill(due, allowBig);              // hand over a single bill (20/50/100)
    if (given < due) given = Math.ceil(due / 5) * 5;
    const change = Math.round((given - due) * 100) / 100;
    return { method: method, given: given, change: change, due: due };
  }

  return {
    DEFAULTS: DEFAULTS, priceLine: priceLine, lineSignature: lineSignature,
    describeLine: describeLine, speechForOrder: speechForOrder, speechFragment: speechFragment,
    generateOrder: generateOrder, decideTender: decideTender, modPrice: modPrice,
  };
})();
