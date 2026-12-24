const { createClient } = require("redis");

const PLAYS = "plays"; // hash: id lượt chơi -> JSON
const LEGACY = "submissions"; // danh sách của bản cũ, vẫn đọc được

async function withRedis(fn) {
  const url = process.env.REDIS_URL || process.env.hen_ho_em_bop_REDIS_URL;
  if (!url) throw new Error("Missing Redis URL");
  const client = createClient({ url, socket: { connectTimeout: 5000, reconnectStrategy: false } });
  client.on("error", (e) => console.error("redis:", e.message));
  try {
    await client.connect();
    return await fn(client);
  } finally {
    if (client.isOpen) await client.disconnect().catch(() => {});
  }
}

module.exports = { withRedis, PLAYS, LEGACY };
