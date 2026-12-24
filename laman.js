{
const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
const putar = v => v.play().catch(() => { v.controls = true; });

// Klip pendek berputar hanya saat terlihat; ketuk untuk menjeda
const klip = [...document.querySelectorAll("video[data-putar]")];
if (tenang || !("IntersectionObserver" in window)) klip.forEach(v => { v.controls = true; });
else {
  const lihat = new IntersectionObserver(d => d.forEach(e => {
    if (e.isIntersecting && !e.target.dataset.henti) putar(e.target); else e.target.pause();
  }), { threshold: .35 });
  klip.forEach(v => {
    lihat.observe(v);
    v.addEventListener("click", () => {
      if (v.paused) { delete v.dataset.henti; putar(v); } else { v.dataset.henti = "1"; v.pause(); }
    });
  });
}

// Film utama: versi laptop dan versi HP memakai babak yang sama
const film = document.getElementById("film"), jeda = document.getElementById("jeda");
const tombol = [...document.querySelectorAll("#babak button")], awal = tombol.map(b => +b.dataset.t);
const ket = document.createElement("p"); ket.className = "babak-ket";
document.getElementById("babak").after(ket);
const lebar = document.getElementById("fLebar"), hp = document.getElementById("fHp"), sempit = matchMedia("(max-width: 640px)");
let henti = tenang, tampak = false, babak = -1;
const aktif = () => sempit.matches ? hp : lebar;
function tulis() {
  jeda.textContent = henti ? "Putar" : "Jeda";
  jeda.setAttribute("aria-label", henti ? "Putar video" : "Jeda video");
}
function atur() {
  const v = aktif(); (v === hp ? lebar : hp).pause();
  if (tampak && !henti) putar(v); else v.pause();
  tulis();
}
function maju() {
  const v = aktif(), t = v.currentTime, akhir = v.duration || 35;
  let n = awal.length - 1; while (n > 0 && t < awal[n]) n--;
  tombol.forEach((b, i) => {
    const sampai = awal[i + 1] || akhir;
    b.querySelector("i").style.setProperty("--k", Math.max(0, Math.min(1, (t - awal[i]) / (sampai - awal[i]))).toFixed(3));
  });
  if (n !== babak) {
    babak = n;
    tombol.forEach((b, i) => i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
    ket.innerHTML = tombol[n].querySelector("b").outerHTML + tombol[n].querySelector("span").outerHTML;
  }
}
tombol.forEach((b, i) => {
  b.setAttribute("aria-label", "Bagian " + (i + 1) + ": " + b.querySelector("b").textContent);
  b.addEventListener("click", () => { aktif().currentTime = awal[i] + .05; if (!tenang) henti = false; atur(); maju(); });
});
jeda.addEventListener("click", () => { henti = !henti; atur(); });
sempit.addEventListener("change", atur);
if ("IntersectionObserver" in window) new IntersectionObserver(d => { tampak = d[d.length - 1].isIntersecting; atur(); }, { threshold: .25 }).observe(film);
else tampak = true;
setInterval(() => { if (tampak && !document.hidden) maju(); }, 100);
maju(); tulis();

// Pemilih gaya tampilan
const GAYA = {
  islami: "Hijau tua dan emas, dengan motif bintang segi delapan yang halus.",
  kaca: "Panel tembus pandang di atas gradasi lembut.",
  modern: "Putih bersih, banyak ruang kosong, satu warna utama.",
  malam: "Latar gelap yang nyaman untuk halaqah subuh dan malam. Rapor wali tetap terang.",
  mushaf: "Nuansa kertas mushaf, bingkai ganda, dan warna marun.",
  ceria: "Sudut membulat dan warna segar untuk TPQ dan jenjang SD.",
  standar: "Tampilan bawaan SIM Tahfizh, tenang dan mudah dibaca."
};
const bagian = document.getElementById("gaya"), gambar = document.getElementById("gayaImg"), gket = document.getElementById("gayaKet");
const pilihan = [...document.querySelectorAll("#pilihan button")];
let urut = 0;
pilihan.forEach(b => b.addEventListener("click", async () => {
  const g = b.dataset.g, ini = ++urut, baru = new Image();
  pilihan.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  baru.src = "gambar/gaya-" + g + ".webp?v=4";
  try { await baru.decode(); } catch (e) { return; }
  if (ini !== urut) return;
  gambar.style.opacity = 0;
  setTimeout(() => {
    if (ini !== urut) return;
    gambar.src = baru.src; gambar.alt = "Dashboard SIM Tahfizh bergaya " + b.textContent.trim();
    bagian.dataset.gaya = g; gket.textContent = GAYA[g]; gambar.style.opacity = 1;
  }, tenang ? 0 : 200);
}));
}
