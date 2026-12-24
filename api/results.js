const { loadPlays } = require("./_store");

// Trang kết quả mở công khai theo ý chủ app: ai có link cũng xem được, nhưng không xoá được.
module.exports = async (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const plays = await loadPlays();
    // Giữ bản tạm 10 giây để nhiều người mở cùng lúc không ăn hết hạn mức miễn phí.
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=10");
    res.status(200).json({
      submissions: plays.map(({ id, version, ...rest }) => rest).sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1)),
    });
  } catch (err) {
    console.error("results:", err.message);
    res.status(500).json({ error: "Failed to load" });
  }
};
