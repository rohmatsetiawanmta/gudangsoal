// src/features/materi-interaktif/MateriInteraktifDetail.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Presentation, ChevronLeft, ChevronRight, Layers,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import MathRenderer from "../../components/MathRenderer";
import Breadcrumb from "../../components/Breadcrumb";
import useWindowWidth from "../../hooks/useWindowWidth";
import api from "../../lib/api";

// ── Skeleton ──────────────────────────────────────────────────────────────────

function Skeleton({ h = "20px", w = "100%", r = "8px", mb = "0" }) {
  return <div style={{ height: h, width: w, borderRadius: r, background: "var(--gs-border)", marginBottom: mb, animation: "pulse 1.5s infinite" }} />;
}

// ── Prev/Next antar materi interaktif ────────────────────────────────────────

function PrevNextNav({ prev, next, onNavigate }) {
  if (!prev && !next) return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "28px" }}>
      {prev ? (
        <button onClick={() => onNavigate(prev.id)} style={{
          display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px",
          padding: "14px 16px", borderRadius: "14px", border: "1px solid var(--gs-border)",
          background: "var(--gs-surface)", cursor: "pointer", fontFamily: "inherit",
          textAlign: "left", transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#2563eb"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,.06)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--gs-border)"; e.currentTarget.style.boxShadow = "none"; }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: "700", color: "var(--gs-text-hint)", textTransform: "uppercase", letterSpacing: ".06em" }}>
            <ChevronLeft size={12} /> Sebelumnya
          </span>
          <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--gs-text)", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            <MathRenderer text={prev.judul} />
          </span>
        </button>
      ) : <div />}

      {next ? (
        <button onClick={() => onNavigate(next.id)} style={{
          display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px",
          padding: "14px 16px", borderRadius: "14px", border: "1px solid var(--gs-border)",
          background: "var(--gs-surface)", cursor: "pointer", fontFamily: "inherit",
          textAlign: "right", transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#2563eb"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,.06)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--gs-border)"; e.currentTarget.style.boxShadow = "none"; }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: "700", color: "var(--gs-text-hint)", textTransform: "uppercase", letterSpacing: ".06em" }}>
            Selanjutnya <ChevronRight size={12} />
          </span>
          <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--gs-text)", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            <MathRenderer text={next.judul} />
          </span>
        </button>
      ) : <div />}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function MateriInteraktifDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const width    = useWindowWidth();
  const isMobile = width <= 480;

  const [materi, setMateri]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Muat data materi interaktif
  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.get(`/materi-interaktif/${id}`);
        if (ignore) return;
        setMateri(data);
        setCurrentSlideIndex(0);
      } catch {
        if (!ignore) setError("Materi interaktif tidak ditemukan atau belum dipublikasikan.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [id]);

  const slides = Array.isArray(materi?.slides) ? materi.slides : [];
  const total  = slides.length;

  const goPrev = () => setCurrentSlideIndex(i => Math.max(0, i - 1));
  const goNext = () => setCurrentSlideIndex(i => Math.min(total - 1, i + 1));

  // Navigasi keyboard ArrowLeft / ArrowRight
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowLeft") setCurrentSlideIndex(i => Math.max(0, i - 1));
      else if (e.key === "ArrowRight") setCurrentSlideIndex(i => Math.min(total - 1, i + 1));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [total]);

  const breadcrumbItems = materi ? [
    { label: materi.jenjang },
    { label: materi.subjenjang },
    { label: materi.mapel },
    { label: materi.topik },
    { label: materi.subtopik },
    { label: materi.judul },
  ] : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: "var(--gs-bg)" }}>
      <SEO
        title={materi?.judul}
        description={`Materi interaktif: ${materi?.judul} — ${[materi?.mapel, materi?.topik, materi?.subtopik].filter(Boolean).join(", ")}`}
        url={`/materi-interaktif/${id}`}
      />
      {materi?.judul && (
        <Helmet>
          <title>{`${materi.judul} | Materi Interaktif | matrohmatmath`}</title>
        </Helmet>
      )}
      <Navbar />

      <main style={{ flex: 1, maxWidth: "820px", width: "100%", margin: "0 auto", padding: isMobile ? "20px 16px 40px" : "32px 24px 56px" }}>
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <Skeleton h="14px" w="60%" mb="8px" />
            <Skeleton h="36px" w="80%" r="10px" mb="8px" />
            <Skeleton h="16px" w="40%" mb="24px" />
            <Skeleton h="420px" r="16px" />
          </div>
        ) : error ? (
          <div style={{ background: "var(--gs-surface)", borderRadius: "16px", border: "1px solid var(--gs-border)", padding: "60px 32px", textAlign: "center" }}>
            <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "#fff3f0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Presentation size={24} color="#e84c2b" />
            </div>
            <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--gs-text)", marginBottom: "8px" }}>Materi Interaktif Tidak Ditemukan</div>
            <p style={{ fontSize: "13px", color: "var(--gs-text-muted)" }}>{error}</p>
          </div>
        ) : (
          <>
            {/* Breadcrumb */}
            <div style={{ marginBottom: "20px" }}>
              <Breadcrumb items={breadcrumbItems} />
            </div>

            {/* Header card — intentionally always dark */}
            <div style={{
              background: "linear-gradient(135deg, #0f0e17 0%, #1a1830 60%, #0c1a2e 100%)",
              borderRadius: "18px", padding: isMobile ? "24px 20px" : "28px 32px",
              marginBottom: "20px", position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", right: isMobile ? "-10px" : "24px", top: "50%", transform: "translateY(-50%)", opacity: 0.06, pointerEvents: "none", color: "white" }}>
                <Presentation size={isMobile ? 80 : 110} />
              </div>
              <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px", flexWrap: "wrap" }}>
                  {[materi.mapel, materi.topik, materi.subtopik].filter(Boolean).map((crumb, i, arr) => (
                    <span key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,.45)", fontWeight: "500" }}>{crumb}</span>
                      {i < arr.length - 1 && <ChevronRight size={11} color="rgba(255,255,255,.25)" />}
                    </span>
                  ))}
                </div>

                <h1 style={{ fontSize: isMobile ? "21px" : "26px", fontWeight: "800", color: "white", letterSpacing: "-0.5px", margin: "0 0 14px", lineHeight: 1.25 }}>
                  <MathRenderer text={materi.judul} />
                </h1>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 12px", borderRadius: "99px", color: "#6ee7b7", background: "rgba(110,231,183,.12)" }}>
                    {materi.jenjang}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "12px", fontWeight: "700", padding: "4px 12px", borderRadius: "99px", color: "#93c5fd", background: "rgba(147,197,253,.12)" }}>
                    <Layers size={12} /> {total} Slide
                  </span>
                </div>
              </div>
            </div>

            {/* Slide viewer */}
            <div style={{ background: "var(--gs-surface)", borderRadius: "16px", border: "1px solid var(--gs-border)", padding: isMobile ? "14px" : "20px" }}>
              {total === 0 ? (
                <div style={{ padding: "48px 24px", textAlign: "center", color: "var(--gs-text-muted)", fontSize: "14px" }}>
                  Belum ada slide pada materi ini.
                </div>
              ) : (
                <>
                  <iframe
                    key={currentSlideIndex}
                    sandbox="allow-scripts"
                    srcDoc={slides[currentSlideIndex]?.html || ""}
                    style={{ width: "100%", height: "70vh", border: "none", borderRadius: "16px", background: "white" }}
                    title={`Slide ${currentSlideIndex + 1} dari ${total}`}
                  />

                  {/* Nav controls */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "16px", gap: "12px" }}>
                    <button
                      onClick={goPrev}
                      disabled={currentSlideIndex === 0}
                      style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 16px", borderRadius: "10px", border: "1px solid var(--gs-border)", background: "var(--gs-surface)", color: currentSlideIndex === 0 ? "var(--gs-border)" : "var(--gs-text)", fontSize: "13px", fontWeight: "600", cursor: currentSlideIndex === 0 ? "not-allowed" : "pointer", fontFamily: "inherit" }}
                    >
                      <ChevronLeft size={15} /> Sebelumnya
                    </button>

                    {/* Progress dots */}
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" }}>
                      {slides.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentSlideIndex(i)}
                          title={`Slide ${i + 1}`}
                          style={{
                            width: i === currentSlideIndex ? "22px" : "8px", height: "8px", borderRadius: "99px",
                            border: "none", cursor: "pointer", padding: 0,
                            background: i === currentSlideIndex ? "#2563eb" : "var(--gs-border)",
                            transition: "all .15s",
                          }}
                        />
                      ))}
                    </div>

                    <button
                      onClick={goNext}
                      disabled={currentSlideIndex === total - 1}
                      style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 16px", borderRadius: "10px", border: "none", background: currentSlideIndex === total - 1 ? "var(--gs-hover)" : "#2563eb", color: currentSlideIndex === total - 1 ? "var(--gs-text-hint)" : "white", fontSize: "13px", fontWeight: "600", cursor: currentSlideIndex === total - 1 ? "not-allowed" : "pointer", fontFamily: "inherit" }}
                    >
                      Selanjutnya <ChevronRight size={15} />
                    </button>
                  </div>

                  <div style={{ textAlign: "center", marginTop: "10px", fontSize: "12px", color: "var(--gs-text-hint)" }}>
                    Slide {currentSlideIndex + 1} dari {total}
                  </div>
                </>
              )}
            </div>

            <PrevNextNav prev={materi.prev} next={materi.next} onNavigate={nid => navigate(`/materi-interaktif/${nid}`)} />
          </>
        )}
      </main>

      <Footer />
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }`}</style>
    </div>
  );
}
