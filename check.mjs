/* Pemeriksa mandiri. Jalankan: node check.mjs
   Tujuan: menangkap kesalahan isi config dan tautan rusak sebelum situs dipasang. */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, "index.html"), "utf8");

const gagal = [];
const ok = (cond, msg) => { if (!cond) gagal.push(msg); };

/* --- config.js dijalankan di kotak pasir --- */
const sandbox = { window: {} };
new Function("window", readFileSync(join(root, "assets/config.js"), "utf8"))(sandbox.window);
const c = sandbox.window.SITUS || {};

ok(!!c.nama && c.nama.trim().length > 1, "config.nama masih kosong");
ok(/\d{10,15}/.test((c.whatsapp || "").replace(/\D/g, "")), "config.whatsapp harus nomor 62xxx (10-15 digit)");
ok(/^62\d+$/.test(c.whatsapp || ""), "config.whatsapp harus diawali 62, tanpa + atau 0");
ok(!c.warna || /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.warna), "config.warna harus kode hex, contoh #a8391c");
ok(!!c.email && c.email.includes("@"), "config.email tidak valid");
ok(!!c.alamat, "config.alamat masih kosong");

/* --- palet: nama valid, kontras aman --- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.replace("#", "").padStart(6, "0").slice(i - 1, i + 1), 16));
const campur = (a, b, w) => "#" + rgb(a).map((v, i) => Math.round(v * w + rgb(b)[i] * (1 - w)).toString(16).padStart(2, "0")).join("");
const lin = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const terang = (h) => { const [r, g, b] = rgb(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const kontras = (a, b) => { const [x, y] = [terang(a), terang(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

ok(c.PALET && typeof c.PALET === "object", "config.PALET hilang");
ok(c.PALET && !!c.PALET[c.palet], `config.palet "${c.palet}" tidak ada di tabel PALET`);
for (const [nama, p] of Object.entries(c.PALET || {})) {
  const kurung = (h) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(h || "");
  if (!kurung(p.brand) || !kurung(p.latar) || !kurung(p.teks)) { gagal.push(`palet "${nama}" bukan hex`); continue; }
  const abu = campur(p.teks, p.latar, 0.7);              // sama seperti --muted di style.css
  const brandInk = campur(p.brand, p.teks, 0.78);        // sama seperti --brand-ink
  const diTombol = terang(p.brand) > 0.5 ? p.teks : "#ffffff";
  if (kontras(p.teks, p.latar) < 7) gagal.push(`palet "${nama}": teks vs latar kurang gelap`);
  if (kontras(abu, p.latar) < 4.5) gagal.push(`palet "${nama}": teks abu kurang terbaca (${kontras(abu, p.latar).toFixed(1)}:1)`);
  if (kontras(brandInk, p.latar) < 4.5) gagal.push(`palet "${nama}": aksen brand kurang terbaca (${kontras(brandInk, p.latar).toFixed(1)}:1)`);
  if (kontras(diTombol, p.brand) < 4.5) gagal.push(`palet "${nama}": teks tombol kurang terbaca (${kontras(diTombol, p.brand).toFixed(1)}:1)`);
}

/* --- id unik & tautan jangkar hidup --- */
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
ok(new Set(ids).size === ids.length, "ada id ganda di index.html");
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
for (const a of anchors) ok(ids.includes(a), `tautan #${a} tidak ada tujuannya`);

/* --- berkas yang dirujuk harus ada (komentar contoh diabaikan) --- */
const terpakai = html.replace(/<!--[\s\S]*?-->/g, "");
const refs = [...terpakai.matchAll(/(?:href|src)="(?!http|mailto:|#|data:)([^"]+)"/g)].map((m) => m[1]);
for (const r of refs) ok(existsSync(resolve(root, r)), `berkas hilang: ${r}`);

/* --- kait data-* yang dipakai main.js harus ada di html --- */
const kait = ["brand-name", "brand-mark", "tagline", "email", "alamat", "jam", "year", "wa", "wa-text", "maps", "instagram"];
for (const k of kait) ok(html.includes(`data-${k}`), `index.html tidak punya data-${k}`);

/* --- sisa pekerjaan --- */
const sisa = (html.match(/GANTI/g) || []).length;
const foto = (html.match(/class="photo/g) || []).length;
if (sisa) console.log(`catatan: ${sisa} penanda GANTI masih ada (normal untuk template baru)`);
if (foto) console.log(`catatan: ${foto} slot foto masih berupa kotak kosong`);

if (gagal.length) {
  console.error("\nGAGAL:");
  for (const g of gagal) console.error(" - " + g);
  process.exit(1);
}
console.log("LULUS: config, tautan, dan berkas konsisten.");
