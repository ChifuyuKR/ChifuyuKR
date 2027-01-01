// Draws the profile's SVGs from the real contribution calendar.
// Run: node scripts/build.mjs   (needs an authenticated gh CLI)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const LOGIN = "ChifuyuKR";
const OUT = new URL("../assets/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const query = `{user(login:"${LOGIN}"){contributionsCollection{contributionCalendar{
  totalContributions weeks{contributionDays{contributionCount}}}}}}`;
const res = JSON.parse(execFileSync("gh", ["api", "graphql", "-f", `query=${query}`], { encoding: "utf8" }));
const calendar = res.data.user.contributionsCollection.contributionCalendar;
const weeks = calendar.weeks.map((w) => w.contributionDays.reduce((n, d) => n + d.contributionCount, 0));
const total = calendar.totalContributions;

const THEMES = {
  dark: { wall: "#17121c", text: "#fbf0df", ok: "#8ccf7e", line: "#f2914a", unit: "#241a2c", frame: "#4a3140" },
  light: { wall: "#f3dccb", text: "#2a1a26", ok: "#3f8f45", line: "#d8702a", unit: "#fff8ee", frame: "#7d4a48" },
};
const SCREEN = { bg: "#1c1524", bezel: "#17121c", text: "#fff3e2", soft: "#e3b7ae", line: "#f2914a", ok: "#8ccf7e" };

const art = (name) => "data:image/webp;base64," + readFileSync(new URL(`art/${name}.webp`, import.meta.url)).toString("base64");
const ART = Object.fromEntries(["garden", "cat", "mug", "angel", "halo", "vine", "rose-red", "rose-white"].map((n) => [n, art(n)]));

const T = {
  en: {
    role: "SysSecOps", focus: ["Systems, network", "and security"],
    activity: "GitHub activity", contributions: "contributions", period: "in the last year",
    up: "In service", services: ["Kubernetes", "Proxmox", "Cloudflare", "Grafana", "BGP"],
    rack: [
      ["Platform", "Linux (Debian, Ubuntu), Docker, Kubernetes, Proxmox, Coolify"],
      ["Network", "BGP, VXLAN, GRE, IP failover, MikroTik, WireGuard, Tailscale, IPsec"],
      ["Web", "Nginx"],
      ["Security", "Cloudflare"],
      ["Cloud", "AWS, Vercel, Cloudflare"],
      ["Automation", "Ansible, Terraform, GitHub Actions, GitLab CI"],
      ["Monitoring", "Grafana, Prometheus, Netdata"],
      ["Storage", "Ceph, ZFS, Proxmox Backup Server"],
      ["Data", "PostgreSQL, MariaDB, MongoDB, Redis, RabbitMQ"],
      ["Code", "Java, Kotlin, JavaScript, TypeScript, Python, Bash, Git, npm"],
    ],
  },
  fr: {
    role: "SysSecOps", focus: ["Systèmes, réseau", "et sécurité"],
    activity: "Activité GitHub", contributions: "contributions", period: "sur un an",
    up: "En service", services: ["Kubernetes", "Proxmox", "Cloudflare", "Grafana", "BGP"],
    rack: [
      ["Plateforme", "Linux (Debian, Ubuntu), Docker, Kubernetes, Proxmox, Coolify"],
      ["Réseau", "BGP, VXLAN, GRE, IP failover, MikroTik, WireGuard, Tailscale, IPsec"],
      ["Web", "Nginx"],
      ["Sécurité", "Cloudflare"],
      ["Cloud", "AWS, Vercel, Cloudflare"],
      ["Automatisation", "Ansible, Terraform, GitHub Actions, GitLab CI"],
      ["Supervision", "Grafana, Prometheus, Netdata"],
      ["Stockage", "Ceph, ZFS, Proxmox Backup Server"],
      ["Données", "PostgreSQL, MariaDB, MongoDB, Redis, RabbitMQ"],
      ["Code", "Java, Kotlin, JavaScript, TypeScript, Python, Bash, Git, npm"],
    ],
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, size, fill, s, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;

const STYLE = `<style>
text{font-family:"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif}
.led{animation:led 2.2s steps(2,jump-none) infinite}
.steam{animation:steam 3.4s ease-out infinite}
.halo{animation:halo 2.8s ease-in-out infinite alternate;transform-origin:331px -10px}
.cat{animation:cat 3s ease-in-out infinite alternate;transform-origin:150px 220px}
.petal{animation:petal 14s linear infinite;opacity:0}
.pulse{animation:pulse 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes led{from{opacity:1}to{opacity:.35}}
@keyframes steam{0%{opacity:0;transform:translateY(12px)}40%{opacity:.8}100%{opacity:0;transform:translateY(-26px)}}
@keyframes halo{from{transform:translateY(8px) rotate(-4deg)}to{transform:translateY(-14px) rotate(6deg)}}
@keyframes cat{from{transform:scaleY(1)}to{transform:scaleY(1.018)}}
@keyframes petal{0%{opacity:0;transform:translate(0,0) rotate(0)}8%,85%{opacity:.95}100%{opacity:0;transform:translate(-520px,620px) rotate(560deg)}}
@keyframes pulse{from{transform:scale(1);opacity:.7}to{transform:scale(3.4);opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`;

const svg = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label).replace(/"/g, "&quot;")}">${STYLE}${body}</svg>\n`;

function chart(c, x, y, w, h) {
  const max = Math.max(1, ...weeks);
  const pts = weeks.map((v, i) => [x + (i / (weeks.length - 1)) * w, y + h - (v / max) * h]);
  const line = pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join(" L");
  const [ex, ey] = pts.at(-1).map((n) => n.toFixed(1));
  return `<path d="M${line} L${x + w} ${y + h} L${x} ${y + h}Z" fill="${c.line}" opacity=".18"/>` +
    `<path d="M${line}" fill="none" stroke="${c.line}" stroke-width="6" stroke-linejoin="round"/>` +
    `<circle class="pulse" cx="${ex}" cy="${ey}" r="9" fill="${c.line}"/><circle cx="${ex}" cy="${ey}" r="9" fill="${c.line}"/>`;
}

// Each picture is embedded once per SVG, then reused.
const PICTURES = new Map();
const img = (name, w, h, extra = "") => {
  PICTURES.set(name, `<image id="i-${name}" href="${ART[name]}" width="${w}" height="${h}"/>`);
  return `<use href="#i-${name}" ${extra}/>`;
};

// The angel is Angel_TPI's original drawing; only the halo is lifted out so it can float.
const angel = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${img("angel", 750, 750)}<g class="halo">${img("halo", 175, 65, 'x="245" y="-42"')}</g></g>`;

const grad = (id, stops, dir = 'x2="0" y2="1"') =>
  `<linearGradient id="${id}" x1="0" y1="0" ${dir}>${stops.map(([o, col, a = 1]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const DEFS = "<defs>" +
  grad("wall", [[0, "#4b2733"], [1, "#2d1a27"]]) +
  grad("desk", [[0, "#9a5c3c"], [0.25, "#7c472f"], [1, "#54301f"]]) +
  grad("glass", [[0, "#2f1f38"], [1, "#181220"]]) +
  grad("gold", [[0, "#c98612"], [0.3, "#ffdf62"], [0.6, "#e9a51c"], [1, "#ffd84f"]], 'x2="1" y2="0"') +
  grad("beam", [[0, "#ffb066", 0.38], [1, "#ffb066", 0]]) +
  grad("curtain", [[0, "#e9b7a4", 0.92], [0.2, "#fbe0cf", 0.86], [0.4, "#e3a996", 0.9], [0.62, "#fce5d6", 0.84], [0.8, "#e8b29c", 0.88], [1, "#fff0e0", 0.8]], 'x2="1" y2="0"') +
  grad("fleece", [[0, "#fff6ea"], [0.45, "#f3dcc8"], [1, "#c99c88"]]) +
  grad("plaid", [[0, "#b52b33"], [1, "#6f141d"]]) +
  `<filter id="fluff" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="13"/></filter><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter><clipPath id="pane"><rect x="150" y="52" width="1700" height="776"/></clipPath></defs>`;

const PETALS = [[700, 60, 0, 1], [1050, 20, -3, 0.8], [1420, 90, -6, 1.1], [1750, 40, -8.5, 0.9], [1950, 120, -11, 1.2], [1250, 10, -12.5, 0.7]];

// The garden stays behind a wide window, so its scale and light make sense from the desk.
const curtain = `<g stroke="#a8604f" stroke-width="3"><path d="M-10 20H232C226 210 190 400 92 540H-10Z" fill="url(#curtain)"/><path d="M-10 540H88C104 660 128 780 134 900H-10Z" fill="url(#curtain)"/><path d="M60 24C62 230 46 420 26 536M118 24C118 230 92 410 50 536M176 24C174 220 138 400 72 536M20 552C28 680 34 800 34 898M52 552C66 680 80 800 82 898" fill="none" opacity=".45"/></g><path d="M-10 522C30 534 66 534 100 520L104 552C66 566 30 566 -10 554Z" fill="#8f1f27" stroke="#4a0f16" stroke-width="3"/>`;
const room = `<rect width="2000" height="1296" fill="url(#wall)"/><g clip-path="url(#pane)"><g transform="translate(35 52) scale(.965)">${img("garden", 2000, 805)}</g>` +
  PETALS.map(([x, y, d, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="petal" style="animation-delay:${d}s" d="M0 0C14 -14 34 -8 34 8C24 18 6 16 0 0Z" fill="#ffd3d6"/></g>`).join("") + `</g>` +
  `<g fill="none" stroke="#3d2119"><rect x="150" y="52" width="1700" height="776" stroke-width="34"/><path d="M673 52V828M1331 52V828" stroke-width="24"/></g>` +
  `<g fill="none" stroke="#a9623e" stroke-width="5"><rect x="168" y="70" width="1664" height="740"/><path d="M662 70V810M1320 70V810"/></g>` +
  `<rect x="110" y="828" width="1780" height="34" rx="4" fill="#6b3b29"/><rect x="110" y="828" width="1780" height="6" fill="#d98a58"/>` +
  curtain + `<g transform="translate(2000 0) scale(-1 1)">${curtain}</g><rect x="-10" y="8" width="2020" height="20" rx="10" fill="#2a1512"/><rect x="-10" y="10" width="2020" height="5" rx="2" fill="#c07a4c"/>` +
  `<g transform="translate(0 96)"><rect y="826" width="2000" height="374" fill="url(#desk)"/><rect y="826" width="2000" height="5" fill="#e09a66"/><path d="M0 890H2000M0 972H2000M0 1078H2000" stroke="#4d2b1c" stroke-width="3" opacity=".5"/>` +
  `<path d="M330 831H1670L1960 1200H40Z" fill="url(#beam)"/></g>`;

// Rose brambles from the overlay titles. x, y, scale, rotation, mirrored.
const vine = (x, y, k, rot = 0, flip = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k * flip} ${k})">${img("vine", 665, 165)}</g>`;
const rose = (kind, x, y, size, rot = 0, flip = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(size / 260 * flip).toFixed(3)} ${(size / 260).toFixed(3)})">${img(`rose-${kind}`, 260, 197, 'x="-130" y="-98"')}</g>`;
const bothSides = (list) => list.map(([k, x, y, z, rot]) => rose(k, x, y, z, rot) + rose(k, 2000 - x, y, z, -rot, -1)).join("");
const brambles = vine(150, -92, 1.35) + vine(1850, -92, 1.35, 0, -1) + vine(262, 60, 1.12, 90) + vine(1738, 60, 1.12, 90, 1).replace("scale(1.12 1.12)", "scale(1.12 -1.12)") +
  bothSides([["red", 128, 288, 82, 70], ["white", 142, 196, 74, 40], ["red", 172, 112, 124, 10], ["white", 268, 62, 100, -18], ["red", 352, 54, 78, 12], ["red", 548, 72, 92, -8], ["white", 616, 90, 66, 24], ["red", 884, 76, 104, 8]]) +
  rose("white", 1000, 58, 100, -6);

// A fleece cat bed with a blanket over the edge.
const bedBack = `<g filter="url(#fluff)"><path d="M-34 66C-40 6 60 -26 162 -26C264 -26 364 6 358 66C350 104 -26 104 -34 66Z" fill="#dcb8a2" stroke="#6e3b32" stroke-width="5"/></g><path d="M8 62C14 26 80 10 162 10C244 10 310 26 316 62C300 92 24 92 8 62Z" fill="#8f1f27" stroke="#4a0f16" stroke-width="3"/>`;
const bedFront = `<g filter="url(#fluff)"><path d="M-36 58C-58 92 -50 160 2 180C60 200 264 200 322 180C374 160 382 92 360 58C350 40 322 44 312 62C282 98 42 98 12 62C2 44 -26 40 -36 58Z" fill="url(#fleece)" stroke="#6e3b32" stroke-width="5"/>
<path d="M-22 74C-34 104 -30 138 4 154M62 104C54 134 56 160 66 180M262 104C270 134 268 160 258 180M346 74C358 104 354 138 320 154" fill="none" stroke="#b98370" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<path d="M-14 62C-6 56 2 62 8 72M80 100C120 108 200 108 246 100M318 72C324 60 334 56 342 64" fill="none" stroke="#fffaf2" stroke-width="7" stroke-linecap="round" opacity=".85"/></g>
<g stroke="#4a0f16" stroke-linejoin="round"><path d="M88 66C120 78 188 80 226 70C234 106 238 144 232 176C190 190 122 188 84 174C78 140 80 102 88 66Z" fill="url(#plaid)" stroke-width="4"/>
<path d="M108 74C102 110 102 146 106 180M142 78C138 114 138 150 140 185M178 79C178 114 180 150 180 185M210 75C214 110 216 146 214 180" fill="none" stroke="#f3cfb4" stroke-width="3" opacity=".55"/><path d="M84 100C130 114 190 114 232 102M82 134C130 148 190 148 236 136" fill="none" stroke="#f3cfb4" stroke-width="3" opacity=".55"/>
<path d="M88 176l-3 16M100 180l-2 16M114 183l-1 16M128 185v16M142 187v16M156 187v16M170 187v16M184 186l1 16M198 184l1 16M212 181l2 16M226 178l3 16" fill="none" stroke="#a3262e" stroke-width="5" stroke-linecap="round"/></g>`;

const stand = (x, y) => `<ellipse cx="${x}" cy="${y + 12}" rx="130" ry="18" fill="#2a1410" opacity=".55" filter="url(#soft)"/><path d="M${x - 16} ${y - 210}H${x + 16}L${x + 21} ${y}H${x - 21}Z" fill="#231c2b"/><path d="M${x + 11} ${y - 200}L${x + 16} ${y - 4}" stroke="#8a5a52" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="96" ry="14" fill="#17121c" stroke="#5b3f49" stroke-width="3"/>`;
// A screen whose left and right edges can differ in height, for the angled ones.
const monitor = (x, w, [lt, lb], [rt, rb]) => {
  const pts = (i) => `M${x + i} ${lt + i}L${x + w - i} ${rt + i}V${rb - i}L${x + i} ${lb - i}Z`;
  return `<path d="${pts(0)}" fill="${SCREEN.bezel}" stroke="${SCREEN.bezel}" stroke-width="14" stroke-linejoin="round"/><path d="${pts(12)}" fill="url(#glass)" stroke="#5b3f49" stroke-width="2"/>`;
};

function hero(lang, size) {
  const c = SCREEN, t = T[lang], wide = size === "wide";
  const label = `Kyllian "Chifuyu" R. ${t.role}, ${t.focus.join(" ")}. ${total} ${t.contributions} ${t.period}.`;
  const name = (x) => text(x, 542, 78, c.text, "Kyllian", 'font-weight="700" text-anchor="middle"') +
    text(x, 612, 60, c.line, "“Chifuyu” R", 'font-weight="700" text-anchor="middle"') +
    `<path d="M${x - 60} 644H${x + 60}" stroke="${c.line}" stroke-width="4" stroke-linecap="round" opacity=".6"/>` +
    text(x, 696, 42, c.text, t.role, 'font-weight="700" text-anchor="middle"') +
    t.focus.map((line, i) => text(x, 742 + i * 42, 36, c.soft, line, 'text-anchor="middle"')).join("");
  const cup = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="50" cy="146" rx="92" ry="13" fill="#1d0c0a" opacity=".6" filter="url(#soft)"/><g fill="none" stroke="#fff3e2" stroke-width="7" stroke-linecap="round"><path class="steam" d="M42 -14c-14 -18 14 -28 0 -48"/><path class="steam" style="animation-delay:-1.7s" d="M84 -14c-14 -18 14 -28 0 -48"/></g>${img("mug", 134, 153)}</g>`;
  const bed = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="162" cy="188" rx="230" ry="20" fill="#1d0c0a" opacity=".6" filter="url(#soft)"/>${bedBack}<g transform="translate(-20 -152) scale(1.22)"><g class="cat">${img("cat", 300, 230)}</g></g>${bedFront}</g>`;
  let b = room + brambles;
  if (wide) {
    b += stand(262, 966) + stand(672, 966) + stand(1072, 966);
    b += monitor(58, 392, [436, 850], [456, 830]) + monitor(894, 372, [456, 830], [436, 850]) + monitor(464, 416, [456, 830], [456, 830]);
    b += text(94, 512, 38, c.line, t.activity, 'font-weight="700"') + text(94, 602, 92, c.text, String(total), 'font-weight="700"') +
      text(94, 644, 36, c.soft, t.contributions) + text(94, 684, 36, c.soft, t.period) + chart(c, 94, 712, 312, 92) + name(672);
    b += text(930, 520, 38, c.line, t.up, 'font-weight="700"');
    b += t.services.map((label, i) => `<circle class="led" style="animation-delay:-${(i * 0.7).toFixed(1)}s" cx="943" cy="${570 + i * 54}" r="12" fill="${c.ok}"/>` + text(972, 583 + i * 54, 40, c.text, label)).join("");
    b += vine(480, 330, 0.62) + rose("red", 480, 452, 84, -14) + rose("white", 540, 460, 58, 20) + rose("red", 866, 454, 74, 16, -1);
    b += bed(150, 1016, 1) + cup(850, 1010);
    b += angel(1176, 464, 1.11);
  } else {
    b += stand(800, 966) + monitor(560, 480, [456, 850], [456, 850]) + name(800);
    b += rose("red", 574, 452, 84, -14) + rose("white", 634, 460, 58, 20);
    b += bed(610, 1050, 0.86) + angel(806, 590, 0.942);
  }
  b += `<rect width="2000" height="1296" fill="#f08a4a" opacity=".05"/>`;
  const [x0, w] = wide ? [0, 2000] : [530, 952], W = wide ? 840 : 400, H = Math.round((1296 / w) * W);
  return svg(W, H, label, `${DEFS}<defs>${[...PICTURES.values()].join("")}<clipPath id="r"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs><g clip-path="url(#r)"><g transform="scale(${W / w}) translate(${-x0} 0)">${b}</g></g>`);
}

function wrap(s, n) {
  const lines = [""];
  for (const word of s.split(" ")) {
    if ((lines.at(-1) + " " + word).trim().length > n) lines.push("");
    lines[lines.length - 1] = (lines.at(-1) + " " + word).trim();
  }
  return lines;
}

function rack(lang, theme, size) {
  const c = THEMES[theme], t = T[lang], wide = size === "wide", W = wide ? 840 : 400;
  let y = 16, b = "";
  t.rack.forEach(([name, tools], i) => {
    const lines = wrap(tools, wide ? 62 : 36), h = (wide ? 28 : 46) + lines.length * (wide ? 24 : 22);
    b += `<rect x="30" y="${y}" width="${W - 60}" height="${h}" rx="5" fill="${c.unit}"/>`;
    for (const sx of [15, W - 15]) for (const sy of [y + 12, y + h - 12]) b += `<circle cx="${sx}" cy="${sy}" r="3.5" fill="${c.wall}"/>`;
    const ly = y + 26;
    b += `<circle class="led" style="animation-delay:-${(i * 0.7).toFixed(1)}s" cx="50" cy="${ly}" r="5" fill="${c.ok}"/><circle cx="66" cy="${ly}" r="5" fill="${c.line}" opacity=".85"/>`;
    b += text(84, ly + 6, 18, c.text, name, 'font-weight="700"');
    lines.forEach((l, k) => (b += wide ? text(232, ly + 6 + k * 24, 18, c.text, l) : text(48, ly + 32 + k * 22, 17, c.text, l)));
    y += h + 8;
  });
  const H = y + 8;
  return svg(W, H, t.rack.map((r) => r.join(": ")).join(". "), `<rect width="${W}" height="${H}" rx="12" fill="${c.frame}"/>${b}`);
}

for (const lang of ["en", "fr"]) for (const size of ["wide", "narrow"]) {
  writeFileSync(new URL(`room-${lang}-${size}.svg`, OUT), hero(lang, size));
  for (const theme of ["dark", "light"]) writeFileSync(new URL(`rack-${lang}-${theme}-${size}.svg`, OUT), rack(lang, theme, size));
}
console.log(`${total} contributions, ${weeks.length} weeks`);
