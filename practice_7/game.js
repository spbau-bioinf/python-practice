/* Ночной полёт · игровой режим практики 7. */
(function () {
  "use strict";
  /* >>> progress-codec (версия 84). Одинаковый блок в checker.js, theme.js, game.js, home.js:
     selftest.py сверяет копии, правится во всех четырех сразу. Глобального объекта нет, иначе
     прогресс подделывается одной строкой в консоли.
     Ключи practice-html-progress и practice-html-game* хранятся как "ph1:" + base64(XOR(подпись + JSON));
     подпись: два FNV-1a от секрета, ключа и JSON. Правка значения вручную делает его недействительным.
     Открытый JSON до версии 84 переводится один раз (отметка ph-m), потом не принимается.
     ponytail: защита от любопытных, не от подделки: секрет лежит в браузере, оценка ставится по репозиторию. */
  var progressCodec = (function () {
    var S = "3f9c-ph-7a1e-2026", MARK = "ph-m", PRE = "ph1:";
    function prot(k) { return k === "practice-html-progress" || k.indexOf("practice-html-game") === 0; }
    function fnv(s, h) {
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return ("0000000" + h.toString(16)).slice(-8);
    }
    function sig(k, s) { return fnv(S + k + s, 2166136261) + fnv(s + k + S, 84696351); }
    function xor(u8, k) {
      var key = S + k, out = new Uint8Array(u8.length);
      for (var i = 0; i < u8.length; i++) out[i] = u8[i] ^ key.charCodeAt(i % key.length) ^ (i * 31 & 255);
      return out;
    }
    function encode(k, v) {
      var s = JSON.stringify(v), u = xor(new TextEncoder().encode(sig(k, s) + s), k), b = "";
      for (var i = 0; i < u.length; i += 8192) b += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
      return PRE + btoa(b);
    }
    function decode(k, raw) {                       /* undefined: значение недействительно */
      if (raw.indexOf(PRE) !== 0) return undefined;
      try {
        var b = atob(raw.slice(PRE.length)), u = new Uint8Array(b.length);
        for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
        var t = new TextDecoder().decode(xor(u, k)), s = t.slice(16);
        return t.slice(0, 16) === sig(k, s) ? JSON.parse(s) : undefined;
      } catch (e) { return undefined; }
    }
    try {                                           /* разовый перевод открытого JSON */
      var ls = window.localStorage;
      if (!ls.getItem(MARK)) {
        for (var i = 0; i < ls.length; i++) {
          var k = ls.key(i), raw = ls.getItem(k);
          if (k && prot(k) && raw && raw.indexOf(PRE) !== 0) {
            try { ls.setItem(k, encode(k, JSON.parse(raw))); } catch (e) { /* битый JSON оставляем */ }
          }
        }
        ls.setItem(MARK, "1");
      }
    } catch (e) { /* хранилище недоступно */ }
    return {
      get: function (k, def) {
        try {
          var raw = window.localStorage.getItem(k);
          if (raw == null) return def;
          if (!prot(k)) return JSON.parse(raw);
          var v = decode(k, raw);
          return v === undefined ? def : v;
        } catch (e) { return def; }
      },
      set: function (k, v) {
        try { window.localStorage.setItem(k, prot(k) ? encode(k, v) : JSON.stringify(v)); } catch (e) { /* хранилище недоступно */ }
      },
      /* загрузка файла прогресса: открытый JSON из старого файла кодируется */
      importRaw: function (k, raw) {
        if (prot(k) && raw && raw.indexOf(PRE) !== 0) { try { raw = encode(k, JSON.parse(raw)); } catch (e) { return; } }
        try { window.localStorage.setItem(k, raw); } catch (e) { /* хранилище недоступно */ }
      }
    };
  })();
  /* <<< progress-codec */
  var root = document.documentElement;
  var PAGE = location.pathname.split("/").pop();
  function trackNow() {
    try { return JSON.parse(window.localStorage.getItem("practice-html-settings") || "{}").track || null; } catch (e) { return null; }
  }
  var audio = null;
  function beep(notes, type) {
    if (root.getAttribute("data-sound") !== "on") return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var t = audio.currentTime;
      notes.forEach(function (n, i) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = type || "square";
        o.frequency.value = n;
        g.gain.setValueAtTime(0.06, t + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.12);
        o.connect(g); g.connect(audio.destination);
        o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.13);
      });
    } catch (e) { /* звук недоступен */ }
  }
  var GAME_KEY = "practice-html-game";
  var XP = { exercise: 5, basic: 10, medium: 20, advanced: 30 };
  var TITLES = ["Лаборант", "Стажер", "Исследователь", "Аналитик", "Биоинформатик", "Профессор"];
  var PER_LEVEL = 50;
  var BADGES = {
    first: "Первая задача",
    streak5: "Серия из 5 с первой попытки",
    zone_basic: "Базовый уровень пройден",
    zone_medium: "Средний уровень пройден",
    zone_advanced: "Продвинутый уровень пройден",
    all: "Все упражнения практики во всех вариантах",
    flawless: "Страница без единой ошибки",
    star: "Первая задача со звездочкой",
    dragon: "Дракон повержен"
  };
  function loadG() {
    var g;
    g = progressCodec.get(GAME_KEY, {}) || {};
    g.xp = g.xp || 0; g.streak = g.streak || 0; g.best = g.best || 0;
    g.awarded = g.awarded || {}; g.attempts = g.attempts || {}; g.badges = g.badges || {};
    return g;
  }
  function saveG(g) { progressCodec.set(GAME_KEY, g); }
  function heroLevel(xp) { return Math.floor(xp / PER_LEVEL) + 1; }
  function heroTitle(xp) { return TITLES[Math.min(TITLES.length - 1, heroLevel(xp) - 1)]; }

  var toastBox = null;
  function toast(title, text) {
    if (root.getAttribute("data-profile") !== "game") return;
    if (!toastBox) { toastBox = document.createElement("div"); toastBox.className = "game-toasts"; toastBox.setAttribute("role", "status"); document.body.appendChild(toastBox); }
    var t = document.createElement("div");
    t.className = "game-toast";
    var b = document.createElement("b"); b.textContent = title; t.appendChild(b);
    if (text) { var p = document.createElement("span"); p.textContent = text; t.appendChild(p); }
    toastBox.appendChild(t);
    window.setTimeout(function () { t.className += " is-out"; }, 3800);
    window.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4400);
  }

  function award(detail) {
    var g = loadG(), f = detail.file, lvl = detail.level || "exercise";
    g.attempts[f] = (g.attempts[f] || 0) + 1;
    if (!detail.solved) {
      if (!g.awarded[f]) { if (g.streak > 1) toast("Серия прервана", "Ошибка не отнимает опыт. Подсказки проверки ниже."); g.streak = 0; }
      saveG(g); refreshHud(); return;
    }
    if (g.awarded[f]) { saveG(g); return; }
    var VARIANT_XP = { basic: 5, medium: 8, advanced: 12 };
    /* версия 72: задача со звездочкой необязательная, опыта за нее больше, чем за упражнение того же уровня */
    var STAR_XP = { basic: 10, medium: 15, advanced: 20 };
    var before = heroLevel(g.xp), gain = lvl === "exercise" ? (VARIANT_XP[detail.variant] || 5)
      : lvl === "star" ? (STAR_XP[detail.variant] || 10) : (XP[lvl] || 5);
    g.awarded[f] = { level: lvl, first: g.attempts[f] === 1 };
    if (g.attempts[f] === 1) { g.streak += 1; g.best = Math.max(g.best, g.streak); } else { g.streak = 0; }
    g.xp += gain;
    var got = [];
    function badge(key) { if (!g.badges[key]) { g.badges[key] = true; got.push(BADGES[key]); } }
    badge("first");
    if (lvl === "star") badge("star");
    if (g.streak >= 5) badge("streak5");
    var m = window.PRACTICE_MANIFEST;
    if (m) {
      var allDone = true;
      Object.keys(m.graded).forEach(function (lv) {
        var list = m.graded[lv] || [];
        var done = list.length && list.every(function (t) { return g.awarded[t.file]; });
        if (done) badge("zone_" + lv); else allDone = false;
      });
      if (allDone) badge("all");
      var here = (m.pages.filter(function (pg) { return pg.href === PAGE; })[0] || { tasks: [] }).tasks;
      if (here.length && here.every(function (t) { return g.awarded[t.file] && g.awarded[t.file].first; })) badge("flawless");
    }
    saveG(g);
    toast("+" + gain + " XP" + (g.streak > 1 ? " · серия ×" + g.streak : ""),
      heroLevel(g.xp) > before ? "Новый уровень: " + heroLevel(g.xp) + " · " + heroTitle(g.xp)
        : "До уровня " + (heroLevel(g.xp) + 1) + " осталось " + (PER_LEVEL - g.xp % PER_LEVEL) + " XP");
    got.forEach(function (b) { toast("Значок: " + b); });
    refreshHud();
  }

  /* HUD в верхней панели: уровень, опыт, серия, звезды за упражнения своего уровня */
  function refreshHud() {
    var box = document.querySelector(".topbar .tb-game");
    if (!box) return;
    var g = loadG(), m = window.PRACTICE_MANIFEST;
    box.innerHTML = "";
    function pill(text, cls) { var s = document.createElement("span"); s.className = "hud-pill" + (cls ? " " + cls : ""); s.textContent = text; box.appendChild(s); return s; }
    pill("Ур. " + heroLevel(g.xp) + " · " + heroTitle(g.xp));
    var xp = pill("XP ", "hud-xp");
    var bar = document.createElement("span"); bar.className = "hud-bar";
    var fill = document.createElement("i"); fill.style.width = Math.round(100 * (g.xp % PER_LEVEL) / PER_LEVEL) + "%";
    bar.appendChild(fill); xp.appendChild(bar);
    xp.appendChild(document.createTextNode(" " + (g.xp % PER_LEVEL) + "/" + PER_LEVEL));
    pill("Серия ×" + g.streak, "hud-streak");
    if (m) {
      const progress = practiceDone();
      if (progress) pill("Упражнения " + progress.done + "/" + progress.total);
    }
  }

  function solvedTasks() {
    var p = {};
    p = (progressCodec.get("practice-html-progress", {}) || {}).tasks || {};
    return p;
  }

  function practiceDone() {
    var m = window.PRACTICE_MANIFEST;
    if (!m || !m.graded) return null;
    var s = solvedTasks(), g = loadG(), tr = trackNow(), groups;
    if (tr && m.graded[tr]) groups = m.graded[tr].map(function (t) { return [t.file]; });
    else {
      var by = {};
      (m.exercises || []).forEach(function (t) { var k = t.page + "#" + (t.group || t.file); (by[k] = by[k] || []).push(t.file); });
      groups = Object.keys(by).map(function (k) { return by[k]; });
    }
    var done = 0, first = 0;
    groups.forEach(function (fs) {
      var sv = fs.filter(function (f) { return s[f]; });
      if (sv.length) { done++; if (sv.some(function (f) { return g.awarded[f] && g.awarded[f].first; })) first++; }
    });
    return { done: done, total: groups.length, first: first };
  }

  const manifest = window.PRACTICE_MANIFEST;
  const pages = manifest.pages.filter(page => page.kind !== "overview");
  const section = pages.findIndex(page => page.href === PAGE) + 1;
  const flightKey = "practice-html-game:flight7";
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const skins = [
    { name: "Рыжая мышь", cave: "Янтарный грот", color: "#4ecfe3", code: "flap()", lesson: "Скобки вызывают функцию. Мышь делает один взмах." },
    { name: "Полосатый летун", cave: "Аметистовый проход", color: "#c89bf7", code: "flap(strength)", lesson: "Сравните высоту двух взмахов при одинаковой силе тяжести." },
    { name: "Сборщик нектара", cave: "Цветущая ниша", color: "#73d58b", code: "return nectar", lesson: "Мышь выносит каплю. Так функция возвращает значение туда, откуда её вызвали." },
    { name: "Ночной фонарщик", cave: "Зал фонарей", color: "#ffd077", code: "def light(room):", lesson: "Параметр room — локальное имя. Внутри функции оно указывает на выбранную комнату." },
    { name: "Мышь-механик", cave: "Медная мастерская", color: "#e9ab65", code: "flap() → move() → draw()", lesson: "Взмах меняет скорость, движение — координаты, отрисовка показывает новый кадр." },
    { name: "Летописец", cave: "Подземный архив", color: "#caa7ff", code: "def flap(force: int) -> int:", lesson: "Аннотации описывают тип параметра и возвращаемого значения." },
    { name: "Картограф", cave: "Развилка картографа", color: "#76dbc9", code: "sorted(routes, key=len)", lesson: "Для каждого маршрута len возвращает длину. По этим значениям Python упорядочивает маршруты." }
  ];
  const imagePath = (type, index) => "flight/" + type + "-" + index + ".webp";
  const settings = () => progressCodec.get(flightKey, {}) || {};
  function remember(values) {
    progressCodec.set(flightKey, Object.assign(settings(), values));
  }
  function inGame() { return root.dataset.profile === "game"; }
  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function button(label, fn, cls) {
    const node = element("button", cls, label);
    node.type = "button";
    node.addEventListener("click", fn);
    return node;
  }
  function picture(type, index) {
    const img = element("img", "nf-" + type);
    img.alt = "";
    img.draggable = false;
    img.src = imagePath(type, index);
    return img;
  }
  function unlocked() {
    const solved = solvedTasks(), awarded = loadG().awarded;
    return pages.map(page => page.tasks.concat(page.stars || []).some(t => solved[t.file] || awarded[t.file]));
  }
  function paintRoom(node, index) {
    node.style.setProperty("--nf-room", 'url("' + imagePath("cave", index) + '")');
  }
  const scenes = new Map();
  function makeScene(block) {
    if (scenes.has(block)) return scenes.get(block);
    const skin = skins[section - 1];
    const box = element("section", "nf-scene");
    box.setAttribute("aria-label", "Ночной полёт · " + skin.name);
    const view = element("div", "nf-view");
    paintRoom(view, section);
    const heading = element("span", "nf-tag", skin.name + " · " + skin.cave);
    const bat = picture("bat", section);
    const cue = element("span", "nf-cue", skin.code);
    const caption = element("p", "nf-caption");
    caption.setAttribute("role", "status");
    view.append(heading, bat, cue);
    const lesson = element("p", "nf-lesson", skin.lesson);
    box.append(view, caption, lesson);
    let drawing = null;
    let strength = 7;
    // The preview uses the same constant downward acceleration for both launch speeds.
    function arcY(u, power) { return 64 - power * 21 * u + 123 * u * u; }
    if (section === 2) {
      drawing = element("canvas", "nf-trace");
      drawing.width = 480; drawing.height = 100;
      drawing.setAttribute("aria-hidden", "true");
      view.insertBefore(drawing, bat);
      const controls = element("div", "nf-strength");
      const comparison = element("span", "nf-comparison");
      comparison.setAttribute("role", "status");
      function choose(value) {
        strength = value;
        controls.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(value === [4,7][i])));
        const ctx = drawing.getContext("2d");
        ctx.clearRect(0,0,480,100);
        // The lower path meets the tip near x=300; the stronger flap clears it.
        ctx.globalAlpha = 1; ctx.fillStyle = "#56618f"; ctx.strokeStyle = "#dbc1ff";
        ctx.lineWidth = 1.5; ctx.setLineDash([]); ctx.beginPath();
        ctx.moveTo(274,100); ctx.lineTo(299,47); ctx.lineTo(320,100);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        for (const power of [4,7]) {
          ctx.beginPath(); ctx.strokeStyle = power === 4 ? "#d1b3ff" : "#ffd46e";
          ctx.globalAlpha = power === value ? 1 : .55;
          ctx.lineWidth = power === value ? 2 : 1.5; ctx.setLineDash([5,4]);
          for (let i=0; i<=80; i++) {
            const u=i/80;
            if (power === 4 && u > .67) break;
            if (i===0) ctx.moveTo(54,arcY(u,power)); else ctx.lineTo(54+350*u,arcY(u,power));
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      for (const value of [4,7]) {
        controls.append(button("flap(" + value + ")", () => {
          choose(value);
          comparison.textContent = value === 4 ? "Мышь задела выступ." : "Мышь пролетела над выступом.";
          fly("demo");
        }));
      }
      controls.append(comparison);
      lesson.after(controls);
      choose(strength);
    }
    block.append(box);
    let animation;
    function fly(outcome) {
      animation?.cancel();
      if (outcome === "ready") return;
      const width = view.clientWidth;
      if (!width) return;
      const demo = section === 2 && outcome === "demo";
      const stopAt = demo && strength === 4 ? .67 : 1;
      const finish = outcome === "retry" ? .37 : .73;
      const frames = Array.from({length: 25}, (_, i) => {
        const u = i/24*stopAt;
        const x = width * finish * u;
        const y = section === 2 ? (arcY(u, demo ? strength : 7)-64)*view.clientHeight/100 :
          -Math.sin(Math.PI * u) * (outcome === "pass" ? 29 : 14);
        return { transform: "translate(" + x + "px," + y + "px) rotate(" + (Math.cos(u*Math.PI)*-6) + "deg)" };
      });
      animation = bat.animate(frames, {duration:motion.matches ? 0 : 1050, easing:"linear", fill:"forwards"});
    }
    function update(outcome, detail = {}) {
      animation?.cancel();
      view.dataset.outcome = outcome;
      caption.textContent = ({
        ready: "Проверьте решение, чтобы отправиться в полёт.",
        saved: "Участок пройден.",
        checking: "Идёт проверка решения…",
        pass: "Участок пройден. Успешная посадка!",
        retry: detail.warn ? "Вывод верный. Уточните приём по подсказке проверки." :
          "Попробуйте ещё раз. Пройдено тестов: " + (detail.passed || 0) + " из " + (detail.total || 0) + ".",
        error: "Полёт отложен. Повторите проверку, когда интерпретатор будет готов."
      })[outcome];
      if (outcome === "pass" || outcome === "retry") fly(outcome);
    }
    function restore() { update(solvedTasks()[block.dataset.file] ? "saved" : "ready"); }
    const scene = {update, restore, stop: () => animation?.cancel()};
    scenes.set(block, scene);
    restore();
    return scene;
  }

  let gallery;
  let activeDialog;
  function showGallery() {
    const openSkins = unlocked();
    const progress = practiceDone();
    const earned = openSkins.filter(Boolean).length;
    const saved = settings();
    const selected = openSkins[saved.skin - 1] ? saved.skin : openSkins.indexOf(true) + 1;
    const main = document.querySelector("main.content");
    if (!main) return;
    if (!gallery) {
      gallery = element("section", "nf-gallery");
      gallery.id = "arcade-entry";
      const before = main.querySelector("section.goals");
      if (before) before.after(gallery); else main.prepend(gallery);
    }
    const title = element("h2", "", "Ночной полёт");
    const count = element("span", "nf-counter", "Облики " + earned + " / 7");
    const head = element("div", "nf-head");
    head.append(title, count);
    const grid = element("div", "nf-grid");
    const cover = element("div", "nf-cover");
    paintRoom(cover, 8);
    cover.append(element("strong", "", "Ночной полёт"), element("small", "", "Коллекция практики 7"));
    grid.append(cover);
    skins.forEach((skin, i) => {
      const n = i + 1;
      const card = button("", () => {
        if (!openSkins[i]) return;
        remember({skin: n}); showGallery();
        gallery.querySelector('[data-skin="' + n + '"]').focus();
      }, "nf-card");
      card.dataset.skin = n;
      card.disabled = !openSkins[i];
      card.setAttribute("aria-pressed", String(selected === n));
      const art = element("span", "nf-card-art");
      paintRoom(art, n); art.append(picture("bat", n));
      const state = selected === n ? "Выбран" : openSkins[i] ? "Доступен" : "Закрыт";
      art.append(element("span", "nf-state", state));
      card.append(art, element("strong", "", skin.name), element("small", "", "0" + n + " · " + pages[i].name));
      grid.append(card);
    });
    const ready = progress.total > 0 && progress.done === progress.total;
    const launch = button("Начать полёт", () => { if (!activeDialog && ready) openFlight(selected || 1, progress); }, "nf-action");
    launch.disabled = !ready;
    const info = element("p", "", ready ? "Выберите облик и пролетите через семь пещер. Пробел или касание — взмах." :
      "Первое решённое упражнение раздела открывает его облик. Для финального полёта решено " + progress.done + " из " + progress.total + " упражнений.");
    gallery.replaceChildren(head, grid, info, launch);
    if (saved.best) launch.after(element("span", "nf-record", "Рекорд: " + saved.best + " / 14"));
  }


  function openFlight(skin, progress) {
    const worldW = 480, worldH = 240, batX = 105, radius = 8, gatesToWin = 14;
    const maxLives = 2 + Math.round(3 * progress.first / Math.max(progress.total, 1));
    const dialog = element("dialog", "nf-dialog");
    dialog.setAttribute("aria-label", "Ночной полёт");
    const top = element("div", "nf-head");
    const title = element("strong", "", "Ночной полёт");
    top.append(title, button("Закрыть", () => dialog.close(), "nf-secondary"));
    const canvas = element("canvas", "nf-field");
    canvas.width = worldW; canvas.height = worldH; canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "Полёт. Пробел, стрелка вверх или касание — взмах. P — пауза.");
    const ctx = canvas.getContext("2d");
    const stat = element("div", "nf-stats");
    const message = element("p", "nf-message"); message.setAttribute("role", "status");
    const action = button("Взмах", input, "nf-action");
    const pause = button("Пауза", togglePause, "nf-secondary");
    const controls = element("div", "nf-controls"); controls.append(action, pause);
    dialog.append(top, stat, canvas, message, controls);
    document.body.append(dialog);
    activeDialog = dialog;
    let mode = "ready", lives = maxLives, score = 0, batY = 120, velocity = 0;
    let gates = [], time = 0, previous = 0, frame = 0, closed = false;
    function texture(type, n) {
      const img = new Image();
      img.onload = () => { if (!closed && mode !== "flying") draw(); };
      img.src = imagePath(type, n);
      return img;
    }
    const hero = texture("bat", skin);
    const caves = skins.map((_, i) => texture("cave", i+1));
    const room = () => Math.min(7, 1 + Math.floor(score / 2));
    function nextGate(x, offset) {
      const target = score + offset;
      const center = 118 + 25*Math.sin(target*1.65 + .45);
      const half = 47 - Math.min(7, Math.floor(target/2));
      return {x, top: center-half, bottom: center+half, passed:false};
    }
    function resetPosition() {
      batY = 120; velocity = 0; previous = 0;
      gates = [nextGate(325,0), nextGate(516,1), nextGate(707,2)];
    }
    function summarize() {
      stat.textContent = skins[room()-1].cave + " · Счёт " + score + " / " + gatesToWin + " · Жизни " + lives + " / " + maxLives;
      pause.disabled = mode !== "flying" && mode !== "paused";
      pause.textContent = mode === "paused" ? "Продолжить" : "Пауза";
      action.textContent = mode === "lost" || mode === "won" ? "Новый полёт" : "Взмах";
    }
    function record() {
      if (score > (settings().best || 0)) remember({best:score});
    }
    function win() {
      mode = "won";
      const game = loadG();
      game.badges.arcade = true;
      if (lives === maxLives) game.badges.scratchless = true;
      saveG(game);
      message.textContent = "Все семь пещер пройдены! Вы добрались до выхода.";
      beep([523,659,784,1047]);
    }
    function hit() {
      lives--;
      mode = lives ? "hurt" : "lost";
      message.textContent = lives ? "Касание скалы. Сделайте взмах, чтобы продолжить с этого прохода." :
        "Полёт завершён. Пройдено проходов: " + score + ".";
      beep([311,233], "triangle");
      summarize();
    }
    function tick(dt) {
      time += dt;
      velocity += 410*dt;
      batY += velocity*dt;
      if (batY < radius || batY > worldH-radius) { hit(); return; }
      for (const gate of gates) {
        gate.x -= (84 + room()*2) * dt;
        // The hit area follows the pointed rock silhouette. Every skin uses the same circle.
        const near = Math.max(0, Math.abs(batX - gate.x) - radius);
        if (near < 17 && (batY-radius < gate.top-near*1.25 || batY+radius > gate.bottom+near*1.25)) {
          hit(); return;
        }
        if (!gate.passed && gate.x+17 < batX-radius) {
          gate.passed = true;
          score++; record(); beep([784], "sine");
          if (score === gatesToWin) win();
          summarize();
        }
      }
      if (gates[0].x < -20) {
        gates.shift();
        const last = gates[gates.length-1];
        gates.push(nextGate(last.x+191, gates.filter(g=>!g.passed).length));
      }
    }
    function rock(x, y, down, color) {
      const edge = down ? 0 : worldH, sign = down ? -1 : 1;
      ctx.fillStyle = "#182948"; ctx.strokeStyle = color; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x-17,edge); ctx.lineTo(x-17,y+sign*22);
      ctx.lineTo(x,y); ctx.lineTo(x+17,y+sign*22); ctx.lineTo(x+17,edge);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#415477"; ctx.beginPath(); ctx.moveTo(x-12,edge);
      ctx.lineTo(x-8,y+12*sign); ctx.lineTo(x,y); ctx.lineTo(x-2,edge); ctx.fill();
    }
    function draw() {
      const n = room(), backdrop = caves[n-1];
      ctx.fillStyle = "#101c37"; ctx.fillRect(0,0,worldW,worldH);
      ctx.imageSmoothingEnabled = false;
      if (backdrop?.naturalWidth) {
        // Mirror adjacent tiles to keep the cave walls continuous.
        const drift = motion.matches ? 0 : (time*10) % (2*worldH);
        for (let i=0;i<5;i++) {
          ctx.save(); ctx.translate(i*worldH-drift+(i%2 ? worldH : 0),0);
          if (i%2) ctx.scale(-1,1);
          ctx.drawImage(backdrop,0,0,worldH,worldH); ctx.restore();
        }
      }
      for (const gate of gates) {
        rock(gate.x,gate.top,true,skins[n-1].color);
        rock(gate.x,gate.bottom,false,skins[n-1].color);
      }
      ctx.save(); ctx.translate(batX, Math.max(radius,Math.min(worldH-radius,batY)));
      ctx.rotate(Math.max(-.24,Math.min(.34,velocity/600)));
      if (hero.naturalWidth) {
        const height = 37 * hero.naturalHeight/hero.naturalWidth;
        const beat = motion.matches || mode !== "flying" ? 1 : .94+.06*Math.cos(time*18);
        ctx.drawImage(hero,-21,-height/2,37,height*beat);
      } else {
        ctx.fillStyle="#ffc364"; ctx.beginPath(); ctx.arc(0,0,radius,0,2*Math.PI); ctx.fill();
      }
      ctx.restore();
    }
    function loop(ts) {
      if (closed || mode !== "flying") return;
      let dt = previous ? Math.min((ts-previous)/1000,.05) : 0;
      previous = ts;
      while (dt > .00001 && mode === "flying") {
        const part = Math.min(1/120,dt);
        tick(part); dt -= part;
      }
      draw();
      if (mode === "flying") frame = requestAnimationFrame(loop);
    }
    function input() {
      if (mode === "paused") { togglePause(); return; }
      if (mode === "lost" || mode === "won") { score=0; lives=maxLives; mode="ready"; }
      if (mode !== "flying") {
        resetPosition(); mode="flying"; message.textContent="Пробел, стрелка вверх или касание поля — взмах.";
        summarize(); frame=requestAnimationFrame(loop);
      }
      velocity=-153;
    }
    function togglePause() {
      if (mode === "flying") {
        mode="paused"; cancelAnimationFrame(frame); message.textContent="Полёт на паузе.";
      } else if (mode === "paused") {
        mode="flying"; previous=0; frame=requestAnimationFrame(loop); message.textContent="Полёт продолжается.";
      }
      summarize();
    }
    function pauseIfHidden() { if (mode === "flying") togglePause(); }
    function visibility() { if (document.hidden) pauseIfHidden(); }
    window.addEventListener("blur",pauseIfHidden);
    document.addEventListener("visibilitychange",visibility);
    dialog.addEventListener("keydown", e => {
      if (e.code === "KeyP") { e.preventDefault(); if (!e.repeat) togglePause(); return; }
      if (e.code === "ArrowUp" || (e.code === "Space" && e.target.tagName !== "BUTTON")) {
        e.preventDefault(); if (!e.repeat) input();
      }
    });
    canvas.addEventListener("pointerdown", e => { e.preventDefault(); canvas.focus(); input(); });
    dialog.addEventListener("close", () => {
      closed=true; cancelAnimationFrame(frame);
      window.removeEventListener("blur",pauseIfHidden);
      document.removeEventListener("visibilitychange",visibility);
      dialog.remove(); activeDialog=null;
      if (inGame()) { showGallery(); gallery.querySelector(".nf-action")?.focus({preventScroll:true}); }
    }, {once:true});
    resetPosition(); summarize(); draw();
    message.textContent="Пробел или касание — первый взмах. За каждый проход вы получаете одно очко.";
    dialog.showModal(); canvas.focus();
  }

  function activate() {
    if (!inGame()) {
      scenes.forEach(s => s.stop());
      if (activeDialog?.open) activeDialog.close();
      return;
    }
    refreshHud();
    if (!section) { if (!activeDialog) showGallery(); return; }
    document.querySelectorAll(".checker[data-file]").forEach(makeScene);
  }
  document.addEventListener("checker:start", e => {
    if (section && inGame()) makeScene(e.target).update("checking");
  });
  document.addEventListener("checker:result", e => {
    const detail = e.detail;
    if (!detail.error) award(detail);
    if (!section || !inGame()) return;
    makeScene(e.target).update(detail.error ? "error" : detail.solved ? "pass" : "retry", detail);
    if (detail.solved) beep([523,659,784], "sine");
  });
  document.addEventListener("checker:reset", e => scenes.get(e.target)?.restore());
  root.addEventListener("practice:settings", activate);
  window.addEventListener("pageshow", () => { activate(); scenes.forEach(s=>s.restore()); });
  window.addEventListener("storage", e => {
    if (!e.key || e.key.startsWith("practice-html-")) { activate(); scenes.forEach(s=>s.restore()); }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", activate);
  else activate();
})();
