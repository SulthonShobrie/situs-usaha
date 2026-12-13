# Situs Usaha — template website 1 halaman

Satu halaman, tanpa build step, tanpa database, tanpa biaya hosting.
Dijual ke UMKM, sekolah, klinik, bengkel, travel, jasa — tinggal ganti identitas.

## Isi

```
index.html        seluruh isi & teks
assets/config.js  SATU-SATUNYA file yang wajib diubah (nama, WA, warna, alamat)
assets/main.js    mesin situs — tidak perlu disentuh
assets/style.css  tampilan — jarang perlu disentuh
assets/favicon.svg
check.mjs         pemeriksa isi sebelum situs dipasang
```

## Pakai (3 menit)

1. Buka `assets/config.js`, ganti `nama`, `whatsapp` (`628...`), `email`, `alamat`, `jam`, lalu pilih `palet`.
2. Buka `index.html`, ikuti penanda `GANTI` (ada di komentar HTML) — judul, layanan, harga, testimoni, FAQ.
3. Ganti kotak `.photo` dengan foto asli: `<img src="assets/foto-1.jpg" alt="deskripsi foto">`.
4. Jalankan `node check.mjs` — harus `LULUS`.
5. Buka `index.html` di browser. Selesai.

## Warna

Di `assets/config.js` ada dua baris saja: `palet` dan tabel `PALET`.

Pilih satu nama: `terakota`, `nila`, `hutan`, `kopi`, `teal`, `mawar`.

| Palet | Brand | Latar | Teks | Cocok untuk |
|---|---|---|---|---|
| terakota | `#a8391c` | `#faf7f2` | `#16181d` | bengkel, properti, umum |
| nila | `#3f72af` | `#f9f7f7` | `#112d4e` | sekolah, jasa profesional, IT |
| hutan | `#395b64` | `#e7f6f2` | `#2c3333` | klinik, kesehatan, tanaman |
| kopi | `#664343` | `#fff0d1` | `#3b3030` | kafe, katering, kuliner |
| teal | `#135d66` | `#e3fef7` | `#003c43` | travel, wisata, jasa kreatif |
| mawar | `#b03052` | `#ebe8db` | `#3d0301` | salon, kecantikan, butik |

Warna-warna ini disaring dari palet populer [colorhunt.co](https://colorhunt.co/palettes/popular)
dan hanya yang lolos kontras WCAG AA yang dipertahankan.

Mau warna sendiri? Isi `warna` (brand), `warnaLatar`, `warnaTeks` — kosongkan yang tidak diubah.
Latar, garis, teks abu, dan versi gelap brand semuanya diturunkan otomatis dari tiga warna itu,
jadi tidak ada yang perlu disetel manual.

Setelah mengubah warna, jalankan `node check.mjs`. Pemeriksa itu menghitung kontras tiap palet
dan menolak kombinasi yang bikin teks susah dibaca.

## Deploy gratis (GitHub Pages)

Repo → Settings → Pages → Branch `main` → folder `/ (root)` → Save.
Alamat jadi `https://<user>.github.io/<repo>/`. Custom domain: tambahkan file `CNAME` berisi `namausaha.com`.

## Cara menjual ini (yang realistis)

Kode statis tidak bisa dijual eksklusif — sekali publik, bisa di-clone. Jadi jual **hasil dan jasa**, bukan filenya:

- **Rp 300–700rb**: website jadi untuk satu usaha (isi konten + foto + pasang di hosting/domain mereka).
- **Rp 150–250rb**: versi template, pembeli isi sendiri, kamu bantu sekali revisi.
- **Rp 50–100rb/bulan**: jasa update (ganti promo, foto baru, jam buka).

Cara dapat pembeli pertama: ambil 5 usaha di sekitar yang belum punya website, buatkan versi jadinya
memakai data publik mereka (nama, alamat, jam buka dari Google Maps), lalu chat WhatsApp dengan link
demo-nya. Satu yang dibayar sudah menutup biaya domain setahun.

Sebelum kirim demo ke calon pembeli:
- ganti semua penanda `GANTI`,
- pakai foto asli (minta ke pemilik) — jangan foto stok,
- jangan tampilkan angka/testimoni karangan,
- cek buka di HP, bukan cuma laptop.

## Sebelum dijual sebagai repo publik

Kalau mau tetap bisa dijual berulang, jadikan repo **private** dan kirim file lewat ZIP.
Kalau dipublikasikan, anggap saja ini portofolio + alat demo; nilai jualnya ada di jasa pemasangan.

## Yang belum ada (sengaja)

Blog, form kontak dengan email server, halaman admin, multi-bahasa, animasi berat, keranjang belanja.
Semua itu menambah biaya dan titik rusak; tambahkan hanya kalau pembeli membayarnya.
