// src/features/materi-interaktif/MateriInteraktifList.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Presentation, Search, X, ChevronRight, Loader2, SlidersHorizontal, Layers,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import MathRenderer from "../../components/MathRenderer";
import useWindowWidth from "../../hooks/useWindowWidth";
import api from "../../lib/api";

function ChipLevel({ label, color, items, selected, onSelect, loading = false }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
      <div style={{
        fontSize: "10px", fontWeight: "700", color,
        textTransform: "uppercase", letterSpacing: ".08em",
        paddingTop: "6px", flexShrink: 0, width: "54px", textAlign: "right",
      }}>
        {label}
      </div>
      <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {loading ? (
          <span style={{ fontSize: "12px", color: "var(--gs-text-hint)", paddingTop: "5px" }}>Memuat...</span>
        ) : items.length === 0 ? (
          <span style={{ fontSize: "12px", color: "var(--gs-text-hint)", paddingTop: "5px", fontStyle: "italic" }}>Belum tersedia</span>
        ) : items.map((item) => {
          const active = selected === item.id;
          return (
            <button key={item.id} onClick={() => onSelect(item.id)} style={{
              padding: "5px 13px", borderRadius: "99px",
              fontSize: "12.5px", fontWeight: active ? "700" : "500",
              border: `1px solid ${active ? color : "var(--gs-border)"}`,
              background: active ? color + "18" : "var(--gs-surface)",
              color: active ? color : "var(--gs-text-muted)",
              cursor: "pointer", fontFamily: "inherit", transition: "all .12s",
            }}>
              {item.nama}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function MateriInteraktifList() {
  const width = useWindowWidth();
  const isMobile = width <= 480;

  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch]   = useState("");

  const [jenjangList,    setJenjangList]    = useState([]);
  const [subjenjangList, setSubjenjangList] = useState([]);
  const [mapelList,      setMapelList]      = useState([]);
  const [topikList,      setTopikList]      = useState([]);
  const [subtopikList,   setSubtopikList]   = useState([]);

  const [selJenjang,    setSelJenjang]    = useState(null);
  const [selSubjenjang, setSelSubjenjang] = useState(null);
  const [selMapel,      setSelMapel]      = useState(null);
  const [selTopik,      setSelTopik]      = useState(null);
  const [selSubtopik,   setSelSubtopik]   = useState(null);

  const [loadingSubjenjang, setLoadingSubjenjang] = useState(false);
  const [loadingMapel,      setLoadingMapel]      = useState(false);
  const [loadingTopik,      setLoadingTopik]      = useState(false);
  const [loadingSubtopik,   setLoadingSubtopik]   = useState(false);

  useEffect(() => {
    api.get("/browse/jenjang")
      .then((data) => setJenjangList(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    (() => {
      setSelSubjenjang(null); setSelMapel(null); setSelTopik(null); setSelSubtopik(null);
      setSubjenjangList([]); setMapelList([]); setTopikList([]); setSubtopikList([]);
      if (!selJenjang) return;
      setLoadingSubjenjang(true);
      api.get(`/browse/subjenjang-list?jenjang_id=${selJenjang}`)
        .then((data) => setSubjenjangList(Array.isArray(data) ? data : []))
        .catch(() => {}).finally(() => setLoadingSubjenjang(false));
    })();
  }, [selJenjang]);

  useEffect(() => {
    (() => {
      setSelMapel(null); setSelTopik(null); setSelSubtopik(null);
      setMapelList([]); setTopikList([]); setSubtopikList([]);
      if (!selSubjenjang) return;
      setLoadingMapel(true);
      api.get(`/browse/mapel-list?subjenjang_id=${selSubjenjang}`)
        .then((data) => setMapelList(Array.isArray(data) ? data : []))
        .catch(() => {}).finally(() => setLoadingMapel(false));
    })();
  }, [selSubjenjang]);

  useEffect(() => {
    (() => {
      setSelTopik(null); setSelSubtopik(null);
      setTopikList([]); setSubtopikList([]);
      if (!selMapel) return;
      setLoadingTopik(true);
      api.get(`/browse/topik-list?mapel_id=${selMapel}`)
        .then((data) => setTopikList(Array.isArray(data) ? data : []))
        .catch(() => {}).finally(() => setLoadingTopik(false));
    })();
  }, [selMapel]);

  useEffect(() => {
    (() => {
      setSelSubtopik(null); setSubtopikList([]);
      if (!selTopik) return;
      setLoadingSubtopik(true);
      api.get(`/browse/subtopik-list?topik_id=${selTopik}`)
        .then((data) => setSubtopikList(Array.isArray(data) ? data : []))
        .catch(() => {}).finally(() => setLoadingSubtopik(false));
    })();
  }, [selTopik]);

  // Muat ulang daftar materi interaktif setiap kali filter subtopik berubah
  // (termasuk saat kosong — menampilkan seluruh daftar tanpa filter).
  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      try {
        const params = selSubtopik ? `?subtopik_id=${selSubtopik}` : "";
        const res = await api.get(`/materi-interaktif${params}`);
        if (!ignore) setItems(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (!ignore) setItems([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [selSubtopik]);

  const hasFilter = selJenjang || selSubjenjang || selMapel || selTopik || selSubtopik || search;
  const clearFilters = () => {
    setSelJenjang(null); setSelSubjenjang(null); setSelMapel(null);
    setSelTopik(null); setSelSubtopik(null); setSearch("");
  };

  const displayItems = search.trim()
    ? items.filter(i => i.judul?.toLowerCase().includes(search.trim().toLowerCase()))
    : items;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: "var(--gs-bg)" }}>
      <SEO
        title="Materi Interaktif"
        description="Belajar lewat slide interaktif — konten visual dan simulasi per subtopik. Gratis untuk semua jenjang."
        url="/materi-interaktif"
      />
      <Navbar />

      <main style={{
        flex: 1, maxWidth: "820px", width: "100%", margin: "0 auto",
        padding: isMobile ? "20px 16px 40px" : "32px 24px 56px",
      }}>
        {/* Hero — intentionally always dark */}
        <div style={{
          borderRadius: "18px",
          background: "linear-gradient(135deg, #0f0e17 0%, #1a1830 55%, #0c1a2e 100%)",
          padding: isMobile ? "24px 20px" : "28px 32px",
          marginBottom: "20px", position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", right: isMobile ? "-10px" : "24px",
            top: "50%", transform: "translateY(-50%)",
            opacity: 0.06, pointerEvents: "none", color: "white",
          }}>
            <Presentation size={isMobile ? 80 : 110} />
          </div>
          <div style={{
            position: "relative", zIndex: 1,
            display: "flex", alignItems: isMobile ? "flex-start" : "center",
            justifyContent: "space-between",
            flexDirection: isMobile ? "column" : "row", gap: "12px",
          }}>
            <div>
              <h1 style={{ fontSize: isMobile ? "22px" : "26px", fontWeight: "800", color: "white", letterSpacing: "-0.5px", margin: "0 0 6px" }}>
                Materi Interaktif
              </h1>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,.5)", margin: 0 }}>
                Belajar lewat slide visual dan simulasi per subtopik.
              </p>
            </div>
            {displayItems.length > 0 && (
              <span style={{
                fontSize: "12px", fontWeight: "700", padding: "4px 12px",
                borderRadius: "99px", color: "rgba(255,255,255,.8)",
                background: "rgba(255,255,255,.1)", flexShrink: 0,
              }}>
                {displayItems.length} materi
              </span>
            )}
          </div>
        </div>

        {/* Search + filter bar */}
        <div style={{
          background: "var(--gs-surface)", borderRadius: "14px",
          border: "1px solid var(--gs-border)", padding: "14px 16px", marginBottom: "14px",
        }}>
          {/* Search */}
          <div style={{ position: "relative", marginBottom: "12px" }}>
            <Search size={15} style={{
              position: "absolute", left: "12px", top: "50%",
              transform: "translateY(-50%)", color: "var(--gs-text-hint)", pointerEvents: "none",
            }} />
            <input
              type="text"
              placeholder="Cari judul materi interaktif..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%", paddingLeft: "36px",
                paddingRight: search ? "34px" : "12px",
                paddingTop: "9px", paddingBottom: "9px",
                border: "1px solid var(--gs-border)", borderRadius: "10px",
                fontSize: "13.5px", fontFamily: "inherit", outline: "none",
                background: "var(--gs-input-bg)", color: "var(--gs-text)", boxSizing: "border-box",
              }}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{
                position: "absolute", right: "9px", top: "50%",
                transform: "translateY(-50%)", background: "none", border: "none",
                cursor: "pointer", color: "var(--gs-text-hint)", display: "flex", padding: "2px",
              }}>
                <X size={13} />
              </button>
            )}
          </div>

          {/* Progressive chip filter */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <ChipLevel label="Jenjang" color="#e84c2b" items={jenjangList} selected={selJenjang} loading={false}
              onSelect={(id) => setSelJenjang(id === selJenjang ? null : id)} />
            {selJenjang && (
              <>
                <div style={{ borderTop: "1px solid var(--gs-divider)", margin: "0 0 0 64px" }} />
                <ChipLevel label="Kelas" color="#f5a623" items={subjenjangList} selected={selSubjenjang} loading={loadingSubjenjang}
                  onSelect={(id) => setSelSubjenjang(id === selSubjenjang ? null : id)} />
              </>
            )}
            {selSubjenjang && (
              <>
                <div style={{ borderTop: "1px solid var(--gs-divider)", margin: "0 0 0 64px" }} />
                <ChipLevel label="Mapel" color="#2563eb" items={mapelList} selected={selMapel} loading={loadingMapel}
                  onSelect={(id) => setSelMapel(id === selMapel ? null : id)} />
              </>
            )}
            {selMapel && (
              <>
                <div style={{ borderTop: "1px solid var(--gs-divider)", margin: "0 0 0 64px" }} />
                <ChipLevel label="Topik" color="#1a8a6e" items={topikList} selected={selTopik} loading={loadingTopik}
                  onSelect={(id) => setSelTopik(id === selTopik ? null : id)} />
              </>
            )}
            {selTopik && (
              <>
                <div style={{ borderTop: "1px solid var(--gs-divider)", margin: "0 0 0 64px" }} />
                <ChipLevel label="Subtopik" color="#7c3aed" items={subtopikList} selected={selSubtopik} loading={loadingSubtopik}
                  onSelect={(id) => setSelSubtopik(id === selSubtopik ? null : id)} />
              </>
            )}
          </div>

          {/* Active filter summary */}
          {hasFilter && (
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginTop: "10px", paddingTop: "10px", borderTop: "1px solid var(--gs-divider)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "var(--gs-text-muted)" }}>
                <SlidersHorizontal size={12} />
                <span>Filter aktif</span>
                {search && (
                  <span style={{ fontWeight: "600", color: "var(--gs-text)" }}>"{search}"</span>
                )}
              </div>
              <button onClick={clearFilters} style={{
                fontSize: "12px", color: "#e84c2b", fontWeight: "600",
                background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
              }}>
                Reset filter
              </button>
            </div>
          )}
        </div>

        {/* Content area */}
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px", color: "var(--gs-text-hint)", gap: "10px" }}>
            <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: "14px" }}>Memuat materi interaktif...</span>
          </div>
        ) : displayItems.length === 0 ? (
          <div style={{ background: "var(--gs-surface)", borderRadius: "16px", border: "1px solid var(--gs-border)", padding: "56px 32px", textAlign: "center" }}>
            <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
              <Presentation size={24} color="#2563eb" />
            </div>
            <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--gs-text)", marginBottom: "6px" }}>
              {hasFilter ? "Tidak ada materi interaktif yang cocok" : "Belum ada materi interaktif"}
            </div>
            <p style={{ fontSize: "13px", color: "var(--gs-text-muted)", margin: 0 }}>
              {hasFilter ? "Coba ubah atau reset filter." : "Konten materi interaktif sedang disiapkan."}
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {displayItems.map((item) => (
              <Link key={item.id} to={`/materi-interaktif/${item.id}`} style={{ textDecoration: "none" }}>
                <div style={{
                  background: "var(--gs-surface)", borderRadius: "14px",
                  border: "1px solid var(--gs-border)", borderLeft: "3px solid #2563eb",
                  padding: isMobile ? "14px 16px" : "16px 20px",
                  display: "flex", alignItems: "center", gap: "14px",
                  transition: "box-shadow .15s",
                }}
                  onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,.07)")}
                  onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
                >
                  <div style={{
                    width: "38px", height: "38px", borderRadius: "10px",
                    background: "#eff6ff", display: "flex", alignItems: "center",
                    justifyContent: "center", flexShrink: 0,
                  }}>
                    <Presentation size={18} color="#2563eb" />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--gs-text)", marginBottom: "4px" }}>
                      <MathRenderer text={item.judul} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <div style={{ fontSize: "12px", color: "var(--gs-text-hint)" }}>
                        {[item.jenjang, item.mapel, item.topik, item.subtopik].filter(Boolean).join(" › ")}
                      </div>
                    </div>
                  </div>

                  {!isMobile && (
                    <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", color: "var(--gs-text-hint)", flexShrink: 0 }}>
                      <Layers size={13} /> {item.jumlah_slide ?? 0} slide
                    </div>
                  )}

                  <ChevronRight size={16} color="var(--gs-text-hint)" style={{ flexShrink: 0 }} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}
