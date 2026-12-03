// ===== Cleanup event data (shared by the events page and the sign-up page) =====
// These are sample events; replace them with real data later
const events = [
  { id: 1, name: "Fulong Beach Cleanup",     region: "North",   date: "2026-12-12", time: "09:00–12:00", place: "Gongliao, New Taipei", seats: 40, left: 12 },
  { id: 2, name: "Baishawan Cleanup Day",    region: "North",   date: "2026-12-20", time: "08:30–11:30", place: "Shimen, New Taipei",   seats: 30, left: 3 },
  { id: 3, name: "Da'an Beach Cleanup",      region: "Central", date: "2026-12-27", time: "09:00–12:00", place: "Da'an, Taichung",      seats: 35, left: 20 },
  { id: 4, name: "Cijin Coast Cleanup",      region: "South",   date: "2027-01-03", time: "08:00–11:00", place: "Cijin, Kaohsiung",     seats: 50, left: 0 },
  { id: 5, name: "Kenting Nanwan Cleanup",   region: "South",   date: "2027-01-10", time: "09:00–12:00", place: "Hengchun, Pingtung",   seats: 25, left: 9 },
  { id: 6, name: "Qixingtan Beach Cleanup",  region: "East",    date: "2027-01-17", time: "08:30–11:30", place: "Xincheng, Hualien",    seats: 30, left: 18 }
];

// ===== Shared: menu button on small screens =====
const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");
if (menuBtn) {
  menuBtn.addEventListener("click", () => navLinks.classList.toggle("show"));
}

// ===== Shared: highlight the current page in the menu =====
const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav-links a").forEach(link => {
  if (link.getAttribute("href") === currentPage) link.classList.add("active");
});

// ===== Home: count-up animation for the numbers =====
const counters = document.querySelectorAll(".stat-num");
function runCounter(el) {
  const target = Number(el.dataset.target);
  const duration = 1500;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ===== Learn: bar chart animation =====
const bars = document.querySelectorAll(".bar-fill");

// Start the animations only when they scroll into view
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    if (el.classList.contains("stat-num")) runCounter(el);
    if (el.classList.contains("bar-fill")) el.style.width = el.dataset.width + "%";
    observer.unobserve(el);
  });
}, { threshold: 0.4 });
counters.forEach(c => observer.observe(c));
bars.forEach(b => observer.observe(b));

// ===== Learn: tap a tip card to open it =====
document.querySelectorAll(".tip").forEach(tip => {
  tip.addEventListener("click", () => tip.classList.toggle("open"));
});

// ===== Events: build event cards + region filter =====
const eventList = document.getElementById("event-list");

function formatDate(str) {
  const d = new Date(str + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function renderEvents(region) {
  const list = region === "All" ? events : events.filter(e => e.region === region);
  if (list.length === 0) {
    eventList.innerHTML = `<p class="empty">No events in this region yet. Stay tuned!</p>`;
    return;
  }
  eventList.innerHTML = list.map(e => {
    const full = e.left === 0;
    const seatText = full
      ? `<span class="seats-low">Full</span>`
      : e.left <= 5
        ? `<span class="seats-low">Only ${e.left} spots left!</span>`
        : `${e.left} of ${e.seats} spots left`;
    return `
      <div class="event-card">
        <div class="event-top">
          <div class="event-date">📅 ${formatDate(e.date)}<br>🕘 ${e.time}</div>
          <h3>${e.name}</h3>
        </div>
        <div class="event-body">
          <div><span class="tag">${e.region}</span></div>
          <div>📍 ${e.place}</div>
          <div>👥 ${seatText}</div>
          <a href="register.html?event=${e.id}" class="btn ${full ? "disabled" : ""}">
            ${full ? "Full" : "Sign Up"}
          </a>
        </div>
      </div>`;
  }).join("");
}

if (eventList) {
  renderEvents("All");
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderEvents(btn.dataset.region);
    });
  });
}

// ===== Sign-up: event menu + form validation =====
const form = document.getElementById("register-form");

if (form) {
  const select = document.getElementById("event");

  // Put events that still have spots into the dropdown
  events.filter(e => e.left > 0).forEach(e => {
    const opt = document.createElement("option");
    opt.value = e.id;
    opt.textContent = `${formatDate(e.date)} | ${e.name} (${e.left} spots left)`;
    select.appendChild(opt);
  });

  // Coming from "Sign Up" on the events page: preselect that event
  const params = new URLSearchParams(location.search);
  if (params.get("event")) select.value = params.get("event");

  function setError(id, show) {
    document.getElementById(id).closest(".form-group").classList.toggle("error", show);
  }

  form.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const eventId = select.value;
    const people = Number(document.getElementById("people").value);

    const nameBad = name.length < 2;
    const emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneBad = !/^09\d{8}$/.test(phone);
    const eventBad = eventId === "";
    const chosen = events.find(ev => ev.id === Number(eventId));
    const peopleBad = !(people >= 1 && people <= 5) || (chosen && people > chosen.left);

    setError("name", nameBad);
    setError("email", emailBad);
    setError("phone", phoneBad);
    setError("event", eventBad);
    setError("people", peopleBad);

    if (nameBad || emailBad || phoneBad || eventBad || peopleBad) return;

    // Everything is valid: hide the form and show the success message
    form.style.display = "none";
    document.getElementById("success-text").textContent =
      `Hi ${name}! You've signed up for "${chosen.name}" (${people} ${people === 1 ? "person" : "people"}). ` +
      `The event is on ${formatDate(chosen.date)}, ${chosen.time}. A confirmation email will be sent to ${email}.`;
    document.getElementById("success-box").style.display = "block";
  });
}
