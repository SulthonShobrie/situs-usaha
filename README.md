# Situs Usaha — template website satu halaman

Website profil usaha yang bisa diganti identitasnya lewat **satu file**, tanpa build step,
tanpa database, tanpa biaya hosting. Dibuat sebagai proyek portofolio.

**Demo langsung:** https://sulthonshobrie.github.io/situs-usaha/

![Pratinjau halaman](preview.png)

## Masalah yang diselesaikan

Banyak usaha kecil di Indonesia belum punya website karena dua hal: jasa pembuatan mahal, dan
template yang ada terlalu ribet untuk diedit sendiri. Proyek ini mencoba jalur tengah — satu file
statis yang bisa di-host gratis di GitHub Pages, dan satu file config untuk nama, nomor WhatsApp,
alamat, serta warna.

## Fitur

- **White-label lewat `assets/config.js`** — nama, inisial logo, tagline, WhatsApp + pesan
  otomatis, email, alamat, jam buka, peta, Instagram/TikTok.
- **6 palet warna** hasil saringan palet populer [Color Hunt](https://colorhunt.co/palettes/popular),
  hanya yang lolos kontras WCAG AA. Garis, teks abu, dan versi gelap aksen diturunkan otomatis,
  jadi tidak ada warna yang perlu disetel manual saat palet diganti.
- **Tanpa dependensi** — tanpa framework, tanpa font dari CDN, tanpa `npm install`.
- **Aksesibilitas** — tautan lompat, `aria-expanded` pada menu, fokus terlihat, dukungan
  `prefers-reduced-motion`, dan kontras teks diuji.
- **Tahan JS gagal** — animasi masuk hanya aktif setelah JS siap; kalau JS mati, seluruh isi
  tetap terbaca.
- Semua tombol kontak mengarah ke `wa.me` dengan pesan yang sudah terisi.

## Keputusan teknis

| Pilihan | Alasan |
|---|---|
| HTML + CSS + JS statis | Bisa dibuka langsung dari file, gratis di GitHub Pages, pembeli/pengguna awam bisa mengedit |
| Konten di HTML, bukan dirender JS | Tetap terbaca mesin pencari dan tetap tampil tanpa JS |
| Satu variabel warna + `color-mix()` | Semua turunan warna konsisten tanpa perlu 5 variabel yang harus disetel |
| Teks tombol dipilih otomatis (putih/hitam) dari kecerahan warna | Mengganti warna brand tidak pernah menghasilkan teks yang tak terbaca |
| Tanpa backend | Form kontak server = biaya + titik rusak; WhatsApp sudah jadi jalur kontak yang wajar di sini |

## Pengujian

Dua lapis, keduanya bisa dijalankan sendiri:

```bash
node check.mjs
```

Memeriksa: config terisi dan valid, nomor WhatsApp berformat `62…`, tautan jangkar punya tujuan,
berkas rujukan ada, dan **kontras setiap palet** (teks abu ≥ 4.5:1, teks tombol ≥ 4.5:1).
Sengaja dibuat bisa gagal — waktu saya uji dengan palet rusak, ia menolak:

```
palet "kopi": aksen brand kurang terbaca (1.8:1)
```

Lapis kedua, tes di browser sungguhan lewat Chrome DevTools Protocol (skripnya membuka Chrome/Edge/Brave
sendiri, tanpa dependensi npm):

```bash
node test/browser.mjs
```

29 pemeriksaan: menu HP buka/tutup beserta `aria-expanded`, klik FAQ, jalur `wa.me`, palet benar-benar
terpakai, kontras yang dirender, tidak ada overflow horizontal di 320–1440px, tidak ada error konsol,
dan isi tetap terbaca tanpa JS. Hasil terakhir: 29/29 lulus.

## Struktur

```
index.html        isi halaman
assets/config.js  identitas, kontak, palet — file yang diedit
assets/main.js    mesin situs
assets/style.css  tampilan
check.mjs         pemeriksa config, tautan, dan kontras
test/browser.mjs  tes perilaku di browser (tanpa dependensi)
preview.png       tangkapan layar untuk README
```

## Menjalankan

Buka `index.html` di browser. Itu saja. Untuk situs yang sudah diisi data asli: ubah
`assets/config.js`, ganti kotak `.photo` dengan `<img src="…" alt="…">`, lalu deploy ke
GitHub Pages (Settings → Pages → branch `main`, folder `/ (root)`).

## Catatan

Isi halaman demo ini adalah contoh: teks berpenanda `GANTI`, angka statistik, testimoni, dan kotak
foto masih placeholder. Yang benar-benar jadi bagian proyek: struktur halaman, sistem warna,
perilaku di layar kecil, dan pemeriksanya.

Lisensi MIT — lihat [LICENSE](LICENSE).
