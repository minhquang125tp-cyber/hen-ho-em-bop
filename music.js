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
  // Bè phụ: nốt hợp âm ngay dưới giai điệu, cho tiếng đầy hơn.
  for (const [at, note, len, kind] of events.slice()) if (kind === "lead" && len >= 1) {
    const root = STEP[CHORDS[Math.floor(at / 4)]];
    for (let n = note - 3; n > note - 10; n--) if ([0, 4, 7].includes((n - root + 120) % 12)) { events.push([at, n, len, "harm"]); break; }
  }
  events.sort((a, b) => a[0] - b[0]);

  const SOUND = { lead: ["square", 0.1], harm: ["square", 0.035], bass: ["triangle", 0.26], chime: ["triangle", 0.09] };
  // Mỗi cảnh một bản phối: độ lớn từng bè và độ sáng của tiếng (cut).
  const MIX = {
    soft: { lead: 0.75, harm: 0, bass: 0, chime: 1, bells: 0, cut: 1700 },      // đạp xe ban ngày
    sleigh: { lead: 0.85, harm: 0.6, bass: 0.7, chime: 1, bells: 0.8, cut: 2800 }, // trời tối, chuông xe trượt tuyết
    bright: { lead: 1, harm: 1, bass: 1, chime: 0.9, bells: 1, cut: 9000 },     // cao trào
    menu: { lead: 0.42, harm: 0.4, bass: 0.5, chime: 0.9, bells: 0.3, cut: 1300 }, // nền nhẹ lúc chọn quán
  };
  function makeNoise(ctx) {
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  // Dàn loa: từng bè -> bộ lọc -> chút vang -> chặn tiếng quá lớn.
  function makeRig(ctx, mix) {
    const out = ctx.createDynamicsCompressor(), vol = ctx.createGain(), tone = ctx.createBiquadFilter(), echo = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain(), bus = {};
    out.threshold.value = -14; out.ratio.value = 5; vol.gain.value = 1.45; out.connect(vol).connect(ctx.destination);
    tone.type = "lowpass"; tone.frequency.value = MIX[mix].cut; tone.connect(out);
    echo.delayTime.value = (60 / BPM) * 0.75; back.gain.value = 0.3; wet.gain.value = 0.22;
    tone.connect(echo); echo.connect(back).connect(echo); echo.connect(wet).connect(out);
    for (const k of ["lead", "harm", "bass", "chime", "bells"]) { bus[k] = ctx.createGain(); bus[k].gain.value = MIX[mix][k]; bus[k].connect(k === "bells" ? out : tone); }
    return { ctx, out, tone, bus, noise: makeNoise(ctx) };
  }
  function remix(rig, mix, at) {
    const m = MIX[mix];
    for (const k in rig.bus) rig.bus[k].gain.setTargetAtTime(m[k], at, 0.18);
    rig.tone.frequency.setTargetAtTime(m.cut, at, 0.18);
  }
  function hit(rig, at, [, note, len, kind]) {
    const { ctx, bus } = rig, gain = ctx.createGain();
    gain.connect(bus[kind]);
    if (kind === "bells") return hiss(rig, gain, at, 0.07, "highpass", 7500, 7500, 0.09 * len);
    const osc = ctx.createOscillator(), [type, loud] = SOUND[kind], end = at + ((len * 60) / BPM) * 0.92;
    osc.type = type; osc.frequency.value = freq(note);
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(loud, at + 0.008);
    gain.gain.setTargetAtTime(loud * 0.55, at + 0.03, 0.12); gain.gain.setTargetAtTime(0, end - 0.03, 0.015);
    osc.connect(gain); osc.start(at); osc.stop(end + 0.08);
  }
  function hiss(rig, gain, at, len, type, f0, f1, loud, swell) {
    const src = rig.ctx.createBufferSource(), pass = rig.ctx.createBiquadFilter();
    src.buffer = rig.noise; pass.type = type; pass.frequency.setValueAtTime(f0, at); pass.frequency.exponentialRampToValueAtTime(f1, at + len);
    gain.gain.setValueAtTime(swell ? 0.0008 : loud, at); if (swell) gain.gain.exponentialRampToValueAtTime(loud, at + len * swell);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + len);
    src.connect(pass).connect(gain); src.start(at, Math.random() * 0.2); src.stop(at + len + 0.02);
  }
  function beep(rig, at, hz, len, loud, type = "triangle", to = hz) {
    const osc = rig.ctx.createOscillator(), gain = rig.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(hz, at); osc.frequency.exponentialRampToValueAtTime(to, at + len);
    gain.gain.setValueAtTime(0.0008, at); gain.gain.exponentialRampToValueAtTime(loud, at + 0.006); gain.gain.exponentialRampToValueAtTime(0.0008, at + len);
    osc.connect(gain).connect(rig.out); osc.start(at); osc.stop(at + len + 0.02);
  }
  // Tiếng động theo hình.
  const FX = {
    whoosh: (r, t) => { const g = r.ctx.createGain(); g.connect(r.out); hiss(r, g, t, 0.9, "bandpass", 350, 2200, 0.3, 0.5); },
    paper: (r, t) => { for (let i = 0; i < 4; i++) { const g = r.ctx.createGain(); g.connect(r.out); hiss(r, g, t + i * 0.17, 0.26, "bandpass", 1500 + i * 500, 3800, 0.13, 0.4); } },
    bell: (r, t) => { for (const d of [0, 0.09, 0.3, 0.39]) { beep(r, t + d, 2093, 0.35, 0.07); beep(r, t + d, 3136, 0.25, 0.035); } },
    clop: (r, t) => { beep(r, t, 620, 0.05, 0.09, "triangle", 260); },
    pop: (r, t) => { beep(r, t, 420, 0.09, 0.16, "triangle", 880); },
    shine: (r, t) => { [72, 76, 79, 84, 88, 91].forEach((n, i) => beep(r, t + i * 0.055, freq(n + 12), 0.4, 0.05)); },
    rise: (r, t) => { for (let i = 0; i < 12; i++) beep(r, t + i * 0.07, freq([67, 71, 74, 77][i % 4] + 12 * Math.floor(i / 4)), 0.16, 0.02 + i * 0.004); },
    boom: (r, t) => { beep(r, t, 150, 0.35, 0.22, "sine", 45); const g = r.ctx.createGain(); g.connect(r.out); hiss(r, g, t + 0.03, 0.6, "highpass", 2500, 5000, 0.06); },
  };

  let ctx = null, rig, index = 0, origin = 0, muted = false, jumps = [];
  const button = document.getElementById("soundToggle");
  const firstOf = (bar) => events.findIndex((e) => e[0] >= bar * 4);
  function pump() {
    if (!ctx || ctx.state !== "running") return;
    const until = ctx.currentTime + 0.45;
    for (;;) {
      const e = events[index % events.length], loop = Math.floor(index / events.length);
      let at = origin + ((loop * LENGTH + e[0]) * 60) / BPM;
      // Tới mốc hẹn thì nhạc nhảy sang ô nhịp mới, khớp với lúc cắt cảnh.
      if (jumps.length && at >= jumps[0].at - 0.02) {
        if (jumps[0].at > until) return;
        const j = jumps.shift(); index = firstOf(j.bar); origin = j.at - (j.bar * 240) / BPM;
        continue;
      }
      if (at > until) return;
      if (at >= ctx.currentTime) hit(rig, at, e);
      index++;
    }
  }
  // Phải gọi từ một cú bấm.
  function start(bar = 0, mix = "menu") {
    if (ctx) { if (!muted) ctx.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx(); rig = makeRig(ctx, mix);
    index = firstOf(bar); origin = ctx.currentTime + 0.06 - (bar * 240) / BPM;
    ctx.resume(); pump(); setInterval(pump, 100);
    button.hidden = false;
  }
  // Hẹn trước: [{ in: giây, bar: ô nhịp muốn nhảy tới, mix: bản phối }]. Lịch cũ bị thay.
  function plan(list) {
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const p of [...Object.values(rig.bus).map((b) => b.gain), rig.tone.frequency]) { const v = p.value; p.cancelScheduledValues(now); p.setValueAtTime(v, now); }
    for (const s of list) if (s.mix) remix(rig, s.mix, now + s.in);
    jumps = list.filter((s) => s.bar !== undefined).map((s) => ({ at: now + s.in, bar: s.bar }));
  }
  function fx(name) { if (ctx && ctx.state === "running") FX[name](rig, ctx.currentTime + 0.01); }
  button.addEventListener("click", () => {
    muted = !muted;
    if (muted) ctx.suspend(); else ctx.resume();
    button.setAttribute("aria-pressed", String(muted));
    button.setAttribute("aria-label", muted ? "Bật nhạc" : "Tắt nhạc");
  });
  document.addEventListener("visibilitychange", () => { if (ctx) { if (document.hidden) ctx.suspend(); else if (!muted) ctx.resume(); } });

  return { start, plan, fx, BAR: 240 / BPM, state: () => ctx && ctx.state, test: { events, LENGTH, BPM, CHORDS, FX, hit, makeRig, remix, firstOf } };
})();
