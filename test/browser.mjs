/* Tes di browser sungguhan lewat Chrome DevTools Protocol.
   Jalankan: node test/browser.mjs
   Butuh Chrome / Edge / Brave terpasang. Tanpa dependensi npm. */
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const halaman = pathToFileURL(join(root, "index.html")).href;

const kandidat = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const browser = kandidat.find((p) => existsSync(p));
if (!browser) {
  console.error("Chrome/Edge/Brave tidak ditemukan. Set CHROME_PATH ke path browser.");
  process.exit(2);
}
console.log(`browser: ${browser}`);

const profil = await mkdtemp(join(tmpdir(), "tes-browser-"));
const proses = spawn(browser, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--remote-debugging-port=0", `--user-data-dir=${profil}`, "about:blank",
], { stdio: "ignore" });

let port = 0;
for (let i = 0; i < 100 && !port; i++) {
  await sleep(100);
  try {
    port = Number((await readFile(join(profil, "DevToolsActivePort"), "utf8")).split("\n")[0]);
  } catch { /* belum siap */ }
}
if (!port) { console.error("Browser tidak mau membuka port debug."); bersihkan(); process.exit(2); }

async function bersihkan() {
  try {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(proses.pid), "/T", "/F"], { stdio: "ignore" });
    else proses.kill("SIGKILL");
  } catch { /* abaikan */ }
  await rm(profil, { recursive: true, force: true }).catch(() => {});
}

const daftar = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const tab = daftar.find((t) => t.type === "page");
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));

let id = 0;
const nunggu = new Map();
const galat = [];
let loadSelesai = null;

ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && nunggu.has(m.id)) return nunggu.get(m.id)(m);
  if (m.method === "Page.loadEventFired" && loadSelesai) { loadSelesai(); loadSelesai = null; }
  if (m.method === "Runtime.exceptionThrown") galat.push("exception: " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") galat.push("console.error: " + m.params.args.map((a) => a.value ?? a.description).join(" "));
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error") galat.push("log: " + m.params.entry.text);
};

