/* ============================================================
   DANH SÁCH QUÁN ĂN TỐI: SỬA Ở ĐÂY!
   photos: hình đầu tiên cũng là hình ở màn chốt kèo.
   ============================================================ */
const maps = (name) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(name + " Hồ Chí Minh");
const pics = (slug, n) => Array.from({ length: n }, (_, i) => `images/quan/${slug}-${i + 1}.jpg`);

const RESTAURANTS = [
  { name: "Captain Phook", tag: "Beef Steak", emoji: "🥩", photos: pics("captain-phook", 2), mapUrl: "https://maps.app.goo.gl/AonKQuPWFscAKs6m6" },
  { name: "Phê Men", tag: "Bakehouse & Eatery", emoji: "🥖", photos: pics("phe-men", 4), mapUrl: maps("Phê Men Bakehouse & Eatery") },
  { name: "Cee's Eatery", tag: "Eatery", emoji: "🍽️", photos: pics("cees", 3), mapUrl: maps("Cee's Eatery") },
  { name: "Tables 157", tag: "Dine. Wine. Share", emoji: "🍷", photos: ["images/quan/tables-2.jpg", "images/quan/tables-3.jpg", "images/quan/tables-1.jpg"], mapUrl: maps("Tables 157 Dine Wine Share") },
];

/* ============================================================
   CHỖ ĐI TIẾP: SỬA Ở ĐÂY!
   match: beer / wine, đúng gu thì được xếp lên đầu.
   ============================================================ */
const ROUND2_PLACES = [
  { name: "7 Bridges", tag: "Quán bia", emoji: "🍻", photos: ["images/7-bridges.jpg"], mapUrl: "https://maps.app.goo.gl/qiuHmnANptnfaafK7?g_st=ac", match: "beer" },
  { name: "Lost", tag: "Bar rượu", emoji: "🍷", photos: ["images/lost.jpg"], mapUrl: "https://maps.app.goo.gl/5BU6qxRRpeF6pLQG7?g_st=ac", match: "wine" },
  { name: "Lost and Found", tag: "Bar rượu", emoji: "🍸", photos: ["images/lost-and-found.jpg"], mapUrl: "https://maps.app.goo.gl/n5rWq1EX9hu3Ki2y7?g_st=ac", match: "wine" },
];

const QUIZ = [
  {
    step: 1,
    question: "Hôm nay tâm trạng em thế nàooo",
    key: "vibe",
    next: () => { renderRestaurants(); showScreen("restaurants"); },
    options: [
      { label: "Em muốn riêng tư thui", emoji: "🕯️", value: "cozy" },
      { label: "Dui lên quẩy lênnnnn", emoji: "🎶", value: "lively" },
    ],
  },
  {
    step: 3,
    question: "Ăn xong mình đi chơi tiếp nha?",
    key: "round2",
    back: () => showScreen("confirm"),
    next: () => { renderRound2(); showScreen("round2"); },
    options: [
      { label: "đi uống bia nữa chứ", emoji: "🍻", value: "beer" },
      { label: "đi uống rụ đi", emoji: "🍷", value: "wine" },
      { label: "đi về thui", emoji: "👋", value: "premium", dodge: true },
    ],
  },
];

/* ============================================================
   LƯU CÂU TRẢ LỜI
   Gửi lên server sau MỖI lựa chọn, nên em ấy thoát giữa chừng vẫn
   còn. Gửi lỗi thì tự thử lại; bản chưa gửi được nằm trong máy và
   được gửi tiếp ở lần mở trang sau.
   ============================================================ */
const OUTBOX = "henho_outbox";
const outbox = (() => {
  try { return JSON.parse(localStorage.getItem(OUTBOX)) || {}; } catch (e) { return {}; }
})();
let play = null;
let flushing = false;
let retryTimer = null;
let retryDelay = 2000;

function storeOutbox() {
  try { localStorage.setItem(OUTBOX, JSON.stringify(outbox)); } catch (e) {}
}

function newPlay() {
  const id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
  play = { id, version: 0, startedAt: new Date().toISOString(), stage: "started", refusals: { busy: 0, later: 0, home: 0 } };
}

function save(changes) {
  Object.assign(play, changes);
  play.version++;
  outbox[play.id] = JSON.parse(JSON.stringify(play));
  storeOutbox();
  flush();
}

