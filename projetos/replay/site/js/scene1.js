/* Chapter 1 · the problem.
   Entrance: the play symbol from the TV travels to the right and becomes the phone's screen.
   Then, pinned while you scroll: stories fly by faster and faster, a counter climbs to 400,
   the room darkens, the phone switches off and the question lands. */
(function () {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  var $ = function (id) { return document.getElementById(id); };
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var N = 10;
  var HANDLES = ["amara.daily", "leo.brews", "nina.sunnydays", "sofia.style", "arjun.nightout", "mei.brunches", "minh.shoots", "zoe.and.goldie", "theo.skies", "lucas.afterhours"];
  var TIMES = ["2h", "5h", "1h", "34m", "3h", "8h", "12m", "6h", "4h", "9h"];
  var HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.4 1.2 4.4 2.6 1-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M21.5 3 10.2 13.8M21.5 3 14.5 21l-4.3-7.2L3 9.5z"/></svg>';
  var MINT = [228, 238, 232], NIGHT = [23, 42, 33];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function lum(c) { return c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  var accel = gsap.parseEase("power2.in");
  function smooth(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }

  // ---------- build ----------
  function buildPhone() {
    var slabs = document.querySelector("#s1Phone .p-slabs");
    for (var i = 0; i < 9; i++) { var s = document.createElement("i"); s.appendChild(document.createElement("b")); s.style.transform = "translateZ(" + (-1.6 + i * 0.4).toFixed(2) + "vh)"; slabs.appendChild(s); }
    var strip = $("s1Strip");
    for (var k = 0; k < N; k++) {
      var st = document.createElement("div"); st.className = "story"; st.style.left = (k * 104) + "%";
      var nb = 3 + (k % 3), bars = '<div class="bars">';
      for (var b = 0; b < nb; b++) bars += '<i class="' + (b <= k % nb ? "on" : "") + '"><b></b></i>';
      bars += "</div>";
      st.innerHTML = '<img class="ph" src="assets/img/stories/story' + pad(k + 1) + '.jpg" alt="" loading="eager"><div class="shT"></div><div class="shB"></div>' + bars
        + '<div class="who"><span class="av" style="background-image:url(assets/img/stories/avatar' + pad(k + 1) + '.jpg)"></span><span>' + HANDLES[k] + '</span><span class="tm">' + TIMES[k] + '</span><span class="sp"></span><span class="ic">•••</span><span class="ic">✕</span></div>'
        + '<div class="low"><span class="reply">Send message</span>' + HEART + SEND + "</div>";
      strip.appendChild(st);
    }
  }

  function splitChars(el) {
    el.innerHTML = el.innerHTML.split("<br>").map(function (line) {
      return line.split(" ").map(function (w) { return '<span class="w">' + w.split("").map(function (ch) { return '<span class="c">' + ch + "</span>"; }).join("") + "</span>"; }).join(" ");
    }).join("<br>");
    return el.querySelectorAll(".c");
  }

  // ---------- shared state ----------
  var phone, strip, digits, pin, slabs, shade, scr, chars, leads, slabDims, scrDim;
  var ph = { x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0, shake: 0 };   // starts flat: the play symbol lands on a flat screen
  var feed = { p: 0 }, dk = { d: 0 }, lastD = -1;

  function draw() {
    // stories: each one holds, then swipes away; the holds get shorter as you scroll
    var f = accel(feed.p) * (N - 1), i = Math.floor(f), fr = f - i;
    var x = Math.min(N - 1, i + smooth((fr - 0.45) / 0.55));
    strip.style.transform = "translateX(" + (-x * 104).toFixed(2) + "%)";
    var n = String(Math.round(400 * accel(feed.p))).padStart(3, "0");
    for (var d = 0; d < 3; d++) if (digits[d].textContent !== n[d]) digits[d].textContent = n[d];
    // the whole room darkens; text flips to light once dark and light text both read
    var bg = MINT.map(function (v, k) { return Math.round(v + (NIGHT[k] - v) * dk.d); });
    pin.style.backgroundColor = "rgb(" + bg.join(",") + ")";
    pin.classList.toggle("on-dark", lum(bg) < 0.18);
    // the phone is an object in the room: its body darkens with it, the screen stays lit
    if (dk.d !== lastD) {
      lastD = dk.d;
      shade.style.opacity = (0.62 * dk.d).toFixed(3);
      var so = (0.6 * dk.d).toFixed(3);
      for (var q = 0; q < slabDims.length; q++) slabDims[q].style.opacity = so;
      scrDim.style.opacity = (0.18 * dk.d).toFixed(3);
    }
    phone.style.transform = "translate3d(" + (ph.x + ph.shake).toFixed(2) + "px," + ph.y.toFixed(2) + "px,0) scale(" + ph.s.toFixed(4) + ") rotateX(" + ph.rx.toFixed(2) + "deg) rotateY(" + ph.ry.toFixed(2) + "deg) rotateZ(" + ph.rz.toFixed(2) + "deg)";
  }

  // built hidden as soon as play is pressed, so the entrance can start from the exact frame the TV leaves
  function init() {
    buildPhone();
    phone = $("s1Phone"); strip = $("s1Strip"); digits = document.querySelectorAll(".s1-num .dg"); pin = document.querySelector(".s1-pin");
    slabs = phone.querySelector(".p-slabs"); shade = $("s1Shade"); scr = $("s1Scr");
    slabDims = [].slice.call(slabs.querySelectorAll("i > b"));
    scrDim = document.createElement("div"); scrDim.className = "p-dim"; scr.insertBefore(scrDim, $("s1Off"));
    chars = splitChars($("s1Q"));
    leads = SplitText.create(".s1-lead", { type: "words", mask: "words" });
    gsap.set(chars, { yPercent: 55, opacity: 0 });
    gsap.set(leads.words, { yPercent: 160 });
    gsap.set(digits, { yPercent: 160 });
    gsap.set("#s1Off", { opacity: 1 });
    gsap.set("#s1Shadow", { opacity: 0, scaleX: 0.2 });
    draw();
  }

  // ---------- entrance: the phone comes down from the top ----------
  // One object moving on one transform: it starts above the screen, a little turned, and settles flat.
  function enter(_, onDone) {
    ph.y = -window.innerHeight * 1.05; ph.rz = -5;
    $("s1Curtain").style.display = "none";
    draw();
    var tl = gsap.timeline({ defaults: { ease: "rOut" }, onComplete: function () { scroll(); if (onDone) onDone(); } });
    tl.to(ph, { y: 0, rz: 0, duration: 1.35, ease: "rOut", onUpdate: draw }, 0)
      .to("#s1Shadow", { opacity: 1, scaleX: 1, duration: 1.0, ease: "sine.out" }, 0.45)
      // the screen lights up with the first story once the phone has landed
      .to("#s1Off", { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 1.05)
      // text on the left: word by word from behind masks, the digits roll up
      .to(leads.words.slice(0, 3), { yPercent: 0, duration: 1.0, stagger: 0.07 }, 0.45)
      .to(digits, { yPercent: 0, duration: 1.1, stagger: 0.1 }, 0.65)
      .to(leads.words.slice(3), { yPercent: 0, duration: 1.0, stagger: 0.07 }, 1.0);
    return tl;
  }

  // ---------- scroll: pinned and scrubbed ----------
  function scroll() {
    var tl = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: draw,
      scrollTrigger: { trigger: "#scene-1", start: "top top", end: "+=420%", pin: ".s1-pin", scrub: 0.9 }
    });
    tl.to(dk, { d: 1, duration: 5.6, ease: "sine.inOut" }, 0.2)
      .to("#s1Shadow", { opacity: 0, duration: 2.4, ease: "sine.inOut" }, 1.0)
      .to(feed, { p: 1, duration: 5.4 }, 0.2)
      .to(ph, { rx: 4, ry: -12, rz: -1.5, duration: 5.6, ease: "sine.inOut" }, 0)
      // power button: screen goes black, a soft little shake
      .to("#s1Off", { opacity: 1, duration: 0.12 }, 5.75)
      .call(function () { if (window.ReplaySound) window.ReplaySound.play("click", 0.5); }, null, 5.75)
      .to(ph, { keyframes: { shake: RM ? [0] : [0, -9, 7, -4.5, 2.5, -1, 0] }, duration: 0.6 }, 5.75)
      // the counter leaves, the question arrives and stays a moment before the page moves on
      .to(".s1-count", { opacity: 0, y: -30, duration: 0.6, ease: "power2.in" }, 6.3)
      // the phone steps away, so the question stands alone in the middle
      .to(".s1-stage", { opacity: 0, y: 40, duration: 0.8, ease: "power2.in" }, 6.3)
      .to(chars, { yPercent: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.03 }, 6.95)
      .to({}, { duration: 1.4 }, 8.2);
    if (window.ReplayScene2) window.ReplayScene2.scroll();
    ScrollTrigger.refresh();
  }

  // reduced motion: no flight, everything simply settles in place
  function enterQuietly(onDone) {
    gsap.set([leads.words, digits], { yPercent: 0 });
    $("s1Curtain").style.display = "none"; gsap.set("#s1Off", { opacity: 0 }); gsap.set("#s1Shadow", { opacity: 1, scaleX: 1 });
    draw();
    scroll(); if (onDone) onDone();
  }

  // the first stories are decoded before play can be pressed, so the phone never waits for a picture
  function imagesReady() {
    var imgs = [].slice.call(document.querySelectorAll("#s1Strip img"), 0, 4);
    return Promise.all(imgs.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; }));
  }

  window.ReplayScene1 = { imagesReady: imagesReady, init: init, enter: function (r, done) { return RM ? enterQuietly(done) : enter(r, done); } };
})();
