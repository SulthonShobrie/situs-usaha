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
ok(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.warna || ""), "config.warna harus kode hex, contoh #a8391c");
ok(!!c.email && c.email.includes("@"), "config.email tidak valid");
ok(!!c.alamat, "config.alamat masih kosong");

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
