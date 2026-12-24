const { withRedis } = require("./_store");

// Vercel Cron gọi mỗi ngày (xem vercel.json): kho Redis miễn phí bị xoá nếu lâu không có lệnh nào.
module.exports = async (req, res) => {
  try {
    await withRedis((c) => c.set("keepalive", new Date().toISOString()));
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("keepalive:", err.message);
    res.status(500).json({ error: "Storage unavailable" });
  }
};
