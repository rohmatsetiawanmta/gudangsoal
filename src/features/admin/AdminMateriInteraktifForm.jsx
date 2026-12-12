// src/features/admin/AdminMateriInteraktifForm.jsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Presentation, Save, Plus, Trash2, ChevronUp, ChevronDown, Code2,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import api from "../../lib/api";
import useWindowWidth from "../../hooks/useWindowWidth";
import ToggleSwitch from "../../components/ToggleSwitch";
import LokasiSoal from "./soal-form/FormSections/LokasiSoal";

// ── SectionCard ───────────────────────────────────────────────────────────────

function SectionCard({ label, accent, children, isMobile }) {
  return (
    <div style={{
      background: "white", borderRadius: "14px",
      border: "1px solid #e2ddd5",
      borderLeft: `3px solid ${accent}`,
    }}>
      {label && (
        <div style={{
          padding: isMobile ? "12px 16px" : "14px 20px",
          borderBottom: "1px solid #f0ede6",
          fontSize: "13px", fontWeight: "700", color: "#0f0e17",
          background: "linear-gradient(to right, #faf9f6, white)",
          display: "flex", alignItems: "center", gap: "8px",
          borderRadius: "14px 14px 0 0",
        }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: accent, flexShrink: 0 }} />
          {label}
        </div>
      )}
      <div style={{ padding: isMobile ? "16px" : "20px" }}>
        {children}
      </div>
    </div>
  );
}

// ── FormField ─────────────────────────────────────────────────────────────────

function FormField({ label, required, hint, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={{ fontSize: "13px", fontWeight: "600", color: "#0f0e17" }}>
        {label}
        {required && <span style={{ color: "#e84c2b", marginLeft: "3px" }}>*</span>}
        {hint && <span style={{ fontWeight: "400", color: "#6b6860", marginLeft: "6px" }}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, autoFocus }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      autoFocus={autoFocus}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        padding: "10px 14px", borderRadius: "10px",
        border: `1.5px solid ${focused ? "#e84c2b" : "#e2ddd5"}`,
        fontSize: "14px", outline: "none",
        fontFamily: "inherit", color: "#0f0e17",
        transition: "border-color .15s", background: "white",
      }}
    />
  );
}

// ── SlideCard ─────────────────────────────────────────────────────────────────

function SlideCard({ index, total, slide, onChange, onRemove, onMoveUp, onMoveDown, isMobile }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{
      background: "#faf9f6", borderRadius: "12px",
      border: "1px solid #e2ddd5", borderLeft: "3px solid #b4b2a9",
      padding: isMobile ? "14px" : "16px",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ width: "22px", height: "22px", borderRadius: "6px", background: "#f2efe8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", color: "#6b6860", flexShrink: 0 }}>
            {index + 1}
          </span>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#0f0e17" }}>Slide {index + 1}</span>
        </div>
        <div style={{ display: "flex", gap: "5px" }}>
          <button type="button" onClick={onMoveUp} disabled={index === 0}
            style={{ width: "26px", height: "26px", borderRadius: "7px", border: "1px solid #e2ddd5", background: "white", cursor: index === 0 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: index === 0 ? "#d4d0c8" : "#6b6860" }}
            title="Naikkan urutan">
            <ChevronUp size={13} />
          </button>
          <button type="button" onClick={onMoveDown} disabled={index === total - 1}
            style={{ width: "26px", height: "26px", borderRadius: "7px", border: "1px solid #e2ddd5", background: "white", cursor: index === total - 1 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: index === total - 1 ? "#d4d0c8" : "#6b6860" }}
            title="Turunkan urutan">
            <ChevronDown size={13} />
          </button>
          <button type="button" onClick={onRemove}
            style={{ width: "26px", height: "26px", borderRadius: "7px", border: "1px solid #fca5a5", background: "#fff3f0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#e84c2b" }}
            onMouseEnter={e => e.currentTarget.style.background = "#fee2e2"}
            onMouseLeave={e => e.currentTarget.style.background = "#fff3f0"}
            title="Hapus slide">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      <textarea
        value={slide.html}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={"<!-- Tulis HTML + JS mentah untuk slide ini -->\n<div style=\"...\">\n  ...\n</div>\n<script>\n  // interaksi slide, dieksekusi di iframe sandbox terisolasi\n</script>"}
        rows={12}
        spellCheck={false}
        style={{
          width: "100%", boxSizing: "border-box",
          padding: "12px 14px", borderRadius: "10px",
          border: `1.5px solid ${focused ? "#e84c2b" : "#e2ddd5"}`,
          fontSize: "13px", outline: "none",
          fontFamily: "'SF Mono', 'Fira Code', Consolas, monospace",
          color: "#0f0e17", lineHeight: "1.6",
          transition: "border-color .15s", background: "white",
          resize: "vertical",
        }}
      />
    </div>
  );
}

// ── Main Form ─────────────────────────────────────────────────────────────────

const DEFAULT_FORM = { subtopik_id: "", judul: "", slides: [{ html: "" }], is_published: 0, urutan: 0 };

