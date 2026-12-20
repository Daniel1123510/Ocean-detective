// ===== Cleanup Gallery =====
// To use real photos: put your photo files next to this file
// and change "img" below to the file name, e.g. "fulong.jpg"
const PHOTOS = [
  { img: "gallery-1.svg", beach: "Fulong Beach",   region: "North",   date: "Nov 29, 2026", kg: 112, people: 46 },
  { img: "gallery-2.svg", beach: "Cijin Coast",    region: "South",   date: "Nov 15, 2026", kg: 140, people: 58 },
  { img: "gallery-3.svg", beach: "Qixingtan",      region: "East",    date: "Nov 1, 2026",  kg: 76,  people: 31 },
  { img: "gallery-4.svg", beach: "Baishawan",      region: "North",   date: "Oct 18, 2026", kg: 95,  people: 40 },
  { img: "gallery-5.svg", beach: "Da'an Beach",    region: "Central", date: "Oct 4, 2026",  kg: 88,  people: 35 },
  { img: "gallery-6.svg", beach: "Kenting Nanwan", region: "South",   date: "Sep 20, 2026", kg: 120, people: 52 }
];

const galleryEl = document.getElementById("gallery");
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbCaption = document.getElementById("lb-caption");
let shown = PHOTOS;   // photos that pass the current filter
let index = 0;        // photo open in the lightbox

function render(region) {
  shown = region === "All" ? PHOTOS : PHOTOS.filter(p => p.region === region);
  galleryEl.innerHTML = shown.map((p, i) => `
    <button class="photo" data-i="${i}" aria-label="Open ${p.beach} photo">
      <img src="${p.img}" alt="Beach cleanup at ${p.beach}" loading="lazy">
      <span class="photo-info">
        <b>${p.beach}</b>
        <small>${p.date} · ${p.kg} kg · ${p.people} volunteers</small>
      </span>
    </button>`).join("");
  galleryEl.querySelectorAll(".photo").forEach(btn =>
    btn.addEventListener("click", () => openLightbox(Number(btn.dataset.i))));
}

function openLightbox(i) {
  index = i;
  const p = shown[index];
  lbImg.src = p.img;
  lbImg.alt = `Beach cleanup at ${p.beach}`;
  lbCaption.innerHTML = `<b>${p.beach}</b> (${p.region}) · ${p.date}<br>` +
    `${p.people} volunteers collected <b>${p.kg} kg</b> of trash`;
  lightbox.hidden = false;
}

function move(step) {
  openLightbox((index + step + shown.length) % shown.length);
}

document.getElementById("lb-close").addEventListener("click", () => { lightbox.hidden = true; });
document.getElementById("lb-prev").addEventListener("click", () => move(-1));
document.getElementById("lb-next").addEventListener("click", () => move(1));
// Click the dark background to close
lightbox.addEventListener("click", e => { if (e.target === lightbox) lightbox.hidden = true; });
// Keyboard: Esc closes, arrow keys change photo
document.addEventListener("keydown", e => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") lightbox.hidden = true;
  if (e.key === "ArrowLeft") move(-1);
  if (e.key === "ArrowRight") move(1);
});

document.querySelectorAll("#gallery-filters .filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#gallery-filters .filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    render(btn.dataset.region);
  });
});

render("All");
