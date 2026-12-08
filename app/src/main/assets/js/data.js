// Zombie Nation - static game data (geography, weapons, passives, enemies, shop)
'use strict';
var ZN = window.ZN = window.ZN || {};

ZN.MAX_WAVES = 20;          // waves cap so late-game missions stay a sensible length
ZN.WAVE_DURATION = 40;      // seconds per wave
// Zombies Express: a replay mode for liberated counties (double horde, bosses arrive sooner)
// Boss Rush and Last Stand
ZN.MODES = { rushUnlock: 5, rushBosses: 5, rushReward: 60, standUnlock: 10, standReward: 25,
  hardcoreUnlock: 15, hardcoreDmg: 1.0, hardcoreWin: 2, hardcoreLoss: 0.5, rouletteLevel: 10, rouletteBonus: 1.5 };
ZN.EXPRESS = { unlockAt: 5, spawn: 2, cap: 1.6, waveTime: 0.55, bonus: 1.5, xp: 1.4, bossHp: 0.85 };
ZN.FIRST_WAVE_DURATION = 60;
ZN.THREAT_MISSIONS = 3;   // missions you have to defend a counter-attacked county

// ---------------------------------------------------------------------------
// Geography. Outlines are [lat, lon] approximations of the coastline.
// ---------------------------------------------------------------------------
ZN.OUTLINES = {
  gb: [
    [50.07,-5.70],[49.96,-5.20],[50.35,-4.15],[50.22,-3.64],[50.60,-3.40],[50.72,-2.93],
    [50.52,-2.45],[50.68,-1.95],[50.78,-1.30],[50.73,-0.78],[50.82,-0.14],[50.73,0.25],
    [50.91,0.97],[51.13,1.33],[51.38,1.44],[51.48,0.60],[51.53,0.70],[51.60,0.95],
    [51.95,1.28],[52.08,1.57],[52.48,1.76],[52.93,1.30],[52.95,0.50],[52.80,0.25],
    [53.15,0.35],[53.58,0.12],[54.12,-0.08],[54.48,-0.60],[54.68,-1.18],[54.90,-1.36],
    [55.77,-2.00],[55.90,-2.13],[56.00,-2.50],[56.00,-3.20],[56.28,-2.58],[56.45,-2.85],
    [56.70,-2.45],[57.15,-2.07],[57.50,-1.78],[57.69,-2.00],[57.67,-2.50],[57.72,-3.28],
    [57.50,-4.20],[57.85,-3.78],[58.44,-3.08],[58.64,-3.02],[58.60,-3.52],[58.62,-5.00],
    [57.90,-5.30],[57.30,-5.80],[57.00,-5.85],[56.73,-6.20],[56.40,-5.50],[55.30,-5.80],
    [55.85,-4.85],[55.45,-4.65],[55.24,-4.86],[54.64,-4.86],[54.85,-4.40],[54.80,-4.05],
    [54.95,-3.30],[54.65,-3.57],[54.50,-3.62],[54.10,-3.20],[54.07,-2.86],[53.82,-3.05],
    [53.65,-3.00],[53.40,-3.10],[53.35,-3.32],[53.33,-3.83],[53.42,-4.40],[53.30,-4.68],
    [52.78,-4.75],[52.88,-4.40],[52.72,-4.06],[52.42,-4.09],[52.10,-4.70],[51.88,-5.30],
    [51.70,-5.15],[51.67,-4.70],[51.57,-4.30],[51.62,-3.90],[51.48,-3.70],[51.45,-3.17],
    [51.55,-2.90],[51.65,-2.60],[51.48,-2.75],[51.35,-2.98],[51.21,-3.47],[51.23,-3.85],
    [51.02,-4.53],[50.83,-4.55],[50.55,-4.94],[50.42,-5.08],[50.21,-5.48]
  ],
  ni: [
    [54.85,-5.80],[54.70,-5.75],[54.50,-5.45],[54.25,-5.55],[54.20,-5.88],[54.05,-6.25],
    [54.10,-6.65],[54.25,-6.95],[54.20,-7.30],[54.12,-7.60],[54.30,-8.15],[54.47,-8.10],
    [54.60,-7.75],[54.80,-7.55],[55.05,-7.30],[55.20,-6.95],[55.21,-6.50],[55.24,-6.15],
    [55.10,-5.98]
  ]
};

// id, name, short label, lat, lon, landmass, region (for ground palette)
ZN.COUNTIES = [
  // South West
  ['cornwall','Cornwall','Cornwall',50.42,-4.90,'gb','sw'],
  ['devon','Devon','Devon',50.75,-3.80,'gb','sw'],
  ['somerset','Somerset & Bristol','Somerset',51.10,-3.00,'gb','sw'],
  ['dorset','Dorset','Dorset',50.82,-2.30,'gb','sw'],
  ['wiltshire','Wiltshire','Wilts',51.30,-1.95,'gb','sw'],
  ['gloucs','Gloucestershire','Gloucs',51.85,-2.20,'gb','sw'],
  // South East
  ['hampshire','Hampshire','Hants',51.05,-1.25,'gb','se'],
  ['wsussex','West Sussex','W Sussex',50.95,-0.45,'gb','se'],
  ['esussex','East Sussex','E Sussex',50.93,0.25,'gb','se'],
  ['kent','Kent','Kent',51.20,0.80,'gb','se'],
  ['surrey','Surrey','Surrey',51.25,-0.40,'gb','se'],
  ['london','Greater London','London',51.50,-0.10,'gb','city'],
  ['berkshire','Berkshire','Berks',51.45,-1.15,'gb','se'],
  ['oxon','Oxfordshire','Oxon',51.80,-1.30,'gb','se'],
  ['bucks','Buckinghamshire','Bucks',51.80,-0.80,'gb','se'],
  ['herts','Hertfordshire','Herts',51.82,-0.25,'gb','se'],
  // East
  ['essex','Essex','Essex',51.80,0.60,'gb','east'],
  ['beds','Bedfordshire','Beds',52.08,-0.45,'gb','east'],
  ['cambs','Cambridgeshire','Cambs',52.38,0.00,'gb','east'],
  ['suffolk','Suffolk','Suffolk',52.20,1.00,'gb','east'],
  ['norfolk','Norfolk','Norfolk',52.65,1.00,'gb','east'],
  // Midlands
  ['northants','Northamptonshire','N\'hants',52.30,-0.85,'gb','mid'],
  ['warks','Warwickshire','Warks',52.30,-1.55,'gb','mid'],
  ['westmids','West Midlands','W Mids',52.50,-1.90,'gb','city'],
  ['worcs','Worcestershire','Worcs',52.20,-2.20,'gb','mid'],
  ['hereford','Herefordshire','Hereford',52.08,-2.75,'gb','mid'],
  ['shropshire','Shropshire','Shrops',52.65,-2.75,'gb','mid'],
  ['staffs','Staffordshire','Staffs',52.85,-2.00,'gb','mid'],
  ['leics','Leicestershire & Rutland','Leics',52.68,-1.05,'gb','mid'],
  ['lincs','Lincolnshire','Lincs',53.12,-0.25,'gb','east'],
  ['notts','Nottinghamshire','Notts',53.15,-1.00,'gb','mid'],
  ['derbys','Derbyshire','Derbys',53.10,-1.60,'gb','mid'],
  // North
  ['cheshire','Cheshire','Cheshire',53.18,-2.55,'gb','north'],
  ['merseyside','Merseyside','Mersey',53.45,-2.90,'gb','city'],
  ['manchester','Greater Manchester','Manc',53.52,-2.30,'gb','city'],
  ['lancs','Lancashire','Lancs',53.88,-2.60,'gb','north'],
  ['wyorks','West Yorkshire','W Yorks',53.75,-1.75,'gb','north'],
  ['syorks','South Yorkshire','S Yorks',53.48,-1.30,'gb','north'],
  ['eyorks','East Riding of Yorkshire','E Riding',53.88,-0.60,'gb','north'],
  ['nyorks','North Yorkshire','N Yorks',54.20,-1.40,'gb','north'],
  ['cumbria','Cumbria','Cumbria',54.55,-3.00,'gb','north'],
  ['durham','County Durham','Durham',54.68,-1.80,'gb','north'],
  ['tyne','Tyne and Wear','Tyne',54.93,-1.60,'gb','city'],
  ['northumb','Northumberland','N\'land',55.25,-2.05,'gb','north'],
  // Wales
  ['gwynedd','Gwynedd & Anglesey','Gwynedd',52.95,-3.95,'gb','wales'],
  ['clwyd','Clwyd','Clwyd',53.05,-3.20,'gb','wales'],
  ['powys','Powys','Powys',52.35,-3.40,'gb','wales'],
  ['dyfed','Dyfed','Dyfed',51.95,-4.30,'gb','wales'],
  ['glamorgan','Glamorgan','Glamorgan',51.62,-3.45,'gb','wales'],
  ['gwent','Gwent','Gwent',51.72,-2.98,'gb','wales'],
  // Scotland
  ['dumfries','Dumfries & Galloway','Dumfries',55.08,-3.90,'gb','scot'],
  ['borders','Scottish Borders','Borders',55.55,-2.80,'gb','scot'],
  ['ayrshire','Ayrshire','Ayrshire',55.40,-4.45,'gb','scot'],
  ['lanark','Glasgow & Lanarkshire','Glasgow',55.75,-3.95,'gb','city'],
  ['lothian','Edinburgh & Lothian','Edinburgh',55.88,-3.20,'gb','scot'],
  ['fife','Fife','Fife',56.22,-3.10,'gb','scot'],
  ['argyll','Argyll & Bute','Argyll',56.25,-5.20,'gb','scot'],
  ['perth','Stirling & Perthshire','Perth',56.55,-3.90,'gb','scot'],
  ['angus','Angus & Dundee','Angus',56.72,-2.90,'gb','scot'],
  ['aberdeen','Aberdeenshire','Aberdeen',57.25,-2.55,'gb','scot'],
  ['moray','Moray','Moray',57.45,-3.30,'gb','scot'],
  ['lochaber','Lochaber & Skye','Lochaber',57.05,-5.05,'gb','high'],
  ['highland','Inverness & Ross','Highland',57.65,-4.70,'gb','high'],
  ['caithness','Sutherland & Caithness','Caithness',58.30,-4.30,'gb','high'],
  // Northern Ireland
  ['antrim','Antrim & Belfast','Antrim',54.82,-6.20,'ni','ni'],
  ['down','County Down','Down',54.35,-5.95,'ni','ni'],
  ['armagh','Armagh & Tyrone','Tyrone',54.52,-6.85,'ni','ni'],
  ['fermanagh','Fermanagh','Fermanagh',54.36,-7.60,'ni','ni'],
  ['derry','Londonderry','Derry',54.92,-6.95,'ni','ni']
].map(function (c) {
  return { id: c[0], name: c[1], short: c[2], lat: c[3], lon: c[4], land: c[5], region: c[6] };
});

// Extra links across the sea (ferry routes) so Northern Ireland is reachable.
ZN.FERRIES = [['antrim', 'ayrshire'], ['down', 'dumfries']];
// Links the Voronoi cells produce that cross water or make no geographic sense.
ZN.BLOCKED = [['devon', 'glamorgan'], ['somerset', 'glamorgan'], ['wiltshire', 'gwent'], ['esussex', 'london'], ['lancs', 'durham']];

// Ground palettes for the battlefield by region
ZN.REGION_STYLE = {
  sw:    { ground: '#3d5a2e', alt: '#46663a', decor: ['tree', 'hay', 'stone', 'grave'] },
  se:    { ground: '#45613a', alt: '#4d6b41', decor: ['tree', 'car', 'bush', 'grave'] },
  east:  { ground: '#566236', alt: '#5f6c3c', decor: ['hay', 'bush', 'tractor', 'grave'] },
  mid:   { ground: '#4a5a35', alt: '#52643b', decor: ['tree', 'car', 'barrel', 'grave'] },
  north: { ground: '#4b5940', alt: '#536247', decor: ['stone', 'wall', 'tree', 'grave'] },
  wales: { ground: '#3f6034', alt: '#476a3b', decor: ['stone', 'sheep', 'wall', 'grave'] },
  scot:  { ground: '#4e5a3e', alt: '#596648', decor: ['heather', 'stone', 'wall', 'grave'] },
  high:  { ground: '#55583f', alt: '#5e6247', decor: ['heather', 'stone', 'heather', 'grave'] },
  city:  { ground: '#4a4b4e', alt: '#525357', decor: ['car', 'barrel', 'bin', 'cone'] },
  ni:    { ground: '#3b6233', alt: '#436c3a', decor: ['stone', 'wall', 'tree', 'grave'] }
};

