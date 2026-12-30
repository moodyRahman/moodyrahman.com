import { generate, distance } from "./palette.js";

let colors = [
    {
        "bg-color": "#07093c",
        "text-color": "#FFF8E7",
        "accent": "#FFF8E7",
        "icon": "#FFF8E7",
        "name": "cosmic"
    },
    {
        "bg-color": "#795879",
        "text-color": "#E8E8E8",
        "accent": "#E9DDE7",
        "icon": "#C3A29E",
        "name": "fairy-like"
    },
    {
        "bg-color": "#000000",
        "text-color": "#F41515",
        "accent": "#EEEEEE",
        "icon": "#DC5F00",
        "name": "evil"
    },
    {
        "bg-color": "#182747",
        "text-color": "#D8D8D8",
        "accent": "#7E9A84",
        "icon": "#D8D8D8",
        "name": "aquatic"
    },
    {
        "bg-color": "#272727",
        "text-color": "#D4AA7D",
        "accent": "#EFD09E",
        "icon": "#D2D8B3",
        "name": "luxurious"
    },
    {
        "bg-color": "#EDBFC6",
        "text-color": "#654B43",
        "accent": "#5F4842",
        "icon": "#432E36",
        "name": "psittacina"
    },
    {
        "bg-color": "#006d77",
        "text-color": "#edf6f9",
        "accent": "#C7E6E4",
        "icon": "#e29578",
        "name": "rainy, but like, in a nice way"
    },
    {
        "bg-color": "#1155DF",
        "text-color": "#1C1018",
        "accent": "#ffe700",
        "icon": "#04c4ec",
        "name": "neon"
    },
    {
        "bg-color": "#3a2558",
        "text-color": "#C3B7D7",
        "accent": "#A592C9",
        "icon": "#6a518a",
        "name": "pulsating"
    },
    {
        "bg-color": "#F00000",
        "text-color": "#000000",
        "accent": "#FFEBEB",
        "icon": "#ff3938",
        "name": "wretched"
    },
    {
        "bg-color": "#fc9f9f",
        "text-color": "#424242",
        "accent": "#791616",
        "icon": "#fdaaaa",
        "name": "like bubblegum"
    },
    {
        "bg-color": "#e34029",
        "bg-color": "#0D5D56",
        "text-color": "#8FD5A6",
        "accent": "#329F5B",
        "icon": "#8FD5A6",
        "name": "verdant"
    },
    {
        "bg-color": "#000000",
        "text-color": "#008F11",
        "accent": "#008F11",
        "icon": "#008F11",
        "name": "in the matrix"

    },

];

const element = document.getElementById("lucky");
// curated palettes left to show before they start over
let unseen = [];
// the last few backgrounds, so a new palette doesn't look like one you just saw
let recent = [];
let clicks = 0;

const apply = (color) => {
    for (const key in color) {
        document.documentElement.style.setProperty(`--${key}`, color[key]);
    }
    recent = [color["bg-color"], ...recent].slice(0, 5);
    element.querySelector("span").innerHTML = `im feelin' <i>${color.name}</i>`;
};

const curated = () => {
    if (unseen.length === 0) unseen = [...colors];
    return unseen.splice(Math.floor(Math.random() * unseen.length), 1)[0];
};

const fresh = () => {
    let color;
    for (let tries = 0; tries < 20; tries++) {
        color = generate(crypto.getRandomValues(new Uint32Array(1))[0]);
        if (recent.every(bg => distance(bg, color["bg-color"]) > 0.15)) break;
    }
    return color;
};

const lucky = (e) => {
    e.preventDefault();
    // every fourth click is a hand picked one
    apply(++clicks % 4 === 0 ? curated() : fresh());
};

element.addEventListener("click", lucky);


let fallen = false;
let restore = null;
// widest an opened link can get, which is what it would take up in normal flow
let projectsWidth = 0;

