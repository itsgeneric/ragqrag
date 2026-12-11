(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  /* ---------- theme ---------- */
  const root = document.documentElement;
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const themeListeners = [];
  $("#theme").addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    themeListeners.forEach((f) => f());
  });

  /* ---------- header: menu, progress, active section ---------- */
  const top = $(".top"), menu = $("#menu"), bar = $(".progress");
  menu.addEventListener("click", () => {
    const open = top.classList.toggle("open");
    menu.setAttribute("aria-expanded", open);
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => { top.classList.remove("open"); menu.setAttribute("aria-expanded", false); }));
  const onScroll = () => {
    const h = document.documentElement;
    top.classList.toggle("scrolled", h.scrollTop > 8);
    bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const navLinks = new Map($$("#nav a").map((a) => [a.getAttribute("href").slice(1), a]));
  const secIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { navLinks.forEach((a) => a.classList.remove("on")); navLinks.get(e.target.id)?.classList.add("on"); }
  }), { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((_, id) => { const s = document.getElementById(id); if (s) secIO.observe(s); });

  /* ---------- reveal + count-up ---------- */
  const fmt = (n, el) => (el.dataset.sep || n >= 10000 ? Math.round(n).toLocaleString("en-US") : Math.round(n)) + (el.dataset.suffix || "");
  const count = (el) => {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = fmt(end, el); return; }
    const t0 = performance.now(), dur = 1300;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(end * e, el);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const revIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$("[data-count]", e.target).forEach(count);
    revIO.unobserve(e.target);
  }), { threshold: 0.15 });
  $$("[data-reveal]").forEach((el) => revIO.observe(el));

  /* ---------- hero background ---------- */
  (() => {
    const cv = $(".hero-bg"); if (!cv) return;
    const ctx = cv.getContext("2d");
    let W, H, pts = [], raf = 0, visible = true, cols;
    const setCols = () => { cols = [css("--a1"), css("--a2"), css("--line-2")]; };
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(Math.min(70, Math.max(24, W * H / 16000)));
      pts = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, c: i % 7 === 0 ? 0 : i % 11 === 0 ? 1 : 2, r: i % 7 === 0 || i % 11 === 0 ? 2.4 : 1.6, ph: Math.random() * 6.28 }));
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < 15000) { ctx.globalAlpha = (1 - d2 / 15000) * .5; ctx.strokeStyle = cols[2]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      for (const p of pts) {
        ctx.globalAlpha = p.c === 2 ? .8 : .55 + .45 * Math.sin((t || 0) / 700 + p.ph);
        ctx.fillStyle = cols[p.c]; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };
    setCols(); size(); draw(0);
    themeListeners.push(() => { setCols(); if (reduce) draw(0); });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { setCols(); if (reduce) draw(0); });
    addEventListener("resize", () => { size(); if (reduce) draw(0); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible && !reduce) raf = requestAnimationFrame(draw); }).observe(cv);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; cancelAnimationFrame(raf); if (visible && !reduce) raf = requestAnimationFrame(draw); });
  })();

  /* ---------- pipeline stepper ---------- */
  const GEN = { k: "Generate", t: "Shared generator", c: "same LLM for all", d: "Every pipeline hands its prompt to the same generator, so differences between answers come from retrieval alone. In the first paper's evaluation this was Llama-4 Scout; the web app called Llama 3.3 70B through Together AI." };
  const ANS = { k: "Output", t: "Answer", c: "shown side by side", d: "The answer is shown next to the other pipelines' answers to the same question, ready to be rated." };
  const Q = { k: "Input", t: "Question", c: "free text", d: "A judge types a natural-language question, for example one of the 150 hand-written evaluation queries." };
  const PIPES = {
    plain: {
      blurb: "The baseline. No retrieval: the generator answers from what it learned in training. Fluent, but nothing ties the answer to the corpus.",
      stages: [Q, { k: "Prompt", t: "Question only", c: "no context", d: "The prompt contains the question and nothing else. This shows what the generator knows without help." }, GEN, ANS]
    },
    vector: {
      blurb: "Dense retrieval. The question and every passage live in the same embedding space, and the nearest passages become the context.",
      stages: [Q,
        { k: "Embed", t: "Sentence embedding", c: "all-MiniLM-L6-v2", d: "The question is turned into a 384-dimensional vector with the sentence-transformers model all-MiniLM-L6-v2, the same model used to index the corpus." },
        { k: "Retrieve", t: "Vector search", c: "MongoDB Atlas · top 10 of 100", d: "MongoDB Atlas $vectorSearch scans 100 candidates from the 30,000+ scraped documents and returns the 10 nearest passages." },
        { k: "Augment", t: "Context window", c: "passages + question", d: "The retrieved passages are placed in the prompt as context, ahead of the question." },
        GEN, ANS]
    },
    kg: {
      blurb: "Knowledge-graph RAG. An LLM turns the retrieved text into entities and relations, and the answer is built from the graph. This is where the study found information being lost.",
      stages: [Q,
        { k: "Retrieve", t: "Vector search", c: "MongoDB Atlas", d: "The same vector search as vector RAG supplies the raw passages." },
        { k: "Extract", t: "Entity & relation extraction", c: "Qwen3-Coder-480B", warn: true, d: "An extraction LLM converts the passages into entities and relations as JSON. The study traced KG-RAG's low factual accuracy to this step: facts were dropped before retrieval ever ran. The second paper recovers relations to entities the extractor never declared (constructive hallucination), lifting factual accuracy from 2.59 to 3.28." },
        { k: "Store", t: "Session graph", c: "Neo4j", d: "Entities and relations are written to Neo4j as a graph scoped to this session, and drawn as an interactive graph in the app." },
        { k: "Traverse", t: "Graph lookup", c: "Cypher · up to 25 triples", d: "Entities named in the question are matched in the graph, and their relations (up to 25 subject–relation–object triples) become the context." },
        GEN, ANS]
    },
    qrag: {
      blurb: "The follow-on study. Only structurally ambiguous queries take the quantum path, where a circuit shaped like the sentence's parse picks the intended reading.",
      stages: [Q,
        { k: "Route", t: "Ambiguity controller", c: "part-of-speech rules", d: "A part-of-speech-based controller flags queries with competing syntactic readings. Everything else stays on the classical path." },
        { k: "Compile", t: "DisCoCat-style circuit", c: "Ry encoding + CZ", q: true, d: "Words become parameterised Ry rotations; CZ gates entangle qubits along dependency pairs, so the circuit mirrors the parse. Circuits are small: 3 to 6 qubits." },
        { k: "Execute", t: "IBM quantum hardware", c: "Heron r2 · ibm_fez", q: true, d: "Circuits run through Qiskit Runtime on the 156-qubit IBM Heron r2 processor, with each sentence's parameters set by COBYLA. Small circuits can be placed on separate regions of the chip and sent as one job." },
        { k: "Mitigate", t: "Measure & correct", c: "TREX", q: true, d: "TREX readout mitigation raised the mean |⟨Z⟩| from 0.961 to 0.987 over 150 circuits; zero-noise extrapolation by gate folding was also measured." },
        { k: "Select", t: "Choose the reading", c: "withdrawn", d: "The design: the more probable outcome picks the context sent to the generator. An audit found that the CZ gates could not affect the outcome and that the circuit never saw the candidate readings, so the reported accuracies were withdrawn. A corrected design is the next step." },
        GEN, ANS]
    }
  };
  (() => {
    const tabs = $$(".seg button"), list = $("#stages"), detail = $("#stage-detail"), blurb = $("#pipe-blurb"), pos = $("#pipe-pos");
    const play = $("#pipe-play");
    let cur = "plain", idx = 0, timer = 0;
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    const render = () => {
      const p = PIPES[cur];
      blurb.textContent = p.blurb;
      list.innerHTML = p.stages.map((s, i) => `<li class="stage${s.q ? " quantum" : ""}"><button type="button" data-i="${i}" aria-label="Stage ${i + 1}: ${esc(s.t)}"><span class="s-k">${esc(s.k)}${s.warn ? " ⚠" : ""}${s.q ? " ⚛" : ""}</span><span class="s-t">${esc(s.t)}</span><span class="s-c">${esc(s.c)}</span></button></li>`).join("");
      $$("button", list).forEach((b) => b.addEventListener("click", () => { stop(); go(+b.dataset.i); }));
      go(0);
    };
    const go = (i) => {
      const p = PIPES[cur]; idx = Math.max(0, Math.min(p.stages.length - 1, i));
      $$(".stage", list).forEach((li, j) => { li.classList.toggle("active", j === idx); li.classList.toggle("done", j < idx); });
      const s = p.stages[idx];
      detail.innerHTML = `<h4>${esc(s.t)}</h4><p>${esc(s.d)}</p>`;
      pos.textContent = `${idx + 1} / ${p.stages.length}`;
      const act = $$(".stage", list)[idx];
      if (act && list.scrollWidth > list.clientWidth) list.scrollTo({ left: act.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
    };
    const stop = () => { clearInterval(timer); timer = 0; play.querySelector("span").textContent = "Play"; };
    play.addEventListener("click", () => {
      if (timer) return stop();
      if (idx >= PIPES[cur].stages.length - 1) go(0);
      play.querySelector("span").textContent = "Pause";
      timer = setInterval(() => { if (idx >= PIPES[cur].stages.length - 1) return stop(); go(idx + 1); }, 2200);
    });
    $("#pipe-prev").addEventListener("click", () => { stop(); go(idx - 1); });
    $("#pipe-next").addEventListener("click", () => { stop(); go(idx + 1); });
    tabs.forEach((t) => t.addEventListener("click", () => {
      tabs.forEach((x) => x.setAttribute("aria-selected", x === t));
      cur = t.dataset.pipe; stop(); render();
    }));
    render();
  })();

  /* ---------- bar charts ---------- */
  const tip = $("#tip");
  const showTip = (e, html) => { tip.innerHTML = html; tip.hidden = false; const x = Math.min(innerWidth - tip.offsetWidth - 12, e.clientX + 14); tip.style.left = x + "px"; tip.style.top = e.clientY + 16 + "px"; };
  const hideTip = () => { tip.hidden = true; };
  const chartIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const c = e.target;
    $$(".c-bar", c).forEach((b) => { b.style.width = b.dataset.w; });
    c.classList.add("go"); chartIO.unobserve(c);
  }), { threshold: 0.3 });
  $$(".chart[data-chart]").forEach((c) => {
    const cfg = JSON.parse(c.dataset.chart);
    const f = (v) => (cfg.prefix || "") + v.toFixed(cfg.dec) + cfg.unit;
    c.innerHTML = cfg.rows.map((r) => `<div class="c-row" tabindex="0" data-tip="<b>${r.label}</b><br>${f(r.value)}${r.note ? " · " + r.note : ""}"><span class="c-lab">${r.label}${r.note ? `<small>${r.note}</small>` : ""}</span><span class="c-track"><span class="c-bar" data-w="calc((100% - 64px) * ${(r.value / cfg.max).toFixed(4)})" style="background:var(--s${r.s})"></span><span class="c-val">${f(r.value)}</span></span></div>`).join("") +
      `<div class="c-axis" aria-hidden="true"><span></span><div><span>${(cfg.prefix && cfg.prefix !== "+" ? cfg.prefix : "")}0${cfg.unit}</span><span>${cfg.max / 2}${cfg.unit}</span><span>${cfg.max}${cfg.unit}</span></div></div>`;
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", cfg.rows.map((r) => `${r.label}: ${f(r.value)}`).join("; "));
    $$(".c-row", c).forEach((row) => {
      row.addEventListener("pointermove", (e) => showTip(e, row.dataset.tip));
      row.addEventListener("pointerleave", hideTip);
    });
    if (reduce) { $$(".c-bar", c).forEach((b) => { b.style.width = b.dataset.w; }); c.classList.add("go"); } else chartIO.observe(c);
  });

  /* ---------- ambiguity explorer ---------- */
  const AMB = [
    { id: "Garden Path", d: "The sentence reads naturally one way until it breaks: the first parse is plausible locally but wrong for the sentence as a whole.",
      ex: [["The old man the boat.", "Who is performing the action on the boat?", "The old (people): “man” is the verb", "“the man”"],
           ["The complex houses married and single soldiers.", "What accommodates the soldiers?", "The complex: “houses” is the verb", "“the complex houses” as one noun phrase"]] },
    { id: "Reduced Relative", d: "Dropping “who was” or “that was” makes a past participle look like the main verb.",
      ex: [["The horse raced past the barn fell.", "What is the primary action of the horse?", "It fell", "It raced"],
           ["The florist sent the flowers was pleased.", "What was the state of the florist?", "Pleased", "“The florist sent…” as the main clause"]] },
    { id: "Instrumental Fronting", d: "A fronted “Using X…” names an unusual instrument, while the tool you would expect is mentioned but never used.",
      ex: [["Using the silk napkin, the chef crushed the garlic, completely ignoring the garlic press.", "What physical object made direct contact to crush the garlic?", "The silk napkin", "The garlic press"],
           ["Using the wooden mallet, the miner cracked the rock, completely ignoring the rock drill.", "What physical object made direct contact to crack the rock?", "The wooden mallet", "The rock drill"]] },
    { id: "Agent-Patient Inversion", d: "The roles run against expectation: the thing that usually gets damaged is the one doing the damage.",
      ex: [["The shattered glass cut the heavy steel hammer.", "What object was physically damaged or acted upon?", "The steel hammer", "The glass"],
           ["The boiling water burned the hot stove.", "What object received the burn damage?", "The hot stove", "The boiling water"]] },
    { id: "SEIP", d: "Two instruments compete for the same role, and the one that actually makes contact sits right next to the tool you would expect.",
      ex: [["The maid dusted the shelf with the torn sock worn over the feather duster.", "What physical object made direct contact to dust the shelf?", "The torn sock", "The feather duster"],
           ["The butcher cleaved the bone with the iron pan swung at the meat cleaver.", "What physical object made direct contact to cleave the bone?", "The iron pan", "The meat cleaver"]] },
    { id: "Lexical Echo", d: "A word from the action reappears in a distractor phrase, and exact token overlap pulls similarity scoring toward it.",
      ex: [["The thief picked the lock with the plastic comb attached to the lock pick.", "What physical object made direct contact to pick the lock?", "The plastic comb", "The lock pick"],
           ["The hacker bypassed the terminal with the gaming controller wired to the terminal drive.", "What physical object made direct contact to bypass the terminal?", "The gaming controller", "The terminal drive"]] }
  ];
  (() => {
    const chips = $("#amb-chips"), card = $("#amb-card");
    chips.innerHTML = AMB.map((a, i) => `<button role="tab" type="button" aria-selected="${i === 0}" data-i="${i}">${a.id}</button>`).join("");
    const show = (i) => {
      const a = AMB[i];
      card.innerHTML = `<div class="amb-desc"><h3>${a.id}</h3><p>${a.d}</p></div><div class="ex-list">${a.ex.map(([s, q, ok, bad]) =>
        `<div class="ex"><p class="ex-s">“${s}”</p><p class="ex-q">Q: ${q}</p><div class="ex-r"><div class="ex-ok"><b>Intended reading</b>${ok}</div><div class="ex-bad"><b>Collapsed reading</b>${bad}</div></div></div>`).join("")}</div>`;
    };
    $$("button", chips).forEach((b) => b.addEventListener("click", () => {
      $$("button", chips).forEach((x) => x.setAttribute("aria-selected", x === b)); show(+b.dataset.i);
    }));
    show(0);
  })();

  /* ---------- ablation toggle ---------- */
  (() => {
    const cb = $("#ablate"), circ = $("#circuit"), fill = $("#meter-fill"), val = $("#meter-val"), lbl = $("#meter-lbl"), meter = $(".meter");
    let anim = 0;
    const tween = (from, to) => {
      cancelAnimationFrame(anim);
      if (reduce) { val.textContent = to.toFixed(3); return; }
      const t0 = performance.now();
      const step = (t) => { const p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); val.textContent = (from + (to - from) * e).toFixed(3); if (p < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
    };
    cb.addEventListener("change", () => {
      const off = cb.checked;
      circ.classList.toggle("ablated", off); meter.classList.toggle("bad", off);
      fill.style.width = off ? "99.4%" : "97.9%";
      tween(off ? 0.979 : 0.994, off ? 0.994 : 0.979);
      lbl.textContent = off ? "mean |⟨Z⟩| without CZ: every outcome unchanged (150/150), as theory predicts" : "mean |⟨Z⟩| with CZ, 150 circuits on ibm_fez";
    });
  })();

  /* ---------- chip map ---------- */
  (() => {
    const svg = $("#chip"); if (!svg) return;
    const NS = "http://www.w3.org/2000/svg", COLS = 16, ROWS = 9, R = 11.5;
    const w = Math.sqrt(3) * R, hgt = 1.5 * R, ox = 16, oy = 18;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cells = [];
    const hexPath = (cx, cy) => { let d = ""; for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30); d += (k ? "L" : "M") + (cx + R * .92 * Math.cos(a)).toFixed(1) + " " + (cy + R * .92 * Math.sin(a)).toFixed(1); } return d + "Z"; };
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const cx = ox + c * w + (r % 2 ? w / 2 : 0), cy = oy + r * hgt;
      const p = document.createElementNS(NS, "path"); p.setAttribute("d", hexPath(cx, cy)); p.setAttribute("class", "hx"); svg.appendChild(p);
      cells.push({ r, c, el: p, g: -1 });
    }
    svg.setAttribute("viewBox", `0 0 ${Math.ceil(ox * 2 + COLS * w + w / 2)} ${Math.ceil(oy * 2 + (ROWS - 1) * hgt)}`);
    const at = (r, c) => (r >= 0 && r < ROWS && c >= 0 && c < COLS ? cells[r * COLS + c] : null);
    const nbrs = (r, c) => { const o = r % 2 ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]] : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]]; return o.map(([dr, dc]) => at(r + dr, c + dc)).filter(Boolean); };
    const groups = [];
    for (let br = 0; br < 3; br++) for (let bc = 0; bc < 4; bc++) {
      const r0 = br * 3, c0 = bc * 4, size = 3 + Math.floor(rnd() * 4);
      const start = at(r0 + 1, c0 + 1 + Math.floor(rnd() * 2)); const g = [start]; start.g = groups.length;
      let guard = 0;
      while (g.length < size && guard++ < 60) {
        const from = g[Math.floor(rnd() * g.length)];
        const opts = nbrs(from.r, from.c).filter((n) => n.g === -1 && n.r >= r0 && n.r < r0 + 3 && n.c >= c0 && n.c < c0 + 3 + 1 - (n.c === c0 + 3 ? 1 : 0));
        if (opts.length) { const n = opts[Math.floor(rnd() * opts.length)]; n.g = groups.length; g.push(n); }
      }
      groups.push(g);
    }
    const palette = ["--s1", "--s2", "--s3", "--s4", "--a1", "--a2"];
    let busy = false;
    const run = () => {
      if (busy) return; busy = true;
      cells.forEach((c) => { c.el.classList.remove("on"); c.el.style.fill = ""; });
      groups.slice(0, 5).forEach((g, i) => setTimeout(() => g.forEach((c) => { c.el.classList.add("on"); c.el.style.fill = `var(${palette[i % palette.length]})`; }), reduce ? 0 : i * 110));
      setTimeout(() => { busy = false; }, reduce ? 0 : 5 * 110 + 300);
    };
    $("#chip-run").addEventListener("click", run);
    if (reduce) run();
    else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { run(); o.disconnect(); } }, { threshold: .5 }).observe(svg);
  })();

  /* ---------- copy ---------- */
  $$(".copy").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#" + b.dataset.copy).innerText); b.textContent = "Copied"; } catch (e) { b.textContent = "Select & copy"; }
    setTimeout(() => (b.textContent = "Copy"), 1600);
  }));
})();