// ---------------------------------------------------------------------------
// Weapons. Each has max level, per-level description, and stats(level).
// The actual behaviour lives in game.js (ZN.WEAPON_LOGIC).
// ---------------------------------------------------------------------------
ZN.WEAPONS = {
  pistol: {
    name: 'Service Pistol', icon: '🔫', color: '#9aa4b1', kind: 'Ranged', max: 6,
    levels: ['Fires at the nearest zombie.', '+1 bullet', '+5 damage', '-15% cooldown', '+1 bullet', '+1 pierce, +5 damage'],
    stats: function (l) {
      return { dmg: 13 + (l >= 3 ? 5 : 0) + (l >= 6 ? 6 : 0), cd: l >= 4 ? 0.65 : 0.8,
        amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), pierce: l >= 6 ? 2 : 1 };
    }
  },
  iceSword: {
    name: 'Ice Sword', icon: '🗡️', color: '#7fd4ff', kind: 'Melee · Frost', max: 6,
    levels: ['Slashes ahead of you, chilling zombies.', '+6 damage', '+20% area', 'Also slashes behind you', '+8 damage, -15% cooldown', 'Freezes zombies solid, +10 damage'],
    stats: function (l) {
      return { dmg: 16 + (l >= 2 ? 6 : 0) + (l >= 5 ? 8 : 0) + (l >= 6 ? 10 : 0), cd: l >= 5 ? 1.2 : 1.4,
        radius: 78 * (l >= 3 ? 1.2 : 1), dirs: l >= 4 ? 2 : 1, freeze: l >= 6 };
    }
  },
  fireSword: {
    name: 'Fire Sword', icon: '🗡️', color: '#ff7a3d', kind: 'Melee · Fire', max: 6,
    levels: ['Spinning slashes that set zombies ablaze.', '+5 damage', '+1 slash', '+20% area', 'Burn damage doubled', '+10 damage, -20% cooldown'],
    stats: function (l) {
      return { dmg: 14 + (l >= 2 ? 5 : 0) + (l >= 6 ? 10 : 0), cd: l >= 6 ? 1.2 : 1.5,
        radius: 72 * (l >= 4 ? 1.2 : 1), dirs: l >= 3 ? 2 : 1, burn: l >= 5 ? 8 : 4 };
    }
  },
  elecSword: {
    name: 'Electric Sword', icon: '🗡️', color: '#f7e64a', kind: 'Melee · Shock', max: 6,
    levels: ['Slashes ahead; lightning arcs to nearby zombies.', '+2 chain targets', '+5 damage', 'Also slashes behind you', '-20% cooldown', '+3 chains, +8 damage'],
    stats: function (l) {
      return { dmg: 12 + (l >= 3 ? 5 : 0) + (l >= 6 ? 8 : 0), cd: l >= 5 ? 0.96 : 1.2,
        radius: 68, dirs: l >= 4 ? 2 : 1, chains: 2 + (l >= 2 ? 2 : 0) + (l >= 6 ? 3 : 0) };
    }
  },
  crossbow: {
    name: 'Crossbow', icon: '🏹', color: '#c89b5c', kind: 'Ranged · Pierce', max: 6,
    levels: ['Fires piercing bolts the way you face.', '+1 bolt', '+10 damage', '+2 pierce', '+1 bolt', '+10 damage, -25% cooldown'],
    stats: function (l) {
      return { dmg: 20 + (l >= 3 ? 10 : 0) + (l >= 6 ? 10 : 0), cd: l >= 6 ? 0.9 : 1.2,
        amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), pierce: 3 + (l >= 4 ? 2 : 0) };
    }
  },
  molotov: {
    name: 'Molotov', icon: '🍾', color: '#ff9b30', kind: 'Fire · Area', max: 6,
    levels: ['Lobs bottles that leave burning pools.', '+1 bottle', '+20% area', '+4 damage', '+1 bottle, longer burn', '+1 bottle, +5 damage'],
    stats: function (l) {
      return { dmg: 7 + (l >= 4 ? 4 : 0) + (l >= 6 ? 5 : 0), cd: 2.6,
        amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0) + (l >= 6 ? 1 : 0),
        radius: 46 * (l >= 3 ? 1.2 : 1), life: 2.5 + (l >= 5 ? 0.8 : 0) };
    }
  },
  cheese: {
    name: 'Stinking Bishop', icon: '🧀', color: '#e8d26a', kind: 'Aura', max: 6,
    levels: ['A pungent cheese aura hurts nearby zombies.', '+15% area, +2 damage', 'Ticks faster', '+15% area, +2 damage', '+3 damage', '+20% area, knocks zombies back'],
    stats: function (l) {
      var r = 58; if (l >= 2) r *= 1.15; if (l >= 4) r *= 1.15; if (l >= 6) r *= 1.2;
      return { dmg: 5 + (l >= 2 ? 2 : 0) + (l >= 4 ? 2 : 0) + (l >= 5 ? 3 : 0), tick: l >= 3 ? 0.33 : 0.42, radius: r, kb: l >= 6 };
    }
  },
  hubcaps: {
    name: 'Hubcaps', icon: '🛞', color: '#cfd6de', kind: 'Orbit', max: 6,
    levels: ['Hubcaps orbit around you.', '+1 hubcap', '+25% speed, +5 damage', '+1 hubcap', '+20% area, lasts longer', '+1 hubcap, +5 damage'],
    stats: function (l) {
      return { dmg: 10 + (l >= 3 ? 5 : 0) + (l >= 6 ? 5 : 0), amount: 2 + (l >= 2 ? 1 : 0) + (l >= 4 ? 1 : 0) + (l >= 6 ? 1 : 0),
        radius: 72 * (l >= 5 ? 1.2 : 1), spin: 3 * (l >= 3 ? 1.25 : 1), on: 3 + (l >= 5 ? 1 : 0), cycle: 5.5 };
    }
  },
  lightning: {
    name: 'Lightning Rod', icon: '⚡', color: '#a8c8ff', kind: 'Shock · Area', max: 6,
    levels: ['Calls lightning down on random zombies.', '+1 strike', '+10 damage', '+1 strike, +30% area', '-20% cooldown', '+2 strikes, +10 damage'],
    stats: function (l) {
      return { dmg: 28 + (l >= 3 ? 10 : 0) + (l >= 6 ? 10 : 0), cd: l >= 5 ? 1.9 : 2.4,
        amount: 2 + (l >= 2 ? 1 : 0) + (l >= 4 ? 1 : 0) + (l >= 6 ? 2 : 0), radius: 36 * (l >= 4 ? 1.3 : 1) };
    }
  },
  flamethrower: {
    name: 'Flamethrower', icon: '🔥', color: '#ff5a1f', kind: 'Fire · Cone', max: 6,
    levels: ['Sprays fire at the closest zombies.', '+2 damage', '+25% range', '+2 damage, stronger burn', 'Wider cone', '+4 damage'],
    stats: function (l) {
      return { dmg: 4 + (l >= 2 ? 2 : 0) + (l >= 4 ? 2 : 0) + (l >= 6 ? 4 : 0), cd: 0.1,
        range: 1 * (l >= 3 ? 1.25 : 1), spread: l >= 5 ? 0.55 : 0.32, burn: l >= 4 ? 5 : 2 };
    }
  },
  cricketBat: {
    name: 'Cricket Bat', icon: '🏏', color: '#d9b77a', kind: 'Melee · Knockback', max: 6,
    levels: ['A mighty swing that sends zombies flying.', '+6 damage', '+20% area', '-15% cooldown', 'Swings both ways', '+10 damage, huge knockback'],
    stats: function (l) {
      return { dmg: 18 + (l >= 2 ? 6 : 0) + (l >= 6 ? 10 : 0), cd: l >= 4 ? 1.1 : 1.3,
        radius: 64 * (l >= 3 ? 1.2 : 1), dirs: l >= 5 ? 2 : 1, kb: l >= 6 ? 260 : 170 };
    }
  },
  bagpipes: {
    name: 'Bagpipes', icon: '🎶', color: '#c7a0ff', kind: 'Sonic · Stun', max: 6,
    levels: ['A wailing cone of sound that stuns zombies.', 'Wider cone', '+5 damage', '+25% range', 'Longer stun', '+5 damage, -20% cooldown'],
    stats: function (l) {
      return { dmg: 13 + (l >= 3 ? 6 : 0) + (l >= 6 ? 6 : 0), cd: l >= 6 ? 1.4 : 1.75, arc: l >= 2 ? 1.3 : 0.95,
        radius: 140 * (l >= 4 ? 1.25 : 1), stun: l >= 5 ? 1.3 : 0.8 };
    }
  },
  halberd: {
    name: 'Beefeater Halberd', icon: '🔱', color: '#e0c060', kind: 'Melee · Reach', max: 6,
    levels: ['A long, narrow thrust that skewers lines of zombies.', '+8 damage', '+20% reach', 'Also thrusts behind you', '-20% cooldown', '+15 damage, sweeping arc'],
    stats: function (l) {
      return { dmg: 26 + (l >= 2 ? 8 : 0) + (l >= 6 ? 15 : 0), cd: l >= 5 ? 1.25 : 1.6,
        radius: 125 * (l >= 3 ? 1.2 : 1), dirs: l >= 4 ? 2 : 1, arc: l >= 6 ? 1.4 : 0.7 };
    }
  },
  harpoon: {
    name: 'Harpoon Gun', icon: '🪝', color: '#7fb8c8', kind: 'Ranged · Pierce', max: 6,
    levels: ['Fires heavy harpoons through rows of zombies.', '+1 harpoon', '+8 damage', '+3 pierce', '-20% cooldown', '+1 harpoon, +10 damage'],
    stats: function (l) {
      return { dmg: 22 + (l >= 3 ? 8 : 0) + (l >= 6 ? 10 : 0), cd: l >= 5 ? 1.2 : 1.5,
        amount: 1 + (l >= 2 ? 1 : 0) + (l >= 6 ? 1 : 0), pierce: 4 + (l >= 4 ? 3 : 0) };
    }
  },
  bikeChain: {
    name: 'Bike Chain', icon: '⛓️', color: '#b8c0c8', kind: 'Melee · Lash', max: 6,
    levels: ['Lashes a long horizontal strike to your side.', '+6 damage', '+20% length', 'Lashes both sides', '-15% cooldown', '+10 damage, wider lash'],
    stats: function (l) {
      return { dmg: 16 + (l >= 2 ? 6 : 0) + (l >= 6 ? 10 : 0), cd: l >= 5 ? 1.0 : 1.2, len: 125 * (l >= 3 ? 1.2 : 1),
        width: l >= 6 ? 20 : 14, both: l >= 4 };
    }
  },
  landMine: {
    name: 'Land Mines', icon: '💣', color: '#8a9a5a', kind: 'Trap · Explosive', max: 6,
    levels: ['Drops mines behind you that blow up under zombies.', '+10 damage', '+2 mines at a time, faster drops', '+25% blast radius', '+15 damage', 'Mines drop twice as fast'],
    stats: function (l) {
      return { dmg: 40 + (l >= 2 ? 10 : 0) + (l >= 5 ? 15 : 0), cd: (l >= 3 ? 1.2 : 1.5) * (l >= 6 ? 0.5 : 1), radius: 58 * (l >= 4 ? 1.25 : 1),
        maxMines: 6 + (l >= 3 ? 2 : 0) };
    }
  },
  pigeon: {
    name: 'Carrier Pigeons', icon: '🕊️', color: '#d0d4e0', kind: 'Ranged · Homing', max: 6,
    levels: ['Releases pigeons that hunt down zombies.', '+1 pigeon', '+6 damage', '+1 pigeon', 'Pigeons pierce one more zombie', '+1 pigeon, +8 damage'],
    stats: function (l) {
      return { dmg: 14 + (l >= 3 ? 6 : 0) + (l >= 6 ? 8 : 0), cd: 1.5, amount: 2 + (l >= 2 ? 1 : 0) + (l >= 4 ? 1 : 0) + (l >= 6 ? 1 : 0),
        pierce: l >= 5 ? 2 : 1 };
    }
  },
  lighthouse: {
    name: 'Lighthouse Lamp', icon: '🔦', color: '#fff3a0', kind: 'Beam · Sweep', max: 6,
    levels: ['A beam of light sweeps around you, searing zombies.', '+2 damage', '+25% length', 'Sweeps faster', '+3 damage', 'A second beam on the opposite side'],
    stats: function (l) {
      return { dmg: 6 + (l >= 2 ? 2 : 0) + (l >= 5 ? 3 : 0), len: 170 * (l >= 3 ? 1.25 : 1), spin: l >= 4 ? 2.6 : 1.9, beams: l >= 6 ? 2 : 1, burn: 0 };
    }
  },
  cricketBall: {
    name: 'Cricket Ball', icon: '🔴', color: '#c8202e', kind: 'Ranged · Ricochet', max: 6,
    levels: ['A hard ball that ricochets from zombie to zombie.', '+2 bounces', '+8 damage', '+1 ball', '+3 bounces', '+1 ball, +10 damage'],
    stats: function (l) {
      return { dmg: 20 + (l >= 3 ? 8 : 0) + (l >= 6 ? 10 : 0), cd: 1.3, amount: 1 + (l >= 4 ? 1 : 0) + (l >= 6 ? 1 : 0),
        bounces: 3 + (l >= 2 ? 2 : 0) + (l >= 5 ? 3 : 0) };
    }
  },
  gnome: {
    name: 'Garden Gnome', icon: '🧙', color: '#3a8a3a', kind: 'Turret', max: 6,
    levels: ['Plants a gnome turret that shoots nearby zombies.', 'Shoots faster', '+6 damage', 'Plant 2 gnomes', 'Gnomes last longer', 'Plant 3 gnomes, +6 damage'],
    stats: function (l) {
      return { dmg: 11 + (l >= 3 ? 6 : 0) + (l >= 6 ? 6 : 0), fire: l >= 2 ? 0.4 : 0.6, count: 1 + (l >= 4 ? 1 : 0) + (l >= 6 ? 1 : 0),
        life: 9 + (l >= 5 ? 5 : 0), cd: 3.5 };
    }
  },
  shotgun: {
    name: 'Double-Barrel Shotgun', icon: '💥', color: '#c8a070', kind: 'Ranged · Spread', max: 6,
    levels: ['Blasts a wide spread of pellets at close range.', '+2 pellets', '+4 damage', 'Fires both barrels (two blasts)', '+2 pellets, +1 pierce', '+6 damage, -20% cooldown'],
    stats: function (l) {
      return { dmg: 9 + (l >= 3 ? 4 : 0) + (l >= 6 ? 6 : 0), cd: l >= 6 ? 1.1 : 1.4, pellets: 6 + (l >= 2 ? 2 : 0) + (l >= 5 ? 2 : 0),
        pierce: l >= 5 ? 2 : 1, volleys: l >= 4 ? 2 : 1 };
    }
  },
  darts: {
    name: 'Pub Darts', icon: '🎯', color: '#e05050', kind: 'Ranged · Crit', max: 6,
    levels: ['Rapid darts at nearby zombies with a high critical chance.', '+1 dart', '+15% crit chance', '+5 damage', '+1 dart, faster throws', 'Crits deal triple damage'],
    stats: function (l) {
      return { dmg: 9 + (l >= 4 ? 5 : 0), cd: l >= 5 ? 0.45 : 0.6, amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0),
        crit: 0.2 + (l >= 3 ? 0.15 : 0), critMul: l >= 6 ? 3 : 2 };
    }
  },
  // ---- Seasonal weapons (in the pool during their event, or unlocked for good in the event shop) ----
  fireworks: {
    name: 'Roman Candle', icon: '🎆', color: '#ff5ad1', kind: 'Seasonal · Explosive', max: 6, season: 'bonfire',
    levels: ['Launches fireworks that burst over the horde.', '+1 rocket', '+8 damage', '+20% burst size', '+1 rocket', '+10 damage, -20% cooldown'],
    stats: function (l) {
      return { dmg: 22 + (l >= 3 ? 8 : 0) + (l >= 6 ? 10 : 0), cd: l >= 6 ? 1.2 : 1.5, amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), radius: 52 * (l >= 4 ? 1.2 : 1) };
    }
  },
  pumpkin: {
    name: "Jack-o'-Lantern Bombs", icon: '🎃', color: '#ff8a1a', kind: 'Seasonal · Explosive', max: 6, season: 'halloween',
    levels: ['Lobs grinning pumpkins that explode and set zombies alight.', '+1 pumpkin', '+20% blast', '+8 damage', '+1 pumpkin', '+10 damage, stronger burn'],
    stats: function (l) {
      return { dmg: 26 + (l >= 4 ? 8 : 0) + (l >= 6 ? 10 : 0), cd: 1.9, amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), radius: 60 * (l >= 3 ? 1.2 : 1), burn: l >= 6 ? 8 : 4 };
    }
  },
  snowball: {
    name: 'Snowball Volley', icon: '❄️', color: '#e6f4ff', kind: 'Seasonal · Frost', max: 6, season: 'christmas',
    levels: ['Hurls snowballs that freeze zombies solid.', '+1 snowball', '+6 damage', 'Longer freeze', '+2 snowballs', '+8 damage, -20% cooldown'],
    stats: function (l) {
      return { dmg: 12 + (l >= 3 ? 6 : 0) + (l >= 6 ? 8 : 0), cd: l >= 6 ? 0.8 : 1.0, amount: 3 + (l >= 2 ? 1 : 0) + (l >= 5 ? 2 : 0), freeze: l >= 4 ? 1.2 : 0.7 };
    }
  },
  eggs: {
    name: 'Egg Grenades', icon: '🥚', color: '#ffe680', kind: 'Seasonal · Cluster', max: 6, season: 'easter',
    levels: ['Lobs eggs that burst into a spray of chocolate shrapnel.', '+1 egg', '+2 shrapnel', '+8 damage', '+1 egg', '+10 damage, +2 shrapnel'],
    stats: function (l) {
      return { dmg: 20 + (l >= 4 ? 8 : 0) + (l >= 6 ? 10 : 0), cd: 1.8, amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), radius: 46, shards: 5 + (l >= 3 ? 2 : 0) + (l >= 6 ? 2 : 0) };
    }
  },
  // ---- Evolutions ----
  minigun: {
    name: 'Minigun', icon: '🔫', color: '#ffd166', kind: 'Evolved · Ranged', max: 1, evolved: true,
    levels: ['A storm of lead at everything near you.'],
    stats: function () { return { dmg: 13, cd: 0.09, pierce: 2, amount: 1 }; }
  },
  swordOfLight: {
    name: 'Sword of Light', icon: '✨', color: '#fffbe0', kind: 'Legendary', max: 1, evolved: true,
    levels: ['Frost, flame and lightning fused. Orbiting blades of light and radiant bursts.'],
    stats: function () { return { dmg: 30, burstDmg: 70, cd: 2.4, radius: 92, blades: 3, beams: 10, beamLen: 280 }; }
  },
  ballista: {
    name: 'Ballista', icon: '🏹', color: '#ffb347', kind: 'Evolved · Pierce', max: 1, evolved: true,
    levels: ['Huge bolts that pierce everything, fired in a fan.'],
    stats: function () { return { dmg: 55, cd: 0.85, amount: 5, pierce: 9999 }; }
  },
  napalm: {
    name: 'Napalm Strike', icon: '☄️', color: '#ff3d00', kind: 'Evolved · Fire', max: 1, evolved: true,
    levels: ['Carpet-bombs the area in roaring flames.'],
    stats: function () { return { dmg: 15, cd: 2.0, amount: 5, radius: 72, life: 4 }; }
  },
  stilton: {
    name: 'Stilton Storm', icon: '🧀', color: '#b6e36a', kind: 'Evolved · Aura', max: 1, evolved: true,
    levels: ['A colossal cheese cloud that heals you as it hurts them.'],
    stats: function () { return { dmg: 15, tick: 0.3, radius: 120, kb: true, heal: 0.6 }; }
  },
  buzzsaw: {
    name: 'Buzzsaw Halo', icon: '⚙️', color: '#e0e6ee', kind: 'Evolved · Orbit', max: 1, evolved: true,
    levels: ['Six buzzsaws spin around you, forever.'],
    stats: function () { return { dmg: 24, amount: 6, radius: 96, spin: 4.2, on: 999, cycle: 999 }; }
  },
  thunderstorm: {
    name: 'Thunderstorm', icon: '🌩️', color: '#d0e0ff', kind: 'Evolved · Shock', max: 1, evolved: true,
    levels: ['Endless lightning that chains between zombies.'],
    stats: function () { return { dmg: 45, cd: 0.8, amount: 4, radius: 60, chains: 2 }; }
  },
  dragonsBreath: {
    name: "Dragon's Breath", icon: '🐉', color: '#ff2a00', kind: 'Evolved · Fire', max: 1, evolved: true,
    levels: ['The red dragon of Wales roars from your hands.'],
    stats: function () { return { dmg: 10, cd: 0.07, range: 2.1, spread: 0.6, burn: 8 }; }
  },
  teslaBolts: {
    name: 'Tesla Bolts', icon: '🌀', color: '#9ff3ff', kind: 'Evolved · Shock', max: 1, evolved: true,
    levels: ['Crackling bolts that chain lightning through every zombie they pierce.'],
    stats: function () { return { dmg: 34, cd: 0.7, amount: 3, pierce: 6, chains: 3 }; }
  },
  steamBombs: {
    name: 'Steam Bombs', icon: '♨️', color: '#e6f4ff', kind: 'Evolved · Frost & Fire', max: 1, evolved: true,
    levels: ['Scalding steam clouds that burn and freeze at the same time.'],
    stats: function () { return { dmg: 14, cd: 2.2, amount: 4, radius: 82, life: 4 }; }
  },
  sixHitter: {
    name: 'Six-Hitter', icon: '🏏', color: '#ffd27a', kind: 'Evolved · Boomerang', max: 1, evolved: true,
    levels: ['Hurls spinning cricket bats that smash out and back again.'],
    stats: function () { return { dmg: 32, cd: 1.5, amount: 3 }; }
  },
  highlandLament: {
    name: 'Highland Lament', icon: '🎶', color: '#d8b8ff', kind: 'Evolved · Sonic', max: 1, evolved: true,
    levels: ['A haunting lament in every direction that stuns the whole horde.'],
    stats: function () { return { dmg: 26, cd: 2.4, radius: 210, stun: 1.4 }; }
  },
  yeomansWrath: {
    name: "Yeoman's Wrath", icon: '👑', color: '#ffcc33', kind: 'Evolved · Reach', max: 1, evolved: true,
    levels: ['Royal sweeps of the halberd in every direction.'],
    stats: function () { return { dmg: 60, cd: 1.2, radius: 150 }; }
  },
  chainReaper: {
    name: 'Chain Reaper', icon: '⛓️', color: '#ff7a7a', kind: 'Evolved · Lash', max: 1, evolved: true,
    levels: ['Huge lashes on both sides that heal you a little for every zombie hit.'],
    stats: function () { return { dmg: 40, cd: 0.8, len: 190, width: 26, both: true, heal: 0.4 }; }
  },
  minefield: {
    name: 'Minefield', icon: '💥', color: '#c8a03a', kind: 'Evolved · Explosive', max: 1, evolved: true,
    levels: ['Cluster mines carpet the ground and burn whatever survives the blast.'],
    stats: function () { return { dmg: 80, cd: 0.45, radius: 85, maxMines: 14, burn: 8 }; }
  },
  pigeonSquadron: {
    name: 'Pigeon Squadron', icon: '🕊️', color: '#ffffff', kind: 'Evolved · Homing', max: 1, evolved: true,
    levels: ['A whole flock of armoured pigeons that never stops hunting.'],
    stats: function () { return { dmg: 26, cd: 0.9, amount: 7, pierce: 3 }; }
  },
  beacon: {
    name: 'Beacon of Albion', icon: '🗼', color: '#fffbd0', kind: 'Evolved · Beam', max: 1, evolved: true,
    levels: ['Four blazing beams that set the whole horde alight.'],
    stats: function () { return { dmg: 14, len: 260, spin: 2.2, beams: 4, burn: 8 }; }
  },
  fastBowler: {
    name: 'Fast Bowler', icon: '🏏', color: '#ff4040', kind: 'Evolved · Ricochet', max: 1, evolved: true,
    levels: ['Blistering deliveries that ricochet through the entire horde.'],
    stats: function () { return { dmg: 45, cd: 0.7, amount: 3, bounces: 14 }; }
  },
  gnomeArmy: {
    name: 'Gnome Army', icon: '🧙', color: '#5ad15a', kind: 'Evolved · Turret', max: 1, evolved: true,
    levels: ['A squad of rapid-firing gnomes follows you into battle.'],
    stats: function () { return { dmg: 18, fire: 0.18, count: 4, life: 999, cd: 1 }; }
  },
  boomstick: {
    name: 'Incendiary Boomstick', icon: '🔥', color: '#ff8a3a', kind: 'Evolved · Spread', max: 1, evolved: true,
    levels: ['Dragon-fire shells: huge burning blasts that hurl zombies back.'],
    stats: function () { return { dmg: 20, cd: 0.9, pellets: 14, pierce: 3, volleys: 2, burn: 8 }; }
  },
  bullseye: {
    name: 'One Hundred and Eighty!', icon: '🎯', color: '#ffd23a', kind: 'Evolved · Crit', max: 1, evolved: true,
    levels: ['Three darts at a time that seek their target and always find the treble 20.'],
    stats: function () { return { dmg: 18, cd: 0.3, amount: 3, crit: 0.6, critMul: 3, homing: true }; }
  },
  krakensReach: {
    name: "Kraken's Reach", icon: '🐙', color: '#4fd1c5', kind: 'Evolved · Pierce', max: 1, evolved: true,
    levels: ['A ring of harpoons erupts outward, slowing all they pass through.'],
    stats: function () { return { dmg: 40, cd: 1.3, amount: 8, pierce: 9999 }; }
  }
};

