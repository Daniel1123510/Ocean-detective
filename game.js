// ===== Trash Sorting Game =====
// Each item has a bin ("recycle", "trash" or "food") and a short reason
const ITEMS = [
  { emoji: "🧴", name: "Plastic bottle",    bin: "recycle", why: "Rinse plastic bottles and put them in recycling." },
  { emoji: "🥫", name: "Can",               bin: "recycle", why: "Cans are metal and can be recycled again and again." },
  { emoji: "🍾", name: "Glass bottle",      bin: "recycle", why: "Glass bottles go in recycling. Handle with care!" },
  { emoji: "📰", name: "Newspaper",         bin: "recycle", why: "Clean, dry paper can be recycled." },
  { emoji: "📦", name: "Cardboard box",     bin: "recycle", why: "Flatten boxes and recycle them as paper." },
  { emoji: "🧃", name: "Drink carton",      bin: "recycle", why: "Rinse drink cartons and recycle them." },
  { emoji: "🚬", name: "Cigarette butt",    bin: "trash",   why: "Cigarette butts can't be recycled. They go in general trash." },
  { emoji: "🧻", name: "Used tissue",       bin: "trash",   why: "Dirty tissue can't be recycled, so it goes in general trash." },
  { emoji: "😷", name: "Used face mask",    bin: "trash",   why: "Used masks go in general trash." },
  { emoji: "🎈", name: "Balloon",           bin: "trash",   why: "Balloons can't be recycled, and they often end up in the sea." },
  { emoji: "🧽", name: "Old sponge",        bin: "trash",   why: "Old sponges can't be recycled. Put them in general trash." },
  { emoji: "🍌", name: "Banana peel",       bin: "food",    why: "Fruit peels are food waste." },
  { emoji: "🍎", name: "Apple core",        bin: "food",    why: "Leftover fruit is food waste." },
  { emoji: "🍉", name: "Watermelon rind",   bin: "food",    why: "Watermelon rind is food waste." },
  { emoji: "🥬", name: "Vegetable scraps",  bin: "food",    why: "Leftover vegetables are food waste." },
  { emoji: "🍞", name: "Old bread",         bin: "food",    why: "Leftover bread is food waste." },
  { emoji: "🍵", name: "Used tea leaves",   bin: "food",    why: "Used tea leaves are food waste." }
];
const BIN_NAMES = { recycle: "Recycling", trash: "General trash", food: "Food waste" };
const ROUND_SIZE = 20;
const POINTS = 10;

const arena = document.getElementById("arena");
const itemEl = document.getElementById("item");
const feedback = document.getElementById("feedback");
const scoreEl = document.getElementById("score");
const countEl = document.getElementById("count");
const livesEl = document.getElementById("lives");
const bestEl = document.getElementById("best");
const startScreen = document.getElementById("start-screen");
const endScreen = document.getElementById("end-screen");
const bins = document.querySelectorAll(".bin");

let queue = [];       // items for this round
let current = null;   // the item that is falling now
let y = 0;            // its position from the top (px)
let speed = 70;       // falling speed (px per second)
let score = 0, lives = 3, count = 0, correct = 0;
let playing = false, dragging = false, waiting = false;
let lastTime = 0;

// Best score is kept in the browser (if the browser allows it)
function loadBest() {
  try { return Number(localStorage.getItem("oceanBest")) || 0; } catch (e) { return 0; }
}
function saveBest(value) {
  try { localStorage.setItem("oceanBest", value); } catch (e) { /* ignore */ }
}
bestEl.textContent = loadBest();

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function updateHud() {
  scoreEl.textContent = score;
  countEl.textContent = `${count} / ${ROUND_SIZE}`;
  livesEl.textContent = "❤️".repeat(lives) + "🤍".repeat(3 - lives);
}

