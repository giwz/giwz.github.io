/* Sound: off by default. Turning it on creates the audio context (browsers only allow audio after a click).
   TV static is synthesised; click and whoosh are CC0 files from the sound-effects library. */
(function () {
  var ctx = null, on = false, buffers = {}, staticNode = null;

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    Object.keys(window.REPLAY_SFX || {}).forEach(function (k) {
      var bin = atob(window.REPLAY_SFX[k]), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      ctx.decodeAudioData(bytes.buffer).then(function (buf) { buffers[k] = buf; }).catch(function () {});
    });
    return ctx;
  }

  function play(name, gain) {
    if (!on || !ctx || !buffers[name]) return;
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buffers[name]; g.gain.value = gain == null ? 0.6 : gain;
    src.connect(g).connect(ctx.destination); src.start();
  }

  // filtered white noise, like an old set warming up
  function tvStatic(seconds, level) {
    if (!on || !ctx) return;
    var len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 0.6;
    var t = ctx.currentTime, v = level || 0.12;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.06); g.gain.setValueAtTime(v, t + seconds * 0.6); g.gain.linearRampToValueAtTime(0, t + seconds);
    src.connect(bp).connect(g).connect(ctx.destination); src.start(); staticNode = src;
  }

  window.ReplaySound = {
    get on() { return on; },
    toggle: function () { on = !on; if (on) { ensure(); if (ctx.state === "suspended") ctx.resume(); } return on; },
    play: play,
    tvStatic: tvStatic
  };
})();
