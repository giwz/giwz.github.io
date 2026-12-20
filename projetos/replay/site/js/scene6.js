/* Chapter 6 · the colours of movie night
   A proportion bar (60 / 25 / 10 / 5) sits at the bottom. As you scroll, each colour floods the screen
   out of its own piece of the bar, with its name, codes, role and meaning. Clicking a code copies it. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var made = false, split;

  function prepare() {
    if (split) return split;
    split = {
      head: SplitText.create(".s6-head", { type: "lines", mask: "lines" }),
      infos: gsap.utils.toArray(".c-info").map(function (c) {
        return { name: SplitText.create(c.querySelector(".c-name"), { type: "chars", mask: "chars" }), text: SplitText.create(c.querySelectorAll(".c-role, .c-meaning"), { type: "lines", mask: "lines" }) };
      }),
      end: SplitText.create(".s6-end", { type: "lines", mask: "lines" })
    };
    // copy a colour code on click
    document.querySelectorAll(".c-code").forEach(function (b) {
      b.addEventListener("click", function () {
        var done = function () { b.classList.add("copied"); setTimeout(function () { b.classList.remove("copied"); }, 1200); };
        try { navigator.clipboard.writeText(b.dataset.hex).then(done, done); } catch (e) { done(); }
      });
    });
    if (!RM) {
      gsap.set(split.infos.map(function (s) { return s.name.chars; }), { yPercent: 160 });
      gsap.set(split.infos.map(function (s) { return s.text.lines; }), { yPercent: 160 });
      gsap.set(".c-info .c-code, .c-info .label", { autoAlpha: 0 });
      gsap.set(split.end.lines, { yPercent: 160 });
    }
    return split;
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-6").classList.add("armed");
    var s = prepare();
    var floods = gsap.utils.toArray(".c-flood"), infos = gsap.utils.toArray(".c-info"), segs = gsap.utils.toArray(".c-seg");
    if (RM) { gsap.set(floods, { autoAlpha: 0 }); gsap.set(infos, { autoAlpha: 0 }); return; }

    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#scene-6", start: "top top", end: "+=520%", pin: ".s6-pin", scrub: 0.9 },
      // the label of the colour on screen lights up on the bar; at the end all of them do
      onUpdate: function () {
        var t = tl.time(), k = -1;
        floods.forEach(function (f, i) { if (t >= 0.9 + i * 2.2) k = i; });
        var all = t >= 0.6 + floods.length * 2.2 + 0.6;
        segs.forEach(function (sg, i) { sg.classList.toggle("on", all || i === k); });
      }
    });
    // each colour: flood out of its bar segment, words in, hold, words out
    floods.forEach(function (f, i) {
      var t0 = 0.6 + i * 2.2, info = s.infos[i], el = infos[i];
      var origin = f.dataset.o + "% 93%";
      gsap.set(f, { clipPath: "circle(0% at " + origin + ")" });
      tl.to(f, { clipPath: "circle(150% at " + origin + ")", duration: 1.0, ease: "power2.inOut" }, t0)
        .to(i === 0 ? ".s6-head" : infos[i - 1], { autoAlpha: 0, duration: 0.3 }, t0 + 0.1)
        .to(info.name.chars, { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: 0.03 }, t0 + 0.55)
        .to(el.querySelectorAll(".c-code, .label"), { autoAlpha: 1, duration: 0.4 }, t0 + 0.7)
        .to(info.text.lines, { yPercent: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 }, t0 + 0.8);
    });
    // back to paper: every flood drains into the bar, and one line sums it up
    var tEnd = 0.6 + floods.length * 2.2;
    tl.to(infos[infos.length - 1], { autoAlpha: 0, duration: 0.3 }, tEnd)
      .to(floods.slice().reverse(), { clipPath: function (i, f) { return "circle(0% at " + f.dataset.o + "% 93%)"; }, duration: 0.9, ease: "power2.inOut", stagger: 0.12 }, tEnd + 0.1)
      .to(s.end.lines, { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, tEnd + 0.9)
      .to({}, { duration: 1.0 }, tEnd + 1.8);
  }

  window.ReplayScene6 = { prepare: prepare, scroll: function () { scroll(); if (window.ReplayScene7) window.ReplayScene7.scroll(); } };
})();
