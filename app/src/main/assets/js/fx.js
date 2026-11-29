// Zombie Nation - "HD" weapon visuals: shaded sprites rendered once into a cache, then stamped every frame.
// Gradients and lighting are expensive to draw live on phones, so every lit shape here is pre-rendered.
'use strict';
(function (ZN) {
  var TAU = Math.PI * 2, RES = 3, cache = {};

  // ------------------------------------------------------------ colour helpers
  function rgb(hex) {
    if (hex.charAt(0) !== '#') return [255, 255, 255];
    if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    var n = parseInt(hex.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function css(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')'; }
  function mix(c, d, t) { return [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t, c[2] + (d[2] - c[2]) * t]; }
  var WHITE = [255, 255, 255], BLACK = [0, 0, 0];
  function lit(hex, t) { return mix(rgb(hex), WHITE, t); }
  function dark(hex, t) { return mix(rgb(hex), BLACK, t); }

  // --------------------------------------------------------------- the cache
  // make(key, w, h, draw): a w x h (world units) canvas, drawn centred on (0,0)
  function make(key, w, h, draw) {
    var c = cache[key];
    if (c) return c;
    c = document.createElement('canvas');
    c.width = Math.max(2, Math.ceil(w * RES)); c.height = Math.max(2, Math.ceil(h * RES));
    var x = c.getContext('2d');
    x.scale(RES, RES); x.translate(w / 2, h / 2);
    draw(x, w, h);
    c.w = w; c.h = h;
    cache[key] = c;
    return c;
  }
  // stamp a cached sprite centred at (x, y), optional rotation, scale and alpha
  function put(ctx, c, x, y, rot, sc, alpha) {
    sc = sc || 1;
    var w = c.w * sc, h = c.h * sc;
    if (alpha !== undefined) { var oa = ctx.globalAlpha; ctx.globalAlpha = oa * alpha; }
    if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore(); }
    else ctx.drawImage(c, x - w / 2, y - h / 2, w, h);
    if (alpha !== undefined) ctx.globalAlpha = oa;
  }

  // ------------------------------------------------------------ base sprites
  // lit 3D sphere with optional energy halo
  function sphere(color, r, glow) {
    var R = glow ? r * 2.1 : r * 1.05;
    return make('sph|' + color + '|' + r + '|' + (glow ? 1 : 0), R * 2, R * 2, function (x) {
      if (glow) {
        var hg = x.createRadialGradient(0, 0, r * 0.6, 0, 0, R);
        hg.addColorStop(0, css(rgb(color), 0.55)); hg.addColorStop(0.5, css(rgb(color), 0.18)); hg.addColorStop(1, css(rgb(color), 0));
        x.fillStyle = hg; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
      }
      var g = x.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.05);
      g.addColorStop(0, css(lit(color, 0.85))); g.addColorStop(0.3, css(lit(color, 0.25))); g.addColorStop(0.75, css(rgb(color))); g.addColorStop(1, css(dark(color, 0.55)));
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
      x.strokeStyle = css(lit(color, 0.5), 0.55); x.lineWidth = r * 0.12;   // rim light
      x.beginPath(); x.arc(0, 0, r * 0.9, 0.2, 1.5); x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.ellipse(-r * 0.38, -r * 0.42, r * 0.26, r * 0.15, -0.6, 0, TAU); x.fill();
    });
  }
  // soft radial light, for additive glows
  function glow(color, r) {
    return make('glow|' + color + '|' + r, r * 2, r * 2, function (x) {
      var g = x.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, css(lit(color, 0.6), 1)); g.addColorStop(0.25, css(rgb(color), 0.7)); g.addColorStop(1, css(rgb(color), 0));
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
    });
  }
  // ground shadow ellipse
  var SHADOW = null;
  function shadowAt(ctx, x, y, w, alpha) {
    if (!SHADOW) SHADOW = make('shadow', 20, 8, function (c) {
      var g = c.createRadialGradient(0, 0, 0, 0, 0, 10); g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.scale(1, 0.4); c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill();
    });
    var oa = ctx.globalAlpha; ctx.globalAlpha = oa * (alpha === undefined ? 1 : alpha);
    ctx.drawImage(SHADOW, x - w / 2, y - w * 0.2, w, w * 0.4); ctx.globalAlpha = oa;
  }

  // ------------------------------------------------------ projectile sprites
  var SPR = {
    bullet: function (color) {   // brass slug with a hot tracer streak (points along +x)
      return make('bullet|' + color, 30, 8, function (x) {
        var t = x.createLinearGradient(-15, 0, 4, 0); t.addColorStop(0, css(rgb(color), 0)); t.addColorStop(1, css(lit(color, 0.3), 0.75));
        x.fillStyle = t; x.beginPath(); x.moveTo(-15, 0); x.lineTo(2, -2.2); x.lineTo(2, 2.2); x.closePath(); x.fill();
        var b = x.createLinearGradient(0, -2.2, 0, 2.2); b.addColorStop(0, '#fff6d0'); b.addColorStop(0.4, '#e8b84a'); b.addColorStop(1, '#8a5a1a');
        x.fillStyle = b; x.beginPath(); x.moveTo(0, -2); x.lineTo(5, -2); x.quadraticCurveTo(9, 0, 5, 2); x.lineTo(0, 2); x.closePath(); x.fill();
      });
    },
    laser: function (color) {
      return make('laser|' + color, 34, 12, function (x) {
        var g = x.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, css(rgb(color), 0)); g.addColorStop(0.5, css(rgb(color), 0.55)); g.addColorStop(1, css(rgb(color), 0));
        x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 17, 6, 0, 0, TAU); x.fill();
        var c = x.createLinearGradient(-15, 0, 15, 0); c.addColorStop(0, css(rgb(color), 0)); c.addColorStop(0.3, css(lit(color, 0.4), 1)); c.addColorStop(1, '#ffffff');
        x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, 15, 2.2, 0, 0, TAU); x.fill();
        x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(4, 0, 10, 0.9, 0, 0, TAU); x.fill();
      });
    },
    arrow: function (color) {
      return make('arrow|' + color, 26, 8, function (x) {
        var s = x.createLinearGradient(0, -1, 0, 1); s.addColorStop(0, '#b08a5a'); s.addColorStop(1, '#5a3e22');
        x.fillStyle = s; x.fillRect(-11, -0.8, 18, 1.6);
        x.fillStyle = '#e8e2d6'; x.beginPath(); x.moveTo(-11, 0); x.lineTo(-14, -3.4); x.lineTo(-8, -0.6); x.closePath(); x.fill();
        x.fillStyle = '#c8c0b0'; x.beginPath(); x.moveTo(-11, 0); x.lineTo(-14, 3.4); x.lineTo(-8, 0.6); x.closePath(); x.fill();
        var h = x.createLinearGradient(0, -3, 0, 3); h.addColorStop(0, css(lit(color, 0.7))); h.addColorStop(0.5, css(rgb(color))); h.addColorStop(1, css(dark(color, 0.5)));
        x.fillStyle = h; x.beginPath(); x.moveTo(12, 0); x.lineTo(6, -3); x.lineTo(7, 0); x.lineTo(6, 3); x.closePath(); x.fill();
      });
    },
    axe: function () {
      return make('axe', 28, 26, function (x) {
        var hd = x.createLinearGradient(0, -2, 0, 2); hd.addColorStop(0, '#9a7448'); hd.addColorStop(1, '#4a3018');
        x.fillStyle = hd; x.fillRect(-12, -1.6, 20, 3.2);
        var bl = x.createLinearGradient(4, -11, 13, 11); bl.addColorStop(0, '#ffffff'); bl.addColorStop(0.35, '#c8ced6'); bl.addColorStop(0.7, '#7a828c'); bl.addColorStop(1, '#3a4048');
        x.fillStyle = bl; x.beginPath(); x.moveTo(3, -2.5); x.quadraticCurveTo(13, -12, 13, 0); x.quadraticCurveTo(13, 12, 3, 2.5); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 1; x.beginPath(); x.moveTo(12.6, -6); x.quadraticCurveTo(13.6, 0, 12.6, 6); x.stroke();
      });
    },
    harpoon: function (color) {
      return make('harpoon|' + color, 34, 12, function (x) {
        var sh = x.createLinearGradient(0, -1.5, 0, 1.5); sh.addColorStop(0, '#8a7458'); sh.addColorStop(1, '#3a2a1a');
        x.fillStyle = sh; x.fillRect(-17, -1.5, 22, 3);
        var h = x.createLinearGradient(0, -5, 0, 5); h.addColorStop(0, '#ffffff'); h.addColorStop(0.5, css(rgb(color))); h.addColorStop(1, css(dark(color, 0.6)));
        x.fillStyle = h; x.beginPath(); x.moveTo(12, 0); x.lineTo(3, -5); x.lineTo(5, 0); x.lineTo(3, 5); x.closePath(); x.fill();
      });
    },
    dart: function (gold) {
      return make('dart|' + gold, 22, 10, function (x) {
        var m = x.createLinearGradient(0, -1, 0, 1); m.addColorStop(0, '#ffffff'); m.addColorStop(1, '#7a828c');
        x.fillStyle = m; x.fillRect(2, -0.9, 8, 1.8);
        var b = x.createLinearGradient(0, -2, 0, 2); b.addColorStop(0, '#5a5a6a'); b.addColorStop(1, '#101014');
        x.fillStyle = b; x.fillRect(-4, -1.6, 7, 3.2);
        x.fillStyle = gold ? '#ffd23a' : '#e04848'; x.beginPath(); x.moveTo(-4, 0); x.lineTo(-10, -4.4); x.lineTo(-8, 0); x.lineTo(-10, 4.4); x.closePath(); x.fill();
      });
    },
    bat: function () {
      return make('bat', 34, 12, function (x) {
        var w = x.createLinearGradient(0, -4.5, 0, 4.5); w.addColorStop(0, '#f2d8a0'); w.addColorStop(0.5, '#d0a868'); w.addColorStop(1, '#8a6a3a');
        x.fillStyle = w; x.beginPath(); x.moveTo(-15, -4.5); x.lineTo(7, -3.5); x.lineTo(7, 3.5); x.lineTo(-15, 4.5); x.closePath(); x.fill();
        x.fillStyle = '#5a3a20'; x.fillRect(7, -1.8, 10, 3.6);
      });
    },
    shard: function (color) {
      return make('shard|' + color, 14, 8, function (x) {
        var g = x.createLinearGradient(-4, -3, 5, 3); g.addColorStop(0, css(lit(color, 0.9))); g.addColorStop(0.5, css(rgb(color))); g.addColorStop(1, css(dark(color, 0.4)));
        x.fillStyle = g; x.beginPath(); x.moveTo(6, 0); x.lineTo(-1, -3); x.lineTo(-5, 0); x.lineTo(-1, 3); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(6, 0); x.lineTo(-5, 0); x.stroke();
      });
    },
    rocket: function (color) {
      return make('rocket|' + color, 24, 10, function (x) {
        var g = x.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, css(lit(color, 0.6))); g.addColorStop(0.5, css(rgb(color))); g.addColorStop(1, css(dark(color, 0.5)));
        x.fillStyle = g; x.fillRect(-6, -2.6, 12, 5.2);
        x.fillStyle = '#eef0f4'; x.beginPath(); x.moveTo(6, -2.6); x.lineTo(11, 0); x.lineTo(6, 2.6); x.closePath(); x.fill();
        x.fillStyle = css(dark(color, 0.4)); x.beginPath(); x.moveTo(-6, -2.6); x.lineTo(-9, -4.5); x.lineTo(-4, -2.6); x.moveTo(-6, 2.6); x.lineTo(-9, 4.5); x.lineTo(-4, 2.6); x.fill();
      });
    },
    seam: function () {   // cricket-ball seam overlay
      return make('seam', 12, 12, function (x) {
        x.strokeStyle = 'rgba(255,240,210,0.9)'; x.lineWidth = 0.7;
        x.beginPath(); x.arc(0, 0, 3.6, -0.7, 0.7); x.stroke(); x.beginPath(); x.arc(0, 0, 3.6, Math.PI - 0.7, Math.PI + 0.7); x.stroke();
      });
    },
    disc: function (saw) {   // hubcap or buzzsaw, metal with a rotating highlight
      return make('disc|' + saw, 34, 34, function (x) {
        var r = saw ? 15 : 11.5, g = x.createRadialGradient(-4, -4, 1, 0, 0, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#c8d0d8'); g.addColorStop(0.8, '#6a727c'); g.addColorStop(1, '#2a3038');
        x.fillStyle = g; x.beginPath();
        if (saw) { for (var k = 0; k < 20; k++) { var rr = k % 2 ? 11 : 15.5, a = k * TAU / 20; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); }
        else x.arc(0, 0, r, 0, TAU);
        x.fill();
        x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, saw ? 8 : 8.5, -2.4, -0.8); x.stroke();
        var hub = x.createRadialGradient(-1, -1, 0, 0, 0, 5); hub.addColorStop(0, '#e0e6ec'); hub.addColorStop(1, '#3a424c');
        x.fillStyle = hub; x.beginPath(); x.arc(0, 0, saw ? 5 : 5.5, 0, TAU); x.fill();
        if (!saw) { x.fillStyle = '#20262c'; for (var j = 0; j < 5; j++) { x.beginPath(); x.arc(Math.cos(j * 1.256) * 8, Math.sin(j * 1.256) * 8, 1.4, 0, TAU); x.fill(); } }
      });
    },
    spiked: function () {   // flail ball
      return make('spiked', 34, 34, function (x) {
        x.fillStyle = '#6a7078';
        for (var k = 0; k < 10; k++) { var a = k * TAU / 10; x.beginPath(); x.moveTo(Math.cos(a - 0.22) * 9, Math.sin(a - 0.22) * 9); x.lineTo(Math.cos(a) * 15.5, Math.sin(a) * 15.5); x.lineTo(Math.cos(a + 0.22) * 9, Math.sin(a + 0.22) * 9); x.fill(); }
        var g = x.createRadialGradient(-3, -3.5, 0.5, 0, 0, 10); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#b8c0c8'); g.addColorStop(0.8, '#5a626c'); g.addColorStop(1, '#262c32');
        x.fillStyle = g; x.beginPath(); x.arc(0, 0, 10, 0, TAU); x.fill();
      });
    },
    mine: function () {
      return make('mine', 22, 16, function (x) {
        var g = x.createRadialGradient(-2.5, -3, 0.5, 0, -1, 9); g.addColorStop(0, '#9aaa7a'); g.addColorStop(0.6, '#4a5a32'); g.addColorStop(1, '#22281a');
        x.fillStyle = '#1e2416'; x.beginPath(); x.ellipse(0, 1.5, 9.5, 5.5, 0, 0, TAU); x.fill();
        x.fillStyle = g; x.beginPath(); x.ellipse(0, -0.5, 8, 5, 0, 0, TAU); x.fill();
        x.fillStyle = '#2a2a2a'; x.fillRect(-1.5, -4.5, 3, 2.5);
      });
    },
    bottle: function (color) {
      return make('bottle|' + color, 12, 18, function (x) {
        var g = x.createLinearGradient(-3.5, 0, 3.5, 0); g.addColorStop(0, css(dark(color, 0.4), 0.95)); g.addColorStop(0.35, css(lit(color, 0.5), 0.95)); g.addColorStop(1, css(dark(color, 0.5), 0.95));
        x.fillStyle = g; x.beginPath(); x.moveTo(-3.5, 7); x.lineTo(-3.5, -1.5); x.quadraticCurveTo(-3.5, -4, -1.5, -4.5); x.lineTo(-1.5, -7); x.lineTo(1.5, -7); x.lineTo(1.5, -4.5); x.quadraticCurveTo(3.5, -4, 3.5, -1.5); x.lineTo(3.5, 7); x.closePath(); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.7)'; x.fillRect(-2.4, -1, 1, 6.5);
      });
    }
  };

  ZN.FX = {
    rgb: rgb, css: css, lit: lit, dark: dark, make: make, put: put, sphere: sphere, glow: glow, shadowAt: shadowAt, SPR: SPR,
    // additive (light-emitting) drawing
    add: function (ctx, fn) { var o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; fn(); ctx.globalCompositeOperation = o; }
  };
})(window.ZN);
