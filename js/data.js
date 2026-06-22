/* =========================================================
   data.js - Menu, modifiers, denominations, difficulty config
   Two-level menu: CATEGORIES (top bar) -> subs (right sidebar) -> items.
   Original game data inspired by a real QSR menu. Branding: "Tom Burtons".
   ========================================================= */
window.DATA = (function () {

  const SIZES = [
    { id: 'XS', label: 'Extra Small', delta: -0.20 },
    { id: 'SM', label: 'Small',  delta: 0.00 },
    { id: 'MD', label: 'Medium', delta: 0.40 },
    { id: 'LG', label: 'Large',  delta: 0.75 },
    { id: 'XL', label: 'X-Large',delta: 1.05 },
  ];

  const MODS = {
    cream:   { id: 'cream',   label: 'Cream',     type: 'counter', max: 5, price: 0 },
    milkmod: { id: 'milkmod', label: 'Milk (splashes)', type: 'counter', max: 5, price: 0 },
    sugar:   { id: 'sugar',   label: 'Sugar',     type: 'counter', max: 5, price: 0 },
    sweet:   { id: 'sweet',   label: 'Sweetener', type: 'counter', max: 4, price: 0 },
    milk:    { id: 'milk',    label: 'Milk type', type: 'single',  price: 0,
               options: ['Whole', 'Skim', '2%', 'Oat (+0.70)', 'Almond (+0.70)'] },
    shot:    { id: 'shot',    label: 'Espresso shot', type: 'counter', max: 3, price: 0.85 },
    flavour: { id: 'flavour', label: 'Flavour shot', type: 'single', price: 0.60,
               options: ['None', 'Vanilla', 'Caramel', 'Hazelnut', 'Mocha'] },
    temp:    { id: 'temp',    label: 'Temperature', type: 'single', price: 0,
               options: ['Hot', 'Extra hot'] },
    whip:    { id: 'whip',    label: 'Whipped topping', type: 'single', price: 0, options: ['With whip', 'No whip'] },
    toasted: { id: 'toasted', label: 'Toasted',   type: 'single', price: 0, options: ['Toasted', 'Not toasted'] },
    toastlevel:{ id: 'toastlevel', label: 'Toasting', type: 'single', price: 0, options: ['Not toasted', 'Toasted', 'Double toasted', 'Triple toasted'] },
    spread:  { id: 'spread',  label: 'Spread',    type: 'single', price: 0,
               options: ['Butter', 'Plain cream cheese', 'Herb & garlic CC', 'Strawberry CC', 'Margarine', 'No spread'] },
    cheese:  { id: 'cheese',  label: 'Cheese',    type: 'single', price: 0, options: ['With cheese', 'No cheese'] },
    addbacon:{ id: 'addbacon',label: 'Add bacon', type: 'single', price: 1.20, options: ['No bacon', 'Add bacon'] },
    egg:     { id: 'egg',     label: 'Egg style', type: 'single', price: 0, options: ['Folded egg', 'Egg white'] },
    sauce:   { id: 'sauce',   label: 'Sauce',     type: 'single', price: 0,
               options: ['Chipotle', 'Garlic aioli', 'Ranch', 'Honey mustard', 'No sauce'] },
    combo:   { id: 'combo',   label: 'Make it a combo', type: 'single', price: 3.20,
               options: ['No combo', 'Combo (hash brown + coffee)'] },
  };

  // helper to make an item
  function I(id, name, price, opts) {
    opts = opts || {};
    return { id: id, name: name, price: price, sized: !!opts.sized, mods: opts.mods || [], icon: opts.icon || '' };
  }

  const coffeeMods  = ['cream', 'milkmod', 'sugar', 'sweet', 'milk', 'temp'];
  const espMods     = ['milk', 'shot', 'flavour', 'temp', 'whip'];
  const teaMods     = ['milkmod', 'sugar', 'sweet'];
  const icedMods    = ['cream', 'sugar', 'milk', 'flavour', 'whip'];
  const sandMods    = ['toasted', 'cheese', 'addbacon', 'egg', 'combo'];
  const wrapMods    = ['cheese', 'sauce', 'combo'];
  const lunchMods   = ['toasted', 'cheese', 'sauce', 'combo'];
  const icedEspMods = ['milk', 'shot', 'flavour', 'whip'];
  const bagelMods   = ['toastlevel', 'spread'];

  const CATEGORIES = [
    /* =================== SIDES (baked goods etc.) =================== */
    {
      id: 'sides', label: 'Sides', icon: '🍩', simple: true, subs: [
        { id: 'donuts', label: 'Donuts', items: [
          I('dn_honeydip','Honey Dip Donut',1.39,{icon:'🍩'}),
          I('dn_chocdip','Chocolate Dip Donut',1.39,{icon:'🍩'}),
          I('dn_boston','Boston Cream Donut',1.49,{icon:'🍩'}),
          I('dn_canmaple','Canadian Maple Donut',1.49,{icon:'🍁'}),
          I('dn_maple','Maple Dip Donut',1.39,{icon:'🍩'}),
          I('dn_vanilla','Vanilla Dip Donut',1.39,{icon:'🍩'}),
          I('dn_sourcream','Sour Cream Glazed',1.39,{icon:'🍩'}),
          I('dn_oldfash','Old Fashion Plain',1.29,{icon:'🍩'}),
          I('dn_dutchie','Dutchie',1.39,{icon:'🟫'}),
          I('dn_fritter','Apple Fritter',1.69,{icon:'🍎'}),
          I('dn_cruller','Honey Cruller',1.49,{icon:'🍥'}),
          I('dn_walnut','Walnut Crunch',1.59,{icon:'🌰'}),
          I('dn_strawberry','Strawberry Vanilla',1.49,{icon:'🍓'}),
          I('dn_blueberry','Blueberry Fritter',1.69,{icon:'🫐'}),
        ]},
        { id: 'bits', label: 'Tom Bits', items: [
          I('tb_single','Single Tom Bit',0.35,{icon:'🟤'}),
          I('tb_10','10 Tom Bits',2.99,{icon:'🟤'}),
          I('tb_20','20 Tom Bits',4.99,{icon:'🟤'}),
          I('tb_40','40 Tom Bits',8.99,{icon:'🟤'}),
        ]},
        { id: 'muffins', label: 'Muffins', items: [
          I('mf_chocchip','Chocolate Chip Muffin',1.79,{icon:'🧁'}),
          I('mf_blueberry','Blueberry Muffin',1.79,{icon:'🫐'}),
          I('mf_fruitexp','Fruit Explosion Muffin',1.79,{icon:'🧁'}),
          I('mf_carrot','Carrot Walnut Muffin',1.79,{icon:'🥕'}),
          I('mf_banana','Banana Nut Muffin',1.79,{icon:'🍌'}),
          I('mf_wgblue','Whole Grain Blueberry',1.89,{icon:'🫐'}),
        ]},
        { id: 'cookies', label: 'Cookies', items: [
          I('ck_chocchunk','Chocolate Chunk Cookie',1.29,{icon:'🍪'}),
          I('ck_oatraisin','Oatmeal Raisin Cookie',1.29,{icon:'🍪'}),
          I('ck_peanut','Peanut Butter Cookie',1.29,{icon:'🍪'}),
          I('ck_double','Double Chocolate Cookie',1.29,{icon:'🍪'}),
          I('ck_reese','Mini Reese Cookie',1.39,{icon:'🍪'}),
          I('ck_smile','Smile Cookie',1.49,{icon:'🙂'}),
          I('ck_halfdoz','Asrt 1/2 Doz Cookies',6.49,{icon:'🍪'}),
          I('ps_oatcake','Oatcake',1.59,{icon:'🍪'}),
          I('ps_ginger','Gingerbread Cookie',1.49,{icon:'🫚'}),
          I('ps_gingerdec','Gingerbread Decorated',1.99,{icon:'🎄'}),
        ]},
        { id: 'pastry', label: 'Pastries', items: [
          I('ps_croplain','Plain Croissant',1.99,{mods:['toasted','spread'],icon:'🥐'}),
          I('ps_crocheese','Cheese Croissant',2.19,{mods:['toasted'],icon:'🥐'}),
          I('ps_crochoc','Chocolate Croissant',2.29,{mods:['toasted'],icon:'🥐'}),
          I('ps_danish','Danish',1.89,{icon:'🥮'}),
          I('ps_tart','Pecan Butter Tart',1.99,{icon:'🥧'}),
        ]},
      ],
    },

    /* =================== BEVERAGES =================== */
    {
      id: 'bev', label: 'Beverages', icon: '☕', simple: true, subs: [
        { id: 'hot', label: 'Hot', items: [
          I('bh_orig','Original Blend Coffee',1.85,{sized:true,mods:coffeeMods,icon:'☕'}),
          I('bh_dark','Dark Roast Coffee',1.95,{sized:true,mods:coffeeMods,icon:'☕'}),
          I('bh_decaf','Decaf Coffee',1.95,{sized:true,mods:coffeeMods,icon:'🌙'}),
          I('bh_steep','Steeped Tea',1.75,{sized:true,mods:teaMods,icon:'🍵'}),
          I('bh_special','Specialty Tea',2.10,{sized:true,mods:teaMods,icon:'🌿'}),
          I('bh_londonfog','London Fog',3.15,{sized:true,mods:['flavour','milk'],icon:'🌫️'}),
          I('bh_hotchoc','Hot Chocolate',2.55,{sized:true,mods:['flavour','whip'],icon:'🍫'}),
          I('bh_whitehot','White Hot Chocolate',2.65,{sized:true,mods:['whip'],icon:'🤍'}),
          I('bh_frenchv','French Vanilla',2.65,{sized:true,mods:['flavour'],icon:'🥛'}),
          I('bh_toffee','English Toffee',2.65,{sized:true,mods:['flavour'],icon:'🍮'}),
          I('bh_latte','Latte',3.45,{sized:true,mods:espMods,icon:'🥛'}),
          I('bh_vanlatte','Vanilla Latte',3.85,{sized:true,mods:espMods,icon:'🥛'}),
          I('bh_carlatte','Caramel Latte',3.85,{sized:true,mods:espMods,icon:'🥛'}),
          I('bh_mocha','Mocha Latte',3.95,{sized:true,mods:espMods,icon:'🍫'}),
          I('bh_capp','Cappuccino',3.45,{sized:true,mods:espMods,icon:'☕'}),
          I('bh_amer','Americano',2.75,{sized:true,mods:['shot','sugar','temp'],icon:'☕'}),
          I('bh_espresso','Espresso Shot',2.10,{mods:['shot'],icon:'⚫'}),
          I('bh_macchiato','Macchiato',3.25,{sized:true,mods:espMods,icon:'☕'}),
        ]},
        { id: 'iced', label: 'Iced', items: [
          I('bi_icedcoff','Iced Coffee',2.45,{sized:true,mods:icedMods,icon:'🧊'}),
          I('bi_frozencapp','Frozen Capp',3.25,{sized:true,mods:['flavour','whip'],icon:'🌀'}),
          I('bi_frozencappsup','Frozen Capp Supreme',3.85,{sized:true,mods:['flavour','whip'],icon:'🌀'}),
          I('bi_icedlatte','Iced Latte',3.65,{sized:true,mods:icedEspMods,icon:'🥤'}),
          I('bi_icedcap','Iced Capp',3.25,{sized:true,mods:['flavour','whip'],icon:'🧋'}),
          I('bi_icedamer','Iced Americano',2.95,{sized:true,mods:['shot','sugar'],icon:'🧊'}),
          I('bi_icedtea','Iced Tea',1.95,{sized:true,mods:[],icon:'🧊'}),
          I('bi_icedlemon','Iced Lemonade',2.45,{sized:true,mods:[],icon:'🍋'}),
          I('bi_quencher','Fruit Quencher',2.65,{sized:true,mods:[],icon:'🥤'}),
        ]},
        { id: 'cold', label: 'Cold', items: [
          I('bc_coldbrew','Cold Brew',3.15,{sized:true,mods:['milk','flavour'],icon:'🧊'}),
          I('bc_nitro','Nitro Cold Brew',3.65,{sized:true,mods:['flavour'],icon:'🖤'}),
          I('bc_frozenlemon','Frozen Lemonade',3.25,{sized:true,mods:[],icon:'🍋'}),
          I('bc_frozenhotchoc','Frozen Hot Chocolate',3.45,{sized:true,mods:['whip'],icon:'🥶'}),
          I('bc_water','Bottled Water',1.45,{mods:[],icon:'💧'}),
          I('bc_oj','Orange Juice',2.05,{mods:[],icon:'🧃'}),
          I('bc_apple','Apple Juice',1.95,{mods:[],icon:'🧃'}),
          I('bc_choc','Chocolate Milk',1.95,{mods:[],icon:'🥛'}),
          I('bc_milk','Milk',1.65,{mods:[],icon:'🥛'}),
          I('bc_pop','Soft Drink',1.65,{sized:true,mods:[],icon:'🥤'}),
          I('bc_sparkling','Sparkling Water',1.85,{mods:[],icon:'💦'}),
        ]},
      ],
    },

    /* =================== BREAKFAST =================== */
    {
      id: 'breakfast', label: 'Breakfast', icon: '🍳', subs: [
        { id: 'bfsand', label: 'Sandwiches', items: [
          I('bf_bacon','Bacon Breakfast Sandwich',3.99,{mods:sandMods,icon:'🥪'}),
          I('bf_sausage','Sausage Breakfast Sandwich',3.99,{mods:sandMods,icon:'🥪'}),
          I('bf_eggcheese','Egg & Cheese Sandwich',3.49,{mods:sandMods,icon:'🥪'}),
          I('bf_croissant','Croissant Breakfast Sandwich',4.49,{mods:sandMods,icon:'🥐'}),
          I('bf_dblbacon','Double Stacked Bacon',5.49,{mods:sandMods,icon:'🥪'}),
          I('bf_dblsausage','Double Stacked Sausage',5.49,{mods:sandMods,icon:'🥪'}),
          I('bf_belt','B.E.L.T. Bagel',4.49,{mods:['toasted','cheese','addbacon','combo'],icon:'🥯'}),
        ]},
        { id: 'bfwrap', label: 'Wraps', items: [
          I('bf_baconwrap','Bacon Farmer Wrap',4.29,{mods:wrapMods,icon:'🌯'}),
          I('bf_sausagewrap','Sausage Farmer Wrap',4.29,{mods:wrapMods,icon:'🌯'}),
          I('bf_loadedwrap','Loaded Breakfast Wrap',5.29,{mods:wrapMods,icon:'🌯'}),
        ]},
        { id: 'bfside', label: 'Sides', items: [
          I('bf_hash','Hash Brown',1.39,{icon:'🥔'}),
          I('bf_oatmeal','Oatmeal',2.99,{icon:'🥣'}),
          I('bf_yogurt','Greek Yogurt & Berries',3.49,{icon:'🫐'}),
        ]},
      ],
    },

    /* =================== LUNCH =================== */
    {
      id: 'lunch', label: 'Lunch', icon: '🥪', subs: [
        { id: 'lsand', label: 'Sandwiches', items: [
          I('ln_turkeyclub','Turkey Bacon Club',6.49,{mods:lunchMods,icon:'🥪'}),
          I('ln_blt','BLT',5.29,{mods:lunchMods,icon:'🥓'}),
          I('ln_hamswiss','Ham & Swiss',5.99,{mods:lunchMods,icon:'🥪'}),
          I('ln_grilled','Grilled Cheese',3.79,{mods:['toasted','addbacon','combo'],icon:'🧀'}),
          I('ln_panini','Chicken Panini',6.49,{mods:lunchMods,icon:'🥖'}),
        ]},
        { id: 'lwrap', label: 'Wraps & Bowls', items: [
          I('ln_crispywrap','Crispy Chicken Wrap',5.49,{mods:wrapMods,icon:'🌯'}),
          I('ln_grillwrap','Grilled Chicken Wrap',5.49,{mods:wrapMods,icon:'🌯'}),
          I('ln_chipotle','Chipotle Chicken Wrap',5.99,{mods:wrapMods,icon:'🌶️'}),
          I('ln_habanero','Habanero Chicken Wrap',5.99,{mods:wrapMods,icon:'🔥'}),
          I('ln_chknbowl','Chicken Loaded Bowl',6.99,{mods:['sauce'],icon:'🥗'}),
        ]},
        { id: 'soup', label: 'Soup & Chili', items: [
          I('ln_chili','Chili',3.99,{mods:['cheese'],icon:'🌶️'}),
          I('ln_chknnoodle','Chicken Noodle Soup',3.49,{icon:'🍲'}),
          I('ln_broccoli','Cream of Broccoli Soup',3.49,{icon:'🥦'}),
          I('ln_veg','Vegetable Soup',3.49,{icon:'🥕'}),
          I('ln_potato','Potato Bacon Soup',3.79,{icon:'🥔'}),
        ]},
      ],
    },

    /* =================== BAGELS =================== */
    {
      id: 'bagels', label: 'Bagels', icon: '🥯', subs: [
        { id: 'bagel', label: 'Bagels', items: [
          I('bg_plain','Plain Bagel',1.59,{mods:bagelMods,icon:'🥯'}),
          I('bg_sesame','Sesame Bagel',1.59,{mods:bagelMods,icon:'🥯'}),
          I('bg_everything','Everything Bagel',1.59,{mods:bagelMods,icon:'🥯'}),
          I('bg_wheat','Whole Wheat Bagel',1.59,{mods:bagelMods,icon:'🥯'}),
          I('bg_cheese','Cheese Bagel',1.79,{mods:bagelMods,icon:'🧀'}),
          I('bg_cinraisin','Cinnamon Raisin Bagel',1.69,{mods:bagelMods,icon:'🥯'}),
          I('bg_12grain','12 Grain Bagel',1.69,{mods:bagelMods,icon:'🌾'}),
          I('bg_pretzel','Pretzel Bagel',1.99,{mods:bagelMods,icon:'🥨'}),
        ]},
        { id: 'spreads', label: 'Spreads', items: [
          I('sp_butter','Butter',0.40,{icon:'🧈'}),
          I('sp_margarine','Margarine',0.40,{icon:'🧈'}),
          I('sp_plaincc','Plain Cream Cheese',0.79,{icon:'🧀'}),
          I('sp_herbcc','Herb & Garlic Cream Cheese',0.79,{icon:'🧄'}),
          I('sp_strawcc','Strawberry Cream Cheese',0.79,{icon:'🍓'}),
        ]},
      ],
    },

    /* =================== KIDS =================== */
    {
      id: 'kids', label: 'Kids', icon: '🧒', subs: [
        { id: 'kidfood', label: 'Snacks', items: [
          I('kd_bits','Kids Tom Bits (5)',1.99,{icon:'🟤'}),
          I('kd_grilled','Kids Grilled Cheese',2.99,{icon:'🧀'}),
          I('kd_bagel','Kids Bagel',1.49,{mods:['toastlevel','spread'],icon:'🥯'}),
          I('kd_yogurt','Kids Yogurt',1.99,{icon:'🥄'}),
        ]},
        { id: 'kiddrink', label: 'Drinks', items: [
          I('kd_hotchoc','Kids Hot Chocolate',1.99,{sized:false,mods:['whip'],icon:'🍫'}),
          I('kd_apple','Kids Apple Juice',1.29,{icon:'🧃'}),
          I('kd_milk','Kids Milk',1.29,{icon:'🥛'}),
          I('kd_choc','Kids Chocolate Milk',1.49,{icon:'🥛'}),
        ]},
      ],
    },

    /* =================== RETAIL (not part of random orders) =================== */
    {
      id: 'retail', label: 'Retail', icon: '🛍️', orderable: false, subs: [
        { id: 'packaged', label: 'Packaged Coffee', items: [
          I('rt_bag300','Coffee Bag 300g',9.99,{icon:'☕'}),
          I('rt_bag930','Coffee Bag 930g',21.99,{icon:'☕'}),
          I('rt_can','Coffee Can',12.99,{icon:'🥫'}),
          I('rt_pods','Coffee Pods (12)',8.99,{icon:'⚫'}),
          I('rt_teabox','Tea Box (20)',5.99,{icon:'🍵'}),
        ]},
        { id: 'merch', label: 'Merchandise', items: [
          I('rt_travelmug','Travel Mug',14.99,{icon:'🥤'}),
          I('rt_ceramic','Ceramic Mug',9.99,{icon:'☕'}),
          I('rt_reusable','Reusable Cold Cup',7.99,{icon:'🥤'}),
          I('rt_tumbler','Stainless Tumbler',19.99,{icon:'🍶'}),
        ]},
        { id: 'cards', label: 'Gift Cards', items: [
          I('rt_gc10','Gift Card $10',10.00,{icon:'💳'}),
          I('rt_gc25','Gift Card $25',25.00,{icon:'💳'}),
          I('rt_gc50','Gift Card $50',50.00,{icon:'💳'}),
          I('rt_reload','Gift Card Reload',0.00,{icon:'💳'}),
        ]},
      ],
    },

    /* =================== OTHER =================== */
    {
      id: 'other', label: 'Other', icon: '⋯', orderable: false, subs: [
        { id: 'extras', label: 'Extras', items: [
          I('ot_extrashot','Extra Espresso Shot',0.85,{icon:'⚫'}),
          I('ot_extracheese','Extra Cheese',0.50,{icon:'🧀'}),
          I('ot_extrabacon','Extra Bacon',1.20,{icon:'🥓'}),
          I('ot_dispcup','Cup of Water',0.00,{icon:'💧'}),
          I('ot_napkins','Tray / Napkins',0.00,{icon:'🧻'}),
        ]},
        { id: 'charity', label: 'Charity', items: [
          I('ot_smileday','Smile Cookie Donation',1.00,{icon:'🙂'}),
          I('ot_camp','Camp Day Donation',2.00,{icon:'⛺'}),
          I('ot_roundup','Round-Up Donation',0.25,{icon:'🪙'}),
        ]},
        { id: 'misc', label: 'Misc', items: [
          I('ot_open','Open Item',0.00,{icon:'📝'}),
          I('ot_refund','Refund Item',0.00,{icon:'↩️'}),
        ]},
      ],
    },
  ];

  // Flatten item index: id -> {cat, sub, ...item}
  const ITEM_INDEX = {};
  CATEGORIES.forEach(function (cat) {
    cat.subs.forEach(function (sub) {
      sub.items.forEach(function (it) {
        ITEM_INDEX[it.id] = Object.assign({ cat: cat.id, sub: sub.id }, it);
      });
    });
  });

  const DENOMS = {
    bills: [
      { id: 'b50', label: '$50', value: 50.00 },
      { id: 'b20', label: '$20', value: 20.00 },
      { id: 'b10', label: '$10', value: 10.00 },
      { id: 'b5',  label: '$5',  value: 5.00  },
    ],
    coins: [
      { id: 'c2',   label: '$2',  value: 2.00 },
      { id: 'c1',   label: '$1',  value: 1.00 },
      { id: 'q',    label: '25c', value: 0.25 },
      { id: 'd',    label: '10c', value: 0.10 },
      { id: 'n',    label: '5c',  value: 0.05 },
    ],
  };

  const TAX_RATE = 0.13;

  const DIFFICULTY = {
    basic:  { label: 'Basic',  allowMods: false, itemsMin: 1, itemsMax: 2, timer: null, cashRoundBill: true,  tipChance: 0.15, pool: 'simple' },
    expert: { label: 'Expert', allowMods: true,  itemsMin: 1, itemsMax: 3, timer: 55,   cashRoundBill: false, tipChance: 0.30, pool: 'all' },
    master: { label: 'Master', allowMods: true,  itemsMin: 2, itemsMax: 5, timer: 42,   cashRoundBill: false, tipChance: 0.45, pool: 'all' },
  };

  const STANDARD_DAYS = 7;
  function customersForDay(day) { return 4 + Math.round(day * 1.6); }

  const ENDLESS = { baseTimer: 50, minTimer: 20, timerStepEvery: 4, timerStep: 2, maxStrikes: 3 };

  const FIRST_NAMES = ['Dana','Marcus','Priya','Liam','Sofia','Wei','Aisha','Tom','Grace','Diego',
    'Nadia','Omar','Chloe','Ravi','Maya','Jack','Lena','Carlos','Fatima','Noah','Ivy','Sam','Hana','Leo'];
  const MOODS = [
    'Friendly and patient.', 'In a bit of a hurry.', 'Scrolling their phone.',
    'Very particular about the order.', 'Cheerful regular.', 'Tired, pre-coffee.',
    'Chatty this morning.', 'Counting exact change.',
  ];
  const DAY_FLAVOR = [
    'Morning rush is light. Ease into it.',
    'Word is the muffins are fresh today.',
    'Bus just dropped off a crowd nearby.',
    'Half-day at the school down the road - expect families.',
    'Cold snap outside. People want it hot.',
    'Payday Friday. Big orders incoming.',
    'Weekend regulars and one very long lineup.',
  ];
  const ESSENTIALS = ['Rent','Groceries','Phone bill','Bus pass','Hydro bill','Internet','Student loan','Coffee (ironic)','Laundry','Streaming'];

  return {
    SIZES, MODS, CATEGORIES, ITEM_INDEX, DENOMS, TAX_RATE, DIFFICULTY,
    STANDARD_DAYS, customersForDay, ENDLESS,
    FIRST_NAMES, MOODS, DAY_FLAVOR, ESSENTIALS,
  };
})();
