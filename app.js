(() => {
  "use strict";

  /* ------------------------------------------------------------
     Friends. Link format:  https://YOUR-SUBDOMAIN/?to=yyisha
     No ?to (or an unknown one) = the generic card for anyone.
     ------------------------------------------------------------ */
  const FRIENDS = {
    yyisha:    { name: "Yyisha" },
    daniela:   { name: "Daniela" },
    icen:      { name: "Icen" },
    love:      { name: "Love" },
    hackangel: { name: "HackAngel" },
    iwinosa:   { name: "Iwinosa", cousin: true },
    chioma:    { name: "Chioma" },
    nazo:      { name: "Nazo" },
    juliana:   { name: "Juliana" },
    mitchelle: { name: "Mitchelle" },
    uche:      { name: "Uche" },
    promise:   { name: "Promise" },
    lauretta:  { name: "Lauretta" },
    blossom:   { name: "Blossom" },
    kraven:    { name: "Kraven" },
  };

  const MESSAGE = {
    friend: [
      { lead: true, text: "I don't say this enough, so I'm saying it properly this time." },
      { text: "You've been an amazing friend to me. Through the loud days, the quiet ones, and every random conversation in between, you showed up." },
      { text: "Thank you for the laughs, the patience, and for putting up with me. I just want you to know you matter to me, and I hope the new year is very kind to you." },
      { text: "So I got you a little something. 🎁" },
    ],
    cousin: [
      { lead: true, text: "Cousin, I don't say this enough, so I'm saying it properly this time." },
      { text: "You're family by blood, but you've been an amazing friend to me by choice. Through the loud days, the quiet ones, and every family gathering we survived together, you showed up." },
      { text: "Thank you for the laughs, the patience, and for putting up with me. I hope the new year is very kind to you." },
      { text: "So I got you a little something. 🎁" },
    ],
  };

  /* ------------------------------------------------------------ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const key = (new URLSearchParams(location.search).get("to") || "").trim().toLowerCase();
  const friend = FRIENDS[key] || null;

  // names into the page
  $$(".js-name-or-you").forEach(el => (el.textContent = friend ? friend.name : "you"));
  $$(".js-name-comma").forEach(el => (el.textContent = friend ? `, ${friend.name}` : ""));
  if (friend) document.title = `A little Christmas note for ${friend.name} 🎄`;

  // message
  const lines = friend && friend.cousin ? MESSAGE.cousin : MESSAGE.friend;
  const msg = $("#message");
  lines.forEach(l => {
    const p = document.createElement("p");
    p.className = "reveal" + (l.lead ? " lead" : "");
    p.textContent = l.text;
    msg.appendChild(p);
  });

  /* ---------------- audio ---------------- */
  const songCard = $("#songCard");
  const songPrank = $("#songPrank");
  const muteBtn = $("#muteBtn");
  let muted = false;
  songCard.volume = 0.8;

  function play(a) {
    a.muted = muted;
    const p = a.play();
    if (p && p.catch) p.catch(() => {}); // a blocked or missing file must never break the page
  }
  function fadeOut(a, ms = 350) {
    const start = a.volume, t0 = performance.now();
    (function step(t) {
      const k = Math.min(1, (t - t0) / ms);
      a.volume = start * (1 - k);
      if (k < 1) requestAnimationFrame(step); else { a.pause(); a.volume = start; }
    })(t0);
  }
  muteBtn.addEventListener("click", () => {
    muted = !muted;
    songCard.muted = songPrank.muted = muted;
    muteBtn.setAttribute("aria-pressed", String(muted));
    muteBtn.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
  });

  // record scratch, made on the fly (no extra file)
  function scratch() {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const len = ctx.sampleRate * 0.45;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 6;
      bp.frequency.setValueAtTime(2600, ctx.currentTime);
      bp.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.2);
      bp.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.42);
      const g = ctx.createGain(); g.gain.value = 0.9;
      src.connect(bp).connect(g).connect(ctx.destination);
      src.start(); src.onended = () => ctx.close();
    } catch (_) {}
  }

  /* ---------------- scene 1 → 2 ---------------- */
  const openBtn = $("#openBtn");
  const card = $("#card");
  const giftWrap = $("#giftWrap");
  const giftBtn = $("#giftBtn");

  $$("#card .reveal").forEach((el, i) => el.style.setProperty("--i", i));

  openBtn.addEventListener("click", () => {
    play(songCard);              // the tap is what lets the browser play music
    muteBtn.hidden = false;
    body.classList.add("is-opening");
    openBtn.disabled = true;
    setTimeout(() => {
      $("#envelope").hidden = true;
      card.hidden = false;
      body.classList.remove("is-envelope", "is-opening");
      body.classList.add("is-card");
      window.scrollTo(0, 0);
      // the gift shows once the last line has faded in
      const n = $$("#card .reveal").length;
      const wait = reduced ? 0 : n * 420 + 900;
      setTimeout(() => {
        giftWrap.classList.add("is-ready");
        giftBtn.disabled = false;
      }, wait);
    }, reduced ? 0 : 1100);
  }, { once: true });

  /* ---------------- scene 2 → 3 (the prank) ---------------- */
  const prank = $("#prank");
  $$(".prank__title > *").forEach((el, i) => el.style.setProperty("--i", i));
  $$(".prank__list li").forEach((el, i) => el.style.setProperty("--i", i));

  giftBtn.addEventListener("click", () => {
    giftBtn.disabled = true;
    giftBtn.classList.add("is-open");
    $(".gift__label").textContent = "Opening…";
    fadeOut(songCard);
    scratch();
    setTimeout(() => {
      $("#flash").classList.add("is-on");
      card.classList.add("shake");
    }, reduced ? 0 : 450);
    setTimeout(() => {
      card.hidden = true;
      prank.hidden = false;
      body.classList.remove("is-card");
      body.classList.add("is-prank");
      document.querySelector('meta[name="theme-color"]').setAttribute("content", "#FFFDF7");
      window.scrollTo(0, 0);
      songPrank.currentTime = 0;
      play(songPrank);
      snow.stop();
    }, reduced ? 50 : 650);
  });

  /* ---------------- prank buttons ---------------- */
  const toast = $("#toast");
  const say = t => { toast.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => (toast.textContent = ""), 3500); };
  // always hand out the clean, secure, no-name link (local testing keeps its own address)
  const LIVE = "https://gift.iamfavour.site/";
  const genericLink = location.hostname.endsWith("iamfavour.site") ? LIVE : location.origin + location.pathname;

  // works on any page, even without https
  function legacyCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) {}
    ta.remove();
    return ok;
  }

  $("#shareBtn").addEventListener("click", async () => {
    const data = { title: "A little Christmas note for you 🎄", text: "I made you a Christmas card 🎄", url: genericLink };
    if (navigator.share) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === "AbortError") return; } // closed the share sheet
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(genericLink);
        say("Link copied. Go ruin someone's Christmas 😹");
        return;
      }
    } catch (_) {}
    if (legacyCopy(genericLink)) say("Link copied. Go ruin someone's Christmas 😹");
    else say("Copy this link: " + genericLink);
  });

  $("#replayBtn").addEventListener("click", () => {
    say("Respect. Merry Christmas anyway 🎄🤍");
    $(".prank__cat img").animate(
      [{ transform: "none" }, { transform: "translateY(-10px) rotate(-3deg)" }, { transform: "none" }],
      { duration: 400, iterations: 3 }
    );
  });

  /* ---------------- snow ---------------- */
  const snow = (() => {
    const c = $("#snow"), ctx = c.getContext("2d");
    let w, h, flakes = [], raf = 0, running = true;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() {
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
      const n = Math.round(Math.min(110, innerWidth / 9));
      flakes = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: (Math.random() * 2.2 + 0.8) * dpr,
        s: (Math.random() * 0.6 + 0.3) * dpr,
        d: Math.random() * Math.PI * 2,
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,244,230,.6)";
      for (const f of flakes) {
        if (!reduced) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.3 * dpr;
          if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running && !reduced) raf = requestAnimationFrame(draw);
    }
    size(); draw();
    addEventListener("resize", () => { size(); if (reduced) draw(); });
    return { stop() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, w, h); } };
  })();
})();
