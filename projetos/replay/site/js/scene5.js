/* Chapter 5 · the logo
   The logo forms from ink as you scroll, then two notes explain it: the bleeding edges and the play symbol
   that comes first. At the end every letter bleeds again when the mouse touches it. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NIGHT = "#172A21";
  var made = false, logo, split;

  function prepare() {
    if (split) return split;
    var svg = document.getElementById("s5Svg");
    logo = window.ReplayLogo.build(svg, { cx: 800, top: 395, width: 980, color: NIGHT, idPrefix: "s5" });
    // where each note points: the play symbol and the tail of the "y"
    var L = logo.letters;
    function px(Lt, fx, fy) { return logo.toPx(Lt.bb.x + Lt.bb.width * fx, Lt.bb.y + Lt.bb.height * fy); }
    var targets = { play: px(L[0], 0.45, 0.5), edge: px(L[L.length - 1], 0.88, 0.97) };
    document.querySelectorAll(".s5-note").forEach(function (n) {
      var t = targets[n.dataset.k], line = document.getElementById("s5L-" + n.dataset.k);
      var nx = parseFloat(n.dataset.x), ny = parseFloat(n.dataset.y);
      n.style.left = (nx / 16) + "%"; n.style.top = (ny / 10) + "%";
      line.setAttribute("x1", t.x); line.setAttribute("y1", t.y);
      line.setAttribute("x2", nx); line.setAttribute("y2", n.dataset.k === "edge" ? ny + 16 : ny - 16);
      var len = Math.hypot(nx - t.x, ny - t.y) + 80;
      line.style.strokeDasharray = len; line.style.strokeDashoffset = RM ? 0 : len;
      var dot = document.getElementById("s5D-" + n.dataset.k); dot.setAttribute("cx", t.x); dot.setAttribute("cy", t.y);
    });
    split = {
      notes: gsap.utils.toArray(".s5-note").map(function (n) { return SplitText.create(n.querySelectorAll("p"), { type: "lines", mask: "lines" }); })
    };
    if (RM) {
      logo.letters.forEach(function (Lt) { Lt.st.clean = 1; });
      logo.render();
    } else {
      split.notes.forEach(function (s) { gsap.set(s.lines, { yPercent: 160 }); });
      gsap.set(".s5-dot", { scale: 0, transformOrigin: "50% 50%" });
      gsap.set(".s5-hint", { autoAlpha: 0 });
      logo.render();
    }
    return split;
  }

  // touching a letter makes the ink run again, the liquid way: the letter goes back into its ink state (blur +
  // threshold, with its drips melting into it), swells, then dries. The clean letter only comes back once the ink
  // has fully settled into the exact same shape, so the hand-over can't be seen.
  function bleedOnTouch() {
    var busy = 0;
    function draw() { logo.render(); }
    logo.letters.forEach(function (Lt) {
      Lt.clean.setAttribute("pointer-events", "all");
      Lt.cleanG.style.cursor = "crosshair";
      Lt.cleanG.addEventListener("pointerenter", function () {
        if (Lt.bleeding) return;
        Lt.bleeding = true;
        if (!busy++) gsap.ticker.add(draw);
        if (window.ReplaySound) window.ReplaySound.play("click", 0.15);
        var s = Lt.st;
        gsap.set(s, { blur: 0, k: 1, drift: 0, drop: 0, dripSize: 0, travel: 0.6, clean: 0 });
        gsap.timeline({ onComplete: function () { Lt.bleeding = false; if (!--busy) gsap.ticker.remove(draw); draw(); } })
          .to(s, { blur: Lt.size * 0.11, k: 1.05, dripSize: 0.8, duration: 0.35, ease: "power2.out" }, 0)
          .to(s, { travel: 1, duration: 1.2, ease: "power2.out" }, 0.1)
          .to(s, { dripSize: 0, duration: 1.0, ease: "power2.inOut" }, 0.4)
          .to(s, { blur: 0, k: 1, duration: 1.8, ease: "power3.out" }, 0.35)
          .to(s, { clean: 1, duration: 0.4, ease: "sine.inOut" }, 2.0);
      });
    });
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-5").classList.add("armed");
    var s = prepare();
    if (RM) { bleedOnTouch(); return; }

    // the opening's own ink-in, played by the scroll instead of the clock
    var ink = gsap.timeline({ paused: true });
    logo.inkIn(ink, 0, 0.3, 1.3);
    var p = { ink: 0 }, touchy = false;

    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#scene-5", start: "top top", end: "+=340%", pin: ".s5-pin", scrub: 0.9 },
      onUpdate: function () {
        ink.progress(p.ink); logo.render();
        if (!touchy && tl.progress() > 0.8) { touchy = true; bleedOnTouch(); }
      }
    });
    tl.to(p, { ink: 1, duration: 4.2, ease: "none" }, 0.3);
    ["edge", "play"].forEach(function (k, i) {
      var n = document.querySelector('.s5-note[data-k="' + k + '"]'), idx = gsap.utils.toArray(".s5-note").indexOf(n), t = 4.5 + i * 0.6;
      tl.to("#s5D-" + k, { scale: 1, duration: 0.3, ease: "back.out(2)" }, t)
        .to("#s5L-" + k, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, t + 0.1)
        .to(s.notes[idx].lines, { yPercent: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }, t + 0.4);
    });
    tl.to(".s5-hint", { autoAlpha: 1, duration: 0.4 }, 6.0)
      .to({}, { duration: 1.2 }, 6.4);
  }

  window.ReplayScene5 = { prepare: prepare, scroll: function () { scroll(); if (window.ReplayScene6) window.ReplayScene6.scroll(); } };
})();
