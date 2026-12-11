/* Практика 8. Поля ДНК, сценарии проверки и ручная укладка фигур. */
(function () {
  "use strict";

  const COLS = 8, ROWS = 11, DNA = 'ACGT';
  const outlines = {
      elbow: [[0, 0], [0, 1], [1, 1], [2, 1]], hook: [[2, 0], [0, 1], [1, 1], [2, 1]],
      fork: [[1, 0], [0, 1], [1, 1], [2, 1]], stair: [[1, 0], [2, 0], [0, 1], [1, 1]],
      step: [[0, 0], [1, 0], [1, 1], [2, 1]], bar: [[0, 0], [1, 0], [2, 0], [3, 0]],
      box: [[0, 0], [1, 0], [0, 1], [1, 1]]
  };
  const typeNames = { elbow: 'Угол', hook: 'Обратный угол', fork: 'Тройник', stair: 'Ступень', step: 'Обратная ступень', bar: 'Полоса', box: 'Квадрат' };
  const forms = {};
  for (const [shape, initial] of Object.entries(outlines)) {
      forms[shape] = [];
      let points = initial;
      for (let n = 0; n < 4; n++) {
          const w = 1 + Math.max(...points.map(p => p[0])), h = 1 + Math.max(...points.map(p => p[1]));
          forms[shape].push({ points, w, h });
          points = points.map(([x, y]) => [h - 1 - y, x]);
      }
  }
  function emptyGrid() { return Array.from({ length: ROWS }, () => Array(COLS).fill(null)); }
  function copyGrid(board) { return board.map(row => row.slice()); }
  function collides(board, p, x, y, r) {
      return forms[p.shape][r].points.some(([dx, dy]) => {
          const col = x + dx, row = y + dy;
          return col < 0 || col >= COLS || row >= ROWS || (row >= 0 && !!board[row][col]);
      });
  }
  function landing(board, p, x, r, from = 0) { if (collides(board, p, x, from, r))
      return null; let y = from; while (!collides(board, p, x, y + 1, r))
      y++; return y; }
  function stampShape(board, p, pose) {
      const out = copyGrid(board);
      forms[p.shape][pose.r].points.forEach(([dx, dy], i) => {
          const y = pose.y + dy, x = pose.x + dx;
          if (y < 0 || out[y][x])
              throw Error('Недопустимая посадка');
          out[y][x] = { id: p.id, shape: p.shape, ink: p.ink, base: p.bases[i], i };
      });
      return out;
  }
  function cleared(board, indices) { const set = new Set(indices); return [...Array.from({ length: set.size }, () => Array(COLS).fill(null)), ...board.filter((_, y) => !set.has(y)).map(r => r.slice())]; }
  function letters(row) { return row.map(c => c ? c.base : '·').join(''); }
  function motifMatches(word, pattern) {
      const re = new RegExp(pattern, 'gy'), matches = [];
      for (let i = 0; i < word.length; i++) {
          re.lastIndex = i;
          const m = re.exec(word);
          if (m && m[0].length)
              matches.push({ at: i, len: m[0].length, word: m[0] });
      }
      return matches;
  }
  function scanBoard(board, pattern) {
      const hits = [], muted = [];
      board.forEach((row, y) => { if (row.every(Boolean)) {
          const matches = motifMatches(letters(row), pattern);
          if (matches.length)
              hits.push({ y, matches, word: letters(row) });
          else
              muted.push(y);
      } });
      return { hits, muted };
  }
  function seeded(seed) { let n = seed >>> 0; return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; }
  function spawnPose(p) { return { x: Math.floor((COLS - forms[p.shape][0].w) / 2), y: 0, r: 0 }; }
  function turnPose(board, p, old, dir) {
      const r = (old.r + dir + 4) % 4, a = forms[p.shape][old.r], b = forms[p.shape][r];
      const bx = old.x + Math.floor((a.w - b.w) / 2), by = old.y + Math.floor((a.h - b.h) / 2);
      for (const [dx, dy] of [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
          const x = bx + dx, y = by + dy;
          if (y >= 0 && !collides(board, p, x, y, r))
              return { x, y, r };
      }
      return null;
  }
  function fromPrelude(pre) {
      let b = emptyGrid();
      for (const p of pre) {
          const y = landing(b, p, p.x, p.r);
          if (y === null)
              throw Error('Переполнение начального поля');
          b = stampShape(b, p, { x: p.x, y, r: p.r });
      }
      return b;
  }
  function randomPiece(id, rand) {
      const types = Object.keys(forms);
      return { id, shape: types[Math.floor(rand() * types.length)], ink: id % 8, bases: Array.from({ length: 4 }, () => DNA[Math.floor(rand() * 4)]).join('') };
  }
  const motifs = {
      ta: ['TA', 'TA', 'Позиция мотива', 'Найдите соседние T и A. Позиции в цепочке считаются слева с единицы.'],
      early: ['TTA|ACA', 'TTA', 'Два мотива', 'Шаблон принимает TTA или ACA. Первым считается совпадение с меньшей позицией.'],
      ata: ['ATATA', 'ATATA', 'Перекрытие ATA', 'В ATATA два вхождения ATA. Их начала разделяют две позиции, а средняя A общая.'],
      tta: ['TTA', 'TTA', 'Участок TTA', 'Три буквы TTA выделяют непрерывный участок цепочки.'],
      atat: ['ATAT', 'ATAT', 'Повтор AT', 'ATAT — две копии пары AT подряд.'],
      start: ['ATG', 'ATG', 'Стартовый триплет', 'ATG может служить старт-кодоном, когда последовательность читается в этой рамке.'],
      pair: ['[AG][CT]', 'AT', 'Пара оснований', 'Первая буква — A или G, вторая — C или T.'],
      gct: ['GC[ACGT]', 'GCT', 'Кодон аланина', 'В стандартном генетическом коде триплеты GC с любой третьей буквой кодируют аланин.'],
      trio: ['A[CT]G', 'ATG', 'Класс в середине', 'Между A и G допустима одна буква — C или T.'],
      gatc: ['GATC', 'GATC', 'Мотив GATC', 'Здесь проверяется точный порядок четырёх оснований.'],
      end: ['ACG$', 'ACG', 'Якорь конца', 'ACG совпадает только у правого края полной строки.'],
      poly: ['A{3}$', 'AAA', 'Концевая серия A', 'Строка заканчивается тремя A подряд. Более ранняя серия не закроет ряд.'],
      run: ['G{3}', 'GGG', 'Серия G', 'Три G образуют непрерывную серию.'],
      sections: ['A{2}G{2}', 'AAGG', 'Две серии', 'У шаблона два участка подряд — пара A и пара G.'],
      head: ['^GC', 'GC', 'Якорь начала', 'G и C стоят в первых двух клетках полной строки.'],
      four: ['G{4}', 'GGGG', 'Четыре G', 'Четыре соседние G образуют серию длины четыре.'],
      alt: ['TAA|TAG|TGA', 'TAG', 'Стоп-триплет', 'TAA, TAG и TGA — стоп-кодоны стандартного генетического кода при чтении в этой рамке.'],
      ac: ['A(C|T)G', 'ACG', 'Альтернатива', 'Среднюю позицию занимает C или T. Вся группа заключена между A и G.'],
      ca: ['(CA){2}', 'CACA', 'Тандемный повтор', 'CACA — две соседние копии одного и того же мотива CA.'],
      motif2: ['(AC|GT)G', 'GTG', 'Две ветви', 'Перед заключительной G стоит один из двух блоков — AC или GT.'],
      count: ['C{3}', 'CCC', 'Длина серии', 'Три соседние клетки C считаются одной серией.'],
      field: ['G[AC]T', 'GAT', 'Граница блока', 'Блок начинается с G, заканчивается T и содержит ровно одну букву внутри.'],
      nn: ['T{2,3}G', 'TTG', 'Протяжённость', 'Перед G должно стоять две или три T подряд.'],
      clean: ['ACGT', 'ACGT', 'Порядок оснований', 'В прочитанном фрагменте соседствуют все четыре буквы в порядке A, C, G, T.'],
      mask: ['T[ACGT]{2}G', 'TACG', 'Две свободные позиции', 'Внутри рамки T…G разрешены любые два основания.'],
      order: ['GCTA', 'GCTA', 'Порядок групп', 'Фрагменты GC и TA должны состыковаться именно в таком порядке.'],
      key: ['CA[GT]', 'CAG', 'Левый край мотива', 'После неизменного начала CA идёт G или T.'],
      link: ['CGT', 'CGT', 'Стык блоков', 'Три буквы соединяются в непрерывный фрагмент CGT.'],
      squeeze: ['A{3}C', 'AAAC', 'Сжатая серия', 'Три A подряд и следующая C обозначают серию и её правую границу.'],
      bound: ['C[AT]G', 'CAG', 'Границы захвата', 'Рамка C…G охватывает ровно одну внутреннюю букву.'],
      word: ['^ATG', 'ATG', 'Левая граница', 'Триплет ATG должен начинаться в первой колонке.'],
      stop: ['ATG(?:TAA|TAG|TGA)', 'ATGTAA', 'Старт и стоп', 'Два соседних триплета в одной рамке — стартовый ATG и один из стоп-кодонов.'],
      trim: ['A[CT]A', 'ACA', 'Короткий захват', 'Две внешние A ограничивают участок длиной три.'],
      inner: ['GC[AT]G', 'GCAG', 'Внутри рамки', 'Внешние части GC и G образуют рамку, внутри которой помещается одна A или T.'],
      codon: ['ATG[ACGT]{3}', 'ATGCTA', 'Две тройки', 'За стартовым ATG идут ещё три основания — один полный триплет.'],
      rec: ['G[ACGT]TC', 'GCTC', 'Позиция выбора', 'Во второй позиции допустима любая из четырёх букв.'],
      join: ['CAGT', 'CAGT', 'Склейка фрагментов', 'Когда соседние части CA и GT сходятся на поле, возникает мотив CAGT.'],
      two: ['AC|TG', 'AC', 'Два возможных совпадения', 'Для зачёта достаточно одного из двух участков — AC или TG.'],
      proto: ['C[AG]TC', 'CATC', 'Шаблон мотива', 'Между C и TC допускается одно основание из класса A или G.'],
      glyco: ['A[CG]T', 'ACT', 'Шаблон с классом', 'На игровом поле допустимы ACT и AGT. В упражнении тот же приём применяется к буквам белка.'],
      over: ['CACAC', 'CACAC', 'Два перекрытия', 'В CACAC два мотива CAC, которые делят одну клетку C.'],
      gaps: ['C[ACGT]{2}C', 'CGAC', 'Расстояние между C', 'Две фиксированные C разделены ровно двумя основаниями.'],
      iupac: ['GA[ACGT]TC', 'GAATC', 'Вырожденный мотив', 'В записи GANTC код N допускает A, C, G или T. На поле он занимает одну клетку.'],
      spans: ['T[CG]A', 'TGA', 'Отбор по мотиву', 'Подходят цепочки с фрагментом TCA или TGA.'],
      seam: ['GACG', 'GACG', 'Мотив через стык', 'Соседние части GA и CG совместно образуют мотив GACG.']
  };
  const limit = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v)), blend = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
  function scriptFor(a, failed) {
      const cfg = a.scene, pattern = motifs[cfg.goal][0], events = [];
      let time = 0, grid = fromPrelude(cfg.pre), locked = null, beforeLast = null;
      function add(ms, stage, props) { events.push({ from: time, to: time + ms, stage, grid, ...props }); time += ms; }
      cfg.turns.forEach((p, i) => {
          const last = i === cfg.turns.length - 1, goal = last && failed ? cfg.bad : p;
          let cur = spawnPose(p);
          const base = { p, index: i };
          if (collides(grid, p, cur.x, cur.y, cur.r))
              throw Error('Закрыт вход ' + a.id);
          add(i ? 240 : 440, 'arrive', { ...base, pose: cur });
          const step = (next, ms, stage, sign = 0) => { add(ms, stage, { ...base, pose: cur, next, sign }); cur = next; };
          if (!collides(grid, p, cur.x, 1, cur.r))
              step({ ...cur, y: 1 }, 240, 'move');
          const dir = goal.r === 3 ? -1 : 1, n = goal.r === 3 ? 1 : goal.r;
          for (let k = 0; k < n; k++) {
              const nxt = turnPose(grid, p, cur, dir);
              if (!nxt)
                  throw Error('Закрыт поворот ' + a.id);
              step(nxt, 320, 'turn', dir);
          }
          while (cur.x !== goal.x) {
              const nx = cur.x + Math.sign(goal.x - cur.x);
              if (collides(grid, p, nx, cur.y, cur.r))
                  throw Error('Закрыт сдвиг ' + a.id);
              step({ ...cur, x: nx }, 180, 'move');
          }
          const y = landing(grid, p, cur.x, cur.r, cur.y);
          if (y === null)
              throw Error('Нет посадки ' + a.id);
          add(205, 'aim', { ...base, pose: cur });
          step({ ...cur, y }, 420 + Math.max(0, y - cur.y) * 88, 'drop');
          if (last)
              beforeLast = grid;
          grid = stampShape(grid, p, cur);
          locked = grid;
          add(last ? 360 : 430, 'lock', { ...base, pose: null });
      });
      const expected = (() => { const p = cfg.turns.at(-1), y = landing(beforeLast, p, p.x, p.r); return letters(stampShape(beforeLast, p, { x: p.x, y, r: p.r })[cfg.y]); })();
      const word = letters(locked[cfg.y]), matches = motifMatches(word, pattern), different = [...word].flatMap((b, i) => b !== expected[i] ? [i] : []);
      const meta = { word, expected, matches, different, index: cfg.turns.length - 1, p: cfg.turns.at(-1) };
      if (!failed) {
          if (word.includes('·') || !matches.length)
              throw Error('Неверный эталон ' + a.id);
          add(1240, 'read', meta);
          add(760, 'clear', { ...meta, clear: [cfg.y] });
          grid = cleared(grid, [cfg.y]);
          add(590, 'done', meta);
      }
      else {
          if (!different.length || (!word.includes('·') && matches.length))
              throw Error('Неразличимые примеры ' + a.id);
          add(1910, 'error', meta);
      }
      return { events, duration: time, meta };
  }
  function atTime(script, t) { const ms = limit(t) * script.duration; const e = script.events.find(v => ms < v.to) || script.events.at(-1); return { ...e, k: limit((ms - e.from) / (e.to - e.from)) }; }
  function shapeMovement(p, pose, next, k, sign = 0, fall = false) {
      const a = forms[p.shape][pose.r], b = forms[p.shape][next.r], f = fall ? k * k : smooth(k);
      return { r: pose.r, cx: blend(pose.x + a.w / 2, next.x + b.w / 2, f), cy: blend(pose.y + a.h / 2, next.y + b.h / 2, f), angle: sign * f * Math.PI / 2 };
  }
  function standing(p, pose) { return shapeMovement(p, pose, pose, 0); }
  function explain(cfg, m, failed) {
      if (!failed) {
          const p = m.matches.find(v => v.at === cfg.at) || m.matches[0];
          return 'Фигуры собрали ' + m.word + '. Фрагмент ' + p.word + ' занимает клетки ' + (p.at + 1) + '–' + (p.at + p.len) + '. Полный ряд исчезает, верхние клетки опускаются.';
      }
      const holes = m.different.filter(x => m.word[x] === '·');
      if (holes.length) {
          const good = cfg.turns.at(-1), dx = cfg.bad.x - good.x;
          const why = cfg.bad.r === good.r && Math.abs(dx) === 1 ? 'Фигура встала на одну колонку ' + (dx < 0 ? 'левее. ' : 'правее. ') : 'Фигура опёрлась на соседние клетки. ';
          return why + (holes.length === 1 ? 'В позиции ' + (holes[0] + 1) + ' остался пропуск' : 'В позициях ' + holes.map(x => x + 1).join(', ') + ' остались пропуски') + '. Ряд остаётся в стопке.';
      }
      return 'Из-за другой укладки ' + m.different.map(i => 'в клетке ' + (i + 1) + ' вместо ' + m.expected[i] + ' стоит ' + m.word[i]).join(', ') + '. Ряд заполнен, но игровой мотив исчез.';
  }
  const enamel = ['#8ebadd', '#dfac91', '#a3ccaf', '#b4a1db', '#e5c779', '#7fc4c0', '#d3a6bc', '#aebe83'];
  const shapeInk = '#182832', voidInk = '#162b37', gold = '#ecdc9d', rose = '#ffad98', mint = '#b3ecc9';
  function surface(cv) {
      const r = cv.getBoundingClientRect(), w = r.width, h = r.height;
      if (!w || !h)
          return null;
      const d = Math.min(devicePixelRatio || 1, 2.25);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
          cv.width = Math.round(w * d);
          cv.height = Math.round(h * d);
      }
      const g = cv.getContext('2d');
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      return { g, w, h };
  }
  function label(g, value, x, y, px, col, align = 'center', bold = true) {
      g.font = (bold ? '700 ' : '400 ') + px + 'px "JetBrains Mono",Consolas,monospace';
      g.fillStyle = col;
      g.textAlign = align;
      g.textBaseline = 'middle';
      g.fillText(value, x, y);
  }
  function rect(g, x, y, w, h, fill, edge, lw = 1) { if (fill) {
      g.fillStyle = fill;
      g.fillRect(x, y, w, h);
  } if (edge) {
      g.lineWidth = lw;
      g.strokeStyle = edge;
      g.strokeRect(x, y, w, h);
  } }
  const geometryCache = new Map();
  function groupPaths(cells) {
      const sorted = cells.map(c => c.x + ',' + c.y).sort().join(';');
      if (geometryCache.has(sorted))
          return geometryCache.get(sorted);
      const occ = new Set(cells.map(c => c.x + ',' + c.y)), edges = new Map(), inner = new Path2D();
      const link = (x, y, nx, ny) => { const k = x + ',' + y; if (!edges.has(k))
          edges.set(k, []); edges.get(k).push([nx, ny]); };
      for (const { x, y } of cells) {
          if (!occ.has(x + ',' + (y - 1)))
              link(x, y, x + 1, y);
          if (!occ.has((x + 1) + ',' + y))
              link(x + 1, y, x + 1, y + 1);
          else {
              inner.moveTo(x + 1, y + .08);
              inner.lineTo(x + 1, y + .92);
          }
          if (!occ.has(x + ',' + (y + 1)))
              link(x + 1, y + 1, x, y + 1);
          else {
              inner.moveTo(x + .08, y + 1);
              inner.lineTo(x + .92, y + 1);
          }
          if (!occ.has((x - 1) + ',' + y))
              link(x, y + 1, x, y);
      }
      const border = new Path2D();
      while (edges.size) {
          const first = edges.keys().next().value;
          let key = first;
          const [x, y] = first.split(',').map(Number);
          border.moveTo(x, y);
          do {
              const segments = edges.get(key);
              if (!segments)
                  break;
              const [nx, ny] = segments.pop();
              if (!segments.length)
                  edges.delete(key);
              border.lineTo(nx, ny);
              key = nx + ',' + ny;
          } while (key !== first);
          border.closePath();
      }
      const result = { border, inner };
      if (geometryCache.size > 1400)
          geometryCache.clear();
      geometryCache.set(sorted, result);
      return result;
  }
  function enamelGroup(g, cells, ink, s, { ghost = false, angle = 0, active = false, alpha = 1 } = {}) {
      if (!cells.length)
          return;
      g.save();
      g.globalAlpha *= alpha;
      const { border, inner } = groupPaths(cells), face = enamel[ink % enamel.length];
      g.lineJoin = 'round';
      if (ghost) {
          g.fillStyle = '#cee5bb19';
          g.fill(border);
          g.strokeStyle = '#c9dabc';
          g.lineWidth = 1.5 / s;
          g.setLineDash([4 / s, 3 / s]);
          g.stroke(border);
          g.restore();
          return;
      }
      g.fillStyle = face;
      g.fill(border);
      g.save();
      g.clip(border);
      g.lineWidth = (active ? 5.4 : 5) / s;
      g.strokeStyle = '#152a34';
      g.stroke(border);
      g.lineWidth = (active ? 2.2 : 1.55) / s;
      g.strokeStyle = active ? '#fff5cd' : '#dceae6';
      g.stroke(border);
      g.lineWidth = .85 / s;
      g.strokeStyle = '#3048536b';
      g.stroke(inner);
      g.restore();
      for (const c of cells) {
          g.save();
          g.translate(c.x + .5, c.y + .51);
          if (angle)
              g.rotate(-angle);
          label(g, c.base, 0, 0, .49, shapeInk);
          g.restore();
      }
      g.restore();
  }
  function drawMoving(g, p, geometry, s, ghost = false) {
      const form = forms[p.shape][geometry.r], cells = form.points.map(([x, y], i) => ({ x, y, base: p.bases[i] }));
      g.save();
      g.translate(geometry.cx, geometry.cy);
      g.rotate(geometry.angle || 0);
      g.translate(-form.w / 2, -form.h / 2);
      enamelGroup(g, cells, p.ink, s, { ghost, angle: geometry.angle || 0, active: true });
      g.restore();
  }
  function pictureSmall(cv, p, r = 0) {
      const sur = surface(cv);
      if (!sur)
          return;
      const { g, w, h } = sur;
      if (!p)
          return;
      const f = forms[p.shape][r], s = Math.min((w - 10) / f.w, (h - 7) / f.h, 23);
      g.save();
      g.translate((w - s * f.w) / 2, (h - s * f.h) / 2);
      g.scale(s, s);
      enamelGroup(g, f.points.map(([x, y], i) => ({ x, y, base: p.bases[i] })), p.ink, s);
      g.restore();
  }
  function gridGroups(g, board, s, wipe, clear) {
      const map = new Map(), fade = limit(wipe / .50), shift = smooth(limit((wipe - .45) / .55)), set = new Set(clear);
      board.forEach((row, y) => row.forEach((c, x) => {
          if (!c)
              return;
          const removed = set.has(y), offset = removed ? 0 : clear.filter(v => v > y).length * shift;
          const alpha = removed ? 1 - fade : 1;
          if (alpha < .005)
              return;
          const key = c.id + '/' + offset + '/' + alpha;
          if (!map.has(key))
              map.set(key, { cells: [], ink: c.ink, offset, alpha });
          map.get(key).cells.push({ x, y, base: c.base });
      }));
      for (const z of map.values()) {
          g.save();
          g.translate(0, z.offset);
          enamelGroup(g, z.cells, z.ink, s, { alpha: z.alpha });
          g.restore();
      }
  }
  function readCells(target, word, marked, bad, failed = false) {
      const signature = JSON.stringify([word, marked, bad, failed]);
      if (target.dataset.sig === signature)
          return;
      target.dataset.sig = signature;
      target.replaceChildren(...[...word].map((ch, i) => {
          const e = document.createElement('span');
          e.textContent = ch === '·' ? '·' : ch;
          e.className = bad.includes(i) ? 'fault' : marked.includes(i) ? 'matched' : ch === '·' ? 'space' : '';
          if (bad.includes(i))
              e.title = 'Позиция ' + (i + 1) + (ch === '·' ? ' · пропуск' : ' · замена');
          return e;
      }));
      target.setAttribute('aria-label', [...word].map(v => v === '·' ? 'пропуск' : v).join(' '));
  }
  function drawBoard(cv, v) {
      const sur = surface(cv);
      if (!sur)
          return;
      const { g, w, h } = sur;
      const s = Math.floor(Math.min((w - 34) / COLS, (h - 29) / ROWS) * 2) / 2, fw = COLS * s, fh = ROWS * s;
      const left = Math.round((w - fw) / 2), top = Math.max(5, Math.round((h - fh - 14) / 2)), tint = v.tint || mint;
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#1b303a');
      grad.addColorStop(1, '#122832');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      rect(g, left - 1, top - 1, fw + 2, fh + 2, '#172a34', '#47616b', 1);
      for (let y = 0; y < ROWS; y++)
          for (let x = 0; x < COLS; x++)
              if ((x + y) % 2 === 0)
                  rect(g, left + x * s, top + y * s, s, s, '#1a303a');
      const bot = top + fh;
      if (v.target != null) {
          const yy = top + v.target * s;
          rect(g, left, yy, fw, s, v.fault ? '#ff8b6222' : '#cfdf931a');
          g.fillStyle = v.fault ? rose : gold;
          g.beginPath();
          g.moveTo(left - 9, yy + s * .5 - 4);
          g.lineTo(left - 3, yy + s * .5);
          g.lineTo(left - 9, yy + s * .5 + 4);
          g.fill();
      }
      g.beginPath();
      for (let x = 0; x <= COLS; x++) {
          g.moveTo(left + x * s, top);
          g.lineTo(left + x * s, bot);
      }
      for (let y = 0; y <= ROWS; y++) {
          g.moveTo(left, top + y * s);
          g.lineTo(left + fw, top + y * s);
      }
      g.strokeStyle = '#c8e5e511';
      g.lineWidth = .85;
      g.stroke();
      g.save();
      g.beginPath();
      g.rect(left - 1, top - 1, fw + 2, fh + 2);
      g.clip();
      g.translate(left, top);
      g.scale(s, s);
      const clear = v.clear || [], wipe = v.wipe || 0;
      gridGroups(g, v.grid, s, wipe, clear);
      if (v.ghost && v.p)
          drawMoving(g, v.p, standing(v.p, v.ghost), s, true);
      if (v.moving && v.p)
          drawMoving(g, v.p, v.moving, s);
      if (v.target != null && v.highlight?.length) {
          const alpha = clear.length ? 1 - limit(wipe / .55) : 1;
          g.save();
          g.globalAlpha = alpha;
          for (const x of v.highlight) {
              const y = v.target;
              if (v.fault) {
                  g.lineWidth = 2.2 / s;
                  g.strokeStyle = rose;
                  g.setLineDash(v.grid[y][x] ? [] : [4 / s, 2 / s]);
                  g.strokeRect(x + .08, y + .08, .84, .84);
                  if (!v.grid[y][x]) {
                      g.setLineDash([]);
                      g.beginPath();
                      g.moveTo(x + .38, y + .38);
                      g.lineTo(x + .62, y + .62);
                      g.moveTo(x + .62, y + .38);
                      g.lineTo(x + .38, y + .62);
                      g.stroke();
                  }
                  else {
                      g.fillStyle = '#7c2431';
                      g.fillRect(x + .12, y + .78, .76, .10);
                  }
              }
              else {
                  g.fillStyle = '#19423c';
                  g.fillRect(x + .14, y + .78, .72, .125);
                  g.fillStyle = tint;
                  g.fillRect(x + .18, y + .8, .64, .06);
              }
          }
          g.restore();
      }
      if (clear.length && wipe < .6) {
          g.fillStyle = 'rgba(228,248,184,' + (.35 * Math.sin(Math.PI * limit(wipe / .6))) + ')';
          for (const y of clear)
              g.fillRect(0, y, COLS, 1);
      }
      g.restore();
      for (let x = 0; x < COLS; x++)
          label(g, x + 1, left + (x + .5) * s, bot + 11, Math.max(9, Math.min(11, s * .32)), '#aabbc2');
      if (v.overlay) {
          g.fillStyle = '#101e29aa';
          g.fillRect(left, top, fw, fh);
          const mx = w / 2, my = top + fh * .43;
          rect(g, mx - Math.min(fw * .45, 110), my - 19, Math.min(fw * .9, 220), 38, '#183840', '#668b88');
          label(g, v.overlay, mx, my, Math.min(17, s * .55), '#eaf6df');
      }
  }

  // Each task has one starting stack, a correct placement and an alternate physical placement.
  const rows = [
    {id: "01_1_basic", code: "8.1.1", scene: {
      goal: "ta", kind: "gap", y: 8, at: 3,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "AGAA", "x": 5, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "GTTC", "x": 0, "r": 0},
        {"id": 3, "shape": "bar", "ink": 3, "bases": "ACAA", "x": 3, "r": 0},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "AGAT", "x": 0, "r": 0},
        {"id": 5, "shape": "bar", "ink": 5, "bases": "ACAG", "x": 4, "r": 0},
        {"id": 6, "shape": "stair", "ink": 6, "bases": "TGGT", "x": 4, "r": 0},
      ],
      turns: [
        {"id": 7, "shape": "stair", "ink": 7, "bases": "TTAT", "x": 2, "r": 1},
      ],
      bad: {"x": 1, "r": 1}}},
    {id: "01_1_medium", code: "8.1.1", scene: {
      goal: "early", kind: "sub", y: 8, at: 5,
      pre: [
        {"id": 1, "shape": "bar", "ink": 1, "bases": "ATCC", "x": 4, "r": 2},
        {"id": 2, "shape": "fork", "ink": 2, "bases": "CGGA", "x": 1, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "GTTT", "x": 5, "r": 2},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "CCAG", "x": 0, "r": 2},
        {"id": 5, "shape": "fork", "ink": 5, "bases": "AAGG", "x": 4, "r": 1},
      ],
      turns: [
        {"id": 6, "shape": "fork", "ink": 6, "bases": "TTCA", "x": 1, "r": 0},
        {"id": 7, "shape": "bar", "ink": 7, "bases": "AGAC", "x": 7, "r": 3},
      ],
      bad: {"x": 7, "r": 1}}},
    {id: "01_1_advanced", code: "8.1.1", scene: {
      goal: "ata", kind: "gap", y: 6, at: 0,
      pre: [
        {"id": 1, "shape": "elbow", "ink": 1, "bases": "AAGC", "x": 2, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "CGCT", "x": 5, "r": 0},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "TTAC", "x": 1, "r": 2},
        {"id": 4, "shape": "stair", "ink": 4, "bases": "ATAT", "x": 6, "r": 3},
        {"id": 5, "shape": "box", "ink": 5, "bases": "TGGT", "x": 4, "r": 3},
      ],
      turns: [
        {"id": 6, "shape": "bar", "ink": 6, "bases": "AGCA", "x": 4, "r": 2},
        {"id": 7, "shape": "fork", "ink": 7, "bases": "TTAT", "x": 1, "r": 2},
        {"id": 8, "shape": "fork", "ink": 0, "bases": "TTAA", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 3}}},
    {id: "01_star_basic", code: "8.1", scene: {
      goal: "tta", kind: "sub", y: 9, at: 4,
      pre: [
        {"id": 1, "shape": "fork", "ink": 1, "bases": "GAAG", "x": 2, "r": 0},
        {"id": 2, "shape": "hook", "ink": 2, "bases": "GATC", "x": 5, "r": 0},
        {"id": 3, "shape": "stair", "ink": 3, "bases": "CGTA", "x": 5, "r": 0},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "CCAG", "x": 0, "r": 2},
      ],
      turns: [
        {"id": 5, "shape": "bar", "ink": 5, "bases": "GCCT", "x": 4, "r": 1},
      ],
      bad: {"x": 4, "r": 3}}},
    {id: "01_star_medium", code: "8.1", scene: {
      goal: "atat", kind: "gap", y: 8, at: 4,
      pre: [
        {"id": 1, "shape": "fork", "ink": 1, "bases": "TGGC", "x": 0, "r": 0},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "GAAC", "x": 4, "r": 2},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "ACGG", "x": 4, "r": 0},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "TAAA", "x": 2, "r": 2},
        {"id": 5, "shape": "bar", "ink": 5, "bases": "TTCG", "x": 0, "r": 3},
        {"id": 6, "shape": "fork", "ink": 6, "bases": "CAAA", "x": 3, "r": 0},
      ],
      turns: [
        {"id": 7, "shape": "step", "ink": 7, "bases": "CCTC", "x": 1, "r": 3},
        {"id": 8, "shape": "bar", "ink": 0, "bases": "TTTT", "x": 7, "r": 1},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "01_star_advanced", code: "8.1", scene: {
      goal: "start", kind: "sub", y: 9, at: 5,
      pre: [
        {"id": 1, "shape": "elbow", "ink": 1, "bases": "ACTG", "x": 5, "r": 0},
        {"id": 2, "shape": "hook", "ink": 2, "bases": "AATG", "x": 1, "r": 0},
        {"id": 3, "shape": "fork", "ink": 3, "bases": "TATC", "x": 3, "r": 2},
        {"id": 4, "shape": "step", "ink": 4, "bases": "CAGT", "x": 0, "r": 1},
      ],
      turns: [
        {"id": 5, "shape": "hook", "ink": 5, "bases": "GTCG", "x": 1, "r": 3},
        {"id": 6, "shape": "box", "ink": 6, "bases": "TAGC", "x": 6, "r": 3},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "02_1_basic", code: "8.2.1", scene: {
      goal: "pair", kind: "gap", y: 9, at: 6,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "CACG", "x": 1, "r": 2},
        {"id": 2, "shape": "fork", "ink": 2, "bases": "AAAG", "x": 5, "r": 0},
        {"id": 3, "shape": "stair", "ink": 3, "bases": "TTGC", "x": 0, "r": 0},
        {"id": 4, "shape": "stair", "ink": 4, "bases": "GATC", "x": 4, "r": 0},
        {"id": 5, "shape": "stair", "ink": 5, "bases": "AAGT", "x": 3, "r": 0},
      ],
      turns: [
        {"id": 6, "shape": "hook", "ink": 6, "bases": "GTAT", "x": 6, "r": 3},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "02_1_medium", code: "8.2.1", scene: {
      goal: "trio", kind: "sub", y: 7, at: 0,
      pre: [
        {"id": 1, "shape": "bar", "ink": 1, "bases": "ACAA", "x": 4, "r": 2},
        {"id": 2, "shape": "step", "ink": 2, "bases": "TGAT", "x": 0, "r": 2},
        {"id": 3, "shape": "elbow", "ink": 3, "bases": "GAAG", "x": 5, "r": 0},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "GCTT", "x": 1, "r": 0},
        {"id": 5, "shape": "fork", "ink": 5, "bases": "CTGT", "x": 5, "r": 2},
        {"id": 6, "shape": "hook", "ink": 6, "bases": "TGCT", "x": 4, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "elbow", "ink": 7, "bases": "GCAA", "x": 2, "r": 3},
        {"id": 8, "shape": "stair", "ink": 0, "bases": "TAGA", "x": 0, "r": 2},
      ],
      bad: {"x": 0, "r": 0}}},
    {id: "02_1_advanced", code: "8.2.1", scene: {
      goal: "gct", kind: "gap", y: 6, at: 5,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "GTAT", "x": 3, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "ACTC", "x": 6, "r": 1},
        {"id": 3, "shape": "step", "ink": 3, "bases": "TACG", "x": 2, "r": 3},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "TCAT", "x": 0, "r": 2},
        {"id": 5, "shape": "step", "ink": 5, "bases": "TAAG", "x": 6, "r": 1},
        {"id": 6, "shape": "elbow", "ink": 6, "bases": "ACGG", "x": 2, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "elbow", "ink": 7, "bases": "GGAT", "x": 3, "r": 2},
        {"id": 8, "shape": "fork", "ink": 0, "bases": "AGGG", "x": 0, "r": 2},
        {"id": 9, "shape": "fork", "ink": 1, "bases": "CCAG", "x": 5, "r": 2},
      ],
      bad: {"x": 5, "r": 0}}},
    {id: "02_star_basic", code: "8.2", scene: {
      goal: "pair", kind: "sub", y: 8, at: 6,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "TGAG", "x": 1, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "GCAT", "x": 6, "r": 0},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "CTAT", "x": 0, "r": 2},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "AAGA", "x": 0, "r": 0},
        {"id": 5, "shape": "stair", "ink": 5, "bases": "GATG", "x": 3, "r": 3},
        {"id": 6, "shape": "step", "ink": 6, "bases": "AGAG", "x": 4, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "stair", "ink": 7, "bases": "CATT", "x": 6, "r": 3},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "02_star_medium", code: "8.2", scene: {
      goal: "order", kind: "gap", y: 9, at: 0,
      pre: [
        {"id": 1, "shape": "step", "ink": 1, "bases": "CCGC", "x": 4, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "AGTC", "x": 0, "r": 3},
        {"id": 3, "shape": "stair", "ink": 3, "bases": "TATG", "x": 6, "r": 1},
        {"id": 4, "shape": "box", "ink": 4, "bases": "ACCC", "x": 0, "r": 3},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "AGAA", "x": 2, "r": 3},
        {"id": 6, "shape": "fork", "ink": 6, "bases": "AGTG", "x": 3, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "stair", "ink": 7, "bases": "GCTG", "x": 5, "r": 1},
        {"id": 8, "shape": "bar", "ink": 0, "bases": "TCTC", "x": 2, "r": 3},
      ],
      bad: {"x": 2, "r": 0}}},
    {id: "02_star_advanced", code: "8.2", scene: {
      goal: "gatc", kind: "sub", y: 7, at: 1,
      pre: [
        {"id": 1, "shape": "elbow", "ink": 1, "bases": "TACG", "x": 0, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "TTTT", "x": 2, "r": 0},
        {"id": 3, "shape": "bar", "ink": 3, "bases": "GGGG", "x": 4, "r": 0},
        {"id": 4, "shape": "step", "ink": 4, "bases": "ATCC", "x": 2, "r": 0},
      ],
      turns: [
        {"id": 5, "shape": "bar", "ink": 5, "bases": "CCGT", "x": 4, "r": 0},
        {"id": 6, "shape": "step", "ink": 6, "bases": "AGTG", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 3}}},
    {id: "03_1_basic", code: "8.3.1", scene: {
      goal: "end", kind: "gap", y: 9, at: 5,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "GCCG", "x": 2, "r": 2},
        {"id": 2, "shape": "box", "ink": 2, "bases": "CCAA", "x": 5, "r": 1},
        {"id": 3, "shape": "box", "ink": 3, "bases": "AATT", "x": 0, "r": 3},
        {"id": 4, "shape": "stair", "ink": 4, "bases": "TAGT", "x": 1, "r": 1},
      ],
      turns: [
        {"id": 5, "shape": "bar", "ink": 5, "bases": "AAGG", "x": 7, "r": 1},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "03_1_medium", code: "8.3.1", scene: {
      goal: "poly", kind: "sub", y: 9, at: 5,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "CGAG", "x": 2, "r": 1},
        {"id": 2, "shape": "elbow", "ink": 2, "bases": "AGGT", "x": 5, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "TTAT", "x": 0, "r": 3},
        {"id": 4, "shape": "stair", "ink": 4, "bases": "CTCA", "x": 3, "r": 3},
      ],
      turns: [
        {"id": 5, "shape": "hook", "ink": 5, "bases": "GACC", "x": 5, "r": 3},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "ACTG", "x": 7, "r": 3},
      ],
      bad: {"x": 7, "r": 1}}},
    {id: "03_1_advanced", code: "8.3.1", scene: {
      goal: "run", kind: "gap", y: 8, at: 5,
      pre: [
        {"id": 1, "shape": "fork", "ink": 1, "bases": "TAAC", "x": 1, "r": 0},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "CGGC", "x": 4, "r": 2},
        {"id": 3, "shape": "fork", "ink": 3, "bases": "GGCC", "x": 5, "r": 0},
        {"id": 4, "shape": "hook", "ink": 4, "bases": "GGTG", "x": 3, "r": 2},
      ],
      turns: [
        {"id": 5, "shape": "fork", "ink": 5, "bases": "CTCT", "x": 0, "r": 2},
        {"id": 6, "shape": "box", "ink": 6, "bases": "GATA", "x": 5, "r": 1},
        {"id": 7, "shape": "bar", "ink": 7, "bases": "TTCG", "x": 7, "r": 1},
      ],
      bad: {"x": 4, "r": 1}}},
    {id: "03_star_basic", code: "8.3", scene: {
      goal: "sections", kind: "sub", y: 8, at: 4,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "GTTC", "x": 6, "r": 0},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "ATCG", "x": 2, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "GTCC", "x": 0, "r": 1},
        {"id": 4, "shape": "elbow", "ink": 4, "bases": "GCCG", "x": 2, "r": 0},
        {"id": 5, "shape": "hook", "ink": 5, "bases": "GCAG", "x": 0, "r": 2},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "GAAT", "x": 3, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "stair", "ink": 7, "bases": "TGCC", "x": 6, "r": 1},
      ],
      bad: {"x": 6, "r": 3}}},
    {id: "03_star_medium", code: "8.3", scene: {
      goal: "head", kind: "gap", y: 7, at: 0,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "GATG", "x": 0, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "CAAC", "x": 3, "r": 0},
        {"id": 3, "shape": "stair", "ink": 3, "bases": "TAAT", "x": 5, "r": 0},
        {"id": 4, "shape": "box", "ink": 4, "bases": "CAGT", "x": 1, "r": 0},
        {"id": 5, "shape": "box", "ink": 5, "bases": "GGAT", "x": 3, "r": 3},
        {"id": 6, "shape": "hook", "ink": 6, "bases": "ATTT", "x": 5, "r": 0},
      ],
      turns: [
        {"id": 7, "shape": "stair", "ink": 7, "bases": "GTGA", "x": 5, "r": 0},
        {"id": 8, "shape": "fork", "ink": 0, "bases": "CGAG", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 2}}},
    {id: "03_star_advanced", code: "8.3", scene: {
      goal: "four", kind: "sub", y: 9, at: 4,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "GCAT", "x": 4, "r": 0},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "GTTT", "x": 0, "r": 2},
        {"id": 3, "shape": "bar", "ink": 3, "bases": "TCGG", "x": 0, "r": 2},
        {"id": 4, "shape": "step", "ink": 4, "bases": "CTGG", "x": 3, "r": 0},
      ],
      turns: [
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "GAGA", "x": 0, "r": 0},
        {"id": 6, "shape": "stair", "ink": 6, "bases": "AAGT", "x": 6, "r": 3},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "04_1_basic", code: "8.4.1", scene: {
      goal: "field", kind: "gap", y: 8, at: 2,
      pre: [
        {"id": 1, "shape": "step", "ink": 1, "bases": "TGAA", "x": 5, "r": 0},
        {"id": 2, "shape": "stair", "ink": 2, "bases": "TGAT", "x": 1, "r": 2},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "AAGG", "x": 1, "r": 2},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "GTTT", "x": 6, "r": 3},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "GAGG", "x": 0, "r": 1},
      ],
      turns: [
        {"id": 6, "shape": "elbow", "ink": 6, "bases": "TCGA", "x": 4, "r": 3},
      ],
      bad: {"x": 4, "r": 2}}},
    {id: "04_1_medium", code: "8.4.1", scene: {
      goal: "ac", kind: "sub", y: 9, at: 0,
      pre: [
        {"id": 1, "shape": "elbow", "ink": 1, "bases": "ACCT", "x": 3, "r": 2},
        {"id": 2, "shape": "fork", "ink": 2, "bases": "GGTA", "x": 6, "r": 1},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "GTGG", "x": 0, "r": 0},
        {"id": 4, "shape": "box", "ink": 4, "bases": "TCTT", "x": 4, "r": 0},
      ],
      turns: [
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "TTTT", "x": 2, "r": 3},
        {"id": 6, "shape": "box", "ink": 6, "bases": "ACAA", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 0}}},
    {id: "04_1_advanced", code: "8.4.1", scene: {
      goal: "motif2", kind: "gap", y: 7, at: 4,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "AGAG", "x": 4, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "CGAG", "x": 2, "r": 3},
        {"id": 3, "shape": "elbow", "ink": 3, "bases": "CCCA", "x": 1, "r": 1},
        {"id": 4, "shape": "step", "ink": 4, "bases": "GGAA", "x": 3, "r": 0},
        {"id": 5, "shape": "fork", "ink": 5, "bases": "GGTC", "x": 6, "r": 3},
      ],
      turns: [
        {"id": 6, "shape": "hook", "ink": 6, "bases": "AACT", "x": 0, "r": 2},
        {"id": 7, "shape": "box", "ink": 7, "bases": "GATG", "x": 5, "r": 0},
        {"id": 8, "shape": "box", "ink": 0, "bases": "TGAG", "x": 3, "r": 1},
      ],
      bad: {"x": 2, "r": 1}}},
    {id: "04_star_basic", code: "8.4", scene: {
      goal: "alt", kind: "sub", y: 9, at: 5,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "GTGC", "x": 0, "r": 2},
        {"id": 2, "shape": "step", "ink": 2, "bases": "AAAC", "x": 2, "r": 0},
        {"id": 3, "shape": "box", "ink": 3, "bases": "CTGA", "x": 5, "r": 3},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "ATTC", "x": 3, "r": 2},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "GCGG", "x": 4, "r": 2},
      ],
      turns: [
        {"id": 6, "shape": "bar", "ink": 6, "bases": "GTGG", "x": 7, "r": 1},
      ],
      bad: {"x": 7, "r": 3}}},
    {id: "04_star_medium", code: "8.4", scene: {
      goal: "ca", kind: "gap", y: 8, at: 0,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "CCCG", "x": 4, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "CTGG", "x": 0, "r": 3},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "TCCC", "x": 4, "r": 2},
        {"id": 4, "shape": "elbow", "ink": 4, "bases": "CACA", "x": 1, "r": 2},
      ],
      turns: [
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "CTTC", "x": 5, "r": 2},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "AATC", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 2}}},
    {id: "04_star_advanced", code: "8.4", scene: {
      goal: "motif2", kind: "sub", y: 9, at: 0,
      pre: [
        {"id": 1, "shape": "bar", "ink": 1, "bases": "GCGT", "x": 0, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "GAAA", "x": 4, "r": 3},
        {"id": 3, "shape": "elbow", "ink": 3, "bases": "TTGC", "x": 1, "r": 0},
        {"id": 4, "shape": "stair", "ink": 4, "bases": "GAAA", "x": 6, "r": 1},
        {"id": 5, "shape": "step", "ink": 5, "bases": "CTGA", "x": 1, "r": 2},
      ],
      turns: [
        {"id": 6, "shape": "step", "ink": 6, "bases": "CGCA", "x": 3, "r": 2},
        {"id": 7, "shape": "bar", "ink": 7, "bases": "GCAA", "x": 0, "r": 3},
      ],
      bad: {"x": 0, "r": 1}}},
    {id: "05_1_basic", code: "8.5.1", scene: {
      goal: "count", kind: "gap", y: 9, at: 5,
      pre: [
        {"id": 1, "shape": "elbow", "ink": 1, "bases": "CTCT", "x": 5, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "GCAC", "x": 1, "r": 0},
        {"id": 3, "shape": "stair", "ink": 3, "bases": "GACA", "x": 3, "r": 1},
        {"id": 4, "shape": "step", "ink": 4, "bases": "ATAC", "x": 3, "r": 2},
        {"id": 5, "shape": "hook", "ink": 5, "bases": "TCAC", "x": 5, "r": 3},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "TGTA", "x": 0, "r": 3},
      ],
      turns: [
        {"id": 7, "shape": "bar", "ink": 7, "bases": "CGTC", "x": 7, "r": 3},
      ],
      bad: {"x": 6, "r": 3}}},
    {id: "05_1_medium", code: "8.5.1", scene: {
      goal: "field", kind: "sub", y: 7, at: 2,
      pre: [
        {"id": 1, "shape": "bar", "ink": 1, "bases": "CAAT", "x": 0, "r": 0},
        {"id": 2, "shape": "stair", "ink": 2, "bases": "GGAA", "x": 5, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "GTCC", "x": 3, "r": 2},
        {"id": 4, "shape": "box", "ink": 4, "bases": "TTGT", "x": 1, "r": 3},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "GCAG", "x": 0, "r": 1},
        {"id": 6, "shape": "stair", "ink": 6, "bases": "AAGG", "x": 5, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "step", "ink": 7, "bases": "CGGA", "x": 1, "r": 0},
        {"id": 8, "shape": "step", "ink": 0, "bases": "GTGT", "x": 3, "r": 2},
      ],
      bad: {"x": 3, "r": 0}}},
    {id: "05_1_advanced", code: "8.5.1", scene: {
      goal: "nn", kind: "gap", y: 9, at: 4,
      pre: [
        {"id": 1, "shape": "bar", "ink": 1, "bases": "AGGG", "x": 1, "r": 2},
        {"id": 2, "shape": "fork", "ink": 2, "bases": "TTTT", "x": 4, "r": 3},
        {"id": 3, "shape": "bar", "ink": 3, "bases": "ACCA", "x": 0, "r": 0},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "GGAA", "x": 2, "r": 0},
      ],
      turns: [
        {"id": 5, "shape": "fork", "ink": 5, "bases": "CGGC", "x": 1, "r": 1},
        {"id": 6, "shape": "box", "ink": 6, "bases": "TCTG", "x": 4, "r": 2},
        {"id": 7, "shape": "stair", "ink": 7, "bases": "GACA", "x": 6, "r": 3},
      ],
      bad: {"x": 5, "r": 3}}},
    {id: "05_2_basic", code: "8.5.2", scene: {
      goal: "clean", kind: "sub", y: 9, at: 3,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "TGTT", "x": 6, "r": 2},
        {"id": 2, "shape": "hook", "ink": 2, "bases": "ATAC", "x": 1, "r": 0},
        {"id": 3, "shape": "fork", "ink": 3, "bases": "CATG", "x": 0, "r": 0},
        {"id": 4, "shape": "step", "ink": 4, "bases": "ACCT", "x": 1, "r": 2},
      ],
      turns: [
        {"id": 5, "shape": "box", "ink": 5, "bases": "GACT", "x": 4, "r": 1},
      ],
      bad: {"x": 4, "r": 0}}},
    {id: "05_2_medium", code: "8.5.2", scene: {
      goal: "mask", kind: "gap", y: 9, at: 0,
      pre: [
        {"id": 1, "shape": "fork", "ink": 1, "bases": "AGTC", "x": 5, "r": 0},
        {"id": 2, "shape": "elbow", "ink": 2, "bases": "CAGG", "x": 2, "r": 0},
        {"id": 3, "shape": "elbow", "ink": 3, "bases": "TGAG", "x": 3, "r": 0},
        {"id": 4, "shape": "elbow", "ink": 4, "bases": "CAAA", "x": 1, "r": 1},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "GCAT", "x": 5, "r": 2},
      ],
      turns: [
        {"id": 6, "shape": "bar", "ink": 6, "bases": "ATTC", "x": 2, "r": 2},
        {"id": 7, "shape": "elbow", "ink": 7, "bases": "GTCT", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 0}}},
    {id: "05_2_advanced", code: "8.5.2", scene: {
      goal: "order", kind: "sub", y: 10, at: 4,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "GGCT", "x": 4, "r": 0},
        {"id": 2, "shape": "fork", "ink": 2, "bases": "GCGC", "x": 0, "r": 0},
        {"id": 3, "shape": "box", "ink": 3, "bases": "GATC", "x": 4, "r": 2},
        {"id": 4, "shape": "hook", "ink": 4, "bases": "CTGA", "x": 2, "r": 3},
      ],
      turns: [
        {"id": 5, "shape": "hook", "ink": 5, "bases": "ACGT", "x": 0, "r": 2},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "TCTA", "x": 7, "r": 1},
      ],
      bad: {"x": 7, "r": 3}}},
    {id: "05_star_basic", code: "8.5", scene: {
      goal: "key", kind: "gap", y: 9, at: 5,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "CGCA", "x": 0, "r": 3},
        {"id": 2, "shape": "elbow", "ink": 2, "bases": "GGTG", "x": 2, "r": 0},
        {"id": 3, "shape": "fork", "ink": 3, "bases": "CACG", "x": 4, "r": 2},
        {"id": 4, "shape": "stair", "ink": 4, "bases": "GGAT", "x": 2, "r": 3},
      ],
      turns: [
        {"id": 5, "shape": "stair", "ink": 5, "bases": "GGCC", "x": 6, "r": 1},
      ],
      bad: {"x": 5, "r": 1}}},
    {id: "05_star_medium", code: "8.5", scene: {
      goal: "link", kind: "sub", y: 9, at: 1,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "CACA", "x": 4, "r": 0},
        {"id": 2, "shape": "elbow", "ink": 2, "bases": "CACT", "x": 0, "r": 0},
        {"id": 3, "shape": "box", "ink": 3, "bases": "ATAG", "x": 4, "r": 0},
        {"id": 4, "shape": "box", "ink": 4, "bases": "TTTG", "x": 2, "r": 1},
        {"id": 5, "shape": "hook", "ink": 5, "bases": "TTAT", "x": 6, "r": 3},
        {"id": 6, "shape": "box", "ink": 6, "bases": "GTGA", "x": 6, "r": 1},
      ],
      turns: [
        {"id": 7, "shape": "step", "ink": 7, "bases": "TTCC", "x": 3, "r": 2},
        {"id": 8, "shape": "bar", "ink": 0, "bases": "CTTG", "x": 1, "r": 3},
      ],
      bad: {"x": 1, "r": 1}}},
    {id: "05_star_advanced", code: "8.5", scene: {
      goal: "squeeze", kind: "gap", y: 7, at: 4,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "TGTA", "x": 2, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "TGAT", "x": 5, "r": 0},
        {"id": 3, "shape": "fork", "ink": 3, "bases": "GAAG", "x": 1, "r": 1},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "TCCC", "x": 2, "r": 2},
        {"id": 5, "shape": "bar", "ink": 5, "bases": "CAAA", "x": 0, "r": 3},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "ATCA", "x": 1, "r": 0},
      ],
      turns: [
        {"id": 7, "shape": "fork", "ink": 7, "bases": "AAAT", "x": 5, "r": 3},
        {"id": 8, "shape": "fork", "ink": 0, "bases": "TCGC", "x": 3, "r": 0},
        {"id": 9, "shape": "hook", "ink": 1, "bases": "CCCT", "x": 6, "r": 3},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "06_1_basic", code: "8.6.1", scene: {
      goal: "bound", kind: "sub", y: 8, at: 5,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "ATAT", "x": 6, "r": 1},
        {"id": 2, "shape": "step", "ink": 2, "bases": "CCCG", "x": 3, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "GGTA", "x": 0, "r": 2},
        {"id": 4, "shape": "elbow", "ink": 4, "bases": "GGTT", "x": 0, "r": 2},
        {"id": 5, "shape": "fork", "ink": 5, "bases": "GCGC", "x": 3, "r": 0},
        {"id": 6, "shape": "stair", "ink": 6, "bases": "AATG", "x": 5, "r": 1},
      ],
      turns: [
        {"id": 7, "shape": "bar", "ink": 7, "bases": "CCGG", "x": 7, "r": 1},
      ],
      bad: {"x": 7, "r": 3}}},
    {id: "06_1_medium", code: "8.6.1", scene: {
      goal: "word", kind: "gap", y: 9, at: 0,
      pre: [
        {"id": 1, "shape": "step", "ink": 1, "bases": "TTGG", "x": 4, "r": 0},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "TAGT", "x": 0, "r": 2},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "GTGA", "x": 1, "r": 0},
        {"id": 4, "shape": "step", "ink": 4, "bases": "GTAT", "x": 5, "r": 0},
        {"id": 5, "shape": "box", "ink": 5, "bases": "GTTC", "x": 1, "r": 2},
      ],
      turns: [
        {"id": 6, "shape": "bar", "ink": 6, "bases": "CGGT", "x": 3, "r": 2},
        {"id": 7, "shape": "bar", "ink": 7, "bases": "CTTA", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 2}}},
    {id: "06_1_advanced", code: "8.6.1", scene: {
      goal: "stop", kind: "sub", y: 9, at: 2,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "TAGA", "x": 0, "r": 0},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "CCCG", "x": 3, "r": 2},
        {"id": 3, "shape": "box", "ink": 3, "bases": "TATG", "x": 3, "r": 0},
        {"id": 4, "shape": "box", "ink": 4, "bases": "GTAA", "x": 6, "r": 0},
        {"id": 5, "shape": "step", "ink": 5, "bases": "GACA", "x": 0, "r": 3},
      ],
      turns: [
        {"id": 6, "shape": "elbow", "ink": 6, "bases": "CCCC", "x": 2, "r": 0},
        {"id": 7, "shape": "bar", "ink": 7, "bases": "TATA", "x": 5, "r": 3},
      ],
      bad: {"x": 5, "r": 1}}},
    {id: "06_star_basic", code: "8.6", scene: {
      goal: "trim", kind: "gap", y: 8, at: 1,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "GCCG", "x": 5, "r": 0},
        {"id": 2, "shape": "hook", "ink": 2, "bases": "TGCA", "x": 2, "r": 0},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "CTCT", "x": 0, "r": 2},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "CTAG", "x": 4, "r": 2},
        {"id": 5, "shape": "box", "ink": 5, "bases": "GGCA", "x": 2, "r": 0},
        {"id": 6, "shape": "fork", "ink": 6, "bases": "TCAG", "x": 3, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "elbow", "ink": 7, "bases": "AAAA", "x": 0, "r": 3},
      ],
      bad: {"x": 0, "r": 1}}},
    {id: "06_star_medium", code: "8.6", scene: {
      goal: "inner", kind: "sub", y: 8, at: 0,
      pre: [
        {"id": 1, "shape": "fork", "ink": 1, "bases": "ACCC", "x": 0, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "TCAT", "x": 2, "r": 2},
        {"id": 3, "shape": "fork", "ink": 3, "bases": "ACAC", "x": 6, "r": 3},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "CAGG", "x": 1, "r": 0},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "GGGG", "x": 5, "r": 1},
        {"id": 6, "shape": "box", "ink": 6, "bases": "GGGG", "x": 6, "r": 3},
      ],
      turns: [
        {"id": 7, "shape": "hook", "ink": 7, "bases": "AGGG", "x": 3, "r": 0},
        {"id": 8, "shape": "bar", "ink": 0, "bases": "AAGA", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 3}}},
    {id: "06_star_advanced", code: "8.6", scene: {
      goal: "codon", kind: "gap", y: 8, at: 2,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "GGGG", "x": 2, "r": 1},
        {"id": 2, "shape": "box", "ink": 2, "bases": "AACT", "x": 0, "r": 2},
        {"id": 3, "shape": "bar", "ink": 3, "bases": "AAAT", "x": 0, "r": 0},
        {"id": 4, "shape": "step", "ink": 4, "bases": "GCAA", "x": 4, "r": 2},
      ],
      turns: [
        {"id": 5, "shape": "hook", "ink": 5, "bases": "TTAA", "x": 6, "r": 3},
        {"id": 6, "shape": "elbow", "ink": 6, "bases": "GTAA", "x": 2, "r": 2},
        {"id": 7, "shape": "hook", "ink": 7, "bases": "CACG", "x": 5, "r": 2},
      ],
      bad: {"x": 5, "r": 3}}},
    {id: "07_1_basic", code: "8.7.1", scene: {
      goal: "rec", kind: "sub", y: 9, at: 4,
      pre: [
        {"id": 1, "shape": "step", "ink": 1, "bases": "TGCT", "x": 0, "r": 0},
        {"id": 2, "shape": "elbow", "ink": 2, "bases": "CGAG", "x": 2, "r": 2},
        {"id": 3, "shape": "elbow", "ink": 3, "bases": "CCTA", "x": 5, "r": 0},
        {"id": 4, "shape": "stair", "ink": 4, "bases": "AAAC", "x": 3, "r": 2},
        {"id": 5, "shape": "bar", "ink": 5, "bases": "GCAT", "x": 6, "r": 1},
        {"id": 6, "shape": "stair", "ink": 6, "bases": "GGAA", "x": 2, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "bar", "ink": 7, "bases": "GTCC", "x": 7, "r": 1},
      ],
      bad: {"x": 7, "r": 3}}},
    {id: "07_1_medium", code: "8.7.1", scene: {
      goal: "join", kind: "gap", y: 7, at: 4,
      pre: [
        {"id": 1, "shape": "hook", "ink": 1, "bases": "GGAG", "x": 1, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "CAAG", "x": 0, "r": 3},
        {"id": 3, "shape": "stair", "ink": 3, "bases": "TCGG", "x": 5, "r": 2},
        {"id": 4, "shape": "fork", "ink": 4, "bases": "CCGA", "x": 3, "r": 2},
        {"id": 5, "shape": "step", "ink": 5, "bases": "AGCT", "x": 5, "r": 0},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "AACC", "x": 1, "r": 0},
      ],
      turns: [
        {"id": 7, "shape": "hook", "ink": 7, "bases": "GGGC", "x": 0, "r": 2},
        {"id": 8, "shape": "bar", "ink": 0, "bases": "TGAC", "x": 7, "r": 3},
      ],
      bad: {"x": 6, "r": 3}}},
    {id: "07_1_advanced", code: "8.7.1", scene: {
      goal: "two", kind: "sub", y: 8, at: 0,
      pre: [
        {"id": 1, "shape": "fork", "ink": 1, "bases": "GCGC", "x": 5, "r": 0},
        {"id": 2, "shape": "hook", "ink": 2, "bases": "ATAT", "x": 2, "r": 0},
        {"id": 3, "shape": "box", "ink": 3, "bases": "AACA", "x": 2, "r": 0},
        {"id": 4, "shape": "hook", "ink": 4, "bases": "CAGG", "x": 5, "r": 2},
        {"id": 5, "shape": "fork", "ink": 5, "bases": "TCTC", "x": 0, "r": 3},
        {"id": 6, "shape": "elbow", "ink": 6, "bases": "ACTC", "x": 2, "r": 2},
      ],
      turns: [
        {"id": 7, "shape": "step", "ink": 7, "bases": "TATG", "x": 4, "r": 0},
        {"id": 8, "shape": "bar", "ink": 0, "bases": "ACGT", "x": 0, "r": 3},
      ],
      bad: {"x": 0, "r": 1}}},
    {id: "07_2_basic", code: "8.7.2", scene: {
      goal: "glyco", kind: "gap", y: 9, at: 0,
      pre: [
        {"id": 1, "shape": "stair", "ink": 1, "bases": "TTAC", "x": 5, "r": 0},
        {"id": 2, "shape": "hook", "ink": 2, "bases": "GCCC", "x": 3, "r": 2},
        {"id": 3, "shape": "elbow", "ink": 3, "bases": "AATG", "x": 2, "r": 1},
        {"id": 4, "shape": "box", "ink": 4, "bases": "ATCA", "x": 4, "r": 1},
      ],
      turns: [
        {"id": 5, "shape": "stair", "ink": 5, "bases": "ACTC", "x": 0, "r": 3},
      ],
      bad: {"x": 0, "r": 2}}},
    {id: "07_2_medium", code: "8.7.2", scene: {
      goal: "over", kind: "sub", y: 9, at: 3,
      pre: [
        {"id": 1, "shape": "elbow", "ink": 1, "bases": "AAAC", "x": 0, "r": 0},
        {"id": 2, "shape": "box", "ink": 2, "bases": "CATC", "x": 5, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "ACAG", "x": 3, "r": 3},
        {"id": 4, "shape": "box", "ink": 4, "bases": "ATCC", "x": 1, "r": 0},
        {"id": 5, "shape": "stair", "ink": 5, "bases": "AGTT", "x": 0, "r": 0},
      ],
      turns: [
        {"id": 6, "shape": "step", "ink": 6, "bases": "GTAG", "x": 3, "r": 1},
        {"id": 7, "shape": "stair", "ink": 7, "bases": "GGCG", "x": 6, "r": 3},
      ],
      bad: {"x": 6, "r": 1}}},
    {id: "07_2_advanced", code: "8.7.2", scene: {
      goal: "gaps", kind: "gap", y: 7, at: 0,
      pre: [
        {"id": 1, "shape": "box", "ink": 1, "bases": "CAGA", "x": 6, "r": 0},
        {"id": 2, "shape": "step", "ink": 2, "bases": "GCGC", "x": 0, "r": 2},
        {"id": 3, "shape": "bar", "ink": 3, "bases": "ACAA", "x": 0, "r": 0},
        {"id": 4, "shape": "step", "ink": 4, "bases": "CTGT", "x": 4, "r": 3},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "CCAT", "x": 6, "r": 3},
        {"id": 6, "shape": "elbow", "ink": 6, "bases": "CACT", "x": 4, "r": 0},
      ],
      turns: [
        {"id": 7, "shape": "elbow", "ink": 7, "bases": "TCGA", "x": 0, "r": 0},
        {"id": 8, "shape": "step", "ink": 0, "bases": "CATG", "x": 4, "r": 2},
        {"id": 9, "shape": "hook", "ink": 1, "bases": "ACTA", "x": 2, "r": 3},
      ],
      bad: {"x": 2, "r": 2}}},
    {id: "07_star_basic", code: "8.7", scene: {
      goal: "iupac", kind: "sub", y: 9, at: 0,
      pre: [
        {"id": 1, "shape": "step", "ink": 1, "bases": "CATA", "x": 2, "r": 2},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "CTTG", "x": 4, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "CAGA", "x": 4, "r": 0},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "GCAT", "x": 1, "r": 1},
      ],
      turns: [
        {"id": 5, "shape": "bar", "ink": 5, "bases": "ATGC", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 3}}},
    {id: "07_star_medium", code: "8.7", scene: {
      goal: "spans", kind: "gap", y: 7, at: 0,
      pre: [
        {"id": 1, "shape": "step", "ink": 1, "bases": "GCAA", "x": 5, "r": 2},
        {"id": 2, "shape": "box", "ink": 2, "bases": "GACG", "x": 0, "r": 1},
        {"id": 3, "shape": "hook", "ink": 3, "bases": "GGGT", "x": 2, "r": 2},
        {"id": 4, "shape": "step", "ink": 4, "bases": "AGAG", "x": 1, "r": 2},
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "CGTC", "x": 3, "r": 2},
      ],
      turns: [
        {"id": 6, "shape": "box", "ink": 6, "bases": "CTGC", "x": 6, "r": 1},
        {"id": 7, "shape": "bar", "ink": 7, "bases": "TCTC", "x": 0, "r": 1},
      ],
      bad: {"x": 0, "r": 0}}},
    {id: "07_star_advanced", code: "8.7", scene: {
      goal: "seam", kind: "sub", y: 8, at: 4,
      pre: [
        {"id": 1, "shape": "fork", "ink": 1, "bases": "AGGA", "x": 0, "r": 0},
        {"id": 2, "shape": "bar", "ink": 2, "bases": "GGAT", "x": 4, "r": 0},
        {"id": 3, "shape": "step", "ink": 3, "bases": "AATG", "x": 1, "r": 0},
        {"id": 4, "shape": "bar", "ink": 4, "bases": "GGAC", "x": 3, "r": 0},
      ],
      turns: [
        {"id": 5, "shape": "elbow", "ink": 5, "bases": "CCCT", "x": 0, "r": 1},
        {"id": 6, "shape": "bar", "ink": 6, "bases": "TAGA", "x": 7, "r": 1},
      ],
      bad: {"x": 7, "r": 3}}},
  ];
  const finalPlan = {
    pre: rows[0].scene.pre,
    stages: [
      {goal: rows[0].scene.goal, turns: rows[0].scene.turns},
      {goal: "ca", turns: [
        {"id": 8, "shape": "fork", "ink": 0, "bases": "CGCT", "x": 0, "r": 1},
        {"id": 9, "shape": "bar", "ink": 1, "bases": "ACGT", "x": 1, "r": 2},
        {"id": 10, "shape": "fork", "ink": 2, "bases": "GCAA", "x": 5, "r": 0},
      ]},
      {goal: "alt", turns: [
        {"id": 11, "shape": "bar", "ink": 3, "bases": "GTCA", "x": 2, "r": 0},
        {"id": 12, "shape": "elbow", "ink": 4, "bases": "ATGG", "x": 5, "r": 2},
        {"id": 13, "shape": "box", "ink": 5, "bases": "CTTA", "x": 0, "r": 0},
      ]},
    ]
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fieldsByFile = new Map(rows.map(row => ["t8_" + row.id + ".py", row]));
  let activeDialog = null;

  function isGameProfile() {
    return document.documentElement.dataset.profile === "game";
  }

  function controls(root) {
    return Object.fromEntries(Array.from(root.querySelectorAll("[data-cf]"), node => [node.dataset.cf, node]));
  }

  function panelTemplate(manual) {
    return '<header class="cf-head"><strong data-cf="title">Сборка цепочки ДНК</strong><span data-cf="step"></span></header>' +
      '<div class="cf-layout"><div class="cf-well"><canvas data-cf="board" class="cf-board" role="img"></canvas></div>' +
      '<div class="cf-instruments"><div><div class="cf-label" data-cf="goalLabel">Игровой мотив</div>' +
      '<code class="cf-motif" data-cf="rule"></code><h3 data-cf="goalTitle"></h3><p data-cf="goalNote"></p></div>' +
      '<div class="cf-reading"><div class="cf-label" data-cf="rowLabel"></div><div data-cf="word" class="cf-strand" role="img"></div><p data-cf="rowStatus"></p></div>' +
      '<div class="cf-next"><canvas data-cf="piece" role="img"></canvas><div><div class="cf-label" data-cf="pieceRole"></div><b data-cf="pieceName"></b></div></div>' +
      (manual ? '<p class="cf-game-note" data-cf="gameNote" role="status"></p><button type="button" class="cf-primary" data-cf="gameAction">Начать игру</button>' :
        '<button type="button" class="cf-primary" data-cf="try">Сыграть на этом поле →</button>') +
      '</div></div>';
  }

  function setMotif(ui, key) {
    const [pattern,, title, note] = motifs[key];
    ui.rule.textContent = pattern;
    ui.goalTitle.textContent = title;
    ui.goalNote.textContent = note;
  }

  function attachScene(block, openGame) {
    const row = fieldsByFile.get(block.dataset.file);
    if (!row) return null;
    const cfg = row.scene;
    const scripts = [scriptFor(row, false), scriptFor(row, true)];
    const section = document.createElement("section");
    section.className = "cf-scene";
    section.setAttribute("aria-label", "Сборка цепочки ДНК · " + row.code);
    section.innerHTML = '<div class="cf-console">' + panelTemplate(false) +
      '<div class="cf-transport" data-cf="tools" hidden>' +
      '<button type="button" data-cf="play">Повторить</button><button type="button" data-cf="restart" aria-label="С начала" title="С начала">↺</button>' +
      '<input aria-label="Время анимации" type="range" min="0" max="1000" step="1" data-cf="seek"><output data-cf="clock"></output></div></div>' +
      '<p class="cf-caption" data-cf="caption" role="status"></p>';
    block.append(section);
    const ui = controls(section);
    let outcome = "ready", attempt = {}, script = scripts[0], elapsed = 0, playing = false;
    let visible = true, frame = 0, last = 0;
    let lastStage = "";
    setMotif(ui, cfg.goal);
    ui.try.onclick = () => openGame(row, ui.try);

    function stopFrame() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    function schedule() {
      if (!frame && playing && visible && !document.hidden && isGameProfile()) {
        frame = requestAnimationFrame(advance);
      }
    }

    function advance(now) {
      frame = 0;
      if (!playing || !visible || document.hidden || !isGameProfile()) { last = 0; return; }
      if (last) elapsed = Math.min(script.duration, elapsed + Math.min(now - last, 100));
      last = now;
      if (elapsed === script.duration) { playing = false; last = 0; }
      paint();
      schedule();
    }

    function status(stage) {
      if (outcome === "ready") return "Проверьте решение, чтобы увидеть укладку.";
      if (outcome === "checking") return "Идёт проверка решения…";
      if (outcome === "unavailable") return "Проверка не завершилась. Её можно запустить ещё раз.";
      const failed = outcome === "retry";
      const verdict = !failed ? "Задача решена." : attempt.warn ?
        "Вывод верный. Проверьте требуемый приём в подсказке проверки." :
        "Пройдено тестов " + (attempt.passed || 0) + " из " + (attempt.total || 0) + ".";
      if (["read", "clear", "done", "error"].includes(stage)) return verdict + " " + explain(cfg, script.meta, failed);
      return verdict + " " + ({
        arrive: "Следующая фигура входит на поле.",
        move: "Фигура смещается над стопкой.",
        turn: "Фигура поворачивается вместе с четырьмя буквами.",
        aim: "Пунктир показывает место посадки.",
        drop: "Фигура падает до опоры.",
        lock: "Клетки фигуры стали частью ряда."
      }[stage] || "");
    }

    function paint() {
      if (!isGameProfile() || !ui.board.clientWidth) return;
      const event = atTime(script, elapsed / script.duration);
      const complete = ["read","clear","done","error"].includes(event.stage);
      const failed = event.stage === "error";
      const match = complete && !failed ? event.matches.find(m => m.at === cfg.at) || event.matches[0] : null;
      const highlight = match ? Array.from({length: match.len}, (_, i) => match.at + i) : [];
      const differences = failed ? event.different : [];
      const word = complete ? event.word : letters(event.grid[cfg.y]);
      const view = {grid: event.grid, p: event.p, target: event.stage === "done" ? null : cfg.y,
        highlight: failed ? differences : highlight, fault: failed, clear: event.clear || [], wipe: event.stage === "clear" ? event.k : 0};
      if (event.pose) {
        const pose = event.next || event.pose;
        view.moving = shapeMovement(event.p, event.pose, pose, event.k, event.sign || 0, event.stage === "drop");
        const y = landing(event.grid, event.p, pose.x, pose.r, pose.y);
        if (y !== null) view.ghost = {...pose, y};
      }
      drawBoard(ui.board, view);
      const snapshot = outcome + "/" + event.stage + "/" + event.index;
      if (lastStage !== snapshot) {
        lastStage = snapshot;
        ui.step.textContent = "Фигура " + (event.index + 1) + " из " + cfg.turns.length;
        ui.rowLabel.textContent = event.stage === "done" ? "Считанная цепочка" : "Проверяемый ряд · " + (ROWS - cfg.y) + " снизу";
        ui.rowStatus.textContent = failed ? (cfg.kind === "gap" ?
          "Пропущенные позиции · " + differences.filter(i => word[i] === "·").map(i => i + 1).join(", ") :
          "Замена в игровой цепочке · " + differences.map(i => (i + 1) + " (" + event.expected[i] + " → " + word[i] + ")").join(", ")) :
          event.stage === "done" ? "Ряд снят. Цепочка сохранена здесь." : complete ? "Мотив найден в полном ряду." : "Точка обозначает пустую клетку.";
        ui.pieceRole.textContent = complete ? "Последняя фигура" : "Фигура хода";
        ui.pieceName.textContent = typeNames[event.p.shape];
        ui.piece.setAttribute("aria-label", "Фигура " + typeNames[event.p.shape] + ", буквы " + event.p.bases);
        ui.caption.textContent = status(event.stage);
        ui.board.setAttribute("aria-label", "Поле из четырёхклеточных фигур. " + ui.caption.textContent);
      }
      readCells(ui.word, word, highlight, differences, failed);
      pictureSmall(ui.piece, event.p, event.pose?.r ?? (failed ? cfg.bad.r : event.p.r));
      ui.seek.value = Math.round(elapsed / script.duration * 1000);
      const seconds = ms => (ms / 1000).toFixed(1).replace(".", ",");
      ui.clock.textContent = seconds(elapsed) + " / " + seconds(script.duration) + " с";
      ui.seek.setAttribute("aria-valuetext", seconds(elapsed) + " с");
      ui.play.textContent = playing ? "Пауза" : elapsed === script.duration ? "Повторить" : "Продолжить";
    }

    function update(mode, info = {}) {
      stopFrame();
      outcome = mode;
      attempt = info;
      lastStage = "";
      section.dataset.outcome = mode;
      script = scripts[mode === "retry" ? 1 : 0];
      const animate = mode === "pass" || mode === "retry";
      playing = animate && !reducedMotion.matches;
      elapsed = mode === "saved" || (animate && !playing) ? script.duration : 0;
      ui.tools.hidden = !animate && mode !== "saved";
      paint();
      schedule();
    }

    function replay() {
      stopFrame(); elapsed = 0; playing = true; paint(); schedule();
    }
    ui.restart.onclick = replay;
    ui.play.onclick = () => {
      if (elapsed === script.duration) { replay(); return; }
      playing = !playing;
      stopFrame(); paint(); schedule();
    };
    ui.seek.oninput = () => {
      playing = false; stopFrame();
      elapsed = Number(ui.seek.value) * script.duration / 1000;
      paint();
    };
    if ("ResizeObserver" in window) new ResizeObserver(() => { paint(); schedule(); }).observe(ui.board);
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) { paint(); schedule(); } else stopFrame();
      });
      observer.observe(section);
    }
    return {update, redraw() { paint(); schedule(); }, suspend: stopFrame};
  }

  // Milliseconds per cell. Practice fields keep the pace of the approved preview.
  const FINAL_FALL_MS = [1025, 925, 825];
  const TASK_FALL_MS = 820;
  function openGame(row, opener, onWin) {
    if (activeDialog || !isGameProfile()) return;
    const cfg = row?.scene;
    const layout = cfg ? {pre: cfg.pre, goals: [cfg.goal], stream: cfg.turns, seed: 1808 + rows.indexOf(row)} :
      {pre: finalPlan.pre, goals: finalPlan.stages.map(s => s.goal), stream: finalPlan.stages.flatMap(s => s.turns), seed: 8241};
    const dialog = document.createElement("dialog");
    activeDialog = dialog;
    dialog.className = "cf-dialog";
    dialog.setAttribute("aria-label", row ? "Укладка фигур в задании " + row.code : "Финальная игра · Сборка цепочки ДНК");
    dialog.innerHTML = '<div class="cf-dialog-head"><h2>' + (row ? "Укладка фигур" : "Собрать три мотива") +
      '</h2><button type="button" class="cf-secondary" data-cf="close">Закрыть</button></div>' +
      '<p class="cf-instruction">Поворачивайте фигуры и укладывайте их на общую стопку. Полный горизонтальный ряд исчезнет, если в нём встречается указанный мотив ДНК.</p>' +
      '<div class="cf-console">' + panelTemplate(true) + '<div class="cf-moves">' +
      '<button type="button" data-cf="left" aria-label="Влево">←</button><button type="button" data-cf="turn" aria-label="Повернуть фигуру">↻ Поворот</button>' +
      '<button type="button" data-cf="right" aria-label="Вправо">→</button><button type="button" data-cf="down" aria-label="Вниз на клетку">↓</button>' +
      '<button type="button" data-cf="drop" class="cf-primary">Сброс ↓</button></div></div>' +
      '<div class="cf-session"><button type="button" data-cf="pause">Пауза</button><button type="button" data-cf="undo">Отменить ход</button><button type="button" data-cf="reset">Заново</button></div>' +
      '<p class="cf-keys">← → — сдвиг, ↑ — поворот, ↓ — вниз на клетку, пробел — сброс.</p>';
    const ui = controls(dialog);
    ui.title.textContent = row ? "Поле задания " + row.code : "Финальная игра";
    ui.board.tabIndex = 0;
    ui.piece.setAttribute("aria-label", "Следующая четырёхклеточная фигура");
    ui.pieceRole.textContent = "Следующая фигура";
    const active = phase => ["fall", "drop", "settle", "clear"].includes(phase);
    let frame = 0, last = 0, closed = false, winReported = false, game;

    function piece(index) {
      if (index < layout.stream.length) return layout.stream[index];
      const id = layout.stream.at(-1).id + 1 + index - layout.stream.length;
      return randomPiece(id, seeded(layout.seed + Math.imul(index + 1, 271181)));
    }

    function reset() {
      const current = piece(0);
      game = {grid: fromPrelude(layout.pre), index: 0, level: 0, lines: 0, moves: 0, history: [],
        phase: "ready", current, pose: spawnPose(current), carry: 0, motion: null, fx: null, read: null,
        note: "Пунктирный контур показывает, куда приземлится фигура при сбросе."};
      last = 0;
      sync();
    }

    function goalKey() { return layout.goals[Math.min(game.level, layout.goals.length - 1)]; }
    function trackedRow() {
      if (cfg) return cfg.y;
      const {grid, current, pose} = game;
      const y = landing(grid, current, pose.x, pose.r, pose.y);
      if (y === null) return ROWS - 1;
      const points = forms[current.shape][pose.r].points;
      const levels = [...new Set(points.map(pt => y + pt[1]))];
      let best = levels[0], score = -1;
      for (const n of levels) {
        const after = grid[n].filter(Boolean).length + points.filter(pt => y + pt[1] === n).length;
        const rank = after * (ROWS + 1) + n;
        if (rank > score) { best = n; score = rank; }
      }
      return best;
    }

    function next() {
      game.current = piece(++game.index);
      game.pose = spawnPose(game.current);
      game.carry = 0; game.motion = null; game.fx = null;
      if (collides(game.grid, game.current, game.pose.x, game.pose.y, game.pose.r)) {
        game.phase = "over";
        game.note = "У входа больше нет места для новой фигуры. Предыдущий ход можно отменить.";
      } else game.phase = "fall";
      sync();
    }

    function lock() {
      const {pose, grid, index, level, moves, lines, read, current} = game;
      const tracked = trackedRow();
      game.history.push({grid, index, level, moves, lines, read});
      if (game.history.length > 36) game.history.shift();
      game.grid = stampShape(grid, current, pose);
      game.moves++; game.motion = null;
      const {hits} = scanBoard(game.grid, motifs[goalKey()][0]);
      if (hits.length) {
        const hit = hits[0];
        game.phase = "clear"; game.fx = {elapsed: 0, hits};
        game.read = {y: hit.y, word: hit.word, marks: hit.matches.flatMap(m => Array.from({length: m.len}, (_, i) => m.at + i))};
        game.note = "Совпадение " + hit.matches[0].word + " в полном ряду. Верхние клетки опустятся.";
      } else {
        const word = letters(game.grid[tracked]), holes = game.grid[tracked].filter(c => !c).length;
        game.read = {y: tracked, word, marks: []};
        game.phase = "settle"; game.fx = {elapsed: 0};
        game.note = holes ? "Фигура встала. В проверяемом ряду пустых клеток — " + holes + "." :
          "Ряд заполнен. Шаблон " + motifs[goalKey()][0] + " в нём не встретился.";
      }
      sync();
    }

    function finishClear() {
      const hits = game.fx.hits;
      game.grid = cleared(game.grid, hits.map(hit => hit.y));
      game.lines += hits.length; game.level++; game.fx = null;
      if (game.level < layout.goals.length) {
        game.note = "Снят ряд " + hits[0].word + ". Следующий мотив — " + motifs[goalKey()][0] + ".";
        next(); return;
      }
      game.phase = "won";
      game.note = row ? "Мотив собран. Ход можно повторить с другой укладкой." : "Все три мотива собраны на одном поле.";
      if (!row && !winReported) { winReported = true; onWin(); }
      sync();
    }

    function move(dx, dy, direction = 0) {
      if (game.phase !== "fall") return;
      const {pose, current, grid} = game;
      const dest = direction ? turnPose(grid, current, pose, direction) : {...pose, x: pose.x + dx, y: pose.y + dy};
      if (!dest || collides(grid, current, dest.x, dest.y, dest.r)) {
        if (dy) lock();
        return;
      }
      game.pose = dest;
      game.motion = reducedMotion.matches ? null : {prev: pose, next: dest, sign: direction, ms: direction ? 150 : 95, elapsed: 0};
      if (dy) game.carry = 0;
      paint();
    }

    function drop() {
      if (game.phase !== "fall") return;
      const prev = game.pose;
      const y = landing(game.grid, game.current, prev.x, prev.r, prev.y);
      if (y === null) return;
      game.pose = {...prev, y};
      if (reducedMotion.matches || y === prev.y) { lock(); return; }
      game.motion = {prev, next: game.pose, sign: 0, ms: Math.min(240, 60 + 24 * (y - prev.y)), elapsed: 0};
      game.phase = "drop"; sync();
    }

    function pause() {
      if (game.phase === "paused") { game.phase = game.was; game.was = null; }
      else if (active(game.phase)) { game.was = game.phase; game.phase = "paused"; }
      else return;
      last = 0; sync();
    }

    function undo() {
      if (!game.history.length || game.phase === "drop") return;
      Object.assign(game, game.history.pop(), {phase: "fall", fx: null, motion: null, carry: 0, note: "Ход отменён. Попробуйте другую укладку."});
      game.current = piece(game.index); game.pose = spawnPose(game.current);
      last = 0; sync();
    }

    function begin() {
      if (game.phase === "paused") { pause(); return; }
      if (game.phase === "over" || game.phase === "won") reset();
      if (game.phase !== "ready") return;
      game.phase = "fall"; last = 0;
      ui.board.focus({preventScroll: true}); sync();
    }

    function paint() {
      if (closed || !dialog.open) return;
      const g = game, phase = g.phase === "paused" ? g.was : g.phase;
      const keep = ["clear", "settle", "won"].includes(phase) && g.read;
      const y = keep ? g.read.y : trackedRow();
      const view = {grid: g.grid, target: phase === "won" ? null : y};
      if (["ready", "drop", "fall"].includes(phase)) {
        const dy = landing(g.grid, g.current, g.pose.x, g.pose.r, g.pose.y);
        view.p = g.current; view.ghost = dy === null ? null : {...g.pose, y: dy};
        const m = g.motion;
        view.moving = m ? shapeMovement(g.current, m.prev, m.next, limit(m.elapsed / m.ms), m.sign, phase === "drop") : standing(g.current, g.pose);
      }
      if (phase === "clear") {
        view.clear = g.fx.hits.map(hit => hit.y);
        view.wipe = limit((g.fx.elapsed - 320) / 550);
        view.highlight = g.read.marks;
      }
      if (g.phase === "paused") view.overlay = "Пауза";
      else if (phase === "over") view.overlay = "Поле заполнено";
      else if (phase === "won") view.overlay = "Цепочка собрана";
      drawBoard(ui.board, view);
      pictureSmall(ui.piece, piece(g.index + 1));
      readCells(ui.word, keep ? g.read.word : letters(g.grid[y]), keep ? g.read.marks : [], []);
      ui.rowLabel.textContent = keep ? "Последняя прочитанная цепочка" : "Ряд " + (ROWS - y) + " снизу";
    }

    function sync() {
      const g = game, phase = g.phase;
      dialog.dataset.phase = phase;
      ui.step.textContent = "Ходов " + g.moves + " · Снято рядов " + g.lines;
      ui.goalLabel.textContent = row ? "Мотив поля" : "Мотив " + Math.min(g.level + 1, layout.goals.length) + " из " + layout.goals.length;
      setMotif(ui, goalKey());
      ui.pieceName.textContent = typeNames[piece(g.index + 1).shape];
      ui.piece.setAttribute("aria-label", "Следующая фигура · " + ui.pieceName.textContent + ", буквы " + piece(g.index + 1).bases);
      ui.gameNote.textContent = phase === "paused" ? "Игра на паузе." : g.note;
      ui.gameAction.hidden = !["ready", "paused", "won", "over"].includes(phase);
      ui.gameAction.textContent = phase === "ready" ? "Начать игру" : phase === "paused" ? "Продолжить" : "Сыграть снова";
      for (const key of ["left", "right", "turn", "down", "drop"]) ui[key].disabled = phase !== "fall";
      ui.undo.disabled = !g.history.length || phase === "drop";
      ui.pause.disabled = !active(phase) && phase !== "paused";
      ui.pause.textContent = phase === "paused" ? "Продолжить" : "Пауза";
      ui.reset.disabled = phase === "ready";
      ui.board.setAttribute("aria-label", "Цель " + motifs[goalKey()][0] + ". Текущая фигура " + typeNames[g.current.shape] + ", буквы " + g.current.bases + ".");
      paint();
      if (dialog.open && !closed && !document.hidden && active(phase) && !frame) frame = requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      if (closed || !dialog.open || document.hidden || !active(game.phase)) { last = 0; return; }
      const dt = last ? Math.min(now - last, 100) : 0;
      last = now;
      if (game.phase === "fall") {
        if (game.motion) {
          game.motion.elapsed += dt;
          if (game.motion.elapsed >= game.motion.ms) game.motion = null;
          paint();
        }
        // Only automatic gravity in the finale is slower. Soft and hard drops remain immediate.
        const interval = row ? TASK_FALL_MS : FINAL_FALL_MS[game.level];
        game.carry += dt;
        if (game.carry >= interval) { game.carry = 0; move(0, 1); }
      } else if (game.phase === "drop") {
        game.motion.elapsed += dt;
        if (game.motion.elapsed >= game.motion.ms) lock(); else paint();
      } else {
        game.fx.elapsed += dt;
        const duration = game.phase === "clear" ? (reducedMotion.matches ? 480 : 920) : 220;
        if (game.fx.elapsed < duration) paint();
        else if (game.phase === "clear") finishClear(); else next();
      }
      if (!frame && active(game.phase)) frame = requestAnimationFrame(tick);
    }

    function keyboard(event) {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const key = event.code;
      if (key === "Escape") {
        event.preventDefault(); event.stopPropagation(); dialog.close(); return;
      }
      if (key === "Space" && event.target.closest("button")) return;
      if (key === "KeyP") { event.preventDefault(); if (!event.repeat) pause(); return; }
      if (key === "Space" && game.phase === "ready") { event.preventDefault(); begin(); return; }
      if (game.phase !== "fall" || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyZ"].includes(key)) return;
      event.preventDefault(); event.stopPropagation();
      if (key === "ArrowLeft") move(-1, 0);
      else if (key === "ArrowRight") move(1, 0);
      else if (key === "ArrowDown") move(0, 1);
      else if (key === "Space") { if (!event.repeat) drop(); }
      else if (!event.repeat) move(0, 0, key === "KeyZ" ? -1 : 1);
    }
    const actions = {left: () => move(-1,0), right: () => move(1,0), down: () => move(0,1), turn: () => move(0,0,1),
      drop, pause, undo, reset, gameAction: begin, close: () => dialog.close()};
    for (const [key, fn] of Object.entries(actions)) ui[key].onclick = fn;
    function autoPause() { if (active(game.phase)) pause(); }
    function visibility() { if (document.hidden) autoPause(); }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", autoPause);
    dialog.addEventListener("keydown", keyboard);
    const resize = "ResizeObserver" in window ? new ResizeObserver(paint) : null;
    dialog.addEventListener("close", () => {
      closed = true; cancelAnimationFrame(frame); resize?.disconnect();
      document.removeEventListener("visibilitychange", visibility); window.removeEventListener("blur", autoPause);
      dialog.remove(); activeDialog = null;
      if (opener?.isConnected && isGameProfile()) opener.focus({preventScroll: true});
    }, {once: true});
    document.body.append(dialog);
    reset(); dialog.showModal(); resize?.observe(ui.board);
    if (row) begin(); else { ui.gameAction.focus({preventScroll: true}); sync(); }
  }

  window.Practice8Blocks = {
    attachScene,
    openGame,
    close() { if (activeDialog?.open) activeDialog.close(); }
  };
})();
