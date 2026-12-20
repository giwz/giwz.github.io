/* Chapter 8 · the voice
   The traits from the brand board, then a pinned part where each "we don't say" line is crossed out
   and replaced by a "we say" line. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var made = false, split;

  function prepare() {
    if (split) return split;
    split = {
      head: SplitText.create(".s8-head", { type: "lines", mask: "lines" }),
      no: gsap.utils.toArray(".v8-no p:not(.label)").map(function (p) { return SplitText.create(p, { type: "lines", mask: "lines" }); }),
      yes: gsap.utils.toArray(".v8-yes p:not(.label)").map(function (p) { return SplitText.create(p, { type: "words,chars", mask: "chars" }); })
    };
    if (!RM) {
      gsap.set(split.head.lines, { yPercent: 160 });
      gsap.set(".v8-trait, .s8-intro", { autoAlpha: 0, y: 24 });
      split.no.forEach(function (s) { gsap.set(s.lines, { yPercent: 160 }); });
      split.yes.forEach(function (s) { gsap.set(s.chars, { yPercent: 160 }); });
      gsap.set(".v8-strike", { scaleX: 0 });
      gsap.set(".v8-pair .label", { autoAlpha: 0 });
    }
    return split;
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-8").classList.add("armed");
    var s = prepare();
    if (RM) return;
    var play = "play none none reverse";
    gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: ".s8-top", start: "top 70%", toggleActions: play } })
      .to(s.head.lines, { yPercent: 0, duration: 0.9, stagger: 0.1 }, 0)
      .to(".s8-intro", { autoAlpha: 1, y: 0, duration: 0.8 }, 0.3)
      .to(".v8-trait", { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 }, 0.45);

    var pairs = gsap.utils.toArray(".v8-pair");
    var tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".s8-pin", start: "top top", end: "+=" + (pairs.length * 90) + "%", pin: true, scrub: 0.9 } });
    pairs.forEach(function (pr, i) {
      var t0 = i * 2.4, no = pr.querySelector(".v8-no"), yes = pr.querySelector(".v8-yes");
      tl.to(no.querySelector(".label"), { autoAlpha: 1, duration: 0.3 }, t0)
        .to(s.no[i].lines, { yPercent: 0, duration: 0.5, ease: "power3.out" }, t0)
        .to(pr.querySelector(".v8-strike"), { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, t0 + 0.6)
        .to(no, { autoAlpha: 0, y: -30, duration: 0.4, ease: "power2.in" }, t0 + 1.2)
        .to(yes.querySelector(".label"), { autoAlpha: 1, duration: 0.3 }, t0 + 1.3)
        .to(s.yes[i].chars, { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: 0.02 }, t0 + 1.3);
      if (i < pairs.length - 1) tl.to(yes, { autoAlpha: 0, y: -30, duration: 0.4, ease: "power2.in" }, t0 + 2.1);
    });
    tl.to({}, { duration: 0.8 }, pairs.length * 2.4);
  }

  window.ReplayScene8 = { prepare: prepare, scroll: function () { scroll(); if (window.ReplayScene9) window.ReplayScene9.scroll(); } };
})();
