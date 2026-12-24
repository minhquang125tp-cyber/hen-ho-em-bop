/* ============================================================
   NHẠC NỀN 8-BIT: "Jingle Bells" (James Lord Pierpont, 1857,
   đã hết bản quyền). Máy tự gảy bằng Web Audio, không cần file nhạc.
   Trình duyệt chỉ cho phát sau khi người xem bấm vào trang.
   ============================================================ */
const Music = (() => {
  const BPM = 184;
  // "nốt:số phách", G3 là sol trầm, G4 là sol cao.
  const CHORUS = `E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2
    E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4`;
  const VERSE = `G3:1 E4:1 D4:1 C4:1 G3:4 G3:1 E4:1 D4:1 C4:1 A3:4 A3:1 F4:1 E4:1 D4:1 B3:4 G4:1 G4:1 F4:1 D4:1 E4:4
    G3:1 E4:1 D4:1 C4:1 G3:4 G3:1 E4:1 D4:1 C4:1 A3:4 A3:1 F4:1 E4:1 D4:1 G4:1 G4:1 G4:1 G4:1 A4:1 G4:1 F4:1 D4:1 C4:2 G4:2`;
  const CHORDS = "C C C C F C D G C C C C F C G C  C C C F F G G C C C C F F G G C".split(/\s+/);
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = (n) => 440 * 2 ** ((n - 69) / 12);
  const midi = (s) => 12 * (+s[1] + 1) + STEP[s[0]];

  // Trải cả bài thành danh sách [phách, nốt, độ dài, loại tiếng].
  const events = [];
  let beat = 0;
  for (const token of `${CHORUS} ${VERSE}`.trim().split(/\s+/)) {
    const [name, len] = token.split(":");
    events.push([beat, midi(name) + 12, +len, "lead"]);
    beat += +len;
  }
  const LENGTH = beat;
  CHORDS.forEach((name, bar) => {
    const root = 36 + STEP[name], third = 4;
    [0, 7, 0, 7].forEach((up, i) => events.push([bar * 4 + i, root + up, 0.8, "bass"]));
    [12, 12 + third, 19, 12 + third].forEach((up, i) => events.push([bar * 4 + i + 0.5, root + 12 + up, 0.4, "chime"]));
    for (let i = 0; i < 8; i++) events.push([bar * 4 + i / 2, 0, i % 2 ? 0.4 : 1, "bells"]);
  });
  events.sort((a, b) => a[0] - b[0]);

  const SOUND = { lead: ["square", 0.11], bass: ["triangle", 0.26], chime: ["square", 0.028] };
  function hit(ctx, out, noise, at, [, note, len, kind]) {
    const gain = ctx.createGain();
    gain.connect(out);
    if (kind === "bells") {
      const src = ctx.createBufferSource(), high = ctx.createBiquadFilter();
      src.buffer = noise; high.type = "highpass"; high.frequency.value = 7500;
      gain.gain.setValueAtTime(0.09 * len, at); gain.gain.exponentialRampToValueAtTime(0.0008, at + 0.07);
      src.connect(high).connect(gain); src.start(at); src.stop(at + 0.08);
      return;
    }
    const osc = ctx.createOscillator(), [type, loud] = SOUND[kind], end = at + (len * 60) / BPM * 0.92;
    osc.type = type; osc.frequency.value = freq(note);
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(loud, at + 0.008);
    gain.gain.setTargetAtTime(loud * 0.55, at + 0.03, 0.12); gain.gain.setTargetAtTime(0, end - 0.03, 0.015);
    osc.connect(gain); osc.start(at); osc.stop(end + 0.08);
  }
  function makeNoise(ctx) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  let ctx = null, master, noise, index = 0, origin = 0, muted = false;
  const button = document.getElementById("soundToggle");
  function pump() {
    if (!ctx || ctx.state !== "running") return;
    const until = ctx.currentTime + 0.5;
    for (;;) {
      const e = events[index % events.length], loop = Math.floor(index / events.length);
      const at = origin + ((loop * LENGTH + e[0]) * 60) / BPM;
      if (at > until) return;
      if (at >= ctx.currentTime) hit(ctx, master, noise, at, e);
      index++;
    }
  }
  // Phải gọi từ một cú bấm.
  function start() {
    if (ctx) { if (!muted) ctx.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    noise = makeNoise(ctx); origin = ctx.currentTime + 0.12;
    ctx.resume(); pump(); setInterval(pump, 120);
    button.hidden = false;
  }
  button.addEventListener("click", () => {
    muted = !muted;
    if (muted) ctx.suspend(); else ctx.resume();
    button.setAttribute("aria-pressed", String(muted));
    button.setAttribute("aria-label", muted ? "Bật nhạc" : "Tắt nhạc");
  });
  document.addEventListener("visibilitychange", () => { if (ctx) { if (document.hidden) ctx.suspend(); else if (!muted) ctx.resume(); } });

  return { start, state: () => ctx && ctx.state, test: { events, LENGTH, BPM, CHORDS, hit, makeNoise } };
})();
