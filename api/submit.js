const { savePlay } = require("./_store");

const STAGES = ["started", "quiz", "restaurant", "done"];

const text = (v) => (typeof v === "string" && v ? v.slice(0, 80) : null);
const place = (p) => (p && text(p.name) ? { name: text(p.name), tag: text(p.tag) } : null);
const count = (n) => Math.min(Math.max(Math.floor(Number(n)) || 0, 0), 9999);

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const b = req.body || {};
  if (typeof b.id !== "string" || !/^[\w-]{8,64}$/.test(b.id)) return res.status(400).json({ error: "Bad id" });

  const now = new Date().toISOString();
  const started = new Date(b.startedAt);
  const record = {
    id: b.id,
    version: count(b.version),
    startedAt: isNaN(started) ? now : started.toISOString(),
    timestamp: now,
    stage: STAGES.includes(b.stage) ? b.stage : "started",
    food: text(b.food),
    vibe: text(b.vibe),
    round2Answer: text(b.round2Answer),
    restaurant: place(b.restaurant),
    round2Place: place(b.round2Place),
    refusals: { busy: count(b.refusals?.busy), later: count(b.refusals?.later), home: count(b.refusals?.home) },
  };

  try {
    await savePlay(record);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("submit:", err.message);
    res.status(500).json({ error: "Failed to save" });
  }
};
