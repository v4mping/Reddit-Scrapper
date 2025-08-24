// server.js (ESM)
import express from 'express';
import cron from 'node-cron';
import path from 'path';
import { fileURLToPath } from 'url';

import { getTrendingReddit } from './scraper.js';
import { insertBatch, db } from './db.js';

console.log("Booting server.js...");

// __dirname shim for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Express app ---
const app = express();
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// Helper: latest snapshot per post (no window functions)
function getLatestSnapshotsPerPost(limit = 50) {
  return new Promise((resolve, reject) => {
    // Subquery finds latest snapshot_at per post_id, then join back to get ups/title/subreddit
    const sql = `
      SELECT p.subreddit, p.title, s.ups, s.snapshot_at
      FROM snapshots s
      JOIN (
        SELECT post_id, MAX(snapshot_at) AS max_ts
        FROM snapshots
        GROUP BY post_id
      ) latest ON latest.post_id = s.post_id AND latest.max_ts = s.snapshot_at
      JOIN posts p ON p.id = s.post_id
      ORDER BY s.ups DESC, s.snapshot_at DESC
      LIMIT ?
    `;
    db.all(sql, [limit], (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

// API: trending posts right now
app.get('/api/trending', async (req, res) => {
  try {
    const limit = Number(req.query.limit ?? 50);
    const rows = await getLatestSnapshotsPerPost(limit);
    res.json(rows);
  } catch (e) {
    console.error('GET /api/trending error:', e);
    res.status(500).json({ error: 'server_error' });
  }
});

// --- Cron job (every 5 minutes) ---
let scraping = false;
cron.schedule('*/5 * * * *', async () => {
  if (scraping) {
    console.log('[cron] previous run still in progress, skipping...');
    return;
  }
  scraping = true;
  const started = Date.now();
  try {
    console.log('[cron] fetching Reddit trending...');
    const trends = await getTrendingReddit(20);
    await insertBatch(trends);
    console.log(`[cron] inserted ${trends.length} snapshots in ${Date.now() - started}ms`);
  } catch (e) {
    console.error('[cron] error:', e);
  } finally {
    scraping = false;
  }
});

// Graceful shutdown (helps during dev)
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  db.close(() => {
    console.log('DB closed.');
    process.exit(0);
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server on http://localhost:${PORT}`);
});

// Kick off an initial scrape on startup so /api/trending has data right away
(async () => {
  try {
    console.log('[startup] doing initial scrape...');
    const trends = await getTrendingReddit(20);
    await insertBatch(trends);
    console.log(`[startup] inserted ${trends.length} snapshots`);
  } catch (e) {
    console.error('[startup] initial scrape failed:', e);
  }
})();