const collapse = (e) => {
    e.preventDefault();
    // a second click sends everything back where it started
    if (fallen) {
        if (restore) restore();
        return;
    }
    fallen = true;

    const { Engine, Runner, Bodies, Body, Composite, Events } = Matter;

    const root = document.documentElement;
    const viewport = window.innerHeight;
    const startHeight = Math.max(root.scrollHeight, viewport);
    const width = root.clientWidth;
    const getFloor = () => window.scrollY + window.innerHeight;

    // measure everything before pulling anything out of the layout
    // an opened link can be as wide as the project list minus its own side margins
    const margins = parseFloat(getComputedStyle(document.querySelector(".proj-link")).marginLeft) * 2;
    projectsWidth = document.querySelector(".projects").getBoundingClientRect().width - margins;
    const pieces = [...document.querySelectorAll("p, h4, .proj-link, .section > a")].map(el => {
        const r = el.getBoundingClientRect();
        return {
            el,
            x: r.left + window.scrollX,
            y: r.top + window.scrollY,
            w: r.width,
            h: r.height,
        };
    });

    // extra room below so there's still somewhere to scroll once everything is out of the flow
    document.body.style.height = `${startHeight + viewport * 2}px`;
    root.style.overflowX = "hidden";

    const engine = Engine.create({ positionIterations: 40, velocityIterations: 40, constraintIterations: 4 });
    engine.gravity.y = 1.8

    // the floor is the bottom edge of what's on screen, so it moves as you scroll.
    // it's thick so fast scrolling can't tunnel things through it.
    const THICK = 2000;
    const floor = Bodies.rectangle(width / 2, getFloor() + THICK / 2, width * 4, THICK, { isStatic: true });
    const wallL = Bodies.rectangle(-THICK / 2, startHeight, THICK, startHeight * 10, { isStatic: true });
    const wallR = Bodies.rectangle(width + THICK / 2, startHeight, THICK, startHeight * 10, { isStatic: true });
    Composite.add(engine.world, [floor, wallL, wallR]);

    for (const p of pieces) {
        const s = p.el.style;
        s.position = "absolute";
        s.left = "0px";
        s.top = "0px";
        s.width = `${p.w}px`;
        s.margin = "0";
        s.boxSizing = "border-box";
        s.zIndex = "1";

        p.origW = p.w;
        p.wasActive = p.el.classList.contains("active");
        p.body = Bodies.rectangle(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, {
            restitution: 0,
            friction: 0.4,
            frictionStatic: 1,
            frictionAir: 0.002,
            slop: 0.01,
        });
        // held in place until its turn to fall
        Body.setStatic(p.body, true);
        Composite.add(engine.world, p.body);

        setTimeout(() => {
            Body.setStatic(p.body, false);
            // a small hop up and a random push, so they don't all land in one pile
            Body.setVelocity(p.body, { x: (Math.random() - 0.5) * 4, y: -(1 + Math.random()) });
            Body.setAngularVelocity(p.body, (Math.random() - 0.5) * 0.03);
        }, Math.random() * 250);
    }

    Events.on(engine, "beforeUpdate", () => {
        Body.setPosition(floor, { x: width / 2, y: getFloor() + THICK / 2 });
    });

    Events.on(engine, "afterUpdate", () => {
        for (const p of pieces) {
            const { x, y } = p.body.position;
            p.el.style.transform = `translate(${x - p.w / 2}px, ${y - p.h / 2}px) rotate(${p.body.angle}rad)`;
        }
    });

    for (const p of pieces) {
        p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }

    // elements can change size after they fall (e.g. a tooltip opening on click),
    // so keep each body matched to its element's current size
    const resizer = new ResizeObserver(entries => {
        for (const entry of entries) {
            const p = pieces.find(piece => piece.el === entry.target);
            const w = p.el.offsetWidth;
            const h = p.el.offsetHeight;
            if (Math.abs(w - p.w) < 1 && Math.abs(h - p.h) < 1) continue;
            Body.scale(p.body, w / p.w, h / p.h);
            p.w = w;
            p.h = h;
        }
    });
    for (const p of pieces) resizer.observe(p.el);

    const runner = Runner.create();
    Runner.run(runner, engine);

    restore = () => {
        restore = null;
        Runner.stop(runner);
        resizer.disconnect();

        // put back any link that was opened while it was falling, so it doesn't fly home oversized
        for (const p of pieces) {
            if (p.wasActive || !p.el.classList.contains("active")) continue;
            p.el.classList.remove("active");
            const tip = p.el.querySelector(".tool-tip");
            if (tip) tip.style.display = "";
            p.el.style.width = `${p.origW}px`;
            p.el.style.maxWidth = "";
        }

        // fly each piece from wherever it landed back to its original spot
        for (const p of pieces) {
            const delay = Math.random() * 300;
            p.el.style.transition = `transform 700ms ease-in-out ${delay}ms`;
            p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(0rad)`;
        }

        // once they're home, hand the elements back to normal layout so it can all fall again
        setTimeout(() => {
            for (const p of pieces) {
                const s = p.el.style;
                for (const prop of ["position", "left", "top", "width", "maxWidth", "margin", "boxSizing", "zIndex", "transform", "transition"]) {
                    s[prop] = "";
                }
            }
            document.body.style.height = "";
            root.style.overflowX = "";
            fallen = false;
        }, 1100);
    };
};

document.getElementById("fall").addEventListener("click", collapse);


const buttons = document.querySelectorAll(".proj-link");

buttons.forEach(button => {

    button.addEventListener("click", async (e) => {
        // everything is flying home, don't reopen anything mid-flight
        if (fallen && !restore) return;
        const t = button.querySelector(".tool-tip");
        t.style.display = "inline";
        if (fallen && button.style.position === "absolute") {
            // out of the flow, a fixed width would just make the tooltip wrap into a tall box,
            // so let it size to its content like it would in the normal layout
            button.style.width = "auto";
            button.style.maxWidth = `${projectsWidth}px`;
        }
        !button.classList.contains("active") ? (() => { button.classList.add("active"); e.preventDefault() })() : void (0);
    })

    // const tip = button.querySelector(".tool-tip");
    // button.addEventListener("mouseover", starter(tip));
    // button.addEventListener("touchstart", starter(tip));
    // button.addEventListener("mouseout", ender(tip));
    // button.addEventListener("touchend", ender(tip));
});


// ---- silly pixel effects ----
// each effect gets the low-res grid size and returns a frame function: (ctx, t, dt) => true once finished.
// the canvas is drawn at 1/PX scale and blown up with image-rendering: pixelated.
const PX = 8;
const rand = (a, b) => a + Math.random() * (b - a);
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#fff";
const palette = () => [cssVar("--accent"), cssVar("--text-color"), cssVar("--icon")];
const rainbow = ["#ff004d", "#ffa300", "#ffec27", "#00e436", "#29adff", "#83769c", "#ff77a8"];
const dot = (ctx, x, y, c, a = 1) => {
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    ctx.globalAlpha = 1;
};

const effects = {
    confetti: (w, h) => {
        const ps = Array.from({ length: Math.ceil(w * h / 40) }, () => ({
            x: rand(0, w), y: rand(-h * 0.5, h), vy: rand(18, 40), vx: rand(-6, 6), c: rainbow[Math.floor(rand(0, rainbow.length))],
        }));
        return (ctx, t, dt) => {
            for (const p of ps) {
                p.x += p.vx * dt; p.y += p.vy * dt;
                dot(ctx, p.x, p.y, p.c);
                dot(ctx, p.x + 1, p.y, p.c);
            }
            return t > 4;
        };
    },

    explosion: (w, h, o) => {
        // the first burst comes from the button, the rest go off all over the screen
        const ps = [];
        const burst = (x, y) => {
            const c = rainbow[Math.floor(rand(0, rainbow.length))];
            for (let i = 0; i < 110; i++) {
                const a = rand(0, Math.PI * 2), sp = rand(8, 45);
                ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, c: Math.random() < 0.7 ? c : "#fff", born: null });
            }
        };
        burst(o.x, o.y);
        let next = 0.25;
        return (ctx, t, dt) => {
            while (t >= next && next < 2.5) { burst(rand(w * 0.05, w * 0.95), rand(h * 0.1, h * 0.8)); next += 0.2; }
            for (let i = ps.length - 1; i >= 0; i--) {
                const p = ps[i];
                if (p.born === null) p.born = t;
                const age = t - p.born;
                if (age > 1.6) { ps.splice(i, 1); continue; }
                p.vy += 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
                dot(ctx, p.x, p.y, p.c, 1.6 - age);
            }
            return t > 3;
        };
    },

    rain: (w, h) => {
        const cols = Array.from({ length: Math.floor(w / 2) }, (_, i) => ({
            x: i * 2, y: rand(-h * 0.3, h), v: rand(25, 70), len: Math.floor(rand(4, 14)),
        }));
        const [c1, c2] = palette();
        return (ctx, t, dt) => {
            for (const c of cols) {
                c.y += c.v * dt;
                for (let i = 0; i < c.len; i++) dot(ctx, c.x, c.y - i, i === 0 ? c2 : c1, 1 - i / c.len);
            }
            return t > 3.5;
        };
    },

    invaders: (w, h) => {
        const sprite = [
            "..#.....#..",
            "...#...#...",
            "..#######..",
            ".##.###.##.",
            "###########",
            "#.#######.#",
            "#.#.....#.#",
            "...##.##...",
        ];
        const [c1, c2] = palette();
        const rows = Math.ceil(h / 11) + 1;
        const perRow = Math.ceil(w / 16) + 2;
        return (ctx, t) => {
            const flip = Math.floor(t * 3) % 2;
            const sway = Math.sin(t * 2) * 6;
            const scroll = (t * 10) % 11;
            for (let r = 0; r < rows; r++) {
                for (let i = 0; i < perRow; i++) {
                    const ox = i * 16 - 16 + sway + (r % 2 ? 6 : 0);
                    const oy = r * 11 - 11 + scroll;
                    sprite.forEach((line, y) => [...line].forEach((ch, x) => {
                        if (ch === "#") dot(ctx, ox + x, oy + y + (flip && y > 5 ? 1 : 0), r % 2 ? c1 : c2);
                    }));
                }
            }
            return t > 4;
        };
    },

    dissolve: (w, h) => {
        const order = Array.from({ length: w * h }, (_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]];
        }
        const c = palette()[0];
        let drawn = 0, cleared = 0;
        return (ctx, t) => {
            const n = t < 1.5 ? t / 1.5 : 1;
            const gone = t > 1.7 ? (t - 1.7) / 1.5 : 0;
            ctx.fillStyle = c;
            const hi = Math.floor(order.length * n), lo = Math.floor(order.length * gone);
            for (; drawn < hi; drawn++) ctx.fillRect(order[drawn] % w, Math.floor(order[drawn] / w), 1, 1);
            for (; cleared < lo; cleared++) ctx.clearRect(order[cleared] % w, Math.floor(order[cleared] / w), 1, 1);
            return t > 3.2;
        };
    },

    // ---- atari-flavored ones ----

    starfield: (w, h) => {
        // hyperspace: stars streak outward from the middle of the screen
        const cx = w / 2, cy = h / 2, maxR = Math.hypot(cx, cy) + 4;
        const mk = (fresh) => ({ a: rand(0, Math.PI * 2), r: fresh ? rand(1, maxR) : rand(0.5, 3), c: Math.random() < 0.7 ? "#fff" : rainbow[Math.floor(rand(0, rainbow.length))] });
        const stars = Array.from({ length: 350 }, () => mk(true));
        return (ctx, t, dt) => {
            const boost = 1 + t * 0.8;
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                const v = (s.r * 1.2 + 6) * boost;
                const tail = Math.max(1, v * 0.06);
                for (let k = 0; k < tail; k++) {
                    const r = s.r - k;
                    dot(ctx, cx + Math.cos(s.a) * r, cy + Math.sin(s.a) * r, s.c, 1 - k / tail);
                }
                s.r += v * dt;
                if (s.r > maxR) stars[i] = mk(false);
            }
            return t > 3.5;
        };
    },

    pong: (w, h) => {
        const mkBall = () => ({ x: rand(w * 0.2, w * 0.8), y: rand(h * 0.2, h * 0.8), vx: rand(40, 80) * (Math.random() < 0.5 ? -1 : 1), vy: rand(25, 60) * (Math.random() < 0.5 ? -1 : 1), trail: [], c: rainbow[Math.floor(rand(0, rainbow.length))] });
        const balls = Array.from({ length: 9 }, mkBall);
        let ly = h / 2, ry = h / 2;
        const pad = Math.max(10, Math.floor(h / 8));
        return (ctx, t, dt) => {
            // dashed net
            for (let y = 0; y < h; y += 4) { dot(ctx, w / 2, y, "#fff", 0.6); dot(ctx, w / 2, y + 1, "#fff", 0.6); }
            for (const b of balls) {
                b.x += b.vx * dt; b.y += b.vy * dt;
                if (b.y < 0 || b.y > h - 2) { b.vy *= -1; b.y = Math.max(0, Math.min(h - 2, b.y)); }
                if (b.x < 3 || b.x > w - 5) { b.vx *= -1; b.x = Math.max(3, Math.min(w - 5, b.x)); }
                b.trail.unshift({ x: b.x, y: b.y });
                if (b.trail.length > 14) b.trail.pop();
                b.trail.forEach((p, i) => { ctx.globalAlpha = 1 - i / 14; ctx.fillStyle = b.c; ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 2, 2); });
                ctx.globalAlpha = 1;
            }
            // paddles chase the nearest ball on their side
            const lb = balls.reduce((m, b) => (b.x < m.x ? b : m)), rb = balls.reduce((m, b) => (b.x > m.x ? b : m));
            ly += Math.sign(lb.y - ly) * Math.min(Math.abs(lb.y - ly), 70 * dt);
            ry += Math.sign(rb.y - ry) * Math.min(Math.abs(rb.y - ry), 70 * dt);
            ctx.fillStyle = "#fff";
            ctx.fillRect(1, Math.floor(ly - pad / 2), 2, pad);
            ctx.fillRect(w - 3, Math.floor(ry - pad / 2), 2, pad);
            return t > 4.5;
        };
    },

    breakout: (w, h) => {
        const BW = 6, BH = 2, PW = 7, PH = 3, TOP = 3;
        const cols = Math.floor(w / PW), rowsN = Math.floor((h * 0.6 - TOP) / PH);
        const bricks = Array.from({ length: rowsN }, (_, r) => Array.from({ length: cols }, () => true));
        const balls = Array.from({ length: 7 }, () => ({ x: rand(w * 0.1, w * 0.9), y: rand(h * 0.7, h - 3), vx: rand(35, 70) * (Math.random() < 0.5 ? -1 : 1), vy: -rand(40, 70) }));
        const hit = (x, y) => {
            const bx = Math.floor(x / PW), by = Math.floor((y - TOP) / PH);
            if (by < 0 || by >= rowsN || bx < 0 || bx >= cols || !bricks[by][bx]) return false;
            bricks[by][bx] = false;
            return true;
        };
        return (ctx, t, dt) => {
            bricks.forEach((row, r) => row.forEach((alive, c) => {
                if (!alive) return;
                ctx.fillStyle = rainbow[r % rainbow.length];
                ctx.fillRect(c * PW + Math.floor((w - cols * PW) / 2), TOP + r * PH, BW, BH);
            }));
            for (const b of balls) {
                const ox = Math.floor((w - cols * PW) / 2);
                b.x += b.vx * dt; b.y += b.vy * dt;
                if (hit(b.x - ox, b.y)) b.vy *= -1;
                if (b.x < 0 || b.x > w - 2) { b.vx *= -1; b.x = Math.max(0, Math.min(w - 2, b.x)); }
                if (b.y < 0 || b.y > h - 2) { b.vy *= -1; b.y = Math.max(0, Math.min(h - 2, b.y)); }
                ctx.fillStyle = "#fff";
                ctx.fillRect(Math.floor(b.x), Math.floor(b.y), 2, 2);
            }
            return t > 5;
        };
    },

    pacman: (w, h) => {
        const ghostCols = ["#ff0000", "#ffb8ff", "#00ffff", "#ffb852"];
        const lanes = Math.max(2, Math.floor(h / 16));
        const pacShape = (dx, dy, open) => {
            if (dx * dx + dy * dy > 12.5) return false;
            return !(open && dx > 0 && Math.abs(dy) <= dx * 0.8);
        };
        const ghostShape = (x, y, frame) => {
            if (y < 3) return (x - 3) * (x - 3) + (y - 3) * (y - 3) <= 10.5;
            if (y < 6) return true;
            return (x + frame) % 2 === 0;
        };
        const speed = (w + 60) / 4.2;
        const laneData = Array.from({ length: lanes }, (_, k) => ({ y: Math.floor((k + 0.5) * h / lanes) - 3, dir: k % 2 ? -1 : 1, delay: rand(0, 0.8), ghosts: Math.floor(rand(1, 4)) }));
        return (ctx, t) => {
            const frame = Math.floor(t * 8) % 2;
            for (const ln of laneData) {
                const tt = Math.max(0, t - ln.delay);
                const px = -8 + tt * speed;
                const X = (x) => (ln.dir > 0 ? x : w - x - 7);
                // pellets ahead of pac-man
                for (let x = Math.ceil(px / 5) * 5 + 12; x < w; x += 5) dot(ctx, X(x) + 3, ln.y + 3, "#ffe0b0");
                // pac-man
                for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
                    const sx = ln.dir > 0 ? x : 6 - x;
                    if (pacShape(sx - 3, y - 3, frame)) dot(ctx, X(px) + x, ln.y + y, "#ffe600");
                }
                // ghosts running ahead of him
                for (let g = 0; g < ln.ghosts; g++) {
                    const gx = px + 14 + g * 10;
                    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
                        if (ghostShape(x, y, frame)) dot(ctx, X(gx) + x, ln.y + y, ghostCols[g % 4]);
                    }
                }
            }
            return t > 4.3;
        };
    },

    meteors: (w, h) => {
        const mk = (fresh) => ({ x: rand(-h, w), y: fresh ? rand(-h * 0.5, h) : rand(-20, 0), v: rand(50, 110), len: Math.floor(rand(6, 16)) });
        const ms = Array.from({ length: Math.ceil(w / 5) }, () => mk(true));
        const fire = ["#fff", "#ffec27", "#ffa300", "#ff004d", "#83769c"];
        return (ctx, t, dt) => {
            for (let i = 0; i < ms.length; i++) {
                const m = ms[i];
                m.x += m.v * dt * 0.7; m.y += m.v * dt * 0.7;
                for (let k = 0; k < m.len; k++) dot(ctx, m.x - k, m.y - k, fire[Math.min(fire.length - 1, Math.floor(k / m.len * fire.length))], 1 - k / m.len);
                if (m.y > h + 5 || m.x > w + 5) ms[i] = mk(false);
            }
            return t > 3.5;
        };
    },

    snake: (w, h) => {
        const lanes = Math.max(2, Math.ceil(h / 16));
        const len = 80;
        const snakes = Array.from({ length: lanes }, (_, k) => ({
            y: (k + 0.5) * h / lanes, phase: rand(0, 6), delay: rand(0, 1), speed: rand(0.8, 1.2), trail: [],
        }));
        return (ctx, t) => {
            for (const sn of snakes) {
                const tt = Math.max(0, t - sn.delay);
                const x = tt * sn.speed * w / 3 - 5;
                const y = sn.y + Math.sin(tt * 4 + sn.phase) * 5;
                sn.trail.unshift({ x, y });
                if (sn.trail.length > len) sn.trail.pop();
                sn.trail.forEach((p, i) => {
                    ctx.fillStyle = rainbow[(Math.floor(i / 4) + Math.floor(sn.phase)) % rainbow.length];
                    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 2, 2);
                });
                dot(ctx, x + 1, y, "#fff");
            }
            return t > 4;
        };
    },
};

const effectNames = Object.keys(effects);
let effectBag = [];
let lastEffect = null;
let stopEffect = null;

const nextEffect = () => {
    if (effectBag.length === 0) {
        // new round: every effect once, shuffled, and don't start with the one we just ended on
        effectBag = [...effectNames].sort(() => Math.random() - 0.5);
        if (effectBag.length > 1 && effectBag[0] === lastEffect) effectBag.push(effectBag.shift());
    }
    lastEffect = effectBag.shift();
    return lastEffect;
};

const pixelParty = (e) => {
    e.preventDefault();
    if (stopEffect) stopEffect();

    const name = nextEffect();
    const w = Math.ceil(window.innerWidth / PX);
    const h = Math.ceil(window.innerHeight / PX);
    const rect = e.currentTarget.getBoundingClientRect();
    const origin = { x: (rect.left + rect.width / 2) / PX, y: (rect.top + rect.height / 2) / PX };

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
        position: "fixed", inset: "0", width: "100vw", height: "100vh",
        imageRendering: "pixelated", pointerEvents: "none", zIndex: "9999",
    });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const frame = effects[name](w, h, origin);
    const FADE = 800;
    let start = null, last = null, raf, fading = false;
    const stop = () => {
        cancelAnimationFrame(raf);
        canvas.remove();
        if (stopEffect === stop) stopEffect = null;
    };
    stopEffect = stop;

    const tick = (now) => {
        if (start === null) { start = last = now; }
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        // the dissolve effect draws on top of what's there, the rest redraw each frame
        if (name !== "dissolve") ctx.clearRect(0, 0, w, h);
        // once an effect is done, keep it animating while the whole canvas fades out
        const done = frame(ctx, (now - start) / 1000, dt);
        if (done && !fading) {
            fading = true;
            canvas.style.transition = `opacity ${FADE}ms ease-out`;
            canvas.style.opacity = "0";
            setTimeout(stop, FADE);
        }
        raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
};

document.getElementById("pixels").addEventListener("click", pixelParty);
