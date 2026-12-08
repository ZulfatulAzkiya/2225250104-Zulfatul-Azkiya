// Klien "Tanya Ulfa" (asisten AI). Kunci API TIDAK ada di sini: aplikasi hanya memanggil server ULFALINE,
// lalu server yang menghubungi layanan AI.
// Alamat server diatur di data/konfigurasi.json → "serverAI" ("" = server yang sama dengan aplikasi).

import { muatJson } from './api.js';

let basis = null;

/** true jika halaman ini disajikan oleh server ULFALINE sendiri (localhost, link Cloudflare, Render). */
async function adaServerDiSini() {
  try {
    const r = await fetch('api/tanya-ulfa/status', { signal: batasWaktu(4000) });
    return r.ok;
  } catch {
    return false;
  }
}

/**
 * Alamat server AI. Server di tempat yang sama selalu diutamakan; "serverAI" dari konfigurasi
 * hanya dipakai bila aplikasi dibuka dari hosting statis (mis. GitHub Pages) yang tidak punya /api.
 */
async function alamat() {
  if (basis === null) {
    let konfigurasi = '';
    try {
      konfigurasi = (await muatJson('data/konfigurasi.json')).serverAI || '';
    } catch {
      konfigurasi = '';
    }
    basis = konfigurasi && !(await adaServerDiSini()) ? konfigurasi : '';
    if (basis && !basis.endsWith('/')) basis += '/';
  }
  return basis;
}

function batasWaktu(ms) {
  const c = new AbortController();
  setTimeout(() => c.abort(), ms);
  return c.signal;
}

/** true jika server ULFALINE dengan asisten AI siap dipakai. */
export async function statusAI() {
  try {
    // Server gratis (mis. Render) bisa "tidur" dan butuh ±1 menit untuk bangun, jadi tunggu cukup lama.
    const r = await fetch(`${await alamat()}api/tanya-ulfa/status`, { signal: batasWaktu(60000) });
    if (!r.ok) return false;
    return Boolean((await r.json()).aktif);
  } catch {
    return false;
  }
}

/** Kirim pertanyaan; riwayat = [{peran: 'siswa'|'ulfa', teks}]. Mengembalikan teks balasan Ulfa. */
export async function tanyaUlfa(pesan, riwayat = [], konteks = null) {
  let r;
  try {
    r = await fetch(`${await alamat()}api/tanya-ulfa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pesan, riwayat: riwayat.slice(-10), konteks }),
      signal: batasWaktu(70000),
    });
  } catch {
    throw new Error('Tidak bisa terhubung ke Ulfa. Periksa koneksi internet, lalu coba lagi.');
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.detail?.pesan || 'Ulfa belum bisa menjawab sekarang. Coba lagi sebentar lagi ya.');
  return d.balasan;
}