// Evolutions: weapon(s) at max level + optional passive -> new weapon
ZN.EVOLUTIONS = [
  { from: ['iceSword', 'fireSword', 'elecSword'], passive: null, into: 'swordOfLight' },
  { from: ['pistol'], passive: 'ammoBelt', into: 'minigun' },
  { from: ['crossbow'], passive: 'fullEnglish', into: 'ballista' },
  { from: ['molotov'], passive: 'fuelCan', into: 'napalm' },
  { from: ['cheese'], passive: 'tea', into: 'stilton' },
  { from: ['hubcaps'], passive: 'brolly', into: 'buzzsaw' },
  { from: ['lightning'], passive: 'pocketWatch', into: 'thunderstorm' },
  { from: ['flamethrower'], passive: 'unionCape', into: 'dragonsBreath' },
  { from: ['crossbow', 'elecSword'], passive: null, into: 'teslaBolts' },
  { from: ['molotov', 'iceSword'], passive: null, into: 'steamBombs' },
  { from: ['cricketBat'], passive: 'wellies', into: 'sixHitter' },
  { from: ['bagpipes'], passive: 'horseshoe', into: 'highlandLament' },
  { from: ['halberd'], passive: 'brolly', into: 'yeomansWrath' },
  { from: ['harpoon'], passive: 'magnet', into: 'krakensReach' },
  { from: ['bikeChain'], passive: 'fullEnglish', into: 'chainReaper' },
  { from: ['landMine'], passive: 'fuelCan', into: 'minefield' },
  { from: ['pigeon'], passive: 'ammoBelt', into: 'pigeonSquadron' },
  { from: ['lighthouse'], passive: 'unionCape', into: 'beacon' },
  { from: ['cricketBall'], passive: 'pocketWatch', into: 'fastBowler' },
  { from: ['gnome'], passive: 'brolly', into: 'gnomeArmy' },
  { from: ['shotgun'], passive: 'fuelCan', into: 'boomstick' },
  { from: ['darts'], passive: 'horseshoe', into: 'bullseye' }
];

// Evolved weapons keep levelling: 5 levels of damage, speed, projectiles and area
ZN.EVO_MAX = 5;
Object.keys(ZN.WEAPONS).forEach(function (id) {
  var w = ZN.WEAPONS[id];
  if (!w.evolved) return;
  var base = w.stats;
  w.max = ZN.EVO_MAX;
  w.levels = [w.levels[0], '+20% damage', '+20% damage, -10% cooldown', '+20% damage, +1 projectile', '+20% damage, -10% cooldown, +15% area'];
  w.stats = function (l) {
    var s = base(1), m = 1 + 0.2 * ((l || 1) - 1);
    if (s.dmg) s.dmg *= m;
    if (s.burstDmg) s.burstDmg *= m;
    if (l >= 3 && s.cd) s.cd *= 0.9;
    if (l >= 5 && s.cd) s.cd *= 0.9;
    if (l >= 4) { if (s.amount) s.amount += 1; if (s.blades) s.blades += 1; if (s.pellets) s.pellets += 2; if (s.beams) s.beams += 1; }
    if (l >= 5) { if (s.radius) s.radius *= 1.15; if (s.len) s.len *= 1.15; if (s.beamLen) s.beamLen *= 1.15; }
    return s;
  };
});

// ---------------------------------------------------------------------------
// Passive items (max level 5)
// ---------------------------------------------------------------------------
ZN.PASSIVES = {
  tea:         { name: 'Cup of Tea',       icon: '☕', desc: '+20 max HP, +0.2 HP/s regen per level', apply: function (s, l) { s.maxHp += 20 * l; s.regen += 0.2 * l; } },
  wellies:     { name: 'Wellies',          icon: '🥾', desc: '+10% move speed per level', apply: function (s, l) { s.speed *= 1 + 0.1 * l; } },
  fullEnglish: { name: 'Full English',     icon: '🍳', desc: '+10% damage per level', apply: function (s, l) { s.might += 0.1 * l; } },
  magnet:      { name: 'Fridge Magnet',    icon: '🧲', desc: '+30% pickup range per level', apply: function (s, l) { s.magnet *= 1 + 0.3 * l; } },
  ammoBelt:    { name: 'Ammo Belt',        icon: '🎗️', desc: '+1 projectile at levels 1, 3 and 5', apply: function (s, l) { s.amount += Math.floor((l + 1) / 2); } },
  pocketWatch: { name: 'Pocket Watch',     icon: '⏱️', desc: '-8% weapon cooldown per level', apply: function (s, l) { s.cooldown *= 1 - 0.08 * l; } },
  brolly:      { name: 'Brolly',           icon: '☂️', desc: '+1 armour per level', apply: function (s, l) { s.armor += l; } },
  fuelCan:     { name: 'Fuel Can',         icon: '⛽', desc: '+12% effect duration per level', apply: function (s, l) { s.duration *= 1 + 0.12 * l; } },
  unionCape:   { name: 'Union Flag Cape',  icon: '🦸', desc: '+10% area per level', apply: function (s, l) { s.area *= 1 + 0.1 * l; } },
  horseshoe:   { name: 'Lucky Horseshoe',  icon: '🧿', desc: '+10% luck and +4% crit chance per level', apply: function (s, l) { s.luck += 0.1 * l; s.crit += 0.04 * l; } }
};
ZN.PASSIVE_MAX = 5;
ZN.MAX_WEAPON_SLOTS = 6;
ZN.MAX_PASSIVE_SLOTS = 6;

// Account level at which each item becomes available in the level-up pool
ZN.UNLOCKS = {
  1: ['pistol', 'iceSword', 'cheese', 'molotov', 'tea', 'wellies', 'fullEnglish', 'magnet', 'ammoBelt'],
  2: ['fireSword', 'cricketBat', 'bikeChain'],
  3: ['crossbow', 'pocketWatch', 'shotgun'],
  4: ['hubcaps', 'brolly', 'cricketBall'],
  5: ['elecSword', 'landMine'],
  6: ['lightning', 'fuelCan', 'bagpipes', 'darts'],
  7: ['flamethrower', 'unionCape', 'pigeon'],
  8: ['horseshoe', 'halberd'],
  9: ['harpoon', 'lighthouse'],
  10: ['gnome']
};

// Account XP needed to go from level L to L+1
ZN.accountXpFor = function (level) { return Math.round(160 * Math.pow(level, 1.45)); };

// ---------------------------------------------------------------------------
// Enemies
// ---------------------------------------------------------------------------
ZN.ENEMIES = {
  shambler: { name: 'Shambler', hp: 12, speed: 40, dmg: 8, r: 12, xp: 1, color: '#6f9b5a', skin: '#8fbf72' },
  runner:   { name: 'Runner',   hp: 8,  speed: 78, dmg: 6, r: 10, xp: 1, color: '#9b8a4a', skin: '#c7b46a' },
  crawler:  { name: 'Crawler',  hp: 6,  speed: 95, dmg: 5, r: 8,  xp: 1, color: '#5a6e4a', skin: '#7f966a' },
  brute:    { name: 'Brute',    hp: 70, speed: 30, dmg: 18, r: 20, xp: 5, color: '#5b7a7a', skin: '#7fa3a0' },
  spitter:  { name: 'Spitter',  hp: 20, speed: 36, dmg: 6, r: 12, xp: 3, color: '#7a5a8a', skin: '#a37fb5', ranged: true },
  bloater:  { name: 'Bloater',  hp: 32, speed: 32, dmg: 8, r: 16, xp: 3, color: '#8a7a3a', skin: '#c2b35a', explodes: true },
  kite:     { name: 'Red Kite', hp: 7, speed: 120, dmg: 6, r: 9, xp: 1, color: '#8a3a2a', skin: '#c46a3a', flyer: true },
  elite:    { name: 'Elite',    hp: 70, speed: 42, dmg: 20, r: 22, xp: 20, color: '#7a2f8a', skin: '#b55ac7', elite: true },
  boss:     { name: 'The Abomination', hp: 320, speed: 46, dmg: 30, r: 38, xp: 60, color: '#8a2a2a', skin: '#c45a4a', boss: true }
};

// ---------------------------------------------------------------------------
// Permanent upgrades bought with coins
// ---------------------------------------------------------------------------
// Permanent upgrades. Cost for the next rank = cost * growth^rank (steep, so they stay a long-term goal).
ZN.SHOP = [
  { id: 'might',    name: 'Might',      icon: '💪', desc: '+5% damage',          max: 10, cost: 150 },
  { id: 'maxHp',    name: 'Vitality',   icon: '❤️', desc: '+10% max HP',          max: 10, cost: 120 },
  { id: 'armor',    name: 'Armour',     icon: '🛡️', desc: '+1 armour',            max: 5, cost: 250 },
  { id: 'regen',    name: 'Recovery',   icon: '💚', desc: '+0.1 HP/s regen',      max: 8, cost: 150 },
  { id: 'speed',    name: 'Swiftness',  icon: '👟', desc: '+5% move speed',       max: 5, cost: 200 },
  { id: 'cooldown', name: 'Haste',      icon: '⌛', desc: '-3% cooldown',         max: 5, cost: 400 },
  { id: 'area',     name: 'Reach',      icon: '⭕', desc: '+5% area',             max: 5, cost: 300 },
  { id: 'duration', name: 'Endurance',  icon: '⏳', desc: '+10% duration',        max: 5, cost: 250 },
  { id: 'amount',   name: 'Duplicator', icon: '➕', desc: '+1 projectile',        max: 2, cost: 3000, growth: 3 },
  { id: 'magnet',   name: 'Attraction', icon: '🧲', desc: '+25% pickup range',    max: 4, cost: 100 },
  { id: 'luck',     name: 'Fortune',    icon: '🍀', desc: '+10% luck',            max: 5, cost: 250 },
  { id: 'growth',   name: 'Growth',     icon: '📈', desc: '+5% XP gain',          max: 8, cost: 250 },
  { id: 'greed',    name: 'Greed',      icon: '💰', desc: '+10% coins',           max: 8, cost: 200 },
  { id: 'revival',  name: 'Second Wind',icon: '🪽', desc: 'Revive once per mission at 50% HP', max: 2, cost: 4000, growth: 3 },
  { id: 'reroll',   name: 'Reroll',     icon: '🔄', desc: '+1 level-up reroll per mission', max: 5, cost: 400 },
  { id: 'skip',     name: 'Skip',       icon: '⏭️', desc: '+1 level-up skip per mission (gain XP instead)', max: 3, cost: 300 },
  { id: 'banish',   name: 'Banish',     icon: '🚫', desc: '+1 banish per mission: remove an item from the pool', max: 3, cost: 600 },
  { id: 'crit',     name: 'Targeting',  icon: '🎯', desc: '+3% crit chance, +10% crit damage', max: 5, cost: 300 }
];
ZN.shopCost = function (item, rank) { return Math.round(item.cost * Math.pow(item.growth || 1.6, rank) / 10) * 10; };

// Weapon mastery (Armoury) and pet training: long-term gold sinks
ZN.MASTERY_MAX = 5;
ZN.masteryCost = function (rank) { return 400 * Math.pow(2, rank); };          // 400 .. 6,400
ZN.masteryMult = function (rank) { return 1 + 0.06 * rank; };                  // +6% damage per rank
ZN.PET_MAX = 5;
ZN.petCost = function (lvl) { return 800 * Math.pow(2, lvl); };                // 800 .. 12,800
ZN.petMult = function (lvl) { return 1 + 0.25 * lvl; };                        // +25% pet power per level

// ---------------------------------------------------------------------------
// Playable survivors (bought with coins)
// ---------------------------------------------------------------------------
ZN.CHARACTERS = [
  { id: 'tommy', name: 'Tommy', title: 'The Survivor', icon: '🧢', cost: 0, start: 'pistol',
    perks: 'Balanced all-rounder.', coat: '#26466e', hat: 'flat', hatColor: '#5a4a3a',
    apply: function () {} },
  { id: 'beefeater', name: 'Bert', title: 'Beefeater', icon: '💂', cost: 300, start: 'halberd',
    perks: '+2 armour, +20 max HP, -10% speed.', coat: '#b3101e', hat: 'bonnet', hatColor: '#1a1a2a',
    apply: function (s) { s.armor += 2; s.maxHp += 20; s.speed *= 0.9; } },
  { id: 'shepherd', name: 'Rhiannon', title: 'Welsh Shepherd', icon: '🐑', cost: 400, start: 'molotov',
    perks: '+15% speed, +40% pickup range.', coat: '#2f6b3a', hat: 'beanie', hatColor: '#c8102e',
    apply: function (s) { s.speed *= 1.15; s.magnet *= 1.4; } },
  { id: 'bouncer', name: 'Big Rab', title: 'Glaswegian Bouncer', icon: '🥃', cost: 500, start: 'cheese',
    perks: '+30% max HP, +15% area, +0.3 HP/s regen.', coat: '#1c1c1c', hat: 'bald', hatColor: '#f1c9a0',
    apply: function (s) { s.maxHp *= 1.3; s.area *= 1.15; s.regen += 0.3; } },
  { id: 'fisherman', name: 'Jory', title: 'Cornish Fisherman', icon: '🎣', cost: 500, start: 'harpoon',
    perks: '+25% luck, +25% coins, +5% crit.', coat: '#e0b020', hat: 'souwester', hatColor: '#e0b020',
    apply: function (s) { s.luck += 0.25; s.greed += 0.25; s.crit += 0.05; } },
  { id: 'piper', name: 'Morag', title: 'Highland Piper', icon: '🎶', cost: 650, start: 'bagpipes',
    perks: '-10% cooldown, +20% effect duration.', coat: '#2b4a8a', hat: 'tam', hatColor: '#1f6b3a',
    apply: function (s) { s.cooldown *= 0.9; s.duration *= 1.2; } }
];
ZN.characterById = function (id) {
  for (var i = 0; i < ZN.CHARACTERS.length; i++) if (ZN.CHARACTERS[i].id === id) return ZN.CHARACTERS[i];
  return ZN.CHARACTERS[0];
};

