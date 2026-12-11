/* Практика 7. Сцены упражнений для «Ночного полёта». */
(function () {
  "use strict";
  const W = 920, H = 300, PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
  const lerp = (a, b, f) => a + (b - a) * f;
  const smooth = (a, b, t) => { const f = clamp((t - a) / (b - a)); return f * f * (3 - 2 * f); };
  const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
  const narratives = [
    ["Кристаллический гребень", "Мышь набирает высоту перед острым кристаллом и ныряет за гребень.", "Низкий взмах: крыло задевает грань, мышь отскакивает."],
    ["Каменные клыки", "Мышь складывает крылья под свисающим клыком и поднимается между зубцами.", "Мышь начинает подъём слишком рано и задевает потолочный клык."],
    ["Аметистовые створки", "Летун зависает перед створками и рывком проходит, когда они расходятся.", "Ранний рывок: створки ещё сомкнуты, приходится отлететь."],
    ["Хрустальные кольца", "Летун меняет высоту и продевается в кольца одно за другим.", "Летун цепляет нижний край кольца. От удара расходится рябь."],
    ["Цветок-ловушка", "Сборщик пикирует к цветку, берёт каплю и уходит вверх, пока лепестки открыты.", "Лепестки закрываются раньше. Облако пыльцы вынуждает отступить."],
    ["Колючие плети", "Мышь огибает живые плети попеременно снизу и сверху.", "Мышь срезает поворот, касается шипа и сдаёт назад."],
    ["Гейзер спор", "Сборщик пережидает выброс у земли и проскакивает между облаками.", "Восходящий поток спор подхватывает мышь и сносит назад."],
    ["Фонари-маятники", "Фонарщик заранее снижается, проходит под качающимся фонарём и плавно набирает высоту.", "Мышь снижается чуть позже. Крыло задевает нижний край фонаря, мышь теряет немного высоты и выравнивает полёт."],
    ["Световой замок", "Мышь подлетает к печатям. Когда они загораются, теневая решётка поднимается.", "Последняя печать осталась тёмной. Мышь упирается в закрытую решётку."],
    ["Зубчатая передача", "Механик проходит между вращающимися колёсами, переходя с одной стороны ряда на другую.", "Механик слишком близко подлетает к зубцу. Из шестерни летят искры."],
    ["Штамповочный пресс", "Мышь тормозит перед опущенным поршнем и пролетает под поднятой плитой.", "Мышь попадает под опускающуюся плиту и отскакивает в безопасный карман."],
    ["Вентиляционная шахта", "Механик опускается к вентилятору. Струя воздуха поднимает его почти вертикально над перегородкой.", "Слабый поток поднимает мышь лишь до середины перегородки."],
    ["Падающая карта", "Летописец держит высоту и пролетает под падающей картой. Она уходит вниз уже за его спиной.", "Летописец чуть запаздывает. Карта задевает крыло свёрнутым краем и продолжает падать. Мышь на миг теряет высоту."],
    ["Перелётные листы", "Мышь обходит веер поднявшихся страниц и проходит над раскрытой книгой.", "Встречная страница перекрывает поворот. Мышь теряет высоту."],
    ["Развилка в скале", "Картограф следует за метками по обходной галерее и возвращается на основной путь.", "Прямой ход упирается в каменный выступ. Картограф разворачивается."],
    ["Маяк и подъёмный мост", "Картограф разворачивается к боковому маяку, зажигает его и возвращается к открытому мосту.", "Маяк пропущен. Поднятый мост перегораживает проход."]
  ];

  // Pendulum and parchment poses are shared by both outcomes.

  function lanternPose(o, t) {
    const phase = o.phase - (t - o.pass) * o.duration * 2.15;
    const angle = 0.39 * Math.sin(phase);
    return {
      x: o.x + o.length * Math.sin(angle),
      y: o.y + o.length * Math.cos(angle),
      tilt: -0.55 * angle
    };
  }

  function mapPose(o, t) {
    const seconds = Math.max(0, 0.87 + (t - o.pass) * o.duration);
    return {
      x: o.x + 5.5 * Math.sin(2.4 * seconds + o.phase),
      y: -15 + 39 * seconds + 61 * seconds * seconds,
      tilt: 0.10 * Math.sin(2.8 * seconds + o.phase)
    };
  }

  function buildPassage(index, d) {
    const lanterns = index === 7;
    const duration = (lanterns ? 5.45 : 5.35) + 0.28 * d;
    const times = [[0.50], [0.31, 0.70], [0.26, 0.49, 0.72]][d];
    const flightX = t => 62 + 796 * t;
    const objs = times.map((pass, i) => ({
      type: lanterns ? "lantern" : "scroll",
      x: flightX(pass), y: lanterns ? 20 : 0,
      length: 122 + 4 * d + 8 * (i % 2), duration, pass,
      phase: lanterns ? [0, 0.17, -0.10][i] : i * 0.8
    }));
    const first = times[0], last = times[times.length - 1];
    const target = objs[objs.length - 1];
    function lowArc(t) {
      // Stay below the complete sweep, with a small recovery between adjacent lamps.
      const under = smooth(first - 0.31, first - 0.065, t) *
        (1 - smooth(last + 0.080, last + 0.31, t));
      let y = 130 + 8 * smooth(0, 1, t) + (101 + 3 * d) * under;
      for (let i = 1; i < times.length; i++) {
        const u = clamp((t - times[i - 1] - 0.055) / (times[i] - times[i - 1] - 0.11));
        y -= (d === 2 ? 11 : 24) * Math.sin(PI * u) ** 2;
      }
      return y;
    }
    function mapLane(t) {
      return 174 + 6 * Math.sin(TAU * (t - 0.12)) + 3 * Math.sin(PI * t);
    }
    // The glide changes a fraction of a wingbeat after the initial graze.
    const when = lanterns ? last + 0.012 : last + 0.104;
    const safe = t => [flightX(t), lanterns ? lowArc(t) : mapLane(t)];
    function missed(t) {
      if (lanterns) {
        // A late, shallower dip brings the wing up to the lower brass rim.
        const rise = pulse(t, last - 0.19, last - 0.043, when, when + 0.093);
        const shortfall = lowArc(last) - (target.y + target.length + 53);
        const settle = 12 * pulse(t, when, when + 0.11, when + 0.14, when + 0.26);
        const x = flightX(t) - 25 * smooth(when, when + 0.14, t);
        return [x, lowArc(t) - shortfall * rise + settle];
      }
      // A little less forward speed lets the falling roller catch the trailing wing.
      const startLag = times.length === 1 ? last - 0.26 : Math.max(last - 0.26, times.at(-2) + 0.087);
      const late = smooth(startLag, last + 0.005, t);
      const balance = 20 * smooth(when, when + 0.125, t) -
        12 * smooth(when + 0.13, when + 0.29, t);
      const lag = 27 - 3 * d;
      return [flightX(t) - lag * late - 8 * smooth(when, when + 0.13, t),
        mapLane(t) - 12 * late + balance];
    }
    // Place the contact glint on the rim at the wingbeat that first reaches it.
    const touch = last + (lanterns ? [-0.011, -0.004, -0.014] : [0.100, 0.084, 0.083])[d];
    const pose = lanterns ? lanternPose(target, touch) : mapPose(target, touch);
    const mark = lanterns ? [pose.x - 2, pose.y + 36] : [pose.x + 24, pose.y - 2];
    return { index, d, duration, objs, route: safe, fail: missed,
      targetIndex: objs.length - 1, impact: [touch, ...mark], grazing: true };
  }

  function buildScene(index, d) {
    if (index === 7 || index === 12)
      return buildPassage(index, d);
    const objs = [], route = [];
    let impact, retreat = "bounce", targetIndex = -1, duration = 4.8 + .28 * d;
    function add(type, x, y, options = {}) { const o = { type, x, y, ...options }; objs.push(o); return o; }
    function waypoint(t, x, y) { route.push([t, x, y]); }
    function hit(t, x, y, kind = "bounce", o = null) { impact = [t, x, y]; retreat = kind; targetIndex = objs.indexOf(o); }
    function flightX(t) { return 62 + 796 * t; }
    function passTime(i, n, a = .30, b = .74) { return n === 1 ? (a + b) / 2 : lerp(a, b, i / (n - 1)); }
    function floorRoute(hanging) {
      const n = (hanging ? 2 : 1) + d;
      waypoint(0, 62, hanging ? 132 : 188);
      waypoint(.14, flightX(.14), hanging ? 103 : 198);
      for (let i = 0; i < n; i++) {
        const t = passTime(i, n, .29, .74), x = flightX(t), tip = hanging ? 132 + (i % 2) * 26 + 4 * d : 158 - (i % 2) * 32 - 6 * d;
        const ob = add(hanging ? "tooth" : "crystal", x, tip, { size: 35 + 2 * d + i % 2 * 4, seed: i + d });
        waypoint(t, x, tip + (hanging ? 46 : -51));
        if (i < n - 1) {
          const mid = (t + passTime(i + 1, n, .29, .74)) / 2;
          waypoint(mid, flightX(mid), hanging ? tip - 11 : tip + 21);
        }
        if (i === n - 1)
          hit(t - .018, x - 14, tip + (hanging ? 4 : -3), hanging ? "drop" : "bounce", ob);
      }
      waypoint(.89, flightX(.89), hanging ? 98 : 206);
      waypoint(1, 858, 146);
    }
    switch (index) {
      case 0:
        floorRoute(false);
        break;
      case 1:
        floorRoute(true);
        break;
      case 2: {
        const n = 1 + d;
        waypoint(0, 62, 161);
        waypoint(.12, 168, 139);
        for (let i = 0; i < n; i++) {
          const t = passTime(i, n, .31, .80), x = flightX(t), y = 138 + (i % 2 ? 34 : -10);
          const o = add("shutter", x, y, { pass: t, span: 48 - d * 3 });
          waypoint(t - .105, x - 81, y + 12);
          waypoint(t - .055, x - 76, y - 1);
          waypoint(t, x, y);
          waypoint(t + .045, x + 51, y - 2);
          if (i === n - 1)
            hit(t - .043, x - 17, y + 2, "brake", o);
        }
        waypoint(1, 858, 130);
        duration += .55;
        break;
      }
      case 3: {
        const n = 2 + d;
        waypoint(0, 62, 165);
        for (let i = 0; i < n; i++) {
          const t = passTime(i, n), x = flightX(t), y = i % 2 ? 178 + 4 * d : 109 - 4 * d, r = 41 - d * 2;
          const o = add("ring", x, y, { r, pass: t });
          waypoint(t, x, y);
          if (i === n - 1)
            hit(t - .01, x - 9, y + r - 4, "drop", o);
        }
        waypoint(1, 858, 135);
        break;
      }
      case 4: {
        const x = 475 + 22 * d, y = 182 - 10 * d;
        for (let i = 0; i < d; i++)
          add("bud", 242 + 105 * i, 211 - i * 17, { seed: i });
        const o = add("flower", x, y, { pass: .55, spread: 48 - 3 * d });
        waypoint(0, 62, 111);
        waypoint(.18, 220, 75);
        waypoint(.34, x - 88, 92);
        waypoint(.50, x - 7, y - 42);
        waypoint(.55, x, y - 25);
        waypoint(.60, x + 6, y - 29);
        waypoint(.74, x + 91, 76);
        waypoint(1, 858, 123);
        hit(.51, x - 24, y - 16, "pollen", o);
        break;
      }
      case 5: {
        const n = 2 + d;
        waypoint(0, 62, 151);
        for (let i = 0; i < n; i++) {
          const t = passTime(i, n), x = flightX(t), down = i % 2 === 0, tip = down ? 143 + 5 * d : 167 - 7 * d;
          const o = add("vine", x, tip, { down, seed: i + d });
          waypoint(t, x, tip + (down ? 47 : -45));
          if (i === n - 1)
            hit(t, x - 13, tip + (down ? 5 : -5), "bounce", o);
        }
        waypoint(1, 858, 145);
        break;
      }
      case 6: {
        const n = 1 + d;
        waypoint(0, 62, 177);
        for (let i = 0; i < n; i++) {
          const t = passTime(i, n, .33, .79), x = flightX(t);
          const o = add("spores", x, 251, { pass: t, seed: i, spread: 20 + d * 4 });
          waypoint(t - .12, x - 76, 202);
          waypoint(t - .07, x - 79, 206);
          waypoint(t, x, 173);
          waypoint(t + .045, x + 36, 144);
          if (i === n - 1)
            hit(t - .028, x - 15, 182, "lift", o);
        }
        waypoint(1, 858, 156);
        duration += .4;
        break;
      }
      case 8: {
        const n = 2 + d, gateX = 691;
        waypoint(0, 62, 154);
        for (let i = 0; i < n; i++) {
          const t = passTime(i, n, .22, .59), x = lerp(230, 544, i / (n - 1)), y = i % 2 ? 178 : 95;
          add("rune", x, y, { pass: t, last: i === n - 1 });
          waypoint(t, x, y);
        }
        const o = add("grille", gateX, 18, { pass: .76 });
        waypoint(.70, 622, 145);
        waypoint(.78, gateX, 154);
        waypoint(1, 858, 137);
        hit(.778, gateX - 19, 155, "brake", o);
        break;
      }
      case 9: {
        const n = 2 + d;
        waypoint(0, 62, 162);
        for (let i = 0; i < n; i++) {
          const t = passTime(i, n, .31, .75), x = flightX(t), low = i % 2 === 0, r = 48 + 4 * d, y = low ? 203 : 94;
          const o = add("gear", x, y, { r, low, seed: i });
          waypoint(t, x, y + (low ? -1 : 1) * (r + 32));
          if (i === n - 1)
            hit(t, x - 13, y + (low ? -1 : 1) * (r + 3), "sparks", o);
        }
        waypoint(1, 858, 151);
        break;
      }
      case 10: {
        const n = 1 + d;
        waypoint(0, 62, 174);
        for (let i = 0; i < n; i++) {
          const t = passTime(i, n, .32, .80), x = flightX(t), w = 43 + d * 3;
          const o = add("press", x, 0, { pass: t, w });
          waypoint(t - .105, x - 74, 187);
          waypoint(t - .058, x - 74, 183);
          waypoint(t, x, 177);
          waypoint(t + .05, x + 48, 152);
          if (i === n - 1)
            hit(t - .03, x - w / 2 - 9, 173, "sparks", o);
        }
        waypoint(1, 858, 135);
        duration += .45;
        break;
      }
      case 11: {
        const x = 422 + 16 * d, top = 131 - 14 * d;
        const o = add("barrier", x + 88, top, { w: 31 });
        add("vent", x, 257, { pass: .53, n: 4 + d });
        waypoint(0, 62, 127);
        waypoint(.23, 268, 168);
        waypoint(.36, x - 33, 211);
        waypoint(.44, x, 218);
        waypoint(.59, x + 4, top - 46);
        waypoint(.71, x + 99, top - 50);
        waypoint(.83, 667, 148);
        waypoint(1, 858, 160);
        hit(.65, x + 60, top + 17, "drop", o);
        break;
      }
      case 13: {
        const n = 3 + d, x = 473, y = 235;
        const book = add("book", x, y, { pass: .50, n });
        waypoint(0, 62, 149);
        waypoint(.19, 239, 192);
        waypoint(.34, 341, 199);
        waypoint(.46, 358, 136);
        waypoint(.56, 432, 66 - d * 4);
        waypoint(.64, 519, 63 - d * 4);
        waypoint(.78, 607, 156);
        waypoint(1, 858, 138);
        hit(.53, x - 40, 142, "flutter", book);
        break;
      }
      case 14: {
        const x = 460 + d * 18, y = 151, r = 83 + 8 * d, upper = d !== 1;
        const o = add("island", x, y, { w: r, h: 44 + 5 * d, seed: 1 });
        const lane = upper ? 71 - d * 3 : 231;
        for (const [i, dx] of [-98, 0, 98].entries())
          add("beacon", x + dx, lane, { pass: .38 + i * .12 });
        waypoint(0, 62, 156);
        waypoint(.23, 255, 158);
        waypoint(.38, x - 105, lane + 3);
        waypoint(.51, x, lane);
        waypoint(.66, x + 110, lane + 3);
        waypoint(.81, 697, 157);
        waypoint(1, 858, 137);
        hit(.44, x - r + 4, y - 15, "turn", o);
        break;
      }
      case 15: {
        const bx = 370 + 15 * d, by = 199 - 8 * d, gx = 645;
        add("beacon", bx, by, { pass: .50, big: true, onlySuccess: true });
        const o = add("bridge", gx, 224, { pass: .66 });
        waypoint(0, 62, 136);
        waypoint(.23, bx + 30, 104);
        waypoint(.32, bx + 96, 110);
        waypoint(.40, bx + 61, 157);
        waypoint(.50, bx, by);
        waypoint(.55, bx + 8, by + 3);
        waypoint(.68, gx - 56, 160);
        waypoint(.77, gx + 6, 133);
        waypoint(1, 858, 129);
        hit(.748, gx - 22, 149, "turn", o);
        duration += .5;
        break;
      }
    }
    // Errors branch before contact, then recoil according to the particular obstacle.
    const [t, x, y] = impact;
    const fail = route.filter(k => k[0] < t - .13);
    if (index === 15) {
      fail.splice(1);
      fail.push([.33, 435, 118], [.54, 520, 134]);
    }
    if (index === 8) {
      for (let j = fail.length - 1; j >= 0; j--)
        if (fail[j][0] >= .58)
          fail.splice(j, 1);
    }
    const recoil = {
      bounce: [-39, -29, -101, 24], drop: [-23, 45, -96, 30], brake: [-34, -4, -104, -18],
      pollen: [-25, -32, -98, -49], lift: [-10, -65, -92, -40], sparks: [-39, 15, -97, 40],
      flutter: [-15, 38, -80, 24], turn: [-31, -12, -126, -38]
    }[retreat];
    fail.push(impact, [t + .055, x + recoil[0], clamp(y + recoil[1], 43, 239)], [Math.min(.95, t + .15), x + recoil[2], clamp(y + recoil[3], 50, 227)], [1, x + recoil[2] - 22, clamp(y + recoil[3] + 7, 50, 229)]);
    return { index, d, objs, route, fail, impact, targetIndex, duration };
  }

  // Shape-preserving Hermite interpolation keeps peaks, waits and reversals at their marked positions.

  function sample(keys, t) {
    if (typeof keys === "function")
      return keys(clamp(t));
    let j = 0;
    while (j < keys.length - 2 && t > keys[j + 1][0])
      j++;
    const a = keys[j], b = keys[j + 1], dt = b[0] - a[0], u = clamp((t - a[0]) / dt);
    function slope(i, k) {
      if (i === 0 || i === keys.length - 1)
        return 0;
      const prev = keys[i - 1], here = keys[i], next = keys[i + 1];
      const v1 = (here[k] - prev[k]) / (here[0] - prev[0]), v2 = (next[k] - here[k]) / (next[0] - here[0]);
      return v1 * v2 <= 0 ? 0 : 2 * v1 * v2 / (v1 + v2);
    }
    return [1, 2].map(k => (2 * u ** 3 - 3 * u * u + 1) * a[k] + (u ** 3 - 2 * u * u + u) * dt * slope(j, k) +
      (-2 * u ** 3 + 3 * u * u) * b[k] + (u ** 3 - u * u) * dt * slope(j + 1, k));
  }

  function storyDescription(index, level) {
    let [title, success, error] = narratives[index];
    if (index === 7 && level > 0) {
      success = "Фонарщик заранее снижается и проходит под качающимися фонарями. За последним он плавно набирает высоту.";
      error = "Под последним фонарём мышь снижается чуть позже. Крыло задевает нижний край, мышь теряет немного высоты и выравнивает полёт.";
    }
    if (index === 12 && level > 0) {
      title = "Падающие карты";
      success = "Карты падают одна за другой. Летописец держит высоту и успевает пролететь под каждой.";
      error = "Под последней картой летописец немного запаздывает. Её край задевает крыло. Карта продолжает падать, а мышь на миг теряет высоту.";
    }
    return { title, success, error };
  }

  function makeWings(image) {
    // Pin the chest and head while the long wing flexes around the shoulder.
    const frames = [], w = image.naturalWidth, h = image.naturalHeight, joint = h * .59;
    for (let f = 0; f < 16; f++) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h + 12;
      const brush = c.getContext("2d");
      brush.imageSmoothingEnabled = false;
      const phase = (1 - Math.cos(TAU * f / 16)) / 2;
      for (let x = 0; x < w; x++) {
        const weight = 1 - smooth(w * .28, w * .69, x);
        const scale = 1 - .42 * phase * weight;
        const dy = Math.round(5 + joint * (1 - scale) + phase * weight * 7);
        brush.drawImage(image, x, 0, 1, h, x, dy, 1, Math.round(h * scale));
      }
      frames.push(c);
    }
    return frames;
  }

  // The basename identifies the exercise across all three variants, regardless of tab order.
  const storyForTask = new Map([
    ["t7_01_1", 0], ["t7_01_star", 1],
    ["t7_02_1", 2], ["t7_02_star", 3],
    ["t7_03_1", 4], ["t7_03_2", 5], ["t7_03_star", 6],
    ["t7_04_1", 7], ["t7_04_star", 8],
    ["t7_05_1", 9], ["t7_05_2", 10], ["t7_05_star", 11],
    ["t7_06_1", 12], ["t7_06_star", 13],
    ["t7_07_1", 14], ["t7_07_star", 15]
  ]);
  const propsBySection = [
    ["quartz", "tooth"], ["shutter"], ["flower", "mushrooms"], ["lamp"],
    ["cog", "shoe", "vent"], ["scroll", "book"], ["island"]
  ];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const artwork = new Map();

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Не удалось загрузить " + src));
      image.src = src;
    });
  }

  // Share the backdrop, obstacle sprites and wing frames between checkers on the same page.

  function loadSection(s) {
    if (!artwork.has(s)) {
      const names = propsBySection[s];
      const request = Promise.all([
        loadImage("flight/room-" + (s + 1) + ".webp"),
        loadImage("flight/bat-" + (s + 1) + ".webp").then(makeWings),
        ...names.map(name => loadImage("flight/props/" + name + ".webp"))
      ]).then(([room, wings, ...images]) => ({
        room, wings, textures: Object.fromEntries(names.map((name, i) => [name, images[i]]))
      })).catch(error => {
        artwork.delete(s);
        throw error;
      });
      artwork.set(s, request);
    }
    return artwork.get(s);
  }

  function makePainter(field, story, s, art) {
    const g = field.getContext("2d", { alpha: false });
    if (!g)
      throw new Error("Графический контекст недоступен");
    const textures = art.textures;
    function polygon(points, fill, edge, width = 1.6) {
      g.beginPath();
      points.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v));
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      if (edge) {
        g.strokeStyle = edge;
        g.lineWidth = width;
        g.stroke();
      }
    }
    function line(points, col, w = 2) { g.beginPath(); points.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
    function oval(x, y, rx, ry, col, edge, w = 1.5) {
      if (rx <= 0 || ry <= 0)
        return;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, TAU);
      g.fillStyle = col;
      g.fill();
      if (edge) {
        g.strokeStyle = edge;
        g.lineWidth = w;
        g.stroke();
      }
    }
    function bar(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    function shine(x, y, r, col) { g.save(); g.fillStyle = col; g.globalAlpha *= .13; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
    function lanternGlow(x, y, r) {
      const light = g.createRadialGradient(x, y, 0, x, y, r);
      light.addColorStop(0, "rgba(255,209,111,.34)");
      light.addColorStop(.4, "rgba(255,187,78,.15)");
      light.addColorStop(1, "rgba(255,182,68,0)");
      bar(x - r, y - r, 2 * r, 2 * r, light);
    }
    function rivet(x, y, r = 2) { oval(x, y, r, r, "#e0ab71", "#593c43", 1); bar(x - r * .5, y - r * .6, r, r * .5, "#f8d69e"); }
    function star(x, y, r, col) { polygon([[x, y - r], [x + r * .23, y - r * .23], [x + r, y], [x + r * .23, y + r * .24], [x, y + r], [x - r * .24, y + r * .23], [x - r, y], [x - r * .24, y - r * .22]], col); }
    function stamp(id, x, y, dimension, ax = .5, ay = .5, byHeight = false) {
      const image = textures[id], scale = dimension / (byHeight ? image.naturalHeight : image.naturalWidth);
      const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
      g.drawImage(image, x - w * ax, y - h * ay, w, h);
    }
    function quartz(x, y, down) {
      const h = down ? y + 7 : H - y + 7;
      stamp(down ? "tooth" : "quartz", x, y, h, .5, down ? 1 : 0, true);
    }
    function leaf(x, y, l, a, fill) { g.save(); g.translate(x, y); g.rotate(a); polygon([[0, 0], [l * .25, -l * .20], [l * .65, -l * .17], [l, 0], [l * .57, l * .12], [l * .2, l * .09]], fill, "#24483d", 1.3); line([[1, 0], [l * .76, -1]], "#9aa75f", 1); g.restore(); }
    function stalk(x, y, seed = 0) {
      const pts = Array.from({ length: 13 }, (_, i) => [x + Math.sin(i * .48 + seed) * 7 * i / 12, y + (H - y) * i / 12]);
      line(pts, "#1b413b", 8);
      line(pts, "#6b944d", 3);
      leaf(x + 3, y + (H - y) * .65, 26, -.46, "#538d55");
      leaf(x, y + (H - y) * .41, 26, 3.55, "#68a25a");
    }
    function bud(x, y, t) {
      stalk(x, y);
      g.save();
      g.translate(x, y);
      g.rotate(.15 * Math.sin(t * 7 + x));
      oval(0, -2, 10, 15, "#c96b82", "#583955", 2);
      polygon([[-11, 3], [0, -19], [1, 8]], "#eea084");
      leaf(-2, 9, 15, 3.7, "#79aa5a");
      g.restore();
    }
    function crystalShutter(x, y, gap, down) {
      const edge = y + (down ? -1 : 1) * gap;
      g.save();
      g.translate(x, edge);
      if (down)
        g.scale(1, -1);
      stamp("shutter", 0, 0, 66, .5, 0);
      g.restore();
    }
    function drawObject(o, world, t, bad, front = false) {
      const { x, y, type } = o, selected = bad && world.objs[world.targetIndex] === o, d = world.d;
      const phase = TAU * t;
      if (front && type !== "ring")
        return;
      switch (type) {
        case "crystal":
          quartz(x, y, false);
          break;
        case "tooth":
          quartz(x, y, true);
          break;
        case "shutter": {
          const open = selected ? 0 : pulse(t, o.pass - .09, o.pass - .027, o.pass + .035, o.pass + .105);
          for (const down of [true, false])
            crystalShutter(x, y, 5 + o.span * open, down);
          break;
        }
        case "ring": {
          const rx = 14, ry = o.r, from = front ? -PI / 2 : PI / 2, to = from + PI;
          g.beginPath();
          g.ellipse(x, y, rx, ry, 0, from, to);
          g.strokeStyle = front ? "#a57bb8" : "#5c497b";
          g.lineWidth = 8;
          g.stroke();
          g.beginPath();
          g.ellipse(x - 1, y - 1, rx, ry, 0, from, to);
          g.strokeStyle = front ? "#efb8fd" : "#bb93d2";
          g.lineWidth = 2;
          g.stroke();
          for (const a of [from, from + PI / 2, to]) {
            const xx = x + rx * Math.cos(a), yy = y + ry * Math.sin(a);
            polygon([[xx, yy - 5], [xx + 4, yy], [xx, yy + 5], [xx - 4, yy]], "#f7dcff", "#a276be", 1);
          }
          break;
        }
        case "bud":
          bud(x, y, t);
          break;
        case "flower": {
          stalk(x, y + 15);
          const opening = selected ? 1 - smooth(.40, .51, t) : pulse(t, .32, .49, .59, .78);
          const art = textures.flower, pw = art.width, ph = art.height, w = 107, h = w * ph / pw;
          for (const side of [0, 1]) {
            g.save();
            g.translate(x, y + 10);
            g.rotate((side ? -1 : 1) * (1 - opening) * .65);
            g.drawImage(art, side * pw / 2, 0, pw / 2, ph, (side - 1) * w / 2, -h * .64, w / 2, h);
            g.restore();
          }
          if (t < .55 || bad) {
            shine(x, y - 15, 13, "#ffcf6e");
            oval(x, y - 15, 5, 7, "#ffc559", "#ffe899", 1.4);
          }
          break;
        }
        case "vine": {
          const dir = o.down ? -1 : 1, reach = o.down ? y : H - y;
          const pts = [];
          for (let i = 0; i <= 20; i++) {
            const k = i / 20;
            pts.push([x + Math.sin(k * 9 + phase * 1.35 + o.seed) * 8 * (1 - k), y + dir * reach * k]);
          }
          line(pts, "#183c3a", 11);
          line(pts, "#55945b", 6);
          line(pts.map(([xx, yy]) => [xx - 2, yy]), "#a0bc66", 1.4);
          pts.filter((_, i) => i % 3 === 1).forEach(([xx, yy], i) => { const a = i % 2 ? 1 : -1; polygon([[xx, yy], [xx + 13 * a, yy + dir * 5], [xx, yy + dir * 10]], "#d89678", "#355240", 1); });
          break;
        }
        case "spores": {
          const base = selected ? 1 : 1 - pulse(t, o.pass - .065, o.pass - .019, o.pass + .027, o.pass + .095);
          stamp("mushrooms", x, y + 25, 70, .5, .75);
          for (let i = 0; i < 23; i++) {
            const u = (t * 2.7 + i * .193) % 1, yy = y - 4 - u * 106 * base, xx = x + Math.sin(u * 7 + i) * o.spread * (.2 + u);
            g.save();
            g.globalAlpha = base * (1 - u) * .78;
            oval(xx, yy, 2 + u * 5, 2 + u * 3, "#dec172");
            g.restore();
          }
          break;
        }
        case "lantern": {
          const { x: ex, y: ey, tilt } = lanternPose(o, t);
          bar(x - 12, 0, 24, y + 3, "#3d4d62");
          rivet(x, y, 4);
          line([[x, y], [ex, ey]], "#282636", 5);
          line([[x - 1, y], [ex - 1, ey]], "#ae947c", 1.7);
          for (let i = 1; i < 9; i++)
            oval(lerp(x, ex, i / 10), lerp(y, ey, i / 10), 2, 3, "#73695d", "#b99b71", .8);
          g.save();
          g.translate(ex, ey);
          g.rotate(tilt);
          lanternGlow(0, 19, 43);
          stamp("lamp", 0, -4, 43, .5, 0, true);
          g.restore();
          break;
        }
        case "rune":
        case "beacon": {
          const lit = t >= o.pass && !(bad && (o.last || o.onlySuccess));
          const r = o.big ? 16 : type === "rune" ? 12 : 7;
          if (lit)
            shine(x, y, r * 2.4, "#ffe09a");
          polygon([[x, y - r], [x + r * .8, y], [x, y + r], [x - r * .8, y]], lit ? "#e8c97e" : "#365563", lit ? "#ffedaa" : "#88a4a0", 2);
          if (lit)
            star(x, y, r * .54, "#fff4c3");
          else
            line([[x - 2, y + 4], [x + 3, y - 4]], "#a8b7a3", 1.4);
          break;
        }
        case "grille": {
          const open = bad ? 0 : smooth(.60, .71, t), baseY = lerp(240, 43, open);
          bar(x - 30, 0, 60, 29, "#546573");
          for (let j = 0; j < 5; j++) {
            const xx = x - 22 + j * 11;
            line([[xx, 21], [xx, baseY]], "#29313e", 5);
            line([[xx - 1, 21], [xx - 1, baseY]], "#95a4a3", 1.8);
            polygon([[xx - 4, baseY - 3], [xx, baseY + 8], [xx + 4, baseY - 3]], "#a4ab9c", "#404750", 1);
          }
          bar(x - 25, baseY - 25, 50, 5, "#7e7973");
          break;
        }
        case "gear": {
          const support = o.low ? H : 0;
          bar(x - 8, Math.min(y, support), 16, Math.abs(support - y), "#58545a");
          line([[x - 5, support], [x - 5, y]], "#a48065", 2);
          g.save();
          g.translate(x, y);
          g.rotate(phase * (o.low ? 1 : -1) * (1 + d * .18) + o.seed);
          stamp("cog", 0, 0, 2 * o.r);
          g.restore();
          break;
        }
        case "press": {
          const lift = selected ? 0 : pulse(t, o.pass - .083, o.pass - .036, o.pass + .051, o.pass + .12), yy = lerp(207, 96, lift);
          bar(x - o.w * .62, 0, o.w * 1.24, 29, "#4b4449");
          bar(x - o.w * .45, 8, o.w * .9, 58, "#745647");
          bar(x - 11, 48, 22, yy - 48, "#767879");
          bar(x - 9, 48, 5, yy - 48, "#c2af8f");
          for (let i = 0; i < 4; i++)
            bar(x - 15, 46 + i * 9, 30, 4, "#534a4b");
          stamp("shoe", x, yy + 4, o.w + 14, .5, 1);
          bar(x - o.w * .58, 246, o.w * 1.16, 12, "#996c49");
          bar(x - o.w * .5, 258, o.w, 44, "#54454b");
          break;
        }
        case "vent": {
          const active = bad ? .43 : 1;
          for (let j = -2; j <= 2; j++) {
            g.save();
            g.globalAlpha = .18 + .2 * pulse(t, .30, .45, .65, .78);
            g.setLineDash([6, 7]);
            g.lineDashOffset = t * 90;
            line(Array.from({ length: 14 }, (_, i) => [x + j * 8 + Math.sin(i * .7 + t * 16 + j) * 4, y - i * 11 * active]), "#9ce6de", 1.8);
            g.restore();
          }
          stamp("vent", x, y + 6, 91, .5, .15);
          oval(x, y + 2, 31, 9, "#33444d", "#bf9367", 3);
          for (let i = 0; i < o.n; i++) {
            const a = i * TAU / o.n + t * 24;
            polygon([[x, y], [x + 31 * Math.cos(a), y + 7 * Math.sin(a)], [x + 27 * Math.cos(a + .48), y + 7 * Math.sin(a + .48)]], "#a4a597");
          }
          rivet(x, y, 3);
          break;
        }
        case "barrier": {
          polygon([[x - o.w / 2, H], [x - o.w / 2, y + 5], [x - 6, y], [x + o.w / 2, y], [x + o.w / 2, H]], "#54616b", "#323549", 2);
          bar(x - 10, y + 3, 9, H - y, "#89908a");
          for (let yy = y + 9; yy < H; yy += 21)
            rivet(x + 8, yy);
          break;
        }
        case "scroll": {
          const pose = mapPose(o, t);
          g.save();
          g.translate(pose.x, pose.y);
          g.rotate(pose.tilt);
          stamp("scroll", 0, 0, 60, .5, 1);
          g.restore();
          break;
        }
        case "book": {
          const wave = pulse(t, .15, .41, .69, .90);
          for (let j = 0; j < o.n; j++) {
            const a = lerp(-1.16, 1.05, j / (o.n - 1)) + .09 * Math.sin(t * 15 + j);
            const len = (45 + Math.sin(PI * j / (o.n - 1)) * 52) * wave + 23;
            g.save();
            g.translate(x, y - 8);
            g.rotate(a);
            polygon([[0, 0], [-10, -len * .55], [-14, -len], [4, -len - 7], [10, -len * .58], [0, 0]], j % 2 ? "#dcc293" : "#eee0b1", "#8d7387", 1.4);
            line([[-7, -len * .55], [-7, -len * .88]], "#ac9791", 1);
            g.restore();
          }
          bar(x - 47, y + 12, 94, H - y - 11, "#4c4057");
          stamp("book", x, y + 12, 134, .5, .77);
          break;
        }
        case "island": {
          stamp("island", x, y, o.w * 2);
          break;
        }
        case "bridge": {
          const a = bad ? -PI * .5 : lerp(-PI * .50, -.08, smooth(.52, .67, t));
          for (const v of [-1, 1]) {
            bar(x - 10 + v * 5, y + 5, 10, H - y, "#55626a");
          }
          g.save();
          g.translate(x, y);
          g.rotate(a);
          polygon([[0, -6], [106, -6], [110, 0], [107, 6], [0, 6]], "#b08b60", "#56464a", 2);
          for (let i = 9; i < 106; i += 12) {
            line([[i, -5], [i + 1, 5]], "#675650", 1.6);
            rivet(i - 3, 0, 1.3);
          }
          g.restore();
          oval(x, y, 8, 8, "#a19066", "#3b454d", 2);
          break;
        }
      }
    }
    function contactFX(x, y, elapsed) {
      if (elapsed < 0 || elapsed > .18)
        return;
      const f = clamp(elapsed / .18), col = "#ffcf90";
      g.save();
      g.globalAlpha = 1 - f;
      for (let i = 0; i < 8; i++) {
        const a = TAU * i / 8 + .15, xx = x + Math.cos(a) * (5 + f * (18 + i % 3 * 4)), yy = y + Math.sin(a) * (5 + f * 20) + 7 * f * f;
        line([[xx, yy], [xx + 4 * Math.cos(a), yy + 4 * Math.sin(a)]], col, 2);
      }
      g.restore();
    }
    return function paint(t, bad) {
      const path = bad ? story.fail : story.route;
      const [x, y] = sample(path, t), prior = sample(path, Math.max(0, t - .004)), after = sample(path, Math.min(1, t + .004));
      const dx = after[0] - prior[0], dy = after[1] - prior[1];
      const scale = Math.max(field.height / H, field.width / W);
      const visibleWidth = field.width / scale, visibleHeight = field.height / scale;
      const cam = clamp(x - visibleWidth * .41, 0, W - visibleWidth);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = "#101b28";
      g.fillRect(0, 0, field.width, field.height);
      g.setTransform(scale, 0, 0, scale, -cam * scale, (visibleHeight - H) * scale / 2);
      g.lineJoin = "round";
      g.lineCap = "round";
      const bg = art.room, cover = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
      const iw = bg.naturalWidth * cover, ih = bg.naturalHeight * cover;
      g.imageSmoothingEnabled = true;
      g.drawImage(bg, (W - iw) / 2, (H - ih) / 2, iw, ih);
      for (let i = 0; i < 14; i++) {
        const xx = (i * 167 + s * 59 + (reduced.matches ? 0 : t * 13)) % W, yy = 52 + ((i * 37 + s * 23) % 160) + Math.sin(t * 5 + i) * 2;
        g.save();
        g.globalAlpha = .22 + .14 * Math.cos(i + t * 9);
        bar(xx, yy, 1.3, 1.3, "#ffe7b0");
        g.restore();
      }
      story.objs.forEach(o => drawObject(o, story, t, bad));
      const beat = story.duration * (s === 0 ? 2.45 : s === 4 ? 2.2 : 2.65);
      const frame = Math.floor((t * beat * 16) % 16);
      const b = art.wings[frame], bodyW = 57, bodyH = bodyW * b.height / b.width;
      // Turn into a return leg. A short recoil is flown backward while still facing the obstacle.
      const reverse = !bad && story.index === 15 && dx < -.18;
      const slope = Math.atan2(dy, Math.max(.7, Math.abs(dx)));
      const tilt = story.grazing ? clamp(slope * .38, -.31, .33) : clamp(slope * .55, -.56, .60);
      g.save();
      g.translate(x, y + Math.sin(t * beat * TAU) * 1.25);
      if (reverse)
        g.scale(-1, 1);
      g.rotate(tilt);
      if (story.index === 7)
        lanternGlow(11, 10, 38);
      else if (s === 3) {
        shine(0, 5, 39, "#ffd77e");
        shine(3, 8, 24, "#ffcf6a");
      }
      g.imageSmoothingEnabled = true;
      g.drawImage(b, -bodyW * .67, -bodyH * .56, bodyW, bodyH);
      if (story.index === 4 && !bad && t > .55) {
        star(4, bodyH * .30, 4.5, "#ffd567");
      }
      g.restore();
      story.objs.forEach(o => drawObject(o, story, t, bad, true));
      if (bad) {
        const [when, ix, iy] = story.impact;
        if (story.grazing) {
          const seconds = (t - when) * story.duration;
          if (seconds >= 0 && seconds < .25) {
            const f = seconds / .25;
            g.save();
            g.globalAlpha = (1 - f) * .94;
            for (const [vx, vy] of [[-13, -8], [2, -16], [11, -4]]) {
              const qx = ix + vx * f, qy = iy + vy * f + 7 * f * f;
              line([[qx, qy], [qx + vx * .25, qy + vy * .25]], "#ffe6a5", 1.9);
            }
            g.restore();
          }
        }
        else
          contactFX(ix + 10, iy, t - when);
      }
    };
  }

  function attach(field, file) {
    const match = /^(t7_(\d\d)_(?:\d+|star))_(basic|medium|advanced)\.py$/.exec(file);
    if (!match || !storyForTask.has(match[1]))
      return null;
    const s = Number(match[2]) - 1;
    const level = { basic: 0, medium: 1, advanced: 2 }[match[3]];
    const index = storyForTask.get(match[1]);
    const story = buildScene(index, level);
    const description = storyDescription(index, level);
    let outcome = "ready";
    let time = 0;
    let frame = 0;
    let previous = null;
    let enabled = false;
    let visible = !("IntersectionObserver" in window);
    let loading = false;
    let imageFailed = false;
    let paint = null;
    function stopClock() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    }
    function isResult() {
      return outcome === "pass" || outcome === "retry";
    }
    function still() {
      if (outcome === "saved")
        return 1;
      if (!isResult())
        return 0;
      if (outcome === "retry")
        return story.impact[0];
      if (story.grazing)
        return story.objs[story.targetIndex].pass + 0.025;
      return story.impact[0];
    }
    function tick(stamp) {
      frame = 0;
      if (!enabled || !visible || document.hidden) {
        previous = null;
        return;
      }
      if (previous !== null)
        time = Math.min(1, time + Math.min(stamp - previous, 85) / (1000 * story.duration));
      previous = stamp;
      paint(time, outcome === "retry");
      if (time < 1)
        frame = requestAnimationFrame(tick);
    }
    function refresh() {
      if (!enabled || !visible || document.hidden) {
        stopClock();
        return;
      }
      const rect = field.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        stopClock();
        return;
      }
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * scale));
      const h = Math.max(1, Math.round(rect.height * scale));
      if (field.width !== w || field.height !== h) {
        field.width = w;
        field.height = h;
      }
      if (!paint) {
        if (!loading && !imageFailed) {
          loading = true;
          loadSection(s).then(art => {
            paint = makePainter(field, story, s, art);
            field.style.visibility = "";
            loading = false;
            refresh();
          }).catch(() => {
            loading = false;
            imageFailed = true;
            field.style.visibility = "hidden";
          });
        }
        return;
      }
      if (reduced.matches && isResult()) {
        stopClock();
        time = still();
      }
      paint(time, outcome === "retry");
      if (isResult() && !reduced.matches && time < 1 && !frame)
        frame = requestAnimationFrame(tick);
    }
    function show(next) {
      stopClock();
      outcome = next;
      imageFailed = false;
      time = isResult() && !reduced.matches ? 0 : still();
      refresh();
    }
    // Wait for the student to scroll past the test report. Hidden variants never run a clock.
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        refresh();
      }, { threshold: [0, 0.25] });
      observer.observe(field);
    }
    if ("ResizeObserver" in window)
      new ResizeObserver(refresh).observe(field);
    else
      window.addEventListener("resize", refresh);
    document.addEventListener("visibilitychange", refresh);
    reduced.addEventListener("change", refresh);
    return {
      ...description, show,
      resume() { if (!enabled) {
        enabled = true;
        imageFailed = false;
        refresh();
      } },
      stop() { enabled = false; stopClock(); }
    };
  }
  window.Practice7Flight = { attach };
})();
