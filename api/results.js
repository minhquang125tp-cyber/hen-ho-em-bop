const { loadPlays, clearPlays } = require("./_store");

module.exports = async (req, res) => {
  if (req.method !== "GET" && req.method !== "DELETE") return res.status(405).json({ error: "Method not allowed" });

  // Chưa đặt RESULTS_SECRET thì khoá luôn, không để ai cũng xem được.
  const secret = process.env.RESULTS_SECRET;
  if (!secret) return res.status(503).json({ error: "RESULTS_SECRET is not set" });
  if (req.headers["x-results-key"] !== encodeURIComponent(secret)) return res.status(401).json({ error: "Unauthorized" });

  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "DELETE") {
      await clearPlays();
      return res.status(200).json({ submissions: [] });
    }
    const plays = await loadPlays();
    res.status(200).json({ submissions: plays.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1)) });
  } catch (err) {
    console.error("results:", err.message);
    res.status(500).json({ error: "Failed to load" });
  }
};