export default function AdminMateriInteraktifForm() {
  const navigate = useNavigate();
  const { id }   = useParams();
  const isEdit   = !!id;
  const width    = useWindowWidth();
  const isMobile = width <= 480;

  const [form, setForm]               = useState(DEFAULT_FORM);
  const [struktur, setStruktur]       = useState({ jenjang: [], subjenjang: [], mapel: [], topik: [], subtopik: [] });
  const [selected, setSelected]       = useState({ jenjang: "", subjenjang: "", mapel: "", topik: "" });
  const [loadingStruktur, setLoadingStruktur] = useState(true);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState("");

  // Load struktur
  useEffect(() => {
    api.get("/admin/struktur")
      .then(data => setStruktur(data))
      .catch(() => setError("Gagal memuat struktur"))
      .finally(() => setLoadingStruktur(false));
  }, []);

  // Load data for edit mode (after struktur is ready)
  useEffect(() => {
    if (!isEdit || !struktur.subtopik.length) return;
    api.get(`/admin/materi-interaktif/detail?id=${id}`)
      .then(data => {
        setForm({
          subtopik_id:  data.subtopik_id,
          judul:        data.judul || "",
          slides:       Array.isArray(data.slides) && data.slides.length ? data.slides : [{ html: "" }],
          is_published: Number(data.is_published ?? 0),
          urutan:       Number(data.urutan ?? 0),
        });
        const st = struktur.subtopik.find(s => s.id == data.subtopik_id);
        if (!st) return;
        const topik = struktur.topik.find(t => t.id == st.topik_id);
        if (!topik) return;
        const mapel = struktur.mapel.find(m => m.id == topik.mapel_id);
        if (!mapel) return;
        const sj = struktur.subjenjang.find(s => s.id == mapel.subjenjang_id);
        if (!sj) return;
        setSelected({ jenjang: sj.jenjang_id, subjenjang: sj.id, mapel: mapel.id, topik: topik.id });
      })
      .catch(() => setError("Gagal memuat materi interaktif"));
  }, [id, struktur.subtopik.length]);

  const handleSlideChange = (index, html) => {
    setForm(f => ({ ...f, slides: f.slides.map((s, i) => i === index ? { ...s, html } : s) }));
  };

  const handleSlideRemove = (index) => {
    setForm(f => ({ ...f, slides: f.slides.filter((_, i) => i !== index) }));
  };

  const handleSlideAdd = () => {
    setForm(f => ({ ...f, slides: [...f.slides, { html: "" }] }));
  };

  const handleSlideMove = (index, dir) => {
    setForm(f => {
      const target = index + dir;
      if (target < 0 || target >= f.slides.length) return f;
      const slides = [...f.slides];
      [slides[index], slides[target]] = [slides[target], slides[index]];
      return { ...f, slides };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.subtopik_id) { setError("Pilih subtopik terlebih dahulu"); return; }
    if (!form.judul.trim()) { setError("Judul tidak boleh kosong"); return; }
    const filledSlides = form.slides.filter(s => s.html.trim());
    if (form.is_published === 1 && filledSlides.length < 1) {
      setError("Minimal 1 slide berisi konten sebelum dipublikasikan");
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/admin/materi-interaktif?id=${id}`, form);
      } else {
        await api.post("/admin/materi-interaktif", form);
      }
      navigate("/admin/materi-interaktif");
    } catch (err) {
      setError(err.error || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Helmet>
        <title>{`${isEdit ? "Edit Materi Interaktif" : "Tambah Materi Interaktif"} | Admin matrohmatmath`}</title>
      </Helmet>

      {/* ── Hero header ── */}
      <div style={{
        borderRadius: "18px",
        background: "linear-gradient(135deg, #0f0e17 0%, #1a1830 60%, #0c1a2e 100%)",
        padding: isMobile ? "24px 20px" : "28px 32px",
        marginBottom: "28px",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", right: isMobile ? "-10px" : "32px", top: "50%",
          transform: "translateY(-50%)",
          opacity: 0.06, userSelect: "none", lineHeight: 1,
          pointerEvents: "none", color: "white",
        }}>
          <Presentation size={isMobile ? 80 : 110} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px", position: "relative", zIndex: 1 }}>
          <button
            type="button"
            onClick={() => navigate("/admin/materi-interaktif")}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: "36px", height: "36px", borderRadius: "10px",
              border: "1px solid rgba(255,255,255,.15)",
              background: "rgba(255,255,255,.08)",
              color: "rgba(255,255,255,.7)", cursor: "pointer",
              transition: "all .15s", flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,.15)"; e.currentTarget.style.color = "white"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,.08)"; e.currentTarget.style.color = "rgba(255,255,255,.7)"; }}
          >
            <ArrowLeft size={16} />
          </button>
          <h1 style={{ fontSize: isMobile ? "20px" : "22px", fontWeight: "800", color: "white", letterSpacing: "-0.4px", margin: 0 }}>
            {isEdit ? "Edit Materi Interaktif" : "Tambah Materi Interaktif"}
          </h1>
        </div>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div style={{ background: "#fff3f0", border: "1px solid #fca5a5", color: "#b91c1c", fontSize: "14px", borderRadius: "12px", padding: "12px 16px", marginBottom: "20px" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

        {/* ── Lokasi ── */}
        <SectionCard label="Lokasi" accent="#7c3aed" isMobile={isMobile}>
          <LokasiSoal
            form={form}
            setForm={setForm}
            struktur={struktur}
            selected={selected}
            setSelected={setSelected}
            loadingStruktur={loadingStruktur}
            isMobile={isMobile}
          />
        </SectionCard>

        {/* ── Informasi ── */}
        <SectionCard label="Informasi" accent="#2563eb" isMobile={isMobile}>
          <FormField label="Judul" required>
            <TextInput
              value={form.judul}
              onChange={v => setForm(f => ({ ...f, judul: v }))}
              placeholder="Judul materi interaktif..."
              autoFocus={!isEdit}
            />
          </FormField>
        </SectionCard>

        {/* ── Slides ── */}
        <SectionCard label="Slides" accent="#b4b2a9" isMobile={isMobile}>
          <p style={{ fontSize: "13px", color: "#6b6860", marginTop: 0, marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}>
            <Code2 size={14} /> Tulis HTML + JS mentah untuk tiap slide. Kode dirender di iframe terisolasi (sandboxed) di halaman publik.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "12px" }}>
            {form.slides.map((slide, i) => (
              <SlideCard
                key={i}
                index={i}
                total={form.slides.length}
                slide={slide}
                onChange={html => handleSlideChange(i, html)}
                onRemove={() => handleSlideRemove(i)}
                onMoveUp={() => handleSlideMove(i, -1)}
                onMoveDown={() => handleSlideMove(i, 1)}
                isMobile={isMobile}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleSlideAdd}
            style={{
              display: "flex", alignItems: "center", gap: "7px",
              padding: "9px 16px", borderRadius: "10px",
              border: "1.5px dashed #c8c6be", background: "transparent",
              color: "#6b6860", fontSize: "13.5px", fontWeight: "600",
              cursor: "pointer", fontFamily: "inherit", transition: "all .15s",
              width: "100%", justifyContent: "center",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#0f0e17"; e.currentTarget.style.color = "#0f0e17"; e.currentTarget.style.background = "#f2efe8"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#c8c6be"; e.currentTarget.style.color = "#6b6860"; e.currentTarget.style.background = "transparent"; }}
          >
            <Plus size={15} /> Tambah Slide
          </button>
        </SectionCard>

        {/* ── Pengaturan ── */}
        <SectionCard label="Pengaturan" accent="#f5a623" isMobile={isMobile}>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "14px", fontWeight: "600", color: "#0f0e17", marginBottom: "3px" }}>Urutan</div>
                <div style={{ fontSize: "13px", color: "#6b6860" }}>Materi dengan urutan lebih kecil tampil lebih dulu (0, 1, 2, …).</div>
              </div>
              <input
                type="number"
                min="0"
                value={form.urutan}
                onChange={e => setForm(f => ({ ...f, urutan: Math.max(0, parseInt(e.target.value) || 0) }))}
                style={{ width: "80px", padding: "8px 10px", borderRadius: "9px", border: "1px solid #e2ddd5", fontSize: "14px", fontFamily: "inherit", color: "#0f0e17", outline: "none", textAlign: "center" }}
                onFocus={e => (e.target.style.borderColor = "#f5a623")}
                onBlur={e => (e.target.style.borderColor = "#e2ddd5")}
              />
            </div>
            <div style={{ height: "1px", background: "#f0ede6" }} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: "14px", fontWeight: "600", color: "#0f0e17", marginBottom: "3px" }}>Status Publish</div>
                <div style={{ fontSize: "13px", color: "#6b6860" }}>Butuh minimal 1 slide berisi konten sebelum bisa dipublikasikan.</div>
              </div>
              <ToggleSwitch
                checked={form.is_published === 1}
                onChange={() => setForm(f => ({ ...f, is_published: f.is_published === 1 ? 0 : 1 }))}
              />
            </div>
          </div>
        </SectionCard>

        {/* ── Action buttons ── */}
        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", paddingTop: "4px" }}>
          <button
            type="button"
            onClick={() => navigate("/admin/materi-interaktif")}
            style={{ padding: "10px 22px", borderRadius: "10px", border: "1px solid #e2ddd5", background: "white", fontSize: "14px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit", color: "#0f0e17" }}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            style={{ display: "flex", alignItems: "center", gap: "7px", padding: "10px 22px", borderRadius: "10px", border: "none", background: loading ? "#f5a07a" : "#e84c2b", color: "white", fontSize: "14px", fontWeight: "700", cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", boxShadow: loading ? "none" : "0 4px 14px rgba(232,76,43,.3)", transition: "all .15s" }}
          >
            <Save size={15} />
            {loading ? "Menyimpan..." : (isEdit ? "Simpan Perubahan" : "Tambah Materi Interaktif")}
          </button>
        </div>
      </form>
    </div>
  );
}
