/* Chapter 3 · what we stand for
   The page turns sideways: one panel per value, each in a colour of the palette.
   As a panel arrives, its photo opens like a drop of ink and its name rises letter by letter. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var made = false;

  var split;
  function prepare() {
    if (split) return split;
    var panels = gsap.utils.toArray(".v-panel");
    split = {
      names: panels.map(function (p) { return SplitText.create(p.querySelector(".v-name"), { type: "chars", mask: "chars" }); }),
      texts: panels.map(function (p) { return SplitText.create(p.querySelectorAll(".v-lead, .v-body"), { type: "lines", mask: "lines" }); })
    };
    return split;
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-3").classList.add("armed");
    var panels = gsap.utils.toArray(".v-panel");
    var names = prepare().names, texts = prepare().texts;
    if (RM) { gsap.set(".v-photo", { clipPath: "circle(75% at 50% 50%)" }); return; }

    var pin = document.querySelector(".s3-pin");
    var track = gsap.to(".v-track", {
      x: function () { return -(window.innerWidth * (panels.length - 1)); },
      ease: "none",
      scrollTrigger: {
        trigger: "#scene-3", start: "top top", end: function () { return "+=" + window.innerWidth * (panels.length - 1) * 1.6; },
        pin: ".s3-pin", scrub: 0.9, invalidateOnRefresh: true,
        // the label follows the panel colour so it never disappears
        // dark text on the first panel, Screen Glow on the green one, Mint Paper on the dark one
        onUpdate: function (st) { pin.classList.toggle("on-dark", st.progress > 0.27); pin.classList.toggle("on-darker", st.progress > 0.77); }
      }
    });

    panels.forEach(function (p, i) {
      var tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: i === 0
          ? { trigger: "#scene-3", start: "top 60%", end: "top top", scrub: 0.9 }
          : { trigger: p, containerAnimation: track, start: "left 70%", end: "left 10%", scrub: 0.9 }
      });
      tl.from(names[i].chars, { yPercent: 160, duration: 0.8, stagger: 0.04 }, 0)
        .from(texts[i].lines, { yPercent: 160, duration: 0.8, stagger: 0.08 }, 0.25)
        .to(p.querySelector(".v-photo"), { clipPath: "circle(75% at 50% 50%)", duration: 1.1, ease: "sine.inOut" }, 0.1)
        .to(p.querySelector(".v-photo img"), { scale: 1, duration: 1.1, ease: "sine.out" }, 0.1);
    });
  }

  window.ReplayScene3 = { prepare: prepare, scroll: function () { scroll(); if (window.ReplayScene4) window.ReplayScene4.scroll(); } };
})();
