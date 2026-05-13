import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API, setToken } from "../utils/auth";

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  async function handleRegister() {
    setError("");
    if (!email || !password) { setError("Email dan password wajib diisi"); return; }
    if (password !== confirm) { setError("Password tidak cocok"); return; }
    if (password.length < 6)  { setError("Password minimal 6 karakter"); return; }

    setLoading(true);
    try {
      const res  = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setToken(data.token);
      navigate("/dashboard");
    } catch {
      setError("Koneksi gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="accent-block tl" />
      <div className="accent-block br" />
      <div className="accent-block custom1" />

      <div className="page" style={{ maxWidth: 440 }}>
        <div className="topbar">
          <div className="topbar-dots">
            <div className="tdot r" /><div className="tdot y" /><div className="tdot g" />
          </div>
          <span className="topbar-label">pendek.in — DAFTAR</span>
        </div>

        <header style={{ marginBottom: "2rem" }}>
          <div className="logo-block">
            <div className="logo" style={{ fontSize: "2rem" }}>PENDEK<span className="dot-in">.IN</span></div>
          </div>
        </header>

        <div className="card">
          <div className="card-header">
            <span className="card-header-num">#01</span>
            <span className="card-header-title">Buat Akun Baru</span>
          </div>
          <div className="card-body">

            <p className="section-label">Email</p>
            <div className="input-row" style={{ marginBottom: "0.75rem" }}>
              <input
                className="url-input"
                type="email"
                placeholder="kamu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <p className="section-label">Password</p>
            <div className="input-row" style={{ marginBottom: "0.75rem" }}>
              <input
                className="url-input"
                type="password"
                placeholder="Min. 6 karakter"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>

            <p className="section-label">Konfirmasi Password</p>
            <div className="input-row">
              <input
                className="url-input"
                type="password"
                placeholder="Ulangi password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleRegister()}
                autoComplete="new-password"
              />
            </div>

            {error && <p className="error-msg">{error}</p>}

            <div className="submit-row">
              <button className="submit-btn" onClick={handleRegister} disabled={loading}>
                {loading ? <span className="spinner" /> : "DAFTAR →"}
              </button>
            </div>

            <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "0.72rem", marginTop: "1rem", opacity: 0.5, textAlign: "center" }}>
              Sudah punya akun?{" "}
              <Link to="/login" style={{ color: "var(--blue)", fontWeight: 700 }}>Masuk di sini</Link>
            </p>

          </div>
        </div>

        <div className="footer-strip" style={{ marginTop: "2rem" }}>
          <span>NO ADS · NO TRACKING</span>
          <span className="built">BUILT WITH GO</span>
        </div>
      </div>
    </>
  );
}
