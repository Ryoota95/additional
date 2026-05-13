import { useState, useEffect } from "react";

const API = "http://localhost:8080";

export default function Stats() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);

  async function loadStats() {
    setLoading(true);
    setError(false);
    try {
      const res  = await fetch(`${API}/stats`);
      const json = await res.json();
      setData(json || []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadStats(); }, []);

  const maxHits = data.length ? Math.max(...data.map(d => d.hits)) : 0;

  function badgeClass(hits) {
    if (hits >= 50 || (maxHits > 0 && hits === maxHits && hits > 5)) return "hot";
    if (hits >= 10) return "warm";
    return "";
  }

  return (
    <div>
      <div className="stats-header">
        <span className="stats-title">Hit Counter</span>
        <button className="refresh-btn" onClick={loadStats}>↺ Refresh</button>
      </div>

      {loading && (
        <div className="stats-empty">Loading...</div>
      )}

      {!loading && error && (
        <div className="stats-empty">Gagal load data. Coba refresh.</div>
      )}

      {!loading && !error && data.length === 0 && (
        <div className="stats-empty">Belum ada link yang dibuat.</div>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="stats-table">
          <div className="stats-table-header">
            <span>Code</span>
            <span>Original URL</span>
            <span>Hits</span>
            <span>Dibuat</span>
          </div>
          {data.map(item => {
            const shortURL = `http://localhost:8080/r/${item.code}`;
            const original = item.original_url.length > 45
              ? item.original_url.slice(0, 45) + "…"
              : item.original_url;
            return (
              <div className="stats-row" key={item.code}>
                <div className="stats-cell code">
                  <a href={shortURL} target="_blank" rel="noopener noreferrer">{item.code}</a>
                </div>
                <div className="stats-cell url" title={item.original_url}>{original}</div>
                <div className="stats-cell hits">
                  <span className={`hits-badge ${badgeClass(item.hits)}`}>{item.hits}</span>
                </div>
                <div className="stats-cell date">{item.created_at}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
