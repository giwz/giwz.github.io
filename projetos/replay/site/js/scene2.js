/* Chapter 2 · stories that linger
   The popcorn photo turns into the brand's own picture: the loose kernels dissolve into Mint Paper,
   the hands warm up, and the words rise between them, changing colour wherever a hand crosses a letter. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var made = false;

  // the heavy part (splitting the words into letters) runs early, while the TV opening plays
  var split;
  function prepare() {
    if (split) return split;
    split = { outs: SplitText.create(".s2-out p", { type: "chars", mask: "chars" }), ins: SplitText.create(".s2-in p", { type: "chars", mask: "chars" }) };
    if (!RM) gsap.set([split.outs.chars, split.ins.chars], { yPercent: 160 });
    return split;
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-2").classList.add("armed");
    // both copies of the words are split the same way and moved by the same tweens, so they stay in register
    var outs = prepare().outs, ins = prepare().ins;

    if (RM) {
      gsap.set(".s2-table", { clipPath: "circle(80% at 50% 47%)" });
      gsap.set(".s2-warm", { opacity: 1 });
      return;
    }
    var chars = [outs.chars, ins.chars];
    gsap.set(chars, { yPercent: 160 });
    gsap.set(".s2-label", { autoAlpha: 0 });

    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#scene-2", start: "top top", end: "+=380%", pin: ".s2-pin", scrub: 0.9 }
    });
    // the loose kernels dissolve: the clean table opens from the bowl outwards
    tl.to(".s2-table", { clipPath: "circle(80% at 50% 47%)", duration: 1.6, ease: "sine.inOut" }, 0.2)
      .to(".s2-warm", { opacity: 1, duration: 1.2, ease: "sine.inOut" }, 1.0)
      .to(".s2-label", { autoAlpha: 1, duration: 0.6 }, 1.0);
    // the words rise from behind their own baseline, letter by letter
    chars.forEach(function (c) {
      tl.to(c, { yPercent: 0, duration: 1.2, ease: "power3.out", stagger: 0.07 }, 1.7);
    });
    tl.to({}, { duration: 1.0 }, 3.9);
  }

  window.ReplayScene2 = { prepare: prepare, scroll: function () { document.fonts.ready.then(function () { scroll(); if (window.ReplayScene3) window.ReplayScene3.scroll(); ScrollTrigger.refresh(); }); } };
})();
