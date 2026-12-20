/* Chapter 9 · applications
   An infinite slider: the cards sit twice in a row on one track that slides left forever, so the loop has no
   seam. Hovering slows it down and plays the video cards; clicking a card opens it big over the page. */
(function () {
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var made = false, split, loop;

  function open(card) {
    var box = document.getElementById("a9View"), media = box.querySelector(".a9-media");
    media.innerHTML = "";
    var el;
    if (card.dataset.video) {
      el = document.createElement("video");
      el.src = card.dataset.video; el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; el.setAttribute("playsinline", "");
    } else {
      el = document.createElement("img"); el.src = card.dataset.full; el.alt = card.dataset.title;
    }
    media.appendChild(el);
    box.querySelector(".a9-view-cap").textContent = card.dataset.title;
    box.hidden = false;
    if (el.play) el.play().catch(function () {});
    if (loop) loop.pause();
    gsap.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power2.out" });
    gsap.fromTo(media, { scale: 0.96 }, { scale: 1, duration: 0.4, ease: "power3.out" });
    box.querySelector(".a9-close").focus();
  }
  function close() {
    var box = document.getElementById("a9View");
    if (box.hidden) return;
    gsap.to(box, { autoAlpha: 0, duration: 0.2, ease: "power2.in", onComplete: function () {
      box.hidden = true; box.querySelector(".a9-media").innerHTML = "";
      if (loop) loop.play();
    } });
  }

  function prepare() {
    if (split) return split;
    split = { head: SplitText.create(".s9-head", { type: "lines", mask: "lines" }) };
    var track = document.querySelector(".a9-track");
    // a second copy of the cards right after the first: when the first set has slid out, the copy is exactly
    // where the first set started, so restarting the tween is invisible
    var set = [].slice.call(track.children);
    set.forEach(function (c) { var d = c.cloneNode(true); d.setAttribute("aria-hidden", "true"); d.tabIndex = -1; track.appendChild(d); });
    track.querySelectorAll(".a9-card").forEach(function (c) {
      c.addEventListener("click", function () { open(c); });
      var v = c.querySelector("video");
      if (v) {
        c.addEventListener("pointerenter", function () { v.play().catch(function () {}); });
        c.addEventListener("pointerleave", function () { v.pause(); });
      }
    });
    var view = document.getElementById("a9View");
    view.addEventListener("click", function (e) { if (e.target === view || e.target.closest(".a9-close")) close(); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    if (!RM) {
      gsap.set(split.head.lines, { yPercent: 160 });
      gsap.set(".a9-slider", { autoAlpha: 0, y: 40 });
    }
    return split;
  }

  function scroll() {
    if (made) return; made = true;
    document.getElementById("scene-9").classList.add("armed");
    var s = prepare();
    var track = document.querySelector(".a9-track");
    var half = function () { return track.scrollWidth / 2; };
    if (!RM) {
      loop = gsap.to(track, { x: function () { return -half(); }, duration: 38, ease: "none", repeat: -1 });
      // card sizes follow the window height, so the loop length is measured again after a resize
      window.addEventListener("resize", function () { var p = loop.progress(); loop.invalidate().progress(p); });
      // hovering the slider slows it right down instead of stopping it dead
      var slider = document.querySelector(".a9-slider");
      slider.addEventListener("pointerenter", function () { gsap.to(loop, { timeScale: 0.12, duration: 0.6, ease: "power2.out" }); });
      slider.addEventListener("pointerleave", function () { gsap.to(loop, { timeScale: 1, duration: 0.8, ease: "power2.inOut" }); });
      gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: ".s9", start: "top 60%", toggleActions: "play none none reverse" } })
        .to(s.head.lines, { yPercent: 0, duration: 0.9, stagger: 0.1 }, 0)
        .to(".a9-slider", { autoAlpha: 1, y: 0, duration: 1.0 }, 0.2);
    }
  }

  window.ReplayScene9 = { prepare: prepare, scroll: scroll };
})();
