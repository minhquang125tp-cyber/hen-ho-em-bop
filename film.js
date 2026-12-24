/* ============================================================
   PHIM PIXEL: intro đạp xe ở Thượng Hải + phim Noel ở màn cuối.
   Mọi cảnh vẽ trên canvas nhỏ rồi phóng to nên ra chất pixel.
   Lời thoại sửa ở INTRO_LINE và FILM_LINES.
   ============================================================ */
const INTRO_LINE = "Bộp ơi mình đi đâu thế";
const FILM_LINES = {
  ride: "đi đón công túa thooiiii",
  prince: "Đi đón công túa thôi!",
  meet: "Công túa ơi, lên ngựa nè!",
  princess: "Hôm nay em xinh lắm 💖",
  dinner: (a) => `Mình ghé ${a} ăn tối nha`,
  end: "Merry Christmas công túa của anh 🎄",
};

const Film = (() => {
  const INK = "#2a1424";
  const TAU = Math.PI * 2;
  const R = Math.round;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, v) => a + (b - a) * v;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const mod = (a, n) => ((a % n) + n) % n;

  /* ---------- Bút vẽ pixel (không khử răng cưa) ---------- */
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(R(x), R(y), R(w), R(h)); }
  function ell(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    for (let y = -R(ry); y <= R(ry); y++) {
      const w = R(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.3)) ** 2)));
      c.fillRect(R(cx) - w, R(cy) + y, w * 2 + 1, 1);
    }
  }
  function line(c, x0, y0, x1, y1, t, col) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    c.fillStyle = col;
    for (let i = 0; i <= n; i++) c.fillRect(R(x0 + ((x1 - x0) * i) / n - t / 2), R(y0 + ((y1 - y0) * i) / n - t / 2), t, t);
  }
  function poly(c, pts, col) {
    c.fillStyle = col;
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        if (p[1] <= y + 0.5 !== q[1] <= y + 0.5) xs.push(p[0] + ((y + 0.5 - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) c.fillRect(R(xs[i]), y, Math.max(1, R(xs[i + 1]) - R(xs[i])), 1);
    }
  }
  function ring(c, cx, cy, r, t, col) {
    c.fillStyle = col;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d <= r + 0.3 && d > r - t + 0.3) c.fillRect(R(cx) + x, R(cy) + y, 1, 1);
    }
  }
  function canvas(w, h) { const e = document.createElement("canvas"); e.width = Math.max(1, R(w)); e.height = Math.max(1, R(h)); return e; }

  // Vẽ nhân vật ra giấy nháp rồi viền tối quanh người cho rõ nét.
  const A = canvas(200, 170), B = canvas(200, 170);
  const ac = A.getContext("2d"), bc = B.getContext("2d");
  function figure(c, x, y, draw) {
    ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, 200, 170);
    ac.setTransform(1, 0, 0, 1, 100, 150); draw(ac);
    bc.globalCompositeOperation = "source-over"; bc.clearRect(0, 0, 200, 170); bc.drawImage(A, 0, 0);
    bc.globalCompositeOperation = "source-in"; bc.fillStyle = INK; bc.fillRect(0, 0, 200, 170);
    x = R(x) - 100; y = R(y) - 150;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.drawImage(B, x + i, y + j);
    c.drawImage(A, x, y);
  }
  function knee(ax, ay, bx, by, l1, l2, dir) {
    const d = Math.min(Math.hypot(bx - ax, by - ay), l1 + l2 - 0.1);
    const a = Math.atan2(by - ay, bx - ax) + dir * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return [ax + Math.cos(a) * l1, ay + Math.sin(a) * l1];
  }

  /* ---------- Đầu nhỏ cho cảnh toàn ---------- */
  const SKIN_M = "#d99a6c", SKIN_F = "#f5cba8", HAIR = "#17131f", HAIR2 = "#38344c";
  function headHim(c, x, y, o = {}) {
    ell(c, x - 7, y + 2, 2, 3, "#b87850");
    ell(c, x + 1, y, 9, 10, SKIN_M);
    rect(c, x - 5, y + 7, 9, 3, "#b87850");
    poly(c, [[x - 10, y + 1], [x - 11, y - 8], [x - 8, y - 12], [x - 6, y - 15], [x - 3, y - 12], [x, y - 17], [x + 3, y - 13], [x + 7, y - 16], [x + 8, y - 11], [x + 11, y - 9], [x + 10, y - 3], [x + 7, y - 6], [x - 5, y - 6], [x - 7, y + 1]], HAIR);
    line(c, x - 5, y - 11, x + 5, y - 11, 1, HAIR2);
    rect(c, x, y - 3, 3, 1, HAIR); rect(c, x + 6, y - 3, 3, 1, HAIR);
    if (o.blink) { rect(c, x, y, 3, 1, INK); rect(c, x + 6, y, 3, 1, INK); }
    else { rect(c, x + 1, y - 1, 2, 3, INK); rect(c, x + 7, y - 1, 2, 3, INK); }
    rect(c, x + 4, y + 2, 2, 1, "#b87850");
    rect(c, x + 2, y + 5, 5, 1, "#8c4038"); rect(c, x + 1, y + 4, 1, 1, "#8c4038"); rect(c, x + 7, y + 4, 1, 1, "#8c4038");
    if (o.crown) crown(c, x, y - 11);
  }
  function headHer(c, x, y, o = {}) {
    if (o.bun) { ell(c, x - 11, y - 6, 5, 5, HAIR); ell(c, x - 11, y - 7, 2, 2, HAIR2); }
    else {
      const f = (o.fly || 0) * 3;
      poly(c, [[x - 6, y - 9], [x - 13, y - 2], [x - 15 - f, y + 9], [x - 18 - f, y + 19], [x - 9, y + 21], [x - 3, y + 10]], HAIR);
      line(c, x - 11, y, x - 13 - f, y + 15, 1, HAIR2);
    }
    ell(c, x, y - 1, 11, 11, HAIR);
    ell(c, x + 2, y + 1, 8, 9, SKIN_F);
    poly(c, [[x - 8, y - 4], [x - 4, y - 12], [x + 8, y - 11], [x + 11, y - 3], [x + 8, y - 3], [x + 6, y - 6], [x + 3, y - 3], [x, y - 6], [x - 3, y - 2], [x - 6, y + 4]], HAIR);
    line(c, x - 4, y - 9, x + 4, y - 9, 1, HAIR2);
    if (o.blink) { rect(c, x, y + 1, 3, 1, INK); rect(c, x + 6, y + 1, 3, 1, INK); }
    else { rect(c, x + 1, y, 2, 3, INK); rect(c, x + 7, y, 2, 3, INK); }
    if (o.glasses) {
      c.fillStyle = "#15101a";
      for (const g of [x - 1, x + 5]) { c.fillRect(R(g), R(y) - 1, 6, 1); c.fillRect(R(g), R(y) + 3, 6, 1); c.fillRect(R(g) - 1, R(y), 1, 3); c.fillRect(R(g) + 5, R(y), 1, 3); }
      c.fillRect(R(x) - 6, R(y), 5, 1);
    }
    rect(c, x - 1, y + 5, 2, 1, "#f09a92"); rect(c, x + 8, y + 5, 2, 1, "#f09a92");
    rect(c, x + 3, y + 6, 4, 1, "#c4505a"); rect(c, x + 2, y + 5, 1, 1, "#c4505a");
    if (o.crown) crown(c, x + 1, y - 11);
  }
  function crown(c, x, y) {
    poly(c, [[x - 7, y + 3], [x - 8, y - 5], [x - 4, y - 1], [x, y - 7], [x + 4, y - 1], [x + 8, y - 5], [x + 7, y + 3]], "#ffd23f");
    rect(c, x - 7, y + 1, 15, 2, "#e09a1e"); rect(c, x - 1, y - 2, 2, 2, "#ff2d55");
  }

  /* ---------- Hai chiếc xe đạp xanh ngọc ---------- */
  const HIM = { coat: "#454a54", coat2: "#30343d", shirt: "#e3bcc2", pants: "#24222e", shoe: "#d9d9e0" };
  const HER = [
    { coat: "#25222b", coat2: "#121017", shirt: "#2f72e6", cuff: "#2f72e6", pants: "#2b3150", shoe: "#ececf2", glasses: 1 },
    { coat: "#f6f1ea", coat2: "#d6cdc6", shirt: "#2f5fb0", cuff: "#f6f1ea", pants: "#dfe2ee", shoe: "#ececf2", glasses: 1 },
    { coat: "#f6f1ea", coat2: "#d6cdc6", shirt: "#f6f1ea", cuff: "#4a90ea", pants: "#e6e7f1", shoe: "#b9bcc8", scarf: "#1f55c4", bun: 1 },
  ];
  function bike(c, x, y, roll, who, fit, t) {
    const bob = Math.sin(roll * 2) > 0 ? -1 : 0;
    figure(c, x, y, (g) => {
      const teal = "#1cc7b9", dark = "#0f8f88";
      const cx = -3, cy = -11, hx = -9, hy = -33 + bob;
      const leg = (ph, back) => {
        const fx = cx + Math.cos(ph) * 5, fy = cy + Math.sin(ph) * 5;
        const [kx, ky] = knee(hx, hy, fx, fy - 2, 14, 13, -1);
        const col = back ? shade(fit.pants) : fit.pants;
        line(g, hx, hy, kx, ky, 7, col); line(g, kx, ky, fx, fy - 3, 6, col);
        rect(g, fx - 3, fy - 2, 9, 4, back ? shade(fit.shoe) : fit.shoe);
      };
      leg(roll + Math.PI, true);
      for (const wx of [-19, 19]) {
        ring(g, wx, -11, 11, 2, "#23212b"); ring(g, wx, -11, 9, 1, "#8fa0a8");
        for (let i = 0; i < 3; i++) { const a = roll * 1.4 + (i * Math.PI) / 3; line(g, wx - Math.cos(a) * 8, -11 - Math.sin(a) * 8, wx + Math.cos(a) * 8, -11 + Math.sin(a) * 8, 1, "#a9b6bd"); }
        rect(g, wx - 1, -12, 3, 3, dark);
      }
      for (let a = -2.7; a < -0.5; a += 0.08) rect(g, -19 + Math.cos(a) * 13, -11 + Math.sin(a) * 13, 2, 2, teal);
      line(g, -19, -11, cx, cy, 3, teal); line(g, cx, cy, -8, -28, 3, teal);
      line(g, cx, cy, 13, -26, 3, teal); line(g, 13, -36, 19, -11, 3, "#e9eef0");
      line(g, 13, -36, 9, -39, 2, "#34323e"); rect(g, -14, -31, 11, 3, "#24222e");
      rect(g, 17, -34, 13, 10, teal); for (let i = 0; i < 3; i++) rect(g, 19 + i * 4, -32, 2, 6, dark); rect(g, 16, -35, 15, 2, "#6be6da");
      rect(g, cx - 2, cy - 2, 5, 5, dark);
      leg(roll, false);
      const sx = -4, sy = -50 + bob;
      poly(g, [[hx - 6, hy + 3], [hx - 7, hy - 6], [sx - 7, sy - 1], [sx + 5, sy - 2], [sx + 6, sy + 8], [hx + 7, hy + 3]], fit.coat);
      poly(g, [[sx + 2, sy - 1], [sx + 5, sy - 1], [sx + 6, sy + 8], [hx + 7, hy + 1], [hx + 4, hy + 1]], fit.shirt);
      line(g, hx - 5, hy + 1, sx - 6, sy + 3, 2, fit.coat2);
      if (who === "him") headHim(g, 0, -62 + bob, { blink: t % 3.1 < 0.12 });
      else headHer(g, 0, -62 + bob, { ...fit, fly: Math.sin(t * 6), blink: t % 2.7 < 0.12 });
      if (fit.scarf) {
        rect(g, -8, -53 + bob, 16, 5, fit.scarf); rect(g, -6, -50 + bob, 12, 3, "#163f96");
        const w = Math.sin(t * 9) * 2; line(g, -8, -50 + bob, -20, -49 + bob + w, 4, fit.scarf);
      }
      line(g, sx + 1, sy + 4, 3, sy + 14, 6, fit.coat); line(g, sx + 1, sy + 6, 2, sy + 15, 1, fit.coat2);
      line(g, 3, sy + 14, 7, -40, 5, fit.cuff || fit.coat); rect(g, 7, -42, 5, 4, who === "him" ? SKIN_M : SKIN_F);
    });
  }
  const shades = {};
  function shade(h) {
    return (shades[h] = shades[h] || "#" + [1, 3, 5].map((i) => R(parseInt(h.slice(i, i + 2), 16) * 0.7).toString(16).padStart(2, "0")).join(""));
  }

  /* ---------- Ngựa trắng, hoàng tử, công chúa ---------- */
  function horse(c, x, y, ph, run, riders, t) {
    const hop = run ? R(Math.abs(Math.sin(ph)) * -4) : 0;
    figure(c, x, y + hop, (g) => {
      const W = "#f7f4fb", S = "#cfc6de", M = "#b49fd0";
      const leg = (bx, by, off, back, hind) => {
        const a = run ? Math.sin(ph + off) : 0, lift = run ? Math.max(0, Math.cos(ph + off)) : 0;
        const fx = bx + a * 13, fy = -1 - lift * 9 - hop * (run ? 0.4 : 0);
        const [kx, ky] = knee(bx, by, fx, fy, 15, 14, hind ? 1 : -1);
        line(g, bx, by, kx, ky, 6, back ? S : W); line(g, kx, ky, fx, fy - 2, 4, back ? S : W); rect(g, fx - 3, fy - 2, 6, 4, "#5b4a6b");
      };
      leg(-19, -29, 0.6, true, true); leg(18, -29, 2.7, true, false);
      const w = Math.sin(t * 7) * 3;
      poly(g, [[-26, -44], [-34, -42], [-42, -30 + w], [-45, -15 + w], [-37, -20 + w], [-31, -32]], M);
      ell(g, 0, -37, 27, 11, W); ell(g, -17, -38, 12, 12, W); ell(g, 17, -38, 11, 11, W);
      ell(g, 0, -29, 21, 3, S);
      poly(g, [[13, -46], [25, -67], [36, -64], [29, -34], [18, -31]], W);
      poly(g, [[25, -68], [33, -72], [49, -59], [50, -53], [44, -50], [31, -57]], W);
      rect(g, 45, -55, 5, 4, S); rect(g, 47, -56, 2, 2, "#5b4a6b"); rect(g, 35, -64, 3, 3, INK); rect(g, 35, -64, 1, 1, "#fff");
      poly(g, [[27, -68], [28, -77], [33, -70]], W); poly(g, [[28, -70], [29, -74], [31, -70]], "#f2a7b8");
      poly(g, [[28, -73], [21, -69], [9, -48], [13, -43], [22, -56], [28, -66]], M);
      line(g, 41, -61, 38, -53, 2, "#c62742"); line(g, 39, -57, 12, -50, 1, "#7a2038");
      poly(g, [[-14, -49], [12, -49], [15, -31], [-16, -31]], "#c62742"); rect(g, -16, -33, 31, 2, "#ffd23f"); rect(g, -15, -49, 28, 2, "#ff6a7d");
      leg(-16, -29, 0, false, true); leg(21, -29, 2.1, false, false);
      riders(g);
    });
  }
  function princeRide(g, x, t) {
    line(g, x, -51, x + 8, -40, 7, "#2b2434"); line(g, x + 8, -40, x + 6, -28, 6, "#2b2434"); rect(g, x + 4, -28, 10, 5, "#6a3b22");
    const w = Math.sin(t * 8) * 3;
    poly(g, [[x - 5, -70], [x - 12, -60], [x - 26, -48 + w], [x - 22, -38 + w], [x - 7, -48]], "#7d1430");
    poly(g, [[x - 7, -49], [x - 7, -69], [x + 6, -70], [x + 8, -49]], "#c62742"); rect(g, x - 7, -53, 15, 3, "#ffd23f");
    rect(g, x + 1, -69, 2, 16, "#ffd23f"); rect(g, x - 8, -71, 6, 3, "#ffd23f");
    headHim(g, x + 1, -81, { crown: 1, blink: t % 3 < 0.12 });
    line(g, x, -66, x + 6, -57, 5, "#a81e38"); line(g, x + 6, -57, x + 13, -55, 4, "#a81e38"); rect(g, x + 13, -57, 4, 4, SKIN_M);
  }
  function princessRide(g, x, t) {
    poly(g, [[x - 8, -52], [x + 7, -52], [x + 13, -30], [x + 8, -22], [x - 12, -22], [x - 14, -34]], "#ff7db3");
    line(g, x - 13, -24, x + 9, -24, 3, "#ffd3e6");
    poly(g, [[x - 8, -51], [x - 7, -68], [x + 6, -68], [x + 7, -51]], "#f6f1ea"); rect(g, x - 7, -53, 14, 2, "#d6cdc6");
    headHer(g, x + 1, -79, { crown: 1, glasses: 1, fly: Math.sin(t * 6), blink: t % 2.6 < 0.12 });
    rect(g, x - 7, -70, 14, 5, "#1f55c4");
    line(g, x + 2, -64, x + 13, -61, 5, "#f6f1ea"); rect(g, x + 13, -63, 4, 4, SKIN_F);
  }
  function princessStand(c, x, y, t, wave) {
    figure(c, x, y, (g) => {
      poly(g, [[-8, -34], [7, -34], [18, -4], [20, 0], [-20, 0], [-18, -4]], "#ff7db3");
      poly(g, [[-3, -33], [2, -33], [6, -3], [-8, -3]], "#ff9cc6"); rect(g, -20, -3, 41, 3, "#fff"); rect(g, -8, -36, 16, 3, "#ffd23f");
      poly(g, [[-11, -34], [-8, -52], [7, -52], [10, -34]], "#f6f1ea"); rect(g, -11, -36, 21, 2, "#d6cdc6");
      headHer(g, -1, -63, { crown: 1, glasses: 1, fly: 0, blink: t % 2.6 < 0.12 });
      rect(g, -8, -54, 15, 5, "#1f55c4"); rect(g, 3, -50, 4, 10, "#163f96");
      if (wave) { const a = Math.sin(t * 9) * 3; line(g, 6, -48, 14, -55, 5, "#f6f1ea"); rect(g, 13 + a, -61, 4, 5, SKIN_F); }
      else { line(g, 6, -48, 9, -39, 5, "#f6f1ea"); rect(g, 7, -39, 4, 4, SKIN_F); }
    });
  }

  // Gương mặt pixel, mỗi hình có 2 cỡ: 1x cho cảnh chung, 2x cho cận cảnh.
  const faces = {};
  for (const n of ["prince", "prince-look", "princess"]) for (const z of [1, 2]) {
    const img = (faces[n + z] = new Image());
    img.src = `images/film/${n}-${z}x.png`;
  }
  const facesReady = () => Object.values(faces).every((f) => f.complete);

  /* ---------- Cảnh nền ---------- */
  let W = 0, H = 0, G = 0, K = 1, bg = {};
  function bands(c, cols, y0, y1) { const h = (y1 - y0) / cols.length; cols.forEach((k, i) => rect(c, 0, y0 + i * h, c.canvas.width, h + 1, k)); }
  function tile(name, w, h, paint) {
    if (!bg[name] || !facesReady()) { const e = canvas(w, h); paint(e.getContext("2d"), w, h); bg[name] = e; }
    return bg[name];
  }
  function scroll(c, img, off, y) { for (let x = -R(mod(off, img.width)); x < W; x += img.width) c.drawImage(img, x, R(y)); }
  const GOLD = ["#ffe07a", "#fbc02d", "#f39a1f", "#d9731c", "#e8c84a"];
  function foliage(c, cx, cy, rx, ry, cols, seed, n) {
    for (let i = 0; i < n; i++) {
      const a = hash(seed + i) * TAU, r = Math.sqrt(hash(seed + i + 0.5)), k = i / n;
      ell(c, cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r - k * 3, 3 + hash(seed + i * 3) * 6, 2 + hash(seed + i * 5) * 4, cols[Math.min(cols.length - 1, Math.floor(k * cols.length))]);
    }
  }
  function planeTree(c, x, y, h, seed, night) {
    const b = night ? ["#5a4a66", "#7c6a86", "#3d3150"] : ["#b7a27a", "#ddcfa6", "#80694a"];
    poly(c, [[x - 11, y], [x - 7, y - h * 0.5], [x + 7, y - h * 0.5], [x + 12, y]], b[0]);
    for (const [dx, dy] of [[-30, -0.95], [28, -1], [4, -1.08]]) { line(c, x, y - h * 0.45, x + dx, y + dy * h, 7, b[0]); line(c, x - 2, y - h * 0.45, x + dx - 2, y + dy * h, 2, b[1]); }
    for (let i = 0; i < 22; i++) ell(c, x - 6 + hash(seed + i) * 12, y - 4 - hash(seed + i + 0.3) * h * 0.5, 1 + hash(i) * 2, 1 + hash(i + 7) * 3, b[1 + (i % 2)]);
  }
  function leaves(c, t, n, wind) {
    for (let i = 0; i < n; i++) {
      const x = mod(hash(i) * (W + 30) - t * wind * (0.6 + hash(i + 9)) + Math.sin(t * 2 + i) * 6, W + 20) - 10;
      const y = mod(hash(i + 50) * H + t * (22 + hash(i + 3) * 26), H + 10) - 5;
      const f = Math.sin(t * 7 + i * 2) > 0;
      rect(c, x, y, f ? 4 : 2, f ? 2 : 4, GOLD[i % 5]); rect(c, x + 1, y + 1, 1, 1, "#a8571a");
    }
  }
  function snow(c, t, n) { for (let i = 0; i < n; i++) { const s = i % 3 === 0 ? 2 : 1; rect(c, mod(hash(i) * W + Math.sin(t + i) * 8 - t * 14, W), mod(hash(i + 40) * H + t * (16 + s * 14), H), s, s, "#fff"); } }

  /* ---------- Ngày -> hoàng hôn -> đêm (d chạy từ 0 đến 1) ---------- */
  const NIGHT = ["#171238", "#201745", "#2c1d54", "#3d2663", "#573271", "#79427c"];
  const SKY = [
    [0, ["#a9dcf2", "#b8e2f1", "#c9e8ec", "#ddeee6", "#f8efd0", "#ffe7b0"]],
    [0.32, ["#6f8fd0", "#a08fd0", "#d79ac0", "#f7a596", "#ffc07c", "#ffdc92"]],
    [0.62, ["#2f2a6a", "#4a3380", "#77448e", "#ad5785", "#dd7672", "#f7a468"]],
    [1, NIGHT],
  ];
  const TINT = [[0, "#ffffff"], [0.32, "#ffd2b0"], [0.62, "#a986bd"], [1, "#6a62ac"]];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const blend = (a, b, v) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((x, i) => R(mix(x, q[i], v))).join()})`; };
  function between(keys, d) { let i = 0; while (i < keys.length - 2 && d > keys[i + 1][0]) i++; return [keys[i][1], keys[i + 1][1], clamp((d - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))]; }
  // Vẽ một lớp cảnh ra giấy nháp, nhuộm màu theo giờ rồi mới đặt lên phim.
  function dyed(c, d, draw) {
    if (d <= 0) return draw(c);
    const [a, b, v] = between(TINT, d), l = ink.getContext("2d"), m = ink2.getContext("2d");
    l.globalCompositeOperation = "source-over"; l.clearRect(0, 0, W, H); draw(l);
    m.globalCompositeOperation = "source-over"; m.clearRect(0, 0, W, H); m.drawImage(ink, 0, 0);
    l.globalCompositeOperation = "multiply"; l.fillStyle = blend(a, b, v); l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = "destination-in"; l.drawImage(ink2, 0, 0);
    c.drawImage(ink, 0, 0);
  }
  function glow(c, v, draw) { if (v <= 0) return; c.save(); c.globalAlpha = clamp(v); draw(); c.restore(); }

  function streetA(c, t, off, d = 0) {
    const [s0, s1, sv] = between(SKY, d), snowy = ease((d - 0.6) / 0.4), lamp = ease((d - 0.42) / 0.3);
    bands(c, s0.map((k, i) => blend(k, s1[i], sv)), 0, G);
    glow(c, (d - 0.5) * 2.5, () => stars(c, t));
    const sun = H * 0.24 + ease(d / 0.62) * (G - H * 0.24), hot = blend("#fffdf0", "#ffb25c", clamp(d * 2));
    if (d < 0.7) { ell(c, W * 0.72, sun, 20, 20, blend("#fff3c2", "#ff8f5a", clamp(d * 2))); ell(c, W * 0.72, sun, 13, 13, hot); }
    if (d > 0.6) moon(c, ease((1 - d) / 0.4));
    const bh = Math.min(G - 20, 210);
    const row = (lit) => tile(lit ? "a1lit" : "a1", 300, bh, (g, w, h) => {
      const lights = (x, y, ww) => {
        for (let j = y + 14; j < h - 56; j += 32) for (let i = x + 9; i + 14 < x + ww; i += 25) if (hash(i * 5 + j) > 0.3) { rect(g, i, j, 13, 18, "#ffd36b"); rect(g, i + 1, j + 1, 5, 8, "#fff0b0"); rect(g, i + 6, j, 1, 18, "#8a5a3c"); rect(g, i, j + 9, 13, 1, "#8a5a3c"); }
        for (let i = x + 5; i + 26 < x + ww; i += 34) { rect(g, i, h - 25, 28, 25, "#ffcf70"); rect(g, i + 2, h - 22, 24, 10, "#fff0b8"); rect(g, i + 13, h - 25, 2, 25, "#5a3428"); }
      };
      const house = (x, y, ww, k, k2) => {
        rect(g, x, y, ww, h - y, k); for (let j = y + 3; j < h - 34; j += 5) for (let i = x + ((j / 5) % 2) * 4; i < x + ww; i += 9) if (hash(i * 3 + j) > 0.5) rect(g, i, j, 5, 1, k2);
        rect(g, x - 2, y, ww + 4, 4, "#f0dcc0");
        for (let j = y + 14; j < h - 56; j += 32) for (let i = x + 9; i + 14 < x + ww; i += 25) {
          rect(g, i - 1, j - 1, 15, 21, "#f4e6cf"); rect(g, i, j, 13, 18, "#35445c"); rect(g, i + 1, j + 1, 5, 8, "#8fc0d4"); rect(g, i + 6, j, 1, 18, "#f4e6cf"); rect(g, i, j + 9, 13, 1, "#f4e6cf");
          if (hash(i + j) > 0.62) { rect(g, i, j + 21, 12, 7, "#e6e2da"); rect(g, i + 2, j + 23, 5, 3, "#a9a49c"); }
        }
        rect(g, x, h - 34, ww, 34, "#5a3428");
        for (let i = x + 5; i + 26 < x + ww; i += 34) { rect(g, i, h - 26, 28, 26, "#ffd98a"); rect(g, i + 13, h - 26, 2, 26, "#5a3428"); rect(g, i - 2, h - 32, 32, 7, ["#1f7a6d", "#c2413a", "#2f5aa8"][(i / 7 | 0) % 3]); rect(g, i + 4, h - 30, 18, 2, "#fff3d6"); }
      };
      if (lit) { lights(0, 0, 112); lights(114, 26, 84); lights(200, 10, 98); return; }
      house(0, 0, 112, "#bd6442", "#d58258"); house(114, 26, 84, "#d3a06a", "#e6bd89"); house(200, 10, 98, "#a9523a", "#c9704e");
    });
    dyed(c, d, (l) => { scroll(l, row(false), off * 0.35, G - 14 - bh); rect(l, 0, G - 14, W, 14, "#b9aa98"); rect(l, 0, G - 3, W, 3, "#ffc425"); });
    glow(c, lamp, () => scroll(c, row(true), off * 0.35, G - 14 - bh));
    const th = Math.min(G - 8, 250);
    dyed(c, d, (c) => {
    scroll(c, tile("a2", 236, th + 40, (g, w, h) => {
      planeTree(g, 60, h - 6, th * 0.8, 3); planeTree(g, 178, h - 6, th * 0.86, 21);
      for (const [x, s] of [[-10, 5], [226, 5], [30, 90], [90, 130], [150, 170], [205, 210], [60, 260], [180, 300]]) foliage(g, x, 44 + (s % 4) * 9, 42, 36, ["#b8661c", "#d9831d", "#f3a91f", "#ffcb3a", "#ffe27a"], s, 84);
    }), off * 0.8, G - 2 - th - 36);
    if (G > th + 50) scroll(c, tile("a3", 200, G - th - 20, (g, w, h) => { for (let i = 0; i < 9; i++) foliage(g, i * 25, h * hash(i + 4) * 0.8, 34, h * 0.35, ["#b8661c", "#d9831d", "#f3a91f", "#ffcb3a", "#ffe27a"], i * 77, 46); }), off * 0.9, -14);
    ground(c, off, "#6a6c78", "#7a7c88", "#5c5e6a", true);
    });
    glow(c, snowy, () => { rect(c, 0, G - 4, W, 4, "#ffffff"); ground(c, off, "#dfe7fb", "#ffffff", "#c3cdec", "snow"); });
    // Đèn đường và dây đèn Noel bật dần khi trời sập tối.
    for (let x = 40 - mod(off * 0.95, 150); x < W + 20; x += 150) {
      dyed(c, d, (l) => { rect(l, x, G - 104, 4, 106, "#4a3f52"); rect(l, x - 10, G - 106, 24, 3, "#4a3f52"); for (const i of [-13, 9]) { rect(l, x + i, G - 103, 9, 12, "#cfc8bc"); rect(l, x + i, G - 106, 9, 3, "#4a3f52"); } });
      const on = clamp(lamp * 2 - x / W * 0.6);
      glow(c, on, () => { for (const i of [-13, 9]) rect(c, x + i, G - 103, 9, 12, "#ffe08a"); });
      glow(c, on * 0.16, () => { ell(c, x + 2, G - 96, 30, 26, "#ffd36b"); ell(c, x + 2, G - 96, 19, 16, "#ffe9a0"); });
    }
    glow(c, (d - 0.55) * 3, () => garland(c, t, off * 0.6, G - 146));
  }
  function stars(c, t) { for (let i = 0; i < 46; i++) if (hash(i + 5) > 0.3 || Math.sin(t * 3 + i) > 0) rect(c, hash(i) * W, hash(i + 20) * H * 0.44, 1, 1, "#ffe9c4"); }
  // up = 0: trăng đúng chỗ, up = 1: còn khuất phía trên màn hình.
  function moon(c, up) { const y = H * 0.15 - up * (H * 0.15 + 20); ell(c, W * 0.76, y, 17, 17, "#fff2c9"); ell(c, W * 0.76 - 5, y - 3, 4, 3, "#ecd8a4"); ell(c, W * 0.76 + 5, y + 6, 3, 2, "#ecd8a4"); }
  function garland(c, t, off, y) { for (let x = -mod(R(off), 120); x < W; x += 120) for (let i = 0; i < 12; i++) { const px = x + i * 10, py = y + Math.sin((i / 12) * Math.PI) * 15; rect(c, px, py, 10, 1, "#241a34"); const on = Math.sin(t * 5 + i * 2) > -0.2; rect(c, px + 4, py + 2, 3, 4, on ? ["#ffd23f", "#ff5c8a", "#7be0ff", "#8df08a"][i % 4] : "#4a3a5c"); } }
  function ground(c, off, a, b, d, leaf) {
    rect(c, 0, G, W, H - G, a);
    scroll(c, tile("g" + a, 240, leaf === "snow" ? H * 0.66 : H - G, (g, w, h) => {
      for (let i = 0; i < (leaf === "snow" ? 320 : 160); i++) rect(g, hash(i) * w, hash(i + 0.4) * h, 2, 1, i % 2 ? b : d);
      for (let i = 0; i < 4; i++) rect(g, i * 60, leaf === "snow" ? H * 0.15 : h * 0.62, 30, 3, leaf === "snow" ? "#c9d4f0" : "#f2ead2");
      if (leaf === true) for (let i = 0; i < 46; i++) { rect(g, hash(i + 2) * w, 3 + hash(i + 70) * (h - 6), 3, 2, GOLD[i % 5]); }
    }), off, G);
  }
  function streetC(c, t, off, d = 0) {
    bands(c, ["#3f8fe6", "#55a0eb", "#6cb0ef", "#86c1f2", "#9fd0f5", "#b9e0f7"].map((k, i) => blend(k, SKY[1][1][i], clamp(d / 0.32))), 0, G);
    dyed(c, d, (c) => {
    const th = Math.min(G - 60, 260);
    scroll(c, tile("c1", 360, th, (g, w, h) => {
      const tower = (x, y, ww, k) => {
        poly(g, [[x, h], [x, y + 8], [x + 8, y + 2], [x + ww, y], [x + ww, h]], k);
        for (let j = y + 10; j < h; j += 6) for (let i = x + 3; i < x + ww - 3; i += 5) rect(g, i, j, 4, 4, ["#8fe0dc", "#5fb6c4", "#4a8fae", "#b8f0e8"][Math.floor(hash(i * 7 + j) * 4)]);
        rect(g, x + ww - 4, y, 4, h, "#e2f4f6");
      };
      tower(150, 0, 84, "#3d7f9c"); tower(24, h * 0.42, 52, "#4a6f92"); tower(300, h * 0.3, 44, "#4a6f92");
      rect(g, 88, h - 74, 130, 74, "#7cc9c4"); for (let j = h - 68; j < h; j += 9) rect(g, 88, j, 130, 5, (j | 0) % 2 ? "#3f93ae" : "#58aebe"); rect(g, 104, h - 84, 96, 12, "#bfe8d8");
    }), off * 0.18, G - 40 - th);
    scroll(c, tile("c2", 260, 60, (g) => { for (let i = 0; i < 9; i++) foliage(g, i * 30, 40, 24, 16, i % 3 ? ["#2f6b34", "#4c8a3a", "#79a83c", "#c7b93a"] : ["#b8661c", "#e09a22", "#ffcb3a", "#ffe27a"], i * 31, 34); }), off * 0.45, G - 62);
    rect(c, 0, G - 80, W, 20, "#c3b8a8"); rect(c, 0, G - 80, W, 4, "#e6dccb"); rect(c, 0, G - 62, W, 3, "#93897b");
    scroll(c, tile("c3", 190, 62, (g) => { rect(g, 40, 0, 22, 62, "#b3a897"); rect(g, 40, 0, 5, 62, "#d6cbb9"); rect(g, 34, 0, 34, 6, "#c3b8a8"); }), off * 0.5, G - 62);
    rect(c, 0, G - 6, W, 6, "#a7a099");
    ground(c, off, "#5e6370", "#6f7482", "#50545f", true);
    scroll(c, tile("c4", 420, H - G, (g, w, h) => { for (let i = 0; i < 6; i++) poly(g, [[260 + i * 22, 5], [272 + i * 22, 5], [262 + i * 22, h * 0.5], [248 + i * 22, h * 0.5]], "#eef0f2"); }), off, G);
    scroll(c, tile("c5", 420, 190, (g) => { rect(g, 60, 0, 6, 190, "#8b93a0"); rect(g, 60, 0, 2, 190, "#c5ccd6"); rect(g, 68, 26, 15, 42, "#1f2028"); ell(g, 75, 34, 4, 4, "#5a2030"); ell(g, 75, 47, 4, 4, "#5a4a20"); ell(g, 75, 60, 4, 4, "#35e08a"); for (let j = 140; j < 190; j += 14) rect(g, 59, j, 8, 7, "#e0392f"); }), off * 1.05, G - 186);
    });
  }

  /* ---------- Phố đêm Noel ---------- */
  function night(c, t, off, plain, noMoon) {
    bands(c, NIGHT, 0, G); stars(c, t);
    if (noMoon !== true) moon(c, noMoon || 0);
    if (plain) return;
    const hh = Math.min(H * 0.34, 150);
    scroll(c, tile("n1", 340, hh, (g, w, h) => {
      const home = (x, y, ww, k, roof) => {
        rect(g, x, y + 16, ww, h, k);
        poly(g, [[x - 6, y + 20], [x + ww / 2, y - 12], [x + ww + 6, y + 20]], roof); poly(g, [[x - 6, y + 15], [x + ww / 2, y - 17], [x + ww + 6, y + 15], [x + ww + 6, y + 19], [x + ww / 2, y - 9], [x - 6, y + 19]], "#f4f6ff");
        for (let j = y + 30; j < h - 46; j += 26) for (let i = x + 8; i + 12 < x + ww; i += 21) { rect(g, i - 1, j - 1, 14, 17, "#2a1838"); rect(g, i, j, 12, 15, hash(i + j) > 0.25 ? "#ffd36b" : "#4a3868"); rect(g, i + 5, j, 1, 15, "#2a1838"); rect(g, i - 2, j + 15, 16, 2, "#f4f6ff"); }
        rect(g, x + 6, h - 32, ww - 12, 32, "#ffc35c"); rect(g, x + 8, h - 28, ww - 16, 14, "#ffe7a8"); for (let i = x + 6; i < x + ww - 6; i += 8) rect(g, i, h - 38, 8, 7, (i / 8 | 0) % 2 ? "#f7f1f5" : "#d5344a");
      };
      home(4, 34, 74, "#8a3b52", "#3a2350"); home(88, 12, 66, "#5b3f86", "#2c1c48"); home(166, 44, 82, "#a14b4a", "#3a2350"); home(258, 20, 74, "#3f5a8c", "#241a40");
    }), off * 0.4, G - hh);
    scroll(c, tile("n2", 250, 130, (g, w, h) => {
      const tree = (x, s) => { rect(g, x - 2, h - 8, 5, 8, "#5a3424"); for (let i = 0; i < 4; i++) { const r = (22 - i * 5) * s, y = h - 6 - i * 13 * s; poly(g, [[x - r, y], [x, y - 24 * s], [x + r, y]], i % 2 ? "#23744f" : "#1a5c43"); line(g, x - r + 2, y - 1, x + r - 3, y - 1, 2, "#eef6ff"); } for (let i = 0; i < 12; i++) rect(g, x - 12 + hash(i + x) * 24, h - 12 - hash(i + 3) * 40 * s, 2, 2, ["#ffd23f", "#ff5c6c", "#6bd6ff"][i % 3]); };
      tree(46, 1.1); tree(196, 0.8); rect(g, 122, h - 92, 4, 92, "#241a34"); rect(g, 112, h - 94, 24, 3, "#241a34"); for (const x of [109, 131]) { rect(g, x, h - 91, 9, 12, "#ffe08a"); rect(g, x, h - 94, 9, 3, "#f4f6ff"); }
    }), off * 0.8, G - 128);
    garland(c, t, off * 0.6, G - hh - 14);
    rect(c, 0, G - 4, W, 4, "#ffffff");
    ground(c, off, "#dfe7fb", "#ffffff", "#c3cdec", "snow");
  }
  function castle(c, x) {
    const g = G, S = "#8b7fc4", D = "#6a5ca6", L = "#b0a6e0";
    const tower = (tx, w, h, roof) => { rect(c, tx, g - h, w, h, S); rect(c, tx, g - h, 4, h, L); rect(c, tx + w - 5, g - h, 5, h, D); poly(c, [[tx - 5, g - h], [tx + w / 2, g - h - w * 1.3], [tx + w + 5, g - h]], roof); poly(c, [[tx + w / 2 - 6, g - h - w * 0.85], [tx + w / 2, g - h - w * 1.3], [tx + w / 2 + 6, g - h - w * 0.85]], "#fff"); rect(c, tx + w / 2 - 4, g - h + 14, 8, 13, "#ffd36b"); rect(c, tx - 5, g - h - 2, w + 10, 3, "#fff"); };
    tower(x + 14, 28, 150, "#c23a6b"); tower(x + 74, 30, 176, "#c23a6b");
    rect(c, x - 6, g - 96, 130, 96, S); rect(c, x - 6, g - 96, 130, 4, "#fff"); for (let i = x - 6; i < x + 122; i += 14) { rect(c, i, g - 104, 8, 9, S); rect(c, i, g - 106, 8, 3, "#fff"); }
    for (let i = 0; i < 30; i++) rect(c, x + hash(i) * 116, g - 88 + hash(i + 2) * 80, 8, 1, D);
    tower(x - 18, 26, 124, "#e0527f");
    ell(c, x + 58, g - 44, 21, 21, "#4a2a3c"); rect(c, x + 37, g - 44, 43, 44, "#4a2a3c"); ell(c, x + 58, g - 42, 16, 17, "#ffcf70"); rect(c, x + 42, g - 42, 33, 42, "#ffcf70");
    ring(c, x + 58, g - 74, 8, 3, "#1f7a4d"); rect(c, x + 56, g - 68, 5, 4, "#ff3b58");
    rect(c, x + 30, g - 4, 58, 5, "#c9c2e8");
  }

  /* ---------- Chân dung cận cảnh ---------- */
  const PW = 140, PH = 170;
  function portrait(name, z) {
    return tile("p" + name + z, PW * z, PH * z, (g) => {
      const P = (pts, col) => poly(g, pts.map(([a, b]) => [a * z, b * z]), col);
      const Q = (x, y, w, h, col) => rect(g, x * z, y * z, w * z, h * z, col);
      const face = faces[name + z];
      if (name !== "princess") {
        P([[2, 170], [6, 146], [36, 132], [104, 132], [134, 146], [138, 170]], "#7d1430");
        P([[12, 170], [16, 146], [44, 131], [96, 131], [124, 146], [128, 170]], "#c62742");
        g.drawImage(face, 24 * z, 18 * z);
        P([[38, 134], [50, 122], [70, 142], [92, 121], [102, 134], [75, 156], [66, 156]], "#f3e7d2");
        P([[50, 122], [70, 142], [92, 121], [94, 124], [70, 147], [48, 125]], "#d9c8ab");
        Q(68, 154, 5, 16, "#ffd23f");
        for (const x of [14, 104]) { Q(x, 144, 24, 5, "#ffd23f"); for (let i = 0; i < 24; i += 4) Q(x + i, 149, 2, 6, "#e09a1e"); }
        for (const x of [55, 82]) Q(x, 162, 4, 4, "#ffd23f");
        bigCrown(g, 71, 34, 22, z);
      } else {
        P([[4, 170], [12, 150], [40, 138], [108, 138], [130, 150], [136, 170]], "#f6f1ea");
        for (let i = 0; i < 60; i++) Q(12 + hash(i) * 116, 146 + hash(i + 3) * 24, 3, 2, i % 2 ? "#ded5ce" : "#ffffff");
        P([[44, 104], [60, 100], [100, 92], [116, 100], [120, 140], [40, 140]], "#12337c");
        g.drawImage(face, 24 * z, 20 * z);
        P([[34, 120], [46, 108], [55, 113], [62, 122], [72, 129], [85, 122], [97, 111], [108, 98], [120, 108], [123, 132], [104, 148], [50, 150], [36, 140]], "#1f55c4");
        P([[36, 132], [70, 141], [104, 131], [121, 119], [122, 126], [104, 140], [70, 149], [38, 140]], "#163f96");
        P([[84, 144], [104, 142], [108, 170], [88, 170]], "#2a66da");
        for (let i = 0; i < 5; i++) Q(89 + i * 4, 166, 2, 4, "#7fa6f5");
        bigCrown(g, 71, 34, 19, z);
      }
    });
  }
  function bigCrown(g, x, y, r, z) {
    const pts = [[x - r, y + 5], [x - r - 3, y - 11], [x - r * 0.5, y - 3], [x, y - 18], [x + r * 0.5, y - 3], [x + r + 3, y - 11], [x + r, y + 5]].map(([a, b]) => [a * z, b * z]);
    const Q = (a, b, w, h, col) => rect(g, a * z, b * z, w * z, h * z, col);
    poly(g, pts.map(([a, b]) => [a - 1, b - 1]), INK); poly(g, pts.map(([a, b]) => [a + 1, b + 1]), INK); poly(g, pts, "#ffd23f");
    Q(x - r, y + 1, r * 2, 4, "#e09a1e"); Q(x - 2, y - 7, 5, 6, "#ff2d55"); Q(x - 1, y - 6, 2, 2, "#ffb3c4");
    for (const [a, b] of [[x - r - 3, y - 12], [x, y - 19], [x + r + 3, y - 12]]) ell(g, a * z, b * z, 2 * z, 2 * z, "#fff3b0");
  }
  function closeUp(c, name, t, off) {
    night(c, t, off, true);
    for (let i = 0; i < 26; i++) { const r = 5 + hash(i) * 11; ell(c, mod(hash(i + 3) * W * 1.3 - off * (0.15 + hash(i) * 0.2), W + 50) - 25, H * 0.25 + hash(i + 9) * H * 0.7, r, r, ["#8a3f6e", "#a5566a", "#54408c", "#b9803f", "#3f5f8c"][i % 5]); }
    const z = clamp(Math.min(Math.floor(W / 95), Math.floor(H / 165)), 1, 2), img = portrait(name, z);
    const bob = name !== "princess" ? R(Math.abs(Math.sin(t * 6)) * 3) : R(Math.sin(t * 2) * 1.5);
    if (name === "princess") hearts(c, W * 0.5, H * 0.55, t, 9, W * 0.42);
    c.drawImage(img, R(W / 2 - (PW * z) / 2), R(H - PH * z + bob * z + 4 * z), PW * z, PH * z);
  }
  function heart(c, x, y, s, col) { ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach((r, j) => [...r].forEach((v, i) => v === "1" && rect(c, x + (i - 3) * s, y + (j - 3) * s, s, s, col))); }
  function hearts(c, x, y, t, n, spread) { for (let i = 0; i < n; i++) { const p = mod(t * 0.45 + i / n, 1); heart(c, x + (hash(i) - 0.5) * 2 * spread + Math.sin(t * 3 + i) * 3, y + 20 - p * 90, p < 0.7 ? 2 : 1, i % 2 ? "#ff5c8a" : "#ff2d55"); } }
  function bigTree(c, x, y, h, t) {
    rect(c, x - 6, y - 14, 12, 14, "#6a3b22");
    for (let i = 0; i < 6; i++) { const r = h * 0.4 * (1 - i / 7), yy = y - 12 - (i * h) / 7.4; poly(c, [[x - r, yy], [x, yy - h * 0.32], [x + r, yy]], i % 2 ? "#237a52" : "#195c42"); poly(c, [[x - r, yy], [x - r * 0.5, yy + 4], [x, yy], [x + r * 0.5, yy + 4], [x + r, yy], [x, yy - 4]], "#eef6ff"); }
    for (let i = 0; i < 44; i++) { const p = hash(i + 1), yy = y - 18 - p * h * 0.86, r = h * 0.34 * (1 - p); const on = Math.sin(t * 4 + i) > -0.4; rect(c, x + (hash(i + 6) - 0.5) * 2 * r, yy, 3, 3, on ? ["#ffd23f", "#ff5c6c", "#7be0ff", "#ffffff"][i % 4] : "#2f8a5e"); }
    const sy = y - h * 1.02; const s = Math.sin(t * 4) > 0 ? 1 : 0; rect(c, x - 1, sy - 12 - s, 3, 24 + s * 2, "#fff3b0"); rect(c, x - 12 - s, sy - 1, 24 + s * 2, 3, "#fff3b0"); ell(c, x, sy, 6, 6, "#ffd23f"); rect(c, x - 2, sy - 2, 3, 3, "#fff");
  }
  function firework(c, x, y, p, col) { if (p < 0 || p > 1) return; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = ease(p * 1.3) * 34 * (i % 2 ? 1 : 0.65); rect(c, x + Math.cos(a) * r, y + Math.sin(a) * r + p * p * 10, p > 0.7 ? 1 : 2, p > 0.7 ? 1 : 2, i % 3 ? col : "#fff"); } }

  /* ---------- Sân khấu ---------- */
  const $ = (id) => document.getElementById(id);
  const view = $("filmCanvas"), vc = view.getContext("2d"), world = $("world"), cap = $("filmCaption");
  let lo, lc, buf, buf2, ink, ink2, texts = [], css = 1, sized = "";
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), vw = innerWidth, vh = innerHeight;
    if (sized === [vw, vh, dpr].join()) return; // giữ các ô nền đã vẽ sẵn để không bị khựng
    sized = [vw, vh, dpr].join();
    K = Math.max(1, R(Math.min(vw / 190, vh / 300) * dpr));
    view.width = R(vw * dpr); view.height = R(vh * dpr);
    W = Math.ceil(view.width / K); H = Math.ceil(view.height / K); G = R(H * 0.76); css = K / dpr; bg = {};
    lo = canvas(W, H); [buf, buf2, ink, ink2] = [0, 0, 0, 0].map(() => canvas(W, H)); lc = lo.getContext("2d"); lc.imageSmoothingEnabled = false;
  }
  function show() {
    vc.imageSmoothingEnabled = false; vc.drawImage(lo, 0, 0, W * K, H * K);
    for (const s of texts) { vc.font = `${s.size * K}px VT323, monospace`; vc.textAlign = "center"; vc.textBaseline = "middle"; vc.fillStyle = s.col; vc.fillText(s.t, s.x * K, s.y * K, s.max * K); }
    texts = [];
  }
  let said = ["", false];
  function caption(s, top) { said = [s, !!top]; }
  function speak() {
    const [s, top] = said;
    if (cap.textContent === s) return;
    cap.textContent = s; cap.hidden = !s; cap.classList.toggle("top", top);
    cap.classList.remove("pop"); void cap.offsetWidth; cap.classList.add("pop");
  }

  /* ---------- Kiểu chuyển cảnh: cũ nằm ở buf, mới nằm ở lo, p chạy 0 -> 1 ---------- */
  const HEART = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * TAU; return [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
  const blow = (c, img, z, fx, fy) => c.drawImage(img, fx - fx * z, fy - fy * z, W * z, H * z);
  const MOVES = {
    // Máy quay lao vào nhân vật, cận cảnh mở ra từ đúng chỗ người đó đứng.
    zoom(p, x, y) {
      const a = buf2.getContext("2d"), b = buf.getContext("2d"), e = ease(p / 0.8), r = Math.hypot(W, H) * 0.95 * ease((p - 0.28) / 0.72) ** 1.6;
      a.imageSmoothingEnabled = false; a.drawImage(buf, 0, 0); blow(b, buf2, 1 + e * 1.1, x, y);
      if (r > 1) { ell(b, x, y, r + 5, r + 5, "#fff3b0"); ell(b, x, y, r + 3, r + 3, "#ffd23f"); b.globalCompositeOperation = "destination-out"; ell(b, x, y, r, r, "#000"); b.globalCompositeOperation = "source-over"; }
      a.drawImage(lo, 0, 0); blow(lc, buf2, 1 + (1 - ease(p)) * 0.35, W / 2, H * 0.7);
      lc.drawImage(buf, 0, 0);
    },
    // Cảnh mới hiện ra trong trái tim lớn dần.
    heart(p, x, y) {
      const b = buf.getContext("2d"), s = (Math.hypot(W, H) / 13) * p * p * (1.6 - 0.6 * p), at = (k) => HEART.map(([a, q]) => [x + a * k, y + q * k]);
      if (s > 0.2) { poly(b, at(s + 0.7), "#fff"); poly(b, at(s + 0.45), "#ff5c8a"); b.globalCompositeOperation = "destination-out"; poly(b, at(s), "#000"); b.globalCompositeOperation = "source-over"; }
      lc.drawImage(buf, 0, 0);
    },
    // Hàng thông phủ tuyết lướt ngang ống kính, che chỗ nối.
    pine(p) {
      const w = 170, seam = R(mix(W + w / 2, -w / 2, p));
      if (seam > 0) lc.drawImage(buf, 0, 0, seam, H, 0, 0, seam, H);
      lc.drawImage(tile("pines", w, H, (g) => {
        rect(g, w / 2 - 30, 0, 60, H, "#154a37");
        for (let y = H + 30, i = 0; y > -40; y -= 34, i++) { const r = 78 - (i % 2) * 14; poly(g, [[w / 2 - r, y], [w / 2 - 8, y - 78], [w / 2 + 8, y - 78], [w / 2 + r, y]], i % 2 ? "#23744f" : "#1a5c43"); poly(g, [[w / 2 - r, y], [w / 2 - r / 2, y + 5], [w / 2, y], [w / 2 + r / 2, y + 5], [w / 2 + r, y], [w / 2, y - 7]], "#eef6ff"); }
        for (let i = 0; i < 70; i++) rect(g, w / 2 + (hash(i) - 0.5) * 110, hash(i + 8) * H, 4, 4, ["#ffd23f", "#ff5c6c", "#6bd6ff", "#fff"][i % 4]);
      }), seam - w / 2, 0);
    },
  };

  // Chạy danh sách cảnh [thời lượng, hàm vẽ, kiểu chuyển vào, x, y]; cues là tiếng động [giây, tên]; trả về Promise khi xong hoặc bấm bỏ qua.
  let stop = null, frame = null, manual = false;
  let waiting = false, held = 0; // đang chờ bấm "mở tiếng": hai đứa cứ đạp xe tà tà
  const MOVE = 0.95;
  function play(scenes, after, cues = []) {
    if (stop) stop();
    resize();
    document.body.classList.add("filming");
    const total = scenes.reduce((s, x) => s + x[0], 0);
    let t = 0, last = null, raf = 0;
    frame = (at) => {
      let k = 0, u = clamp(at, 0, total - 0.001);
      while (u >= scenes[k][0]) u -= scenes[k++][0];
      const [, draw, move, x, y] = scenes[k], p = move ? u / MOVE : 1;
      if (p < 1) { scenes[k - 1][1](lc, scenes[k - 1][0] + u); buf.getContext("2d").imageSmoothingEnabled = false; buf.getContext("2d").drawImage(lo, 0, 0); texts = []; }
      draw(lc, u);
      if (p < 1) MOVES[move](p, x, y);
      speak();
      show();
    };
    return new Promise((done) => {
      const tick = (now) => {
        const dt = last === null ? 0 : Math.min(0.25, (now - last) / 1000);
        if (waiting) held += dt; else { for (const [at, name] of cues) if (at >= t && at < t + dt) Music.fx(name); t += dt; }
        last = now;
        if (t >= total) return stop(true);
        frame(t); raf = requestAnimationFrame(tick);
      };
      const re = () => { resize(); frame(t); };
      addEventListener("resize", re);
      stop = (finished) => {
        cancelAnimationFrame(raf); removeEventListener("resize", re); stop = null; caption(""); speak();
        document.body.classList.remove("filming"); after(finished); done();
        if (finished) return;
        // Bấm bỏ qua: trang app hiện dần lên trên khung phim cuối cùng.
        document.body.classList.add("melt");
        world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" }).finished.finally(() => document.body.classList.remove("melt"));
      };
      frame(0);
      if (!manual) raf = requestAnimationFrame(tick);
    });
  }
  // Mọi mốc thời gian tính theo ô nhịp của bài nhạc, nên cắt cảnh rơi đúng phách.
  const BAR = Music.BAR, HOOF = Math.PI / (BAR / 4);
  const PULL = BAR * 5, FULL = BAR * 9;
  function go() { waiting = false; document.body.classList.remove("waiting"); }
  $("gateStart").addEventListener("click", () => {
    if (!waiting) return;
    Music.start(16, "soft");
    Music.plan([{ in: PULL, mix: "sleigh" }, { in: FULL, bar: 0, mix: "bright" }, { in: FULL + BAR * 4, mix: "menu" }]);
    go();
  });
  $("filmSkip").addEventListener("click", () => { if (stop) { Music.plan([{ in: 0.1, mix: "menu" }]); stop(false); } });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tờ giấy: cả trang app được xe đạp kéo lật qua ----------
     Trang mời được chép thành nhiều dải dọc nối nhau, mỗi dải nghiêng thêm
     một chút nên cả tờ cong như giấy thật. Mép trái là bản lề. */
  const STRIPS = 10;
  let sheet = null;
  function buildSheet() {
    pose(); backdrop(performance.now() / 1000);
    const w = innerWidth / STRIPS;
    sheet = document.createElement("div");
    sheet.id = "sheet"; sheet.inert = true; sheet.setAttribute("aria-hidden", "true");
    sheet.style.perspective = innerWidth * 2.4 + "px";
    sheet.strips = []; sheet.inks = [];
    let parent = sheet;
    for (let i = 0; i < STRIPS; i++) {
      const strip = document.createElement("div"), front = document.createElement("div"), back = document.createElement("div"), page = document.createElement("div");
      strip.className = "strip3d"; front.className = "front"; back.className = "back"; page.className = "page";
      strip.style.cssText = `left:${i ? w : 0}px;width:${w}px`;
      page.style.cssText = `left:${-i * w}px;width:${innerWidth}px`;
      for (const kid of world.children) page.append(kid.cloneNode(true));
      page.querySelectorAll(".screen.hidden").forEach((e) => e.remove());
      sheet.inks.push(page.querySelector("canvas").getContext("2d"));
      front.append(page, document.createElement("i")); back.append(document.createElement("i"));
      strip.append(front, back); parent.append(strip);
      sheet.strips.push({ strip, lights: strip.querySelectorAll("i") });
      parent = strip;
    }
    document.body.append(sheet); inkSheet();
  }
  // Tuyết và đèn trên tờ giấy vẫn động, nên lúc phẳng ra không bị khựng.
  function inkSheet() { backdrop(performance.now() / 1000); for (const c of sheet.inks) c.drawImage(scene, 0, 0); }
  // Đặt tờ giấy ở mức lật p (0: còn ngoài mép trái, 1: phẳng kín màn hình).
  // Trả về vị trí mép giấy trên canvas để buộc dây.
  function turnSheet(p) {
    const vw = innerWidth, w = vw / STRIPS, d = vw * 2.4, bend = 78 * Math.sin(Math.PI * clamp(p * 0.96 + 0.04)) / STRIPS;
    let a = mix(-118, 0, p), x = 0, z = 0;
    const shadeAt = (deg) => clamp(Math.abs(Math.sin((deg * Math.PI) / 180)) * 0.6).toFixed(3);
    sheet.strips.forEach(({ strip, lights }, i) => {
      const turn = i ? bend : a; if (i) a += bend;
      strip.style.transform = `rotateY(${turn}deg)`;
      const rad = (a * Math.PI) / 180;
      x += w * Math.cos(rad); z -= w * Math.sin(rad);
      // Bóng đổ chuyển dần từ dải này sang dải kế nên không thấy sọc.
      const from = shadeAt(i ? a - bend / 2 : a), to = shadeAt(a + bend / 2);
      lights[0].style.background = `linear-gradient(90deg, rgba(18,8,24,${from}), rgba(18,8,24,${to}))`;
      lights[1].style.background = `linear-gradient(270deg, rgba(70,28,30,${from * 0.75}), rgba(70,28,30,${to * 0.75}))`;
    });
    const k = d / (d - z), cx = vw / 2, cy = innerHeight / 2;
    return [(cx + (x - cx) * k) / css, (cy + (innerHeight * 0.66 - cy) * k) / css];
  }

  function clearWorld() { if (sheet) sheet.remove(); sheet = null; document.documentElement.classList.remove("wait-intro"); window.scrollTo(0, 0); }
  function intro() {
    if (calm) { clearWorld(); return Promise.resolve(); }
    document.documentElement.classList.add("wait-intro");
    // Ngã tư nhà kính -> một thân cây lướt ngang che chỗ chuyển -> phố ngô đồng,
    // trời ngả hoàng hôn rồi tối hẳn, lá vàng thành tuyết, đèn bật dần,
    // rồi xe của anh kéo mép tờ giấy app lật qua, phủ kín màn hình.
    const SPEED = 62, WIPE = BAR * 2.2, WIPED = WIPE + 1.1, DUSK = WIPED - 0.2, DARK = BAR * 7, ROPE = 46;
    let inked = 0;
    const half = (c, x, w, draw) => { if (w <= 0) return; c.save(); c.beginPath(); c.rect(R(x), 0, R(w), H); c.clip(); draw(); c.restore(); };
    const all = (c, t) => {
      if (t > PULL - 0.9 && !sheet) buildSheet();
      if (sheet && ++inked % 3 === 0) inkSheet();
      const d = 0.3 * ease((t - 0.5) / WIPE) + 0.7 * ease((t - DUSK) / (DARK - DUSK));
      const p = clamp((t - PULL) / (FULL - PULL)), turn = 0.45 * p + 0.55 * ease(p);
      const [ex, ey] = sheet ? turnSheet(turn) : [-99, 0];
      const him = Math.max(W * 0.29, ex + ROPE + 20), her = W * 0.72 + (him - W * 0.29);
      const off = SPEED * (t + held), roll = (off + him) / 11;
      const riders = (fit) => dyed(c, d * 0.62, (c) => { bike(c, him, G + 13, roll, "him", HIM, t); bike(c, her, G + 16, roll + 1.3, "her", HER[fit], t + 1); });
      const seam = mix(W + 50, -60, clamp((t - WIPE) / (WIPED - WIPE)));
      half(c, 0, seam, () => { streetC(c, t, off + 120, d); riders(2); });
      half(c, Math.max(0, seam), W - Math.max(0, seam), () => {
        streetA(c, t, off, d);
        if (ex > -90) {
          c.globalAlpha = 0.3; rect(c, 0, 0, Math.max(0, ex + 9), H, INK); c.globalAlpha = 1;
          const n = 22, sag = clamp((him - 20 - ex) / 60) * 5;
          for (let i = 0; i <= n; i++) rect(c, mix(ex - 2, him - 21, i / n), mix(ey, G - 16, i / n) + Math.sin((i / n) * Math.PI) * sag, 3, 3, i % 2 ? "#fff0c4" : "#c98f45");
        }
        riders(0);
      });
      if (t > WIPE && t < WIPED) {
        c.drawImage(tile("trunk", 84, H, (g, w, h) => {
          rect(g, 8, 0, 68, h, "#b7a27a"); rect(g, 8, 0, 14, h, "#d8c79c"); rect(g, 60, 0, 16, h, "#8d7650");
          for (let i = 0; i < 120; i++) ell(g, 14 + hash(i) * 56, hash(i + 0.4) * h, 2 + hash(i + 3) * 6, 3 + hash(i + 6) * 8, ["#8a7450", "#e4d6ac", "#cbb788"][i % 3]);
          for (let i = 0; i < 9; i++) foliage(g, 42, hash(i) * h * 0.35, 40, 26, ["#b8661c", "#d9831d", "#f3a91f", "#ffcb3a", "#ffe27a"], i * 41, 26);
        }), R(seam - 42), 0);
      }
      leaves(c, t + held, R(44 * (1 - ease((d - 0.35) / 0.6) * 0.85)), 44);
      snow(c, t + held, R(80 * ease((d - 0.5) / 0.5)));
      caption(!waiting && t < WIPED + 1.6 ? INTRO_LINE : "");
    };
    waiting = true; held = 0;
    document.body.classList.add("waiting");
    return play([[FULL + 0.06, all]], (finished) => { go(); clearWorld(); if (!finished) enter(); },
      [[0.05, "bell"], [WIPE + 0.1, "whoosh"], [DUSK + 1.6, "shine"], [PULL - 0.7, "bell"], [PULL + 0.1, "paper"], [FULL - 1.6, "paper"], [FULL - 0.02, "shine"]]);
  }

  // swap: đổi trang app phía sau trong lúc phim đang che.
  function noel(dinner, swap) {
    if (calm) { if (swap) swap(); return Promise.resolve(); }
    const from = stageNow(), was = shown, LEAD = BAR * 2;
    resize();
    document.body.classList.add("filming");
    if (swap) swap();
    pose("horse", true);
    const gallop = (t) => t * HOOF, floor = R(H * 0.76);
    const sign = (c, x, name, col) => {
      const w = 92, y = G - 112; rect(c, x - 2, y, 5, 112, "#3a2434"); rect(c, x - w / 2 - 2, y - 2, w + 4, 32, INK); rect(c, x - w / 2, y, w, 28, col); rect(c, x - w / 2 + 3, y + 3, w - 6, 22, "#fff6e0"); rect(c, x - w / 2 - 3, y - 5, w + 6, 4, "#fff");
      texts.push({ t: name, x, y: y + 14, size: 16, col: "#4a1330", max: w - 10 });
    };
    const t0 = performance.now() / 1000;
    // Mốc từng cảnh, dùng cho nhạc và tiếng động.
    const [ride, close, meet, her, dine, end, home] = [3, 2.5, 3.5, 3, 4, 4, 1].reduce((a, n) => [...a, a[a.length - 1] + n * BAR], [LEAD]).slice(0, 7);
    Music.plan([{ in: 0.05, mix: "sleigh" }, { in: ride, bar: 0, mix: "bright" }, { in: end, bar: 12 }, { in: home, mix: "menu" }]);
    const cues = [[0.05, "whoosh"], [ride - 0.9, "rise"], [close, "whoosh"], [meet, "whoosh"], [meet + 2.2, "bell"], [her, "shine"], [dine, "shine"], [end, "whoosh"], [end + 0.45, "boom"], [end + 1.0, "boom"], [end + 2, "boom"], [end + 3, "boom"], [end + 4, "boom"], [home, "shine"]];
    const trot = (a, b) => { for (let x = a; x < b; x += BAR / 8) cues.push([x, "clop"]); };
    trot(ride - 0.6, close); trot(meet + 0.4, meet + 2.2); trot(dine + 0.4, end);
    return play([
      // Phim bắt đầu ngay từ nền trang app: hai đứa chạy đi, máy quay lướt theo, rồi hoàng tử phi vào.
      [LEAD + BAR * 3, (c, t) => {
        const u = ease(t / 1.7), run = 24 + 95 * (t < 1.6 ? (t * t) / 3.2 : t - 0.8), keep = G;
        G = R(mix(from.ground, floor, u));
        night(c, t0 + t, run, false, 1 - ease((t - 0.7) / 1.4));
        if (t < 2.6) dressing(c, t0 + t, { ...from, ground: G }, { slide: (run - 24) * 0.9, lift: u * 34 });
        if (t < 1.6 && was) pair(c, t0 + t, was, spot(), t * t * W * 0.62, true);
        if (t > LEAD - 1) horse(c, mix(-60, W * 0.5, ease((t - LEAD + 1) / 2.4)), G + 16, gallop(t), true, (g) => princeRide(g, -3, t), t);
        snow(c, t0 + t, 60); caption(t > LEAD - 0.4 ? FILM_LINES.ride : ""); G = keep;
      }],
      [BAR * 2.5, (c, t) => { closeUp(c, "prince-look", t, t * 150); snow(c, t * 1.6, 50); caption(FILM_LINES.prince); }, "zoom", W * 0.5, floor - 66],
      [BAR * 3.5, (c, t) => {
        const o = 40; night(c, t, o); castle(c, W - 116 + (W > 300 ? -40 : 0));
        const px = W > 300 ? W - 98 : W - 42, go = ease(t / 2.3), run = t < 2.2;
        princessStand(c, px, G + 14, t, t < 3);
        horse(c, mix(-70, px - 78, go), G + 16, gallop(t), run, (g) => princeRide(g, -3, t), t);
        if (t > 2.3) hearts(c, px - 30, G - 86, t, 6, 34);
        snow(c, t, 60); caption(t > 1.4 ? FILM_LINES.meet : "");
      }, "pine"],
      [BAR * 3, (c, t) => { closeUp(c, "princess", t, 40 + t * 14); snow(c, t, 50); caption(FILM_LINES.princess); }, "zoom", W > 300 ? W - 98 : W - 42, floor - 50],
      [BAR * 4, (c, t) => {
        const o = 120 + t * 80; night(c, t, o);
        sign(c, W * 0.62 + 150 - t * 70, dinner, "#ff5c8a");
        horse(c, W * 0.47, G + 16, gallop(t), true, (g) => { princessRide(g, -14, t); princeRide(g, 5, t); }, t);
        hearts(c, W * 0.4, G - 100, t, 5, 26); snow(c, t, 60); caption(FILM_LINES.dinner(dinner));
      }, "heart", W / 2, H * 0.55],
      [BAR * 4, (c, t) => {
        night(c, t, 30); bigTree(c, W / 2, G + 6, Math.min((G - 78) * 0.95, 250), t);
        firework(c, W * 0.2, H * 0.22, mod(t * 0.7, 1.4), "#ff7db3"); firework(c, W * 0.82, H * 0.3, mod(t * 0.7 + 0.7, 1.4), "#ffd23f"); firework(c, W * 0.5, H * 0.1, mod(t * 0.7 + 1.1, 1.4), "#7be0ff");
        const lean = R(ease(t / 1.4) * 15), y = H - PH + 6;
        c.drawImage(portrait("prince", 1), R(W / 2 - 124 + lean), R(y - 6 + Math.sin(t * 2 + 1)));
        c.drawImage(portrait("princess", 1), R(W / 2 - 16 - lean), R(y + 4 + Math.sin(t * 2)));
        heart(c, W / 2 + 4, y + 2 + R(Math.sin(t * 5) * 2), 3, "#ff2d55"); snow(c, t, 70); caption(FILM_LINES.end, true);
      }, "pine"],
      // Trái tim mở ra đúng nền của trang lịch trình, nên phim và app nối liền nhau.
      [BAR, (c) => { backdrop(performance.now() / 1000); c.drawImage(scene, 0, 0); caption(""); }, "heart", W / 2, H * 0.5],
    ], () => enter(), cues);
  }

  /* ---------- Đêm Noel phía sau app: cây thông và hai đứa đứng trên tuyết ---------- */
  const scene = $("sceneBg");
  let couple = "horse"; // "horse": cưỡi ngựa, "bikes": đạp xe
  let stage = null, before = null, since = -9;
  let shown = null, gone = null, swapped = false; // shown: cặp đang đứng, gone: cặp cũ đang chạy ra khỏi màn hình
  const clock = () => performance.now() / 1000;
  // Mặt đất trượt êm từ vị trí màn cũ sang màn mới.
  function stageNow() {
    const v = ease((clock() - since) / 0.75);
    return { ground: R(mix(before.ground, stage.ground, v)), sky: mix(before.sky, stage.sky, v), couple: stage.couple, aside: mix(before.aside, stage.aside, v) };
  }
  // Đo khoảng trống giữa chữ và các lựa chọn để đặt hai đứa vừa khít, không bị che.
  function pose(name, instant) {
    if (!W) resize();
    const old = stage && stageNow(), glide = name && old && !instant && !calm;
    if (name) couple = name;
    const open = document.querySelector("#world .screen:not(.hidden)"), y = (e, side) => (e.getBoundingClientRect()[side] + scrollY) / css;
    const sky = y(open.querySelector("header"), "bottom"), top = y(open.querySelector(".stand"), "top");
    const roomy = W > 300 || top - sky > 98;
    stage = { ground: R(roomy ? clamp(top - 21, H * 0.36, H * 0.62) : H * 0.55), sky, couple: roomy, aside: roomy && couple === "horse" ? 1 : 0 };
    const next = roomy ? couple : null;
    if (next !== shown || !glide) { swapped = glide; gone = glide ? shown : null; }
    shown = next;
    before = glide ? old : stage; since = glide ? clock() : -9;
  }
  const spot = () => (W > 300 ? W * 0.17 : W / 2); // màn hình rộng: hai đứa đứng bên trái, chữ ở giữa
  // Cây thông lớn và dây đèn trên cùng. slide: trôi sang trái theo máy quay, lift: dây đèn kéo lên.
  function dressing(c, t, s, o = {}) {
    const wide = W > 300, h = clamp(s.ground - s.sky - 16, 70, 170);
    bigTree(c, (wide ? W * 0.85 : mix(W / 2, W * 0.84, s.aside)) - (o.slide || 0), s.ground + (wide ? 6 : 4), h, t);
    if ((o.lift || 0) < 30) for (let r = 0; r < 2; r++) for (let x = 0; x < W; x += 9) {
      const y = 3 + r * 7 + Math.abs(Math.sin(((x + r * 40) / 88) * Math.PI)) * 9 - (o.lift || 0);
      rect(c, x, y, 9, 1, "#120d28"); const i = R(x / 9) + r, on = Math.sin(t * 4 + i * 1.9) > -0.3;
      rect(c, x + 3, y + 1, 3, 4, on ? ["#ffd23f", "#ff4d5e", "#6be08a", "#7be0ff"][i % 4] : "#4a3a5c");
    }
  }
  function pair(c, t, kind, x, dx, run) {
    if (kind === "horse") {
      horse(c, x - 4 + dx, G + 14, run ? t * HOOF : 0, run, (g) => { princessRide(g, -14, t); princeRide(g, 5, t); }, t);
      if (!run) hearts(c, x - 6 + dx, G - 98, t * 0.6, 4, 24);
    } else {
      const roll = 0.4 + dx / 11;
      bike(c, x - 36 + dx, G + 12, roll, "him", HIM, t); bike(c, x + 38 + dx, G + 15, roll, "her", HER[2], t + 1);
      if (!run) hearts(c, x + dx, G - 86, t * 0.6, 4, 26);
    }
  }
  function backdrop(t) {
    if (scene.width !== W || scene.height !== H) { scene.width = W; scene.height = H; }
    scene.style.width = W * css + "px"; scene.style.height = H * css + "px";
    const c = scene.getContext("2d"), keep = G, s = stageNow(), age = clock() - since;
    G = s.ground;
    // Cưỡi ngựa thì cây đứng lệch sang bên để không lộ gốc giữa chân ngựa.
    night(c, t, 24, false, true); dressing(c, t, s);
    if (age > 1.4) { gone = null; swapped = false; }
    if (gone && age < 0.8) pair(c, t, gone, spot(), (age / 0.8) ** 2 * (W * 0.5 + 120), true);
    const inn = swapped ? 1 - Math.pow(1 - clamp((age - 0.3) / 1), 3) : 1;
    if (shown) pair(c, t, shown, spot(), R((inn - 1) * (W * 0.5 + 130)), inn < 0.97);
    snow(c, t, W > 300 ? 120 : 60);
    G = keep;
  }
  // Chữ và nút của màn đang mở trồi lên lần lượt.
  function enter() {
    const el = document.querySelector("#world .screen:not(.hidden)");
    el.classList.remove("enter", "leave"); void el.offsetWidth; el.classList.add("enter");
  }
  function ambient() {
    pose();
    let last = 0;
    const draw = () => {
      if (document.hidden || document.body.classList.contains("filming")) return;
      backdrop(calm ? 1 : clock());
    };
    // Bình thường 30 hình/giây cho đỡ tốn pin, lúc đang chuyển màn thì 60.
    const loop = (now) => { if (now - last > (clock() - since < 1.5 ? 10 : 30)) { last = now; draw(); } requestAnimationFrame(loop); };
    if (!W) resize();
    addEventListener("resize", () => { if (!stop) resize(); pose(); draw(); });
    if (document.fonts) document.fonts.ready.then(() => { pose(); draw(); });
    draw(); if (!calm) requestAnimationFrame(loop);
  }

  return {
    intro, noel, ambient, pose, enter, calm,
    // Dùng khi chạy thử: vẽ đúng một khoảnh khắc.
    test: { manual: () => { manual = true; }, at: (t) => frame(t) },
  };
})();