// ---------------------------------------------------------------------------
// Regional horde bosses. abilities: charge, summon, volley, dive, slam
// ---------------------------------------------------------------------------
ZN.BOSSES = {
  abomination: { name: 'The Abomination', hpMul: 1, speed: 46, r: 38, color: '#8a2a2a', skin: '#c45a4a', shape: 'zombie', abilities: ['charge', 'summon'], minion: 'shambler' },
  colossus:    { name: 'The Beefeater Colossus', hpMul: 1.2, speed: 40, r: 44, color: '#9a1020', skin: '#c9a080', shape: 'beefeater', abilities: ['charge', 'volley', 'summon'], minion: 'runner', shot: '#ffd23a' },
  druid:       { name: 'The Stonehenge Druid', hpMul: 0.9, speed: 38, r: 34, color: '#5a5a6a', skin: '#a8b0a0', shape: 'druid', abilities: ['volley', 'summon', 'slam'], minion: 'shambler', shot: '#b0b8a8' },
  kite:        { name: 'The Red Kite Matriarch', hpMul: 0.85, speed: 70, r: 34, color: '#7a2a1a', skin: '#c46a3a', shape: 'kite', abilities: ['charge', 'summon'], minion: 'kite', flyer: true },
  nessie:      { name: 'Nessie', hpMul: 1.15, speed: 50, r: 40, color: '#2f5a4a', skin: '#4f8a6a', shape: 'nessie', abilities: ['dive', 'volley', 'dive'], minion: 'crawler', shot: '#6fd0c0' },
  golem:       { name: "The Causeway Golem", hpMul: 1.4, speed: 30, r: 46, color: '#3a3a40', skin: '#5a5a66', shape: 'golem', abilities: ['slam', 'slam', 'summon'], minion: 'shambler' },
  bogbeast:    { name: 'The Fen Bog Beast', hpMul: 1.0, speed: 36, r: 40, color: '#4a5a2a', skin: '#7a8a3a', shape: 'zombie', abilities: ['volley', 'summon', 'charge'], minion: 'bloater', shot: '#9be03a' },
  kraken:      { name: 'The Kraken', hpMul: 1.2, speed: 40, r: 42, color: '#6a2a5a', skin: '#a04a8a', shape: 'kraken', abilities: ['tentacles', 'volley', 'tentacles'], minion: 'crawler', shot: '#c87ac0' },
  shuck:       { name: 'Black Shuck', hpMul: 0.9, speed: 70, r: 32, color: '#111114', skin: '#2a2a30', shape: 'shuck', abilities: ['pounce', 'pounce', 'summon'], minion: 'runner' },
  worm:        { name: 'The Lambton Worm', hpMul: 1.25, speed: 48, r: 36, color: '#5a6a3a', skin: '#8a9a5a', shape: 'worm', abilities: ['dive', 'volley', 'tentacles'], minion: 'crawler', shot: '#b0d060' },
  jack:        { name: 'Spring-heeled Jack', hpMul: 0.85, speed: 60, r: 30, color: '#1a1a24', skin: '#d0d0d8', shape: 'jack', abilities: ['leap', 'leap', 'homing'], minion: 'runner', shot: '#5ad1ff' },
  knight:      { name: 'The Green Knight', hpMul: 1.3, speed: 44, r: 38, color: '#2a6a3a', skin: '#5aa05a', shape: 'knight', abilities: ['shield', 'charge', 'leap'], minion: 'shambler' },
  annis:       { name: 'Black Annis', hpMul: 1.0, speed: 42, r: 34, color: '#3a3a5a', skin: '#6a8ac8', shape: 'annis', abilities: ['homing', 'summon', 'homing'], minion: 'spitter', shot: '#9a6ad8' },
  pitwraith:   { name: 'The Pit Wraith', hpMul: 1.0, speed: 44, r: 36, color: '#2a2a2a', skin: '#6a6a6a', shape: 'zombie', abilities: ['dive', 'charge', 'summon'], minion: 'runner' }
};
ZN.REGION_BOSS = { sw: 'druid', se: 'abomination', east: 'bogbeast', mid: 'abomination', north: 'pitwraith',
  wales: 'kite', scot: 'abomination', high: 'nessie', city: 'abomination', ni: 'golem' };
ZN.COUNTY_BOSS = { london: 'colossus', wiltshire: 'druid', powys: 'kite', highland: 'nessie', lochaber: 'nessie',
  caithness: 'nessie', antrim: 'golem', perth: 'nessie', argyll: 'nessie',
  cornwall: 'kraken', devon: 'kraken', dorset: 'kraken', norfolk: 'shuck', suffolk: 'shuck', essex: 'shuck',
  durham: 'worm', tyne: 'worm', northumb: 'worm', surrey: 'jack', kent: 'jack', esussex: 'jack', wsussex: 'jack',
  cheshire: 'knight', staffs: 'knight', derbys: 'knight', leics: 'annis', notts: 'annis', northants: 'annis' };

// Landmarks drawn near the start of each mission
ZN.REGION_LANDMARK = { sw: 'church', se: 'church', east: 'windmill', mid: 'pub', north: 'pithead', wales: 'castle',
  scot: 'castle', high: 'loch', city: 'pub', ni: 'causeway' };
ZN.COUNTY_LANDMARK = { london: 'bigben', wiltshire: 'stonehenge', cornwall: 'lighthouse', devon: 'lighthouse', tyne: 'angel',
  durham: 'angel', antrim: 'causeway', highland: 'loch', lochaber: 'loch', lothian: 'castle', gwynedd: 'castle',
  kent: 'cliffs', esussex: 'cliffs', norfolk: 'windmill', cambs: 'windmill', manchester: 'pub', westmids: 'pub' };
ZN.bossFor = function (c) { return ZN.COUNTY_BOSS[c.id] || ZN.REGION_BOSS[c.region] || 'abomination'; };
ZN.landmarkFor = function (c) { return ZN.COUNTY_LANDMARK[c.id] || ZN.REGION_LANDMARK[c.region] || 'church'; };

// ---------------------------------------------------------------------------
// Nations (for achievements)
// ---------------------------------------------------------------------------
ZN.nationOf = function (c) {
  if (c.land === 'ni') return 'ni';
  if (c.region === 'wales') return 'wales';
  if (c.region === 'scot' || c.region === 'high' || c.id === 'lanark') return 'scotland';
  return 'england';
};

// ---------------------------------------------------------------------------
// Companions (pets) unlocked by achievements
// ---------------------------------------------------------------------------
// Pets can never be hurt. Each grants a passive buff (apply) on top of its attacks.
ZN.PETS = {
  dragon:   { name: 'Y Ddraig Goch', icon: '🐉', desc: 'The red dragon of Wales flies beside you, breathing fire on the horde.',
    buff: '+10% damage', apply: function (s) { s.might += 0.1; } },
  corgi:    { name: 'Royal Corgi', icon: '🐕', desc: 'Scampers about fetching XP gems and nipping at zombie ankles.',
    buff: '+30% pickup range', apply: function (s) { s.magnet *= 1.3; } },
  cow:      { name: 'Highland Coo', icon: '🐂', desc: 'Every few seconds it charges through the horde, horns first.',
    buff: '+20% max HP', apply: function (s) { s.maxHp *= 1.2; } },
  bat:      { name: 'Count Batula', icon: '🦇', cost: 600, desc: 'A vampire bat that darts between zombies, draining their blood.',
    buff: 'Every bite heals you', apply: function (s) { s.lifesteal += 1.2; } },
  owl:      { name: 'Wise Old Owl', icon: '🦉', cost: 500, desc: 'Swoops down on zombies from above with razor talons.',
    buff: '+20% XP', apply: function (s) { s.growth += 0.2; } },
  cat:      { name: 'Black Cat', icon: '🐈‍⬛', cost: 500, desc: 'Prowls at your heels, scratching anything that gets close.',
    buff: '+30% luck, +6% crit', apply: function (s) { s.luck += 0.3; s.crit += 0.06; } },
  hedgehog: { name: 'Spike the Hedgehog', icon: '🦔', cost: 700, desc: 'Curls into a spiky ball and rolls circles around you.',
    buff: 'Thorns: zombies that touch you take damage, +2 armour', apply: function (s) { s.thorns += 18; s.armor += 2; } }
};

// ---------------------------------------------------------------------------
// Temporary power-up drops
// ---------------------------------------------------------------------------
ZN.BUFFS = {
  doubleWeapons: { name: 'Double Weapons', icon: '⚔️', color: '#ff5a5a', time: 10, desc: 'Weapons fire twice as fast' },
  doubleSpeed:   { name: 'Double Speed',   icon: '⚡', color: '#5ad1ff', time: 10, desc: 'Move twice as fast' },
  invincible:    { name: 'Invincible',     icon: '⭐', color: '#ffd23a', time: 8,  desc: 'Immune to damage; trample zombies' },
  doubleXp:      { name: 'Double XP',      icon: '💎', color: '#b07aff', time: 15, desc: 'XP gems are worth double' },
  freeze:        { name: 'Deep Freeze',    icon: '❄️', color: '#bfe9ff', time: 5,  desc: 'Every zombie is frozen solid' }
};

// ---------------------------------------------------------------------------
// Achievements. check(s) gets { save, stats, run } and returns true when earned.
// reward: { coins } | { character } | { pet } | { item }
// ---------------------------------------------------------------------------
function nationDone(save, nation) {
  return ZN.COUNTIES.every(function (c) { return ZN.nationOf(c) !== nation || save.cleared[c.id]; });
}
// Tiered achievements. value(x) returns current progress; each tier is [goal, reward].
// Rewards: { coins } | { character } | { pet } | { item }. desc uses {n} for the goal.
function nationValue(save, nation) { return nationDone(save, nation) ? 1 : 0; }
function countKeys(o) { return Object.keys(o || {}).length; }
ZN.ACHIEVEMENTS = [
  { id: 'slayer', icon: '💀', name: 'Zombie Slayer', desc: 'Slay {n} zombies.', value: function (x) { return x.stats.kills; },
    tiers: [[1000, { coins: 100 }], [10000, { character: 'nana' }], [25000, { coins: 500 }], [50000, { coins: 1000 }], [100000, { coins: 2500 }]] },
  { id: 'liberator', icon: '🗺️', name: 'Liberator', desc: 'Hold {n} liberated counties at once.', value: function (x) { return countKeys(x.save.cleared); },
    tiers: [[1, { coins: 50 }], [10, { coins: 200 }], [25, { coins: 500 }], [50, { coins: 1000 }], [69, { coins: 5000 }]] },
  { id: 'evolver', icon: '🧬', name: 'Evolutionist', desc: 'Evolve {n} different weapons.', value: function (x) { return countKeys(x.stats.evolved); },
    tiers: [[1, { coins: 100 }], [4, { coins: 250 }], [8, { coins: 600 }], [14, { coins: 1200 }], [20, { coins: 3000 }]] },
  { id: 'hunter', icon: '🐲', name: 'Monster Hunter', desc: 'Defeat {n} different horde bosses.', value: function (x) { return countKeys(x.stats.bosses); },
    tiers: [[1, { coins: 100 }], [5, { coins: 300 }], [10, { coins: 800 }], [14, { coins: 2000 }]] },
  { id: 'bossKills', icon: '⚔️', name: 'Boss Breaker', desc: 'Slay {n} horde bosses in total.', value: function (x) { return x.stats.bossKills; },
    tiers: [[5, { coins: 150 }], [25, { coins: 500 }], [100, { coins: 1500 }], [250, { coins: 4000 }]] },
  { id: 'victor', icon: '🏅', name: 'Victor', desc: 'Win {n} missions.', value: function (x) { return x.stats.wins; },
    tiers: [[5, { coins: 100 }], [25, { coins: 300 }], [100, { coins: 1000 }], [300, { coins: 3000 }]] },
  { id: 'veteran', icon: '🎖️', name: 'Veteran', desc: 'Play {n} missions.', value: function (x) { return x.stats.runs; },
    tiers: [[10, { coins: 100 }], [50, { coins: 300 }], [150, { coins: 800 }], [500, { coins: 2500 }]] },
  { id: 'survivor', icon: '⏱️', name: 'Survivor', desc: 'Survive {n} minutes in total.', value: function (x) { return Math.floor(x.stats.timePlayed / 60); },
    tiers: [[30, { coins: 150 }], [120, { coins: 500 }], [600, { coins: 2000 }]] },
  { id: 'level', icon: '⭐', name: 'Unstoppable', desc: 'Reach level {n} in a single mission.', value: function (x) { return x.stats.bestLevel; },
    tiers: [[25, { coins: 100 }], [50, { coins: 250 }], [75, { coins: 500 }], [100, { coins: 1000 }]] },
  { id: 'defender', icon: '🛡️', name: 'Hold the Line', desc: 'Repel {n} counter-attacks.', value: function (x) { return x.stats.defended; },
    tiers: [[1, { coins: 75 }], [3, { coins: 250 }], [10, { coins: 600 }], [25, { coins: 1500 }]] },
  { id: 'daily', icon: '📅', name: 'Daily Grind', desc: 'Win {n} daily challenges.', value: function (x) { return x.stats.dailies; },
    tiers: [[1, { coins: 150 }], [7, { coins: 500 }], [30, { coins: 1500 }], [100, { coins: 5000 }]] },
  { id: 'untouch', icon: '☂️', name: 'Untouchable', desc: 'Win {n} missions without taking damage.', value: function (x) { return x.stats.noHitWins; },
    tiers: [[1, { item: 'goldenBrolly' }], [5, { coins: 500 }], [15, { coins: 1500 }]] },
  { id: 'powerups', icon: '💎', name: 'Power Hungry', desc: 'Collect {n} power-ups.', value: function (x) { return x.stats.buffs; },
    tiers: [[10, { coins: 100 }], [50, { coins: 400 }], [200, { coins: 1200 }]] },
  { id: 'fortune', icon: '💰', name: 'Fortune Hunter', desc: 'Earn {n} coins in total.', value: function (x) { return x.stats.coinsEarned; },
    tiers: [[1000, { coins: 100 }], [10000, { coins: 500 }], [50000, { coins: 2000 }], [200000, { coins: 5000 }]] },
  { id: 'southeast', icon: '👑', name: 'God Save the South', desc: 'Liberate Greater London and all of the South East.',
    value: function (x) { return ZN.COUNTIES.every(function (c) { return (c.region !== 'se' && c.id !== 'london') || x.save.cleared[c.id]; }) ? 1 : 0; },
    tiers: [[1, { pet: 'corgi' }]] },
  { id: 'wales', icon: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', name: 'Cymru am Byth', desc: 'Liberate all of Wales.',
    value: function (x) { return nationValue(x.save, 'wales'); }, tiers: [[1, { pet: 'dragon' }]] },
  { id: 'scotland', icon: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', name: 'Flower of Scotland', desc: 'Liberate all of Scotland.',
    value: function (x) { return nationValue(x.save, 'scotland'); }, tiers: [[1, { pet: 'cow' }]] },
  { id: 'ni', icon: '🌉', name: 'Across the Water', desc: 'Liberate all of Northern Ireland.',
    value: function (x) { return nationValue(x.save, 'ni'); }, tiers: [[1, { coins: 400 }]] },
  { id: 'sword', icon: '✨', name: 'Excalibur, Basically', desc: 'Forge the Sword of Light.',
    value: function (x) { return x.stats.evolved.swordOfLight ? 1 : 0; }, tiers: [[1, { coins: 300 }]] }
];
ZN.TIER_MEDALS = ['🥉', '🥈', '🥇', '💎', '👑'];
ZN.TIER_NAMES = ['I', 'II', 'III', 'IV', 'V'];
// Old one-off achievement ids -> [new id, tiers already earned] (used once to migrate saves)
ZN.ACH_MIGRATE = { first: ['liberator', 1], ten: ['liberator', 2], uk: ['liberator', 5], kills1k: ['slayer', 1], kills10k: ['slayer', 2],
  evolve: ['evolver', 1], collector: ['evolver', 3], bosses: ['hunter', 3], defender: ['defender', 2], daily: ['daily', 1],
  level50: ['level', 2], untouch: ['untouch', 1], southeast: ['southeast', 1], wales: ['wales', 1], scotland: ['scotland', 1],
  ni: ['ni', 1], sword: ['sword', 1] };
