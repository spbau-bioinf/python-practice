/* Практика 9. FASTA-экспресс, результаты проверки Python и общие награды курса. */
(function () {
  "use strict";
  var root = document.documentElement;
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

  var PAGE = (window.location.pathname.split("/").pop() || "page");
  var STATE_KEY = "practice-html-game:" + PAGE;
  function loadState() {
    return progressCodec.get(STATE_KEY, {}) || {};
  }
  function saveState(st) {
    progressCodec.set(STATE_KEY, st);
  }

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
    star: "Первая задача со звездочкой"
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
      var st = {};
      try { st = JSON.parse(window.localStorage.getItem("practice-html-settings") || "{}"); } catch (e) { st = {}; }
      var all = st.track && m.graded[st.track] ? m.graded[st.track]
        : [].concat.apply([], Object.keys(m.graded).map(function (k) { return m.graded[k]; }));
      pill("★ " + all.filter(function (t) { return g.awarded[t.file]; }).length + " / " + all.length);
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

  const runtime = window.Practice9Railway;
  const overview = PAGE === "t9_00.html";
  const blocks = new Map();
  let entry;

  function inGame() { return root.dataset.profile === "game"; }
  function wasSolved(file) {
    return !!(solvedTasks()[file] || (loadState().done || {})[file]);
  }
  function sceneFor(block) {
    if (!runtime || !block?.matches(".checker[data-file]")) return null;
    if (blocks.has(block)) return blocks.get(block);
    const scene = runtime.attachScene(block);
    if (!scene) return null;
    const saved = wasSolved(block.dataset.file);
    const item = {scene, saved};
    blocks.set(block,item);
    scene.update(saved ? "saved" : "ready");
    return item;
  }
  function restore(block,item,force=false) {
    const saved = wasSolved(block.dataset.file);
    if (force || saved !== item.saved) {
      item.saved = saved;
      item.scene.update(saved ? "saved" : "ready");
    }
  }
  function finishGame() {
    const g = loadG();
    if (!g.badges.fastaExpressShift) {
      g.badges.fastaExpressShift = true;
      g.badges.arcade = true;
      saveG(g);
      toast("Смена диспетчера завершена", "Семь составов приняты. Отчёт и журнал готовы.");
    }
    beep([523,659,784,1047],"sine");
    refreshEntry();
  }
  function refreshEntry() {
    if (!runtime || !overview || !inGame()) return;
    const main = document.querySelector("main.content");
    if (!main) return;
    if (!entry) {
      const area = document.createElement("section");
      area.id = "arcade-entry";
      area.className = "arc-entry p9r-entry";
      area.innerHTML = '<div><p class="p9r-kicker">FASTA-экспресс</p><h2>Финальная игра · Смена диспетчера</h2>' +
        '<p data-rail="unlock"></p></div><div class="p9r-actions"><button type="button" class="arc-play">Начать смену</button>' +
        '<button type="button" class="p9r-quiet">Атлас путей</button></div>';
      const play=area.querySelector(".arc-play"),atlas=area.querySelector(".p9r-quiet");
      play.addEventListener("click",()=>{
        const pr=practiceDone();
        if (inGame() && pr?.total && pr.done===pr.total) runtime.openShift(play,finishGame);
      });
      atlas.addEventListener("click",()=>runtime.openAtlas(null,atlas));
      const goals=main.querySelector("section.goals");
      if (goals) goals.after(area); else main.prepend(area);
      entry={info:area.querySelector('[data-rail="unlock"]'),play};
    }
    const progress=practiceDone();
    const ready=!!progress?.total && progress.done===progress.total;
    const won=!!loadG().badges.fastaExpressShift;
    entry.info.textContent=ready ?
      (won?"Смена пройдена. Можно отправить поезда ещё раз.":"Переводите стрелки, принимайте семь составов и вызовите резервное депо.") :
      "Смена откроется после всех обычных упражнений вашего уровня. Решено "+(progress?.done||0)+" из "+(progress?.total||0)+".";
    entry.play.disabled=!ready;
    entry.play.textContent=ready?(won?"Новая смена":"Начать смену"):"Пока закрыто";
    if (!ready && document.querySelector("dialog.p9r-shift[open]")) runtime.close();
  }
  function activate() {
    if (!inGame()) {
      blocks.forEach(({scene})=>scene.setActive(false));
      runtime?.close();
      return;
    }
    refreshHud(); refreshEntry();
    if (overview) return;
    document.querySelectorAll(".checker[data-file]").forEach(block=>{
      const item=sceneFor(block);
      if (item) { restore(block,item); item.scene.setActive(!document.hidden); }
    });
  }
  document.addEventListener("checker:start",event=>{
    if (event.detail?.file!==event.target.dataset?.file) return;
    const item=blocks.get(event.target) || (inGame() && sceneFor(event.target));
    if(item) item.scene.update("checking");
  });
  document.addEventListener("checker:result",event=>{
    const d=event.detail,block=event.target;
    if(!d?.file || d.file!==block.dataset?.file) return;
    if(!d.error) award(d);
    const item=blocks.get(block) || (inGame() && sceneFor(block));
    if(!item) return;
    if(!d.error && d.solved) {
      const state=loadState();
      state.done=state.done || {};
      state.done[d.file]=true;
      saveState(state);
      item.saved=true;
      if(inGame()) beep([523,659,784],"sine");
    } else if(!d.error && inGame()) beep([311,233],"triangle");
    item.scene.update(d.error?"unavailable":d.solved?"pass":"retry",d);
  });
  document.addEventListener("checker:reset",event=>{
    const item=blocks.get(event.target);
    if(item) restore(event.target,item,true);
  });
  root.addEventListener("practice:settings",activate);
  root.addEventListener("practice:progress",()=>{ if(inGame()) { refreshHud(); refreshEntry(); } });
  window.addEventListener("storage",event=>{ if(!event.key || event.key.startsWith("practice-html-")) activate(); });
  window.addEventListener("pageshow",activate);
  document.addEventListener("visibilitychange",()=>{
    if (inGame()) blocks.forEach(({scene})=>scene.setActive(!document.hidden));
  });
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",activate);
  else activate();
})();
