/* Mesin situs. Tidak perlu diubah. Semua pengaturan ada di config.js */
(function () {
  var c = window.SITUS;
  if (!c) return;

  var root = document.documentElement;

  /* ---------- warna ---------- */
  function luminance(hex) {
    var n = hex.replace("#", "");
    if (n.length === 3) n = n.split("").map(function (x) { return x + x; }).join("");
    var rgb = [0, 2, 4].map(function (i) {
      var v = parseInt(n.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  /* ---------- palet ---------- */
  var hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
  var p = (c.PALET && (c.PALET[c.palet] || c.PALET.terakota)) || {};
  var brand = hex.test(c.warna || "") ? c.warna : p.brand;
  var latar = hex.test(c.warnaLatar || "") ? c.warnaLatar : p.latar;
  var teks = hex.test(c.warnaTeks || "") ? c.warnaTeks : p.teks;

  if (hex.test(brand || "")) {
    root.style.setProperty("--brand", brand);
    root.style.setProperty("--on-brand", luminance(brand) > 0.5 ? (hex.test(teks || "") ? teks : "#16181d") : "#ffffff");
  }
  if (hex.test(latar || "")) root.style.setProperty("--bg", latar);
  if (hex.test(teks || "")) root.style.setProperty("--ink", teks);

  /* ---------- judul tab ---------- */
  document.title = c.nama + (c.tagline ? " — " + c.tagline : "");

  /* ---------- teks identitas ---------- */
  var fill = {
    "[data-brand-name]": c.nama,
    "[data-brand-mark]": c.singkatan || (c.nama || "?").trim().charAt(0),
    "[data-tagline]": c.tagline,
    "[data-alamat]": c.alamat,
    "[data-jam]": c.jam,
    "[data-year]": new Date().getFullYear()
  };
  Object.keys(fill).forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      el.textContent = fill[sel];
    });
  });
  /* data-email = tampilkan alamatnya; data-email-href = hanya pasang tautan */
  if (c.email) {
    document.querySelectorAll("[data-email]").forEach(function (el) {
      el.textContent = c.email;
      if (el.tagName === "A") el.href = "mailto:" + c.email;
    });
    document.querySelectorAll("[data-email-href]").forEach(function (el) {
      el.href = "mailto:" + c.email;
    });
  }

  /* ---------- whatsapp ---------- */
  var wa = (c.whatsapp || "").replace(/\D/g, "");
  if (wa) {
    var link = "https://wa.me/" + wa + (c.waPesan ? "?text=" + encodeURIComponent(c.waPesan) : "");
    document.querySelectorAll("[data-wa]").forEach(function (el) { el.href = link; });
    document.querySelectorAll("[data-wa-text]").forEach(function (el) {
      var rapi = wa.replace(/^(\d{2})(\d{3})(\d{3,4})(\d{3,5})$/, "$1 $2-$3-$4");
      el.textContent = "+" + (rapi === wa ? wa : rapi);
    });
  }

  /* ---------- tautan lain ---------- */
  if (c.maps) document.querySelectorAll("[data-maps]").forEach(function (el) { el.href = c.maps; });
  ["instagram", "tiktok"].forEach(function (k) {
    document.querySelectorAll("[data-" + k + "]").forEach(function (el) {
      if (c[k]) el.href = c[k];
      else (el.closest("li") || el).remove();
    });
  });

  /* ---------- menu hp ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- animasi muncul ---------- */
  var items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    // kelas baru dipasang di sini, jadi kalau JS gagal isi situs tetap terbaca
    document.documentElement.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }
})();