function startGame() {
  // All 17 items once, plus 3 random repeats = 20 items
  queue = shuffle(ITEMS.concat(shuffle(ITEMS).slice(0, ROUND_SIZE - ITEMS.length)));
  score = 0; lives = 3; count = 0; correct = 0; speed = 70;
  playing = true;
  startScreen.hidden = true;
  endScreen.hidden = true;
  feedback.textContent = "";
  updateHud();
  nextItem();
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

function nextItem() {
  if (lives <= 0 || queue.length === 0) { endGame(); return; }
  current = queue.pop();
  count++;
  speed = 70 + count * 4;          // a little faster each time
  y = 0;
  itemEl.querySelector(".emoji").textContent = current.emoji;
  itemEl.querySelector(".label").textContent = current.name;
  itemEl.style.left = (15 + Math.random() * 60) + "%";
  itemEl.style.transform = "";
  itemEl.style.top = "0px";
  itemEl.hidden = false;
  waiting = false;
  updateHud();
}

function loop(now) {
  if (!playing) return;
  const dt = (now - lastTime) / 1000;
  lastTime = now;
  if (current && !dragging && !waiting) {
    y += speed * dt;
    itemEl.style.top = y + "px";
    const floor = arena.clientHeight - itemEl.offsetHeight - 8;
    if (y >= floor) {
      // Hit the sand: lose a life
      lives--;
      showFeedback(false, `Missed! The ${current.name.toLowerCase()} goes in ${BIN_NAMES[current.bin]}. ${current.why}`);
      finishItem();
    }
  }
  requestAnimationFrame(loop);
}

function sortInto(bin) {
  if (!playing || !current || waiting) return;
  const binEl = document.querySelector(`.bin[data-bin="${bin}"]`);
  if (bin === current.bin) {
    score += POINTS;
    correct++;
    showFeedback(true, `Correct! ${current.why}`);
    flash(binEl, "good");
  } else {
    lives--;
    showFeedback(false, `Oops! The ${current.name.toLowerCase()} goes in ${BIN_NAMES[current.bin]}. ${current.why}`);
    flash(binEl, "bad");
  }
  finishItem();
}

// Short pause so the player can read the feedback, then the next item
function finishItem() {
  waiting = true;
  itemEl.hidden = true;
  current = null;
  updateHud();
  setTimeout(nextItem, 900);
}

function showFeedback(good, text) {
  feedback.textContent = text;
  feedback.className = "feedback show " + (good ? "good" : "bad");
}

function flash(el, kind) {
  el.classList.remove("good", "bad");
  void el.offsetWidth;   // restart the animation
  el.classList.add(kind);
}

function endGame() {
  playing = false;
  itemEl.hidden = true;
  feedback.className = "feedback";
  const best = Math.max(score, loadBest());
  saveBest(best);
  bestEl.textContent = best;

  let level = { icon: "🐚", name: "Beach Rookie" };
  if (score >= 180) level = { icon: "🕵️", name: "Ocean Detective" };
  else if (score >= 130) level = { icon: "🛡️", name: "Ocean Guardian" };
  else if (score >= 80) level = { icon: "🌊", name: "Wave Watcher" };

  document.getElementById("level-icon").textContent = level.icon;
  document.getElementById("level-name").textContent = level.name;
  document.getElementById("result-text").innerHTML =
    `You scored <b>${score}</b> points and sorted <b>${correct}</b> of ${count} items correctly.` +
    (lives <= 0 ? "<br>You ran out of lives. Try again!" : "<br>Great job keeping the beach clean!");
  endScreen.hidden = false;
}

// ----- Controls: click a bin -----
bins.forEach(b => b.addEventListener("click", () => sortInto(b.dataset.bin)));

// ----- Controls: keys 1, 2, 3 -----
document.addEventListener("keydown", e => {
  const map = { "1": "recycle", "2": "trash", "3": "food" };
  if (map[e.key]) sortInto(map[e.key]);
});

// ----- Controls: drag the item onto a bin -----
let startX = 0, startY = 0;
itemEl.addEventListener("pointerdown", e => {
  if (!playing || waiting) return;
  dragging = true;
  startX = e.clientX; startY = e.clientY;
  itemEl.setPointerCapture(e.pointerId);
  itemEl.classList.add("dragging");
});
itemEl.addEventListener("pointermove", e => {
  if (!dragging) return;
  itemEl.style.transform = `translate(${e.clientX - startX}px, ${e.clientY - startY}px)`;
  bins.forEach(b => b.classList.toggle("hover", isOver(b, e)));
});
itemEl.addEventListener("pointerup", e => {
  if (!dragging) return;
  dragging = false;
  itemEl.classList.remove("dragging");
  const target = Array.from(bins).find(b => isOver(b, e));
  bins.forEach(b => b.classList.remove("hover"));
  if (target) {
    sortInto(target.dataset.bin);
  } else {
    itemEl.style.transform = "";   // dropped outside: keep falling
  }
});
function isOver(el, e) {
  const r = el.getBoundingClientRect();
  return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
}

document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("again-btn").addEventListener("click", startGame);
