{
  let ask2 = function(isNew) {
    $("pick").hidden = true;
    $("lock").hidden = false;
    $("lf").hidden = isNew;
    $("le").textContent = "";
    $("pw").value = "";
    $("lh").textContent = isNew ? "Choose a passcode" : "Who goes there?";
    $("lp").textContent = isNew ? "You’ll need it every time you open the glass. At least 4 characters." : "Enter your passcode.";
  }, start2 = function(ALL) {
    var _a, _b;
    $("load").hidden = true;
    $("calbox").hidden = $("rest").hidden = false;
    const D = Object.fromEntries(ALL.map((d) => [d.d, d.m.length])), byM = {};
    for (const d of ALL) ((_b = byM[_a = d.d.slice(0, 7)]) != null ? _b : byM[_a] = []).push(d);
    const days = Object.keys(D), MN = "January February March April May June July August September October November December".split(" "), WD = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
    const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
    const ic = (p) => '<svg class="i" viewBox="0 0 24 24">'.concat(p, "</svg>"), P2 = (n2) => String(n2).padStart(2, "0"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const store = { get(k, d) {
      var _a2;
      try {
        return (_a2 = JSON.parse(localStorage.getItem("lg-" + k))) != null ? _a2 : d;
      } catch {
        return d;
      }
    }, set(k, v) {
      try {
        localStorage.setItem("lg-" + k, JSON.stringify(v));
      } catch {
      }
    } };
    const long = (d) => {
      const [y, m, a] = d.split("-").map(Number);
      return "".concat(WD[new Date(y, m - 1, a).getDay()], " ").concat(a, " ").concat(MN[m - 1], " ").concat(y);
    }, clock = (s) => P2(s / 3600 | 0) + ":" + P2(s % 3600 / 60 | 0);
    let me = store.get("holding", 1), snd = store.get("sound", true), spd = store.get("speed", 1);
    const months = [];
    {
      let [y, m] = days[0].split("-").map(Number);
      const last = days[days.length - 1].slice(0, 7);
      for (; ; ) {
        const k = y + "-" + P2(m);
        months.push(k);
        if (k === last) break;
        if (++m > 12) {
          m = 1;
          y++;
        }
      }
    }
    const tot = {};
    for (const d of days) tot[d.slice(0, 7)] = (tot[d.slice(0, 7)] || 0) + D[d];
    const tone = (f) => {
      f = Math.min(1, f);
      return "--c:rgb(".concat(58 + f * 160 | 0, " ").concat(32 + f * 158 | 0, " ").concat(98 + f * 157 | 0, ");--t:").concat(f > 0.5 ? "#1b0b35" : "#f3ecff");
    };
    let mi = Math.max(0, months.indexOf(store.get("month", months[0])));
    function cal() {
      const k = months[mi], [y, m] = k.split("-").map(Number);
      $("mn").textContent = MN[m - 1];
      $("mc").textContent = y + (tot[k] ? " · ".concat(tot[k].toLocaleString("en-GB"), " messages") : "");
      $("pm").disabled = !mi;
      $("nm").disabled = mi === months.length - 1;
      const g = $("grid");
      g.textContent = "";
      const off = (new Date(y, m - 1, 1).getDay() + 6) % 7, n2 = new Date(y, m, 0).getDate(), was = store.get("last");
      for (let a = 1; a <= n2; a++) {
        const d = k + "-" + P2(a), c = D[d], b = el(c ? "button" : "span", "", a);
        if (a === 1) b.style.gridColumnStart = off + 1;
        if (c) {
          b.style.cssText += tone(c / 800);
          b.setAttribute("aria-label", "".concat(long(d), ", ").concat(c, " messages"));
          b.title = c + " messages";
          if (d === was) b.classList.add("was");
          b.onclick = (e) => {
            pt(e);
            go(d);
          };
        }
        g.append(b);
      }
      document.querySelectorAll(".y button").forEach((b) => b.dataset.k === k ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
      store.set("month", k);
    }
    {
      const box2 = $("years");
      for (const y of [...new Set(months.map((k) => k.slice(0, 4)))]) {
        const r = el("div", "y");
        r.append(el("b", "", y));
        for (let m = 1; m <= 12; m++) {
          const k = y + "-" + P2(m), i = months.indexOf(k), b = el(i < 0 ? "i" : "button", "", MN[m - 1][0]);
          if (i >= 0) {
            b.dataset.k = k;
            b.style.cssText = tone((tot[k] || 0) / 17e3);
            b.setAttribute("aria-label", MN[m - 1] + " " + y);
            b.onclick = () => {
              mi = i;
              cal();
              $("mirror").scrollIntoView({ block: "nearest", behavior: "smooth" });
            };
          }
          r.append(b);
        }
        box2.append(r);
      }
    }
    const mv = (n2) => {
      mi = Math.max(0, Math.min(months.length - 1, mi + n2));
      cal();
    };
    $("pm").onclick = () => mv(-1);
    $("nm").onclick = () => mv(1);
    {
      let x = null;
      const g = $("glass");
      g.addEventListener("touchstart", (e) => x = e.touches[0].clientX, { passive: true });
      g.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - x;
        if (Math.abs(dx) > 60) mv(dx < 0 ? 1 : -1);
      });
    }
    $("stars").innerHTML = Array.from({ length: 70 }, (_, i) => '<circle cx="'.concat(i * 137.5 % 400, '" cy="').concat(i * 83.7 % 620, '" r="').concat(0.5 + i % 4 * 0.35, '" opacity="').concat(0.35 + i % 5 * 0.13, '"/>')).join("");
    const pt = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      $("dm").style.setProperty("--x", r.x + r.width / 2 + "px");
      $("dm").style.setProperty("--y", r.y + r.height / 2 + "px");
    };
    $("rnd").onclick = (e) => {
      pt(e);
      go(days[Math.random() * days.length | 0]);
    };
    {
      const n2 = /* @__PURE__ */ new Date(), md = "-" + P2(n2.getMonth() + 1) + "-" + P2(n2.getDate()), l = days.filter((d) => d.endsWith(md));
      let i = l.length;
      $("otd").textContent = l.length ? "On this day" : "No chats on this day";
      $("otd").disabled = !l.length;
      $("otd").onclick = (e) => {
        pt(e);
        i = (i || l.length) - 1;
        go(l[i]);
      };
    }
    function phone(p) {
      me = p;
      document.querySelectorAll("#phone button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.p === p));
    }
    document.querySelectorAll("#phone button").forEach((b) => b.onclick = () => {
      phone(+b.dataset.p);
      store.set("holding", me);
    });
    const load = async (k) => {
      await wait(0);
      return byM[k] || [];
    };
    let qn = 0, qt;
    $("q").oninput = () => {
      clearTimeout(qt);
      qt = setTimeout(find, 350);
    };
    async function find() {
      const id = ++qn, w = $("q").value.trim().toLowerCase(), ul = $("found");
      ul.textContent = "";
      if (w.length < 2) {
        $("qs").textContent = "";
        return;
      }
      let n2 = 0;
      for (const k of months) {
        if (!tot[k]) continue;
        $("qs").textContent = "Looking through ".concat(MN[+k.slice(5) - 1], " ").concat(k.slice(0, 4), "…");
        let M;
        try {
          M = await load(k);
        } catch {
          continue;
        }
        if (id !== qn) return;
        for (const d of M) d.m.forEach((m, i) => {
          var _a2;
          if (((_a2 = m[3]) == null ? void 0 : _a2.k) !== "sys" && m[2].toLowerCase().includes(w) && ++n2 <= 150) {
            const li = el("li"), b = el("button");
            b.append(el("small", "", "".concat(m[1] === me ? "You" : "Them", ", ").concat(long(d.d), ", ").concat(clock(m[0]))), el("span", "", m[2].slice(0, 180)));
            b.onclick = (e) => {
              pt(e);
              at = i;
              go(d.d);
            };
            li.append(b);
            ul.append(li);
          }
        });
      }
      $("qs").textContent = n2 ? "".concat(n2.toLocaleString("en-GB"), " messages") + (n2 > 150 ? ", showing the first 150" : "") : "Nothing with that word. Try another spelling.";
    }
    let day = null, L = [], n = 0, run = 0, playing = false, at = null, stick = true;
    const th = $("th"), dm = $("dm");
    const go = (d) => {
      if (location.hash === "#" + d) open_(d);
      else location.hash = d;
    };
    addEventListener("hashchange", route);
    function route() {
      const d = location.hash.slice(1);
      D[d] ? open_(d) : shut();
    }
    function shut() {
      stop();
      day = null;
      if (dm.hidden) return;
      dm.classList.add("shut");
      $("home").inert = false;
      document.body.style.overflow = "";
      cal();
      setTimeout(() => {
        if (!day) dm.hidden = true;
      }, 760);
    }
    $("bk").onclick = () => {
      location.hash = "";
      shut();
    };
    async function open_(d) {
      var _a2;
      stop();
      day = d;
      store.set("last", d);
      mi = months.indexOf(d.slice(0, 7));
      L = [];
      n = 0;
      th.textContent = "";
      const you = 1 - me;
      $("ha").className = "av p" + you;
      $("ha").textContent = NAME[you][0];
      $("hn").textContent = NAME[you];
      status(long(d));
      $("sk").value = 0;
      $("sk").max = D[d];
      const i = days.indexOf(d);
      $("pd").disabled = !i;
      $("nd").disabled = i === days.length - 1;
      dm.hidden = false;
      dm.offsetWidth;
      dm.classList.remove("shut");
      $("home").inert = true;
      document.body.style.overflow = "hidden";
      const w = el("div");
      w.id = "who";
      const a = el("div", "av p" + you, NAME[you][0]);
      w.append(a, el("h2", "", NAME[you]), el("p", "", long(d) + " · " + D[d].toLocaleString("en-GB") + (D[d] === 1 ? " message" : " messages")));
      const b = el("button", "big", "Opening…");
      b.disabled = true;
      w.append(b);
      th.append(w);
      let M;
      try {
        M = await load(d.slice(0, 7));
      } catch {
        if (day === d) {
          b.textContent = "Couldn’t load. Try again";
          b.disabled = false;
          b.onclick = () => open_(d);
        }
        return;
      }
      if (day !== d) return;
      L = M.find((x) => x.d === d).m;
      b.textContent = "Play this day";
      b.disabled = false;
      b.onclick = play;
      const all = el("button", "gh", "Read it all");
      all.onclick = () => {
        fill(L.length);
        th.scrollTop = 0;
      };
      w.append(all);
      if (at != null) {
        const k = at;
        at = null;
        fill(k + 1);
        (_a2 = th.lastElementChild.previousElementSibling) == null ? void 0 : _a2.scrollIntoView();
        bottom();
      }
    }
    const status = (t) => $("hs").textContent = t;
    const sys = (m) => {
      var _a2, _b2;
      return ((_a2 = m[3]) == null ? void 0 : _a2.k) === "sys" || ((_b2 = m[3]) == null ? void 0 : _b2.k) === "call";
    };
    const brk = (i) => !i || L[i][0] - L[i - 1][0] > 3600;
    const join = (i, j) => L[i] && L[j] && L[i][1] === L[j][1] && !sys(L[i]) && !sys(L[j]) && Math.abs(L[i][0] - L[j][0]) < 300;
    const emo = new RegExp("^(?:\\p{Extended_Pictographic}|\\p{Emoji_Modifier}|\\p{Regional_Indicator}|\\u200d|\\ufe0f|\\s){1,14}$", "u");
    const say = (t) => t.replace(/^\{([01])\} /, (_, i) => (+i === me ? "You" : NAME[i]) + " ").replace(" set your nickname", +t[1] === me ? " set your nickname" : " set their nickname");
    function row(i, fresh) {
      const f = document.createDocumentFragment(), [s, w, t, x = {}] = L[i];
      if (brk(i)) f.append(el("div", "t", clock(s)));
      if (sys(L[i])) {
        f.append(el("div", "s", say(t)));
        return f;
      }
      const mine = w === me, g = !join(i, i - 1) || brk(i), e = !join(i, i + 1), r = el("div", "r ".concat(mine ? "me" : "you").concat(g ? " g" : "").concat(e ? " e" : "").concat(x.r ? " rx" : "").concat(fresh ? " new" : ""));
      if (!mine) r.append(e ? el("div", "av p" + w, NAME[w][0]) : el("div", "no"));
      const b = el("div", "b");
      b.dir = "auto";
      b.title = clock(s);
      const k = x.k, many = x.n > 1 ? x.n + " " : "";
      if (k === "post") {
        b.classList.add("card");
        const p = el("div", "pic");
        p.innerHTML = ic(x.p === "Reel" ? '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9l5 3-5 3z"/>' : '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 17l5-5 4 4 3-3 6 6"/>');
        const q = el("div", "tx");
        q.append(el("b", "", x.o || x.p || "Shared post"));
        if (x.c) q.append(x.c);
        if (/^https:\/\/www\.instagram\.com\//.test(x.u || "")) {
          const a = el("a", "", "Open ".concat((x.p || "post").toLowerCase()));
          a.href = x.u;
          a.target = "_blank";
          a.rel = "noopener";
          q.append(el("br"), a);
        }
        b.append(p, q);
      } else if (k === "voice") {
        b.classList.add("md");
        b.innerHTML = ic('<path d="M7 5l11 7-11 7z" fill="currentColor"/>');
        const v = el("span", "wv");
        for (let j = 0; j < 22; j++) {
          const q = el("i");
          q.style.height = 5 + (j * 7 + s) % 17 + "px";
          v.append(q);
        }
        b.append(v);
      } else if (k === "photo" || k === "video") {
        b.classList.add("md");
        b.innerHTML = ic(k === "photo" ? '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="12" cy="12" r="3"/>' : '<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 11l6-3v8l-6-3z"/>');
        b.append(el("span", "", many ? many + k + "s" : k === "photo" ? "Photo" : "Video"));
      } else if (k === "gone") {
        b.classList.add("gone");
        b.textContent = "Message unavailable";
      } else if (k) {
        b.classList.add("md");
        b.textContent = { gif: "GIF", sticker: "Sticker", doodle: "Doodle" }[k] || k;
      }
      if (t) {
        if (k) b.append(" " + t);
        else {
          b.textContent = t;
          if (emo.test(t)) b.classList.add("em");
        }
      }
      if (x.r) b.append(el("span", "re", x.r));
      r.append(b);
      f.append(r);
      return f;
    }
    const clean = () => {
      th.querySelectorAll(".seen,#dots,#end").forEach((e) => e.remove());
    };
    const typed = (t) => {
      const b = $("txt");
      b.className = t ? "" : "ph";
      b.firstChild.textContent = t || "Message…";
      $("send").hidden = !t;
      $("mic").style.display = t ? "none" : "";
    };
    const bottom = () => {
      if (stick) th.scrollTop = th.scrollHeight;
    };
    function fill(k) {
      stop();
      clean();
      if (k < n) {
        while (th.children.length > 1) th.lastChild.remove();
        n = 0;
      }
      const f = document.createDocumentFragment();
      for (; n < k; n++) f.append(row(n));
      th.append(f);
      stick = true;
      after();
      bottom();
    }
    function after() {
      $("sk").value = n;
      if (n) status("".concat(clock(L[n - 1][0]), " · ").concat(long(day)));
      if (n && n === L.length) {
        const e = el("div");
        e.id = "end";
        e.append(el("p", "", "That was " + long(day) + "."));
        const nx = days[days.indexOf(day) + 1];
        if (nx) {
          const b = el("button", "big", "Next: " + long(nx).replace(/ \d{4}$/, ""));
          b.onclick = () => go(nx);
          e.append(b);
        }
        const h = el("button", "gh", "Back to the calendar");
        h.onclick = $("bk").onclick;
        e.append(h);
        th.append(e);
      }
    }
    $("sk").oninput = () => L.length && fill(+$("sk").value);
    $("al").onclick = () => L.length && fill(L.length);
    th.addEventListener("scroll", () => {
      stick = th.scrollHeight - th.scrollTop - th.clientHeight < 90;
      $("dn").hidden = stick || !n;
    }, { passive: true });
    $("dn").onclick = () => {
      stick = true;
      bottom();
    };
    const PL = ic('<path d="M8 5l11 7-11 7z"/>'), PA = ic('<path d="M8 5v14M16 5v14" stroke-width="4"/>');
    function ui() {
      $("go").innerHTML = playing ? PA : PL;
      $("go").setAttribute("aria-label", playing ? "Pause" : "Play");
      $("sp").textContent = spd + "×";
      $("sn").innerHTML = ic('<path d="M4 9v6h4l5 4V5L8 9z"/>' + (snd ? '<path d="M17 9a4 4 0 010 6"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'));
      $("sn").setAttribute("aria-label", snd ? "Sound on" : "Sound off");
    }
    function stop() {
      var _a2;
      run++;
      playing = false;
      typed("");
      (_a2 = $("dots")) == null ? void 0 : _a2.remove();
      ui();
    }
    $("go").onclick = () => {
      if (!L.length) return;
      if (playing) stop();
      else play();
    };
    $("sp").onclick = () => {
      spd = { 1: 2, 2: 5, 5: 15, 15: 1 }[spd] || 1;
      store.set("speed", spd);
      ui();
    };
    $("sn").onclick = () => {
      snd = !snd;
      store.set("sound", snd);
      ui();
    };
    let ac;
    function blip(mine) {
      if (!snd) return;
      try {
        ac != null ? ac : ac = new (window.AudioContext || webkitAudioContext)();
        ac.resume();
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.frequency.setValueAtTime(mine ? 520 : 760, t);
        o.frequency.exponentialRampToValueAtTime(mine ? 880 : 560, t + 0.08);
        g.gain.setValueAtTime(0.05, t);
        g.gain.exponentialRampToValueAtTime(1e-4, t + 0.16);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + 0.17);
      } catch {
      }
    }
    async function play() {
      var _a2, _b2, _c;
      if (n >= L.length) fill(0);
      stop();
      const id = run;
      playing = true;
      ui();
      stick = true;
      clean();
      blip(0);
      while (n < L.length) {
        const m = L[n], p = L[n - 1], mine = m[1] === me, txt = m[2], dl = (ms) => wait(ms / spd);
        await dl(p ? Math.max(p[1] === m[1] ? 180 : 380, Math.min(1300, (m[0] - p[0]) * 14)) : 500);
        if (id !== run) return;
        if (!sys(m)) {
          const T = ((_a2 = m[3]) == null ? void 0 : _a2.k) ? 700 : Math.max(420, Math.min(2600, txt.length * 42));
          if (T / spd > 90) {
            if (mine) {
              if (txt && !((_b2 = m[3]) == null ? void 0 : _b2.k)) {
                const c = Array.from(txt), st = Math.max(1, Math.ceil(c.length / (T / spd / 45)));
                for (let j = st; j < c.length + st; j += st) {
                  typed(c.slice(0, j).join(""));
                  await wait(T / spd / (c.length / st));
                  if (id !== run) return;
                }
              } else await dl(T);
            } else {
              if (p && p[1] === me && ((_c = th.lastElementChild) == null ? void 0 : _c.classList.contains("me"))) th.append(el("div", "seen", "Seen"));
              const d = el("div", "r you");
              d.id = "dots";
              d.append(el("div", "av p" + m[1], NAME[m[1]][0]));
              const b = el("div", "b");
              b.innerHTML = "<i></i><i></i><i></i>";
              d.append(b);
              th.append(d);
              status("Typing…");
              bottom();
              await dl(T);
            }
            if (id !== run) return;
          } else {
            await dl(T);
            if (id !== run) return;
          }
        }
        clean();
        typed("");
        th.append(row(n, true));
        n++;
        if (!sys(m) && spd < 15) blip(mine);
        after();
        bottom();
      }
      playing = false;
      ui();
    }
    const near = (x) => () => {
      const d = days[days.indexOf(day) + x];
      if (d) go(d);
    };
    $("pd").onclick = near(-1);
    $("nd").onclick = near(1);
    addEventListener("keydown", (e) => {
      if (!day) return;
      if (e.key === "Escape") $("bk").click();
      else if (e.key === " " && !/BUTTON|INPUT/.test(e.target.tagName)) {
        e.preventDefault();
        $("go").click();
      }
    });
    addEventListener("x-export", (e) => {
      if (L.length) e.detail.setRows("#th", L.map((m) => {
        var _a2;
        return { Time: clock(m[0]), From: NAME[m[1]], Message: m[2] || ((_a2 = m[3]) == null ? void 0 : _a2.k) || "" };
      }));
    });
    phone(me);
    cal();
    ui();
    route();
  };
  var ask = ask2, start = start2;
  const $ = (i) => document.getElementById(i);
  let NAME = ["Her", "Him"];
  const db = (mode, f) => new Promise((ok, no) => {
    const q = indexedDB.open("looking-glass", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("s");
    q.onerror = () => no(q.error);
    q.onsuccess = () => {
      const t = q.result.transaction("s", mode), x = f(t.objectStore("s"));
      t.oncomplete = () => {
        q.result.close();
        ok(x.result);
      };
      t.onerror = t.onabort = () => no(t.error);
    };
  });
  const parse = (t) => {
    var _a;
    const x = JSON.parse(t);
    if (x.kind !== "looking-glass" || !((_a = x.days) == null ? void 0 : _a.length) || !x.days.every((d) => /^\d{4}-\d\d-\d\d$/.test(d.d) && Array.isArray(d.m))) throw 0;
    if (Array.isArray(x.names) && x.names.length === 2) NAME = x.names.map(String);
    return x.days;
  };
  const C = self.crypto && crypto.subtle, enc = new TextEncoder();
  const key = async (w, salt) => C.deriveKey({ name: "PBKDF2", salt, iterations: 25e4, hash: "SHA-256" }, await C.importKey("raw", enc.encode(w), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  let pend = null, box = null;
  $("file").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    $("lm").textContent = "Opening…";
    let t, x;
    try {
      t = await new Promise((ok, no) => {
        const q = new FileReader();
        q.onload = () => ok(q.result);
        q.onerror = no;
        q.readAsText(f);
      });
      x = parse(t);
    } catch (z) {
      $("lm").textContent = "That isn’t the chats file. Look for our-chats.json.";
      e.target.value = "";
      return;
    }
    if (!C) {
      start2(x);
      return;
    }
    pend = t;
    ask2(true);
  };
  $("lock").onsubmit = async (e) => {
    e.preventDefault();
    const w = $("pw").value;
    if (pend) {
      if (w.length < 4) {
        $("le").textContent = "Make it at least 4 characters.";
        return;
      }
      $("le").textContent = "Locking…";
      const t2 = pend, x = parse(t2);
      try {
        const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), c = await C.encrypt({ name: "AES-GCM", iv }, await key(w, salt), enc.encode(t2));
        await db("readwrite", (s) => s.put({ salt, iv, c }, "chats"));
      } catch (z) {
      }
      pend = null;
      $("pw").value = "";
      start2(x);
      return;
    }
    $("le").textContent = "Opening…";
    let t;
    try {
      t = new TextDecoder().decode(await C.decrypt({ name: "AES-GCM", iv: box.iv }, await key(w, box.salt), box.c));
    } catch (z) {
      $("le").textContent = "That’s not it. Try again.";
      $("pw").value = "";
      return;
    }
    $("pw").value = "";
    start2(parse(t));
  };
  const wipe = async (b) => {
    if (!b.dataset.sure) {
      b.dataset.sure = 1;
      b.textContent = "Tap again to remove the chats";
      return;
    }
    try {
      await db("readwrite", (s) => s.delete("chats"));
    } catch (z) {
    }
    location.hash = "";
    location.reload();
  };
  $("fg").onclick = () => wipe($("fg"));
  $("lf").onclick = () => wipe($("lf"));
  (async () => {
    let v;
    try {
      v = await db("readonly", (s) => s.get("chats"));
    } catch (z) {
    }
    if (typeof v === "string") {
      try {
        parse(v);
        pend = v;
        ask2(true);
      } catch (z) {
      }
    } else if (v && v.c) {
      box = v;
      ask2(false);
    }
  })();
}
