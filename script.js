/* ============================================================
   DANH SÁCH QUÁN ĂN TỐI: SỬA Ở ĐÂY!
   photos: hình đầu tiên cũng là hình ở màn chốt kèo.
   ============================================================ */
const pics = (slug, n) => Array.from({ length: n }, (_, i) => `images/quan/${slug}-${i + 1}.jpg`);

const RESTAURANTS = [
  { name: "Captain Phook", tag: "Beef Steak", emoji: "🥩", photos: pics("captain-phook", 2) },
  { name: "Phê Men", tag: "Bakehouse & Eatery", emoji: "🥖", photos: pics("phe-men", 4) },
  { name: "Cee's Eatery", tag: "Eatery", emoji: "🍽️", photos: pics("cees", 3) },
  { name: "Tables 157", tag: "Dine. Wine. Share", emoji: "🍷", photos: ["images/quan/tables-2.jpg", "images/quan/tables-3.jpg", "images/quan/tables-1.jpg"] },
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
  play = { id, version: 0, startedAt: new Date().toISOString(), stage: "started" };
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

let chosenRestaurant = null;

const screens = {
  invite: document.getElementById("screen-invite"),
  confirm: document.getElementById("screen-confirm"),
  final: document.getElementById("screen-final"),
};

function showScreen(name) {
  Object.values(screens).forEach((el) => el.classList.add("hidden"));
  screens[name].classList.remove("hidden");
  window.scrollTo(0, 0);
  Film.pose(name === "confirm" ? "bikes" : "horse");
}

/* ---------- Chuyển màn mượt: màn cũ tan đi, nền chạy tiếp, màn mới trồi lên ---------- */
const wait = (ms) => new Promise((r) => setTimeout(r, Film.calm ? 0 : ms));
let busy = false;
async function moveTo(change) {
  if (busy) return;
  busy = true;
  document.body.classList.add("busy");
  try {
    document.querySelector("#world .screen:not(.hidden)").classList.add("leave");
    await wait(230);
    await change();
  } finally {
    Object.values(screens).forEach((el) => el.classList.remove("leave"));
    busy = false;
    document.body.classList.remove("busy");
  }
}
const goTo = (name) => moveTo(() => { showScreen(name); Film.enter(); });

/* ---------- Chọn quán ăn ---------- */
function renderRestaurants() {
  const list = document.getElementById("restaurantList");
  list.innerHTML = "";
  RESTAURANTS.forEach((it) => {
    const btn = document.createElement("button");
    btn.className = "polaroid";
    btn.innerHTML = `<img src="${it.photos[0]}" alt=""><strong>${it.name}</strong><small>${it.tag}</small>`;
    btn.addEventListener("click", () => selectRestaurant(it, btn.querySelector("img")));
    list.appendChild(btn);
  });
}

function selectRestaurant(r, thumb) {
  if (busy) return;
  Music.fx("pop");
  chosenRestaurant = r;
  save({ stage: "restaurant", restaurant: { name: r.name, tag: r.tag } });
  const strip = document.getElementById("confirmPhotos");
  strip.innerHTML = r.photos.map((p, i) => `<img src="${p}" alt="${r.name}, hình ${i + 1}">`).join("");
  document.getElementById("confirmRestaurant").textContent = r.name;
  document.getElementById("confirmTag").textContent = r.tag;

  // Tấm ảnh vừa bấm bay thẳng vào thẻ quán ở màn sau.
  const px = (b) => ({ left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" });
  const flyer = thumb.cloneNode();
  flyer.className = "flyer";
  Object.assign(flyer.style, px(thumb.getBoundingClientRect()));
  if (!Film.calm) document.body.append(flyer);
  moveTo(async () => {
    const start = px(flyer.getBoundingClientRect());
    showScreen("confirm");
    strip.scrollLeft = 0;
    const photo = strip.firstElementChild, end = px(photo.getBoundingClientRect());
    Film.enter();
    if (Film.calm) return;
    photo.style.visibility = "hidden";
    await flyer.animate([start, end], { duration: 480, easing: "cubic-bezier(0.3, 0, 0.1, 1)", fill: "forwards" }).finished.catch(() => {});
    photo.style.visibility = "";
    if (photo.decode) await photo.decode().catch(() => {});
    Music.fx("shine");
  }).finally(() => flyer.remove());
}

document.getElementById("btnChangeRestaurant").addEventListener("click", () => { Music.fx("pop"); goTo("invite"); });

/* ---------- Chốt quán: lưu trước, rồi chiếu phim, rồi hiện lịch trình ---------- */
document.getElementById("btnLock").addEventListener("click", () => {
  if (busy) return;
  const p = chosenRestaurant;
  Music.start();
  Music.fx("pop");
  // Lưu trước để em ấy tắt giữa phim vẫn còn câu trả lời.
  save({ stage: "done" });
  document.getElementById("finalRestaurant").innerHTML = `<img src="${p.photos[0]}" alt=""><span><small>Ăn tối</small><strong>${p.name}</strong></span>`;
  showSaveStatus(false);
  moveTo(() => { Film.noel(p.name, () => showScreen("final")); });
});
document.getElementById("btnReplay").addEventListener("click", () => { Music.fx("pop"); moveTo(() => { Film.noel(chosenRestaurant.name); }); });

document.getElementById("btnRestart").addEventListener("click", () => {
  if (busy) return;
  Music.fx("pop");
  newPlay();
  goTo("invite");
});

newPlay();
flush();
renderRestaurants();
Film.ambient();
Film.intro();
// Tải sẵn hình quán để lúc bấm chọn là có liền.
addEventListener("load", () => RESTAURANTS.forEach((r) => r.photos.forEach((p) => { new Image().src = p; })));
