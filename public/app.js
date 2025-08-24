const API = '/api/trending';
const listEl = document.getElementById('list');
const sortSelect = document.getElementById('sortSelect');
const refreshBtn = document.getElementById('refreshBtn');
const lastUpdatedEl = document.getElementById('lastUpdated');

let cache = []; // keep latest payload in memory

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString();
}

function render() {
  listEl.innerHTML = '';

  // Copy before sorting to avoid mutating the cache directly
  const data = [...cache];

  const sortMode = sortSelect.value;
  if (sortMode === 'ups') {
    data.sort((a, b) => (b.ups ?? 0) - (a.ups ?? 0));
  } else {
    // newest first
    data.sort((a, b) => new Date(b.snapshot_at) - new Date(a.snapshot_at));
  }

  for (const row of data) {
    const card = document.createElement('div');
    card.className = 'p-4 rounded-xl bg-slate-800 border border-slate-700';

    card.innerHTML = `
      <div class="text-sm text-slate-400">r/${row.subreddit}</div>
      <div class="mt-1 font-medium">${row.title}</div>
      <div class="mt-2 flex items-center gap-3 text-sm">
        <span class="px-2 py-0.5 rounded bg-emerald-700/30 border border-emerald-600/30">⬆ ${row.ups ?? 0} upvotes</span>
        <span class="text-slate-400">as of ${formatTime(row.snapshot_at)}</span>
      </div>
    `;
    listEl.appendChild(card);
  }
}

async function fetchTrending() {
  const url = `${API}?limit=50&_=${Date.now()}`; // cache-buster
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch trending');
  cache = await res.json();
  lastUpdatedEl.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
  render();
}

// wire UI
refreshBtn.addEventListener('click', fetchTrending);
sortSelect.addEventListener('change', render);

// initial load + auto-refresh
fetchTrending().catch(err => {
  console.error(err);
  listEl.innerHTML = `<div class="text-red-400">Failed to load data. Check the server console.</div>`;
});
setInterval(fetchTrending, 60_000);
