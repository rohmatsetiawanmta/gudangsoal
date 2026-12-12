-- migration_materi_interaktif.sql
-- Tabel baru untuk fitur "Materi Interaktif": konten belajar berbentuk
-- slide-slide HTML+JS mentah (ditulis manual, bukan WYSIWYG), terpisah
-- dari fitur "Materi" (markdown-based) yang sudah ada di tabel `materi`.
-- Terikat ke taksonomi `subtopik` (sama seperti tabel `materi`).
--
-- CREATE TABLE IF NOT EXISTS: aman dijalankan ulang di DB yang tabelnya
-- sudah ada.
--
-- Tipe `subtopik_id` disamakan dengan `subtopik.id` (int(11) NOT NULL
-- AUTO_INCREMENT, PK) dan dengan pola `materi.subtopik_id` (int(11) NOT
-- NULL, FK ON DELETE CASCADE ke subtopik) — lihat schema/schema.sql baris
-- 231-240 (tabel materi) dan 659-666 + 1189-1190 (tabel subtopik + FK-nya).
--
-- Kolom `slides` memakai konvensi project untuk field JSON: longtext +
-- CHECK (json_valid(...)) + charset/collation utf8mb4_bin, mengikuti pola
-- `materi.highlights` (bukan `materi.pertanyaan` yang pakai tipe native
-- JSON dan menyimpang dari konvensi — jangan diikuti).

CREATE TABLE IF NOT EXISTS `materi_interaktif` (
  `id`           int(11) NOT NULL AUTO_INCREMENT,
  `subtopik_id`  int(11) NOT NULL,
  `judul`        varchar(255) NOT NULL,
  `slides`       longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`slides`)),
  `is_published` tinyint(1) NOT NULL DEFAULT 0,
  `urutan`       int(11) NOT NULL DEFAULT 0,
  `created_at`   timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at`   timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_subtopik_id` (`subtopik_id`),
  CONSTRAINT `materi_interaktif_ibfk_1` FOREIGN KEY (`subtopik_id`) REFERENCES `subtopik` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