ZN.achievementById = function (id) { for (var i = 0; i < ZN.ACHIEVEMENTS.length; i++) if (ZN.ACHIEVEMENTS[i].id === id) return ZN.ACHIEVEMENTS[i]; return null; };

// Achievement-only rewards
ZN.PASSIVES.goldenBrolly = { name: 'Golden Brolly', icon: '🌂', desc: '+1 armour and 6% chance to block a hit per level',
  apply: function (s, l) { s.armor += l; s.block += 0.06 * l; } };
ZN.CHARACTERS.push({ id: 'nana', name: 'Nana Doris', title: 'Retired Air-Raid Warden', icon: '👵', cost: 0, achievement: 'slayer', achievementTier: 2,
  start: 'lightning', perks: '+20% XP, 1 extra revive, +10% damage.', coat: '#7a5a8a', hat: 'headscarf', hatColor: '#c84a6a',
  apply: function (s) { s.growth += 0.2; s.revival += 1; s.might += 0.1; } });

// ---------------------------------------------------------------------------
// Daily challenge modifiers
// ---------------------------------------------------------------------------
ZN.DAILY_MODS = {
  fast:       { name: 'Sprinters',   icon: '🏃', desc: 'Zombies move 50% faster.' },
  glass:      { name: 'Glass Cannon',icon: '🍷', desc: 'Half max HP, +50% damage.' },
  pistolOnly: { name: 'Pistol Only', icon: '🔫', desc: 'You start with the pistol and find no other weapons.' },
  fog:        { name: 'Pea Souper',  icon: '🌫️', desc: 'Thick London fog: you can barely see.' },
  horde:      { name: 'The Horde',   icon: '🧟', desc: '60% more zombies.' },
  bigBoss:    { name: 'Big Boss',    icon: '👹', desc: 'The horde boss has double HP.' },
  noHeal:     { name: 'Rationing',   icon: '🥫', desc: 'No regeneration and no healing pickups.' },
  giants:     { name: 'Giants',      icon: '🦣', desc: 'Bigger, tougher zombies that drop double XP.' }
};
ZN.DAILY_WAVES = 5;
ZN.DAILY_REWARD = 300;

// ---------------------------------------------------------------------------
// County traits: every county has a signature twist (picked by region, fixed per county)
// ---------------------------------------------------------------------------
ZN.TRAITS = {
  graveyard: { name: 'Restless Graves',    icon: '⚰️', desc: 'Every so often the dead burst from the ground all around you.' },
  fog:       { name: 'Sea Fret',           icon: '🌫️', desc: 'Thick mist rolls in: you can only see the horde up close.' },
  night:     { name: 'Blackout',           icon: '🌑', desc: 'The power is out. Fight by torchlight; +15% XP.' },
  rats:      { name: 'Crawler Infestation', icon: '🐀', desc: 'Crawler swarms come twice as often, from the very first wave.' },
  spitters:  { name: 'Spitter Nest',       icon: '🤮', desc: 'Acid-spitting zombies infest the area from the start.' },
  brutes:    { name: 'Brute Squad',        icon: '🦍', desc: 'Hulking brutes appear from wave one. They drop extra XP.' },
  bloaters:  { name: 'Gas Leak',           icon: '☣️', desc: 'Bloaters everywhere, and their explosions are bigger.' },
  bog:       { name: 'Boggy Ground',       icon: '🟫', desc: 'Peat bogs slow down anything that wades through them, you included.' },
  storm:     { name: 'Thunderstorm',       icon: '⛈️', desc: 'Lightning strikes the battlefield. Watch the warning circles!' },
  treasure:  { name: 'Hidden Hoard',       icon: '💰', desc: 'Looted gold everywhere: zombies drop far more coins.' },
  supply:    { name: 'Supply Drops',       icon: '📦', desc: 'Army supply crates: power-ups drop three times as often.' }
};
ZN.REGION_TRAITS = {
  city:  ['night', 'bloaters', 'rats', 'supply', 'spitters'],
  se:    ['graveyard', 'treasure', 'rats', 'supply', 'fog'],
  sw:    ['fog', 'storm', 'graveyard', 'treasure'],
  east:  ['bog', 'fog', 'rats', 'spitters'],
  mid:   ['brutes', 'bloaters', 'supply', 'graveyard'],
  north: ['brutes', 'night', 'storm', 'bloaters'],
  wales: ['storm', 'fog', 'bog', 'graveyard'],
  scot:  ['storm', 'brutes', 'graveyard', 'night'],
  high:  ['fog', 'storm', 'bog'],
  ni:    ['storm', 'graveyard', 'treasure', 'bog']
};
ZN.COUNTY_TRAIT = { london: 'night', cambs: 'bog', lincs: 'bog', norfolk: 'bog', highland: 'fog', cornwall: 'fog',
  kent: 'treasure', antrim: 'storm', durham: 'brutes', manchester: 'rats', westmids: 'bloaters', lanark: 'night',
  essex: 'spitters', notts: 'spitters', merseyside: 'spitters' };
ZN.traitFor = function (c) {
  if (ZN.COUNTY_TRAIT[c.id]) return ZN.COUNTY_TRAIT[c.id];
  var list = ZN.REGION_TRAITS[c.region] || ['graveyard'], h = 7;
  for (var i = 0; i < c.id.length; i++) h = (h * 31 + c.id.charCodeAt(i)) >>> 0;
  return list[h % list.length];
};

// ---------------------------------------------------------------------------
// Mini bosses: lieutenants that end each wave (and appear mid-way in one-wave missions)
// ---------------------------------------------------------------------------
ZN.MINIBOSSES = {
  butcher:  { name: 'The Butcher of Smithfield', color: '#8a3a3a', skin: '#c48a7a', accessory: 'butcher', abilities: ['charge', 'slam'], minion: 'runner' },
  plague:   { name: 'The Plague Doctor', color: '#2a2a2a', skin: '#8a9a7a', accessory: 'plague', abilities: ['poison', 'summon'], minion: 'crawler' },
  horseman: { name: 'The Headless Horseman', color: '#3a2a4a', skin: '#7a6a8a', accessory: 'horseman', abilities: ['charge', 'charge', 'pounce'], minion: 'runner', speed: 58 },
  witch:    { name: 'The Bog Witch', color: '#3a5a3a', skin: '#8ab07a', accessory: 'witch', abilities: ['homing', 'poison'], minion: 'spitter', shot: '#7dff4a' },
  vicar:    { name: 'The Unholy Vicar', color: '#1e1e26', skin: '#b0a8a0', accessory: 'vicar', abilities: ['heal', 'frenzy', 'summon'], minion: 'shambler' },
  hooligan: { name: 'The Hooligan Firm Boss', color: '#c8202e', skin: '#d0a080', accessory: 'hooligan', abilities: ['frenzy', 'summon', 'charge'], minion: 'runner' },
  rugby:    { name: 'The Rugby Lock', color: '#2a4a8a', skin: '#c89a7a', accessory: 'rugby', abilities: ['pounce', 'slam'], minion: 'brute', speed: 50 }
};

// ---------------------------------------------------------------------------
// Escalating wave threats: from wave 3, a new modifier joins every 2 waves (stacking).
// Higher-tier counties start them a wave earlier.
// ---------------------------------------------------------------------------
ZN.WAVE_MODS = {
  armoured:     { name: 'Armoured',      icon: '🛡️', desc: 'Zombies have +35% HP' },
  sprinters:    { name: 'Sprinters',     icon: '🏃', desc: 'Zombies move 18% faster' },
  bloodthirsty: { name: 'Bloodthirsty',  icon: '🩸', desc: 'Zombies hit 25% harder' },
  regenerating: { name: 'Regenerating',  icon: '💚', desc: 'Zombies slowly heal' },
  surge:        { name: 'Surge',         icon: '🌊', desc: '30% more zombies' },
  splitters:    { name: 'Splitters',     icon: '🪱', desc: 'Shamblers split into crawlers when killed' },
  volatile:     { name: 'Volatile',      icon: '💣', desc: 'Some zombies explode when killed' },
  shielded:     { name: 'Ironclad Elite', icon: '⚙️', desc: 'Brutes and lieutenants take 25% less damage' }
};
ZN.WAVE_MODS_MAX = 5;

// ---------------------------------------------------------------------------
// Wave events: an objective pops up part-way through each wave
// ---------------------------------------------------------------------------
ZN.WAVE_EVENTS = {
  convoy: { name: 'Escort the Ambulance', icon: '🚑', desc: 'Stay close so it keeps driving, and keep the zombies off it!' },
  crates: { name: 'Supply Drop', icon: '📦', desc: 'Grab the supply crates before the looters do!' },
  hold:   { name: 'Hold the Line', icon: '🚩', desc: 'Stand in the zone until it is secured!' },
  bounty: { name: 'Wanted', icon: '💰', desc: 'A golden zombie is fleeing with loot. Catch it!' }
};

// ---------------------------------------------------------------------------
// Seasonal events, driven by the device date. [month, day] inclusive ranges.
// ---------------------------------------------------------------------------
ZN.SEASONS = [
  { id: 'halloween', name: 'Halloween', icon: '🎃', token: '🍬', tokenName: 'Sweets', from: [10, 18], to: [10, 31], boss: 'pumpkinKing', weapon: 'pumpkin',
    overlay: 'bats', color: '#ff8a1a', desc: 'The dead are restless. Pumpkin heads, the Pumpkin King and sweets to collect.' },
  { id: 'bonfire', name: 'Bonfire Night', icon: '🎆', token: '🎇', tokenName: 'Sparklers', from: [11, 1], to: [11, 12], boss: 'guyFawkes', weapon: 'fireworks',
    overlay: 'fireworks', color: '#ff5ad1', desc: 'Remember, remember... Guy Fawkes has risen with a keg of gunpowder. Fireworks light up the sky.' },
  { id: 'christmas', name: 'Christmas', icon: '🎄', token: '🎁', tokenName: 'Presents', from: [12, 10], to: [1, 5], boss: 'krampus', weapon: 'snowball',
    overlay: 'snow', color: '#7dd0ff', desc: 'Snow falls over Britain and Krampus stalks the naughty list.' },
  { id: 'easter', name: 'Easter', icon: '🐰', token: '🥚', tokenName: 'Eggs', from: [3, 25], to: [4, 20], boss: 'wickerRabbit', weapon: 'eggs',
    overlay: 'petals', color: '#ffe680', desc: 'The Wicker Rabbit has come to life. Hunt eggs across the counties.' }
];
ZN.seasonInRange = function (s, d) {
  var m = d.getMonth() + 1, day = d.getDate(), v = m * 100 + day, a = s.from[0] * 100 + s.from[1], b = s.to[0] * 100 + s.to[1];
  return a <= b ? (v >= a && v <= b) : (v >= a || v <= b);
};
ZN.forceSeason = null; // set to a season id to preview an event
ZN.currentSeason = function () {
  var now = new Date();
  for (var i = 0; i < ZN.SEASONS.length; i++) {
    var s = ZN.SEASONS[i];
    if (ZN.forceSeason ? ZN.forceSeason === s.id : ZN.seasonInRange(s, now)) return s;
  }
  return null;
};
ZN.nextSeason = function () {
  var now = new Date(), best = null, bestDays = 999;
  ZN.SEASONS.forEach(function (s) {
    var start = new Date(now.getFullYear(), s.from[0] - 1, s.from[1]);
    if (start < now) start = new Date(now.getFullYear() + 1, s.from[0] - 1, s.from[1]);
    var days = Math.ceil((start - now) / 86400000);
    if (days < bestDays) { bestDays = days; best = { season: s, start: start, days: days }; }
  });
  return best;
};
ZN.seasonEnd = function (s) {
  var now = new Date(), y = now.getFullYear();
  if (s.to[0] < s.from[0] && now.getMonth() + 1 >= s.from[0]) y++;
  return new Date(y, s.to[0] - 1, s.to[1]);
};
// Event shop: spend seasonal tokens
ZN.EVENT_SHOP = [
  { id: 'weapon', name: 'Permanent weapon unlock', desc: 'Keep this season’s weapon in your pool all year round.', cost: 150 },
  { id: 'coins', name: 'Coin hamper', desc: '1,500 coins. Can be bought again and again.', cost: 40, repeat: true },
  { id: 'xp', name: 'Survivor XP crate', desc: '+2,000 survivor XP. Can be bought again and again.', cost: 30, repeat: true }
];

// Seasonal bosses
ZN.BOSSES.guyFawkes = { name: 'Guy Fawkes', hpMul: 1.15, speed: 46, r: 34, color: '#1a1a22', skin: '#f0e8d8', shape: 'guy', abilities: ['kegs', 'volley', 'kegs', 'summon'], minion: 'runner', shot: '#ff5ad1' };
ZN.BOSSES.pumpkinKing = { name: 'The Pumpkin King', hpMul: 1.2, speed: 44, r: 38, color: '#3a5a1a', skin: '#ff8a1a', shape: 'pumpkinKing', abilities: ['homing', 'summon', 'leap'], minion: 'shambler', shot: '#ffb030' };
ZN.BOSSES.krampus = { name: 'Krampus', hpMul: 1.25, speed: 52, r: 36, color: '#3a2418', skin: '#5a3a2a', shape: 'krampus', abilities: ['pounce', 'charge', 'summon'], minion: 'runner' };
ZN.BOSSES.wickerRabbit = { name: 'The Wicker Rabbit', hpMul: 1.1, speed: 54, r: 34, color: '#a07a3a', skin: '#d0a860', shape: 'wickerRabbit', abilities: ['leap', 'leap', 'summon'], minion: 'runner' };

// Achievements for the new systems
ZN.ACHIEVEMENTS.push(
  { id: 'hero', icon: '🚑', name: 'Hero of the Hour', desc: 'Complete {n} wave events.', value: function (x) { return x.stats.eventsDone || 0; },
    tiers: [[5, { coins: 200 }], [25, { coins: 600 }], [100, { coins: 2000 }]] },
  { id: 'festive', icon: '🎉', name: 'Festive Spirit', desc: 'Collect {n} seasonal tokens.', value: function (x) { return x.stats.tokens || 0; },
    tiers: [[50, { coins: 300 }], [250, { coins: 1000 }], [1000, { coins: 3000 }]] }
);

// ---------------------------------------------------------------------------
// Boss relics: each boss drops its relic the first time it is defeated.
// Equip a limited number (3 + 1 per New Game+ cycle).
// ---------------------------------------------------------------------------
ZN.RELICS = {
  abomination:  { name: "Abomination's Heart", icon: '🫀', desc: '+15% max HP', apply: function (s) { s.maxHp *= 1.15; } },
  colossus:     { name: 'Tower Halberd Head', icon: '🔱', desc: '+2 armour', apply: function (s) { s.armor += 2; } },
  druid:        { name: "Druid's Sickle", icon: '🌙', desc: '+15% area', apply: function (s) { s.area *= 1.15; } },
  kite:         { name: 'Red Kite Feather', icon: '🪶', desc: '+12% move speed', apply: function (s) { s.speed *= 1.12; } },
  nessie:       { name: "Nessie's Scale", icon: '🐉', desc: '+1 revive per mission', apply: function (s) { s.revival += 1; } },
  golem:        { name: 'Basalt Core', icon: '🪨', desc: '10% chance to block a hit', apply: function (s) { s.block += 0.1; } },
  bogbeast:     { name: 'Bog Myrtle', icon: '🌿', desc: '+0.5 HP/s regeneration', apply: function (s) { s.regen += 0.5; } },
  pitwraith:    { name: "Miner's Lamp", icon: '🔦', desc: '+40% pickup range, +10% XP', apply: function (s) { s.magnet *= 1.4; s.growth += 0.1; } },
  kraken:       { name: 'Kraken Ink', icon: '🦑', desc: '+25% effect duration', apply: function (s) { s.duration *= 1.25; } },
  shuck:        { name: "Shuck's Collar", icon: '⛓️', desc: '+8% critical chance', apply: function (s) { s.crit += 0.08; } },
  worm:         { name: 'Lambton Scale', icon: '🐍', desc: 'Thorns: zombies that hit you take 25 damage', apply: function (s) { s.thorns += 25; } },
  jack:         { name: 'Spring Heels', icon: '👢', desc: '-10% weapon cooldown', apply: function (s) { s.cooldown *= 0.9; } },
  knight:       { name: 'Green Girdle', icon: '🟢', desc: '+1 armour, +0.3 HP/s regeneration', apply: function (s) { s.armor += 1; s.regen += 0.3; } },
  annis:        { name: "Annis's Iron Claws", icon: '🦾', desc: '+15% damage', apply: function (s) { s.might += 0.15; } },
  guyFawkes:    { name: 'Gunpowder Keg', icon: '🧨', desc: 'Kills have a 12% chance to explode, damaging nearby zombies', apply: function (s) { s.keg += 0.12; } },
  pumpkinKing:  { name: 'Pumpkin Crown', icon: '👑', desc: '+25% coins', apply: function (s) { s.greed += 0.25; } },
  krampus:      { name: "Krampus's Chains", icon: '🔗', desc: 'Every kill heals 0.4 HP', apply: function (s) { s.healOnKill += 0.4; } },
  wickerRabbit: { name: "Lucky Rabbit's Foot", icon: '🐾', desc: '+30% luck', apply: function (s) { s.luck += 0.3; } }
};
ZN.RELIC_BASE_SLOTS = 3;
ZN.RELIC_MAX_SLOTS = 8;
ZN.relicSlots = function (ng) { return Math.min(ZN.RELIC_MAX_SLOTS, ZN.RELIC_BASE_SLOTS + (ng || 0)); };

