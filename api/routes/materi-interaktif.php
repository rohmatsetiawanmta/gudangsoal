<?php
// api/routes/materi-interaktif.php — public endpoint, no auth required

// GET /materi-interaktif  — list published materi interaktif, optional ?subtopik_id=
if ($uri === '/materi-interaktif' && $method === 'GET') {
  $subtopik_id = isset($_GET['subtopik_id']) && $_GET['subtopik_id'] !== '' ? (int) $_GET['subtopik_id'] : null;

  $where  = ['mi.is_published = 1'];
  $params = [];
  if ($subtopik_id !== null) { $where[] = 'mi.subtopik_id = ?'; $params[] = $subtopik_id; }
  $whereClause = 'WHERE ' . implode(' AND ', $where);

  $stmt = $pdo->prepare("
    SELECT mi.id, mi.judul, mi.subtopik_id, mi.slides,
           st.nama AS subtopik,
           t.nama  AS topik,
           mp.nama AS mapel,
           sj.nama AS subjenjang,
           j.nama  AS jenjang
    FROM materi_interaktif mi
    JOIN subtopik   st ON mi.subtopik_id    = st.id
    JOIN topik       t ON st.topik_id      = t.id
    JOIN mapel      mp ON t.mapel_id       = mp.id
    JOIN subjenjang sj ON mp.subjenjang_id = sj.id
    JOIN jenjang     j ON sj.jenjang_id   = j.id
    $whereClause
    ORDER BY mi.urutan ASC, mi.judul ASC
  ");
  $stmt->execute($params);
  $rows = $stmt->fetchAll();

  $data = array_map(function ($r) {
    $slides = json_decode($r['slides'] ?? '[]', true) ?: [];
    return [
      'id'           => (int) $r['id'],
      'judul'        => $r['judul'],
      'subtopik_id'  => (int) $r['subtopik_id'],
      'jumlah_slide' => count($slides),
      'jenjang'      => $r['jenjang'],
      'subjenjang'   => $r['subjenjang'],
      'mapel'        => $r['mapel'],
      'topik'        => $r['topik'],
      'subtopik'     => $r['subtopik'],
    ];
  }, $rows);

  echo json_encode(['data' => $data]);
  exit;
}

// GET /materi-interaktif/:id
if (preg_match('#^/materi-interaktif/(\d+)$#', $uri, $m) && $method === 'GET') {
  $id = (int) $m[1];

  $stmt = $pdo->prepare("
    SELECT mi.id, mi.judul, mi.subtopik_id, mi.slides, mi.urutan,
           st.nama AS subtopik,
           t.nama  AS topik,
           mp.nama AS mapel,
           sj.nama AS subjenjang,
           j.nama  AS jenjang
    FROM materi_interaktif mi
    JOIN subtopik   st ON mi.subtopik_id    = st.id
    JOIN topik       t ON st.topik_id      = t.id
    JOIN mapel      mp ON t.mapel_id       = mp.id
    JOIN subjenjang sj ON mp.subjenjang_id = sj.id
    JOIN jenjang     j ON sj.jenjang_id   = j.id
    WHERE mi.id = ? AND mi.is_published = 1
  ");
  $stmt->execute([$id]);
  $materi = $stmt->fetch();

  if (!$materi) { http_response_code(404); echo json_encode(['error' => 'Materi interaktif tidak ditemukan']); exit; }

  $urutan = (int) $materi['urutan'];
  unset($materi['urutan']);
  $materi['id']          = (int) $materi['id'];
  $materi['subtopik_id'] = (int) $materi['subtopik_id'];
  $materi['slides']      = json_decode($materi['slides'] ?? '[]', true) ?: [];

  // prev/next within same subtopik, ordered by urutan then id
  $prev = $pdo->prepare("
    SELECT id, judul FROM materi_interaktif
    WHERE subtopik_id = ? AND is_published = 1
      AND (urutan < ? OR (urutan = ? AND id < ?))
    ORDER BY urutan DESC, id DESC LIMIT 1
  ");
  $prev->execute([$materi['subtopik_id'], $urutan, $urutan, $id]);
  $materi['prev'] = $prev->fetch() ?: null;

  $next = $pdo->prepare("
    SELECT id, judul FROM materi_interaktif
    WHERE subtopik_id = ? AND is_published = 1
      AND (urutan > ? OR (urutan = ? AND id > ?))
    ORDER BY urutan ASC, id ASC LIMIT 1
  ");
  $next->execute([$materi['subtopik_id'], $urutan, $urutan, $id]);
  $materi['next'] = $next->fetch() ?: null;

  echo json_encode($materi);
  exit;
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint tidak ditemukan']);
