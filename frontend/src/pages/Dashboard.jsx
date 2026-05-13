import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeaders, removeToken, getToken } from "../utils/auth";

// ── Shortener Tab ──────────────────────────────────────────────
function Shortener() {
  const [url, setUrl]         = useState("");
  const [alias, setAlias]     = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [copied, setCopied]   = useState(false);

  async function shorten() {
    setError("");
    if (!url.trim()) { setError("URL tidak boleh kosong"); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/shorten`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ url: url.trim(), alias: alias.trim() }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setResult(data);
    } catch {
      setError("Koneksi gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function copyURL() {
    if (!result) return;
    navigator.clipboard.writeText(result.short_url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-header-num">#01</span>
        <span className="card-header-title">Input URL</span>
        <span className="card-header-title right">Soro Soro Jikanda</span>
      </div>
      <div className="card-body">
        <p className="section-label">URL Asli</p>
        <div className="input-row">
          <input
            className="url-input"
            type="url"
            placeholder="https://contoh.com/link-super-panjang..."
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === "Enter" && shorten()}
            autoComplete="off"
            spellCheck="false"
          />
        </div>

        <p className="section-label" style={{ marginTop: "1rem" }}>
          Custom Alias <span style={{ fontWeight: 400, opacity: 0.5 }}>(opsional)</span>
        </p>
        <div className="alias-row">
          <span className="alias-prefix">pendek.in/r/</span>
          <input
            className="alias-input"
            type="text"
            placeholder="nama-kustom-kamu"
            value={alias}
            onChange={e => setAlias(e.target.value)}
            onKeyDown={e => e.key === "Enter" && shorten()}
            autoComplete="off"
            spellCheck="false"
            maxLength={30}
          />
        </div>
        <p className="alias-hint">Huruf, angka, dan tanda hubung (-). 3–30 karakter. Kosongkan untuk auto-generate.</p>

        {error && <p className="error-msg">{error}</p>}

        <div className="submit-row">
          <button className="submit-btn" onClick={shorten} disabled={loading}>
            {loading ? <span className="spinner" /> : "GO →"}
          </button>
        </div>

        {result && (
          <div className="result">
            <hr className="result-divider" />
            <p className="section-label">Short URL</p>
            <div className="short-url-row">
              <div className="short-url-accent" />
              <a className="short-url-text" href={result.short_url} target="_blank" rel="noopener noreferrer">
                {result.short_url}
              </a>
              <button className={`copy-btn${copied ? " copied" : ""}`} onClick={copyURL}>
                {copied ? "COPIED!" : "COPY"}
              </button>
            </div>

            <p className="section-label">QR Code</p>
            <div className="qr-row">
              <div className="qr-box">
                <img
                  className="qr-img"
                  src={`${API}/qr/${result.code}?token=${getToken()}`}
                  alt="QR Code"
                  // QR endpoint butuh auth, kirim token via query param
                  onError={e => e.target.style.display = "none"}
                />
              </div>
              <div className="qr-meta">
                <p>Scan dengan kamera HP untuk langsung buka link. QR valid selama link aktif.</p>
                <a className="download-btn" href={`${API}/qr/${result.code}?token=${getToken()}`} download="qrcode.png">
                  ↓ Download QR
                </a>
              </div>
            </div>

            <div className="status-row">
              <span className="tag active">● ACTIVE</span>
              <span className="tag code">CODE: {result.code}</span>
              <span className="tag expires">EXPIRES: NEVER</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Stats Tab ──────────────────────────────────────────────────
function Stats() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);

  async function loadStats() {
    setLoading(true);
    setError(false);
    try {
      const res  = await fetch(`${API}/stats`, { headers: authHeaders() });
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

      {loading && <div className="stats-empty">Loading...</div>}
      {!loading && error && <div className="stats-empty">Gagal load data. Coba refresh.</div>}
      {!loading && !error && data.length === 0 && <div className="stats-empty">Belum ada link yang dibuat.</div>}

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

// ── Dashboard ──────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const [tab, setTab]     = useState("shortener");
  const [clock, setClock] = useState("");

  useEffect(() => {
    function tick() { setClock(new Date().toTimeString().slice(0, 8)); }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  function logout() {
    removeToken();
    navigate("/");
  }

  return (
    <>
      <div className="accent-block tl" />
      <div className="accent-block br" />
      <div className="accent-block mr" />
      <div className="accent-block custom1" />
      <div className="accent-block custom2" />
      <div className="accent-block custom3" />
      <div className="accent-block custom4" />
      <div className="accent-block custom5" />
      <div className="accent-block custom6" />

      <div className="page">
        <div className="topbar">
          <div className="topbar-dots">
            <div className="tdot r" /><div className="tdot y" /><div className="tdot g" />
          </div>
          <span className="topbar-label">pendek.in — v1.1.0 — LIVE</span>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span className="topbar-label">{clock}</span>
            <button
              onClick={logout}
              style={{
                background: "transparent",
                border: "1px solid rgba(255,229,0,0.4)",
                color: "var(--yellow)",
                fontFamily: "'IBM Plex Mono',monospace",
                fontSize: "0.65rem",
                padding: "0.2rem 0.6rem",
                cursor: "pointer",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              LOGOUT
            </button>
          </div>
        </div>

        <header>
          <div className="logo-block">
            <div className="logo">PENDEK<span className="dot-in">.IN</span></div>
          </div>
          <div className="tagline-block">
            <span className="tagline-badge">FREE</span>
            <span className="tagline-text">Pendekkan link. Langsung dapat QR Code.</span>
          </div>
        </header>

        <div className="nav-tabs">
          <button className={`nav-tab${tab === "shortener" ? " active" : ""}`} onClick={() => setTab("shortener")}>
            Shortener
          </button>
          <button className={`nav-tab${tab === "stats" ? " active" : ""}`} onClick={() => setTab("stats")}>
            Hit Counter
          </button>
        </div>

        {tab === "shortener" && <Shortener />}
        {tab === "stats"     && <Stats />}

        <div className="footer-strip">
          <span>NO ADS · NO TRACKING · FREE FOREVER</span>
          <span className="built">BUILT WITH GO</span>
        </div>
      </div>
    </>
  );
}
