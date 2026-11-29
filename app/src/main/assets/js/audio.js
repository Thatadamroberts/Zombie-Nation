// Zombie Nation - procedural sound engine (WebAudio): layered synths, filtered noise, reverb and a bus compressor
'use strict';
(function (ZN) {
  var ctx = null, master = null, sfxBus = null, revSend = null, last = {}, noiseBuf = null, distCurve = null;
  var voices = 0, MAX_VOICES = 32;

  function ensure() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.18;
      comp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(comp);
      sfxBus = ctx.createGain(); sfxBus.gain.value = sfxLevel(); sfxBus.connect(master);
      // small-room reverb from a generated impulse
      var len = Math.floor(ctx.sampleRate * 1.3), imp = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var dd = imp.getChannelData(c); for (var k = 0; k < len; k++) dd[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3); }
      var conv = ctx.createConvolver(); conv.buffer = imp;
      revSend = ctx.createGain(); revSend.gain.value = 0.22; revSend.connect(conv); conv.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var nd = noiseBuf.getChannelData(0); for (var n = 0; n < nd.length; n++) nd[n] = Math.random() * 2 - 1;
      distCurve = new Float32Array(1024); for (var q = 0; q < 1024; q++) { var x = q / 512 - 1; distCurve[q] = Math.tanh(x * 4); }
    } catch (e) { ctx = null; }
    return ctx;
  }
  function sfxLevel() { var v = ZN.Save && ZN.Save.data ? ZN.Save.data.sfxVol : null; return v == null ? 1 : v; }

  // route a voice: dry to the SFX bus, optional reverb send, optional stereo pan
  function route(node, o, endT) {
    var outN = node;
    if (o.pan && ctx.createStereoPanner) { var pn = ctx.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, o.pan)); node.connect(pn); outN = pn; }
    outN.connect(sfxBus);
    if (o.rev) { var rg = ctx.createGain(); rg.gain.value = o.rev; outN.connect(rg); rg.connect(revSend); }
  }
  function env(g, t, a, dur, vol, curve) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
  }
  var T0 = 0, PV = 1, VM = 1;   // per-sound start time, pitch variance and level
  var LEVEL = { chain: 3, slash: 2.2, robo: 2.2, snow: 2, rattle: 1.8, buff: 1.8, groan: 1.5, flame: 1.3, blade: 1.5, iceBlade: 1.5, holyBlade: 1.4, heavySwing: 1.4, bagpipes: 1.4, coo: 1.5, spit: 1.6,
    diePoof: 1.4, dieClank: 1.5, heal: 1.4, magnet: 1.4, boom: 0.8, shotgun: 0.85, bossDie: 0.9 };

  // oscillator voice: { f, f2 (slide target), type, dur, vol, a (attack), delay, lp, q, dist, rev, pan, vib }
  function osc(o) {
    var t = T0 + (o.delay || 0), s = ctx.createOscillator(), g = ctx.createGain(), node = s, dur = o.dur || 0.1;
    s.type = o.type || 'square';
    var f = o.f * (o.noPV ? 1 : PV);
    s.frequency.setValueAtTime(f, t);
    if (o.f2) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2 * (o.noPV ? 1 : PV)), t + (o.slide || dur));
    if (o.vib) { var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; lfo.connect(lg); lg.connect(s.frequency); lfo.start(t); lfo.stop(t + (o.a || 0.005) + dur + 0.05); }
    if (o.dist) { var ws = ctx.createWaveShaper(); ws.curve = distCurve; node.connect(ws); node = ws; }
    if (o.lp) { var fl = ctx.createBiquadFilter(); fl.type = o.ft || 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); if (o.lp2) fl.frequency.exponentialRampToValueAtTime(o.lp2, t + dur); fl.Q.value = o.q || 0.8; node.connect(fl); node = fl; }
    node.connect(g); env(g, t, o.a || 0.004, dur, (o.vol || 0.15) * VM);
    route(g, o);
    voices++; s.onended = function () { voices--; };
    s.start(t); s.stop(t + (o.a || 0.004) + dur + 0.05);
  }
  // filtered noise voice: { dur, vol, f (filter freq), f2 (sweep), ft (filter type), q, a, delay, rev, pan, dist }
  function nz(o) {
    var t = T0 + (o.delay || 0), s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), dur = o.dur || 0.1, node = s;
    s.buffer = noiseBuf; s.playbackRate.value = o.rate || 1;
    fl.type = o.ft || 'lowpass'; fl.frequency.setValueAtTime(o.f || 2000, t); fl.Q.value = o.q || 0.7;
    if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    if (o.dist) { var ws = ctx.createWaveShaper(); ws.curve = distCurve; node.connect(ws); node = ws; }
    node.connect(fl); fl.connect(g); env(g, t, o.a || 0.003, dur, (o.vol || 0.2) * VM);
    route(g, o);
    voices++; s.onended = function () { voices--; };
    s.start(t, Math.random() * 1.5); s.stop(t + (o.a || 0.003) + dur + 0.05);
  }
  function arp(notes, step, o) { notes.forEach(function (f, i) { osc(Object.assign({}, o, { f: f, delay: (o.delay || 0) + i * step })); }); }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ---------------------------------------------------------------- the library
  var S = {
    // ---- UI
    click:   function () { osc({ f: 1800, f2: 1200, type: 'sine', dur: 0.035, vol: 0.09 }); nz({ dur: 0.015, vol: 0.05, f: 6000, ft: 'highpass' }); },
    coin:    function () { osc({ f: 1568, type: 'square', dur: 0.06, vol: 0.05, lp: 5000 }); osc({ f: 2093, type: 'square', dur: 0.18, vol: 0.05, delay: 0.06, lp: 5000, rev: 0.3 }); },
    buy:     function () { nz({ dur: 0.05, vol: 0.12, f: 3000, ft: 'bandpass', q: 3 }); arp([1319, 1760, 2637], 0.05, { type: 'triangle', dur: 0.2, vol: 0.09, rev: 0.4 }); },
    levelup: function () { arp([523, 659, 784, 1046], 0.065, { type: 'square', dur: 0.14, vol: 0.06, lp: 4000, rev: 0.35 }); osc({ f: 1046, f2: 2093, type: 'sine', dur: 0.35, vol: 0.05, delay: 0.26, rev: 0.5 }); },
    evolve:  function () { arp([392, 523, 659, 784, 1046, 1318, 1568], 0.07, { type: 'triangle', dur: 0.3, vol: 0.1, rev: 0.6 }); nz({ dur: 1.0, vol: 0.06, f: 8000, f2: 2000, ft: 'highpass', delay: 0.1, rev: 0.6 }); osc({ f: 131, type: 'sawtooth', dur: 0.9, vol: 0.06, lp: 900, delay: 0.1 }); },
    win:     function () { arp([523, 659, 784, 1046], 0.13, { type: 'square', dur: 0.22, vol: 0.07, lp: 3500, rev: 0.4 }); arp([659, 784, 1046, 1318], 0.13, { type: 'triangle', dur: 0.5, vol: 0.06, delay: 0.55, rev: 0.6 }); osc({ f: 131, type: 'sawtooth', dur: 1.2, vol: 0.05, lp: 700, delay: 0.55 }); },
    lose:    function () { arp([392, 349, 311, 262], 0.22, { type: 'sawtooth', dur: 0.4, vol: 0.06, lp: 1200, rev: 0.5 }); osc({ f: 65, f2: 40, type: 'sine', dur: 1.4, vol: 0.18, delay: 0.7 }); },
    achieve: function () { arp([784, 988, 1175, 1568], 0.06, { type: 'triangle', dur: 0.25, vol: 0.08, rev: 0.5 }); osc({ f: 3136, type: 'sine', dur: 0.6, vol: 0.03, delay: 0.24, rev: 0.7 }); },

    // ---- generic combat
    shoot:   function () { nz({ dur: 0.05, vol: 0.13, f: 2500, f2: 600, ft: 'bandpass', q: 1.2 }); osc({ f: 260, f2: 90, type: 'square', dur: 0.06, vol: 0.06, lp: 1500 }); },
    slash:   function () { nz({ dur: 0.14, vol: 0.14, f: 1200, f2: 5000, ft: 'bandpass', q: 2.5, a: 0.02 }); },
    hit:     function () { nz({ dur: 0.05, vol: 0.12, f: 900, ft: 'lowpass' }); osc({ f: 160, f2: 70, type: 'sine', dur: 0.06, vol: 0.12 }); },
    boom:    function () { osc({ f: 110, f2: 32, type: 'sine', dur: 0.5, vol: 0.4 }); nz({ dur: 0.45, vol: 0.32, f: 2400, f2: 180, dist: true }); nz({ dur: 0.9, vol: 0.08, f: 900, f2: 120, delay: 0.05, rev: 0.6 }); },
    smallBoom: function () { osc({ f: 160, f2: 50, type: 'sine', dur: 0.22, vol: 0.25 }); nz({ dur: 0.22, vol: 0.2, f: 3000, f2: 300 }); },
    zap:     function () { osc({ f: 2400, f2: 300, type: 'sawtooth', dur: 0.12, vol: 0.06, lp: 6000 }); nz({ dur: 0.1, vol: 0.08, f: 5000, ft: 'highpass', dist: true }); },

    // ---- weapon voices
    pistol:  function () { nz({ dur: 0.06, vol: 0.16, f: 3200, f2: 700, ft: 'bandpass', q: 1 }); osc({ f: 320, f2: 80, type: 'square', dur: 0.07, vol: 0.07, lp: 1800 }); nz({ dur: 0.25, vol: 0.03, f: 1500, delay: 0.03, rev: 0.4 }); },
    shotgun: function () { osc({ f: 140, f2: 45, type: 'sine', dur: 0.18, vol: 0.3 }); nz({ dur: 0.22, vol: 0.3, f: 3500, f2: 400, dist: true }); nz({ dur: 0.08, vol: 0.08, f: 2000, ft: 'bandpass', q: 6, delay: 0.25 }); nz({ dur: 0.06, vol: 0.08, f: 1400, ft: 'bandpass', q: 6, delay: 0.34 }); },
    minigun: function () { nz({ dur: 0.035, vol: 0.12, f: 2800, f2: 900, ft: 'bandpass', q: 1.5 }); osc({ f: 200, f2: 120, type: 'square', dur: 0.03, vol: 0.05, lp: 1200 }); },
    laser:   function () { osc({ f: 2600, f2: 500, type: 'sawtooth', dur: 0.12, vol: 0.06, lp: 5000, slide: 0.1 }); osc({ f: 1300, f2: 250, type: 'square', dur: 0.1, vol: 0.03, lp: 3000 }); },
    plasma:  function () { osc({ f: 180, f2: 520, type: 'sawtooth', dur: 0.22, vol: 0.08, lp: 1400, vib: [28, 40] }); osc({ f: 90, type: 'sine', dur: 0.2, vol: 0.1 }); },
    rail:    function () { osc({ f: 300, f2: 3000, type: 'sawtooth', dur: 0.08, vol: 0.05, lp: 4000 }); nz({ dur: 0.04, vol: 0.22, f: 6000, ft: 'highpass', delay: 0.08 }); osc({ f: 90, f2: 40, type: 'sine', dur: 0.3, vol: 0.25, delay: 0.08 }); nz({ dur: 0.6, vol: 0.06, f: 3000, f2: 300, delay: 0.1, rev: 0.6 }); },
    bow:     function () { osc({ f: 220, f2: 180, type: 'triangle', dur: 0.12, vol: 0.12, lp: 1500 }); nz({ dur: 0.18, vol: 0.07, f: 1500, f2: 4000, ft: 'bandpass', q: 3, delay: 0.02 }); },
    crossbow:function () { nz({ dur: 0.03, vol: 0.18, f: 1500, ft: 'bandpass', q: 2 }); osc({ f: 160, f2: 120, type: 'triangle', dur: 0.15, vol: 0.14, lp: 1200 }); nz({ dur: 0.15, vol: 0.06, f: 2500, f2: 6000, ft: 'bandpass', q: 3, delay: 0.03 }); },
    throwW:  function () { nz({ dur: 0.22, vol: 0.11, f: 600, f2: 2600, ft: 'bandpass', q: 3, a: 0.04 }); },
    heavySwing: function () { nz({ dur: 0.22, vol: 0.16, f: 400, f2: 2000, ft: 'bandpass', q: 2, a: 0.05 }); osc({ f: 90, f2: 60, type: 'sine', dur: 0.2, vol: 0.08, delay: 0.05 }); },
    blade:   function () { nz({ dur: 0.12, vol: 0.12, f: 2000, f2: 7000, ft: 'bandpass', q: 3, a: 0.015 }); osc({ f: 3200, f2: 2600, type: 'sine', dur: 0.25, vol: 0.025, delay: 0.03, rev: 0.4 }); },
    iceBlade:function () { nz({ dur: 0.12, vol: 0.1, f: 3000, f2: 8000, ft: 'bandpass', q: 3 }); arp([2637, 3136, 3951], 0.025, { type: 'sine', dur: 0.2, vol: 0.03, rev: 0.6 }); },
    fireBlade:function () { nz({ dur: 0.22, vol: 0.16, f: 300, f2: 1600, a: 0.03 }); nz({ dur: 0.3, vol: 0.06, f: 3000, ft: 'highpass', delay: 0.04 }); },
    elecBlade:function () { nz({ dur: 0.1, vol: 0.1, f: 3000, f2: 7000, ft: 'bandpass', q: 3 }); osc({ f: 120, type: 'sawtooth', dur: 0.12, vol: 0.06, dist: true, lp: 3000, vib: [60, 30] }); },
    holyBlade:function () { nz({ dur: 0.18, vol: 0.12, f: 2000, f2: 6000, ft: 'bandpass', q: 2 }); arp([1046, 1318, 1568], 0.03, { type: 'triangle', dur: 0.35, vol: 0.05, rev: 0.7 }); },
    flame:   function () { nz({ dur: 0.14, vol: 0.1, f: 500, f2: 1400, q: 0.5 }); nz({ dur: 0.1, vol: 0.04, f: 4000, ft: 'highpass' }); },
    thunder: function () { nz({ dur: 0.05, vol: 0.2, f: 7000, ft: 'highpass' }); osc({ f: 80, f2: 35, type: 'sawtooth', dur: 0.6, vol: 0.12, lp: 300, dist: true, delay: 0.03 }); nz({ dur: 1.0, vol: 0.12, f: 600, f2: 80, delay: 0.05, rev: 0.7 }); },
    glass:   function () { arp([3200, 4100, 2800, 3600], 0.018, { type: 'sine', dur: 0.12, vol: 0.04 }); nz({ dur: 0.12, vol: 0.12, f: 6000, ft: 'highpass' }); nz({ dur: 0.5, vol: 0.06, f: 1800, ft: 'bandpass', q: 1, delay: 0.08 }); },
    bagpipes:function () { osc({ f: 233, type: 'sawtooth', dur: 0.5, vol: 0.05, lp: 1800, a: 0.05, vib: [5.5, 4], rev: 0.4 }); osc({ f: 117, type: 'sawtooth', dur: 0.5, vol: 0.04, lp: 900, a: 0.05 }); osc({ f: 466, type: 'square', dur: 0.4, vol: 0.025, lp: 2200, a: 0.05, delay: 0.08 }); },
    whack:   function () { osc({ f: 260, f2: 110, type: 'triangle', dur: 0.08, vol: 0.18 }); nz({ dur: 0.05, vol: 0.12, f: 1800, ft: 'bandpass', q: 2 }); },
    chain:   function () { for (var i = 0; i < 4; i++) nz({ dur: 0.04, vol: 0.06, f: 3000 + i * 600, ft: 'bandpass', q: 8, delay: i * 0.03 }); nz({ dur: 0.12, vol: 0.1, f: 800, f2: 3000, ft: 'bandpass', q: 2 }); },
    tok:     function () { osc({ f: 900, f2: 700, type: 'sine', dur: 0.05, vol: 0.14 }); nz({ dur: 0.02, vol: 0.08, f: 3000, ft: 'bandpass', q: 3 }); },
    coo:     function () { osc({ f: 420, f2: 360, type: 'sine', dur: 0.18, vol: 0.06, vib: [9, 25] }); },
    harpoon: function () { osc({ f: 140, f2: 95, type: 'triangle', dur: 0.25, vol: 0.12 }); nz({ dur: 0.2, vol: 0.08, f: 1000, f2: 4000, ft: 'bandpass', q: 3 }); },
    pop:     function () { osc({ f: 600, f2: 1400, type: 'sine', dur: 0.06, vol: 0.1 }); },
    bleep:   function () { osc({ f: 1760, type: 'square', dur: 0.04, vol: 0.035, lp: 4000 }); osc({ f: 2349, type: 'square', dur: 0.04, vol: 0.03, lp: 4000, delay: 0.04 }); },
    gravity: function () { osc({ f: 60, f2: 220, type: 'sawtooth', dur: 0.6, vol: 0.08, lp: 600, lp2: 1800, a: 0.1, rev: 0.5 }); osc({ f: 40, type: 'sine', dur: 0.8, vol: 0.15, a: 0.1 }); },
    launch:  function () { nz({ dur: 0.08, vol: 0.08, f: 600, ft: 'bandpass', q: 4 }); osc({ f: 120, f2: 80, type: 'triangle', dur: 0.12, vol: 0.1 }); nz({ dur: 0.4, vol: 0.09, f: 400, f2: 1600, ft: 'bandpass', q: 2, a: 0.08, delay: 0.06 }); },
    firework:function () { nz({ dur: 0.35, vol: 0.08, f: 1500, f2: 5000, ft: 'bandpass', q: 4, a: 0.1 }); osc({ f: 900, f2: 2400, type: 'sine', dur: 0.35, vol: 0.03 }); },
    snow:    function () { nz({ dur: 0.08, vol: 0.12, f: 1200, ft: 'bandpass', q: 1 }); },

    // ---- enemies
    dieSplat: function () { nz({ dur: 0.12, vol: 0.14, f: 700, f2: 200, q: 2 }); osc({ f: 120, f2: 60, type: 'sine', dur: 0.1, vol: 0.12 }); },
    dieClank: function () { arp([1200, 1700, 950], 0.03, { type: 'square', dur: 0.06, vol: 0.04, lp: 4000 }); nz({ dur: 0.1, vol: 0.12, f: 2500, ft: 'bandpass', q: 4 }); },
    diePoof:  function () { nz({ dur: 0.3, vol: 0.08, f: 1500, f2: 6000, ft: 'bandpass', q: 1, a: 0.02, rev: 0.5 }); osc({ f: 700, f2: 1400, type: 'sine', dur: 0.25, vol: 0.03, rev: 0.6 }); },
    dieRobot: function () { osc({ f: 900, f2: 120, type: 'square', dur: 0.14, vol: 0.05, lp: 3000 }); nz({ dur: 0.08, vol: 0.1, f: 5000, ft: 'highpass', dist: true }); },
    dieSquelch: function () { osc({ f: 90, f2: 30, type: 'sine', dur: 0.35, vol: 0.32 }); nz({ dur: 0.35, vol: 0.26, f: 1200, f2: 150, q: 3, dist: true }); nz({ dur: 0.5, vol: 0.06, f: 500, delay: 0.05, rev: 0.5 }); },
    groan:   function () { var f = 85 + Math.random() * 40; osc({ f: f, f2: f * 0.7, type: 'sawtooth', dur: 0.7, vol: 0.06, lp: 500, q: 4, a: 0.15, vib: [5, 6], pan: Math.random() * 1.4 - 0.7, rev: 0.4 }); },
    rattle:  function () { for (var i = 0; i < 6; i++) nz({ dur: 0.025, vol: 0.05, f: 2500, ft: 'bandpass', q: 6, delay: i * 0.04, pan: 0.3 }); },
    robo:    function () { arp([300, 450, 240], 0.07, { type: 'square', dur: 0.06, vol: 0.03, lp: 2000, pan: Math.random() * 1.4 - 0.7 }); },
    spit:    function () { nz({ dur: 0.1, vol: 0.1, f: 1500, f2: 500, ft: 'bandpass', q: 2 }); osc({ f: 300, f2: 700, type: 'sine', dur: 0.08, vol: 0.04 }); },
    boss:    function () { osc({ f: 75, f2: 48, type: 'sawtooth', dur: 1.1, vol: 0.18, lp: 700, dist: true, a: 0.08, vib: [7, 8] }); osc({ f: 112, f2: 70, type: 'sawtooth', dur: 1.0, vol: 0.08, lp: 900, a: 0.08 }); nz({ dur: 1.0, vol: 0.12, f: 600, f2: 200, a: 0.1, rev: 0.6 }); },
    bossMech:function () { osc({ f: 55, type: 'square', dur: 1.2, vol: 0.12, lp: 400, a: 0.05 }); arp([220, 330, 220, 440], 0.12, { type: 'sawtooth', dur: 0.1, vol: 0.06, lp: 2000 }); nz({ dur: 1.0, vol: 0.1, f: 3000, f2: 300, dist: true, rev: 0.5 }); },
    bossDie: function () { S.boom(); osc({ f: 140, f2: 30, type: 'sawtooth', dur: 1.6, vol: 0.12, lp: 600, dist: true, delay: 0.1, rev: 0.6 }); arp([523, 659, 784, 1046], 0.1, { type: 'triangle', dur: 0.4, vol: 0.05, delay: 0.6, rev: 0.6 }); },
    slam:    function () { osc({ f: 70, f2: 28, type: 'sine', dur: 0.5, vol: 0.4 }); nz({ dur: 0.35, vol: 0.2, f: 800, f2: 100, dist: true }); },
    warn:    function () { arp([880, 660], 0.12, { type: 'square', dur: 0.1, vol: 0.05, lp: 2500 }); },

    // ---- player and pickups
    hurt:    function () { osc({ f: 180, f2: 90, type: 'sawtooth', dur: 0.16, vol: 0.12, lp: 900 }); nz({ dur: 0.08, vol: 0.12, f: 1200, q: 1 }); },
    heal:    function () { arp([659, 880, 1175, 1568], 0.05, { type: 'sine', dur: 0.25, vol: 0.06, rev: 0.6 }); },
    gem:     function () { osc({ f: GEM.f, type: 'sine', dur: 0.08, vol: 0.06, noPV: true }); osc({ f: GEM.f * 2, type: 'sine', dur: 0.05, vol: 0.02, noPV: true, rev: 0.3 }); },
    magnet:  function () { osc({ f: 300, f2: 2400, type: 'sine', dur: 0.6, vol: 0.06, rev: 0.4 }); nz({ dur: 0.6, vol: 0.04, f: 1000, f2: 6000, ft: 'bandpass', q: 3 }); },
    chest:   function () { nz({ dur: 0.06, vol: 0.1, f: 900, ft: 'bandpass', q: 3 }); arp([784, 988, 1175, 1568, 1976], 0.06, { type: 'triangle', dur: 0.3, vol: 0.07, rev: 0.6, delay: 0.08 }); },
    buff:    function () { osc({ f: 220, f2: 880, type: 'sawtooth', dur: 0.3, vol: 0.06, lp: 2500 }); arp([880, 1109, 1319], 0.05, { type: 'square', dur: 0.12, vol: 0.04, lp: 4000, delay: 0.25, rev: 0.4 }); },
    revive:  function () { osc({ f: 130, f2: 520, type: 'sawtooth', dur: 0.8, vol: 0.08, lp: 1500, rev: 0.6 }); arp([523, 784, 1046], 0.1, { type: 'triangle', dur: 0.5, vol: 0.07, delay: 0.5, rev: 0.7 }); },
    wave:    function () { var era = ZN.game && ZN.game.era; if (era === 'future') { arp([440, 554, 659], 0.08, { type: 'sawtooth', dur: 0.25, vol: 0.05, lp: 2500, rev: 0.5 }); return; }
      osc({ f: 233, type: 'sawtooth', dur: 0.7, vol: 0.07, lp: 1100, a: 0.06, rev: 0.6, vib: [5, 3] }); osc({ f: 349, type: 'sawtooth', dur: 0.5, vol: 0.05, lp: 1300, a: 0.06, delay: 0.25, rev: 0.6 }); },
    threat:  function () { for (var i = 0; i < 3; i++) osc({ f: 700, f2: 400, type: 'square', dur: 0.18, vol: 0.05, lp: 2000, delay: i * 0.22 }); osc({ f: 60, type: 'sawtooth', dur: 0.7, vol: 0.06, lp: 300 }); },
    lieutenant: function () { osc({ f: 98, f2: 73, type: 'sawtooth', dur: 0.6, vol: 0.1, lp: 700, dist: true, a: 0.05 }); nz({ dur: 0.4, vol: 0.06, f: 900, rev: 0.4 }); }
  };
  S.dieBig = S.dieSquelch;

  // XP gems chime higher when collected in quick succession
  var GEM = { f: 1046, n: 0, t: 0 };

  // Each weapon gets its own voice: generic calls made while a weapon fires are swapped for these
  var WEAPON_SFX = {
    pistol: 'pistol', minigun: 'minigun', shotgun: 'shotgun', boomstick: 'shotgun',
    laserPistol: 'laser', photonStorm: 'laser', plasmaCannon: 'plasma', sunCannon: 'plasma', railgun: 'rail', massDriver: 'rail',
    droneSwarm: 'bleep', hiveMind: 'bleep', gravityWell: 'gravity', singularity: 'gravity',
    longbow: 'bow', arrowStorm: 'bow', crossbow: 'crossbow', ballista: 'crossbow', harpoon: 'harpoon', krakensReach: 'harpoon',
    throwingAxes: 'throwW', axeWhirlwind: 'throwW', longsword: 'blade', caliburn: 'holyBlade', halberd: 'heavySwing', yeomansWrath: 'heavySwing',
    iceSword: 'iceBlade', fireSword: 'fireBlade', elecSword: 'elecBlade', swordOfLight: 'holyBlade',
    flamethrower: 'flame', dragonsBreath: 'flame', lightning: 'thunder', thunderstorm: 'thunder', teslaBolts: 'zap',
    molotov: 'glass', napalm: 'glass', holyWater: 'glass', sanctified: 'glass', steamBombs: 'glass',
    bagpipes: 'bagpipes', highlandLament: 'bagpipes', cricketBat: 'whack', sixHitter: 'whack',
    bikeChain: 'chain', chainReaper: 'chain', cricketBall: 'tok', fastBowler: 'tok', darts: 'throwW', bullseye: 'throwW',
    pigeon: 'coo', pigeonSquadron: 'coo', gnome: 'pop', gnomeArmy: 'pop', trebuchet: 'launch', siegeEngine: 'launch',
    fireworks: 'firework', snowball: 'snow', eggs: 'throwW', pumpkin: 'launch'
  };
  var SWAPPABLE = { shoot: 1, zap: 1, slash: 1, boom: 1 };
  var weaponCtx = null;
  var lastBuzz = 0;
  // Vibration: native bridge on Android, navigator.vibrate elsewhere
  ZN.haptic = function (pattern) {
    if (ZN.Save.data.haptics === false) return;
    var now = performance.now();
    if (now - lastBuzz < 70) return;
    lastBuzz = now;
    try {
      if (window.AndroidBridge && window.AndroidBridge.vibrate) {
        window.AndroidBridge.vibrate(Array.isArray(pattern) ? pattern.join(',') : String(pattern));
      } else if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) { /* vibration unavailable */ }
  };

  // ------------------------------------------------------------------ music
  // Tracks are written on a 16th-note grid. lead: [midi, steps] pairs (0 = rest).
  function seq(pairs) { var out = []; pairs.forEach(function (p) { out.push(p[0]); for (var i = 1; i < p[1]; i++) out.push(-1); }); return out; }
  var TRACKS = {
    menu: { bpm: 76, roots: [45, 41, 38, 40], chords: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],
      bass: [0, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, -1, -1, -1, -1], arp: true, kick: 'x...............', snare: '................', hat: '................',
      lead: seq([[76, 8], [72, 8], [69, 8], [72, 8], [74, 8], [77, 8], [76, 12], [0, 4]]), leadVol: 0.05, bassWave: 'triangle' },
    // ---- adaptive rock tracks: prog = chord root per bar (semitones from key), lead plays from intensity 2
    battle: { rock: true, bpm: 138, key: 40, prog: [0, 0, -4, -2, 0, 0, 3, 5], leadWave: 'sawtooth', flavour: 'rock',
      lead: seq([[64, 2], [67, 2], [71, 4], [69, 2], [67, 2], [64, 4], [62, 2], [64, 2], [67, 4], [71, 2], [69, 6],
                 [72, 4], [71, 2], [69, 2], [67, 4], [64, 4], [66, 2], [67, 2], [69, 4], [71, 8],
                 [76, 4], [74, 2], [71, 2], [74, 4], [76, 4], [79, 6], [78, 2], [76, 4], [74, 4],
                 [72, 4], [71, 4], [69, 4], [67, 2], [69, 2], [71, 16]]) },
    battle_medieval: { rock: true, bpm: 124, key: 38, prog: [0, -2, -4, -5, 0, -2, 3, 2], leadWave: 'triangle', leadVib: 6, flavour: 'folk',
      lead: seq([[74, 4], [77, 2], [76, 2], [74, 4], [69, 4], [72, 4], [76, 2], [74, 2], [72, 4], [67, 4],
                 [70, 4], [74, 2], [72, 2], [70, 4], [65, 4], [69, 4], [73, 4], [76, 4], [81, 4],
                 [81, 2], [79, 2], [77, 2], [76, 2], [74, 4], [72, 4], [74, 2], [76, 2], [77, 4], [76, 4], [74, 4],
                 [77, 4], [76, 2], [74, 2], [72, 4], [70, 4], [69, 8], [73, 8]]) },
    battle_future: { rock: true, bpm: 146, key: 40, prog: [0, -4, 3, -2, 0, -4, 5, 3], leadWave: 'sawtooth', flavour: 'cyber',
      lead: seq([[76, 2], [79, 2], [83, 4], [81, 2], [79, 2], [76, 4], [72, 2], [76, 2], [79, 4], [77, 2], [76, 2], [72, 4],
                 [79, 2], [83, 2], [86, 4], [84, 2], [83, 2], [79, 4], [74, 2], [78, 2], [81, 4], [83, 4], [86, 4],
                 [88, 4], [86, 2], [83, 2], [79, 4], [83, 4], [84, 4], [83, 2], [81, 2], [79, 8],
                 [76, 4], [79, 4], [83, 4], [86, 4], [88, 16]]) },
    boss: { rock: true, bpm: 164, key: 40, prog: [0, 1, 0, -2, 0, 1, 3, -1], leadWave: 'sawtooth', flavour: 'rock', fixedI: 3,
      lead: seq([[76, 2], [0, 2], [76, 2], [75, 2], [76, 4], [79, 4], [77, 2], [76, 2], [74, 2], [72, 2], [71, 8],
                 [76, 2], [0, 2], [76, 2], [75, 2], [76, 4], [83, 4], [82, 2], [81, 2], [79, 2], [77, 2], [76, 8],
                 [88, 4], [87, 2], [84, 2], [83, 4], [79, 4], [80, 4], [83, 4], [86, 4], [88, 4],
                 [89, 4], [88, 4], [84, 4], [83, 4], [80, 8], [83, 8]]) },
    // ---- variety: a second theme per era, plus tracks for county conditions and seasons
    battle_b: { rock: true, bpm: 150, key: 45, prog: [0, 0, -2, -4, 0, 0, -5, -2], leadWave: 'sawtooth', flavour: 'rock',
      lead: seq([[76, 2], [74, 2], [72, 2], [74, 2], [76, 4], [81, 4], [79, 2], [76, 2], [74, 2], [72, 2], [74, 8],
                 [72, 2], [74, 2], [76, 2], [79, 2], [81, 4], [84, 4], [83, 4], [81, 4], [79, 4], [76, 4]]) },
    battle_medieval_b: { rock: true, bpm: 132, key: 40, prog: [0, -2, 0, -5, 0, -2, 3, 5], leadWave: 'triangle', leadVib: 6, flavour: 'folk',
      lead: seq([[76, 2], [79, 2], [81, 2], [83, 4], [81, 2], [79, 2], [78, 2], [76, 4], [74, 4], [76, 8],
                 [79, 2], [81, 2], [83, 2], [86, 4], [85, 2], [83, 2], [81, 2], [83, 4], [81, 2], [79, 2], [76, 8]]) },
    battle_future_b: { rock: true, bpm: 154, key: 38, prog: [0, 3, -2, 5, 0, 3, 7, 5], leadWave: 'sawtooth', flavour: 'cyber',
      lead: seq([[86, 2], [84, 2], [81, 2], [79, 2], [81, 4], [77, 4], [79, 2], [81, 2], [84, 4], [81, 8],
                 [74, 2], [77, 2], [79, 2], [81, 2], [84, 4], [86, 4], [89, 4], [88, 4], [86, 8]]) },
    // fog, blackout, restless graves: slow and eerie (music box and ghostly pad), still erupts into metal on the final wave
    spooky: { rock: true, bpm: 92, key: 38, prog: [0, 1, 0, -2, 0, 1, 3, 1], leadWave: 'triangle', leadVib: 4, flavour: 'spooky', padFrom: 0, musicbox: true, halfUpTo: 1,
      riff: ['O...............', 'O.......O.......', 'O.P.P.P.O.P.P.PP', 'OPPPOPPPOPOPOPPP'],
      kick: ['x...............', 'x.......x.......', 'x...x...x...x.x.', 'xxxxxxxxxxxxxxxx'],
      hats: ['........o.......', '....r.......r...', 'x.x.x.x.x.x.x.xo', 'r.r.r.r.r.r.r.r.'],
      lead: seq([[74, 4], [75, 4], [74, 4], [70, 4], [74, 4], [77, 4], [75, 8], [74, 4], [75, 4], [79, 4], [77, 4], [75, 4], [74, 4], [73, 8],
                 [81, 6], [79, 2], [77, 4], [75, 4], [77, 4], [75, 4], [74, 8], [70, 4], [74, 4], [75, 4], [77, 4], [74, 16]]) },
    spooky_halloween: { rock: true, bpm: 96, key: 37, prog: [0, 1, 0, -2, 0, 1, 3, 6], leadWave: 'triangle', leadVib: 4, flavour: 'spooky', padFrom: 0, musicbox: true, organ: true, halfUpTo: 1,
      riff: ['O...............', 'O.......O.......', 'O.P.P.P.O.P.P.PP', 'OPPPOPPPOPOPOPPP'],
      kick: ['x...............', 'x.......x.......', 'x...x...x...x.x.', 'xxxxxxxxxxxxxxxx'],
      hats: ['........o.......', '....r.......r...', 'x.x.x.x.x.x.x.xo', 'r.r.r.r.r.r.r.r.'],
      lead: seq([[73, 4], [74, 4], [73, 4], [69, 4], [73, 4], [76, 4], [74, 8], [73, 4], [74, 4], [78, 4], [76, 4], [74, 4], [73, 4], [72, 8],
                 [80, 6], [78, 2], [76, 4], [74, 4], [76, 4], [74, 4], [73, 8], [69, 4], [73, 4], [74, 4], [76, 4], [73, 16]]) },
    // thunderstorm (and Bonfire Night): fast thrash with tremolo picking and rolling thunder
    thrash: { rock: true, bpm: 176, key: 40, prog: [0, 0, 1, 0, 0, 0, 3, 1], leadWave: 'sawtooth', flavour: 'rock', thunder: true,
      riff: ['P.P.P.P.P.P.P.P.', 'PPPPPPPPOPPPPPPP', 'PPPPOPPPPPPPOPOP', 'PPPPPPPPPPPPPPPP'],
      kick: ['x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx'],
      hats: ['x.x.x.x.x.x.x.x.', 'r.r.r.r.r.r.r.r.', 'r.r.r.r.r.r.r.r.', 'r.r.r.r.r.r.r.r.'],
      lead: seq([[76, 2], [77, 2], [76, 2], [74, 2], [76, 4], [71, 4], [72, 2], [74, 2], [76, 2], [77, 2], [79, 8],
                 [76, 2], [77, 2], [79, 2], [81, 2], [83, 4], [84, 4], [83, 2], [81, 2], [79, 2], [77, 2], [76, 8]]) },
    // boggy ground and gas leaks: slow, crushing sludge
    doom: { rock: true, bpm: 84, key: 36, prog: [0, 0, -2, 1, 0, 0, 3, 1], leadWave: 'sawtooth', flavour: 'rock', padFrom: 2, halfUpTo: 2,
      riff: ['O.......O.......', 'O.....O.O.......', 'O.P.O.P.O.PPO...', 'OPPPOPPPOPOPOPPP'],
      kick: ['x.......x.......', 'x.....x.x.......', 'x.x...x.x.x...x.', 'xxxxxxxxxxxxxxxx'],
      hats: ['r.......r.......', 'r...r...r...r...', 'r.r.r.r.r.r.r.r.', 'r.r.r.r.r.r.r.r.'],
      lead: seq([[72, 8], [75, 8], [77, 8], [75, 4], [73, 4], [72, 8], [70, 8], [67, 16]]) },
    // hidden hoards and supply drops (and Easter): bright, fast punk rock in a major key
    punk: { rock: true, bpm: 172, key: 43, prog: [0, 5, 7, 5, 0, 5, -3, 7], leadWave: 'square', flavour: 'rock', major: true,
      riff: ['O.O.O.O.O.O.O.O.', 'O.O.O.O.O.O.OOO.', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO'],
      kick: ['x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx'],
      lead: seq([[79, 4], [78, 2], [76, 2], [74, 4], [71, 4], [72, 4], [74, 2], [76, 2], [74, 8],
                 [79, 4], [81, 2], [83, 2], [81, 4], [79, 4], [76, 4], [78, 4], [79, 8]]) },
    // Christmas: sleigh-bell rock (Jingle Bells is public domain)
    jingle: { rock: true, bpm: 150, key: 43, prog: [0, 0, 5, 0, 7, 5, 0, 7], leadWave: 'square', flavour: 'rock', major: true, bells: true,
      riff: ['O...O...O...O...', 'O.O.O.O.O.O.O.O.', 'O.OOO.OOO.OOO.OO', 'OOOOOOOOOOOOOOOO'],
      lead: seq([[71, 2], [71, 2], [71, 4], [71, 2], [71, 2], [71, 4], [71, 2], [74, 2], [67, 3], [69, 1], [71, 8],
                 [72, 2], [72, 2], [72, 3], [72, 1], [72, 2], [71, 2], [71, 2], [71, 1], [71, 1], [71, 2], [69, 2], [69, 2], [71, 2], [69, 4], [74, 4]]) },
    // boss for the eerie and sludgy counties
    boss_dark: { rock: true, bpm: 112, key: 38, prog: [0, 1, 0, -1, 0, 1, 3, 6], leadWave: 'sawtooth', flavour: 'spooky', fixedI: 3, padFrom: 0,
      riff: ['O...............', 'O.......O.......', 'O.P.P.P.O.P.P.PP', 'O...OPPPO...OPOP'],
      lead: seq([[74, 4], [75, 4], [74, 2], [73, 2], [74, 4], [86, 8], [84, 4], [82, 4], [81, 8], [80, 4], [81, 4],
                 [75, 4], [74, 4], [73, 8], [74, 16]]) }
  };
  function mf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  var music = { want: null, track: null, step: 0, next: 0, timer: null, gain: null, I: 0, pendingI: 0, gtr: null, fill: false };

  // ---------------------------------------------------------------- rock band
  // guitars share one distortion stage (power chords intermodulate like a real amp)
  function gtrBus() {
    if (music.gtr) return music.gtr;
    var pre = ctx.createGain(), ws = ctx.createWaveShaper(), hp = ctx.createBiquadFilter(), cab = ctx.createBiquadFilter(), mid = ctx.createBiquadFilter(), out = ctx.createGain();
    var curve = new Float32Array(2048); for (var k = 0; k < 2048; k++) { var x = k / 1024 - 1; curve[k] = Math.tanh(x * 9) * 0.9; }
    ws.curve = curve; ws.oversample = '2x';
    pre.gain.value = 1.6; hp.type = 'highpass'; hp.frequency.value = 90;
    cab.type = 'lowpass'; cab.frequency.value = 3400; cab.Q.value = 0.9;
    mid.type = 'peaking'; mid.frequency.value = 800; mid.gain.value = -4; mid.Q.value = 1;
    out.gain.value = 0.085;
    pre.connect(ws); ws.connect(hp); hp.connect(mid); mid.connect(cab); cab.connect(out); out.connect(music.gain);
    music.gtr = pre; return pre;
  }
  // power chord: root + fifth (+ octave when big). palm = short, muffled chug
  function chord(root, t, dur, palm, big) {
    var bus = gtrBus(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = palm ? 700 : 5000;
    var notes = big ? [0, 7, 12] : [0, 7];
    notes.forEach(function (n, k) {
      [-6, 6].forEach(function (det) {
        var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mf(root + n); o.detune.value = det + k * 2;
        o.connect(lp); o.start(t); o.stop(t + dur + 0.05);
      });
    });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(palm ? 0.32 : 0.26, t + 0.005);
    g.gain.exponentialRampToValueAtTime(palm ? 0.02 : 0.08, t + dur * 0.9); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.04);
    lp.connect(g); g.connect(bus);
  }
  function lead(freq, t, dur, wave, vol, vib) {
    var o = ctx.createOscillator(), g = ctx.createGain(), ws = ctx.createWaveShaper(), lp = ctx.createBiquadFilter();
    o.type = wave; o.frequency.setValueAtTime(freq, t);
    if (dur > 0.18) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib || 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freq * 0.012, t + Math.min(0.3, dur * 0.5)); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    ws.curve = distCurve; lp.type = 'lowpass'; lp.frequency.value = wave === 'triangle' ? 3500 : 2600;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.setValueAtTime(vol * 0.8, t + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    if (wave === 'triangle') o.connect(lp); else { o.connect(ws); ws.connect(lp); }
    lp.connect(g); g.connect(music.gain); if (revSend) { var rg = ctx.createGain(); rg.gain.value = 0.25; g.connect(rg); rg.connect(revSend); }
    o.start(t); o.stop(t + dur + 0.05);
  }
  function pad(root, t, dur, major) {   // dark choir-like pad for the boss
    [0, major ? 4 : 3, 7, 12].forEach(function (n) {
      [-9, 9].forEach(function (det) {
        var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
        o.type = 'sawtooth'; o.frequency.value = mf(root + 24 + n); o.detune.value = det;
        lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 2;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.012, t + dur * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(lp); lp.connect(g); g.connect(music.gain); if (revSend) g.connect(revSend);
        o.start(t); o.stop(t + dur + 0.05);
      });
    });
  }
  function hit(kind, t, vol) {   // rock kit
    vol = vol || 1;
    if (kind === 'kick') {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.09);
      g.gain.setValueAtTime(0.55 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g); g.connect(music.gain); o.start(t); o.stop(t + 0.24);
      noiseHit(t, 0.012, 0.12 * vol, 4000, 'bandpass'); return;
    }
    if (kind === 'snare') {
      var so = ctx.createOscillator(), sg = ctx.createGain();
      so.type = 'triangle'; so.frequency.setValueAtTime(230, t); so.frequency.exponentialRampToValueAtTime(160, t + 0.08);
      sg.gain.setValueAtTime(0.18 * vol, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      so.connect(sg); sg.connect(music.gain); so.start(t); so.stop(t + 0.12);
      noiseHit(t, 0.16, 0.28 * vol, 2200, 'bandpass', true); return;
    }
    if (kind === 'hat') { noiseHit(t, 0.03, 0.06 * vol, 8000, 'highpass'); return; }
    if (kind === 'ohat') { noiseHit(t, 0.18, 0.05 * vol, 7000, 'highpass'); return; }
    if (kind === 'crash') { noiseHit(t, 1.4, 0.13 * vol, 5000, 'highpass', true); return; }
    if (kind === 'ride') { noiseHit(t, 0.35, 0.05 * vol, 9000, 'bandpass', true); return; }
    if (kind === 'tom' || kind === 'ltom') {
      var to = ctx.createOscillator(), tg = ctx.createGain(), f0 = kind === 'tom' ? 180 : 110;
      to.frequency.setValueAtTime(f0, t); to.frequency.exponentialRampToValueAtTime(f0 * 0.6, t + 0.2);
      tg.gain.setValueAtTime(0.32 * vol, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      to.connect(tg); tg.connect(music.gain); to.start(t); to.stop(t + 0.3);
    }
  }
  function jingleBell(t, accent) {   // sleigh bells: a few bright shimmering partials plus a rattle
    [5274, 6645, 7902].forEach(function (f, k) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * (0.99 + Math.random() * 0.02);
      g.gain.setValueAtTime((accent ? 0.012 : 0.007) / (k + 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g); g.connect(music.gain); o.start(t); o.stop(t + 0.27);
    });
    noiseHit(t, 0.09, accent ? 0.07 : 0.045, 9000, 'highpass');
  }
  function noiseHit(t, dur, vol, f, type, rev) {
    var src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = type === 'bandpass' ? 0.9 : 0.7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(music.gain); if (rev && revSend) { var rg = ctx.createGain(); rg.gain.value = 0.3; g.connect(rg); rg.connect(revSend); }
    src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.02);
  }
  // per-intensity parts (16 steps): guitar O = open chord, P = palm chug; drums
  var RIFF = ['O.P.P.P.O.P.P.P.', 'O.PPP.PPO.PPO.P.', 'OPPPOPPPOPPPOPOP', 'OPPPOPPPOPOPOPPP'];
  var KICK = ['x.......x.......', 'x.....x.x.......', 'x.x...x.x.x...x.', 'xxxxxxxxxxxxxxxx'];
  var HATS = ['x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.xo', 'r.r.r.r.r.r.r.r.'];
  var FILL = { 12: 'snare', 13: 'tom', 14: 'ltom', 15: 'snare' };
  function scheduleRock(tr, step, t) {
    var bar = Math.floor(step / 16), i = step % 16;
    if (i === 0 && music.pendingI !== music.I) { var up = music.pendingI > music.I; music.I = music.pendingI; if (up) hit('crash', t); }
    var I = tr.fixedI != null ? tr.fixedI : music.I;
    var bpmMul = I >= 3 && tr.fixedI == null ? 1.08 : 1, sd = 60 / (tr.bpm * bpmMul) / 4;
    var root = tr.key + tr.prog[bar % tr.prog.length];
    // a fill in the last beat before the intensity rises
    var filling = i >= 12 && music.pendingI > music.I;
    // guitars
    var rf = (tr.riff || RIFF)[I], ch = rf.charAt(i);
    if (ch !== '.') {
      var len = 1; while (len < 8 && rf.charAt((i + len) % 16) === '.') len++;
      chord(root + 12, t, ch === 'O' ? sd * len * 0.95 : sd * 0.9, ch === 'P', I >= 2 && ch === 'O');
    }
    // bass follows the guitar root
    if (I === 0 ? i % 4 === 0 : i % 2 === 0) note(mf(root), t, sd * (I === 0 ? 3.5 : 1.8), 'sawtooth', 0.075);
    // drums
    if (filling && FILL[i]) hit(FILL[i], t, 1);
    else {
      if ((tr.kick || KICK)[I].charAt(i) === 'x') hit('kick', t, I === 3 && i % 4 ? 0.7 : 1);
      if (tr.halfUpTo != null && I <= tr.halfUpTo) { if (i === 8) hit('snare', t); }   // half-time feel
      else if (i === 4 || i === 12) hit('snare', t);
      var hc = (tr.hats || HATS)[I].charAt(i);
      if (tr.bells && (hc === 'x' || i % 2 === 0)) jingleBell(t, i % 4 === 0);
      else if (hc === 'x') hit('hat', t); else if (hc === 'o') hit('ohat', t); else if (hc === 'r') hit('ride', t);
    }
    if (tr.thunder && i === 0 && bar % 4 === 2) noiseHit(t, 2.6, 0.16, 180, 'lowpass', true);   // rolling thunder
    if (tr.musicbox && I <= 1) { var mb = [0, 3, 7, 12, 15, 12, 7, 3][(i >> 1) % 8]; if (i % 2 === 0) note(mf(root + 48 + mb), t, sd * 3, 'triangle', 0.028); }
    if (tr.organ && i === 0) [0, 3, 7].forEach(function (n) { note(mf(root + 24 + n), t, sd * 15, 'square', 0.012); });
    if (i === 0 && ((I >= 2 && bar % 4 === 0) || (I === 3 && bar % 2 === 0))) hit('crash', t, 0.8);
    // era flavour
    if (tr.flavour === 'cyber' && I >= 1) { var arpN = [0, 7, 12, 15][i % 4]; note(mf(root + 36 + arpN), t, sd * 0.8, 'square', 0.022); }
    if (tr.flavour === 'folk' && I <= 1 && i % 8 === 0) note(mf(root + 24 + (i ? 7 : 0)), t, sd * 7, 'triangle', 0.03);
    if (I >= (tr.padFrom != null ? tr.padFrom : 3) && i === 0) pad(root, t, sd * 16, tr.major);
    // lead guitar from the final wave on (doubled an octave up for the boss)
    if (I >= 2) {
      var li = step % tr.lead.length, ln = tr.lead[li];
      if (ln > 0) {
        var ll = 1; while (tr.lead[(li + ll) % tr.lead.length] === -1 && ll < 16) ll++;
        lead(mf(ln), t, sd * ll * 0.95, tr.leadWave, tr.leadWave === 'triangle' ? 0.06 : 0.035, tr.leadVib);
        if (I === 3) lead(mf(ln + 12), t, sd * ll * 0.95, tr.leadWave === 'triangle' ? 'square' : 'triangle', 0.018, tr.leadVib);
      }
    } else if (I === 1 && tr.flavour !== 'folk' && i === 0 && bar % 2 === 0) {
      lead(mf(root + 36), t, sd * 14, 'triangle', 0.02);   // a soft sustained note hints at the melody to come
    }
    return sd;
  }

  function note(freq, t, dur, type, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(music.gain); o.start(t); o.stop(t + dur + 0.02);
  }
  function drum(kind, t) {
    if (kind === 'kick') {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g); g.connect(music.gain); o.start(t); o.stop(t + 0.16);
      return;
    }
    var len = kind === 'snare' ? 0.12 : 0.03, buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gg = ctx.createGain();
    f.type = kind === 'snare' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 'snare' ? 1800 : 7000;
    gg.gain.value = kind === 'snare' ? 0.16 : 0.05;
    src.buffer = buf; src.connect(f); f.connect(gg); gg.connect(music.gain); src.start(t);
  }
  function scheduleStep(tr, step, t) {
    if (tr.rock) return scheduleRock(tr, step, t);
    var sd = 60 / tr.bpm / 4, bar = Math.floor(step / 16) % tr.roots.length, i = step % 16, root = tr.roots[bar];
    if (tr.bass[i] >= 0) note(mf(root + tr.bass[i]), t, sd * 1.8, tr.bassWave, 0.07);
    if (tr.arp) { var ch = tr.chords[bar], seqA = [0, 1, 2, 1]; note(mf(ch[seqA[i % 4]] + 12), t, sd * 1.5, 'triangle', 0.04); }
    if (tr.kick.charAt(i) === 'x') drum('kick', t);
    if (tr.snare.charAt(i) === 'x') drum('snare', t);
    if (tr.hat.charAt(i) === 'x') drum('hat', t);
    var li = step % tr.lead.length, ln = tr.lead[li];
    if (ln > 0) {
      var len = 1; while (tr.lead[(li + len) % tr.lead.length] === -1 && len < 16) len++;
      note(mf(ln), t, sd * len * 0.95, tr.leadWave || 'square', tr.leadVol);
    }
    return sd;
  }
  function tick() {
    var tr = TRACKS[music.track];
    if (!tr || !ctx) return;
    if (music.next < ctx.currentTime - 0.25) music.next = ctx.currentTime + 0.05;
    while (music.next < ctx.currentTime + 0.15) {
      var sd = scheduleStep(tr, music.step, music.next);
      music.step++; music.next += sd;
    }
  }
  function startMusic() {
    if (!music.want || !ZN.Save.data.music || !ensure() || ctx.state !== 'running') return;
    if (music.track === music.want && music.timer) return;
    if (!music.gain) { music.gain = ctx.createGain(); music.gain.gain.value = 0.9; music.gain.connect(master); }
    music.track = music.want; music.step = 0; music.next = ctx.currentTime + 0.06; music.I = music.pendingI;
    if (TRACKS[music.track] && TRACKS[music.track].fixedI != null) setTimeout(function () { if (ctx) hit('crash', ctx.currentTime + 0.07); }, 0);
    if (!music.timer) music.timer = setInterval(tick, 30);
  }
  ZN.Music = {
    // 0 early waves, 1 middle, 2 final wave, 3 overrun (applies from the next bar, with a drum fill)
    intensity: function (n) { music.pendingI = Math.max(0, Math.min(3, n)); if (!music.track) music.I = music.pendingI; },
    play: function (name) { music.want = name; if (music.track !== name) { music.track = null; } startMusic(); },
    stop: function () { music.want = null; music.track = null; if (music.timer) { clearInterval(music.timer); music.timer = null; } },
    refresh: function () { if (ZN.Save.data.music) { var w = music.want; music.track = null; music.want = w; startMusic(); } else { var keep = music.want; ZN.Music.stop(); music.want = keep; } }
  };

  ZN.Audio = {
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    unlock: function () {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume().then(startMusic); else startMusic();
    },
    // which weapon is firing right now (set by the game loop), so its sounds can be swapped for its own voice
    weapon: function (id) { weaponCtx = id; },
    play: function (name, minGapMs, opt) {
      if (!ZN.Save.data.sound || !ensure() || ctx.state !== 'running') return;
      if (weaponCtx && SWAPPABLE[name] && WEAPON_SFX[weaponCtx]) name = WEAPON_SFX[weaponCtx];
      if (name === 'boss' && ZN.game && ZN.game.era === 'future') name = 'bossMech';
      if (!S[name]) return;
      var now = performance.now();
      if (last[name] && now - last[name] < (minGapMs || 40)) return;
      if (voices > MAX_VOICES && !(opt && opt.important)) return;
      last[name] = now;
      if (name === 'gem') { GEM.n = now - GEM.t < 450 ? Math.min(GEM.n + 1, 14) : 0; GEM.t = now; GEM.f = mtof(84 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24][GEM.n]); }
      T0 = ctx.currentTime; PV = opt && opt.pitch ? opt.pitch : 0.94 + Math.random() * 0.12; VM = LEVEL[name] || 1;
      try { S[name](); } catch (e) { /* ignore audio errors */ }
    },
    setVolume: function (v) { if (sfxBus) sfxBus.gain.value = v; },
    _music: function () { return music; },
    _debug: function () { ensure(); return { ctx: ctx, master: master, S: S, voices: function () { return voices; } }; }
  };
})(window.ZN);
