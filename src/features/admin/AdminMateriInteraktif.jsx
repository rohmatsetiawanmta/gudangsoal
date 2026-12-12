// src/features/admin/AdminMateriInteraktif.jsx
import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Plus, Search, Pencil, Trash2, Presentation, X, Loader2,
  ChevronLeft, ChevronRight, ExternalLink, Layers,
} from "lucide-react";
import api from "../../lib/api";
import useWindowWidth from "../../hooks/useWindowWidth";
import { Helmet } from "react-helmet-async";
import { SubtopikFilter } from "./AdminSoal";

// ── Delete Modal ──────────────────────────────────────────────────────────────

function DeleteModal({ title, body, onConfirm, onClose, loading }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300, padding: "16px" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: "white", borderRadius: "20px", padding: "28px", maxWidth: "400px", width: "100%", boxShadow: "0 24px 64px rgba(0,0,0,.18)" }}>
        <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "#fff3f0", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
          <Trash2 size={22} color="#e84c2b" />
        </div>
        <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0f0e17", marginBottom: "10px" }}>{title}</h3>
        <p style={{ fontSize: "13.5px", color: "#6b6860", lineHeight: 1.6, marginBottom: "24px" }}>{body}</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          <button onClick={onClose} disabled={loading}
            style={{ padding: "9px 20px", borderRadius: "10px", border: "1px solid #e2ddd5", background: "white", fontSize: "13.5px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit", color: "#0f0e17" }}>
            Batal
          </button>
          <button onClick={onConfirm} disabled={loading}
            style={{ display: "flex", alignItems: "center", gap: "8px", padding: "9px 20px", borderRadius: "10px", border: "none", background: "#e84c2b", color: "white", fontSize: "13.5px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: loading ? 0.7 : 1 }}>
            {loading && <Loader2 size={14} style={{ animation: "spin .7s linear infinite" }} />}
            {loading ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── List Item Card ────────────────────────────────────────────────────────────

function MateriInteraktifRow({ item, onEdit, onDelete, onView, isMobile }) {
  const published = Number(item.is_published) === 1;
  return (
    <div style={{
      background: "white", borderRadius: "14px",
      border: "1px solid #e2ddd5",
      borderLeft: `3px solid ${published ? "#1a8a6e" : "#f5a623"}`,
      padding: isMobile ? "14px 16px" : "16px 20px",
      display: "flex", alignItems: "center", gap: "14px",
      transition: "box-shadow .15s",
    }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,.06)")}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = "none")}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
          <span style={{ fontSize: "10px", fontWeight: "700", padding: "1px 6px", borderRadius: "5px", background: "#f2efe8", color: "#6b6860", flexShrink: 0 }}>
            #{item.id}
          </span>
          <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#0f0e17", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {item.judul}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <div style={{ fontSize: "11px", color: "#b4b2a9", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {[item.jenjang, item.mapel, item.topik, item.subtopik].filter(Boolean).join(" › ")}
          </div>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "10px", fontWeight: "700", padding: "1px 6px", borderRadius: "5px", background: "#eff6ff", color: "#2563eb", whiteSpace: "nowrap", flexShrink: 0 }}>
            <Layers size={10} /> {item.jumlah_slide ?? 0} slide
          </span>
        </div>
      </div>

      <span style={{ fontSize: "10px", fontWeight: "700", padding: "2px 7px", borderRadius: "99px", color: published ? "#1a8a6e" : "#b45309", background: published ? "#e4f5f0" : "#fef9ee", flexShrink: 0 }}>
        {published ? "Published" : "Draft"}
      </span>

      <div style={{ display: "flex", gap: "5px", flexShrink: 0 }}>
        <button onClick={() => published && onView(item)}
          disabled={!published}
          style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #bfdbfe", background: "#eff6ff", cursor: published ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb", opacity: published ? 1 : 0.4, transition: "all .15s" }}
          title={published ? "Lihat halaman publik" : "Publish dulu buat bisa dilihat di halaman publik"}
          onMouseEnter={e => { if (published) e.currentTarget.style.background = "#dbeafe"; }}
          onMouseLeave={e => { if (published) e.currentTarget.style.background = "#eff6ff"; }}>
          <ExternalLink size={14} />
        </button>
        <button onClick={() => onEdit(item)}
          style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #e2ddd5", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b6860", transition: "all .15s" }}
          onMouseEnter={e => { e.currentTarget.style.background = "#f2efe8"; e.currentTarget.style.borderColor = "#0f0e17"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "white"; e.currentTarget.style.borderColor = "#e2ddd5"; }}>
          <Pencil size={14} />
        </button>
        <button onClick={() => onDelete(item)}
          style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #fca5a5", background: "#fff3f0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#e84c2b", transition: "all .15s" }}
          onMouseEnter={e => e.currentTarget.style.background = "#fee2e2"}
          onMouseLeave={e => e.currentTarget.style.background = "#fff3f0"}>
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function AdminMateriInteraktif() {
  const navigate = useNavigate();
  const width    = useWindowWidth();
  const isMobile = width <= 480;

  const [searchParams, setSearchParams] = useSearchParams();
  const updateParams = (updates) =>
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (v == null || v === "" || v === 1) next.delete(k);
        else next.set(k, String(v));
      });
      return next;
    }, { replace: true });

  const [struktur, setStruktur] = useState({ jenjang: [], subjenjang: [], mapel: [], topik: [], subtopik: [] });
  useEffect(() => {
    api.get("/admin/struktur").then(d => setStruktur(d)).catch(() => {});
  }, []);

  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal]     = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [draftCount, setDraftCount]         = useState(0);

  const page             = Number(searchParams.get("page")) || 1;
  const filterPublished  = searchParams.get("pub") || "";
  const filterSubtopikId = Number(searchParams.get("subtopik")) || null;
  const [search,          setSearch]          = useState(searchParams.get("q") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get("q") || "");
  const [limitBase, setLimitBase] = useState(10);
  const LIMIT = limitBase;
  const totalPages = Math.ceil(total / LIMIT);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [refreshKey, setRefreshKey]     = useState(0);

  const debounceRef = useRef(null);
  const handleSearchChange = useCallback(val => {
    setSearch(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setDebouncedSearch(val); updateParams({ q: val, page: null }); }, 350);
  }, []);

  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: LIMIT });
        if (debouncedSearch)        params.set("search", debouncedSearch);
        if (filterPublished !== "") params.set("is_published", filterPublished);
        if (filterSubtopikId)       params.set("subtopik_id", filterSubtopikId);
        const res = await api.get(`/admin/materi-interaktif?${params}`);
        if (ignore) return;
        setItems(res.data ?? []);
        setTotal(res.total ?? 0);
        setPublishedCount(res.published_count ?? 0);
        setDraftCount(res.draft_count ?? 0);
      } catch {
        if (!ignore) setItems([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [page, debouncedSearch, filterPublished, filterSubtopikId, LIMIT, refreshKey]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/materi-interaktif?id=${deleteTarget.id}`);
      setDeleteTarget(null);
      setRefreshKey(k => k + 1);
    } catch { /* diabaikan: best-effort, boleh gagal senyap */
    } finally {
      setDeleting(false);
    }
  };

  const chips = [
    { label: `${publishedCount + draftCount} Total`, color: "rgba(255,255,255,.8)", bg: "rgba(255,255,255,.1)" },
    { label: `${publishedCount} Published`,           color: "#6ee7b7",             bg: "rgba(110,231,183,.12)" },
    { label: `${draftCount} Draft`,                    color: "#fcd34d",             bg: "rgba(252,211,77,.12)" },
  ];

  const FILTER_OPTIONS = [
    { value: "", label: "Semua" },
    { value: "1", label: "Published" },
    { value: "0", label: "Draft" },
  ];

  const hasFilter = !!(debouncedSearch || filterPublished !== "" || filterSubtopikId);

  return (
    <>
      <Helmet>
        <title>Kelola Materi Interaktif | Admin matrohmatmath</title>
      </Helmet>

      {/* ── Hero Header ── */}
      <div style={{
        borderRadius: "18px",
        background: "linear-gradient(135deg, #0f0e17 0%, #1a1830 55%, #0c1a2e 100%)",
        padding: isMobile ? "24px 20px" : "28px 32px",
        marginBottom: "20px",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", right: isMobile ? "-10px" : "24px", top: "50%", transform: "translateY(-50%)", opacity: 0.06, pointerEvents: "none", color: "white" }}>
          <Presentation size={isMobile ? 80 : 110} />
        </div>
        <div style={{
          position: "relative", zIndex: 1,
          display: "flex", alignItems: isMobile ? "flex-start" : "center",
          justifyContent: "space-between",
          flexDirection: isMobile ? "column" : "row", gap: "16px",
        }}>
          <div>
            <div style={{ fontSize: "11px", fontWeight: "600", color: "rgba(255,255,255,.45)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: "6px" }}>
              Kelola Konten
            </div>
            <h1 style={{ fontSize: isMobile ? "22px" : "26px", fontWeight: "800", color: "white", letterSpacing: "-0.5px", margin: "0 0 12px" }}>
              Materi Interaktif
            </h1>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {chips.map(c => (
                <span key={c.label} style={{ fontSize: "12px", fontWeight: "700", padding: "4px 12px", borderRadius: "99px", color: c.color, background: c.bg }}>
                  {c.label}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", width: isMobile ? "100%" : "auto", flexShrink: 0 }}>
            <button onClick={() => navigate("/admin/materi-interaktif/tambah")}
              style={{ display: "flex", alignItems: "center", gap: "7px", background: "#e84c2b", color: "white", border: "none", borderRadius: "10px", padding: "10px 18px", fontSize: "13.5px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 16px rgba(232,76,43,.35)", fontFamily: "inherit", width: isMobile ? "100%" : "auto", justifyContent: "center" }}>
              <Plus size={15} /> Tambah Materi Interaktif
            </button>
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
          <Search size={14} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#b4b2a9", pointerEvents: "none" }} />
          <input type="text" placeholder="Cari judul / ID materi interaktif..." value={search}
            onChange={e => handleSearchChange(e.target.value)}
            style={{ width: "100%", paddingLeft: "36px", paddingRight: search ? "36px" : "12px", paddingTop: "9px", paddingBottom: "9px", border: "1px solid #e2ddd5", borderRadius: "10px", fontSize: "13.5px", fontFamily: "inherit", outline: "none", background: "white", color: "#0f0e17", boxSizing: "border-box" }} />
          {search && (
            <button onClick={() => handleSearchChange("")}
              style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#b4b2a9", display: "flex", padding: "2px" }}>
              <X size={14} />
            </button>
          )}
        </div>
        <SubtopikFilter
          struktur={struktur}
          filterSubtopikId={filterSubtopikId}
          onChange={id => { updateParams({ subtopik: id || null, page: null }); }}
        />
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {FILTER_OPTIONS.map(opt => (
            <button key={opt.value} onClick={() => { updateParams({ pub: opt.value, page: null }); }}
              style={{ padding: "9px 14px", borderRadius: "10px", fontSize: "13px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit", transition: "all .15s", border: filterPublished === opt.value ? "1px solid #0f0e17" : "1px solid #e2ddd5", background: filterPublished === opt.value ? "#0f0e17" : "white", color: filterPublished === opt.value ? "white" : "#6b6860" }}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── List ── */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px", color: "#b4b2a9", gap: "10px" }}>
          <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
          <span style={{ fontSize: "14px" }}>Memuat materi interaktif...</span>
        </div>
      ) : items.length === 0 ? (
        <div style={{ background: "white", borderRadius: "16px", border: "1px solid #e2ddd5", padding: "60px 48px", textAlign: "center" }}>
          <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#fff3f0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Presentation size={26} color="#e84c2b" />
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "#0f0e17", marginBottom: "6px" }}>
            {hasFilter ? "Tidak ada materi interaktif yang cocok" : "Belum ada materi interaktif"}
          </div>
          <p style={{ fontSize: "13px", color: "#6b6860", marginBottom: "20px" }}>
            {hasFilter ? "Coba ubah filter." : "Mulai tambahkan konten slide interaktif untuk pelajar."}
          </p>
          {!hasFilter && (
            <button onClick={() => navigate("/admin/materi-interaktif/tambah")}
              style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "10px", border: "none", background: "#e84c2b", color: "white", fontSize: "14px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" }}>
              <Plus size={15} /> Tambah Materi Interaktif
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {items.map(item => (
            <MateriInteraktifRow
              key={item.id}
              item={item}
              isMobile={isMobile}
              onView={i => window.open(`/materi-interaktif/${i.id}`, "_blank")}
              onEdit={i => navigate(`/admin/materi-interaktif/${i.id}/edit`)}
              onDelete={i => setDeleteTarget(i)}
            />
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "20px", padding: "12px 0", flexWrap: "wrap", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "13px", color: "#6b6860" }}>
            {total > 0 ? `${(page - 1) * LIMIT + 1}–${Math.min(page * LIMIT, total)} dari ${total}` : `Halaman ${page} dari ${totalPages || 1}`}
          </span>
          <select value={limitBase} onChange={e => { setLimitBase(Number(e.target.value)); updateParams({ page: null }); }}
            style={{ fontSize: "12px", padding: "5px 8px", borderRadius: "8px", border: "1px solid #e2ddd5", background: "white", color: "#6b6860", cursor: "pointer", fontFamily: "inherit" }}>
            {[10, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        {totalPages > 1 && (
          <div style={{ display: "flex", gap: "6px" }}>
            <button onClick={() => updateParams({ page: page - 1 })} disabled={page === 1}
              style={{ width: "34px", height: "34px", borderRadius: "9px", border: "1px solid #e2ddd5", background: "white", cursor: page === 1 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: page === 1 ? "#d4d0c8" : "#6b6860" }}>
              <ChevronLeft size={15} />
            </button>
            <button onClick={() => updateParams({ page: page + 1 })} disabled={page === totalPages}
              style={{ width: "34px", height: "34px", borderRadius: "9px", border: "1px solid #e2ddd5", background: "white", cursor: page === totalPages ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: page === totalPages ? "#d4d0c8" : "#6b6860" }}>
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* ── Delete confirm ── */}
      {deleteTarget && (
        <DeleteModal
          title="Hapus Materi Interaktif?"
          body="Materi interaktif ini akan dihapus permanen dan tidak bisa dikembalikan."
          onConfirm={handleDelete}
          onClose={() => !deleting && setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
