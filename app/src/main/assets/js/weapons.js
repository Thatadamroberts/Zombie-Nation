// Zombie Nation - weapon behaviours (fire logic + persistent visuals)
'use strict';
(function (ZN) {
  var U = ZN.util, TAU = U.TAU, rand = U.rand;

  function ready(g, w, cd, dt) {
    w.t -= dt;
    if (w.t > 0) return false;
    w.t = cd * g.stat.cooldown;
    return true;
  }

  function facing(g) { return Math.atan2(g.player.fy, g.player.fx); }

  function shoot(g, ang, o) {
    g.projectiles.push({ x: g.player.x, y: g.player.y, vx: Math.cos(ang) * o.speed, vy: Math.sin(ang) * o.speed,
      r: o.r, dmg: o.dmg, pierce: o.pierce, life: o.life, hit: {}, kind: o.kind, color: o.color, kb: o.kb || 0,
      burn: o.burn, slow: o.slow, freeze: o.freeze, silent: o.silent, grow: o.grow, drag: o.drag, maxLife: o.life,
      speed: o.speed, boomerang: o.boomerang, chain: o.chain, homing: o.homing, bounce: o.bounce, crit: o.crit, critMul: o.critMul, explode: o.explode });
  }

  // Melee arc. Returns enemies hit.
  function slash(g, ang, radius, arc, dmg, opts, color) {
    var p = g.player, hits = [];
    g.queryEnemies(p.x, p.y, radius, function (e) {
      var d = Math.sqrt((e.x - p.x) * (e.x - p.x) + (e.y - p.y) * (e.y - p.y)) || 1;
      var da = Math.abs(U.angDiff(Math.atan2(e.y - p.y, e.x - p.x), ang));
      if (da <= arc / 2 + Math.atan(e.r / d)) hits.push(e);
    });
    hits.forEach(function (e) { g.damage(e, dmg, opts); });
    g.effects.push({ kind: 'slash', ang: ang, arc: arc, r: radius, t: 0, T: 0.18, color: color });
    return hits;
  }

  // Lightning hops from enemy to enemy
  function chain(g, from, count, dmg, range, color) {
    var hit = {}; hit[from.id] = 1;
    var cur = from;
    for (var i = 0; i < count; i++) {
      var nx = g.nearestEnemy(cur.x, cur.y, range, hit);
      if (!nx) break;
      hit[nx.id] = 1;
      g.effects.push({ kind: 'zap', x1: cur.x, y1: cur.y, x2: nx.x, y2: nx.y, t: 0, T: 0.18, color: color });
      g.damage(nx, dmg, { color: '#fff799', silent: true });
      cur = nx;
    }
  }

  ZN.chainLightning = chain;

  // Hits enemies within w of the segment (x1,y1)-(x2,y2)
  function beam(g, x1, y1, x2, y2, width, fn) {
    var dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
    for (var i = 0; i < g.enemies.length; i++) {
      var e = g.enemies[i];
      if (e.dead || e.submerged) continue;
      var t = U.clamp(((e.x - x1) * dx + (e.y - y1) * dy) / L2, 0, 1);
      var px = x1 + dx * t - e.x, py = y1 + dy * t - e.y, rr = width + e.r;
      if (px * px + py * py <= rr * rr) fn(e);
    }
  }

  function orbit(g, w, s, dt, color, drawKind) {
    var p = g.player, area = g.stat.area, R = s.radius * area;
    w.cyc = (w.cyc || 0) + dt;
    var on = s.on * g.stat.duration, cycle = Math.max(s.cycle * g.stat.cooldown, on + 0.5);
    if (s.on < 999 && w.cyc > cycle) w.cyc = 0;
    w.active = s.on >= 999 || w.cyc < on;
    if (!w.active) return;
    w.ang = (w.ang || 0) + s.spin * dt;
    var n = s.amount + g.stat.amount;
    w.n = n; w.R = R;
    for (var i = 0; i < n; i++) {
      var a = w.ang + i * TAU / n, bx = p.x + Math.cos(a) * R, by = p.y + Math.sin(a) * R;
      g.queryEnemies(bx, by, 14 * area, function (e) {
        if ((e.hc[w.id] || 0) > g.time) return;
        e.hc[w.id] = g.time + 0.45;
        g.damage(e, s.dmg, { kb: s.kb || 60, kx: e.x - p.x, ky: e.y - p.y });
      });
    }
  }

  function aura(g, w, s, dt) {
    var p = g.player, R = s.radius * g.stat.area;
    w.R = R;
    w.t -= dt;
    if (w.t > 0) return;
    w.t = s.tick;
    var hits = 0;
    g.queryEnemies(p.x, p.y, R, function (e) {
      hits++;
      g.damage(e, s.dmg, { kb: s.kb ? 70 : 8, silent: true, color: '#e8f07a' });
    });
    if (s.heal && hits) p.hp = Math.min(g.stat.maxHp, p.hp + s.heal);
  }

  function throwBottles(g, s, count, color) {
    var p = g.player, R = s.radius * g.stat.area, life = s.life * g.stat.duration;
    ZN.Audio.play('throwW', 150);
    for (var i = 0; i < count; i++) {
      var target = g.randomEnemyOnScreen(), tx, ty;
      if (target && Math.abs(target.x - p.x) < 280 && Math.abs(target.y - p.y) < 280) { tx = target.x; ty = target.y; }
      else { var a = Math.random() * TAU, d = rand(60, 180); tx = p.x + Math.cos(a) * d; ty = p.y + Math.sin(a) * d; }
      var T = 0.45;
      g.effects.push({ kind: 'bottle', sx: p.x, sy: p.y, tx: tx, ty: ty, t: 0, T: T });
      (function (tx, ty, delay) {
        setTimeoutGame(g, delay, function () {
          g.pools.push({ x: tx, y: ty, r: R, life: life, tick: 0.35, tickT: 0, dmg: s.dmg, burn: s.burn || 0, slow: s.slow, freeze: s.freeze, heal: s.heal, color: color });
          ZN.Audio.play('glass', 120);
        });
      })(tx, ty, T);
    }
  }

  // Delayed actions that respect pause (driven by game time)
  function setTimeoutGame(g, delay, fn) {
    g.timers = g.timers || [];
    g.timers.push({ at: g.time + delay, fn: fn });
  }
  ZN.runGameTimers = function (g) {
    if (!g.timers || !g.timers.length) return;
    var keep = [];
    for (var i = 0; i < g.timers.length; i++) { if (g.timers[i].at <= g.time) g.timers[i].fn(); else keep.push(g.timers[i]); }
    g.timers = keep;
  };

  function flames(g, w, s, dt, big) {
    w.t -= dt;
    if (w.t > 0) return;
    w.t = s.cd;
    var p = g.player, range = 110 * s.range * g.stat.area;
    var tgt = g.nearestEnemy(p.x, p.y, range + 40);
    var base = tgt ? Math.atan2(tgt.y - p.y, tgt.x - p.x) : facing(g);
    var n = big ? 2 : 1;
    for (var i = 0; i < n; i++) {
      var speed = 260, life = range / speed;
      shoot(g, base + rand(-s.spread, s.spread) / 2, { speed: speed, r: big ? 9 : 6, dmg: s.dmg, pierce: 4, life: life,
        kind: 'flame', burn: s.burn, silent: true, grow: big ? 40 : 26, drag: 0.5 });
    }
  }

  function lightning(g, s, count, chains) {
    var area = g.stat.area, R = s.radius * area;
    for (var i = 0; i < count; i++) {
      var e = g.randomEnemyOnScreen();
      if (!e) return;
      var x = e.x, y = e.y;
      g.effects.push({ kind: 'strike', x: x, y: y, r: R, t: 0, T: 0.25 });
      g.queryEnemies(x, y, R, function (o) { g.damage(o, s.dmg, { color: '#cfe0ff', silent: true }); });
      if (chains && !e.dead) chain(g, e, chains, s.dmg * 0.5, 140, '#cfe0ff');
    }
    ZN.Audio.play('zap', 120);
  }

  // Horizontal lash to one or both sides (Bike Chain)
  function lash(g, w, s, dt, color) {
    if (!ready(g, w, s.cd, dt)) return;
    var p = g.player, side = p.fx >= 0 ? 1 : -1, sides = s.both ? [side, -side] : [side];
    sides.forEach(function (sd, i) {
      var L = s.len * g.stat.area, y = p.y - 4, x2 = p.x + sd * L, hits = 0, W = s.width * g.stat.area;
      beam(g, p.x, y, x2, y, W * 0.5 + 4, function (e) { g.damage(e, s.dmg, { kb: 60, kx: sd, ky: 0 }); hits++; });
      if (s.heal && hits) p.hp = Math.min(g.stat.maxHp, p.hp + s.heal * hits);
      g.effects.push({ kind: 'lash', x1: p.x, y: y, x2: x2, w: W, t: -i * 0.08, T: 0.28, color: color });
    });
    ZN.Audio.play('slash', 100);
  }

  function mines(g, w, s, dt, cluster) {
    var p = g.player, R = s.radius * g.stat.area;
    w.mines = w.mines || [];
    w.t -= dt;
    if (w.t <= 0 && w.mines.length < s.maxMines) {
      w.t = s.cd * g.stat.cooldown;
      var n = cluster ? 3 : 1;
      for (var k = 0; k < n; k++) w.mines.push({ x: p.x - p.fx * 14 + (cluster ? rand(-40, 40) : 0), y: p.y + 10 + (cluster ? rand(-30, 30) : 0), arm: 0.5 });
    }
    var keep = [];
    for (var i = 0; i < w.mines.length; i++) {
      var m = w.mines[i];
      m.arm -= dt;
      var trig = false;
      if (m.arm <= 0) g.queryEnemies(m.x, m.y, 14, function () { trig = true; });
      if (!trig) { keep.push(m); continue; }
      g.queryEnemies(m.x, m.y, R, function (e) { g.damage(e, s.dmg, { kb: 120, kx: e.x - m.x, ky: e.y - m.y, burn: s.burn, silent: true }); });
      g.effects.push({ kind: 'boom', x: m.x, y: m.y, r: R, t: 0, T: 0.35, color: cluster ? '#ffb03a' : '#ff8a2a' });
      g.emit(m.x, m.y, 6, '#5a4a3a', 160, 0.5, 3);
      g.shake = Math.max(g.shake, 3);
      ZN.Audio.play('boom', 90);
    }
    w.mines = keep;
  }

  function pigeons(g, w, s, dt) {
    if (!ready(g, w, s.cd, dt)) return;
    ZN.Audio.play('shoot', 400);
    var n = s.amount + g.stat.amount, base = facing(g);
    for (var i = 0; i < n; i++) {
      shoot(g, base + rand(-1.2, 1.2), { speed: 250, r: 7, dmg: s.dmg, pierce: s.pierce, life: 3.2, kind: 'pigeon', kb: 30, homing: true, silent: true });
    }
  }

  function sweep(g, w, s, dt) {
    var p = g.player, L = s.len * g.stat.area;
    w.ang = (w.ang || 0) + s.spin * dt; w.L = L; w.beams = s.beams;
    w.t -= dt;
    if (w.t > 0) return;
    w.t = 0.12;
    for (var b = 0; b < s.beams; b++) {
      var a = w.ang + b * TAU / s.beams;
      beam(g, p.x, p.y - 6, p.x + Math.cos(a) * L, p.y - 6 + Math.sin(a) * L, 10 * g.stat.area, function (e) {
        g.damage(e, s.dmg, { burn: s.burn, silent: true, color: '#fff3a0' });
      });
    }
  }

  function balls(g, w, s, dt, fast) {
    if (w.t > 0) { w.t -= dt; return; }
    var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 380);
    if (!tgt) return;
    w.t = s.cd * g.stat.cooldown;
    var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
    for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.25, { speed: fast ? 640 : 480, r: fast ? 6 : 5, dmg: s.dmg, pierce: s.bounces + 1,
      life: 2.5, kind: 'ball', kb: 40, bounce: true, silent: true });
    ZN.Audio.play('shoot', 90);
  }

  function gnomes(g, w, s, dt, army) {
    var p = g.player;
    w.turrets = w.turrets || [];
    w.t -= dt;
    if (w.t <= 0 && w.turrets.length < s.count) {
      w.t = s.cd * g.stat.cooldown;
      var a = Math.random() * TAU;
      w.turrets.push({ x: p.x + Math.cos(a) * 30, y: p.y + Math.sin(a) * 20, life: s.life * g.stat.duration, fireT: 0.3, slot: w.turrets.length });
    }
    var keep = [];
    for (var i = 0; i < w.turrets.length; i++) {
      var t = w.turrets[i];
      t.life -= dt;
      if (t.life <= 0) { g.emit(t.x, t.y, 6, '#c8202e', 80, 0.4, 3); continue; }
      if (army) {
        var ang = g.time * 0.8 + t.slot * TAU / s.count, tx = p.x + Math.cos(ang) * 55, ty = p.y + Math.sin(ang) * 40;
        t.x += (tx - t.x) * Math.min(1, dt * 6); t.y += (ty - t.y) * Math.min(1, dt * 6);
      }
      t.fireT -= dt;
      if (t.fireT <= 0) {
        var tg = g.nearestEnemy(t.x, t.y, 270);
        if (tg) {
          t.fireT = s.fire * g.stat.cooldown;
          var aa = Math.atan2(tg.y - t.y, tg.x - t.x), v = 520;
          g.projectiles.push({ x: t.x, y: t.y - 10, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, r: 4, dmg: s.dmg, pierce: 1, life: 0.8, maxLife: 0.8,
            hit: {}, kind: w.id === 'gnome' || w.id === 'gnomeArmy' ? 'bullet' : 'laser', color: w.id === 'gnome' || w.id === 'gnomeArmy' ? '#9be03a' : '#9ad0ff', kb: 15, silent: true });
          t.recoil = 0.1; ZN.Audio.play('shoot', 180);
        } else t.fireT = 0.2;
      }
      if (t.recoil > 0) t.recoil -= dt;
      keep.push(t);
    }
    w.turrets = keep;
  }

  function shotgun(g, w, s, dt, evo) {
    if (w.t > 0) { w.t -= dt; return; }
    var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 260);
    if (!tgt) return;
    w.t = s.cd * g.stat.cooldown;
    var base = Math.atan2(tgt.y - p.y, tgt.x - p.x), n = s.pellets + g.stat.amount * 2;
    for (var v = 0; v < s.volleys; v++) {
      (function (delay) {
        g.timers.push({ at: g.time + delay, fn: function () {
          for (var i = 0; i < n; i++) {
            shoot(g, base + (i / (n - 1) - 0.5) * 0.9 + rand(-0.05, 0.05), { speed: rand(430, 520), r: evo ? 4.5 : 3.5, dmg: s.dmg, pierce: s.pierce,
              life: 0.42, kind: 'pellet', color: evo ? '#ffb030' : '#f0e0a0', kb: evo ? 70 : 45, burn: s.burn, drag: 0.4, silent: true });
          }
          g.shake = Math.max(g.shake, evo ? 3 : 1.5);
          ZN.Audio.play('boom', 120);
        } });
      })(v * 0.18);
    }
  }

  function darts(g, w, s, dt) {
    if (w.t > 0) { w.t -= dt; return; }
    var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 360);
    if (!tgt) return;
    w.t = s.cd * g.stat.cooldown;
    var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
    for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.14, { speed: 560, r: 4, dmg: s.dmg, pierce: 1, life: 1.2, kind: 'dart',
      color: '#e05050', kb: 10, crit: s.crit, critMul: s.critMul, homing: s.homing, silent: true });
    ZN.Audio.play('shoot', 120);
  }

  // Seasonal: lobbed explosives (pumpkins, eggs)
  function lob(g, s, count, icon, onLand) {
    var p = g.player;
    ZN.Audio.play('shoot', 200);
    for (var i = 0; i < count; i++) {
      var tg = g.randomEnemyOnScreen(), tx, ty;
      if (tg && Math.abs(tg.x - p.x) < 300 && Math.abs(tg.y - p.y) < 300) { tx = tg.x; ty = tg.y; }
      else { var a = Math.random() * TAU, d = rand(60, 180); tx = p.x + Math.cos(a) * d; ty = p.y + Math.sin(a) * d; }
      g.effects.push({ kind: 'lob', sx: p.x, sy: p.y, tx: tx, ty: ty, t: 0, T: 0.5, icon: icon });
      (function (x, y) { setTimeoutGame(g, 0.5, function () { onLand(x, y); }); })(tx, ty);
    }
  }

  // ---------------- Medieval weapons
  function longsword(g, w, s, dt, evo) {
    if (!ready(g, w, s.cd, dt)) return;
    w.side = !w.side;
    var R = s.radius * g.stat.area, p = g.player, tgt = g.nearestEnemy(p.x, p.y, R * 1.6);
    var aim = tgt ? Math.atan2(tgt.y - p.y, tgt.x - p.x) : facing(g);
    var base = aim + (s.both ? 0 : (w.side ? 0.35 : -0.35));
    slash(g, base, R, s.arc, s.dmg, { kb: 60, color: '#ffffff' }, evo ? 'rgba(255,240,160,0.55)' : 'rgba(220,224,230,0.5)');
    if (s.both) slash(g, base + Math.PI, R, s.arc, s.dmg, { kb: 60, color: '#ffffff', silent: true }, evo ? 'rgba(255,240,160,0.55)' : 'rgba(220,224,230,0.5)');
    if (s.wave) shoot(g, base, { speed: 480, r: 12, dmg: s.dmg * 0.8, pierce: 9999, life: 0.55, kind: 'bolt', color: '#fff0a0', kb: 80, silent: true });
    ZN.Audio.play('slash', 100);
  }
  function longbow(g, w, s, dt) {
    if (w.t > 0) { w.t -= dt; return; }
    var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 420);
    if (!tgt) return;
    w.t = s.cd * g.stat.cooldown;
    var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
    for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.1, { speed: 560, r: 4, dmg: s.dmg, pierce: s.pierce, life: 1.0, kind: 'bolt', color: '#a07a4a', kb: 25, silent: true });
    ZN.Audio.play('shoot', 110);
  }
  function arrowStorm(g, w, s, dt) {
    if (!ready(g, w, s.cd, dt)) return;
    var n = s.amount + g.stat.amount * 2;
    for (var i = 0; i < n; i++) {
      var e = g.randomEnemyOnScreen();
      if (!e) break;
      g.projectiles.push({ x: e.x + rand(-6, 6), y: e.y - 160, vx: 0, vy: 640, r: 5, dmg: s.dmg, pierce: s.pierce, life: 0.3, maxLife: 0.3, hit: {}, kind: 'bolt', color: '#c8a060', kb: 10, silent: true });
    }
    ZN.Audio.play('shoot', 120);
  }
  function trebuchet(g, w, s, dt, evo) {
    if (!ready(g, w, s.cd, dt)) return;
    lob(g, s, s.amount + g.stat.amount, evo ? '☄️' : '🪨', function (x, y) {
      var R = s.radius * g.stat.area;
      g.queryEnemies(x, y, R, function (e) { g.damage(e, s.dmg, { kb: 160, kx: e.x - x, ky: e.y - y, burn: s.burn, silent: true }); });
      g.effects.push({ kind: 'boom', x: x, y: y, r: R, t: 0, T: 0.45, color: evo ? '#ff8a2a' : '#a08a6a' });
      g.emit(x, y, 12, '#7a6a4a', 180, 0.6, 4);
      g.shake = Math.max(g.shake, 5); ZN.Audio.play('boom', 90);
    });
  }
  function axes(g, w, s, dt) {
    if (!ready(g, w, s.cd, dt)) return;
    var n = s.amount + g.stat.amount, base = facing(g);
    for (var i = 0; i < n; i++) shoot(g, base + (n > 3 ? i * TAU / n : (i - (n - 1) / 2) * 0.5), { speed: 300, r: 10 * g.stat.area, dmg: s.dmg, pierce: 9999,
      life: s.life * g.stat.duration, kind: 'axe', kb: 70, boomerang: true, silent: true });
    ZN.Audio.play('slash', 100);
  }

  // ---------------- Future weapons
  function laser(g, w, s, dt, evo) {
    if (w.t > 0) { w.t -= dt; return; }
    var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 440);
    if (!tgt && !evo) return;
    w.t = s.cd * g.stat.cooldown;
    var n = s.amount + g.stat.amount, base = tgt ? Math.atan2(tgt.y - p.y, tgt.x - p.x) : facing(g), col = evo ? '#bff8ff' : '#3af0ff';
    for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.09, { speed: 640, r: 4, dmg: s.dmg, pierce: s.pierce, life: 0.8, kind: 'laser', color: col, kb: 12, silent: true });
    if (s.ring) { w.ringA = (w.ringA || 0) + 0.3; for (var k = 0; k < s.ring; k++) shoot(g, w.ringA + k * TAU / s.ring, { speed: 520, r: 4, dmg: s.dmg * 0.6, pierce: s.pierce, life: 0.7, kind: 'laser', color: '#ff9af0', kb: 8, silent: true }); }
    ZN.Audio.play('zap', 90);
  }
  function plasma(g, w, s, dt, evo) {
    if (w.t > 0) { w.t -= dt; return; }
    var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 400);
    if (!tgt) return;
    w.t = s.cd * g.stat.cooldown;
    var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x), col = evo ? '#ffd23a' : '#c05aff';
    for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.3, { speed: 260, r: evo ? 11 : 8, dmg: s.dmg * 0.5, pierce: 1, life: 1.6, kind: 'orb', color: col, kb: 20, silent: true,
      explode: { r: s.radius, dmg: s.dmg, burn: s.burn, color: col } });
    if (evo) { var tg2 = tgt; setTimeoutGame(g, 0.6, function () { if (!tg2.dead) g.pools.push({ x: tg2.x, y: tg2.y, r: s.radius * 0.6 * g.stat.area, life: 2.5 * g.stat.duration, tick: 0.4, tickT: 0, dmg: s.dmg * 0.15, burn: 0, color: '#ffb03a' }); }); }
    ZN.Audio.play('shoot', 120);
  }
  function rail(g, w, s, dt, evo) {
    if (w.t > 0) { w.t -= dt; return; }
    var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 460);
    if (!tgt) return;
    w.t = s.cd * g.stat.cooldown;
    var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x), L = s.len * g.stat.area, W = s.width * g.stat.area;
    for (var i = 0; i < n; i++) {
      var a = base + (i - (n - 1) / 2) * (evo ? 0.25 : 0.18), x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L;
      beam(g, p.x, p.y - 4, x2, y2, W, function (e) { g.damage(e, s.dmg, { kb: evo ? 160 : 90, kx: Math.cos(a), ky: Math.sin(a), silent: true, color: '#c8fff0' }); });
      g.effects.push({ kind: 'rail', x1: p.x, y1: p.y - 4, x2: x2, y2: y2, w: W, t: 0, T: 0.3, color: evo ? '#c8fff0' : '#7affd8' });
    }
    g.shake = Math.max(g.shake, evo ? 4 : 2);
    ZN.Audio.play('zap', 60);
  }
  function wells(g, w, s, dt, evo) {
    var p = g.player;
    w.wells = w.wells || [];
    w.t -= dt;
    if (w.t <= 0) {
      w.t = s.cd * g.stat.cooldown;
      for (var k = 0; k < s.amount + g.stat.amount; k++) {
        var e = g.randomEnemyOnScreen(), x, y;
        if (e) { x = e.x; y = e.y; } else { var a = Math.random() * TAU; x = p.x + Math.cos(a) * 140; y = p.y + Math.sin(a) * 140; }
        w.wells.push({ x: x, y: y, life: s.life * g.stat.duration, max: s.life * g.stat.duration, tick: 0 });
      }
      ZN.Audio.play('zap', 200);
    }
    var R = s.radius * g.stat.area, keep = [];
    for (var i = 0; i < w.wells.length; i++) {
      var wl = w.wells[i];
      wl.life -= dt; wl.tick -= dt;
      var hitNow = wl.tick <= 0; if (hitNow) wl.tick = 0.35;
      g.queryEnemies(wl.x, wl.y, R, function (o) {
        if (o.def.boss) return;
        var dx = wl.x - o.x, dy = wl.y - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d > 8) { var pull = Math.min(d, s.pull * dt); o.x += dx / d * pull; o.y += dy / d * pull; }
        if (hitNow) g.damage(o, s.dmg, { silent: true, color: '#b0a0ff' });
      });
      if (wl.life > 0) { keep.push(wl); continue; }
      if (s.collapse) {
        g.queryEnemies(wl.x, wl.y, R * 0.8, function (o) { g.damage(o, s.collapse, { kb: 140, kx: o.x - wl.x, ky: o.y - wl.y, silent: true }); });
        g.effects.push({ kind: 'ring', x: wl.x, y: wl.y, r: 6, maxR: R, t: 0, T: 0.4, color: '#b0a0ff' });
        g.shake = Math.max(g.shake, 4); ZN.Audio.play('boom', 90);
      }
    }
    w.wells = keep; w.R = R;
  }

  ZN.WEAPON_LOGIC = {
    laserPistol: function (g, w, s, dt) { laser(g, w, s, dt, false); },
    photonStorm: function (g, w, s, dt) { laser(g, w, s, dt, true); },
    plasmaCannon: function (g, w, s, dt) { plasma(g, w, s, dt, false); },
    sunCannon: function (g, w, s, dt) { plasma(g, w, s, dt, true); },
    railgun: function (g, w, s, dt) { rail(g, w, s, dt, false); },
    massDriver: function (g, w, s, dt) { rail(g, w, s, dt, true); },
    droneSwarm: function (g, w, s, dt) { gnomes(g, w, s, dt, true); },
    hiveMind: function (g, w, s, dt) { gnomes(g, w, s, dt, true); },
    gravityWell: function (g, w, s, dt) { wells(g, w, s, dt, false); },
    singularity: function (g, w, s, dt) { wells(g, w, s, dt, true); },
    naniteCloud: function (g, w, s, dt) { aura(g, w, s, dt); },
    greyGoo: function (g, w, s, dt) { aura(g, w, s, dt); },
    longsword: function (g, w, s, dt) { longsword(g, w, s, dt, false); },
    caliburn: function (g, w, s, dt) { longsword(g, w, s, dt, true); },
    longbow: function (g, w, s, dt) { longbow(g, w, s, dt); },
    arrowStorm: function (g, w, s, dt) { arrowStorm(g, w, s, dt); },
    flail: function (g, w, s, dt) { orbit(g, w, s, dt); },
    morningStar: function (g, w, s, dt) { orbit(g, w, s, dt); },
    trebuchet: function (g, w, s, dt) { trebuchet(g, w, s, dt, false); },
    siegeEngine: function (g, w, s, dt) { trebuchet(g, w, s, dt, true); },
    holyWater: function (g, w, s, dt) { if (!ready(g, w, s.cd, dt)) return; throwBottles(g, s, s.amount + g.stat.amount, '#7ad0ff'); },
    sanctified: function (g, w, s, dt) { if (!ready(g, w, s.cd, dt)) return; throwBottles(g, s, s.amount + g.stat.amount, '#bfefff'); },
    throwingAxes: function (g, w, s, dt) { axes(g, w, s, dt); },
    axeWhirlwind: function (g, w, s, dt) { axes(g, w, s, dt); },
    fireworks: function (g, w, s, dt) {
      if (w.t > 0) { w.t -= dt; return; }
      var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 400);
      if (!tgt) return;
      w.t = s.cd * g.stat.cooldown;
      var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x), cols = ['#ff5ad1', '#5ad1ff', '#ffd23a', '#7dff8a'];
      for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.3, { speed: 330, r: 5, dmg: s.dmg * 0.4, pierce: 1, life: 0.9, kind: 'rocket',
        color: cols[(Math.random() * cols.length) | 0], homing: true, silent: true, explode: { r: s.radius, dmg: s.dmg } });
      ZN.Audio.play('shoot', 120);
    },
    pumpkin: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      lob(g, s, s.amount + g.stat.amount, '🎃', function (x, y) {
        var R = s.radius * g.stat.area;
        g.queryEnemies(x, y, R, function (e) { g.damage(e, s.dmg, { kb: 80, kx: e.x - x, ky: e.y - y, burn: s.burn, slow: 1, silent: true }); });
        g.effects.push({ kind: 'boom', x: x, y: y, r: R, t: 0, T: 0.4, color: '#ff8a1a' });
        g.emit(x, y, 10, '#ff8a1a', 160, 0.5, 3); ZN.Audio.play('boom', 90);
      });
    },
    snowball: function (g, w, s, dt) {
      if (w.t > 0) { w.t -= dt; return; }
      var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 380);
      if (!tgt) return;
      w.t = s.cd * g.stat.cooldown;
      var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.16, { speed: 420, r: 5, dmg: s.dmg, pierce: 1, life: 1, kind: 'snowball', freeze: s.freeze, slow: 2, kb: 30, silent: true });
      ZN.Audio.play('shoot', 120);
    },
    eggs: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      lob(g, s, s.amount + g.stat.amount, '🥚', function (x, y) {
        var R = s.radius * g.stat.area;
        g.queryEnemies(x, y, R, function (e) { g.damage(e, s.dmg, { kb: 60, kx: e.x - x, ky: e.y - y, silent: true }); });
        g.effects.push({ kind: 'boom', x: x, y: y, r: R, t: 0, T: 0.35, color: '#ffe680' });
        for (var k = 0; k < s.shards; k++) {
          var a = k / s.shards * TAU;
          g.projectiles.push({ x: x, y: y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 4, dmg: s.dmg * 0.5, pierce: 2, life: 0.45, maxLife: 0.45, hit: {}, kind: 'shard',
            color: ['#7a4a2a', '#ff9ad1', '#9ad1ff'][k % 3], silent: true });
        }
        ZN.Audio.play('boom', 90);
      });
    },
    shotgun: function (g, w, s, dt) { shotgun(g, w, s, dt, false); },
    boomstick: function (g, w, s, dt) { shotgun(g, w, s, dt, true); },
    darts: function (g, w, s, dt) { darts(g, w, s, dt); },
    bullseye: function (g, w, s, dt) { darts(g, w, s, dt); },
    bikeChain: function (g, w, s, dt) { lash(g, w, s, dt, '#c8d0d8'); },
    chainReaper: function (g, w, s, dt) { lash(g, w, s, dt, '#ff7a7a'); },
    landMine: function (g, w, s, dt) { mines(g, w, s, dt, false); },
    minefield: function (g, w, s, dt) { mines(g, w, s, dt, true); },
    pigeon: function (g, w, s, dt) { pigeons(g, w, s, dt); },
    pigeonSquadron: function (g, w, s, dt) { pigeons(g, w, s, dt); },
    lighthouse: function (g, w, s, dt) { sweep(g, w, s, dt); },
    beacon: function (g, w, s, dt) { sweep(g, w, s, dt); },
    cricketBall: function (g, w, s, dt) { balls(g, w, s, dt, false); },
    fastBowler: function (g, w, s, dt) { balls(g, w, s, dt, true); },
    gnome: function (g, w, s, dt) { gnomes(g, w, s, dt, false); },
    gnomeArmy: function (g, w, s, dt) { gnomes(g, w, s, dt, true); },
    pistol: function (g, w, s, dt) {
      if (w.t > 0) { w.t -= dt; return; }
      var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 420);
      if (!tgt) return;
      w.t = s.cd * g.stat.cooldown;
      var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.12, { speed: 480, r: 4, dmg: s.dmg, pierce: s.pierce, life: 1.1, kind: 'bullet', color: '#ffe08a', kb: 20 });
      ZN.Audio.play('shoot', 90);
    },
    minigun: function (g, w, s, dt) {
      if (w.t > 0) { w.t -= dt; return; }
      var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 460);
      if (!tgt) return;
      w.t = s.cd * g.stat.cooldown;
      var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      for (var i = 0; i < n; i++) shoot(g, base + rand(-0.18, 0.18), { speed: 560, r: 4, dmg: s.dmg, pierce: s.pierce, life: 1, kind: 'bullet', color: '#ffd166', kb: 25, silent: true });
      ZN.Audio.play('shoot', 120);
    },
    iceSword: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var base = facing(g), n = s.dirs + g.stat.amount;
      for (var i = 0; i < n; i++) {
        slash(g, base + i * TAU / n, s.radius * g.stat.area, 2.2, s.dmg,
          { kb: 30, slow: 1.6, freeze: s.freeze ? 1.0 : 0, color: '#bfe9ff' }, 'rgba(127,212,255,0.55)');
      }
      ZN.Audio.play('slash', 100);
    },
    fireSword: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      w.spin = (w.spin || 0) + 2.4;
      var base = facing(g) + w.spin, n = s.dirs + g.stat.amount;
      for (var i = 0; i < n; i++) {
        slash(g, base + i * TAU / n, s.radius * g.stat.area, 2.0, s.dmg, { kb: 25, burn: s.burn, color: '#ffb38a' }, 'rgba(255,122,61,0.6)');
      }
      ZN.Audio.play('slash', 100);
    },
    elecSword: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var base = facing(g), n = s.dirs + g.stat.amount;
      for (var i = 0; i < n; i++) {
        var hits = slash(g, base + i * TAU / n, s.radius * g.stat.area, 2.1, s.dmg, { kb: 20, color: '#fff799' }, 'rgba(247,230,74,0.55)');
        for (var k = 0; k < Math.min(2, hits.length); k++) chain(g, hits[k], s.chains, s.dmg * 0.6, 130);
      }
      ZN.Audio.play('zap', 100);
    },
    swordOfLight: function (g, w, s, dt) {
      var p = g.player, area = g.stat.area, R = s.radius * area;
      w.ang = (w.ang || 0) + 3.2 * dt;
      var n = s.blades + g.stat.amount;
      for (var i = 0; i < n; i++) {
        var a = w.ang + i * TAU / n;
        for (var seg = 0.35; seg <= 1.0; seg += 0.325) {
          g.queryEnemies(p.x + Math.cos(a) * R * seg, p.y + Math.sin(a) * R * seg, 12 * area, function (e) {
            if ((e.hc.sol || 0) > g.time) return;
            e.hc.sol = g.time + 0.35;
            g.damage(e, s.dmg, { kb: 50, slow: 1.5, burn: 6, color: '#fffbe0' });
          });
        }
      }
      if (!ready(g, w, s.cd, dt)) return;
      var L = s.beamLen * area, off = Math.random() * TAU, zapped = 0;
      for (var b = 0; b < s.beams; b++) {
        var ang = off + b * TAU / s.beams, x2 = p.x + Math.cos(ang) * L, y2 = p.y + Math.sin(ang) * L;
        g.effects.push({ kind: 'beam', x1: p.x, y1: p.y, x2: x2, y2: y2, w: 12, t: 0, T: 0.35, color: 'rgba(255,240,170,0.9)' });
        beam(g, p.x, p.y, x2, y2, 12 * area, function (e) {
          g.damage(e, s.burstDmg, { kb: 80, kx: Math.cos(ang), ky: Math.sin(ang), freeze: 0.6, burn: 10, silent: true, color: '#fffbe0' });
          if (zapped < 4 && !e.dead) { zapped++; chain(g, e, 3, s.burstDmg * 0.4, 140, '#fff799'); }
        });
      }
      g.effects.push({ kind: 'ring', x: p.x, y: p.y, r: 10, maxR: L * 0.6, t: 0, T: 0.35, color: '#fffbe0' });
      ZN.Audio.play('zap', 100);
    },
    crossbow: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var base = facing(g), n = s.amount + g.stat.amount;
      for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.18, { speed: 620, r: 5, dmg: s.dmg, pierce: s.pierce, life: 1.0, kind: 'bolt', color: '#d8d8d8', kb: 40 });
      ZN.Audio.play('shoot', 90);
    },
    ballista: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var base = facing(g), n = s.amount + g.stat.amount;
      for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.22, { speed: 700, r: 9, dmg: s.dmg, pierce: s.pierce, life: 1.1, kind: 'bolt', color: '#ffb347', kb: 120 });
      ZN.Audio.play('shoot', 90);
    },
    molotov: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      throwBottles(g, s, s.amount + g.stat.amount, '#ff6a00');
    },
    napalm: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      throwBottles(g, { dmg: s.dmg, radius: s.radius, life: s.life, burn: 6 }, s.amount + g.stat.amount, '#ff2a00');
    },
    cheese: function (g, w, s, dt) { aura(g, w, s, dt); },
    stilton: function (g, w, s, dt) { aura(g, w, s, dt); },
    hubcaps: function (g, w, s, dt) { orbit(g, w, s, dt); },
    buzzsaw: function (g, w, s, dt) { orbit(g, w, { dmg: s.dmg, amount: s.amount, radius: s.radius, spin: s.spin, on: 999, cycle: 999, kb: 90 }, dt); },
    lightning: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      lightning(g, s, s.amount + g.stat.amount, 0);
    },
    thunderstorm: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      lightning(g, s, s.amount + g.stat.amount, s.chains);
    },
    flamethrower: function (g, w, s, dt) { flames(g, w, s, dt, false); },
    cricketBat: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var base = facing(g), n = s.dirs + g.stat.amount;
      for (var i = 0; i < n; i++) slash(g, base + i * TAU / n, s.radius * g.stat.area, 2.6, s.dmg, { kb: s.kb, color: '#ffe0a0' }, 'rgba(217,183,122,0.6)');
      if (g.lastBatShake === undefined || g.time - g.lastBatShake > 0.5) { g.lastBatShake = g.time; g.shake = Math.max(g.shake, 2); }
      ZN.Audio.play('slash', 100);
    },
    sixHitter: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var n = s.amount + g.stat.amount, off = facing(g);
      for (var i = 0; i < n; i++) shoot(g, off + i * TAU / n, { speed: 330, r: 14 * g.stat.area, dmg: s.dmg, pierce: 9999, life: 1.6 * g.stat.duration, kind: 'bat', kb: 140, boomerang: true, silent: true });
      ZN.Audio.play('slash', 100);
    },
    bagpipes: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var p = g.player, tgt = g.nearestEnemy(p.x, p.y, s.radius * g.stat.area + 30);
      var ang = tgt ? Math.atan2(tgt.y - p.y, tgt.x - p.x) : facing(g);
      slash(g, ang, s.radius * g.stat.area, s.arc, s.dmg, { freeze: s.stun, kb: 30, color: '#e0c8ff', silent: true }, 'rgba(199,160,255,0.35)');
      for (var k = 1; k <= 3; k++) g.effects.push({ kind: 'ring', x: p.x + Math.cos(ang) * 30 * k, y: p.y + Math.sin(ang) * 30 * k, r: 4, maxR: 14 + k * 8, t: -k * 0.06, T: 0.4, color: '#c7a0ff' });
      ZN.Audio.play('zap', 120);
    },
    highlandLament: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var p = g.player, R = s.radius * g.stat.area;
      g.queryEnemies(p.x, p.y, R, function (e) { g.damage(e, s.dmg, { freeze: s.stun, kb: 60, silent: true, color: '#e0c8ff' }); });
      g.effects.push({ kind: 'ring', x: p.x, y: p.y, r: 20, maxR: R, t: 0, T: 0.5, color: '#d8b8ff' });
      g.effects.push({ kind: 'ring', x: p.x, y: p.y, r: 10, maxR: R * 0.7, t: 0, T: 0.4, color: '#ffffff' });
      ZN.Audio.play('zap', 120);
    },
    halberd: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var base = facing(g), n = s.dirs + g.stat.amount;
      for (var i = 0; i < n; i++) slash(g, base + i * TAU / n, s.radius * g.stat.area, s.arc, s.dmg, { kb: 90, color: '#ffe08a' }, 'rgba(224,192,96,0.55)');
      ZN.Audio.play('slash', 100);
    },
    yeomansWrath: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var R = s.radius * g.stat.area, base = facing(g);
      for (var i = 0; i < 4; i++) slash(g, base + i * TAU / 4, R, TAU / 4 + 0.05, s.dmg, { kb: 140, color: '#ffe08a', silent: i > 0 }, 'rgba(255,204,51,0.45)');
      g.effects.push({ kind: 'ring', x: g.player.x, y: g.player.y, r: 20, maxR: R, t: 0, T: 0.3, color: '#ffcc33' });
      ZN.Audio.play('slash', 100);
    },
    harpoon: function (g, w, s, dt) {
      if (w.t > 0) { w.t -= dt; return; }
      var p = g.player, tgt = g.nearestEnemy(p.x, p.y, 450);
      if (!tgt) return;
      w.t = s.cd * g.stat.cooldown;
      var n = s.amount + g.stat.amount, base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.16, { speed: 520, r: 6, dmg: s.dmg, pierce: s.pierce, life: 1.1, kind: 'harpoon', color: '#cfd6de', kb: 70 });
      ZN.Audio.play('shoot', 90);
    },
    krakensReach: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var n = s.amount + g.stat.amount * 2, off = Math.random() * TAU;
      for (var i = 0; i < n; i++) shoot(g, off + i * TAU / n, { speed: 540, r: 8, dmg: s.dmg, pierce: s.pierce, life: 1.1, kind: 'harpoon', color: '#4fd1c5', kb: 60, slow: 2, silent: true });
      ZN.Audio.play('shoot', 90);
    },
    teslaBolts: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      var base = facing(g), n = s.amount + g.stat.amount;
      for (var i = 0; i < n; i++) shoot(g, base + (i - (n - 1) / 2) * 0.2, { speed: 640, r: 6, dmg: s.dmg, pierce: s.pierce, life: 1.0, kind: 'bolt', color: '#9ff3ff', kb: 50, chain: s.chains });
      ZN.Audio.play('zap', 90);
    },
    steamBombs: function (g, w, s, dt) {
      if (!ready(g, w, s.cd, dt)) return;
      throwBottles(g, { dmg: s.dmg, radius: s.radius, life: s.life, burn: 6, slow: 1.5, freeze: 0.5 }, s.amount + g.stat.amount, '#bfe9ff');
    },
    dragonsBreath: function (g, w, s, dt) { flames(g, w, s, dt, true); }
  };

  // Persistent visuals for auras and orbiting weapons (drawn every frame)
  function drawAura(g, ctx, w, fill, stroke) {   // a softly lit dome of effect around the player
    if (!w.R) return;
    var FX = ZN.FX, p = g.player, pulse = 1 + Math.sin(g.time * 4) * 0.03, R = w.R * pulse;
    var key = 'aura|' + fill + stroke, dome = FX.make(key, 64, 64, function (x) {
      var gr = x.createRadialGradient(0, 0, 4, 0, 0, 32);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.62, fill); gr.addColorStop(0.92, stroke); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 32, 0, TAU); x.fill();
    });
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 0.85); FX.put(ctx, dome, 0, 0, 0, R / 32); ctx.restore();
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -g.time * 20;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, R, R * 0.85, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    for (var i = 0; i < 7; i++) {   // motes rising through the field
      var a = g.time * 0.8 + i * 0.9, r = R * (0.3 + 0.6 * ((g.time * 0.3 + i * 0.17) % 1)), h = ((g.time * 0.6 + i * 0.31) % 1);
      ctx.globalAlpha = 1 - h; ctx.fillStyle = stroke; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.85 - h * 14, 2.2, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }


  function drawOrbit(g, ctx, w, saw) {   // spinning metal discs with motion trails and ground shadows
    if (!w.active || !w.n) return;
    var FX = ZN.FX, p = g.player, disc = FX.SPR.disc(saw);
    for (var i = 0; i < w.n; i++) {
      var a = w.ang + i * TAU / w.n, x = p.x + Math.cos(a) * w.R, y = p.y + Math.sin(a) * w.R;
      FX.shadowAt(ctx, x + 3, y + 14, saw ? 26 : 20, 0.7);
      ctx.strokeStyle = 'rgba(220,230,240,0.25)'; ctx.lineWidth = saw ? 10 : 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(p.x, p.y, w.R, a - 0.45, a - 0.05); ctx.stroke(); ctx.lineCap = 'butt';
      FX.put(ctx, disc, x, y, g.time * (saw ? 20 : 10), 1);
    }
  }


  function drawMines(g, ctx, w) {
    if (!w.mines) return;
    var FX = ZN.FX, spr = FX.SPR.mine();
    w.mines.forEach(function (m) {
      FX.put(ctx, spr, m.x, m.y, 0, 1);
      if (m.arm <= 0 && Math.floor(g.time * 4 + m.x) % 2) FX.add(ctx, function () { FX.put(ctx, FX.glow('#ff3030', 16), m.x, m.y - 3, 0, 0.45, 1); });
    });
  }

  function drawBeams(g, ctx, w, evo) {
    if (!w.L) return;
    var p = g.player;
    for (var b = 0; b < w.beams; b++) {
      var a = w.ang + b * TAU / w.beams, L = w.L, cx = p.x, cy = p.y - 6;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      var gr = ctx.createLinearGradient(0, 0, L, 0);
      gr.addColorStop(0, evo ? 'rgba(255,250,210,0.75)' : 'rgba(255,243,160,0.6)'); gr.addColorStop(1, 'rgba(255,243,160,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(L, -16); ctx.lineTo(L, 16); ctx.lineTo(6, 4); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(p.x, p.y - 6, 4, 0, TAU); ctx.fill();
  }
  function drawGnomes(g, ctx, w) {
    if (!w.turrets) return;
    w.turrets.forEach(function (t) {
      var x = t.x, y = t.y, rc = t.recoil > 0 ? 1.5 : 0;
      if (t.life < 2 && Math.floor(g.time * 10) % 2) return;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 6, 8, 3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2a5aa0'; ctx.fillRect(x - 6, y - 6 + rc, 12, 11);
      ctx.fillStyle = '#f1c9a0'; ctx.beginPath(); ctx.arc(x, y - 9 + rc, 4.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 5, y - 8 + rc); ctx.lineTo(x + 5, y - 8 + rc); ctx.lineTo(x, y + 1 + rc); ctx.fill();
      ctx.fillStyle = '#c8202e'; ctx.beginPath(); ctx.moveTo(x - 6, y - 11 + rc); ctx.lineTo(x + 6, y - 11 + rc); ctx.lineTo(x + 1, y - 24 + rc); ctx.fill();
    });
  }

  function drawFlail(g, ctx, w) {
    if (!w.n) return;
    var FX = ZN.FX, p = g.player, ball = FX.SPR.spiked();
    for (var i = 0; i < w.n; i++) {
      var a = w.ang + i * TAU / w.n, x = p.x + Math.cos(a) * w.R, y = p.y + Math.sin(a) * w.R;
      FX.shadowAt(ctx, x + 3, y + 16, 26, 0.7);
      for (var k = 1; k < 7; k++) {   // shaded chain links
        var t = k / 7, lx = p.x + (x - p.x) * t, ly = p.y - 4 + (y - p.y + 4) * t;
        ctx.fillStyle = k % 2 ? '#9aa2ac' : '#5a626c'; ctx.beginPath(); ctx.ellipse(lx, ly, 2.4, 1.6, a + (k % 2) * 1.57, 0, TAU); ctx.fill();
      }
      FX.put(ctx, ball, x, y, g.time * 6, 1);
    }
  }


  function drawDrones(g, ctx, w) {
    if (!w.turrets) return;
    var FX = ZN.FX;
    w.turrets.forEach(function (t) {
      var x = t.x, y = t.y - 18 + Math.sin(g.time * 6 + t.slot) * 3;
      FX.shadowAt(ctx, t.x, t.y + 6, 16, 0.8);
      ctx.fillStyle = '#3a4250'; ctx.fillRect(x - 12, y - 2, 24, 2);
      ctx.fillStyle = 'rgba(200,220,255,0.45)'; ctx.beginPath(); ctx.ellipse(x - 12, y - 2, 4.5, 1.3, g.time * 30, 0, TAU); ctx.ellipse(x + 12, y - 2, 4.5, 1.3, -g.time * 30, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.55); FX.put(ctx, FX.sphere('#c8d0dc', 8), 0, 0, 0, 1); ctx.restore();
      FX.add(ctx, function () { FX.put(ctx, FX.glow(t.recoil > 0 ? '#ffffff' : '#3af0ff', 16), x, y + 1.5, 0, 0.35, 1); });
    });
  }

  // Gravity well / Singularity: a black hole seen at an angle. The far half of the glowing accretion disc is drawn
  // first, then the event horizon, then the near half, so the disc wraps around the core in 3D; debris spirals in.
  function drawWells(g, ctx, w) {
    if (!w.wells || !w.R) return;
    var FX = ZN.FX, R = w.R, evo = w.id === 'singularity', tilt = 0.34;
    w.wells.forEach(function (wl, wi) {
      var a = Math.max(0, Math.min(1, wl.life * 2, (wl.max - wl.life) * 4)), x = wl.x, y = wl.y - 10, core = R * (evo ? 0.26 : 0.2) * (0.6 + a * 0.4);
      var spin = g.time * (evo ? 3.2 : 2.4) + wi;
      // ground: darkened, lensed patch and a faint gravity ripple
      ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#05010f'; ctx.beginPath(); ctx.ellipse(x, wl.y + 6, R * 0.75, R * 0.75 * tilt, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = a * 0.35; ctx.strokeStyle = '#8a7aff'; ctx.lineWidth = 1.5;
      var rip = (g.time * 0.8 + wi * 0.3) % 1; ctx.beginPath(); ctx.ellipse(x, wl.y + 6, R * (1 - rip * 0.7), R * (1 - rip * 0.7) * tilt, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
      function disc(front) {   // concentric bands of the accretion disc, hot white inside to violet outside
        var a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : TAU;
        FX.add(ctx, function () {
          var bands = [[1.0, '#3a1a8a', 0.35], [0.82, '#6a3aff', 0.5], [0.64, '#a07aff', 0.65], [0.47, '#d0b0ff', 0.55], [0.34, '#f4e8ff', 0.5]];
          ctx.lineCap = 'round';
          bands.forEach(function (b, k) {
            var rr = R * b[0] * (evo ? 1.05 : 1);
            ctx.strokeStyle = b[1]; ctx.globalAlpha = a * b[2] * (front ? 1 : 0.7); ctx.lineWidth = R * 0.11;
            ctx.beginPath(); ctx.ellipse(x, y, rr, rr * tilt, 0, a0, a1); ctx.stroke();
            ctx.globalAlpha = a * (front ? 0.9 : 0.6); ctx.lineWidth = R * 0.05; ctx.strokeStyle = '#ffffff';   // streaks orbiting with the disc
            var st = spin * (1.6 - k * 0.2) + k;
            for (var q = 0; q < 2; q++) {
              var sa = ((st + q * Math.PI) % TAU + TAU) % TAU;
              var inHalf = front ? sa < Math.PI : sa >= Math.PI;
              if (inHalf) { ctx.beginPath(); ctx.ellipse(x, y, rr, rr * tilt, 0, sa, sa + 0.45); ctx.stroke(); }
            }
          });
          ctx.lineCap = 'butt';
        });
        ctx.globalAlpha = 1;
      }
      disc(false);
      // debris spiralling inward (behind the core first)
      function debris(front) {
        for (var d = 0; d < (evo ? 14 : 9); d++) {
          var f = ((g.time * 0.45 + d / (evo ? 14 : 9)) % 1), rr = R * (1.15 - f), da = spin * 1.3 + d * 2.4 + f * 6;
          var dy = Math.sin(da), isFront = dy > 0;
          if (isFront !== front) continue;
          ctx.globalAlpha = a * (0.4 + f * 0.6); ctx.fillStyle = f > 0.7 ? '#ffffff' : '#c8b8ff';
          ctx.beginPath(); ctx.arc(x + Math.cos(da) * rr, y + dy * rr * tilt, 1.2 + f * 1.6, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      debris(false);
      // photon ring + event horizon
      FX.add(ctx, function () { FX.put(ctx, FX.glow('#b0a0ff', 16), x, y, 0, core / 16 * 3.2, a * 0.8); });
      ctx.globalAlpha = a; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(x, y, core, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#fff4ff'; ctx.lineWidth = Math.max(1.2, core * 0.14); ctx.beginPath(); ctx.arc(x, y, core * 1.08, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,170,255,0.6)'; ctx.lineWidth = Math.max(1, core * 0.08); ctx.beginPath(); ctx.ellipse(x, y, core * 1.3, core * 1.3, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.globalAlpha = 1;
      disc(true);
      debris(true);
    });
  }


  ZN.WEAPON_DRAW = {
    droneSwarm: drawDrones, hiveMind: drawDrones,
    gravityWell: drawWells, singularity: drawWells,
    naniteCloud: function (g, ctx, w) { drawAura(g, ctx, w, 'rgba(90,255,160,0.10)', 'rgba(122,255,160,0.6)'); },
    greyGoo: function (g, ctx, w) { drawAura(g, ctx, w, 'rgba(184,248,200,0.14)', 'rgba(200,255,210,0.7)'); },
    flail: drawFlail, morningStar: drawFlail,
    landMine: drawMines, minefield: drawMines,
    lighthouse: function (g, ctx, w) { drawBeams(g, ctx, w, false); },
    beacon: function (g, ctx, w) { drawBeams(g, ctx, w, true); },
    gnome: drawGnomes, gnomeArmy: drawGnomes,
    cheese: function (g, ctx, w) { drawAura(g, ctx, w, 'rgba(232,210,106,0.13)', 'rgba(232,210,106,0.55)'); },
    stilton: function (g, ctx, w) { drawAura(g, ctx, w, 'rgba(150,220,90,0.16)', 'rgba(182,227,106,0.7)'); },
    hubcaps: function (g, ctx, w) { drawOrbit(g, ctx, w, false); },
    buzzsaw: function (g, ctx, w) { drawOrbit(g, ctx, w, true); },
    swordOfLight: function (g, ctx, w) {
      var p = g.player, R = ZN.WEAPONS.swordOfLight.stats().radius * g.stat.area, n = 3 + g.stat.amount;
      for (var i = 0; i < n; i++) {
        var a = (w.ang || 0) + i * TAU / n;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a);
        var gr = ctx.createLinearGradient(R * 0.25, 0, R, 0);
        gr.addColorStop(0, 'rgba(127,212,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,170,90,0.9)'); gr.addColorStop(1, 'rgba(255,250,200,1)');
        ctx.fillStyle = 'rgba(255,246,192,0.25)'; ctx.fillRect(R * 0.22, -9, R * 0.86, 18);   // glow
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(R * 0.25, -4); ctx.lineTo(R * 0.92, -5); ctx.lineTo(R * 1.05, 0); ctx.lineTo(R * 0.92, 5); ctx.lineTo(R * 0.25, 4); ctx.fill();
        ctx.fillStyle = '#ffd700'; ctx.fillRect(R * 0.2, -9, 5, 18);
        ctx.restore();
      }
    }
  };
})(window.ZN);
