/* Chapter 7 · fun titles, easy reading
   One row per typeface: a big "Aa", the rules, why it fits, and a line you can click and type into.
   Ends with the type working together, like on the brand board. No pin: rows reveal as they arrive. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var made = false, split;

  function prepare() {
    if (split) return split;
    split = {
      rows: gsap.utils.toArray(".t-row").map(function (r) { return SplitText.create(r.querySelectorAll(".t-name, .t-why"), { type: "lines", mask: "lines" }); })
    };
    // typing: keep it to one short line, Enter just leaves the field
    document.querySelectorAll(".t-try").forEach(function (f) {
      f.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); f.blur(); } });
      f.addEventListener("input", function () { if (f.textContent.length > 60) f.textContent = f.textContent.slice(0, 60); });
    });
    if (!RM) {
      split.rows.forEach(function (s) { gsap.set(s.lines, { yPercent: 160 }); });
      gsap.set(".t-aa", { yPercent: 30, autoAlpha: 0 });
      gsap.set(".t-rule, .t-try, .t-hint", { autoAlpha: 0, y: 16 });
      gsap.set(".t-demo", { autoAlpha: 0, y: 40 });
    }
    return split;
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-7").classList.add("armed");
    var s = prepare();
    if (RM) return;
    var play = "play none none reverse";
    gsap.utils.toArray(".t-row").forEach(function (r, i) {
      gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: r, start: "top 72%", toggleActions: play } })
        .to(r.querySelector(".t-aa"), { yPercent: 0, autoAlpha: 1, duration: 1.0 }, 0)
        .to(s.rows[i].lines, { yPercent: 0, duration: 0.8, stagger: 0.07 }, 0.15)
        .to(r.querySelectorAll(".t-rule, .t-try, .t-hint"), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.35);
    });
    gsap.to(".t-demo", { autoAlpha: 1, y: 0, duration: 1.0, ease: "power3.out", scrollTrigger: { trigger: ".t-demo", start: "top 80%", toggleActions: play } });
  }

  window.ReplayScene7 = { prepare: prepare, scroll: function () { scroll(); if (window.ReplayScene8) window.ReplayScene8.scroll(); } };
})();
