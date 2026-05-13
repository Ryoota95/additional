import { useNavigate } from "react-router-dom";
import { isLoggedIn } from "../utils/auth";
import { useEffect } from "react";

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn()) navigate("/dashboard");
  }, []);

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
          <span className="topbar-label">FREE FOREVER</span>
        </div>

        <header style={{ marginBottom: "3rem" }}>
          <div className="logo-block">
            <div className="logo">PENDEK<span className="dot-in">.IN</span></div>
          </div>
          <div className="tagline-block">
            <span className="tagline-badge">FREE</span>
            <span className="tagline-text">Pendekkan link. Langsung dapat QR Code.</span>
          </div>
        </header>

        {/* Feature highlights */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", marginBottom: "2.5rem" }}>
          {[
            { color: "var(--yellow)", icon: "", title: "URL Shortener", desc: "Pendekkan link panjang jadi 7 karakter" },
            { color: "var(--pink)",   icon: "", title: "QR Code",       desc: "Langsung dapat QR Code siap scan" },
            { color: "var(--blue)",   icon: "", title: "Hit Counter",   desc: "Pantau berapa kali link diklik" },
          ].map(f => (
            <div key={f.title} style={{
              border: "var(--border)",
              boxShadow: "var(--shadow)",
              padding: "1.25rem 1rem",
              background: "var(--white)",
            }}>
              <div style={{
                background: f.color,
                border: "var(--border)",
                width: 40, height: 40,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.2rem",
                marginBottom: "0.75rem",
              }}>{f.icon}</div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "0.95rem", marginBottom: "0.35rem" }}>{f.title}</div>
              <div style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "0.7rem", opacity: 0.5, lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA buttons */}
        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            className="submit-btn"
            style={{ flex: 1, fontSize: "1rem" }}
            onClick={() => navigate("/register")}
          >
            DAFTAR GRATIS →
          </button>
          <button
            className="submit-btn"
            style={{ flex: 1, fontSize: "1rem", background: "var(--white)", color: "var(--black)" }}
            onClick={() => navigate("/login")}
          >
            MASUK
          </button>
        </div>

        <div className="footer-strip" style={{ marginTop: "2.5rem" }}>
          <span>NO ADS · NO TRACKING · FREE FOREVER</span>
          <span className="built">BUILT WITH GO</span>
        </div>
      </div>
    </>
  );
}
