/* Opening: an old TV switches on, the logo forms from ink, the whole word flows into the play symbol,
   the play symbol moves to the centre, and pressing it pushes the camera into the screen to start the site. */
(function () {
  gsap.registerPlugin(CustomEase);
  // every SplitText mask gets extra room above and below (and a little at the sides), so the tall rounded
  // letters of Deblur and Bootzy are never cut while they rise from behind it. Negative margins keep the layout.
  var splitCreate = SplitText.create;
  SplitText.create = function (target, vars) {
    var s = splitCreate.call(SplitText, target, vars);
    (s.masks || []).forEach(function (m) {
      m.style.padding = ".24em .08em .14em"; m.style.margin = "-.24em -.08em -.14em";
    });
    return s;
  };
  // always start at the top: the opening is the way in, and the later chapters are only prepared after it
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  CustomEase.create("rOut", "0.23,1,0.32,1");        // strong ease-out (entrances)
  CustomEase.create("rInOut", "0.77,0,0.175,1");     // strong ease-in-out (on-screen movement)
  CustomEase.create("glide", "0.45,0,0.15,1");       // long, soft travel (the play symbol becoming the phone)

  var $ = function (id) { return document.getElementById(id); };
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NIGHT = "#172A21";
  var L = window.ReplayLogo, el = L.el, Sound = window.ReplaySound;

  var svg = $("logoSvg"), layer = $("crtLayer"), tv = $("tv"), screen = $("screen"), intro = $("intro"), hit = $("playBtn");
  var logo, mergeG, copies = [], cta;
  var pw = { black: 1, snow: 0, bands: 0, osd: 0, glow: 0, ui: 0 };
  var ab = { active: 0, k: { k1: 0, k2: 0, k3: 0, k4: 0, k5: 0, k6: 0 }, move: 0, gulp: 0, cta: 0 };
  var pulse = { s: 1 }, pulseTween = null;
  var tl, ready = false, started = false;
  var geo = {};
  var CENTER = { x: 800, y: 470 }, GROW = 1.3;

  // ---------- build ----------
  function build() {
    logo = L.build(svg, { cx: 800, top: 368, width: 880, color: NIGHT, idPrefix: "lg", parent: layer });
    var T = logo.letters, tri = T[0];

    // every letter flies into the play symbol and shrinks inside it. No SVG filter here: on some graphics cards
    // a filtered group whose children move is not redrawn, and the letters froze or vanished
    mergeG = el("g", { fill: NIGHT, display: "none" }, logo.flip);
    for (var i = 1; i < T.length; i++) { var g = el("g", {}, mergeG); el("path", { d: T[i].d, "fill-rule": "evenodd" }, g); copies[i] = g; }

    geo.tri = tri;
    geo.target = { x: tri.bb.x + tri.bb.width * 0.42, y: tri.cy };
    var c = logo.toPx(tri.cx, tri.cy);
    geo.moveX = CENTER.x - c.x; geo.moveY = CENTER.y - c.y;

    // "click the play button", under the play symbol once it sits in the middle
    var triH = tri.bb.height * 0.1 * logo.S * GROW;
    cta = el("text", { x: 800, y: (CENTER.y + triH / 2 + 150).toFixed(1), "text-anchor": "middle", "font-family": "Atkinson Hyperlegible Next, sans-serif", "font-weight": 400, "font-size": 30, "letter-spacing": "1", fill: NIGHT, opacity: 0 }, layer);
    cta.textContent = "click the play button";
  }

  // clickable area over the centred play symbol and its caption, in screen pixels
  function placeHit() {
    var sr = screen.getBoundingClientRect(), a = geo.tri.cleanG.getBoundingClientRect(), b = cta.getBoundingClientRect();
    var l = Math.min(a.left, b.left) - 24, t = a.top - 24, r = Math.max(a.right, b.right) + 24, bt = b.bottom + 20;
    hit.style.left = (l - sr.left) + "px"; hit.style.top = (t - sr.top) + "px";
    hit.style.width = (r - l) + "px"; hit.style.height = (bt - t) + "px";
  }

  // ---------- per-frame drawing ----------
  var snowCtx = $("snow").getContext("2d");
  var snowImg = snowCtx.createImageData(240, 150);
  var last = performance.now();

  function drawScreenFx(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (pw.snow > 0.01) {
      var d = snowImg.data;
      for (var i = 0; i < d.length; i += 4) { var v = Math.random() * 255; d[i] = v * 0.92; d[i + 1] = v; d[i + 2] = v * 0.95; d[i + 3] = 255; }
      snowCtx.putImageData(snowImg, 0, 0);
    }
    $("snow").style.opacity = pw.snow.toFixed(3);
    $("off").style.opacity = pw.black.toFixed(3);
    $("osd").style.opacity = pw.osd.toFixed(3);
    $("glow").style.opacity = pw.glow.toFixed(3);
    $("soundBtn").style.opacity = pw.ui.toFixed(3);

  }

  function renderLogo() {
    logo.render();
    var T = logo.letters, tri = geo.tri, tg = geo.target, peak = 0, all = true;
    if (ab.active) {
      for (var i = 1; i < T.length; i++) {
        var k = ab.k["k" + i], Lt = T[i], g = copies[i];
        Lt.cleanG.setAttribute("display", "none");
        if (k >= 1) { g.setAttribute("display", "none"); continue; }
        all = false;
        peak = Math.max(peak, Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.15)), 2) * Math.min(1, k * 2));
        var x = Lt.cx + (tg.x - Lt.cx) * k, y = Lt.cy + (tg.y - Lt.cy) * k, sc = 1 - 0.88 * k * k;
        g.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + sc.toFixed(4) + ") translate(" + (-Lt.cx) + " " + (-Lt.cy) + ")");
      }
      mergeG.setAttribute("display", all ? "none" : "inline");
    }
    var s = (1 + (GROW - 1) * ab.move) * pulse.s * (1 + 0.1 * ab.gulp);
    tri.cleanG.setAttribute("transform", "translate(" + tri.cx + " " + tri.cy + ") scale(" + s.toFixed(4) + ") translate(" + (-tri.cx) + " " + (-tri.cy) + ")");
    logo.pos.setAttribute("transform", "translate(" + (logo.X + geo.moveX * ab.move).toFixed(2) + " " + (logo.Y + geo.moveY * ab.move).toFixed(2) + ") scale(" + logo.S.toFixed(5) + ")");
    cta.setAttribute("opacity", (ab.cta * 0.5).toFixed(3));
    cta.setAttribute("transform", "translate(0 " + ((1 - ab.cta) * 18).toFixed(2) + ")");
  }

  function tick() { drawScreenFx(performance.now()); renderLogo(); }

  // ---------- film grain over the whole page ----------
  function grain() {
    var c = $("grain"), g = c.getContext("2d"), tiles = [];
    for (var t = 0; t < 6; t++) {
      var img = g.createImageData(480, 270), d = img.data;
      for (var i = 0; i < d.length; i += 4) { var u = Math.pow(Math.random(), 2.2); d[i] = 23; d[i + 1] = 42; d[i + 2] = 33; d[i + 3] = u * 110; }
      tiles.push(img);
    }
    var k = 0, busy = false;
    g.putImageData(tiles[0], 0, 0);
    // the grain holds still while the play symbol travels, so every frame goes to the movement
    window.addEventListener("replay:busy", function () { busy = true; });
    window.addEventListener("replay:idle", function () { busy = false; });
    // and while the page scrolls
    var rest; window.addEventListener("scroll", function () { busy = true; clearTimeout(rest); rest = setTimeout(function () { busy = false; }, 160); }, { passive: true });
    if (!RM) setInterval(function () { if (busy) return; k = (k + 1) % tiles.length; g.putImageData(tiles[k], 0, 0); }, 83);
  }

  // ---------- the opening timeline ----------
  function timeline() {
    tl = gsap.timeline({ paused: true });
    tl.call(function () { Sound.tvStatic(0.75, 0.1); }, null, 0.35)
      .to(pw, { black: 0, duration: 0.12, ease: "none" }, 0.35)
      .to(pw, { snow: 1, duration: 0.1, ease: "none" }, 0.35)
      .to(pw, { osd: 1, duration: 0.08, ease: "none" }, 0.55)
      .to(pw, { snow: 0, duration: 0.5, ease: "power2.out" }, 1.0)
      .to(pw, { bands: 1, glow: 0.14, duration: 0.8, ease: "rOut" }, 1.0)
      .to(pw, { ui: 1, duration: 0.5, ease: "rOut" }, 1.4)
      .to(pw, { osd: 0, duration: 0.4, ease: "power2.out" }, 2.9);
    logo.inkIn(tl, 1.3, 0.2, 1.35);
    // the whole word flows into the play symbol, last letter first to arrive last
    tl.set(ab, { active: 1 }, 3.95);
    for (var i = 1; i < 7; i++) tl.to(ab.k, (function (idx) { var o = { duration: 0.95, ease: "rInOut" }; o["k" + idx] = 1; return o; })(i), 3.95 + (i - 1) * 0.08);
    tl.to(ab, { gulp: 1, duration: 0.12, ease: "power2.out" }, 4.85)
      .to(ab, { gulp: 0, duration: 0.45, ease: "rOut" }, 4.97)
      .to(ab, { cta: 1, duration: 0.8, ease: "rOut" }, 5.3)
      .call(becomeReady, null, 5.3);
    // the play symbol already heads for the middle while the letters flow in
    tl.to(ab, { move: 1, duration: 1.25, ease: "rInOut" }, 4.15);
  }

  function becomeReady() {
    if (ready) return;
    ready = true;
    renderLogo(); placeHit();
    // one soft pulse every few seconds, not a constant beat
    if (!RM) pulseTween = gsap.timeline({ repeat: -1, repeatDelay: 6, delay: 2.5 })
      .to(pulse, { s: 1.05, duration: 0.35, ease: "sine.inOut" })
      .to(pulse, { s: 1, duration: 0.55, ease: "sine.inOut" });
  }

  // ---------- press play: push into the screen; the play symbol stays and carries on into chapter 1 ----------
  function start() {
    if (started) return;
    started = true;
    // only take off once the stories and later chapters are ready (normally long done by now)
    (window.__prep || Promise.resolve()).then(begin);
  }
  function begin() {
    if (tl.progress() < 1) tl.progress(1);
    becomeReady();
    if (pulseTween) pulseTween.kill();
    pulse.s = 1;
    Sound.play("click", 0.7);
    hit.disabled = true;
    renderLogo();


    if (RM) {
      gsap.to(intro, { autoAlpha: 0, duration: 0.4, ease: "power1.out", onComplete: function () { finish(); window.ReplayScene1.enter(null, unlock); } });
      return;
    }

    var sr = screen.getBoundingClientRect();
    gsap.set(tv, { transformOrigin: (sr.width / 2) + "px " + (sr.height / 2) + "px" });
    var zt = gsap.timeline();
    window.__intro.zt = zt;
    zt.to(pulse, { s: 0.9, duration: 0.12, ease: "rOut" }, 0)
      .to(pulse, { s: 1, duration: 0.2, ease: "rOut" }, 0.12)
      .to(cta, { opacity: 0, duration: 0.25, ease: "power1.out" }, 0)
      // the play symbol leaves like the text does: it slides down behind its own edge
      .call(function () { gsap.ticker.remove(tick); $("snow").style.display = "none"; Sound.play("woosh", 0.45); }, null, 0.3)
      .to(svg, { yPercent: 9, opacity: 0, duration: 0.45, ease: "power2.in" }, 0.3)
      // the screen is Mint Paper, like the page: it just fades away
      // the camera moves into the screen: the tube edges slide out of the frame as it fades
      .to(tv, { scale: 1.35, duration: 1.1, ease: "glide" }, 0.4)
      .to(".scanlines, .vignette, .glass, .osd, .sound", { opacity: 0, duration: 0.6, ease: "sine.inOut" }, 0.4)
      .to(intro, { opacity: 0, duration: 0.6, ease: "sine.inOut" }, 0.75)
      .call(function () { window.ReplayScene1.enter(null, unlock); }, null, 0.85)
      .call(finish, null, 1.4);
  }

  function finish() {
    intro.style.display = "none";
    gsap.ticker.remove(tick);
  }
  function unlock() { document.documentElement.classList.remove("locked"); ScrollTrigger.refresh(); $("replayIntro").classList.add("show"); }

  // ---------- wiring ----------
  $("soundBtn").addEventListener("click", function () {
    var on = Sound.toggle();
    this.setAttribute("aria-pressed", on ? "true" : "false");
    this.lastChild.nodeValue = on ? "sound on" : "sound off";
    if (on) Sound.play("click", 0.4);
  });
  window.addEventListener("keydown", function (e) {
    if (started || hit.disabled) return;
    if ((e.key === " " || e.key === "Enter") && e.target === document.body) { e.preventDefault(); start(); }
  });
  window.addEventListener("resize", function () { if (ready && !started) placeHit(); });
  // the corner button opens when the mouse is over it and replays the opening on click.
  // On touch screens there is no hover, so the first tap opens it and the second replays.
  var fab = $("replayIntro"), fabTimer, canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  fab.addEventListener("click", function () {
    if (canHover || fab.classList.contains("open")) { window.scrollTo(0, 0); location.reload(); return; }
    fab.classList.add("open"); fab.setAttribute("aria-label", "Watch the opening again: press again to confirm");
    clearTimeout(fabTimer); fabTimer = setTimeout(function () { fab.classList.remove("open"); }, 4000);
  });
  document.addEventListener("pointerdown", function (e) { if (!fab.contains(e.target)) fab.classList.remove("open"); });

  // wait for the fonts AND for every script on the page (chapter 1 must exist before play can be pressed)
  var domReady = new Promise(function (r) { if (document.readyState !== "loading") r(); else document.addEventListener("DOMContentLoaded", r); });
  Promise.all([document.fonts.load("96px Deblur"), document.fonts.load("500 40px 'Atkinson Hyperlegible Next'"), domReady]).then(function () {
    build(); timeline(); grain();
    // chapter 1 is built now, under the TV, so pressing play costs nothing
    if (window.ReplayScene1) { window.ReplayScene1.init(); $("site").classList.add("ready"); }
    // while the TV plays: decode the first stories and split the later chapters' text, so pressing play costs nothing
    var prep = Promise.all([
      window.ReplayScene1 ? window.ReplayScene1.imagesReady() : null,
      // the big chapter 2 layers too, so reaching the popcorn never stalls on decoding
      Promise.all([].map.call(document.querySelectorAll(".s2-art img"), function (im) { return im.decode ? im.decode().catch(function () {}) : null; })),
      document.fonts.load("100px Bootzy"), document.fonts.load("500 13px 'IBM Plex Mono'"), document.fonts.load("700 20px 'Atkinson Hyperlegible Next'")
    ]).then(function () {
      [window.ReplayScene2, window.ReplayScene3, window.ReplayScene4, window.ReplayScene5, window.ReplayScene6, window.ReplayScene7, window.ReplayScene8, window.ReplayScene9].forEach(function (s) { if (s && s.prepare) s.prepare(); });
    });
    // never wait forever: after 4 s the site goes on regardless
    window.__prep = Promise.race([prep, new Promise(function (r) { setTimeout(r, 4000); })]);
    hit.disabled = false;          // pressing early skips straight to the end of the opening
    hit.style.left = "30%"; hit.style.top = "30%"; hit.style.width = "40%"; hit.style.height = "40%";
    hit.addEventListener("click", start);
    gsap.ticker.add(tick);
    if (RM) { tl.progress(1); becomeReady(); } else tl.play(0);
  });

  // debug hook for checking frames: window.__intro.seek(4.4)
  window.__intro = { seek: function (t) { tl.pause(t); tick(); }, start: function () { start(); }, tick: function () { tick(); } };
})();
