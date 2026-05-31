// ──────────────────────────────────────────────────────────────
//  Backend Rekap Nilai — Netlify Function (v2)
//  Penyimpanan: Netlify Blobs (key-value, bawaan Netlify, gratis)
//
//  Endpoint: /.netlify/functions/data
//    GET            → kembalikan SEMUA data ({ key: value, ... })
//    GET ?key=NAMA  → kembalikan satu data
//    POST {key,value} → simpan satu data
//
//  Tidak butuh database eksternal. Saat di-deploy ke Netlify,
//  kredensial Blobs disuntikkan otomatis.
// ──────────────────────────────────────────────────────────────
import { getStore } from "@netlify/blobs";

// "strong" = setelah guru menyimpan, data langsung terbaca (tanpa delay).
const STORE_NAME = "rekap-nilai";

// Hanya izinkan key sesuai pola aplikasi (mencegah penulisan sembarangan
// karena endpoint ini publik). Pola: rekap_mapel, rekap_tahun, rekap_<tahun>_<semester>
function isValidKey(key) {
  if (typeof key !== "string") return false;
  if (key === "rekap_mapel" || key === "rekap_tahun") return true;
  return /^rekap_\d{4}_[12]$/.test(key);
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

export default async (req) => {
  // Preflight CORS (hanya relevan jika diakses lintas-domain)
  if (req.method === "OPTIONS") {
    return new Response("", { status: 204, headers: CORS });
  }

  let store;
  try {
    store = getStore({ name: STORE_NAME, consistency: "strong" });
  } catch (err) {
    return json({ error: "Blobs store tidak tersedia", detail: String(err) }, 500);
  }

  // ── BACA ──────────────────────────────────────────────
  if (req.method === "GET") {
    const url = new URL(req.url);
    const key = url.searchParams.get("key");

    try {
      // Satu key
      if (key) {
        if (!isValidKey(key)) return json({ error: "key tidak valid" }, 400);
        const value = await store.get(key, { type: "json" });
        return json({ key, value });
      }

      // Semua key sekaligus (dipakai saat halaman pertama kali dimuat)
      const { blobs } = await store.list();
      const entries = await Promise.all(
        blobs.map(async (b) => [b.key, await store.get(b.key, { type: "json" })])
      );
      return json(Object.fromEntries(entries));
    } catch (err) {
      return json({ error: "Gagal membaca data", detail: String(err) }, 500);
    }
  }

  // ── SIMPAN ────────────────────────────────────────────
  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Body JSON tidak valid" }, 400);
    }

    const { key, value } = body || {};
    if (!isValidKey(key)) return json({ error: "key tidak valid" }, 400);
    if (value === undefined) return json({ error: "value wajib diisi" }, 400);

    try {
      await store.setJSON(key, value);
      return json({ ok: true, key });
    } catch (err) {
      return json({ error: "Gagal menyimpan data", detail: String(err) }, 500);
    }
  }

  return json({ error: "Method tidak diizinkan" }, 405);
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}