// ---------------------------------------------------------------------------
// New Game+ ("The Second Rising"): replay the liberated map against a stronger horde
// ---------------------------------------------------------------------------
ZN.NG = {
  hp: 0.5,        // +50% zombie HP per cycle
  dmg: 0.25,      // +25% zombie damage per cycle
  tier: 8,        // +8 effective tier per cycle (more enemy types, bigger bosses)
  waves: 3,       // +3 starting waves per cycle
  reward: 0.5     // +50% coins and survivor XP per cycle
};

ZN.ACHIEVEMENTS.push(
  { id: 'relics', icon: '🏺', name: 'Relic Hunter', desc: 'Collect {n} boss relics.', value: function (x) { return Object.keys(x.save.relics || {}).length; },
    tiers: [[3, { coins: 300 }], [8, { coins: 1000 }], [14, { coins: 2500 }], [18, { coins: 6000 }]] },
  { id: 'rising', icon: '♾️', name: 'The Second Rising', desc: 'Start New Game+ {n} time(s).', value: function (x) { return x.save.ngPlus || 0; },
    tiers: [[1, { coins: 5000 }], [3, { coins: 15000 }], [5, { coins: 40000 }]] }
);

// ---------------------------------------------------------------------------
// Survivor skill trees. Tier I: 2 perks x 3 ranks. Tier II opens after 3 ranks in Tier I,
// the capstone after 3 ranks in Tier II. Perks only apply while playing that survivor.
// ---------------------------------------------------------------------------
function perk(id, tier, name, icon, desc, apply, max) { return { id: id, tier: tier, name: name, icon: icon, desc: desc, apply: apply, max: max || 3 }; }
ZN.SKILLS = {
  tommy: [
    perk('aim', 1, 'Steady Aim', '🎯', '+5% crit chance per rank', function (s, r) { s.crit += 0.05 * r; }),
    perk('rations', 1, 'Field Rations', '🥫', '+10% max HP per rank', function (s, r) { s.maxHp *= 1 + 0.1 * r; }),
    perk('draw', 2, 'Quick Draw', '⚡', '-5% cooldown per rank', function (s, r) { s.cooldown *= 1 - 0.05 * r; }),
    perk('scav', 2, 'Scavenger', '🎒', '+10% coins and XP per rank', function (s, r) { s.greed += 0.1 * r; s.growth += 0.1 * r; }),
    perk('cap', 3, 'Last Man Standing', '🔥', 'Below 30% HP you deal +50% damage and move 30% faster', function (s) { s.lastStand = true; }, 1)
  ],
  beefeater: [
    perk('guard', 1, 'Iron Guard', '🛡️', '+1 armour per rank', function (s, r) { s.armor += r; }),
    perk('reach', 1, 'Long Reach', '🔱', '+8% area per rank', function (s, r) { s.area *= 1 + 0.08 * r; }),
    perk('might', 2, 'Royal Might', '👑', '+6% damage per rank', function (s, r) { s.might += 0.06 * r; }),
    perk('stand', 2, 'Unyielding', '🧱', '+0.2 HP/s regen per rank', function (s, r) { s.regen += 0.2 * r; }),
    perk('cap', 3, 'Tower Guard', '🏰', '15% chance to block hits; zombies that hit you take 30 damage', function (s) { s.block += 0.15; s.thorns += 30; }, 1)
  ],
  shepherd: [
    perk('fleet', 1, 'Fleet Foot', '👟', '+5% move speed per rank', function (s, r) { s.speed *= 1 + 0.05 * r; }),
    perk('herd', 1, 'Herding', '🐑', '+20% pickup range per rank', function (s, r) { s.magnet *= 1 + 0.2 * r; }),
    perk('wild', 2, 'Wildfire', '🔥', '+15% effect duration per rank', function (s, r) { s.duration *= 1 + 0.15 * r; }),
    perk('fire', 2, 'Firestarter', '🧯', '+6% damage per rank', function (s, r) { s.might += 0.06 * r; }),
    perk('cap', 3, 'Ring of Fire', '💫', 'Every 9 seconds a ring of flames erupts around you', function (s) { s.fireRing = true; }, 1)
  ],
  bouncer: [
    perk('skin', 1, 'Thick Skin', '💪', '+15% max HP per rank', function (s, r) { s.maxHp *= 1 + 0.15 * r; }),
    perk('presence', 1, 'Big Presence', '⭕', '+8% area per rank', function (s, r) { s.area *= 1 + 0.08 * r; }),
    perk('heid', 2, 'Heidbutt', '🤕', '+6% damage per rank', function (s, r) { s.might += 0.06 * r; }),
    perk('gut', 2, 'Iron Gut', '🍺', '+0.3 HP/s regen per rank', function (s, r) { s.regen += 0.3 * r; }),
    perk('cap', 3, 'Last Orders', '🔔', 'When hit, 25% chance to unleash a shockwave that hurls zombies away', function (s) { s.shockwave = true; }, 1)
  ],
  fisherman: [
    perk('legs', 1, 'Sea Legs', '🌊', '+5% move speed per rank', function (s, r) { s.speed *= 1 + 0.05 * r; }),
    perk('catch', 1, 'Catch of the Day', '🐟', '+10% luck per rank', function (s, r) { s.luck += 0.1 * r; }),
    perk('pockets', 2, 'Deep Pockets', '💰', '+10% coins per rank', function (s, r) { s.greed += 0.1 * r; }),
    perk('barbs', 2, 'Barbed Hooks', '🪝', '+6% damage per rank', function (s, r) { s.might += 0.06 * r; }),
    perk('cap', 3, 'Treasure Diver', '🧜', 'Treasure chests give an extra upgrade; +25% coins', function (s) { s.treasureDiver = true; s.greed += 0.25; }, 1)
  ],
  piper: [
    perk('lungs', 1, 'Lungpower', '🎶', '+10% area per rank', function (s, r) { s.area *= 1 + 0.1 * r; }),
    perk('rhythm', 1, 'Rhythm', '🥁', '-4% cooldown per rank', function (s, r) { s.cooldown *= 1 - 0.04 * r; }),
    perk('endure', 2, 'Endurance', '⏳', '+12% effect duration per rank', function (s, r) { s.duration *= 1 + 0.12 * r; }),
    perk('clan', 2, 'Clan Spirit', '🏴', '+6% damage per rank', function (s, r) { s.might += 0.06 * r; }),
    perk('cap', 3, 'Battle Lament', '😱', 'Every 12 seconds, every zombie on screen is stunned for 1.5 s', function (s) { s.lament = true; }, 1)
  ],
  nana: [
    perk('needles', 1, 'Knitting Needles', '🧶', '+5% crit chance per rank', function (s, r) { s.crit += 0.05 * r; }),
    perk('char', 1, 'Cup of Char', '🫖', '+0.2 HP/s regen per rank', function (s, r) { s.regen += 0.2 * r; }),
    perk('wisdom', 2, 'Wisdom', '📚', '+10% XP per rank', function (s, r) { s.growth += 0.1 * r; }),
    perk('blitz', 2, 'Blitz Spirit', '✈️', '+6% damage per rank', function (s, r) { s.might += 0.06 * r; }),
    perk('cap', 3, 'Keep Calm and Carry On', '☕', '+1 revive; reviving makes you invincible for 5 seconds', function (s) { s.revival += 1; s.keepCalm = true; }, 1)
  ]
};
ZN.SKILL_UNLOCK = 3; // ranks needed in the previous tier
ZN.skillCost = function (tier, rank) { return tier === 3 ? 15000 : (tier === 1 ? 500 : 1500) * Math.pow(2, rank); };

ZN.ACHIEVEMENTS.push(
  { id: 'trained', icon: '🌳', name: 'Fully Trained', desc: 'Unlock {n} survivor capstone(s).', value: function (x) {
      var n = 0, sk = x.save.skills || {}; for (var c in sk) if (sk[c] && sk[c].cap) n++; return n; },
    tiers: [[1, { coins: 2000 }], [4, { coins: 8000 }], [7, { coins: 20000 }]] }
);

// ---------------------------------------------------------------------------
// Regional zombie types: every region has its own local horde
// ---------------------------------------------------------------------------
ZN.ENEMIES.trader    = { name: 'Market Trader', hp: 16, speed: 38, dmg: 7, r: 12, xp: 2, color: '#3a5a8a', skin: '#a8c890', behavior: 'lobber', regional: true };
ZN.ENEMIES.berserker = { name: 'Highland Berserker', hp: 22, speed: 58, dmg: 10, r: 12, xp: 2, color: '#2a5a3a', skin: '#9ab07a', behavior: 'berserk', regional: true };
ZN.ENEMIES.miner     = { name: 'Pit Miner', hp: 20, speed: 42, dmg: 9, r: 12, xp: 2, color: '#3a3a40', skin: '#8a9a7a', behavior: 'burrow', regional: true };
ZN.ENEMIES.ram       = { name: 'Zombie Ram', hp: 26, speed: 46, dmg: 12, r: 13, xp: 2, color: '#e8e2d0', skin: '#6a6a5a', behavior: 'ram', shape: 'ram', regional: true };
ZN.ENEMIES.seagull   = { name: 'Seagull', hp: 6, speed: 110, dmg: 4, r: 8, xp: 1, color: '#e8e8e8', skin: '#a0a8b0', behavior: 'swoop', flyer: true, regional: true };
ZN.ENEMIES.bogbody   = { name: 'Bog Body', hp: 55, speed: 28, dmg: 11, r: 17, xp: 3, color: '#5a3e22', skin: '#8a6a3a', behavior: 'mud', regional: true };
ZN.ENEMIES.hardhat   = { name: 'Hard Hat Worker', hp: 34, speed: 34, dmg: 10, r: 16, xp: 3, color: '#ff8a1a', skin: '#8fbf72', behavior: 'tank', armorPct: 0.4, regional: true };
ZN.ENEMIES.morris    = { name: 'Morris Dancer', hp: 14, speed: 64, dmg: 7, r: 11, xp: 2, color: '#f0f0f0', skin: '#a8c890', behavior: 'orbit', regional: true };
ZN.ENEMIES.banshee   = { name: 'Banshee', hp: 18, speed: 40, dmg: 8, r: 12, xp: 3, color: '#c8d8e8', skin: '#e8f0f8', behavior: 'wail', shape: 'banshee', flyer: true, regional: true };
ZN.REGIONAL = { city: 'trader', scot: 'berserker', high: 'berserker', north: 'miner', wales: 'ram', sw: 'seagull', east: 'bogbody', mid: 'hardhat', se: 'morris', ni: 'banshee' };
ZN.REGIONAL_DESC = {
  trader: 'Lobs rotten fruit from a distance. Watch for the landing marker.',
  berserker: 'Kilted and woad-painted; flies into a frenzy when wounded.',
  miner: 'Tunnels underground and bursts up right beside you.',
  ram: 'Lowers its horns and charges in a straight line.',
  seagull: 'Arrives in squawking flocks that swoop erratically.',
  bogbody: 'Slow and tough; its grip leaves you mired in peat.',
  hardhat: 'Safety first: takes 40% less damage.',
  morris: 'Dances rings around you in a troupe before closing in.',
  banshee: 'Its wail slows and hurts anyone too close.'
};

ZN.ACHIEVEMENTS.push(
  { id: 'locals', icon: '🗺️', name: 'Local Knowledge', desc: 'Slay {n} different regional zombie types.', value: function (x) { return Object.keys(x.stats.regional || {}).length; },
    tiers: [[3, { coins: 500 }], [6, { coins: 1500 }], [9, { coins: 4000 }]] }
);

// ===========================================================================
// ERAS: Medieval, Modern and Future Britain. Each era has its own map progress,
// currency, shop, weapon pool, enemies, bosses and lieutenants.
// ===========================================================================
ZN.ERA_IDS = ['medieval', 'modern', 'future'];
ZN.ERAS = {
  medieval: {
    id: 'medieval', name: 'Medieval Britain', short: 'Medieval', icon: '⚔️', cur: '🪙', curName: 'Groats', year: 'AD 1348',
    desc: 'The Black Death walks. Knights, plague and sorcery.',
    available: true, startWeapon: 'longsword', shopName: 'Blacksmith & Apothecary', music: 'battle_medieval',
    roles: { shambler: 'plague', runner: 'skeleton', crawler: 'rat', brute: 'ghoulKnight', spitter: 'archer', bloater: 'plagueBearer' },
    extras: [['wraith', 2, 2]],   // [type, weight, from effective level]
    regional: false,
    bossByRegion: { city: 'plagueKing', se: 'blackKnight', east: 'witchfinder', mid: 'blackKnight', north: 'wyrm', wales: 'druidMona',
      scot: 'pictish', high: 'pictish', ni: 'wyrm', sw: 'wyrm' },
    countyBoss: { london: 'plagueKing', gwynedd: 'druidMona', essex: 'witchfinder', suffolk: 'witchfinder', northumb: 'pictish', kent: 'blackKnight' },
    minis: ['executioner', 'monk', 'taxman', 'jester'],
    landmarks: { se: 'keep', sw: 'stonehenge', east: 'abbey', mid: 'keep', north: 'abbey', wales: 'castle', scot: 'castle', high: 'stonehenge', city: 'keep', ni: 'castle' },
    decor: ['cart', 'stocks', 'well', 'tent', 'hay', 'tree', 'grave', 'gallows'],
    events: {
      convoy: { name: 'Escort the Hay Cart', icon: '🐴', desc: 'Stay close so the cart keeps rolling, and keep the dead off it!' },
      crates: { name: 'Raid the Wagons', icon: '🛢️', desc: 'Grab the supply barrels before the looters do!' },
      hold: { name: 'Defend the Village Well', icon: '⛲', desc: 'Hold the well until the villagers are safe!' },
      bounty: { name: 'Wanted: The Highwayman', icon: '🏴‍☠️', desc: 'A golden highwayman flees with stolen loot. Catch him!' }
    }
  },
  modern: {
    id: 'modern', name: 'Modern Britain', short: 'Modern', icon: '🏙️', cur: '💷', curName: 'Pounds', year: 'Today',
    desc: 'The outbreak you know: high streets, motorways and the horde.',
    available: true, startWeapon: 'pistol', shopName: 'Upgrades', music: 'battle',
    roles: {}, extras: [], regional: true, minis: null, events: {}
  },
  future: {
    id: 'future', name: 'Future Britain', short: 'Future', icon: '🚀', cur: '💠', curName: 'Credits', year: 'AD 2188',
    desc: 'Neon megacities, cyber-zombies and rogue machines.',
    available: true, startWeapon: 'laserPistol', shopName: 'Tech Lab', music: 'battle_future',
    roles: { shambler: 'cyber', runner: 'synth', crawler: 'nano', brute: 'mech', spitter: 'plasma', bloater: 'hoverBomber' },
    extras: [['drone', 2, 2]],
    regional: false,
    ground: { ground: '#1c2230', alt: '#232a3a' }, grid: '#2a3a5a',
    bossByRegion: { city: 'overmind', se: 'sentinel', east: 'replicant', mid: 'colossus', north: 'chromeDragon', wales: 'chromeDragon',
      scot: 'mechaKraken', high: 'colossus', ni: 'mechaKraken', sw: 'mechaKraken' },
    countyBoss: { london: 'overmind', kent: 'sentinel', cornwall: 'mechaKraken', gwynedd: 'chromeDragon', wmids: 'colossus', essex: 'replicant' },
    minis: ['enforcer', 'hacker', 'medic', 'riotBot'],
    landmarks: { se: 'arcology', sw: 'windfarm', east: 'windfarm', mid: 'megaspire', north: 'megaspire', wales: 'windfarm', scot: 'arcology', high: 'windfarm', city: 'ruinedBen', ni: 'arcology' },
    decor: ['hovercar', 'pylon', 'holo', 'crate', 'hovercar', 'pylon'],
    events: {
      convoy: { name: 'Escort the Hover-Ambulance', icon: '🚑', desc: 'Stay close so it keeps flying, and keep the machines off it!' },
      crates: { name: 'Grab the Supply Pods', icon: '📦', desc: 'Drop-pods are landing. Grab them before the scavenger bots do!' },
      hold: { name: 'Defend the Shield Generator', icon: '🛡️', desc: 'Hold the generator until the city shield comes back online!' },
      bounty: { name: 'Wanted: Rogue Android', icon: '🤖', desc: 'A golden android is fleeing with stolen data. Catch it!' }
    }
  }
};
ZN.availableEras = function () { return ZN.ERA_IDS.filter(function (e) { return ZN.ERAS[e].available; }); };
ZN.weaponEras = function (id) { var w = ZN.WEAPONS[id]; return (w && w.eras) || ['modern']; };
ZN.weaponInEra = function (id, era) { var w = ZN.WEAPONS[id]; if (!w) return false; if (w.season) return true; return ZN.weaponEras(id).indexOf(era) >= 0; };
ZN.weaponHomeEra = function (id) { return ZN.weaponEras(id)[0]; };

