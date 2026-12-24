const { withRedis, PLAYS, LEGACY } = require("./_store");

module.exports = async (req, res) => {
  if (req.method !== "GET" && req.method !== "DELETE") return res.status(405).json({ error: "Method not allowed" });

  // Chưa đặt RESULTS_SECRET thì khoá luôn, không để ai cũng xem được.
  const secret = process.env.RESULTS_SECRET;
  if (!secret) return res.status(503).json({ error: "RESULTS_SECRET is not set" });
  if (req.headers["x-results-key"] !== encodeURIComponent(secret)) return res.status(401).json({ error: "Unauthorized" });

  res.setHeader("Cache-Control", "no-store");
  try {
    const submissions = await withRedis(async (c) => {
      if (req.method === "DELETE") {
        await c.del([PLAYS, LEGACY]);
        return [];
      }
      const plays = Object.values(await c.hGetAll(PLAYS)).map((s) => JSON.parse(s));
      const old = (await c.lRange(LEGACY, 0, -1)).map((s) => ({ stage: "done", ...JSON.parse(s) }));
      return [...plays, ...old].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
    });
    res.status(200).json({ submissions });
  } catch (err) {
    console.error("results:", err.message);
    res.status(500).json({ error: "Failed to load" });
  }
};
