/* Геометрия путей, ландшафты, составы и манёвры «FASTA-экспресса». */
(function () {
    "use strict";
    const bound = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const ease = t => t * t * (3 - 2 * t);
    function railMeasure(pts) {
        const length = [0];
        for (let i = 1; i < pts.length; i++)
            length.push(length[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        return { pts, length, total: length.at(-1) };
    }
    function trackPoint(path, d) {
        const arr = path.length, pt = path.pts;
        let lo = 1, hi = arr.length - 1;
        while (lo < hi) {
            const m = (lo + hi) >> 1;
            if (arr[m] < d)
                lo = m + 1;
            else
                hi = m;
        }
        const i = lo, dx = pt[i][0] - pt[i - 1][0], dy = pt[i][1] - pt[i - 1][1];
        const t = (d - arr[i - 1]) / Math.max(arr[i] - arr[i - 1], .001);
        return [pt[i - 1][0] + dx * t, pt[i - 1][1] + dy * t, Math.atan2(dy, dx)];
    }
    class RailSurface {
        constructor(canvas, refresh, onSwitch) {
            this.cv = canvas;
            this.g = canvas.getContext("2d");
            this.key = "";
            this.model = null;
            this.refresh = refresh;
            this.base = document.createElement("canvas");
            this.resize = new ResizeObserver(() => { this.key = ""; refresh(); });
            this.resize.observe(canvas);
            canvas.addEventListener("pointerup", e => {
                if (!this.model)
                    return;
                const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
                for (const pin of this.pins || [])
                    if (Math.abs(x - pin.x) < 22 && Math.abs(y - pin.y) < 24)
                        onSwitch(pin.key);
            });
        }
        trace(g, pts) { g.beginPath(); for (let i = 0; i < pts.length; i++) {
            if (i)
                g.lineTo(...pts[i]);
            else
                g.moveTo(...pts[i]);
        } }
        box(g, x, y, w, h, r, fill, stroke) {
            g.beginPath();
            g.roundRect(x, y, w, h, r);
            if (fill) {
                g.fillStyle = fill;
                g.fill();
            }
            if (stroke) {
                g.strokeStyle = stroke;
                g.lineWidth = 1;
                g.stroke();
            }
        }
        txt(g, s, x, y, color, size = 12, align = "left", weight = 600) {
            g.fillStyle = color;
            g.textAlign = align;
            g.textBaseline = "middle";
            g.font = weight + " " + size + 'px "JetBrains Mono",Consolas,monospace';
            g.fillText(s, x, y);
        }
        clipLabel(g, text, max) {
            if (g.measureText(text).width <= max)
                return text;
            let s = text;
            while (s.length > 1 && g.measureText(s + "…").width > max)
                s = s.slice(0, -1);
            return s + "…";
        }
        line(g, x1, y1, x2, y2, c, wide = 1) { g.strokeStyle = c; g.lineWidth = wide; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
        rails(g, pts, s) {
            const path = railMeasure(pts);
            this.trace(g, pts);
            g.strokeStyle = "#18342e";
            g.lineWidth = 19 * s;
            g.lineJoin = "round";
            g.lineCap = "butt";
            g.stroke();
            g.strokeStyle = "#587265";
            g.lineWidth = 2.2 * s;
            g.beginPath();
            for (let d = 3; d < path.total; d += 8 * s) {
                const [x, y, a] = trackPoint(path, d), nx = -Math.sin(a) * 7 * s, ny = Math.cos(a) * 7 * s;
                g.moveTo(x + nx, y + ny);
                g.lineTo(x - nx, y - ny);
            }
            g.stroke();
            for (const sign of [-1, 1]) {
                g.beginPath();
                pts.forEach((v, i) => {
                    const u = pts[Math.max(0, i - 1)], z = pts[Math.min(pts.length - 1, i + 1)], a = Math.atan2(z[1] - u[1], z[0] - u[0]), pad = 3.4 * s * sign;
                    const x = v[0] - Math.sin(a) * pad, y = v[1] + Math.cos(a) * pad;
                    if (i)
                        g.lineTo(x, y);
                    else
                        g.moveTo(x, y);
                });
                g.strokeStyle = "#a5b6a3";
                g.lineWidth = 1.6 * s;
                g.stroke();
            }
        }
    }
    // Routes are stored as sequences of physical junctions. Shared edges have one rail bed.
    const blueprints = {
        lagoon: ["Кольцо у озера",
            "I 12 70 0;J 31 70 0;A 56 70 -2;B 81 59 -34;C 80 29 -147;E 54 28 174;F 35 42 110;M 46 53 5;U 90 77 0;D 70 87 3;R 15 48 24;X 51 84 14",
            "IJABCEFM IJAU IJAD", "RJ", "JX"],
        quay: ["Портовый тупик",
            "I 14 29 3;J 31 32 15;A 48 53 20;B 69 57 -13;M 88 34 -35;U 73 78 7;D 88 61 -5;R 12 12 8;X 76 41 -8;T 56 25 0",
            "IJABM IJAU IJABD", "RJ", "AX", "JT"],
        trestle: ["Линия через два моста",
            "I 11 76 -16;J 26 60 -34;A 41 36 -20;B 60 41 37;C 74 65 21;M 90 61 -19;U 72 22 -6;D 88 83 0;R 14 46 -2;X 48 17 -8",
            "IJABCM IJAU IJABCD", "RJ", "AX", "JC"],
        terraces: ["Горная подкова",
            "I 13 77 0;J 34 76 -5;A 67 72 -8;B 84 50 -86;C 67 29 176;M 30 35 160;U 85 84 0;D 40 14 182;R 11 56 19;X 66 86 5",
            "IJABCM IJAU IJABCD", "RJ", "JX"],
        eight: ["Двухъярусная восьмёрка",
            "I 12 70 6;J 28 72 -3;A 51 52 -43;B 74 24 -4;C 87 44 92;E 74 74 165;F 53 57 -143;M 23 25 -170;U 79 12 -5;D 87 84 12;R 14 87 -18;X 42 86 9",
            "IJABCEFM IJABU IJABCED", "RJ", "JX"],
        island: ["Два берега",
            "I 12 51 0;J 25 51 0;A 45 26 -6;B 70 31 24;E 45 76 7;F 67 73 -15;C 81 51 0;M 92 50 0;U 70 15 0;D 81 85 -1;R 12 75 -30;X 57 45 0",
            "IJABCM IJAU IJEFD", "RJ", "AX", "FC"],
        fork: ["Треугольник депо",
            "I 12 75 -9;J 29 68 -20;A 53 31 -4;B 76 65 15;M 90 75 13;U 71 16 -9;D 63 81 -5;R 13 45 30;X 47 16 -20",
            "IJABM IJAU IJD", "RJ", "AX", "DB"],
        terminal: ["Торцевой вокзал",
            "I 86 80 -152;J 70 63 -154;A 48 44 180;B 37 45 180;M 13 44 180;U 18 20 180;D 15 68 180;R 88 42 166;X 55 77 172;T 19 32 180;V 17 58 180",
            "IJABM IJAU IJABD", "RJ", "JX", "AT BV"],
        delta: ["Рукава дельты",
            "I 11 35 7;J 27 38 9;A 44 47 24;B 61 66 13;M 88 74 1;E 58 29 -16;U 84 24 5;F 63 49 -6;D 87 49 1;R 14 68 -20;X 55 79 35",
            "IJABM IJAEU IJAFD", "RJ", "AX", "EF"],
        saw: ["Зигзаг на перевале",
            "I 12 79 0;J 35 79 -2;A 76 69 -17;B 74 48 176;C 33 46 -165;E 30 23 -18;M 82 18 -4;U 90 81 0;D 13 35 -157;R 14 62 12;X 62 88 3",
            "IJABCEM IJAU IJABCD", "RJ", "JX"],
        scales: ["Весовая эстакада",
            "I 11 68 -5;J 28 62 -22;A 43 41 -4;B 65 40 0;C 78 54 34;M 88 75 32;U 79 22 -18;D 87 53 10;R 12 30 22;E 51 73 0;X 60 24 -8",
            "IJABCM IJABU IJABCD", "RJ", "AX", "JEC"],
        junction: ["Скрещение магистралей",
            "I 12 80 -10;J 28 73 -18;A 52 50 -31;B 69 34 -20;M 87 28 -4;U 66 15 -18;D 85 79 9;R 14 23 14;K 38 36 27;X 55 81 7",
            "IJABM IJAU IJAD", "RKA", "JX", "KA"],
        canyon: ["Разъезд в ущелье",
            "I 11 21 24;J 27 36 28;A 41 57 25;B 62 71 -7;M 88 48 -22;E 50 33 -3;F 71 40 18;U 85 26 -8;D 76 83 4;R 12 50 -19;X 40 79 33",
            "IJABM IJEFU IJABD", "RJ", "AX", "EFM"],
        spiral: ["Спуск по спирали",
            "I 12 78 0;J 28 78 0;A 66 78 -4;B 85 57 -82;C 74 24 -161;E 44 25 166;F 35 46 99;M 61 52 -10;U 89 83 0;D 36 12 178;R 12 60 17;X 53 87 2",
            "IJABCEFM IJAU IJABCED", "RJ", "JX"],
        mail: ["Почтовый обход",
            "I 13 36 1;J 29 36 0;A 46 36 0;B 64 37 7;M 88 48 18;C 46 69 17;E 63 74 0;U 83 68 -10;D 80 19 -8;R 13 15 12;X 55 15 -7",
            "IJACEBM IJCEU IJABD", "RJ", "AX", "AB"],
        basin: ["Сухой док",
            "I 14 24 0;J 34 24 0;A 64 26 4;B 82 48 85;C 64 74 177;M 25 70 184;U 88 18 -5;D 51 87 179;R 14 47 -21;X 47 48 28",
            "IJABCM IJAU IJABCD", "RJ", "JX"]
    };
    const palettes = [
        { name: "Озёрный край", ground: "#445b42", light: "#70835c", shade: "#263e35", water: "#25576a", glint: "#83b8bb", accent: "#f6cf78", stock: "steam" },
        { name: "Грузовая гавань", ground: "#554f43", light: "#857761", shade: "#3b3733", water: "#234f61", glint: "#6b9aa5", accent: "#ffd08f", stock: "shunter" },
        { name: "Кирпичный город", ground: "#595650", light: "#898170", shade: "#3d4040", water: "#385966", glint: "#95b8ba", accent: "#e7c89e", stock: "electric" },
        { name: "Северный перевал", ground: "#495660", light: "#82909c", shade: "#293b48", water: "#365a6c", glint: "#afd5d9", accent: "#ffe0ac", stock: "mountain" },
        { name: "Террасы карьера", ground: "#815c42", light: "#ac825a", shade: "#584434", water: "#4a6665", glint: "#acd2c4", accent: "#ffdfa0", stock: "industrial" },
        { name: "Ночная почтовая линия", ground: "#293847", light: "#46586a", shade: "#1b2737", water: "#263f56", glint: "#7792a5", accent: "#f7cd78", stock: "mail" },
        { name: "Речные плавни", ground: "#435943", light: "#71825a", shade: "#2b4539", water: "#225a62", glint: "#89b7aa", accent: "#f4d18c", stock: "survey" },
        { name: "Центральный вокзал", ground: "#434952", light: "#747983", shade: "#30353d", water: "#354d62", glint: "#9cabb7", accent: "#ffe0a2", stock: "express" }
    ];
    // For each section the first three diagrams are regular exercises and the last three are starred.
    const assignments = [
        [["lagoon", "count", "extra"], ["scales", "weigh", "hold"], ["trestle", "scan", "tag"], ["delta", "mark", "offset"], ["spiral", "stamp", "double"], ["junction", "meet", "order"]],
        [["quay", "load", "glue"], ["terminal", "shunt", "hold"], ["mail", "post", "erase"], ["basin", "shunt", "order"], ["island", "sort", "wrongline"], ["fork", "couple", "glue"]],
        [["scales", "weigh", "digits"], ["quay", "load", "hold"], ["basin", "crane", "split"], ["delta", "sort", "header"], ["spiral", "weigh", "fraction"], ["junction", "meet", "header"]],
        [["terraces", "stop", "nameless"], ["canyon", "inspect", "header"], ["trestle", "relay", "halt"], ["scales", "sort", "minus"], ["junction", "reserve", "hold"], ["saw", "weigh", "fraction"]],
        [["fork", "scan", "tag"], ["canyon", "inspect", "bypass"], ["terraces", "mark", "offset"], ["delta", "sort", "generic"], ["scales", "weigh", "zero"], ["saw", "mark", "offset"]],
        [["mail", "post", "uncouple"], ["island", "stamp", "level"], ["terminal", "gate", "bypass"], ["lagoon", "scan", "extra"], ["quay", "post", "level"], ["basin", "shunt", "order"]],
        [["trestle", "scan", "miss"], ["delta", "inspect", "halt"], ["eight", "gate", "bom"], ["island", "stamp", "bypass"], ["scales", "weigh", "wrongscale"], ["spiral", "mark", "offset"]],
        [["terminal", "sort", "stream"], ["mail", "post", "hold"], ["terraces", "relay", "halt"], ["fork", "sort", "stream"], ["canyon", "gate", "bypass"], ["eight", "meet", "wrongline"]]
    ];
    const levelIndex = { basic: 0, medium: 1, advanced: 2 };
    function mapSpec(row) {
        const level = levelIndex[row.level], slot = (row.star ? 3 : 0) + level;
        const [layout, action, error] = assignments[row.n - 1][slot];
        const variant = (row.n - 1) * 6 + slot;
        return { id: row.id, n: row.n, layout, action, error, level, variant, region: palettes[row.n - 1] };
    }
    function railTitle(spec) {
        const local = {
            "03_1_advanced": "Тупик товарной биржи", "05_star_advanced": "Серпантин карьера", "05_1_advanced": "Карьерная подкова",
            "06_star_advanced": "Ночной маневровый парк", "08_1_advanced": "Обход товарного вокзала", "01_1_advanced": "Озёрные мосты"
        };
        return local[spec.id] || blueprints[spec.layout][0];
    }
    function makeNetwork(spec, w, h) {
        const [title, raw, lines, reserve, pocket, extras = ""] = blueprints[spec.layout];
        const nodes = {}, edges = new Map(), outputs = {}, names = ["M", "U", "D"];
        const flipX = !!(spec.variant % 3 === 1), flipY = !!(Math.floor(spec.variant / 3) % 2);
        const xsign = flipX ? -1 : 1, ysign = flipY ? -1 : 1;
        for (const record of raw.split(";")) {
            const [id, sx, sy, sa] = record.split(" ");
            let x = +sx / 100, y = +sy / 100;
            const wave = Math.sin((spec.variant + 1) * 1.32);
            x += .023 * Math.sin(y * Math.PI * 2) * wave;
            y += .029 * Math.sin(x * Math.PI * 2) * Math.cos(spec.variant * .83);
            const a = +sa * Math.PI / 180;
            nodes[id] = [(flipX ? 1 - x : x) * w, (flipY ? 1 - y : y) * h, Math.atan2(ysign * Math.sin(a) * h / 44, xsign * Math.cos(a) * w / 100)];
        }
        function edge(a, b) {
            const key = a + b;
            if (edges.has(key))
                return edges.get(key);
            const p = nodes[a], q = nodes[b], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), arm = l * .42;
            const cx = p[0] + Math.cos(p[2]) * arm, cy = p[1] + Math.sin(p[2]) * arm;
            const ex = q[0] - Math.cos(q[2]) * arm, ey = q[1] - Math.sin(q[2]) * arm;
            const count = Math.max(16, Math.ceil(l / 7)), pts = [];
            for (let i = 0; i <= count; i++) {
                const t = i / count, u = 1 - t;
                pts.push([u * u * u * p[0] + 3 * u * u * t * cx + 3 * u * t * t * ex + t * t * t * q[0], u * u * u * p[1] + 3 * u * u * t * cy + 3 * u * t * t * ey + t * t * t * q[1]]);
            }
            const s = railMeasure(pts);
            edges.set(key, s);
            return s;
        }
        function route(seq) {
            const pts = [], stops = {};
            const p = nodes[seq[0]], reach = Math.max(w * .22, 110);
            pts.push([p[0] - Math.cos(p[2]) * reach, p[1] - Math.sin(p[2]) * reach], [p[0], p[1]]);
            let d = reach;
            stops[seq[0]] = d;
            for (let i = 1; i < seq.length; i++) {
                const e = edge(seq[i - 1], seq[i]);
                pts.push(...e.pts.slice(1));
                d += e.total;
                stops[seq[i]] = d;
            }
            const path = railMeasure(pts);
            path.stops = stops;
            path.seq = seq;
            path.entry = reach;
            return path;
        }
        const hasBays = spec.action === "shunt" || spec.error === "order";
        if (hasBays) {
            const from = nodes.I, angle = from[2];
            for (const [key, sign] of [["l", -1], ["v", 1]]) {
                const offset = sign * Math.min(h * .135, w * .082);
                nodes[key] = [bound(from[0] - Math.sin(angle) * offset, w * .045, w * .955), bound(from[1] + Math.cos(angle) * offset, h * .07, h * .93), angle];
            }
        }
        for (const [i, seq] of lines.split(" ").entries()) {
            const name = names[i], join = seq.indexOf(reserve.at(-1));
            const alt = join >= 0 ? reserve + seq.slice(join + 1) : reserve[0] + seq.slice(1);
            outputs[name] = route(seq);
            outputs["r" + name] = route(alt);
            if (hasBays) {
                outputs["l" + name] = route("l" + seq.slice(1));
                outputs["v" + name] = route("v" + seq.slice(1));
            }
        }
        for (const chain of extras.split(" ").filter(Boolean))
            for (let i = 1; i < chain.length; i++)
                edge(chain[i - 1], chain[i]);
        edge(pocket[0], pocket[1]);
        const spurs = {};
        for (const [key, p] of Object.entries(outputs)) {
            const ix = p.seq.indexOf(pocket[0]);
            if (ix >= 0)
                spurs[key] = route(p.seq.slice(0, ix + 1) + pocket[1]);
        }
        return { w, h, spec, title: railTitle(spec), nodes, edges, outputs, spurs, pocket };
    }
    function seeded(number) {
        let s = (number + 1) >>> 0;
        return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
    }
    function polygon(g, pts, fill, stroke, width = 1) {
        g.beginPath();
        for (let i = 0; i < pts.length; i++)
            i ? g.lineTo(...pts[i]) : g.moveTo(...pts[i]);
        g.closePath();
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (stroke) {
            g.strokeStyle = stroke;
            g.lineWidth = width;
            g.stroke();
        }
    }
    function dot(g, x, y, r, color) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = color; g.fill(); }
    function terrainPainter(yard, g, m) {
        const { w, h, spec } = m, p = spec.region, n = spec.n, small = w < 520, unit = bound(w / 760, .70, 1.22);
        const rnd = seeded(1914 + spec.variant * 17);
        const flipX = spec.variant % 3 === 1, flipY = !!(Math.floor(spec.variant / 3) % 2);
        const xx = f => (flipX ? 1 - f : f) * w, yy = f => (flipY ? 1 - f : f) * h;
        const rawXY = (x, y) => [flipX ? 1 - x / w : x / w, flipY ? 1 - y / h : y / h];
        const shore = new Path2D();
        const zone = (x, y) => {
            if (n === 1) {
                const cx = spec.layout === "lagoon" ? .605 : .56, cy = spec.layout === "lagoon" ? .48 : .71;
                return Math.pow((x - cx) / .242, 2) + Math.pow((y - cy) / .158, 2) < 1 || y > .90 + .055 * Math.sin(x * 11);
            }
            if (n === 2)
                return (x < .58 && y > .63) || (x < .235 && y > .48);
            if (n === 3)
                return y > .88 + .14 * x;
            if (n === 4)
                return Math.abs(x - (.46 + .095 * Math.sin(y * 5.7))) < .035;
            if (n === 5)
                return ((x - .60) / .12) ** 2 + ((y - .85) / .09) ** 2 < 1;
            if (n === 6)
                return y > .88 + .07 * Math.sin(x * 10.4);
            if (n === 7) {
                const x0 = .50 + .12 * Math.sin(y * 5.7);
                return Math.abs(x - x0) < .065 || Math.abs(x - (.22 + .33 * y)) < .035 || Math.abs(x - (.87 - .34 * y + .037 * Math.sin(y * 9))) < .04;
            }
            return false;
        };
        function stream(points, width) {
            const c = new Path2D();
            points.forEach((v, i) => { const a = v.map((t, k) => k % 2 ? yy(t) : xx(t)); if (!i)
                c.moveTo(...a);
            else if (a.length === 2)
                c.lineTo(...a);
            else
                c.bezierCurveTo(...a); });
            g.lineCap = "round";
            g.lineJoin = "round";
            g.strokeStyle = p.shade;
            g.lineWidth = width + 7 * unit;
            g.stroke(c);
            g.strokeStyle = p.glint + "82";
            g.lineWidth = width + 3 * unit;
            g.stroke(c);
            g.strokeStyle = p.water;
            g.lineWidth = width;
            g.stroke(c);
        }
        function dry(x, y) { const [u, v] = rawXY(x, y); return !zone(u, v); }
        const strokeLine = (a, b, c, d, ink, wi = 1) => yard.line(g, a, b, c, d, ink, wi);
        const grad = g.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, p.light);
        grad.addColorStop(.65, p.ground);
        grad.addColorStop(1, p.shade);
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
        // Topographic contour lines, docks, street blocks, scree and flood channels.
        if ([1, 4, 5, 7].includes(n)) {
            const count = n === 5 ? 32 : 22;
            for (let i = 0; i < count; i++) {
                const ax = xx(n === 5 ? .1 : .12), ay = yy(n === 4 ? .09 : .04), rx = (.12 + i * .044) * w, ry = (.13 + i * .051) * h;
                const pts = [];
                for (let j = 0; j <= 96; j++) {
                    const a = j * Math.PI / 48, off = 1 + .09 * Math.sin(3 * a + .4) + .065 * Math.cos(5 * a - .7);
                    pts.push([ax + xdir() * Math.cos(a) * rx * off, ay + ydir() * Math.sin(a) * ry * off]);
                }
                yard.trace(g, pts);
                g.strokeStyle = i % 4 ? p.shade + "62" : p.light + "be";
                g.lineWidth = (i % 4 ? .75 : 1.55) * unit;
                g.stroke();
            }
        }
        function xdir() { return flipX ? -1 : 1; }
        function ydir() { return flipY ? -1 : 1; }
        if (n === 1) {
            const cx = spec.layout === "lagoon" ? .605 : .56, cy = spec.layout === "lagoon" ? .48 : .71;
            shore.ellipse(xx(cx), yy(cy), w * .242, h * .158, 0, 0, 2 * Math.PI);
            g.fillStyle = p.water;
            g.fill(shore);
            g.strokeStyle = p.glint;
            g.lineWidth = 2.3 * unit;
            g.stroke(shore);
            stream([[0, .98], [.25, .84, .50, 1.1, .74, .96], [.87, .87, 1.0, .90, 1.19, .98]], h * .093);
        }
        else if (n === 2) {
            const pts = [[0, .48], [.235, .48], [.235, .63], [.58, .63], [.58, 1], [0, 1]].map(([x, y]) => [xx(x), yy(y)]);
            polygon(g, pts, p.water, "#c1ad81", 4 * unit);
            for (let k = 0; k < 8; k++) {
                const x = .25 + k * .045;
                strokeLine(xx(x), yy(.635), xx(x), yy(.79), p.shade, 5 * unit);
                dot(g, xx(x), yy(.78), 2 * unit, p.accent);
            }
        }
        else if (n === 3) {
            for (let i = 0; i < 9; i++)
                for (let j = 0; j < 5; j++) {
                    const px = i * w / 8 - 20, py = j * h / 4 - 12;
                    yard.box(g, px, py, w / 8 - 8, h / 4 - 6, 5, p.shade + "80", "#baae8f48");
                }
            for (let i = 1; i < 8; i++) {
                const x = i * w / 8 - 20;
                g.setLineDash([6, 8]);
                strokeLine(x - 4, 0, x - 4, h, "#cec6a757", 1);
                g.setLineDash([]);
            }
            stream([[-.05, .86], [1.08, 1.036]], h * .075);
        }
        else if (n === 4) {
            stream([[.46, -.08], [.67, .24, .31, .76, .41, 1.07]], w * .067);
        }
        else if (n === 5) {
            g.beginPath();
            g.ellipse(xx(.6), yy(.85), .12 * w, .09 * h, 0, 0, Math.PI * 2);
            g.fillStyle = p.water;
            g.fill();
            g.lineWidth = 2;
            g.strokeStyle = "#b49e72";
            g.stroke();
        }
        else if (n === 6) {
            stream([[-.04, .92], [.20, 1.04, .34, .86, .54, .88], [.71, .89, .86, 1.08, 1.07, .89]], h * .095);
            for (let i = 0; i < 45; i++)
                dot(g, rnd() * w, rnd() * h, rnd() + .35, "#eccc7660");
        }
        else if (n === 7) {
            stream([[.455, -.1], [.73, .27, .325, .69, .455, 1.1]], w * .105);
            stream([[.19, -.1], [.31, .27, .40, .73, .60, 1.10]], w * .055);
            stream([[.89, -.1], [.83, .32, .61, .77, .50, 1.08]], w * .067);
        }
        else {
            for (let i = 0; i < 12; i++) {
                const y = yy(.14 + i * .077);
                strokeLine(xx(.04), y, xx(.99), y, p.shade, 3 * unit);
                strokeLine(xx(.04), y + unit, xx(.99), y + unit, p.light + "82");
            }
            for (let i = 0; i < 5; i++) {
                const x = xx(.07 + .20 * i);
                strokeLine(x, 0, x, h, "#a19c8635", 3 * unit);
            }
        }
        const masterPts = [...m.edges.values()].flatMap(e => e.pts);
        const safe = (x, y, rx, ry) => dry(x, y) && !masterPts.some(q => Math.abs(q[0] - x) < rx && Math.abs(q[1] - y) < ry);
        // Water ripples are individually clipped to coastlines by the terrain mask.
        for (let i = 0; i < 360; i++) {
            const u = rnd(), v = rnd(), x = xx(u), y = yy(v);
            if (zone(u, v)) {
                const len = (3 + 9 * rnd()) * unit;
                strokeLine(x - len, y, x + len, y, p.glint + "72", unit);
            }
            else if (i % 3 === 0)
                strokeLine(x, y, x + 3 * unit, y - 2 * unit, p.light + "80", unit);
        }
        function tree(x, y, s) {
            g.save();
            g.translate(x, y);
            g.scale(s, s);
            polygon(g, [[-3, 0], [12, 4], [12, 6], [-4, 3]], "#142b314f");
            polygon(g, [[0, -15], [-7, 1], [7, 1]], n === 6 ? "#152634" : "#294b40");
            polygon(g, [[0, -15], [-7, 0], [-1, -1]], n === 4 ? "#97b6ac" : n === 6 ? "#48606a" : "#648369");
            g.restore();
        }
        function shed(x, y, s, kind) {
            g.save();
            g.translate(x, y);
            g.scale(s, s);
            yard.box(g, -19, -5, 44, 21, 2, "#17262358");
            yard.box(g, -22, -9, 45, 19, 2, kind === 6 ? "#475660" : "#67665a", "#b8b39a");
            polygon(g, [[-25, -9], [-18, -16], [18, -16], [25, -9]], kind === 6 ? "#6d7482" : "#9d876f", "#524f48");
            for (let j = -17; j <= 14; j += 9) {
                yard.box(g, j, -5, 5, 8, 1, kind === 6 ? "#f5cb77" : "#bfc6b2");
            }
            g.restore();
        }
        function crane(x, y, s) {
            g.save();
            g.translate(x, y);
            g.scale(s, s);
            yard.box(g, -11, 0, 23, 4, 1, "#303a3a");
            for (const z of [-5, 5])
                strokeLine(z, 0, z - 1, -27, "#e6b96f", 2.4);
            strokeLine(-13, -26, 20, -30, "#e6b96f", 3);
            strokeLine(-5, -28, 3, -36, "#dab077", 1.3);
            strokeLine(3, -36, 20, -30, "#e6b96f", 1.3);
            strokeLine(17, -29, 17, -16, "#ddd1a9", 1);
            yard.box(g, 14, -16, 6, 3, 1, "#c79a5c");
            g.restore();
        }
        function rocks(x, y, s) {
            g.save();
            g.translate(x, y);
            g.scale(s, s);
            polygon(g, [[-16, 4], [-3, -15], [6, -8], [13, 3]], n === 4 ? "#73858c" : "#946c4c", p.shade);
            polygon(g, [[-3, -15], [-2, -6], [2, -9], [6, -8]], n === 4 ? "#dce4d9" : "#c89b68");
            polygon(g, [[5, 4], [14, -6], [22, 4]], p.light, p.shade);
            g.restore();
        }
        // A larger landmark anchors each regional map. Keep an empty plot for it beside the tracks.
        let landmark = null, best = -1;
        for (let i = 0; i < 96; i++) {
            const x = (.09 + .82 * rnd()) * w, y = (.14 + rnd() * .70) * h;
            if (!dry(x, y))
                continue;
            let distance = Infinity;
            for (const q of masterPts) {
                const dx = (q[0] - x) / 1.4, dy = q[1] - y;
                distance = Math.min(distance, dx * dx + dy * dy);
            }
            if (distance > best) {
                best = distance;
                landmark = [x, y];
            }
        }
        if (landmark && best > (12 * unit) ** 2) {
            const [x, y] = landmark, k = Math.min(1.05, Math.sqrt(best) / (32 * unit)) * unit;
            g.save();
            g.translate(x, y);
            g.scale(k, k);
            if (n === 1) {
                polygon(g, [[-11, 7], [14, 7], [18, 10], [-12, 10]], "#294337");
                polygon(g, [[-6, 5], [-3, -20], [4, -20], [7, 5]], "#e2d7b4", "#48554b");
                polygon(g, [[-5, -2], [-4, -8], [5, -8], [6, -2]], "#a5644f");
                yard.box(g, -5, -26, 11, 7, 1, "#eccc7b", "#354641");
                polygon(g, [[-8, -26], [0, -32], [8, -26]], "#735a48");
                strokeLine(0, -32, 0, -36, "#4a544a", 1.3);
                shed(16, 3, .44, 1);
            }
            else if (n === 2) {
                crane(-10, 6, .94);
                crane(18, 9, .72);
                for (let z = 0; z < 3; z++)
                    yard.box(g, -26 + z * 13, 12, 11, 5, 0, ["#bd835f", "#a5aa7b", "#89abab"][z]);
            }
            else if (n === 3) {
                yard.box(g, -23, -10, 49, 26, 2, "#403c34");
                yard.box(g, -27, -14, 50, 24, 2, "#b08c71", "#4c4a41");
                for (let j = 0; j < 4; j++) {
                    polygon(g, [[-25 + 12 * j, -9], [-14 + 12 * j, -17], [-14 + 12 * j, -7]], "#cdb09a", "#786b5d");
                    yard.box(g, -24 + j * 12, 1, 6, 6, 0, "#8aa3a3");
                }
                yard.box(g, 21, -24, 5, 29, 1, "#a06d57", "#5b5645");
                yard.box(g, 20, -25, 7, 4, 0, "#c0aa8c");
            }
            else if (n === 4) {
                polygon(g, [[-36, 11], [-12, -18], [-4, -9], [8, -31], [32, 11]], "#687e86", "#344854", 1.1);
                polygon(g, [[-12, -18], [-6, -11], [-9, -9], [-13, -12], [-19, -10]], "#d9e3dd");
                polygon(g, [[8, -31], [18, -13], [10, -17], [7, -13], [3, -17], [-3, -13]], "#e7ebe1");
                polygon(g, [[8, -31], [10, -17], [28, 10], [34, 11]], "#9caeb0");
            }
            else if (n === 5) {
                polygon(g, [[-21, -10], [-4, -10], [-7, 1], [-17, 1]], "#d4ae75", "#5a4a39");
                for (const z of [-17, -8])
                    strokeLine(z, 0, z, 12, "#c4b393", 2);
                strokeLine(-8, -5, 25, -20, "#594c3e", 6);
                strokeLine(-8, -7, 25, -22, "#ccaa77", 2);
                strokeLine(14, -16, 14, 9, "#bcaa87", 2);
                strokeLine(23, -20, 23, 9, "#bcaa87", 2);
                polygon(g, [[3, 12], [15, 1], [28, 12]], "#ba9264", "#6a543f");
            }
            else if (n === 6) {
                shed(-6, 4, .85, 6);
                strokeLine(18, 8, 18, -26, "#b9a182", 1.8);
                for (const k of [-22, -17, -12]) {
                    strokeLine(12, k, 24, k, "#b9a182", 1.5);
                    dot(g, 12, k - 1, 1.4, "#d4cba3");
                    dot(g, 24, k - 1, 1.4, "#d4cba3");
                }
                dot(g, 18, -27, 2, "#efb476");
            }
            else if (n === 7) {
                for (const a of [-10, 10])
                    strokeLine(a, 1, a, 15, "#715d42", 2.4);
                strokeLine(-10, 12, 10, 5, "#817153", 1.6);
                yard.box(g, -15, -9, 30, 12, 1, "#967d59", "#534b35");
                polygon(g, [[-18, -9], [-2, -20], [17, -10]], "#bdac7d", "#615e46");
                for (let j = 0; j < 3; j++)
                    yard.box(g, -10 + j * 7, -7, 5, 6, 0, "#455d56");
                strokeLine(14, 3, 20, 16, "#b6a276", 2);
            }
            else {
                yard.box(g, -31, -14, 61, 29, 3, "#48565c", "#c5c6ae");
                for (let j = 0; j < 2; j++) {
                    const y = -12 + j * 14;
                    yard.box(g, -28, y, 55, 11, 1, "#91aaab");
                    for (let z = -25; z <= 24; z += 7)
                        strokeLine(z, y, z + 2, y + 11, "#d5d9c3", 1.4);
                }
                yard.box(g, -6, -17, 13, 16, 2, "#bfa67d", "#4c5352");
                dot(g, .5, -10, 4.5, "#e7d8b6");
                strokeLine(.5, -10, .5, -13, "#3e4c47", 1);
                strokeLine(.5, -10, 3, -9, "#3e4c47", 1);
            }
            g.restore();
        }
        if (n === 1 || n === 2) {
            for (let i = 0; i < 55; i++) {
                const u1 = .08 + .82 * rnd(), v1 = .15 + .72 * rnd(), x = xx(u1), y = yy(v1);
                if (!zone(u1, v1) || masterPts.some(q => Math.abs(q[0] - x) < 24 * unit && Math.abs(q[1] - y) < 16 * unit))
                    continue;
                g.save();
                g.translate(x, y);
                g.rotate(n === 2 ? .06 : -.19);
                g.scale(unit, unit);
                polygon(g, [[-13, -3], [8, -3], [15, 0], [8, 3], [-13, 3]], "#acb6a3", "#334c4b");
                if (n === 2) {
                    yard.box(g, -10, -2, 5, 4, 0, "#e4d1a2");
                    yard.box(g, -3, -2, 8, 4, 0, "#b47f61");
                }
                else {
                    strokeLine(0, -1, 0, -12, "#e8d8a8");
                    polygon(g, [[0, -11], [0, -2], [7, -2]], "#ead9ac");
                }
                g.restore();
                break;
            }
        }
        let objects = 0;
        for (let i = 0; i < 210 && objects < (small ? 10 : 21); i++) {
            const x = (.025 + rnd() * .95) * w, y = (.05 + rnd() * .90) * h, s = (.62 + .49 * rnd()) * unit;
            if (landmark && Math.abs(x - landmark[0]) < 43 * unit && Math.abs(y - landmark[1]) < 35 * unit)
                continue;
            if (!safe(x, y, (n === 2 || n === 8 ? 29 : 19) * s, 21 * s))
                continue;
            if (n === 1 || n === 6) {
                if (objects % 6 === 0)
                    shed(x, y, s * .85, n);
                else
                    tree(x, y, s);
            }
            if (n === 2) {
                if (objects % 4 === 0)
                    crane(x, y, s * .92);
                else {
                    for (let k = 0; k < 3; k++) {
                        const t = ["#b37b5e", "#679799", "#b8a478"][(objects + k) % 3];
                        yard.box(g, x - 14 * s, y + k * 5 * s, 29 * s, 4 * s, 0, t, p.shade);
                        for (let j = 0; j < 6; j++)
                            strokeLine(x + (-11 + j * 4) * s, y + k * 5 * s, x + (-11 + j * 4) * s, y + (k * 5 + 4) * s, p.shade + "94");
                    }
                }
            }
            if (n === 3)
                shed(x, y, s * .88, 3);
            if (n === 4 || n === 5) {
                if (n === 4 && objects % 4 === 0)
                    tree(x, y, s);
                else
                    rocks(x, y, s);
            }
            if (n === 7) {
                for (let j = -2; j < 3; j++) {
                    strokeLine(x + j * 2 * s, y, x + (j * 3 - 1) * s, y - (6 + Math.abs(2 - j)) * s, "#9dba78", 1.2 * s);
                }
            }
            if (n === 8) {
                g.save();
                g.translate(x, y);
                g.rotate(-.08);
                yard.box(g, -24 * s, -8 * s, 48 * s, 16 * s, 2, p.light, p.shade);
                for (let j = -22; j < 23; j += 7)
                    strokeLine(j * s, -7 * s, (j + 4) * s, 7 * s, "#b2c5bd", 1.6 * s);
                g.restore();
            }
            objects++;
        }
        if (n === 6) {
            let prev = null;
            for (let i = 0; i <= 6; i++) {
                const x = xx(i * .16 + .02), y = yy(.14 + .034 * Math.sin(i));
                if (prev) {
                    g.strokeStyle = "#151f29";
                    g.lineWidth = 1.2;
                    g.beginPath();
                    g.moveTo(...prev);
                    g.quadraticCurveTo((x + prev[0]) / 2, (y + prev[1]) / 2 + 7 * unit, x, y);
                    g.stroke();
                }
                strokeLine(x, y - 2, x, y + 11 * unit, "#a08d74", 2 * unit);
                dot(g, x, y, 1.6 * unit, "#fbd99d");
                prev = [x, y];
            }
        }
        return (x, y) => { const [u, v] = rawXY(x, y); return zone(u, v); };
    }
    const operations = {
        count: ["Счётчик", "Состав идёт от метки к метке. Счётчик принимает очередную порцию груза."],
        weigh: ["Взвешивание", "Локомотив притормаживает на весовой. Стрелка показывает значение для этой записи."],
        scan: ["Считывание", "Сканер проходит поперёк состава и считывает маркировку."],
        mark: ["Нумерация", "Инспектор отмечает нужную позицию на путевой линейке."],
        stamp: ["Регистрация", "Штемпель опускается на накладную у регистрационного поста."],
        meet: ["Встреча", "Со второго пути подходит состав сверки. Оба останавливаются у общего узла."],
        load: ["Погрузка", "Кран опускает накладную на грузовую площадку."],
        shunt: ["Маневровый тупик", "Локомотив заходит в тупик, сдаёт назад за стрелку и выводит состав на путь отправления."],
        post: ["Почтовый обмен", "Почтовая стойка опускает сумку с сообщением к составу."],
        sort: ["Сортировка", "У развилки открывается путь к выбранной платформе."],
        couple: ["Сцепка", "Локомотив осаживает состав для сцепки и снова набирает ход."],
        crane: ["Перегрузка CSV", "Кран переносит поле таблицы целиком на другую сторону путей."],
        inspect: ["Досмотр", "Поезд останавливается в смотровых воротах. Инспектор проверяет груз перед выпуском."],
        relay: ["Эстафета файлов", "Очередной файл получает свободный перегон. Отправление соседнего депо видно на схеме."],
        reserve: ["Вызов резерва", "После остановки на основной линии состав с запасного пути доставляет файл."],
        stop: ["Запрос файла", "Станция проверяет, доступен ли файл для отправления."],
        gate: ["Контрольный створ", "Сигнал у ворот решает, может ли состав пройти дальше."],
        extra: ["Лишний перевод строки", "Перевод строки проходит через счётчик вместе с данными."],
        hold: ["Задержан в депо", "Путь отправления закрыт. Груз остаётся у исходного сигнала."],
        tag: ["Лишняя метка", "Штемпель прикрепляет к идентификатору ещё и описание."],
        offset: ["Сбитая метка", "Указатель линейки сдвинут на одну позицию к началу."],
        double: ["Двойная отметка", "Штемпель дважды пробивает одну и ту же накладную."],
        order: ["Нарушена очередь", "Диспетчер выпускает составы с путей стоянки в ошибочном порядке."],
        glue: ["Строки слиплись", "Две таблички съезжаются вплотную. Разделитель между записями исчезает."],
        erase: ["Перезапись", "Шторка накрывает старую строку журнала. В ведомости остаётся только новая."],
        wrongline: ["Чужая платформа", "Стрелка отправляет этот груз к другому получателю."],
        digits: ["Подмена веса", "Весовая считает знаки в записи вместо числового значения."],
        split: ["Разрыв поля", "Кран отделяет часть за запятой и оставляет её на разгрузочной площадке."],
        header: ["Заголовок как груз", "Служебная накладная проходит через контроль как обычная строка данных."],
        fraction: ["Ошибка деления", "Весовая передаёт в отчёт значение, полученное неверным делением."],
        nameless: ["Потеряно имя", "Станция подаёт сигнал о пропавшем файле, но табличка с именем пустует."],
        halt: ["Остановка очереди", "Диспетчер закрывает перегон. Следующие записи остаются в очереди."],
        minus: ["Потерян знак", "Отрицательное число попадает на путь отбраковки."],
        bypass: ["Пропущен контроль", "Поезд проходит створ без положенной проверки."],
        generic: ["Причина потеряна", "Одинаковый штемпель закрывает обозначение конкретной ошибки."],
        zero: ["Ложный ноль", "Весовая выдаёт ноль для груза, по которому нельзя вычислить долю."],
        uncouple: ["Отцепка почты", "Вагон с сообщением INFO отцепляется у фильтра. Локомотив продолжает путь."],
        level: ["Подмена уровня", "На накладной проставляется ошибочный уровень сообщения."],
        miss: ["Пропущен заголовок", "Из-за метки BOM считыватель пропускает первый заголовок."],
        bom: ["Блокировка входа", "Метка BOM останавливает весь файл у входных ворот."],
        wrongscale: ["Неверный образец", "Инспектор выставляет мерку по другому составу."],
        stream: ["Подмена потока", "Перевод стрелки доставляет сообщение на платформу другого потока."]
    };
    const locos = {
        steam: "Паровоз", shunter: "Маневровый тепловоз", electric: "Городской электровоз", mountain: "Горный электровоз",
        industrial: "Карьерный тепловоз", mail: "Почтовая автомотриса", survey: "Инспекционная дрезина", express: "Магистральный электровоз"
    };
    const fleet = [
        ["steam", "survey", "mountain"], ["shunter", "industrial", "electric"], ["electric", "shunter", "express"], ["steam", "mountain", "mountain"],
        ["industrial", "shunter", "industrial"], ["mail", "survey", "mail"], ["survey", "shunter", "electric"], ["express", "electric", "express"]
    ];
    function sizeUnit(w) { return bound(w / 730, .69, 1.15); }
    function makeConsist(spec, event) {
        const starredFleet = { "01_star_basic": "survey", "01_star_advanced": "electric", "03_star_basic": "shunter", "04_star_basic": "industrial", "05_star_basic": "survey", "07_star_medium": "survey", "08_star_basic": "mail" };
        const payload = event.cars || [], stock = starredFleet[spec.id] || fleet[spec.n - 1][spec.level];
        const cars = payload.map((label, i) => ({ kind: "load", label: String(label), index: i }));
        if (payload.length) {
            const labels = spec.n === 6 ? ["почта", "связь", "инстр.", "торм."] : spec.n === 3 ? ["весы", "связь", "инстр.", "торм."] : ["связь", "инстр.", "мастер.", "торм."];
            const count = Math.max(0, [1, 3, 5][spec.level] - cars.length);
            for (let i = 0; i < count; i++)
                cars.push({ kind: "service", label: labels[i % labels.length], index: i });
        }
        return { stock, cars, loads: payload.length, service: cars.length - payload.length };
    }
    function bayFor(row, e) {
        if (!row)
            return "";
        const ids = [...new Set(row.good.filter(a => !a.alt).map(a => a.id))];
        const k = ids.indexOf(e.id);
        return k < 0 ? "" : ["", "l", "v"][k % 3];
    }
    function routeFor(m, view) {
        const e = view.event, s = m.spec;
        const dest = ["U", "M", "D"].includes(e.to) ? e.to : "M";
        let origin = e.alt || (s.id === "04_star_medium" && e.id === "old.fasta") ? "r" : "";
        if (!origin && m.outputs["l" + dest])
            origin = bayFor(view.row, e);
        return origin + dest;
    }
    function dispatchState(m, v) {
        const s = m.spec, e = v.event, t = bound(v.t), key = routeFor(m, v), route = m.outputs[key], spur = m.spurs[key], consist = makeConsist(s, e), act = e.fault ? s.error : s.action, unit = sizeUnit(m.w);
        const from = route.entry + 3 * unit, end = route.total - 24 * unit;
        let frac = { count: .44, weigh: .60, inspect: .48, scan: .43, mark: .51, stamp: .56, post: .59, gate: .50, meet: .54, reserve: .41, crane: .55, sort: .40 }[s.action] || .48;
        if (s.action === "meet" && route.stops.A)
            frac = bound((route.stops.A - from) / (end - from), .30, .76);
        const work = from + (end - from) * frac, at = n => from + (end - from) * n;
        const lerp = (a, b, q) => a + (b - a) * ease(bound(q));
        const result = { route, track: route, key, consist, unit, act, t, from, work, end, d: from, phase: "Отправление", op: 0, park: null, noTrain: false };
        const move = (a, b, start, finish) => lerp(a, b, (t - start) / (finish - start));
        if (e.to === "W") {
            result.d = lerp(from, Math.min(work - 22 * unit, from + Math.min(m.w * .12, 72)), 1);
            result.noTrain = !!v.manual && e.id === "west.fasta";
            result.phase = "В депо";
            result.act = e.fault ? (s.error === "halt" ? "halt" : "hold") : "hold";
            result.op = 1;
            return result;
        }
        if (e.to === "H") {
            const missing = e.cars.length === 0 && (s.n === 4 || e.id.includes(".fasta"));
            result.noTrain = missing;
            result.d = move(from, Math.max(from, work - 20 * unit), 0, .49);
            result.phase = t < .30 && !missing ? "Подход к посту" : "Красный сигнал";
            result.op = bound((t - .25) / .33);
            return result;
        }
        if (v.manual) {
            result.d = lerp(from, end, t);
            result.phase = t === 0 ? "На отправлении" : t === 1 ? "На месте" : "На перегоне";
            result.op = t;
            return result;
        }
        const trip = s.action === "shunt" && act !== "order" && spur;
        if (trip) {
            const cross = route.stops[m.pocket[0]], pocketEnd = spur.total - 4 * unit, back = Math.max(from, cross - 19 * unit);
            if (t < .36) {
                result.track = spur;
                result.d = move(from, pocketEnd, 0, .36);
                result.phase = "Заезд в тупик";
            }
            else if (t < .43) {
                result.track = spur;
                result.d = pocketEnd;
                result.phase = "Смена хода";
            }
            else if (t < .65) {
                result.track = spur;
                result.d = move(pocketEnd, back, .43, .65);
                result.phase = "Задний ход";
            }
            else {
                result.d = move(back, end, .68, .95);
                result.phase = t < .68 ? "Перевод стрелки" : t < .95 ? "Выход из парка" : "На месте";
            }
        }
        else if (["bypass", "miss", "order", "stream", "wrongline", "minus"].includes(act)) {
            result.d = move(from, end, .02, .89);
            result.phase = t < .28 ? "Отправление" : t > .89 ? "На месте" : operations[act][0];
        }
        else if (act === "couple") {
            const a = at(.64), b = at(.45);
            result.d = t < .37 ? move(from, a, 0, .37) : t < .60 ? move(a, b, .41, .60) : move(b, end, .67, .95);
            result.phase = t < .37 ? "Подача состава" : t < .60 ? "Задний ход" : t < .67 ? "Сцепка" : t < .95 ? "Отправление" : "На месте";
        }
        else if (act === "count" || act === "extra") {
            const a = at(.27), b = work;
            result.d = t < .24 ? move(from, a, 0, .24) : t < .53 ? move(a, b, .31, .53) : move(b, end, .65, .95);
            result.phase = t < .24 ? "Подход к счётчику" : t < .65 ? operations[act][0] : t < .95 ? "Выход с участка" : "На месте";
        }
        else {
            result.d = t < .38 ? move(from, work, .015, .38) : t < .61 ? work : move(work, end, .61, .94);
            result.phase = t < .34 ? (e.alt ? "Выход резерва" : "Подход к посту") : t < .63 ? operations[act][0] : t < .94 ? "На перегоне" : "На месте";
        }
        if (act === "meet" && e.to === "D" && !e.alt && t >= .34 && t < .63)
            result.phase = "Нет пары";
        result.op = bound((t - .37) / .24);
        if (act === "uncouple" && t >= .48)
            result.park = work;
        return result;
    }
    function instrumentText(s, e, st, row) {
        const payload = e.cars.join(" · "), sub = st.act;
        if (e.to === "W")
            return e.id + " · СТОП";
        if (e.to === "H" && !e.fault)
            return st.noTrain ? "НЕТ ФАЙЛА" : e.id;
        switch (sub) {
            case "digits": return e.id === "seq1" ? "17 → 2" : "13 → 2";
            case "split": return st.op > .52 ? "«human» снят" : "GAPDH, human";
            case "crane": return e.id === "seq2" ? "GAPDH, human" : payload;
            case "offset": return e.cars[0] && s.n === 1 ? String(e.cars[0]) : s.id === "07_star_advanced" ? "3 → 2" : e.id;
            case "nameless": return "имя: —";
            case "generic": return "неверный кодон";
            case "extra": return "↵";
            case "glue": return st.op > .55 ? "ab" : "a   b";
            case "double": return st.op > .58 ? "a   a" : "a";
            case "zero": return "0.0";
            case "bom": return "BOM";
            case "miss": return "BOM  >";
            case "minus": return "−3";
            case "tag": return "human";
            case "erase": return st.op > .56 ? "raw.fasta" : "old.fasta";
            case "uncouple": return "INFO";
            case "level": return s.id === "06_star_medium" ? "WARNING" : "INFO";
            case "wrongscale": return "мерка 5";
            case "fraction": return payload;
            case "header": return e.id === "поля" ? payload : e.id;
            case "stream": return "stdout";
            case "post": return /^(INFO|ERROR|WARNING|DEBUG)$/.test(e.id) ? e.id : "Почта";
            case "meet": return e.alt ? e.id : "ID " + e.id;
            case "weigh": {
                if (s.id === "01_1_medium")
                    return String(e.cars.join("").length);
                if (s.id === "07_star_medium")
                    return String(e.cars.join("").length);
                return payload || "0";
            }
            case "count": return String(e.cars.join("").length);
            case "stamp":
            case "mark": return s.id === "01_star_basic" ? payload : e.id;
            case "reserve": return e.id;
            case "scan": return e.id;
            case "halt": return "СТОП";
            case "sort":
            case "wrongline":
            case "inspect":
            case "gate":
            case "relay": return e.id;
            default: return e.id;
        }
    }
    function paintEngine(yard, g, kind, x, y, a, s, t, moving) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.scale(s, s);
        const box = (x, y, w, h, r, c, st) => yard.box(g, x, y, w, h, r, c, st);
        const line = (x, y, X, Y, c, v = 1) => yard.line(g, x, y, X, Y, c, v);
        const body = { steam: "#426c63", shunter: "#d98c43", electric: "#4f99a3", mountain: "#577e9c", industrial: "#dca94d", mail: "#ab615a", survey: "#75a878", express: "#788bb0" }[kind];
        const edge = "#1e3031", cream = "#f3d9a1", glass = "#b9ded5", darkGlass = "#3b5b65";
        box(-20, -8, 44, 21, 5, "#12242b85");
        for (const z of [-1, 1])
            for (const bx of [-14, -8, 8, 14])
                box(bx - 2, z < 0 ? -10 : 6.5, 4, 4, 1, "#172a2c");
        box(-22, -7.8, 43, 15.6, 3, edge);
        box(-24, -3, 4, 6, 1, "#b5b4a0");
        if (kind === "steam") {
            box(-18, -8, 13, 16, 2, body, "#e4d7a8");
            box(-19, -7, 14, 14, 2, "#40514b");
            box(-16, -4, 7, 8, 1, glass);
            box(-7, -6.2, 23, 12.4, 5, "#5a6c64", cream);
            for (const z of [-2, 5, 11])
                line(z, -5.7, z, 5.7, "#b5aa84", 1.3);
            dot(g, 11, 0, 4.4, edge);
            dot(g, 11, 0, 2.1, "#969681");
            dot(g, -2, 0, 3, "#bea26d");
            polygon(g, [[16, -7], [23, -4], [23, 4], [16, 7]], "#b2a380", edge);
            if (moving) {
                for (let k = 0; k < 3; k++) {
                    const shift = (t * 4 + k / 3) % 1;
                    dot(g, 10 - shift * 41, -2 - shift * 11, 2 + shift * 4, "rgba(230,232,208," + (.40 * (1 - shift)) + ")");
                }
            }
        }
        else if (kind === "survey") {
            box(-17, -8, 31, 16, 5, body, cream);
            box(0, -7, 11, 14, 2, glass, edge);
            box(-13, -6, 9, 12, 2, "#c7ceae");
            line(-11, -5, -11, 5, edge);
            line(-6, -5, -6, 5, edge);
            box(14, -6, 5, 12, 2, "#e8c67d");
            dot(g, 6, 0, 2, "#f7d070");
        }
        else if (kind === "shunter" || kind === "industrial") {
            box(-18, -8, 12, 16, 2, body, cream);
            box(-16, -6, 7, 12, 1, glass);
            box(-5, -5.5, 22, 11, 2, body, edge);
            for (let i = 0; i < 5; i++)
                line(i * 2.7 - 2, -4, i * 2.7 - 2, 4, edge, .9);
            dot(g, 12, 0, 2.5, edge);
            for (let i = 0; i < 3; i++)
                line(16 + i * 2, -5, 13 + i * 2, 5, kind === "industrial" ? "#4a4432" : cream, 1.5);
            line(-19, -9, 16, -9, cream, 1);
            line(-19, 9, 16, 9, cream, 1);
        }
        else if (kind === "mail") {
            box(-20, -8.5, 41, 17, 5, body, cream);
            box(-18, -7, 5, 14, 2, darkGlass);
            box(14, -7, 5, 14, 2, glass);
            box(-12, -6, 24, 12, 2, "#e4c9a2");
            line(-8, -3, 0, 2, body, 1.5);
            line(0, 2, 8, -3, body, 1.5);
            for (let i = -1; i < 2; i++) {
                box(i * 8 - 2, -8, 4, 2, 0, darkGlass);
                box(i * 8 - 2, 6, 4, 2, 0, darkGlass);
            }
        }
        else {
            polygon(g, [[-20, -6], [-15, -9], [12, -9], [21, -5], [22, 4], [14, 9], [-15, 9], [-20, 6]], body, cream);
            polygon(g, [[10, -7], [16, -5], [16, 5], [10, 7]], glass, edge);
            box(-16, -6, 5, 12, 1, darkGlass);
            box(-9, -5, 16, 10, 1, "#d1d1b8", edge);
            polygon(g, [[-9, 0], [-2, -4], [6, 0], [-2, 4]], null, edge, 1.3);
            line(-3, -6, -3, 6, edge, 1);
            if (kind === "mountain")
                for (let j = 0; j < 3; j++)
                    line(4 + j * 2, -7, 5 + j * 2, 7, "#f2c570", 1.3);
            if (kind === "express")
                line(-13, 6, 14, 6, cream, 2);
        }
        for (const z of [-1, 1])
            dot(g, 19, z * 4.4, 1.35, "#fff1b5");
        g.restore();
    }
    function paintWagon(yard, g, x, y, a, s, car, detached, ink) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.scale(s, s);
        const service = car.kind === "service", sign = detached ? "#ffa587" : ink;
        yard.box(g, -13, -5, 30, 15, 2, "#0a1d255e");
        for (const k of [-9, 7]) {
            yard.box(g, k, -8, 3, 3, 1, "#142b2e");
            yard.box(g, k, 5, 3, 3, 1, "#142b2e");
        }
        yard.box(g, -14, -6.8, 28, 13.6, 2, "#304144", service ? "#a8b7b1" : sign);
        if (service) {
            yard.box(g, -11, -5, 23, 10, 2, "#68777b");
            for (let j = -7; j <= 7; j += 4)
                yard.line(g, j, -4, j + 1, 4, "#9ca8a5", .8);
            if (car.label === "почта" || car.label === "связь") {
                yard.box(g, -4, -3.3, 8, 6.6, 1, "#dee0c9");
                yard.line(g, -4, -3, 0, .4, "#536665");
                yard.line(g, 0, .4, 4, -3, "#536665");
            }
            else if (car.label === "торм.") {
                dot(g, 0, 0, 3.8, "#d9b990");
                dot(g, 0, 0, 1.8, "#536266");
            }
            else {
                yard.line(g, -4, 3.3, 4, -3.3, "#e7d6aa", 2.5);
                dot(g, 3, -2.8, 2, "#dbcb9e");
            }
        }
        else {
            const paper = detached ? "#eeaf96" : (car.label === "↵" ? "#ebad8f" : "#e7d6a5");
            yard.box(g, -11.8, -5.1, 23.6, 10.2, 1.5, paper);
            if (Math.cos(a) < 0)
                g.rotate(Math.PI);
            const short = car.label.length <= 4 ? car.label : car.label.slice(0, 3) + "…";
            yard.txt(g, short, 0, .5, "#26352e", short.length > 3 ? 7.3 : 8.5, "center", 700);
        }
        g.restore();
    }
    function bogiePose(path, d, length) {
        const front = trackPoint(path, d + length * .32), back = trackPoint(path, d - length * .32);
        return [(front[0] + back[0]) * .5, (front[1] + back[1]) * .5, Math.atan2(front[1] - back[1], front[0] - back[0])];
    }
    function trainPieces(st) {
        const s = st.unit, lead = bogiePose(st.track, st.d, 39 * s);
        const wagons = st.consist.cars.map((car, i) => {
            const detached = st.park !== null, dist = (detached ? st.park : st.d) - (38 + i * 32) * s;
            return { car, detached, pos: bogiePose(st.track, dist, 25 * s) };
        });
        return { lead, wagons };
    }
    blueprints.mainYard = ["Сортировка на двух берегах",
        "I 11 67 0;J 26 65 -9;A 42 46 -20;B 60 51 24;C 73 70 9;M 89 65 -12;U 78 19 -8;D 89 40 -9;R 13 36 25;X 50 77 25",
        "IJABCM IJAU IJABD", "RJ", "JX"];
    blueprints.reserveYard = ["Обход портового дока",
        "I 13 74 1;J 31 73 -4;A 62 70 -8;B 79 53 -66;C 71 30 -153;M 45 26 180;U 88 83 0;D 90 27 -34;R 14 48 26;X 53 89 8",
        "IJABCM IJAU IJABD", "RJ", "JX"];
    function shiftSpec(backup) {
        const n = backup ? 2 : 7;
        return { id: backup ? "shift-reserve" : "shift-main", n, level: 1, layout: backup ? "reserveYard" : "mainYard", variant: backup ? 23 : 12,
            action: "sort", error: "wrongline", region: palettes[n - 1] };
    }
    const platformStyle = { U: ["1", "#f7d58d"], M: ["2", "#b0dfc8"], D: ["3", "#c2cced"] };
    function crossingDeck(model) {
        if (model.spec.layout !== "eight")
            return null;
        const path = model.outputs.M;
        for (const lo of ["JA", "AB"])
            for (const hi of ["EF", "FM"]) {
                const l = model.edges.get(lo), u = model.edges.get(hi);
                for (let i = 1; i < l.pts.length; i++)
                    for (let j = 1; j < u.pts.length; j++) {
                        const a = l.pts[i - 1], b = l.pts[i], c = u.pts[j - 1], d = u.pts[j];
                        const dx = b[0] - a[0], dy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], det = dx * vy - dy * vx;
                        if (Math.abs(det) < .01)
                            continue;
                        const px = c[0] - a[0], py = c[1] - a[1], s = (px * vy - py * vx) / det, t = (px * dy - py * dx) / det;
                        if (s < 0 || s > 1 || t < 0 || t > 1)
                            continue;
                        const middle = path.stops[hi[0]] + u.length[j - 1] + t * (u.length[j] - u.length[j - 1]);
                        const half = 22 * sizeUnit(model.w), points = [];
                        for (let k = 0; k <= 20; k++)
                            points.push(trackPoint(path, middle - half + k * half / 10).slice(0, 2));
                        return { points, x: a[0] + s * dx, y: a[1] + s * dy, angle: Math.atan2(dy, dx) };
                    }
            }
        return null;
    }
    class ExpressYard extends RailSurface {
        drawDeck(g, deck, u) {
            const pts = deck.points;
            g.save();
            this.trace(g, pts);
            g.lineCap = "butt";
            g.strokeStyle = "#26332e";
            g.lineWidth = 24 * u;
            g.stroke();
            this.trace(g, pts);
            g.strokeStyle = "#b7a481";
            g.lineWidth = 21 * u;
            g.stroke();
            this.rails(g, pts, u * .85);
            for (const sign of [-1, 1]) {
                const hull = pts.map((q, i) => {
                    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
                    return [q[0] - Math.sin(angle) * 9.3 * u * sign, q[1] + Math.cos(angle) * 9.3 * u * sign];
                });
                this.trace(g, hull);
                g.strokeStyle = "#e1cf9e";
                g.lineWidth = 1.35 * u;
                g.stroke();
            }
            g.restore();
        }
        backdrop(m, dpr) {
            const base = this.base, g = base.getContext("2d"), { w, h } = m, u = sizeUnit(w);
            base.width = Math.round(w * dpr);
            base.height = Math.round(h * dpr);
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            const water = terrainPainter(this, g, m);
            const ext = new Set();
            function bridge(g, path) {
                let last = null;
                for (let d = 0; d < path.total; d += 7 * u) {
                    const [x, y, a] = trackPoint(path, d);
                    if (!water(x, y)) {
                        last = null;
                        continue;
                    }
                    const nx = -Math.sin(a) * 10 * u, ny = Math.cos(a) * 10 * u;
                    if (last) {
                        g.strokeStyle = "#c6bd94";
                        g.lineWidth = 1.5 * u;
                        g.beginPath();
                        g.moveTo(last[0] + last[2], last[1] + last[3]);
                        g.lineTo(x + nx, y + ny);
                        g.moveTo(last[0] - last[2], last[1] - last[3]);
                        g.lineTo(x - nx, y - ny);
                        g.stroke();
                    }
                    if (Math.round(d / (7 * u)) % 3 === 0) {
                        g.strokeStyle = "#3b4240";
                        g.lineWidth = 3.1 * u;
                        g.beginPath();
                        g.moveTo(x + nx * 1.16, y + ny * 1.16);
                        g.lineTo(x - nx * 1.16, y - ny * 1.16);
                        g.stroke();
                    }
                    last = [x, y, nx, ny];
                }
            }
            for (const p of Object.values(m.outputs)) {
                if (ext.has(p.seq[0]))
                    continue;
                ext.add(p.seq[0]);
                const first = p.pts.slice(0, 2);
                this.rails(g, first, u * .85);
            }
            for (const edge of m.edges.values())
                bridge(g, edge);
            for (const edge of m.edges.values())
                this.rails(g, edge.pts, u * .85);
            m.deck = crossingDeck(m);
            if (m.deck)
                this.drawDeck(g, m.deck, u);
            for (const key of ["J", "A", "B"]) {
                const p = m.nodes[key];
                if (p) {
                    dot(g, p[0], p[1], 2.45 * u, "#cdc59f");
                    dot(g, p[0], p[1], 1.2 * u, "#445044");
                }
            }
            for (const key of ["U", "M", "D"]) {
                const q = m.nodes[key], [digit, color] = platformStyle[key];
                g.save();
                g.translate(q[0], q[1]);
                g.rotate(q[2]);
                if (water(q[0], q[1])) {
                    this.box(g, -32 * u, 7 * u, 37 * u, 11 * u, 1, "#a09773", "#4b594d");
                    for (let j = -28; j < 3; j += 6)
                        this.line(g, j * u, 8 * u, j * u, 17 * u, "#746b51", u);
                }
                else {
                    this.box(g, -29 * u, 7.8 * u, 33 * u, 4.2 * u, 1, "#a69b83");
                    this.line(g, -26 * u, 8.5 * u, 1 * u, 8.5 * u, color, u);
                }
                this.line(g, 1, -7 * u, 1, 7 * u, "#e7d4a0", 3 * u);
                g.restore();
                const p = this.platePoint(m, q, 17 * u);
                dot(g, p[0], p[1], 8.3 * u, "#253a38");
                g.strokeStyle = color;
                g.lineWidth = 1.4 * u;
                g.stroke();
                this.txt(g, digit, p[0], p[1] + .3, color, 10 * u, "center", 700);
            }
            const p = m.nodes.X;
            g.save();
            g.translate(p[0], p[1]);
            g.rotate(p[2]);
            this.line(g, 0, -6 * u, 0, 6 * u, "#bca278", 2 * u);
            g.restore();
        }
        platePoint(m, node, off) {
            const x = node[0], y = node[1], a = node[2], dy = -Math.cos(a) * off, dx = Math.sin(a) * off;
            const sign = (y + dy < 10 || y + dy > m.h - 10 || x + dx < 10 || x + dx > m.w - 10) ? -1 : 1;
            return [bound(x + dx * sign, 10, m.w - 10), bound(y + dy * sign, 10, m.h - 10)];
        }
        badge(g, label, x, y, color, m, u, max = 105) {
            const fs = bound(11 * u, 9, 13);
            g.font = '600 ' + fs + 'px "JetBrains Mono",Consolas,monospace';
            const txt = this.clipLabel(g, String(label), max * u), wide = Math.min(m.w - 4, g.measureText(txt).width + 12 * u), high = 17 * u + 2;
            x = bound(x, wide / 2 + 3, m.w - wide / 2 - 3);
            y = bound(y, high / 2 + 3, m.h - high / 2 - 3);
            this.box(g, x - wide / 2, y - high / 2, wide, high, 3, "#1b2c2ddd", color);
            this.txt(g, txt, x, y + .55, color, fs, "center", 600);
            return [x, y];
        }
        activeLine(g, path, start, finish, u, color) {
            if (finish <= start)
                return;
            const pts = path.pts, dist = path.length;
            this.trace(g, [trackPoint(path, start).slice(0, 2), ...pts.filter((_, i) => dist[i] > start && dist[i] < finish), trackPoint(path, finish).slice(0, 2)]);
            g.strokeStyle = color;
            g.lineWidth = 1.65 * u;
            g.lineCap = "round";
            g.stroke();
        }
        signalAt(g, x, y, go, u) {
            this.line(g, x, y - 2 * u, x, y + 11 * u, "#e2cb96", 1.9 * u);
            this.box(g, x - 4.9 * u, y - 9.5 * u, 9.8 * u, 15 * u, 4 * u, "#253332", "#d7cba2");
            dot(g, x, y - 5.7 * u, 2.4 * u, go ? "#684e47" : "#ff8b79");
            dot(g, x, y + 1.4 * u, 2.4 * u, go ? "#b5efb3" : "#536a59");
        }
        inspectPost(g, m, v, st) {
            const u = st.unit, s = m.spec, e = v.event, act = st.act, p = trackPoint(st.route, st.work);
            const side = this.platePoint(m, p, 32 * u), x = bound(side[0], 24 * u, m.w - 24 * u), y = bound(side[1], 22 * u, m.h - 22 * u);
            const op = st.op, working = st.t > .31 && st.t < .70, active = working || e.to === "H" || e.to === "W";
            const ink = e.fault ? "#ffb69e" : m.spec.region.accent;
            const drawLabel = (val) => this.badge(g, val, x, y - 20 * u, ink, m, u);
            if (e.to === "W" || e.to === "H") {
                const point = e.to === "W" ? trackPoint(st.route, st.d + 19 * u) : p, pl = this.platePoint(m, point, 13 * u);
                this.signalAt(g, pl[0], pl[1], false, u);
                if (st.noTrain || st.t > .42 || e.to === "W")
                    this.badge(g, st.noTrain && e.fault && act === "nameless" ? "имя: —" : st.noTrain ? e.id + " ×" : instrumentText(s, e, st, v.row), point[0], point[1] - 32 * u, ink, m, u);
                if (st.noTrain) {
                    g.save();
                    g.translate(p[0], p[1]);
                    g.rotate(p[2]);
                    this.box(g, -2 * u, -12 * u, 4 * u, 24 * u, 0, "#cf8d70");
                    for (let i = -9; i < 10; i += 7)
                        this.line(g, -2 * u, i * u, 2 * u, (i + 2) * u, "#f8e6bf", 2 * u);
                    g.restore();
                }
                return;
            }
            if (["crane", "split", "load", "post", "glue", "double", "stamp", "level", "tag", "uncouple", "erase", "extra", "header"].includes(act)) {
                this.box(g, x - 8 * u, y - 5 * u, 16 * u, 10 * u, 2, "#494a3f", "#d9c99e");
                const isStamp = ["stamp", "double", "tag", "level", "header"].includes(act);
                const reach = bound(op * 1.7), pull = act === "split" ? bound((op - .42) / .55) : 0;
                const hook = working ? Math.sin(op * Math.PI) : 0;
                const cx = x + (p[0] - x) * (.40 + .56 * hook), cy = y + (p[1] - y) * (.40 + .56 * hook);
                this.line(g, x, y, cx, cy, "#252f2e", 4.1 * u);
                this.line(g, x, y, cx, cy, "#e9c27f", 2 * u);
                if (isStamp) {
                    const press = act === "double" ? Math.abs(Math.sin(op * 2 * Math.PI)) : Math.sin(op * Math.PI);
                    dot(g, cx, cy, (3.4 + 2 * press) * u, ink);
                }
                else if (act === "split" && st.t >= .39) {
                    const hx = p[0] + (x - p[0]) * pull, hy = p[1] + (y - p[1]) * pull;
                    this.line(g, cx, cy, hx, hy, "#fadfa2", 1.4 * u);
                    this.box(g, hx - 7 * u, hy - 3.5 * u, 14 * u, 7 * u, 1, "#e8a88a", "#664c42");
                }
                else {
                    this.box(g, cx - 3.2 * u, cy - 2.8 * u, 6.4 * u, 5.6 * u, 1, active ? ink : "#ddd0ac");
                }
                if (act === "glue" && working) {
                    const gap = (1 - reach) * 12 * u;
                    this.badge(g, "a", x - 10 * u - gap, y - 20 * u, ink, m, u);
                    this.badge(g, "b", x + 10 * u + gap, y - 20 * u, ink, m, u);
                    if (reach >= 1)
                        drawLabel("ab");
                }
                else if (act === "erase") {
                    this.box(g, x - 23 * u, y - 21 * u, 46 * u, 11 * u, 1, "#efe6cb");
                    for (let i = 0; i < 3; i++)
                        this.line(g, x - 18 * u, y + (-19 + i * 3) * u, x + 12 * u, y + (-19 + i * 3) * u, "#867e61", u);
                    this.box(g, x - 23 * u, y - 21 * u, 46 * u * op, 11 * u, 1, "#564d48");
                    if (active || op === 1)
                        drawLabel(instrumentText(s, e, st, v.row));
                }
                else if (active || act === "split" && op === 1)
                    drawLabel(instrumentText(s, e, st, v.row));
            }
            else if (["weigh", "digits", "fraction", "wrongscale", "zero", "mark", "offset", "count"].includes(act)) {
                const radius = 11.2 * u;
                this.line(g, x, y, p[0], p[1], "#d4cda48a", 1.1 * u);
                dot(g, x, y, radius, "#1e3032");
                g.strokeStyle = "#d1c6a1";
                g.lineWidth = 1.6 * u;
                g.stroke();
                for (let i = 0; i < 7; i++) {
                    const a = (.80 + i * .231) * Math.PI;
                    this.line(g, x + Math.cos(a) * radius * .72, y + Math.sin(a) * radius * .72, x + Math.cos(a) * radius * .91, y + Math.sin(a) * radius * .91, "#d4c6a0", u);
                }
                const value = Number.parseFloat(e.cars[0]) || e.cars.join("").length;
                const angle = Math.PI * (.83 + (1.15 * (.22 + .72 * ((Math.abs(value) % 13) / 13))) * op);
                this.line(g, x, y, x + Math.cos(angle) * radius * .83, y + Math.sin(angle) * radius * .83, ink, 2 * u);
                dot(g, x, y, 2 * u, ink);
                if (act === "offset" || act === "mark") {
                    const target = e.fault ? 1 : 2;
                    for (let i = 0; i < 4; i++) {
                        const dx = x + (i - 1.5) * 7 * u;
                        this.line(g, dx, y + 12 * u, dx, y + (i === target ? 20 : 16) * u, i === target ? ink : "#b4bcaa", i === target ? 2 * u : u);
                    }
                }
                if (active)
                    drawLabel(instrumentText(s, e, st, v.row));
            }
            else {
                this.signalAt(g, x, y, !(e.fault && act === "halt" && op > .4), u);
                if (["scan", "inspect", "gate", "bypass", "miss", "bom", "generic"].includes(act)) {
                    g.save();
                    g.translate(p[0], p[1]);
                    g.rotate(p[2]);
                    for (const sign of [-1, 1])
                        this.box(g, -4 * u, sign * 10 * u - 3 * u, 8 * u, 6 * u, 1, "#535e55", "#bfc49f");
                    if (working && act !== "bypass" && act !== "miss")
                        this.line(g, (op - .5) * 8 * u, -11 * u, (op - .5) * 8 * u, 11 * u, ink, 1.8 * u);
                    g.restore();
                }
                if (active && !["sort", "shunt", "order"].includes(act))
                    drawLabel(instrumentText(s, e, st, v.row));
            }
        }
        meet(g, m, v, st) {
            if (m.spec.action !== "meet" || v.event.alt || st.act === "header" || ["D", "W"].includes(v.event.to))
                return;
            const path = m.outputs.rM, u = st.unit;
            const common = [...path.seq].find(id => st.route.seq.includes(id));
            const j = path.stops[common];
            const end = Math.max(path.entry + 2, (j || path.total * .54) - 56 * u);
            const d = path.entry + (end - path.entry) * ease(bound(st.t / .40));
            const a = bogiePose(path, d, 35 * u), b = bogiePose(path, d - 35 * u, 25 * u);
            paintWagon(this, g, ...b, u * .8, { kind: "service", label: "связь" }, false, "#b1dae1");
            paintEngine(this, g, "mail", ...a, u * .84, st.t, st.t < .39);
            if (st.t > .36 && m.w > 460) {
                const name = m.spec.n === 1 ? "two.fasta" : m.spec.n === 3 ? "gc.tsv" : "new.tsv";
                this.badge(g, name, a[0], a[1] + 15 * u, "#c0dce2", m, u * .87, 83);
            }
        }
        manualLevers(g, m, v, st) {
            this.pins = [];
            for (const [id, key, on] of [["A", "А", v.select === "U"], ["B", "Б", v.bTurn]]) {
                const n = m.nodes[id], pos = this.platePoint(m, n, 23 * st.unit);
                this.line(g, n[0], n[1], pos[0], pos[1], "#d2ba84", 1.2 * st.unit);
                const color = on ? "#f6c87b" : "#b9d4c1";
                dot(g, pos[0], pos[1], 11 * st.unit, "#203b34");
                g.strokeStyle = color;
                g.lineWidth = 1.6;
                g.stroke();
                this.txt(g, key, pos[0], pos[1] + .5, color, 11 * st.unit, "center", 700);
                this.pins.push({ key, x: pos[0], y: pos[1] });
            }
        }
        draw(v) {
            const spec = v.manual ? shiftSpec(v.backup) : mapSpec(v.row);
            const w = this.cv.clientWidth, h = this.cv.clientHeight;
            if (!w || !h)
                return;
            const dpr = bound(devicePixelRatio || 1, 1, 2), key = [spec.id, w, h, dpr].join("/");
            if (this.key !== key) {
                this.cv.width = Math.round(w * dpr);
                this.cv.height = Math.round(h * dpr);
                this.model = makeNetwork(spec, w, h);
                this.backdrop(this.model, dpr);
                this.key = key;
            }
            const m = this.model, g = this.g, st = dispatchState(m, v), u = st.unit;
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.drawImage(this.base, 0, 0, w, h);
            const stroke = v.manual ? (v.red ? "#ffba98" : "#e6c982") : "#e8d19394";
            if (!st.noTrain && v.event.to !== "W")
                this.activeLine(g, st.track, st.from, v.manual ? st.route.total : Math.min(st.track.total, st.d + Math.min(32 * u, m.w * .04)), u, stroke);
            if (m.outputs.lM && v.row) {
                const ids = [...new Set(v.row.good.filter(e => !e.alt).map(e => e.id))];
                ["I", "l", "v"].forEach((key, i) => { if (!ids[i])
                    return; const p = m.nodes[key], q = this.platePoint(m, p, 16 * u); this.badge(g, ids[i], q[0], q[1], "#e5d6a5", m, u, 48); });
            }
            if (v.manual)
                this.manualLevers(g, m, v, st);
            else {
                this.pins = [];
                this.inspectPost(g, m, v, st);
                this.meet(g, m, v, st);
            }
            if (!st.noTrain) {
                const { lead, wagons } = trainPieces(st), link = (a, b) => this.line(g, a[0], a[1], b[0], b[1], "#c6c7ae", 2 * u);
                for (let i = wagons.length - 1; i >= 0; i--) {
                    if (i > 0 || !wagons[i].detached || Math.abs(st.d - st.park) < 4 * u)
                        link(wagons[i].pos, i === 0 ? lead : wagons[i - 1].pos);
                }
                for (const wagon of [...wagons].reverse())
                    paintWagon(this, g, ...wagon.pos, u, wagon.car, wagon.detached, m.spec.region.accent);
                paintEngine(this, g, st.consist.stock, ...lead, u, st.t, v.event.to !== "W" && (v.moving ?? (st.t > .02 && st.t < .94 && st.phase !== "Смена хода")));
                if (m.deck) {
                    const lower = ([x, y, a]) => Math.hypot(x - m.deck.x, y - m.deck.y) < 29 * u && Math.abs(Math.sin(a - m.deck.angle)) < .39;
                    if ([lead, ...wagons.map(w => w.pos)].some(lower))
                        this.drawDeck(g, m.deck, u);
                }
                if (st.act === "uncouple" && st.t > .62 && wagons.length) {
                    const q = wagons[0].pos;
                    this.badge(g, "INFO", q[0], q[1] + 18 * u, "#ffc2a3", m, u);
                }
            }
            if (v.manual) {
                const point = trackPoint(st.route, st.from + 24 * u), pr = this.platePoint(m, point, 14 * u);
                this.signalAt(g, pr[0], pr[1], !v.waiting, u);
            }
            return st;
        }
    }
    function routeThumbnail(canvas, spec) {
        const w = 260, h = 104, ratio = 2, g = canvas.getContext("2d");
        canvas.width = w * ratio;
        canvas.height = h * ratio;
        g.setTransform(ratio, 0, 0, ratio, 0, 0);
        const m = makeNetwork(spec, w, h), p = spec.region;
        g.fillStyle = p.ground;
        g.fillRect(0, 0, w, h);
        const grad = g.createLinearGradient(0, h, w, 0);
        grad.addColorStop(0, p.shade);
        grad.addColorStop(1, p.light + "88");
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
        const draw = (pts, color, width) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = color; g.lineWidth = width; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
        for (const path of m.edges.values()) {
            draw(path.pts, p.shade, 3);
            draw(path.pts, "#d4d7bf9c", 1);
        }
        const main = m.outputs.M;
        draw(main.pts.slice(1), p.accent, 2.4);
        for (const k of ["U", "D", "M"]) {
            const q = m.nodes[k];
            dot(g, q[0], q[1], 3.7, "#293631");
            dot(g, q[0], q[1], 2, k === "M" ? p.accent : "#e3e1cc");
        }
        const pos = trackPoint(main, main.entry + (main.total - main.entry) * .46);
        g.save();
        g.translate(pos[0], pos[1]);
        g.rotate(pos[2]);
        g.fillStyle = "#233331";
        g.fillRect(-6, -3.3, 12, 6.6);
        g.fillStyle = "#f5d399";
        g.fillRect(-5, -2, 7, 4);
        g.fillStyle = "#fbf4d0";
        g.fillRect(3, -2, 2, 4);
        g.restore();
    }
    window.FastaRailwayEngine = Object.freeze({
        Yard: ExpressYard, mapSpec, railTitle, routeThumbnail, locos, operations, platformStyle
    });
})();
