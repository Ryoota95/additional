import { useState } from "react";

const API = "http://localhost:8080";

export default function Shortener() {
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
        headers: { "Content-Type": "application/json" },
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
                <img className="qr-img" src={`${API}/qr/${result.code}`} alt="QR Code" />
              </div>
              <div className="qr-meta">
                <p>Scan dengan kamera HP untuk langsung buka link. QR valid selama link aktif.</p>
                <a className="download-btn" href={`${API}/qr/${result.code}`} download="qrcode.png">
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