const kirim = (method, params = {}) =>
  new Promise((r) => { const i = ++id; nunggu.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

const nilai = async (expression) => {
  const r = await kirim("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || "eval gagal");
  return r.result?.result?.value;
};

await kirim("Page.enable");
await kirim("Runtime.enable");
await kirim("Log.enable");

async function buka(url = halaman) {
  const selesai = new Promise((r) => (loadSelesai = r));
  await kirim("Page.navigate", { url });
  await Promise.race([selesai, sleep(4000)]);
  await sleep(500);
}

const hasil = [];
const cek = (nama, lulus, detail = "") => hasil.push({ nama, lulus, detail });

/* ---------- apa yang dirender ---------- */
const isi = () => nilai(`(() => {
  const c = window.SITUS, pal = c.PALET[c.palet] || {};
  const $ = (s) => document.querySelector(s), semua = (s) => [...document.querySelectorAll(s)];
  const angka = (s) => { const n = (s.match(/-?[\\d.]+/g) || []).map(Number); return s.startsWith("color(") ? n.slice(0,3).map(v => v*255) : n.slice(0,3); };
  const lum = (s) => angka(s).map(v => { v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; })
    .reduce((a, v, i) => a + v * [.2126,.7152,.0722][i], 0);
  const kontras = (a, b) => { const [x,y] = [lum(a), lum(b)].sort((p,q) => q-p); return +((x+.05)/(y+.05)).toFixed(2); };
  const wa = semua("[data-wa]");
  const gaya = (sel, prop) => getComputedStyle($(sel))[prop];
  return {
    title: document.title,
    brand: semua("[data-brand-name]").map(e => e.textContent).join(" | "),
    mark: $("[data-brand-mark]")?.textContent,
    waJumlah: wa.length,
    waHref: wa[0]?.href || "",
    waSemuaWaMe: wa.length > 0 && wa.every(a => /^https:\\/\\/wa\\.me\\/\\d{10,15}(\\?text=.+)?$/.test(a.href)),
    waTeks: $("[data-wa-text]")?.textContent,
    emailHref: $("a[data-email]")?.getAttribute("href"),
    tombolEmail: $(".cta-actions a[href^=\\"mailto\\"]")?.textContent.trim(),
    maps: $("[data-maps]")?.href,
    tahun: $("[data-year]")?.textContent,
    igAda: !!$("[data-instagram]"),
    liKosong: document.querySelectorAll(".foot-grid li:empty").length,
    paletDipilih: c.palet,
    harapan: { brand: c.warna || pal.brand, latar: c.warnaLatar || pal.latar, teks: c.warnaTeks || pal.teks },
    brandVar: getComputedStyle(document.documentElement).getPropertyValue("--brand").trim(),
    latarVar: getComputedStyle(document.documentElement).getPropertyValue("--bg").trim(),
    tintaVar: getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(),
    onBrand: getComputedStyle(document.documentElement).getPropertyValue("--on-brand").trim(),
    kontrasAbu: kontras(gaya(".lead", "color"), getComputedStyle(document.body).backgroundColor),
    kontrasTombol: kontras(gaya(".btn-primary", "color"), gaya(".btn-primary", "backgroundColor")),
    revealIn: document.querySelectorAll("[data-reveal].in").length,
    revealTotal: document.querySelectorAll("[data-reveal]").length,
    imgTanpaAlt: document.querySelectorAll("img:not([alt])").length,
  };
})()`);

const ukuran = [320, 360, 400, 500, 720, 821, 1024, 1440];
async function lebar(px) {
  await kirim("Emulation.setDeviceMetricsOverride", { width: px, height: 900, deviceScaleFactor: 1, mobile: px < 720 });
  await sleep(300);
  return nilai(`(() => {
    const w = document.documentElement.clientWidth, buruk = [];
    document.querySelectorAll("body *").forEach(el => {
      if (el.classList.contains("skip")) return;
      const b = el.getBoundingClientRect();
      if (b.width > 0 && (b.right > w + 1 || b.left < -1)) buruk.push(el.tagName + "." + String(el.className).slice(0, 28) + " @" + Math.round(b.right) + "/" + w);
    });
    return { w, scroll: document.documentElement.scrollWidth, buruk: buruk.slice(0, 5) };
  })()`);
}

/* ---------- jalankan ---------- */
await buka();
const h = await isi();

cek("judul tab terisi dari config", h.title.includes(h.brand.split(" | ")[0]), h.title);
cek("nama merek muncul di nav dan footer", h.brand.split(" | ").length >= 2, h.brand);
cek("inisial logo terisi", !!h.mark && h.mark.length <= 2, h.mark);
cek("semua tombol WA jadi wa.me", h.waSemuaWaMe, `${h.waJumlah} tombol`);
cek("nomor WA tampil terbaca", /^\+62/.test(h.waTeks || ""), h.waTeks);
cek("tautan email pakai mailto", (h.emailHref || "").startsWith("mailto:"), h.emailHref);
cek("label tombol email tidak tertimpa alamat", h.tombolEmail === "Kirim email", h.tombolEmail);
cek("tombol lokasi pakai maps", (h.maps || "").startsWith("https://maps.google.com"), (h.maps || "").slice(0, 36));
cek("tahun footer otomatis", h.tahun === String(new Date().getFullYear()), h.tahun);
cek("item sosial kosong dibuang tanpa li kosong", h.liKosong === 0, `li-kosong=${h.liKosong}`);
cek(`palet "${h.paletDipilih}" terpakai utuh`,
  h.brandVar === h.harapan.brand && h.latarVar === h.harapan.latar && h.tintaVar === h.harapan.teks,
  `${h.brandVar} | ${h.latarVar} | ${h.tintaVar}`);
cek("teks abu terbaca (AA 4.5:1)", h.kontrasAbu >= 4.5, `${h.kontrasAbu}:1`);
cek("teks tombol terbaca (AA 4.5:1)", h.kontrasTombol >= 4.5, `${h.kontrasTombol}:1`);
cek("animasi masuk berjalan", h.revealIn === h.revealTotal, `${h.revealIn}/${h.revealTotal}`);
cek("tidak ada img tanpa alt", h.imgTanpaAlt === 0, String(h.imgTanpaAlt));

for (const px of ukuran) {
  const r = await lebar(px);
  cek(`tidak ada overflow horizontal @${px}px`, r.scroll <= r.w + 1 && r.buruk.length === 0,
    r.buruk.length ? r.buruk.join(" ; ") : `scroll=${r.scroll}`);
}

await lebar(400);
const menu = await nilai(`(() => {
  const t = document.querySelector(".nav-toggle"), m = document.getElementById("menu");
  const awal = { tampil: getComputedStyle(t).display !== "none", aria: t.getAttribute("aria-expanded"), buka: getComputedStyle(m).display };
  t.click();
  const tengah = { aria: t.getAttribute("aria-expanded"), buka: getComputedStyle(m).display };
  m.querySelector("a").click();
  return { awal, tengah, akhir: { aria: t.getAttribute("aria-expanded"), buka: getComputedStyle(m).display, hash: location.hash } };
})()`);
cek("hamburger tampil di HP", menu.awal.tampil && menu.awal.buka === "none", JSON.stringify(menu.awal));
cek("menu terbuka saat diklik", menu.tengah.buka === "flex" && menu.tengah.aria === "true", JSON.stringify(menu.tengah));
cek("menu menutup setelah memilih tautan", menu.akhir.buka === "none" && menu.akhir.hash === "#layanan", JSON.stringify(menu.akhir));

const faq = await nilai(`(() => { const d = document.querySelector("#faq details"); d.querySelector("summary").click(); return d.open; })()`);
cek("FAQ bisa dibuka", faq === true, String(faq));

const jangkar = await nilai(`(() => {
  const id = [...document.querySelectorAll("[id]")].map(e => e.id);
  const rusak = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute("href").slice(1)).filter(x => x && !id.includes(x));
  return { rusak, ganda: id.length !== new Set(id).size };
})()`);
cek("semua tautan jangkar punya tujuan", jangkar.rusak.length === 0 && !jangkar.ganda, jangkar.rusak.join(","));

await buka();
const tanpaJs = await nilai(`(() => {
  document.documentElement.classList.remove("js-reveal");
  return { opacity: getComputedStyle(document.querySelector("#layanan .section-head")).opacity,
           adaJudul: (document.querySelector("h1")?.textContent || "").trim().length > 10 };
})()`);
cek("tanpa JS: isi situs tetap terbaca", tanpaJs.opacity === "1" && tanpaJs.adaJudul, JSON.stringify(tanpaJs));

/* ---------- laporan ---------- */
for (const r of hasil) console.log(`${r.lulus ? "OK   " : "GAGAL"}  ${r.nama}${r.detail ? "  [" + r.detail + "]" : ""}`);
if (galat.length) {
  console.log("\nERROR KONSOL:");
  for (const g of [...new Set(galat)]) console.log(" - " + g);
}

const gagal = hasil.filter((r) => !r.lulus).length;
console.log(`\n${hasil.length - gagal}/${hasil.length} lulus`);

ws.close();
await bersihkan();
process.exit(gagal || galat.length ? 1 : 0);