// Era-aware county helpers (Modern uses the original tables)
(function () {
  var baseBoss = ZN.bossFor, baseLandmark = ZN.landmarkFor;
  ZN.bossFor = function (c, era) {
    var e = ZN.ERAS[era || 'modern'];
    if (!e || !e.bossByRegion) return baseBoss(c);
    return (e.countyBoss && e.countyBoss[c.id]) || e.bossByRegion[c.region] || baseBoss(c);
  };
  ZN.landmarkFor = function (c, era) {
    var e = ZN.ERAS[era || 'modern'];
    if (!e || !e.landmarks) return baseLandmark(c);
    return e.landmarks[c.region] || 'castle';
  };
})();

// Which era's shop sells each permanent upgrade (each stat family lives in one era)
(function () {
  var shopEra = { might: 'medieval', maxHp: 'medieval', armor: 'medieval', regen: 'medieval', revival: 'medieval',
    speed: 'modern', cooldown: 'modern', amount: 'modern', greed: 'modern', reroll: 'modern', skip: 'modern', banish: 'modern',
    area: 'future', duration: 'future', magnet: 'future', luck: 'future', growth: 'future', crit: 'future' };
  ZN.SHOP.forEach(function (it) { it.era = shopEra[it.id] || 'modern'; });
  // until an era ships, its stock is sold in Modern so nothing becomes unbuyable
  ZN.SHOP.forEach(function (it) { it.homeEra = it.era; if (!ZN.ERAS[it.era].available) it.era = 'modern'; });
})();

// Existing weapons that also belong in the Medieval era
['iceSword', 'fireSword', 'elecSword', 'swordOfLight', 'crossbow', 'ballista', 'halberd', 'yeomansWrath', 'bagpipes', 'highlandLament', 'teslaBolts']
  .forEach(function (id) { ZN.WEAPONS[id].eras = ['medieval', 'modern']; });
['cheese', 'stilton'].forEach(function (id) { ZN.WEAPONS[id].eras = ['modern', 'medieval']; });
['lightning', 'thunderstorm', 'flamethrower', 'dragonsBreath', 'landMine', 'minefield'].forEach(function (id) { ZN.WEAPONS[id].eras = ['modern', 'future']; });
['teslaBolts'].forEach(function (id) { ZN.WEAPONS[id].eras = ['medieval', 'modern', 'future']; });

// ---------------------------------------------------------------- Medieval weapons
(function () {
  var W = {
    longsword: {
      name: 'Longsword', icon: '🗡️', color: '#d0d4da', kind: 'Medieval · Melee', max: 6, eras: ['medieval'],
      levels: ['Wide sweeping cuts that alternate sides.', '+6 damage', '+20% reach', 'Cuts both ways at once', '+8 damage, -15% cooldown', '+12 damage, wider arc'],
      stats: function (l) { return { dmg: 22 + (l >= 2 ? 6 : 0) + (l >= 5 ? 8 : 0) + (l >= 6 ? 12 : 0), cd: l >= 5 ? 0.72 : 0.85, radius: 96 * (l >= 3 ? 1.2 : 1), both: l >= 4, arc: l >= 6 ? 3.0 : 2.6 }; }
    },
    longbow: {
      name: 'Longbow', icon: '🏹', color: '#a07a4a', kind: 'Medieval · Ranged', max: 6, eras: ['medieval'],
      levels: ['Volleys of arrows at the nearest dead.', '+1 arrow', '+6 damage', '+1 pierce', '+2 arrows', '+8 damage, -20% cooldown'],
      stats: function (l) { return { dmg: 12 + (l >= 3 ? 6 : 0) + (l >= 6 ? 8 : 0), cd: l >= 6 ? 0.75 : 0.95, amount: 2 + (l >= 2 ? 1 : 0) + (l >= 5 ? 2 : 0), pierce: 1 + (l >= 4 ? 1 : 0) }; }
    },
    flail: {
      name: 'Flail', icon: '⛓️', color: '#8a9098', kind: 'Medieval · Orbit', max: 6, eras: ['medieval'],
      levels: ['A spiked ball on a chain whirls around you.', '+8 damage', '+1 flail', '+20% reach', '+1 flail, faster spin', '+12 damage, crushing knockback'],
      stats: function (l) { return { dmg: 22 + (l >= 2 ? 8 : 0) + (l >= 6 ? 12 : 0), amount: 1 + (l >= 3 ? 1 : 0) + (l >= 5 ? 1 : 0), radius: 90 * (l >= 4 ? 1.2 : 1), spin: l >= 5 ? 3.4 : 2.6, on: 999, cycle: 999, kb: l >= 6 ? 160 : 100 }; }
    },
    trebuchet: {
      name: 'Trebuchet', icon: '🪨', color: '#8a7a5a', kind: 'Medieval · Siege', max: 6, eras: ['medieval'],
      levels: ['Hurls huge boulders that flatten the horde.', '+15 damage', '+20% impact', '-20% cooldown', '+1 boulder', '+25 damage'],
      stats: function (l) { return { dmg: 55 + (l >= 2 ? 15 : 0) + (l >= 6 ? 25 : 0), cd: l >= 4 ? 2.4 : 3.0, amount: 1 + (l >= 5 ? 1 : 0), radius: 75 * (l >= 3 ? 1.2 : 1) }; }
    },
    holyWater: {
      name: 'Holy Water', icon: '💧', color: '#7ad0ff', kind: 'Medieval · Area', max: 6, eras: ['medieval'],
      levels: ['Blessed flasks leave pools that sear and slow the dead.', '+1 flask', '+20% pool size', '+4 damage', '+1 flask, longer pools', '+6 damage, stronger slow'],
      stats: function (l) { return { dmg: 8 + (l >= 4 ? 4 : 0) + (l >= 6 ? 6 : 0), cd: 2.4, amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), radius: 50 * (l >= 3 ? 1.2 : 1), life: 3 + (l >= 5 ? 1 : 0), slow: l >= 6 ? 2 : 1.2 }; }
    },
    throwingAxes: {
      name: 'Throwing Axes', icon: '🪓', color: '#b0b4ba', kind: 'Medieval · Boomerang', max: 6, eras: ['medieval'],
      levels: ['Spinning axes fly out and back.', '+1 axe', '+8 damage', 'Axes fly further', '+1 axe', '+10 damage, -20% cooldown'],
      stats: function (l) { return { dmg: 20 + (l >= 3 ? 8 : 0) + (l >= 6 ? 10 : 0), cd: l >= 6 ? 1.2 : 1.5, amount: 1 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), life: l >= 4 ? 1.6 : 1.25 }; }
    },
    // Medieval evolutions
    caliburn: { name: 'Caliburn', icon: '⚔️', color: '#fff0a0', kind: 'Evolved · Melee', max: 1, evolved: true, eras: ['medieval'],
      levels: ['The sword in the stone: huge arcs on both sides and a cutting wave of light.'],
      stats: function () { return { dmg: 45, cd: 0.8, radius: 120, both: true, arc: 3.0, wave: true }; } },
    arrowStorm: { name: 'Arrow Storm', icon: '🎯', color: '#c8a060', kind: 'Evolved · Ranged', max: 1, evolved: true, eras: ['medieval'],
      levels: ['The sky darkens with arrows that rain on every zombie in sight.'],
      stats: function () { return { dmg: 22, cd: 0.6, amount: 10, pierce: 1 }; } },
    morningStar: { name: 'Morning Star Maelstrom', icon: '🌟', color: '#c8d0d8', kind: 'Evolved · Orbit', max: 1, evolved: true, eras: ['medieval'],
      levels: ['Three flails whirl around you in a storm of iron.'],
      stats: function () { return { dmg: 40, amount: 3, radius: 115, spin: 3.6, on: 999, cycle: 999, kb: 180 }; } },
    siegeEngine: { name: 'Siege Engine', icon: '🏰', color: '#a08a6a', kind: 'Evolved · Siege', max: 1, evolved: true, eras: ['medieval'],
      levels: ['A full siege battery: three flaming boulders at a time.'],
      stats: function () { return { dmg: 90, cd: 2.0, amount: 3, radius: 95, burn: 8 }; } },
    sanctified: { name: 'Sanctified Ground', icon: '✝️', color: '#bfefff', kind: 'Evolved · Area', max: 1, evolved: true, eras: ['medieval'],
      levels: ['Holy pools that freeze the dead and heal you while you stand in them.'],
      stats: function () { return { dmg: 16, cd: 2.0, amount: 4, radius: 75, life: 4.5, slow: 2.5, heal: true }; } },
    axeWhirlwind: { name: 'Whirlwind of Axes', icon: '🌪️', color: '#d8dce2', kind: 'Evolved · Boomerang', max: 1, evolved: true, eras: ['medieval'],
      levels: ['Six axes spin out in every direction and come home.'],
      stats: function () { return { dmg: 34, cd: 1.1, amount: 6, life: 1.7 }; } }
  };
  for (var k in W) {
    ZN.WEAPONS[k] = W[k];
    if (W[k].evolved) {   // evolutions get 5 levels like the others
      (function (w) {
        var base = w.stats; w.max = ZN.EVO_MAX;
        w.levels = [w.levels[0], '+20% damage', '+20% damage, -10% cooldown', '+20% damage, +1 projectile', '+20% damage, -10% cooldown, +15% area'];
        w.stats = function (l) {
          var s = base(1), m = 1 + 0.2 * ((l || 1) - 1);
          if (s.dmg) s.dmg *= m;
          if (l >= 3 && s.cd) s.cd *= 0.9; if (l >= 5 && s.cd) s.cd *= 0.9;
          if (l >= 4 && s.amount) s.amount += 1;
          if (l >= 5 && s.radius) s.radius *= 1.15;
          return s;
        };
      })(W[k]);
    }
  }
  ZN.EVOLUTIONS.push(
    { from: ['longsword'], passive: 'fullEnglish', into: 'caliburn' },
    { from: ['longbow'], passive: 'ammoBelt', into: 'arrowStorm' },
    { from: ['flail'], passive: 'brolly', into: 'morningStar' },
    { from: ['trebuchet'], passive: 'unionCape', into: 'siegeEngine' },
    { from: ['holyWater'], passive: 'tea', into: 'sanctified' },
    { from: ['throwingAxes'], passive: 'wellies', into: 'axeWhirlwind' }
  );
  ZN.UNLOCKS[1].push('longsword', 'longbow');
  ZN.UNLOCKS[2].push('holyWater');
  ZN.UNLOCKS[3].push('throwingAxes');
  ZN.UNLOCKS[4].push('flail');
  ZN.UNLOCKS[6].push('trebuchet');
})();

// ---------------------------------------------------------------- Medieval enemies
ZN.ENEMIES.plague       = { name: 'Plague Shambler', hp: 13, speed: 38, dmg: 8, r: 12, xp: 1, color: '#5a5a3a', skin: '#b0b08a', flair: 'plague' };
ZN.ENEMIES.skeleton     = { name: 'Skeleton', hp: 8, speed: 80, dmg: 6, r: 10, xp: 1, color: '#d8d4c4', skin: '#ece8da', pants: '#c8c4b4' };
ZN.ENEMIES.rat          = { name: 'Plague Rat', hp: 5, speed: 100, dmg: 4, r: 8, xp: 1, color: '#5a4a3a', skin: '#8a7a6a' };
ZN.ENEMIES.ghoulKnight  = { name: 'Ghoul Knight', hp: 80, speed: 30, dmg: 18, r: 20, xp: 5, color: '#7a1a1a', skin: '#8fbf72', metal: '#9aa0a8', pants: '#6a7078', armorPct: 0.25 };
ZN.ENEMIES.archer       = { name: 'Zombie Archer', hp: 18, speed: 36, dmg: 6, r: 12, xp: 3, color: '#3a5a2a', skin: '#a8b890', ranged: true, flair: 'archer', shotColor: '#c8a060' };
ZN.ENEMIES.plagueBearer = { name: 'Plague Bearer', hp: 34, speed: 30, dmg: 8, r: 16, xp: 3, color: '#4a4a2a', skin: '#a8a070', explodes: true, gas: true, flair: 'bearer' };
ZN.ENEMIES.wraith       = { name: 'Wraith', hp: 16, speed: 46, dmg: 8, r: 12, xp: 3, color: '#4a3a5a', skin: '#8a7aa0', shape: 'banshee', flyer: true };

// ---------------------------------------------------------------- Medieval bosses + relics
ZN.BOSSES.blackKnight = { name: 'The Black Knight', hpMul: 1.1, speed: 46, r: 38, color: '#1a1a20', skin: '#4a4a52', shape: 'blackKnight', abilities: ['charge', 'shield', 'slam'], minion: 'brute' };
ZN.BOSSES.plagueKing  = { name: 'The Plague King', hpMul: 1.15, speed: 40, r: 38, color: '#4a4a1a', skin: '#a8a060', shape: 'plagueKing', abilities: ['poison', 'summon', 'homing'], minion: 'bloater', shot: '#9be03a' };
ZN.BOSSES.wyrm        = { name: 'The Wyrm', hpMul: 1.15, speed: 50, r: 38, color: '#8a1a1a', skin: '#c84a2a', shape: 'worm', abilities: ['dive', 'volley', 'charge'], minion: 'crawler', shot: '#ff8a2a' };
ZN.BOSSES.witchfinder = { name: 'The Witchfinder General', hpMul: 0.95, speed: 56, r: 30, color: '#14141a', skin: '#e0d8c8', shape: 'jack', abilities: ['leap', 'homing', 'kegs'], minion: 'runner', shot: '#ff6a2a' };
ZN.BOSSES.pictish     = { name: 'The Pictish Warlord', hpMul: 1.2, speed: 52, r: 36, color: '#2a3a6a', skin: '#6a8ad8', shape: 'zombie', abilities: ['pounce', 'frenzy', 'summon'], minion: 'runner' };
ZN.BOSSES.druidMona   = { name: 'The Druid of Mona', hpMul: 1.0, speed: 40, r: 34, color: '#3a4a2a', skin: '#a8b0a0', shape: 'druid', abilities: ['tentacles', 'heal', 'volley'], minion: 'shambler', shot: '#7dff8a' };
ZN.RELICS.blackKnight = { name: "Black Knight's Gauntlet", icon: '🧤', desc: '+3 armour', apply: function (s) { s.armor += 3; } };
ZN.RELICS.plagueKing  = { name: 'Plague Doctor Mask', icon: '🎭', desc: '+0.6 HP/s regeneration', apply: function (s) { s.regen += 0.6; } };
ZN.RELICS.wyrm        = { name: 'Wyrm Heart', icon: '❤️‍🔥', desc: '+12% damage, +10% max HP', apply: function (s) { s.might += 0.12; s.maxHp *= 1.1; } };
ZN.RELICS.witchfinder = { name: "Witchfinder's Lantern", icon: '🏮', desc: '+10% crit chance', apply: function (s) { s.crit += 0.1; } };
ZN.RELICS.pictish     = { name: 'Pictish Woad', icon: '🔵', desc: '+15% move speed', apply: function (s) { s.speed *= 1.15; } };
ZN.RELICS.druidMona   = { name: 'Mistletoe Crown', icon: '🌿', desc: '-12% weapon cooldown', apply: function (s) { s.cooldown *= 0.88; } };

// ---------------------------------------------------------------- Medieval lieutenants
ZN.MINIBOSSES.executioner = { name: 'The Executioner', color: '#1a1a1a', skin: '#c89a7a', accessory: 'executioner', abilities: ['charge', 'slam'], minion: 'runner' };
ZN.MINIBOSSES.monk        = { name: 'The Mad Monk', color: '#5a3a1a', skin: '#c8a888', accessory: 'monk', abilities: ['heal', 'poison', 'summon'], minion: 'shambler' };
ZN.MINIBOSSES.taxman      = { name: "The King's Tax Collector", color: '#6a1a5a', skin: '#c8a090', accessory: 'taxman', abilities: ['summon', 'frenzy'], minion: 'runner' };
ZN.MINIBOSSES.jester      = { name: 'The Jester', color: '#c8202e', skin: '#e0c8a0', accessory: 'jester', abilities: ['pounce', 'homing'], minion: 'crawler', speed: 56, shot: '#ffd23a' };
ZN.ERAS.modern.minis = Object.keys(ZN.MINIBOSSES).filter(function (k) { return ZN.ERAS.medieval.minis.indexOf(k) < 0; });

