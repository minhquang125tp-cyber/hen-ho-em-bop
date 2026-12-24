const { put, get, list, del } = require("@vercel/blob");

// Mỗi lượt chơi là một file plays/<id>.json trong kho Vercel Blob riêng tư.
const FOLDER = "plays/";
const NEWEST = 60;

async function allFiles() {
  const files = [];
  let cursor;
  do {
    const page = await list({ prefix: FOLDER, cursor, limit: 1000 });
    files.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return files;
}

async function savePlay(record) {
  await put(`${FOLDER}${record.id}.json`, JSON.stringify(record), {
    access: "private",
    allowOverwrite: true,
    contentType: "application/json",
  });
}

async function loadPlays() {
  const newest = (await allFiles()).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)).slice(0, NEWEST);
  const plays = await Promise.all(
    newest.map(async (f) => {
      const file = await get(f.pathname, { access: "private", useCache: false });
      return file && file.stream ? new Response(file.stream).json() : null;
    })
  );
  return plays.filter(Boolean);
}

async function clearPlays() {
  const files = await allFiles();
  if (files.length) await del(files.map((f) => f.url));
}

module.exports = { savePlay, loadPlays, clearPlays };