async function flush() {
  if (flushing) return;
  flushing = true;
  clearTimeout(retryTimer);
  let failed = false;
  while (!failed && Object.keys(outbox).length) {
    const item = Object.values(outbox)[0];
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
        keepalive: true,
      });
      if (!res.ok && res.status !== 400) throw new Error("HTTP " + res.status);
      if (outbox[item.id] && outbox[item.id].version === item.version) delete outbox[item.id];
      storeOutbox();
      retryDelay = 2000;
    } catch (e) {
      failed = true;
    }
  }
  flushing = false;
  if (failed) {
    retryTimer = setTimeout(flush, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 30000);
  }
  showSaveStatus(failed);
}

function showSaveStatus(failed) {
  const el = document.getElementById("saveStatus");
  if (!play || play.stage !== "done") { el.textContent = ""; return; }
  el.textContent = !outbox[play.id]
    ? "Anh nhận được lựa chọn của em rồi nha 💌"
    : failed
      ? "Mạng hơi lag, em chụp màn hình gửi anh nha 📸"
      : "Đang báo cho anh...";
}
window.addEventListener("online", flush);

const answers = {};
let quizIndex = 0;
let chosenRestaurant = null;

const screens = {
  invite: document.getElementById("screen-invite"),
  quiz: document.getElementById("screen-quiz"),
  restaurants: document.getElementById("screen-restaurants"),
  confirm: document.getElementById("screen-confirm"),
  round2: document.getElementById("screen-round2"),
  final: document.getElementById("screen-final"),
};

function showScreen(name) {
  Object.values(screens).forEach((el) => el.classList.add("hidden"));
  screens[name].classList.remove("hidden");
  // Hai đứa ló đầu trên thẻ đang mở (màn mời đã có hình lớn).
  if (name !== "invite") screens[name].querySelector(".card").prepend(document.getElementById("perch"));
  window.scrollTo(0, 0);
}

/* ---------- Screen 1: Invitation ---------- */
document.getElementById("btnYes").addEventListener("click", () => {
  quizIndex = 0;
  save({ stage: "quiz" });
  renderQuizStep();
  showScreen("quiz");
});

// Các lựa chọn "từ chối" né chuột/tap, không bao giờ bấm trúng được.
function dodge(el) {
  const area = el.parentElement;
  const yes = document.getElementById("btnYes");
  const maxX = (area.clientWidth - el.offsetWidth) / 2;
  // Không nhảy lên che nút "Okieeee", cũng không rơi khỏi khung.
  const minY = yes.offsetTop + yes.offsetHeight + 10 - el.offsetTop;
  const maxY = area.clientHeight - el.offsetHeight - 4 - el.offsetTop;
  const x = (Math.random() < 0.5 ? -1 : 1) * maxX * (0.4 + Math.random() * 0.6);
  const y = minY + Math.random() * Math.max(0, maxY - minY);
  el.style.transform = `translate(${x}px, ${y}px)`;
}

// Đếm số lần em ấy bấm "từ chối", gộp lại rồi mới gửi.
let refusalTimer = null;
function countRefusal(kind) {
  play.refusals[kind]++;
  clearTimeout(refusalTimer);
  refusalTimer = setTimeout(() => save({}), 800);
}

[["btnBusy", "busy"], ["btnLater", "later"]].forEach(([id, kind]) => {
  const btn = document.getElementById(id);
  btn.addEventListener("mouseenter", () => dodge(btn));
  btn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    countRefusal(kind);
    dodge(btn);
  }, { passive: false });
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    countRefusal(kind);
    dodge(btn);
  });
});

/* ---------- Screen 2: Quiz ---------- */
// Option "sai" trong quiz rung lắc báo sai, khác với hiệu ứng né chuột ở màn mời.
function shake(el) {
  el.classList.remove("shake");
  void el.offsetWidth; // restart animation nếu bấm liên tục
  el.classList.add("shake");
}

function renderQuizStep() {
  const step = QUIZ[quizIndex];
  document.getElementById("quizStep").textContent = step.step;
  document.getElementById("quizQuestion").textContent = step.question;

  document.getElementById("btnQuizBack").classList.toggle("hidden", !step.back);

  const optionsEl = document.getElementById("quizOptions");
  optionsEl.innerHTML = "";
  step.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerHTML = `<span class="option-emoji">${opt.emoji}</span><span>${opt.label}</span>`;
    if (opt.dodge) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        countRefusal("home");
        shake(btn);
      });
    } else {
      btn.addEventListener("click", () => {
        answers[step.key] = opt.value;
        save({ vibe: answers.vibe, round2Answer: answers.round2 });
        step.next();
      });
    }
    optionsEl.appendChild(btn);
  });
}