// Achievements for eras (Liberator now counts every era)
(function () {
  var lib = ZN.achievementById('liberator');
  lib.desc = 'Liberate {n} counties across all eras.';
  lib.value = function (x) { return ZN.Save.totalCleared(); };
  lib.tiers = [[1, { coins: 50 }], [10, { coins: 200 }], [25, { coins: 500 }], [69, { coins: 1500 }], [138, { coins: 6000 }], [207, { coins: 15000 }]];
  ZN.achievementById('hunter').tiers = [[1, { coins: 100 }], [5, { coins: 300 }], [12, { coins: 1000 }], [20, { coins: 3000 }], [30, { coins: 8000 }]];
  ZN.achievementById('relics').tiers = [[3, { coins: 300 }], [8, { coins: 1000 }], [16, { coins: 2500 }], [24, { coins: 6000 }], [30, { coins: 12000 }]];
  ZN.ACHIEVEMENTS.push({ id: 'rusher', icon: '🏆', name: 'Boss Rusher', desc: 'Clear Boss Rush {n} times.',
    value: function (x) { return x.stats.rushClears || 0; },
    tiers: [[1, { coins: 1000 }], [5, { coins: 4000 }], [20, { coins: 15000 }]] });
  ZN.ACHIEVEMENTS.push({ id: 'stand', icon: '🛡️', name: 'Last One Standing', desc: 'Survive {n} waves in a single Last Stand.',
    value: function (x) { var r = (x.records && x.records.stand) || {}, b = 0; for (var k in r) b = Math.max(b, r[k]); return b; },
    tiers: [[10, { coins: 800 }], [20, { coins: 3000 }], [30, { coins: 10000 }]] });
  ZN.ACHIEVEMENTS.push({ id: 'hardcore', icon: '💀', name: 'Iron Will', desc: 'Win {n} Hardcore missions.',
    value: function (x) { return x.stats.hardcoreWins || 0; },
    tiers: [[1, { coins: 500 }], [10, { coins: 3000 }], [25, { coins: 10000 }]] });
  ZN.ACHIEVEMENTS.push({ id: 'roulette', icon: '🎰', name: 'Lucky Spin', desc: 'Win {n} Weapon Roulette missions.',
    value: function (x) { return x.stats.rouletteWins || 0; },
    tiers: [[1, { coins: 400 }], [10, { coins: 2500 }], [25, { coins: 8000 }]] });
  ZN.ACHIEVEMENTS.push({ id: 'express', icon: '🚂', name: 'Express Delivery', desc: 'Win {n} Zombies Express replays.',
    value: function (x) { return x.stats.expressWins || 0; },
    tiers: [[1, { coins: 300 }], [10, { coins: 1500 }], [50, { coins: 6000 }]] });
  ZN.ACHIEVEMENTS.push({ id: 'traveller', icon: '⏳', name: 'Time Traveller', desc: 'Liberate {n} counties in every available era.',
    value: function (x) { return Math.min.apply(null, ZN.availableEras().map(function (e) { return ZN.Save.clearedIn(e); })); },
    tiers: [[1, { coins: 500 }], [10, { coins: 2500 }], [69, { coins: 20000 }]] });
})();


// ---------------------------------------------------------------- Future weapons
(function () {
  var W = {
    laserPistol: {
      name: 'Laser Pistol', icon: '🔫', color: '#3af0ff', kind: 'Future · Ranged', max: 6, eras: ['future'],
      levels: ['Rapid piercing laser bolts at the nearest machine.', '+1 bolt', '+5 damage', '+1 pierce', '-20% cooldown', '+1 bolt, +6 damage'],
      stats: function (l) { return { dmg: 11 + (l >= 3 ? 5 : 0) + (l >= 6 ? 6 : 0), cd: l >= 5 ? 0.42 : 0.52, amount: 1 + (l >= 2 ? 1 : 0) + (l >= 6 ? 1 : 0), pierce: 2 + (l >= 4 ? 1 : 0) }; }
    },
    plasmaCannon: {
      name: 'Plasma Cannon', icon: '🟣', color: '#c05aff', kind: 'Future · Explosive', max: 6, eras: ['future'],
      levels: ['Slow plasma orbs that burst on impact.', '+10 damage', '+20% blast', '-20% cooldown', '+1 orb', '+15 damage, bigger blast'],
      stats: function (l) { return { dmg: 30 + (l >= 2 ? 10 : 0) + (l >= 6 ? 15 : 0), cd: l >= 4 ? 1.5 : 1.9, amount: 1 + (l >= 5 ? 1 : 0), radius: 55 * (l >= 3 ? 1.2 : 1) * (l >= 6 ? 1.15 : 1) }; }
    },
    railgun: {
      name: 'Railgun', icon: '⚡', color: '#7affd8', kind: 'Future · Beam', max: 6, eras: ['future'],
      levels: ['A hypersonic slug that pierces everything in a line.', '+15 damage', 'Longer, wider beam', '-20% cooldown', '+1 beam', '+25 damage'],
      stats: function (l) { return { dmg: 40 + (l >= 2 ? 15 : 0) + (l >= 6 ? 25 : 0), cd: l >= 4 ? 1.6 : 2.0, amount: 1 + (l >= 5 ? 1 : 0), len: 420 * (l >= 3 ? 1.2 : 1), width: 10 * (l >= 3 ? 1.3 : 1) }; }
    },
    droneSwarm: {
      name: 'Drone Swarm', icon: '🛸', color: '#9ad0ff', kind: 'Future · Companions', max: 6, eras: ['future'],
      levels: ['Combat drones circle you and zap nearby machines.', '+1 drone', '+5 damage', 'Faster firing', '+1 drone', '+8 damage'],
      stats: function (l) { return { dmg: 9 + (l >= 3 ? 5 : 0) + (l >= 6 ? 8 : 0), count: 2 + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0), cd: 0.4, life: 9999, fire: l >= 4 ? 0.45 : 0.6 }; }
    },
    gravityWell: {
      name: 'Gravity Well', icon: '🌀', color: '#8a7aff', kind: 'Future · Control', max: 6, eras: ['future'],
      levels: ['Opens a vortex that drags the horde together and crushes it.', '+4 damage', '+20% pull radius', 'Lasts longer', '+1 well', '+6 damage, stronger pull'],
      stats: function (l) { return { dmg: 7 + (l >= 2 ? 4 : 0) + (l >= 6 ? 6 : 0), cd: 4.0, amount: 1 + (l >= 5 ? 1 : 0), radius: 95 * (l >= 3 ? 1.2 : 1), life: 2.5 + (l >= 4 ? 1 : 0), pull: l >= 6 ? 150 : 100 }; }
    },
    naniteCloud: {
      name: 'Nanite Cloud', icon: '🌫️', color: '#7affa0', kind: 'Future · Aura', max: 6, eras: ['future'],
      levels: ['A swarm of nanites eats nearby machines and patches you up.', '+20% radius', '+3 damage', 'Repairs you faster', '+20% radius', '+5 damage'],
      stats: function (l) { return { dmg: 5 + (l >= 3 ? 3 : 0) + (l >= 6 ? 5 : 0), tick: 0.45, radius: 70 * (l >= 2 ? 1.2 : 1) * (l >= 5 ? 1.2 : 1), heal: l >= 4 ? 0.5 : 0.25 }; }
    },
    // Future evolutions
    photonStorm: { name: 'Photon Storm', icon: '🌠', color: '#bff8ff', kind: 'Evolved · Ranged', max: 1, evolved: true, eras: ['future'],
      levels: ['Lasers fire in a full ring as well as at your target.'],
      stats: function () { return { dmg: 20, cd: 0.4, amount: 4, pierce: 4, ring: 8 }; } },
    sunCannon: { name: 'Sun Cannon', icon: '☀️', color: '#ffd23a', kind: 'Evolved · Explosive', max: 1, evolved: true, eras: ['future'],
      levels: ['Miniature suns that explode and leave burning plasma behind.'],
      stats: function () { return { dmg: 60, cd: 1.3, amount: 2, radius: 85, burn: 10 }; } },
    massDriver: { name: 'Mass Driver', icon: '💥', color: '#c8fff0', kind: 'Evolved · Beam', max: 1, evolved: true, eras: ['future'],
      levels: ['A fan of three colossal rail beams that knock the horde flying.'],
      stats: function () { return { dmg: 80, cd: 1.4, amount: 3, len: 560, width: 18 }; } },
    hiveMind: { name: 'Hive Mind', icon: '🐝', color: '#d0e8ff', kind: 'Evolved · Companions', max: 1, evolved: true, eras: ['future'],
      levels: ['Six linked drones fire in perfect sync.'],
      stats: function () { return { dmg: 18, count: 6, cd: 0.25, life: 9999, fire: 0.35 }; } },
    singularity: { name: 'Singularity', icon: '🕳️', color: '#b0a0ff', kind: 'Evolved · Control', max: 1, evolved: true, eras: ['future'],
      levels: ['A black hole drags everything in, then collapses in a huge blast.'],
      stats: function () { return { dmg: 14, cd: 3.5, amount: 2, radius: 140, life: 3.2, pull: 190, collapse: 90 }; } },
    greyGoo: { name: 'Grey Goo', icon: '🧫', color: '#b8f8c8', kind: 'Evolved · Aura', max: 1, evolved: true, eras: ['future'],
      levels: ['A vast nanite tide that dissolves the horde and keeps you repaired.'],
      stats: function () { return { dmg: 14, tick: 0.35, radius: 125, heal: 1 }; } }
  };
  for (var k in W) {
    ZN.WEAPONS[k] = W[k];
    if (W[k].evolved) {
      (function (w) {
        var base = w.stats; w.max = ZN.EVO_MAX;
        w.levels = [w.levels[0], '+20% damage', '+20% damage, -10% cooldown', '+20% damage, +1 projectile', '+20% damage, -10% cooldown, +15% area'];
        w.stats = function (l) {
          var s = base(1), m = 1 + 0.2 * ((l || 1) - 1);
          if (s.dmg) s.dmg *= m;
          if (l >= 3 && s.cd) s.cd *= 0.9; if (l >= 5 && s.cd) s.cd *= 0.9;
          if (l >= 4 && s.amount) s.amount += 1;
          if (l >= 4 && s.count) s.count += 1;
          if (l >= 5 && s.radius) s.radius *= 1.15;
          return s;
        };
      })(W[k]);
    }
  }
  ZN.EVOLUTIONS.push(
    { from: ['laserPistol'], passive: 'ammoBelt', into: 'photonStorm' },
    { from: ['plasmaCannon'], passive: 'unionCape', into: 'sunCannon' },
    { from: ['railgun'], passive: 'fullEnglish', into: 'massDriver' },
    { from: ['droneSwarm'], passive: 'pocketWatch', into: 'hiveMind' },
    { from: ['gravityWell'], passive: 'fuelCan', into: 'singularity' },
    { from: ['naniteCloud'], passive: 'tea', into: 'greyGoo' }
  );
  ZN.UNLOCKS[1].push('laserPistol');
  ZN.UNLOCKS[2].push('plasmaCannon');
  ZN.UNLOCKS[3].push('droneSwarm');
  ZN.UNLOCKS[4].push('railgun');
  ZN.UNLOCKS[5].push('naniteCloud');
  ZN.UNLOCKS[7].push('gravityWell');
})();

// ---------------------------------------------------------------- Future enemies
ZN.ENEMIES.cyber       = { name: 'Cyber Zombie', hp: 13, speed: 40, dmg: 8, r: 12, xp: 1, color: '#3a4a5a', skin: '#9ab0b8', metal: '#7a8a9a', pants: '#2a3040', flair: 'cyber' };
ZN.ENEMIES.synth       = { name: 'Synth Runner', hp: 8, speed: 82, dmg: 6, r: 10, xp: 1, color: '#d8dce4', skin: '#e8ecf0', pants: '#3af0ff', flair: 'synth' };
ZN.ENEMIES.nano        = { name: 'Nano Swarm', hp: 5, speed: 100, dmg: 4, r: 8, xp: 1, color: '#2a3a3a', skin: '#5affc8', shape: 'nano', flyer: true };
ZN.ENEMIES.mech        = { name: 'Mech Brute', hp: 85, speed: 28, dmg: 18, r: 20, xp: 5, color: '#4a5260', skin: '#8a96a8', metal: '#c8d0dc', pants: '#3a4250', armorPct: 0.3, flair: 'mech' };
ZN.ENEMIES.plasma      = { name: 'Plasma Spitter', hp: 18, speed: 36, dmg: 6, r: 12, xp: 3, color: '#3a2a5a', skin: '#a890d8', ranged: true, flair: 'plasma', shotColor: '#c05aff' };
ZN.ENEMIES.hoverBomber = { name: 'Hover Bomber', hp: 30, speed: 34, dmg: 8, r: 15, xp: 3, color: '#5a4a2a', skin: '#ffb03a', explodes: true, shape: 'hoverBomber', flyer: true };
ZN.ENEMIES.drone       = { name: 'Rogue Drone', hp: 14, speed: 52, dmg: 7, r: 11, xp: 3, color: '#2a3040', skin: '#ff3a5a', shape: 'drone', flyer: true };

// ---------------------------------------------------------------- Future bosses + relics
ZN.BOSSES.overmind     = { name: 'The Overmind', hpMul: 1.1, speed: 38, r: 38, color: '#2a1a4a', skin: '#ff6ad8', shape: 'overmind', abilities: ['homing', 'summon', 'volley'], minion: 'runner', shot: '#ff6ad8', flyer: true };
ZN.BOSSES.mechaKraken  = { name: 'Mecha-Kraken', hpMul: 1.2, speed: 40, r: 42, color: '#3a4a5a', skin: '#8aa0b8', shape: 'kraken', abilities: ['tentacles', 'volley', 'summon'], minion: 'crawler', shot: '#3af0ff' };
ZN.BOSSES.chromeDragon = { name: 'The Chrome Dragon', hpMul: 1.15, speed: 50, r: 38, color: '#8a96a8', skin: '#d8e0ec', shape: 'worm', abilities: ['dive', 'volley', 'charge'], minion: 'crawler', shot: '#3af0ff' };
ZN.BOSSES.replicant    = { name: 'The Replicant Queen', hpMul: 0.95, speed: 56, r: 30, color: '#e0e4ec', skin: '#f0d8d8', shape: 'replicant', abilities: ['leap', 'homing', 'frenzy'], minion: 'runner', shot: '#ff3a5a' };
ZN.BOSSES.colossus     = { name: 'Nanite Colossus', hpMul: 1.25, speed: 36, r: 40, color: '#3e3e46', skin: '#5affc8', shape: 'golem', abilities: ['slam', 'heal', 'summon'], minion: 'crawler' };
ZN.BOSSES.sentinel     = { name: 'Sentinel Prime', hpMul: 1.1, speed: 46, r: 38, color: '#c8d0dc', skin: '#ff3a3a', shape: 'sentinel', abilities: ['charge', 'shield', 'kegs'], minion: 'brute', shot: '#ff3a3a' };
ZN.RELICS.overmind     = { name: 'Overmind Core', icon: '🧠', desc: '+15% XP and +10% crit chance', apply: function (s) { s.growth += 0.15; s.crit += 0.1; } };
ZN.RELICS.mechaKraken  = { name: 'Hydraulic Tentacle', icon: '🦾', desc: '+1 projectile', apply: function (s) { s.amount += 1; } };
ZN.RELICS.chromeDragon = { name: 'Chrome Scale', icon: '🪞', desc: '+2 armour, +10% max HP', apply: function (s) { s.armor += 2; s.maxHp *= 1.1; } };
ZN.RELICS.replicant    = { name: "Replicant's Eye", icon: '👁️', desc: '+20% crit damage, +6% crit chance', apply: function (s) { s.critDmg = (s.critDmg || 0) + 0.2; s.crit += 0.06; } };
ZN.RELICS.colossus     = { name: 'Nanite Vial', icon: '🧪', desc: '+0.8 HP/s regeneration', apply: function (s) { s.regen += 0.8; } };
ZN.RELICS.sentinel     = { name: 'Sentinel Targeting Chip', icon: '💾', desc: '+15% area, +10% duration', apply: function (s) { s.area *= 1.15; s.duration *= 1.1; } };

// ---------------------------------------------------------------- Future lieutenants
ZN.MINIBOSSES.enforcer = { name: 'Enforcer Droid', color: '#2a3a5a', skin: '#8a9ab0', accessory: 'enforcer', abilities: ['charge', 'slam'], minion: 'runner' };
ZN.MINIBOSSES.hacker   = { name: 'The Hacker', color: '#1a1a1a', skin: '#c8b8a8', accessory: 'hacker', abilities: ['homing', 'summon'], minion: 'crawler', shot: '#5aff8a' };
ZN.MINIBOSSES.medic    = { name: 'Cyborg Medic', color: '#e0e4ec', skin: '#b8c0c8', accessory: 'medic', abilities: ['heal', 'summon'], minion: 'shambler' };
ZN.MINIBOSSES.riotBot  = { name: 'Riot Bot', color: '#1a2a4a', skin: '#5a6a8a', accessory: 'riotBot', abilities: ['pounce', 'frenzy'], minion: 'runner', speed: 52 };
ZN.ERAS.modern.minis = ZN.ERAS.modern.minis.filter(function (k) { return ZN.ERAS.future.minis.indexOf(k) < 0; });
