// Zombie Nation - optional sprite-pack renderer ("Zombie Apocalypse Tileset" by ittaimanero, itch.io).
// Used in the Modern era when Graphics is set to Pack; everything it does not cover falls back to the classic art.
'use strict';
(function (ZN) {
  var A = ZN.PACK_ATLAS, img = new Image(), ready = false, cache = {};
  img.onload = function () { ready = true; };
  img.src = A.src;

  // one frame cut out to its own canvas (optionally recoloured by fn(r,g,b,a) -> [r,g,b,a] or null)
  function frame(set, i, fn, tag) {
    var list = A.frames[set], nn = list.length;
    i = ((Math.floor(i) % nn) + nn) % nn;   // any index wraps safely
    var key = set + ':' + i + (tag || '');
    if (cache[key]) return cache[key];
    var f = list[i], c = document.createElement('canvas');
    c.width = f[2]; c.height = f[3];
    var x = c.getContext('2d');
    x.drawImage(img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
    if (fn) {
      var d = x.getImageData(0, 0, f[2], f[3]), p = d.data;
      for (var k = 0; k < p.length; k += 4) {
        if (!p[k + 3]) continue;
        var o = fn(p[k], p[k + 1], p[k + 2], p[k + 3]);
        if (o) { p[k] = o[0]; p[k + 1] = o[1]; p[k + 2] = o[2]; }
      }
      x.putImageData(d, 0, 0);
    }
    cache[key] = c;
    return c;
  }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  var WHITE = function () { return [255, 255, 255]; };

  // draw a frame with its feet at (x, y). px = world units per sprite pixel. o: { flip, rot, sx, sy, rise, alpha }
  function blit(ctx, c, x, y, px, o) {
    o = o || {};
    var w = c.width * px, h = c.height * px;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    if (o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
    if (o.flip) ctx.scale(-1, 1);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    if (o.rise !== undefined && o.rise < 1) {
      ctx.beginPath(); ctx.rect(-w, -h * 1.2, w * 2, h * 1.2); ctx.clip();
      ctx.drawImage(c, -w / 2, -h + h * (1 - o.rise), w, h);
    } else ctx.drawImage(c, -w / 2, -h, w, h);
    ctx.restore();
  }

  // which zombie each Modern enemy uses: [set, damaged set, frames per direction, size scale]
  var BIG = ['z2', 'z2d', 3, 1], SKINNY = ['z1', 'z1d', 3, 1], KID = ['z3', 'z3d', 3, 1], TURRET = ['z4', 'z4d', 4, 1];
  var ENEMY = { shambler: SKINNY, runner: KID, crawler: ['z3', 'z3d', 3, 0.8], brute: BIG, elite: BIG, mini: BIG, spitter: TURRET, bloater: BIG,
    trader: SKINNY, miner: SKINNY, berserker: KID, morris: KID, hardhat: BIG, bogbody: BIG };
  var SICK = function (r, g, b) { return (g > r - 10 && g > b && r > 90) ? [r * 0.75, Math.min(255, g * 1.15), b * 0.6] : null; };   // bloaters look green

  function dirOf(c, s) { return Math.abs(c) > Math.abs(s) * 0.8 ? 1 : s > 0 ? 0 : 2; }   // 0 down, 1 side (art faces left), 2 up
  var WALK = [0, 1, 0, 2];

  ZN.Pack = {
    isReady: function () { return ready; },
    on: function (g) { return ready && ZN.Save.data.gfx !== 'classic' && (!g || g.era === 'modern'); },
    covers: function (e) { return !!ENEMY[e.role] || !!ENEMY[e.type]; },

    enemy: function (ctx, e, time) {
      var m = ENEMY[e.type] || ENEMY[e.role], dir = e.dir || 0, c = Math.cos(dir), s = Math.sin(dir), d = dirOf(c, s);
      var n = m[2], step = n === 4 ? (Math.floor(e.anim / 1.4) % 4 + 4) % 4 : WALK[(Math.floor(e.anim / 1.4) % 4 + 4) % 4];
      var hurt = e.flash > 0, set = hurt ? m[1] : m[0], idx = hurt ? d * 3 : d * n + step;
      var tint = e.type === 'bloater' || e.role === 'bloater' ? SICK : null;
      var spr = frame(set, idx, hurt ? null : tint, tint && !hurt ? 'sick' : '');
      var px = e.r * 2.9 / 16 * m[3], ex = e.x, ey = e.y + e.r * 0.95 - Math.abs(Math.sin(e.anim)) * e.r * 0.05;
      var o = { flip: d === 1 && c > 0, rot: Math.sin(e.anim * 0.5) * 0.05 };
      if (e.lungeT > 0) { var lp = Math.sin(e.lungeT / 0.22 * Math.PI) * e.r * 0.5; ex += c * lp; ey += s * lp * 0.5; }
      if (e.spawnT > 0) { o.rise = 1 - e.spawnT / 0.45; o.rot = Math.sin(time * 30) * 0.05; }
      if (e.def.elite) { ctx.fillStyle = 'rgba(208,122,255,0.25)'; ctx.beginPath(); ctx.arc(e.x, e.y - e.r * 0.3, e.r * 1.3, 0, Math.PI * 2); ctx.fill(); }
      blit(ctx, spr, ex, ey, px, o);
      if (hurt) { ctx.globalAlpha = 0.5; blit(ctx, frame(m[0], d * n, WHITE, 'w'), ex, ey, px, o); ctx.globalAlpha = 1; }
    },

    corpse: function (ctx, e, t, T, side) {
      var k = Math.floor(t * 8) % 3, spr = frame('corpse', (e.id % 2 ? 0 : 3) + k);
      blit(ctx, spr, e.x, e.y + e.r * 0.8, e.r * 2.9 / 16, { flip: side < 0, alpha: Math.max(0, 1 - Math.max(0, t - T * 0.6) / (T * 0.4)) });
    },

    splat: function (ctx, f, a) {
      var spr = frame('stain', ((Math.round(f.x * 7 + f.y * 3) % 5) + 5) % 5);
      blit(ctx, spr, f.x, f.y + f.r * 0.6, f.r / 4, { alpha: a * 0.9 });
    },

    boom: function (ctx, f, a) {
      var fr = Math.min(5, Math.floor((1 - a) * 6)), col = f.color ? hexRgb(f.color) : [255, 150, 40];
      var spr = frame('boom', fr, function (r, g, b) {   // pack explosions are white/pink: recolour to fire
        var v = (r + g + b) / 3; return v > 230 ? [255, 240, 170] : v > 120 ? col : [60, 40, 30];
      }, 'c' + (f.color || ''));
      var px = f.r * 2 / 16;   // whole explosion spans about the blast radius
      blit(ctx, spr, f.x, f.y + spr.height * px / 2, px, { alpha: 0.95 });
    },

    vomit: function (ctx, s, time) {
      var spr = frame('vomit', Math.floor(time * 10) % 4), ang = Math.atan2(s.vy, s.vx);
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(ang + Math.PI); ctx.imageSmoothingEnabled = false;
      var px = s.r * 0.5; ctx.drawImage(spr, -spr.width * px / 2, -spr.height * px / 2, spr.width * px, spr.height * px); ctx.restore();
    },

    player: function (ctx, ch, p, x, y, time, o) {
      var c = p.fx || 0, s = p.fy || 0, d = dirOf(c, s), step = p.moving ? WALK[(Math.floor(p.walk / 2.2) % 4 + 4) % 4] : 0;
      var hurt = o && o.tint === '#ff2020';
      var coat = hexRgb(ch.coat || '#ffffff');
      var spr = hurt ? frame('pd', d * 3) : frame('p', d * 3 + step, function (r, g, b) { return (r > 200 && g > 200 && b > 200) ? coat : null; }, 'coat' + ch.id);
      var oo = { flip: d === 1 && c > 0, rot: o && o.rot, sx: o && o.sx, sy: o && o.sy };
      if (!p.moving) oo.sy = (oo.sy || 1) * (1 + Math.sin(time * 3) * 0.03);
      blit(ctx, spr, x, y + 13 - (p.moving ? Math.abs(Math.sin(p.walk * 0.7)) * 1.5 : 0), 40 / 16, oo);
      if (o && o.tint && !hurt) { ctx.globalAlpha = o.tintA || 0.5; blit(ctx, frame('p', d * 3, WHITE, 'w'), x, y + 13, 40 / 16, oo); ctx.globalAlpha = 1; }
    },

    // ground: a repeating patch of dirt and grass tiles, built once
    ground: function (ctx, g, camX, camY) {
      if (!this.pat) {
        var T = 16, N = 8, c = document.createElement('canvas'); c.width = c.height = T * N;
        var x = c.getContext('2d'), seed = 7;
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
          var r = rnd(), t = frame('terrain', r < 0.55 ? 0 : r < 0.92 ? 1 : 2 + ((rnd() * 2) | 0));
          x.drawImage(t, i * T, j * T);
        }
        this.patCanvas = c; this.pat = ctx.createPattern(c, 'repeat');
      }
      var px = 2.2;
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.scale(px, px);
      ctx.fillStyle = this.pat;
      ctx.fillRect(camX / px - 16, camY / px - 16, g.viewW / px + 32, g.viewH / px + 32);
      ctx.restore();
    },

    // scenery props; returns false when the pack has nothing for that decor type
    decor: function (ctx, type, x, y, h) {
      var spr;
      switch (type) {
        case 'tree': case 'bush': case 'heather': spr = frame('tree', [0, 2, 4, 1, 8, 3][h % 6]); break;
        case 'car': spr = frame('car', [0, 1, 2, 4, 5, 6, 8, 9, 10, 3, 7, 11][h % 12]); break;
        case 'hay': spr = frame('straw', h % 2 ? 0 : 5); break;
        case 'grave': spr = frame('tomb', 0); break;
        case 'barrel': spr = frame('barrel', 0); break;
        case 'tractor': spr = frame('tractor', h % 4); break;
        case 'bin': case 'cone': spr = frame('urban', [5, 6, 8, 9, 10, 2][h % 6]); break;
        default: return false;
      }
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 8, spr.width * 1.0, 5, 0, 0, Math.PI * 2); ctx.fill();
      blit(ctx, spr, x, y + 10, 2.2);
      return true;
    },

    pickup: function (ctx, k, bob, time) {
      if (k.type === 'heal') { blit(ctx, frame('item', 13), k.x, k.y + 8 + bob, 2.2); return true; }
      if (k.type === 'chest') { blit(ctx, frame('box', 4), k.x, k.y + 12 + bob, 2.4); return true; }
      if (k.type === 'coin') { blit(ctx, frame('money', 1 + Math.floor(time * 6 + k.x) % 3), k.x, k.y + 6 + bob, 1.6); return true; }
      return false;
    }
  };
})(window.ZN);
