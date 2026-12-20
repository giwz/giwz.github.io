/* Chapter 4 · why we exist
   Mission, vision and essence, played like a film: a player bar fills as you scroll, and each sentence
   lights up word by word. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var made = false;
  var FILM = 1 * 3600 + 42 * 60 + 10;   // 01:42:10, the length of a good film
  function tc(s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return [h, m, x].map(function (v) { return (v < 10 ? "0" : "") + v; }).join(":"); }

  var split;
  function prepare() {
    if (split) return split;
    split = gsap.utils.toArray(".s4-say").map(function (s) {
      var p = {
        kind: SplitText.create(s.querySelector(".s4-kind"), { type: "lines", mask: "lines" }),
        line: SplitText.create(s.querySelector(".s4-line"), { type: "lines,words", mask: "lines" })
      };
      if (!RM) { gsap.set([p.kind.lines, p.line.lines], { yPercent: 160 }); gsap.set(p.line.words, { opacity: 0.16 }); }
      return p;
    });
    return split;
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-4").classList.add("armed");
    var says = gsap.utils.toArray(".s4-say");
    var marks = gsap.utils.toArray(".s4-mark");
    var time = document.getElementById("s4Time");
    var parts = prepare();
    if (RM) { gsap.set(says.slice(1), { autoAlpha: 0 }); return; }

    var STEP = 3.2, END = STEP * says.length;
    var bar = { p: 0 };
    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#scene-4", start: "top top", end: "+=480%", pin: ".s4-pin", scrub: 0.9 },
      onUpdate: function () {
        gsap.set("#s4Fill", { scaleX: bar.p });
        time.textContent = tc(bar.p * FILM);
        var k = Math.min(says.length - 1, Math.floor(bar.p * says.length * 0.999));
        marks.forEach(function (m, i) { m.classList.toggle("on", i === k); });
      }
    });
    tl.to(bar, { p: 1, duration: END }, 0);

    parts.forEach(function (p, i) {
      var t0 = i * STEP + 0.2;
      tl.to(p.kind.lines, { yPercent: 0, duration: 0.5, ease: "power3.out" }, t0)
        .to(p.line.lines, { yPercent: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 }, t0 + 0.1)
        // each word lights up as the "film" plays past it
        .to(p.line.words, { opacity: 1, duration: 0.3, stagger: 1.3 / p.line.words.length }, t0 + 0.5);
      if (i < says.length - 1) {
        tl.to([p.kind.lines, p.line.lines], { yPercent: -160, duration: 0.5, ease: "power2.in", stagger: 0.04 }, (i + 1) * STEP - 0.15);
      }
    });
    tl.to({}, { duration: 0.6 }, END);
  }

  window.ReplayScene4 = { prepare: prepare, scroll: function () { scroll(); if (window.ReplayScene5) window.ReplayScene5.scroll(); } };
})();
