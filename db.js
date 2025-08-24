import sqlite3pkg from 'sqlite3';
const sqlite3 = sqlite3pkg.verbose();

// Creates (or opens) ./trends.db in your project folder
const db = new sqlite3.Database('./trends.db');

// Some safe perf pragmas for local dev
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
`);

// Create tables if they don't exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,             -- reddit post id (e.g., "abc123")
      subreddit TEXT NOT NULL,
      title TEXT NOT NULL,
      first_seen_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id TEXT NOT NULL,
      ups INTEGER NOT NULL,
      snapshot_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(post_id) REFERENCES posts(id)
    )
  `);

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_snapshots_post_time
    ON snapshots(post_id, snapshot_at)
  `);
});

// Insert a batch from the scraper (idempotent for posts)
export async function insertBatch(trends) {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      const insertPost = db.prepare(`
        INSERT OR IGNORE INTO posts (id, subreddit, title)
        VALUES (?, ?, ?)
      `);

      const insertSnap = db.prepare(`
        INSERT INTO snapshots (post_id, ups)
        VALUES (?, ?)
      `);

      for (const t of trends) {
        insertPost.run(t.postId, t.subreddit, t.title);
        insertSnap.run(t.postId, t.ups);
      }

      insertPost.finalize();
      insertSnap.finalize(err => {
        if (err) return reject(err);
        resolve();
      });
    });
  });
}

// Read: latest N snapshots (join to get titles/subreddits)
export function getLatestSnapshots(limit = 20) {
  return new Promise((resolve, reject) => {
    db.all(
      `
      SELECT p.subreddit, p.title, s.ups, s.snapshot_at
      FROM snapshots s
      JOIN posts p ON p.id = s.post_id
      ORDER BY s.snapshot_at DESC
      LIMIT ?
      `,
      [limit],
      (err, rows) => (err ? reject(err) : resolve(rows))
    );
  });
}

export { db };
