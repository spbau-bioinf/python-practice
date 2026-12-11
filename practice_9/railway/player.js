/* Игровая сцена после проверки задания. На странице может быть несколько независимых составов. */
(function () {
    "use strict";
    const engine = window.FastaRailwayEngine;
    const rows = window.FastaRailwayRoutes;
    const byFile = new Map(rows.map(row => ["t9_" + row.id + ".py", row]));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const levels = { basic: "Базовый", medium: "Средний", advanced: "Продвинутый" };
    const wakeScenes = new Set();
    let openDialog = null;
    function setText(el, value) { if (el.textContent !== value)
        el.textContent = value; }
    function parts(root) {
        const found = new Map([...root.querySelectorAll("[data-rail]")].map(el => [el.dataset.rail, el]));
        return name => found.get(name);
    }
    function element(tag, className, value) {
        const el = document.createElement(tag);
        if (className)
            el.className = className;
        if (value !== undefined)
            el.textContent = value;
        return el;
    }
    function clock(t) {
        const n = Math.floor(t);
        return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
    }
    function frameLoop(enabled, advance) {
        let frame = 0, last = null;
        function tick(now) {
            frame = 0;
            if (!enabled() || document.hidden) {
                last = null;
                return;
            }
            const dt = last === null ? 0 : Math.min(.1, (now - last) / 1000);
            last = now;
            advance(dt);
            if (enabled())
                frame = requestAnimationFrame(tick);
            else
                last = null;
        }
        return {
            start() { if (!frame && enabled() && !document.hidden)
                frame = requestAnimationFrame(tick); },
            stop() { if (frame)
                cancelAnimationFrame(frame); frame = 0; last = null; }
        };
    }
    function renderWhenFontsLoad(yard, redraw) {
        if (document.fonts)
            document.fonts.ready.then(() => {
                if (yard.cv.isConnected) {
                    yard.key = "";
                    redraw();
                }
            });
    }
    function showWaybill($, v, s, st, ends) {
        const detail = $("railMeta"), links = $("railStops");
        const source = s.region.name, stock = engine.locos[st.consist.stock];
        const count = st.noTrain ? "состав отсутствует" : !st.consist.cars.length ? "без вагонов" :
            "грузовых " + st.consist.loads + (st.consist.service ? " · служебных " + st.consist.service : "");
        setText(detail, source + "  /  " + (st.noTrain ? count : stock + " · " + count));
        const received = (v.receipts || {}), stopKey = JSON.stringify([ends, received]);
        if (links.dataset.key !== stopKey) {
            links.dataset.key = stopKey;
            links.replaceChildren(...["U", "M", "D"].map((key, i) => {
                const tag = document.createElement("span"), num = document.createElement("b"), text = document.createElement("span");
                num.style.setProperty("--station-color", engine.platformStyle[key][1]);
                num.textContent = engine.platformStyle[key][0];
                const tags = received[key] || [];
                text.textContent = ends[i] + (tags.length ? " · " + tags.join(", ") : "");
                tag.append(num, text);
                return tag;
            }));
        }
    }
    function receipts(events, count, task) {
        const groups = { U: [], M: [], D: [] };
        for (const e of events.slice(0, count)) {
            if (!groups[e.to])
                continue;
            groups[e.to].push(e.id);
            if (task === "07_1_medium" && e.to === "D")
                groups.U.push("W " + e.id);
        }
        return groups;
    }
    function board(manual) {
        const box = element("div", "p9r-board");
        box.innerHTML =
            '<div class="p9r-head"><h3 data-rail="boardTitle">Путевая схема</h3>' +
                (manual ? '' : '<button type="button" class="p9r-quiet" data-rail="atlas">Атлас путей</button>') +
                '<span class="p9r-counter" data-rail="counter"></span></div>' +
                '<p class="p9r-meta" data-rail="railMeta"></p>' +
                '<canvas class="p9r-map" data-rail="yard" role="img" aria-label="Железнодорожный узел"></canvas>' +
                '<div class="p9r-strip"><div class="p9r-stops" data-rail="railStops" aria-label="Платформы и прибывшие записи"></div>' +
                (manual ? '' : '<button type="button" class="p9r-quiet" data-rail="jump" hidden>Показать манёвр</button>') + '</div>' +
                '<div class="p9r-callout"><span class="p9r-tag" data-rail="stageTag"></span><div><strong data-rail="cargo"></strong><p data-rail="motionNote"></p></div></div>';
        return box;
    }
    function mountDialog(title, opener, onClose) {
        if (openDialog)
            openDialog.close();
        const dialog = element("dialog", "p9r-dialog");
        dialog.setAttribute("aria-label", title);
        const head = element("header", "p9r-modal-head");
        const titleBox = element("div");
        titleBox.append(element("p", "p9r-kicker", "FASTA-экспресс"), element("h2", "", title));
        const close = element("button", "p9r-quiet", "Закрыть");
        close.type = "button";
        close.addEventListener("click", () => dialog.close());
        head.append(titleBox, close);
        dialog.append(head);
        document.body.append(dialog);
        openDialog = dialog;
        dialog.addEventListener("close", () => {
            if (openDialog === dialog)
                openDialog = null;
            if (onClose)
                onClose();
            dialog.remove();
            if (!openDialog && opener?.isConnected && opener.getClientRects().length)
                opener.focus({ preventScroll: true });
            wakeScenes.forEach(wake => wake());
        }, { once: true });
        dialog.addEventListener("click", ev => {
            if (ev.target !== dialog)
                return;
            const r = dialog.getBoundingClientRect();
            if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
                dialog.close();
        });
        return dialog;
    }
    function openAtlas(row, opener) {
        const dialog = mountDialog("Атлас путей", opener);
        const bar = element("div", "p9r-atlas-tools");
        const label = element("label", "", "Уровень ");
        const select = element("select");
        for (const [key, name] of Object.entries(levels))
            select.add(new Option(name, key));
        select.value = row?.level || window.practiceSettings?.().track || "basic";
        if (!select.value)
            select.value = "basic";
        label.append(select);
        bar.append(element("span", "", "Выберите маршрут, чтобы открыть задание."), label);
        const cards = element("div", "p9r-atlas-cards");
        const fill = () => {
            cards.replaceChildren();
            for (const item of rows.filter(r => r.level === select.value)) {
                const card = element("a", "p9r-card");
                card.href = item.href;
                if (row?.id === item.id)
                    card.setAttribute("aria-current", "true");
                const thumb = element("canvas");
                thumb.setAttribute("aria-hidden", "true");
                const cap = element("span");
                const spec = engine.mapSpec(item);
                cap.append(element("strong", "", "9." + item.n + (item.star ? " ★" : ".1") + " · " + item.title), element("small", "", engine.railTitle(spec)));
                card.append(thumb, cap);
                card.addEventListener("click", ev => {
                    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey)
                        return;
                    if (item.star)
                        document.querySelector('.tb-star-btn[aria-pressed="false"]')?.click();
                    dialog.close();
                });
                cards.append(card);
                engine.routeThumbnail(thumb, spec);
            }
        };
        select.addEventListener("change", fill);
        dialog.append(bar, cards);
        fill();
        dialog.showModal();
    }
    function episodeLengths(row, events) {
        const plan = engine.mapSpec(row), marks = [0];
        for (const e of events) {
            const travel = plan.action === "shunt" ? 7.8 :
                ["meet", "crane", "reserve", "couple"].includes(plan.action) ? 6.9 : 5.8;
            const seconds = e.to === "W" ? 3 : e.to === "H" ? 4.4 :
                travel + plan.level * .28 + (e.alt ? .35 : 0);
            marks.push(marks.at(-1) + seconds);
        }
        return marks;
    }
    function attachScene(block) {
        const row = byFile.get(block.dataset.file);
        if (!row)
            return null;
        const spec = engine.mapSpec(row), host = element("section", "p9r-scene");
        host.setAttribute("aria-label", "FASTA-экспресс · " + row.title);
        const status = element("p", "p9r-result");
        status.setAttribute("role", "status");
        host.append(status, board(false));
        const controls = element("div", "p9r-transport");
        controls.hidden = true;
        controls.innerHTML =
            '<button class="p9r-gold" type="button" data-rail="play">Запустить</button>' +
                '<button type="button" data-rail="prev" aria-label="Предыдущий состав">❮</button>' +
                '<button type="button" data-rail="next" aria-label="Следующий состав">❯</button>' +
                '<input data-rail="seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Положение в сцене">' +
                '<output data-rail="clock"></output><select data-rail="speed" aria-label="Скорость сцены">' +
                '<option value=".75">0,75×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option><option value="2">2×</option></select>';
        host.append(controls);
        block.append(host);
        const $ = parts(host);
        let events = row.good, marks = episodeLengths(row, events), elapsed = 0, run = false;
        let mode = "ready", speed = 1, active = true, onscreen = !("IntersectionObserver" in window);
        let yard = null, lastReadout = "";
        const total = () => marks.at(-1);
        const available = () => ["pass", "retry", "saved"].includes(mode);
        const at = () => {
            const i = Math.max(0, marks.slice(0, -1).findLastIndex(m => m <= elapsed));
            return { i, t: Math.min(1, (elapsed - marks[i]) / (marks[i + 1] - marks[i])) };
        };
        function redraw() {
            if (!active || !yard || host.offsetWidth === 0)
                return;
            const { i, t } = at(), e = events[i];
            const view = { n: row.n, row, ends: row.ends, event: e, t, red: e.fault, manual: false, receipts: receipts(events, i, row.id) };
            const state = yard.draw(view);
            if (!state)
                return;
            const playingScene = available();
            const phase = playingScene ? state.phase : mode === "checking" ? "Проверка" : mode === "unavailable" ? "Ожидание" : "В депо";
            const part = [i, mode, phase, Math.floor(t * 4), elapsed >= total()].join("/");
            if (lastReadout !== part) {
                lastReadout = part;
                if (state.phase === "На месте")
                    view.receipts = receipts(events, i + 1, row.id);
                showWaybill($, view, spec, state, row.ends);
                setText($("boardTitle"), engine.railTitle(spec));
                setText($("counter"), playingScene ? "Состав " + (i + 1) + " / " + events.length : levels[row.level]);
                setText($("stageTag"), phase);
                $("stageTag").classList.toggle("fault", !!e.fault && playingScene);
                setText($("cargo"), playingScene ? e.id + (e.cars.length ? " · " + e.cars.join(" / ") : state.noTrain ? "" : " · без вагонов") : row.title);
                let note;
                if (!playingScene) {
                    note = mode === "checking" ? "Состав ждёт результата проверки Python." :
                        mode === "unavailable" ? "Когда проверка будет доступна, запустите её ещё раз." : "Нажмите «Проверить» под кодом, чтобы отправить состав.";
                }
                else {
                    note = t > .66 || elapsed >= total() || e.to === "W" || (e.to === "H" && !e.fault) ? e.note : engine.operations[state.act][1];
                    if (row.id === "07_1_medium" && mode !== "retry" && e.id === "d" && t < .67)
                        note = "Обе строки, GG и CC, движутся на выход под одним идентификатором d.";
                    if (state.act === "meet" && e.alt && t < .67)
                        note = row.n === 8 ? "Запись есть только в новом отчёте. Поезд подходит по его ветке." : "Состав со второго пути привозит таблицу для последующей сверки.";
                    if (state.phase === "Нет пары")
                        note = "Соседний путь пуст. Во втором файле у этой записи нет пары.";
                }
                setText($("motionNote"), note);
                $("yard").setAttribute("aria-label", [engine.railTitle(spec), phase, note].join(". "));
            }
            if (!playingScene)
                return;
            $("seek").value = Math.round(elapsed * 1000 / total());
            $("seek").setAttribute("aria-valuetext", "Состав " + (i + 1) + " из " + events.length + ", " + clock(elapsed));
            setText($("clock"), clock(elapsed >= total() ? Math.ceil(total()) : elapsed) + " / " + clock(Math.ceil(total())));
            setText($("play"), run ? "Пауза" : elapsed >= total() ? "Повторить" : elapsed ? "Продолжить" : "Запустить");
            $("prev").disabled = elapsed <= 0;
            $("next").disabled = elapsed >= total();
        }
        const timer = frameLoop(() => active && onscreen && !openDialog && available() && run && host.offsetWidth > 0, dt => {
            elapsed = Math.min(total(), elapsed + dt * speed);
            if (elapsed >= total())
                run = false;
            redraw();
        });
        yard = new engine.Yard($("yard"), redraw, () => { });
        const wake = () => { redraw(); timer.start(); };
        wakeScenes.add(wake);
        renderWhenFontsLoad(yard, redraw);
        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(([entry]) => {
                onscreen = entry.isIntersecting;
                if (onscreen)
                    wake();
                else
                    timer.stop();
            });
            observer.observe($("yard"));
        }
        function seek(time, play = false) {
            timer.stop();
            elapsed = Math.max(0, Math.min(time, total()));
            run = play;
            wake();
        }
        $("play").onclick = () => seek(elapsed >= total() ? 0 : elapsed, !run);
        $("prev").onclick = () => { const { i, t } = at(); seek(marks[t > .09 ? i : Math.max(0, i - 1)]); };
        $("next").onclick = () => seek(marks[Math.min(at().i + 1, events.length)]);
        $("seek").oninput = () => seek(Number($("seek").value) * total() / 1000);
        $("speed").onchange = () => { speed = Number($("speed").value); };
        $("atlas").onclick = () => openAtlas(row, $("atlas"));
        $("jump").onclick = () => {
            let i = 0;
            if (mode === "retry")
                i = events.findIndex(e => e.fault);
            else if (spec.action === "reserve")
                i = events.findIndex(e => e.alt);
            else if (spec.action === "meet")
                i = events.findIndex(e => !e.alt && e.to === "M");
            else if (spec.action === "post")
                i = events.findIndex(e => ["INFO", "WARNING", "ERROR", "журнал"].includes(e.id));
            else if (spec.action === "crane")
                i = events.findIndex(e => e.id === "seq2");
            i = Math.max(0, i);
            const late = mode === "retry" && ["uncouple", "split", "erase", "order", "bypass", "miss", "stream", "wrongline"].includes(spec.error);
            const offset = reduce.matches ? (late ? .82 : spec.action === "shunt" ? .54 : .56) : (spec.action === "shunt" ? .25 : late ? .38 : .27);
            seek(marks[i] + (marks[i + 1] - marks[i]) * offset, !reduce.matches);
        };
        reduce.addEventListener("change", () => { if (reduce.matches && run)
            seek(total()); });
        return {
            update(next, detail = {}) {
                mode = next;
                host.dataset.railState = mode;
                lastReadout = "";
                events = mode === "retry" ? row.bad : row.good;
                marks = episodeLengths(row, events);
                const tested = Number.isInteger(detail.total) ? " · Тесты " + detail.passed + " из " + detail.total : "";
                const statusText = { ready: "FASTA-экспресс", checking: "Проверяем решение", unavailable: "Проверка недоступна", saved: "Задача решена", pass: "Задача решена", retry: "Пример ошибки в этой задаче" };
                setText(status, statusText[mode] + (mode === "retry" || mode === "pass" ? tested : ""));
                controls.hidden = !available();
                $("jump").hidden = !available();
                setText($("jump"), mode === "retry" ? "К моменту ошибки" : "Показать манёвр");
                const result = mode === "pass" || mode === "retry";
                seek(mode === "saved" || result && reduce.matches ? total() : 0, result && !reduce.matches);
            },
            setActive(value) {
                active = value;
                if (active)
                    wake();
                else
                    timer.stop();
            }
        };
    }
    const manifest = [
        { id: "a", cars: ["acgt"], file: "north.fasta" }, { id: "b", cars: ["AXG"], file: "north.fasta" },
        { id: "c", cars: [], file: "north.fasta" }, { id: "d", cars: ["GG", "CC"], file: "north.fasta" },
        { id: "e", cars: ["A", "T"], file: "reserve.fasta" }, { id: "f", cars: ["GGG"], file: "reserve.fasta" },
        { id: "g", cars: ["c", "gat"], file: "reserve.fasta" }
    ];
    const platforms = { U: "Журнал", M: "Короткие", D: "Длинные" };
    function openShift(opener, onWin) {
        let game, yard = null, deskKey = "", dataKey = "";
        const dialog = mountDialog("Смена диспетчера", opener, () => {
            timer.stop();
            yard?.resize.disconnect();
            reduce.removeEventListener("change", motionChange);
            document.removeEventListener("visibilitychange", visibility);
        });
        dialog.classList.add("p9r-shift");
        const rules = element("div", "p9r-rules");
        rules.innerHTML = '<span><b>Короткие</b> 1–3 буквы</span><span><b>Длинные</b> от 4 букв</span><span><b>Журнал</b> пусто или буквы вне ACGT</span>';
        const main = element("div", "p9r-shift-layout");
        const queue = element("aside", "p9r-queue");
        queue.innerHTML = '<h3>Очередь составов</h3><p data-rail="fileStatus"></p><ol data-rail="queue"></ol>';
        const console = element("div", "p9r-console");
        const scene = board(true), levers = element("div", "p9r-levers");
        levers.innerHTML =
            '<button type="button" data-rail="sA"><span>Стрелка А</span><b></b></button>' +
                '<button type="button" data-rail="sB"><span>Стрелка Б</span><b></b></button>' +
                '<button type="button" class="p9r-gold" data-rail="dispatch">Дать зелёный</button>';
        scene.append(levers);
        const records = element("section", "p9r-records");
        records.innerHTML =
            '<div class="p9r-shift-status"><h3 data-rail="progress"></h3><button type="button" data-rail="pauseGame" hidden>Пауза</button>' +
                '<button type="button" data-rail="resetGame">Сначала</button></div>' +
                '<div class="p9r-sheets"><section><h4>Отчёт</h4><pre data-rail="report"></pre></section>' +
                '<section><h4>Журнал смены</h4><pre data-rail="log"></pre></section></div>';
        console.append(scene, records, element("p", "p9r-help", "Клавиши 1 и 2 переводят стрелки. Пробел на схеме отправляет состав."));
        const announce = element("p", "p9r-sr");
        announce.setAttribute("role", "status");
        announce.dataset.rail = "announce";
        main.append(queue, console);
        dialog.append(rules, main, announce);
        const $ = parts(dialog);
        const speak = message => setText($("announce"), message);
        function resetGame() {
            game = { index: 0, phase: "ready", a: false, b: false, reserve: false, ride: null, move: 0, paused: false,
                tickets: [], logs: [], mistakes: 0, completed: 0, notice: "" };
        }
        function rowOutcome(r) {
            const seq = r.cars.join("").toUpperCase();
            if (!seq)
                return { to: "U", why: "пустая запись", len: 0 };
            const m = seq.match(/[^ACGT]/);
            if (m)
                return { to: "U", why: "буква " + m[0] + " недопустима", len: seq.length };
            return { to: seq.length < 4 ? "M" : "D", why: "длина " + seq.length, len: seq.length };
        }
        function gameRoute() { return game.a ? "U" : game.b ? "D" : "M"; }
        function trainAt() { return manifest[Math.min(game.index, manifest.length - 1)]; }
        function flip(key) {
            if (game.phase !== "ready" || game.paused || (key === "Б" && game.a))
                return;
            if (key === "А")
                game.a = !game.a;
            else
                game.b = !game.b;
            game.notice = "";
            render();
            speak("Маршрут на платформу «" + platforms[gameRoute()] + "».");
        }
        function depart() {
            const g = game;
            if (!dialog.open)
                return;
            if (g.paused) {
                g.paused = false;
                render();
                schedule();
                return;
            }
            if (g.phase === "won") {
                resetGame();
                render();
                return;
            }
            if (g.phase === "depot") {
                g.reserve = true;
                g.logs.push("WARNING west.fasta: нет файла. Открыт reserve.fasta.");
                g.phase = "ready";
                g.notice = "Состав прибыл из запасного депо.";
                render();
                return;
            }
            if (g.phase === "arrived") {
                g.index++;
                g.ride = null;
                g.move = 0;
                g.notice = "";
                g.phase = g.index === 4 && !g.reserve ? "depot" : "ready";
                render();
                return;
            }
            if (g.phase === "wrong") {
                g.phase = "return";
                g.move = 1;
                g.notice = "";
                if (reduce.matches)
                    finishMovement();
                render();
                schedule();
                return;
            }
            if (g.phase !== "ready")
                return;
            const t = trainAt();
            g.ride = { id: t.id, cars: t.cars, alt: t.file === "reserve.fasta", to: gameRoute() };
            g.phase = "moving";
            g.move = 0;
            g.notice = "";
            if (reduce.matches)
                finishMovement();
            render();
            schedule();
        }
        function finishMovement() {
            const g = game;
            if (g.phase === "return") {
                g.phase = "ready";
                g.ride = null;
                g.move = 0;
                g.notice = "Состав вернулся. Стрелки снова доступны.";
                speak(g.notice);
                return;
            }
            if (g.phase !== "moving")
                return;
            g.move = 1;
            const t = trainAt(), out = rowOutcome(t);
            if (g.ride.to !== out.to) {
                g.phase = "wrong";
                g.mistakes++;
                g.notice = "Состав " + t.id + " прибыл на платформу «" + platforms[g.ride.to] + "». Нужен путь «" + platforms[out.to] + "» — " + out.why + ".";
                speak(g.notice);
                return;
            }
            g.completed++;
            g.tickets.push({ id: t.id, file: t.file, len: out.len, to: out.to });
            if (out.to === "U")
                g.logs.push("WARNING " + t.id + ": " + out.why + ".");
            g.notice = "Состав " + t.id + " принят. " + (out.to === "U" ? "В журнале появилась причина пропуска." : "В отчёт добавлена длина " + out.len + ".");
            if (g.completed === manifest.length) {
                g.phase = "won";
                onWin();
                const good = g.tickets.filter(r => r.to !== "U").length;
                g.logs.push("INFO принято: " + good + ", пропущено: " + (g.completed - good) + ".");
                g.notice = "Смена завершена. В отчёте " + good + " записей, в журнале — причины двух пропусков и переход на запасной файл.";
            }
            else
                g.phase = "arrived";
            speak(g.notice);
        }
        function pauseShift() {
            if (!["moving", "return"].includes(game.phase))
                return;
            game.paused = !game.paused;
            render();
            schedule();
        }
        function gameData() {
            const g = game, t = trainAt();
            const key = [g.index, g.phase, g.completed, g.reserve, g.logs.length].join("/");
            if (dataKey === key)
                return;
            dataKey = key;
            $("queue").replaceChildren(...manifest.map((m, i) => {
                const el = document.createElement("li"), name = document.createElement("b"), text = document.createElement("span"), sub = document.createElement("small");
                const done = i < g.completed, current = i === g.index && !done && g.phase !== "depot";
                el.className = "ticket" + (done ? " done" : current ? " active" : "");
                name.textContent = m.id;
                text.textContent = done ? platforms[g.tickets[i].to] : current ? "У семафора" : "В очереди";
                sub.textContent = m.file;
                text.append(sub);
                el.append(name, text);
                return el;
            }));
            setText($("fileStatus"), g.phase === "depot" ? "Основное депо недоступно" : g.phase === "won" ? "Оба рейса завершены" : t.file);
            setText($("progress"), "Принято составов " + g.completed + " из " + manifest.length);
            const good = g.tickets.filter(t => t.to !== "U");
            setText($("report"), good.length ? "файл\tid\tдлина\n" + good.map(t => [t.file, t.id, t.len].join("\t")).join("\n") : "Отчёт ждёт первую запись.");
            setText($("log"), g.logs.length ? g.logs.join("\n") : "В журнале пока нет записей.");
        }
        function drawGame() {
            const g = game, t = trainAt(), sel = g.ride?.to || gameRoute(), isDepot = g.phase === "depot", noInput = g.phase !== "ready";
            const car = isDepot ? { id: "west.fasta", cars: [], alt: false, to: "W" } : g.ride || { id: t.id, cars: t.cars, alt: t.file === "reserve.fasta", to: sel };
            const pos = g.ride ? g.move : 0;
            const view = { n: 9, backup: g.reserve, ends: [platforms.U, platforms.M, platforms.D], event: car, t: pos,
                red: g.phase === "wrong", select: sel, waiting: isDepot || g.phase === "ready", manual: true, moving: ["moving", "return"].includes(g.phase) && !g.paused, bTurn: g.b,
                receipts: receipts(g.tickets, g.tickets.length, null) };
            const state = yard.draw(view);
            if (!state)
                return;
            const key = ["g", g.phase, g.index, g.a, g.b, g.notice, g.paused].join("/");
            if (key !== deskKey) {
                deskKey = key;
                showWaybill($, view, yard.model.spec, state, view.ends);
                setText($("boardTitle"), yard.model.title);
                setText($("counter"), g.phase === "won" ? "Смена закрыта" : isDepot ? "Вызов резерва" : "Состав " + (g.index + 1) + " / " + manifest.length);
                const tag = { ready: "На отправлении", moving: "Зелёный сигнал", return: "Возврат", wrong: "Чужой путь", arrived: "Прибытие", depot: "Нет файла", won: "Готово" };
                setText($("stageTag"), g.paused ? "Пауза" : tag[g.phase]);
                $("stageTag").classList.toggle("fault", g.phase === "wrong" || isDepot);
                setText($("cargo"), isDepot ? "Запрос файла west.fasta" : g.phase === "won" ? "Сводка смены" : ">" + t.id + "  ·  " + (t.cars.join("  /  ") || "пустая запись"));
                const standard = {
                    ready: "Маршрут выставлен на платформу «" + platforms[sel] + "». Проверьте груз и дайте зелёный.",
                    moving: "Состав идёт на платформу «" + platforms[sel] + "».", return: "Локомотив возвращается по тому же пути.",
                    depot: "Основной файл отсутствует. В запасном депо готов reserve.fasta.", won: g.notice, wrong: g.notice, arrived: g.notice
                };
                const msg = g.paused ? "Движение приостановлено." : g.notice || standard[g.phase];
                setText($("motionNote"), msg);
                $("yard").setAttribute("aria-label", $("cargo").textContent + ". " + msg);
                setText($("sA").querySelector("b"), g.a ? "В журнал" : "На сортировку");
                setText($("sB").querySelector("b"), g.b ? "Длинные" : "Короткие");
                $("sA").disabled = noInput;
                $("sB").disabled = noInput || g.a;
                $("sA").setAttribute("aria-pressed", g.a);
                $("sB").setAttribute("aria-pressed", g.b);
                const actions = { ready: "Дать зелёный", moving: "В пути", return: "Возвращается", wrong: "Вернуть состав", arrived: "Следующий состав", depot: "Вызвать резерв", won: "Новая смена" };
                setText($("dispatch"), g.paused ? "Продолжить" : actions[g.phase]);
                $("dispatch").disabled = ["moving", "return"].includes(g.phase) && !g.paused;
                $("pauseGame").hidden = !["moving", "return"].includes(g.phase);
                setText($("pauseGame"), g.paused ? "Продолжить" : "Пауза");
            }
            gameData();
        }
        function render() { if (yard && dialog.open)
            drawGame(); }
        const moving = () => dialog.open && !game.paused && ["moving", "return"].includes(game.phase);
        const timer = frameLoop(moving, dt => {
            game.move = Math.min(1, Math.max(0, game.move + (game.phase === "moving" ? dt / 3.35 : -dt / 1.95)));
            if (game.phase === "moving" && game.move >= 1 || game.phase === "return" && game.move <= 0)
                finishMovement();
            render();
        });
        function schedule() { if (moving())
            timer.start();
        else
            timer.stop(); }
        function visibility() { if (document.hidden)
            timer.stop();
        else {
            render();
            schedule();
        } }
        function motionChange() {
            if (reduce.matches && ["moving", "return"].includes(game.phase)) {
                game.paused = false;
                finishMovement();
            }
            render();
            schedule();
        }
        $("sA").onclick = () => flip("А");
        $("sB").onclick = () => flip("Б");
        $("dispatch").onclick = depart;
        $("pauseGame").onclick = pauseShift;
        $("resetGame").onclick = () => { timer.stop(); resetGame(); deskKey = ""; dataKey = ""; render(); speak("Началась новая смена."); };
        dialog.addEventListener("keydown", ev => {
            if (ev.defaultPrevented || ev.metaKey || ev.shiftKey || ev.ctrlKey || ev.altKey || ev.repeat)
                return;
            if (ev.code === "Digit1" || ev.code === "Digit2") {
                ev.preventDefault();
                flip(ev.code === "Digit1" ? "А" : "Б");
            }
            if (ev.code === "Space" && !ev.target.closest("button,a,summary")) {
                ev.preventDefault();
                depart();
            }
        });
        $("yard").tabIndex = 0;
        resetGame();
        yard = new engine.Yard($("yard"), render, flip);
        reduce.addEventListener("change", motionChange);
        document.addEventListener("visibilitychange", visibility);
        dialog.showModal();
        render();
        renderWhenFontsLoad(yard, render);
        $("yard").focus({ preventScroll: true });
    }
    window.Practice9Railway = Object.freeze({ attachScene, openShift, openAtlas, close() { openDialog?.close(); } });
})();