document.getElementById("btnQuizBack").addEventListener("click", () => QUIZ[quizIndex].back());

/* ---------- Danh sách quán có hình vuốt ngang, dùng chung cho quán ăn & chỗ đi tiếp ---------- */
function renderPlaces(listId, items, onSelect, badge) {
  const list = document.getElementById(listId);
  list.innerHTML = "";
  items.forEach((it, i) => {
    const card = document.createElement("article");
    card.className = "place";
    card.innerHTML = `
      ${badge && i === 0 ? `<span class="badge-suggest">${badge}</span>` : ""}
      <div class="strip" ${it.photos.length > 1 ? `tabindex="0" role="group" aria-label="Hình ${it.name}"` : ""}>
        ${it.photos.map((p, k) => `<img src="${p}" alt="${it.name}, hình ${k + 1}" ${i || k ? 'loading="lazy"' : ""}>`).join("")}
      </div>
      <div class="place-info">
        <span><strong>${it.emoji} ${it.name}</strong><small>${it.tag}</small></span>
        <button class="btn btn-primary" aria-label="Chọn ${it.name}">Chọn</button>
      </div>`;
    card.querySelector("button").addEventListener("click", () => onSelect(it));
    list.appendChild(card);
  });
}

/* ---------- Screen 3: Chọn quán ăn ---------- */
function renderRestaurants() {
  renderPlaces("restaurantList", RESTAURANTS, selectRestaurant);
}
document.getElementById("btnBackVibe").addEventListener("click", () => { quizIndex = 0; renderQuizStep(); showScreen("quiz"); });

function selectRestaurant(r) {
  chosenRestaurant = r;
  save({ stage: "restaurant", restaurant: { name: r.name, tag: r.tag } });
  document.getElementById("confirmPhoto").src = r.photos[0];
  document.getElementById("confirmPhoto").alt = r.name;
  document.getElementById("confirmRestaurant").textContent = `${r.emoji} ${r.name}`;
  document.getElementById("confirmTag").textContent = r.tag;
  document.getElementById("confirmHero").href = r.mapUrl;
  showScreen("confirm");
}

document.getElementById("btnChangeRestaurant").addEventListener("click", () => showScreen("restaurants"));

/* ---------- Screen 5: Chọn chỗ round 2 ---------- */
document.getElementById("btnGoRound2").addEventListener("click", () => {
  quizIndex = 1;
  renderQuizStep();
  showScreen("quiz");
});

function renderRound2() {
  const fits = (p) => (p.match === answers.round2 ? 0 : 1);
  renderPlaces("round2List", [...ROUND2_PLACES].sort((a, b) => fits(a) - fits(b)), selectRound2, "Đúng gu em nè 💗");
}

function fillTicket(id, label, p) {
  const el = document.getElementById(id);
  el.href = p.mapUrl;
  el.innerHTML = `<img src="${p.photos[0]}" alt=""><span><small>${label}</small><strong>${p.name}</strong><em>Xem đường đi 📍</em></span>`;
}

function selectRound2(place) {
  fillTicket("finalRestaurant", "Ăn tối", chosenRestaurant);
  fillTicket("finalRound2", "Sau đó", place);
  // Lưu trước rồi mới chiếu phim, để em ấy tắt giữa phim vẫn còn câu trả lời.
  save({ stage: "done", round2Place: { name: place.name, tag: place.tag } });
  showScreen("final");
  showSaveStatus(false);
  chosenPlace = place;
  Film.noel(chosenRestaurant.name, place.name);
}

let chosenPlace = null;
document.getElementById("btnReplay").addEventListener("click", () => Film.noel(chosenRestaurant.name, chosenPlace.name));

/* ---------- Screen 6: Restart ---------- */
document.getElementById("btnRestart").addEventListener("click", () => {
  answers.vibe = answers.round2 = undefined;
  chosenRestaurant = null;
  newPlay();
  document.getElementById("btnBusy").style.transform = "";
  document.getElementById("btnLater").style.transform = "";
  showScreen("invite");
});

newPlay();
flush();
Film.ambient();
Film.intro();
