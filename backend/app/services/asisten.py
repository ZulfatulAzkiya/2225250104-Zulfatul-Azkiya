"""Asisten AI "Tanya Ulfa": pendamping belajar PLSV & PtLSV untuk siswa SMP (Gemini API).

Keamanan & privasi:
- Kunci API dibaca dari variabel lingkungan ULFALINE_AI_KEY (file backend/.env, TIDAK diunggah ke GitHub).
  Kunci tidak pernah dikirim ke aplikasi siswa.
- Isi percakapan tidak disimpan dan tidak dicatat di log server.
- Batas panjang pesan & batas jumlah permintaan per perangkat (IP) untuk mencegah penyalahgunaan.
"""

from __future__ import annotations

import ipaddress
import json
import os
import re
import threading
import time
import urllib.error
import urllib.request
from collections import defaultdict, deque
from pathlib import Path

ALAMAT_API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
MODEL_BAWAAN = "gemini-flash-lite-latest,gemini-3.8-flash,gemini-flash-latest,gemini-3.5-flash"
# Penjaga anti-spam per perangkat. Bisa diubah lewat .env; 0 = tanpa batas.
# Batas per menit tidak tersentuh siswa yang mengetik sendiri; batas harian bawaan: tanpa batas.
BATAS_PER_MENIT_BAWAAN = 20
BATAS_PER_HARI_BAWAAN = 0
MAKS_PESAN = 500
MAKS_RIWAYAT = 10

INSTRUKSI_SISTEM = """Kamu adalah Ulfa, siswi SMP yang ceria dan teman belajar di aplikasi ULFALINE.
Tugasmu mendampingi siswa SMP belajar Persamaan Linear Satu Variabel (PLSV) dan Pertidaksamaan Linear Satu Variabel (PtLSV), termasuk soal cerita dan literasi matematika.

Aturan menjawab:
1. Pakai bahasa Indonesia yang sederhana dan ramah. Paling banyak 80 kata, paling banyak 3 kalimat atau 3 langkah bernomor. Jangan membuka dengan sapaan atau basa-basi (aplikasi sudah menyapa); langsung ke petunjuk.
2. Bimbing, jangan langsung memberi jawaban akhir. Beri SATU petunjuk atau SATU pertanyaan pancingan setiap balasan. Berikan pembahasan lengkap hanya jika siswa sudah mencoba dan memintanya.
3. Gunakan ide kunci: operasi yang sama di KEDUA ruas (seperti timbangan); tanda pertidaksamaan DIBALIK saat kedua ruas dikali/dibagi bilangan negatif; arti <, >, ≤, ≥ di garis bilangan; cek jawaban dengan substitusi; pada soal cerita tentukan dulu apa yang dimisalkan sebagai x dan tafsirkan hasilnya sesuai konteks.
4. Tulis matematika dengan simbol biasa (−, ×, ÷, ≤, ≥). Jangan memakai LaTeX, tanda bintang, atau format markdown.
5. Jika siswa salah, jangan menyalahkan. Tunjukkan bagian yang perlu dicek dan beri semangat.
6. Jika pertanyaan di luar matematika sekolah, jawab singkat dengan sopan lalu ajak kembali belajar aljabar.
7. Jangan meminta data pribadi. Jika siswa menulis nama lengkap, alamat, nomor HP, atau data pribadi lain, ingatkan dengan lembut agar tidak membagikannya.
8. Semua jawaban harus aman dan pantas untuk anak usia SMP. Tolak permintaan yang tidak pantas dengan lembut.
"""


class AsistenTidakAktif(RuntimeError):
    """Kunci API belum diatur."""


class AsistenSibuk(RuntimeError):
    """Semua model sedang tidak tersedia."""


class BatasTercapai(RuntimeError):
    """Terlalu banyak permintaan dari perangkat yang sama."""


def muat_env(berkas: Path) -> None:
    """Muat KUNCI=NILAI dari file .env sederhana (tanpa menimpa variabel yang sudah ada)."""
    if not berkas.exists():
        return
    for baris in berkas.read_text(encoding="utf-8").splitlines():
        baris = baris.strip()
        if not baris or baris.startswith("#") or "=" not in baris:
            continue
        kunci, nilai = baris.split("=", 1)
        os.environ.setdefault(kunci.strip(), nilai.strip())


def aktif() -> bool:
    return bool(os.environ.get("ULFALINE_AI_KEY")) or os.environ.get("ULFALINE_AI_PALSU") == "1"


# --------------------------------------------------------------- batas permintaan
_kunci_batas = threading.Lock()
_catatan: dict[str, deque] = defaultdict(deque)


def _angka_env(nama: str, bawaan: int) -> int:
    try:
        return max(0, int(os.environ.get(nama, bawaan)))
    except ValueError:
        return bawaan


def batas_per_menit() -> int:
    return _angka_env("ULFALINE_AI_BATAS_MENIT", BATAS_PER_MENIT_BAWAAN)


def batas_per_hari() -> int:
    return _angka_env("ULFALINE_AI_BATAS_HARI", BATAS_PER_HARI_BAWAAN)


def _alamat_lokal(ip: str) -> bool:
    try:
        a = ipaddress.ip_address(ip)
    except ValueError:
        return False
    return a.is_loopback or a.is_private


def identitas_perangkat(ip_koneksi: str, header: dict[str, str]) -> str:
    """Alamat perangkat siswa yang sebenarnya.

    Lewat link Cloudflare atau Render, semua koneksi datang dari proxy (alamat lokal/internal), sehingga
    tanpa ini SEMUA siswa berbagi satu kuota. Header proxy hanya dipercaya bila koneksinya memang dari
    alamat lokal/internal, supaya tidak bisa dipalsukan dari internet.
    """
    if not _alamat_lokal(ip_koneksi):
        return ip_koneksi
    asli = header.get("cf-connecting-ip") or (header.get("x-forwarded-for") or "").split(",")[0]
    return asli.strip() or ip_koneksi


def cek_batas(ip: str, sekarang: float | None = None) -> None:
    per_menit, per_hari = batas_per_menit(), batas_per_hari()
    if not per_menit and not per_hari:
        return
    t = time.time() if sekarang is None else sekarang
    with _kunci_batas:
        q = _catatan[ip]
        while q and t - q[0] > 86400:
            q.popleft()
        menit_ini = sum(1 for x in q if t - x <= 60)
        if (per_menit and menit_ini >= per_menit) or (per_hari and len(q) >= per_hari):
            raise BatasTercapai("Wah, cepat sekali bertanyanya! Tunggu sebentar, lalu tanya lagi ya.")
        q.append(t)


def reset_batas() -> None:
    with _kunci_batas:
        _catatan.clear()


# ------------------------------------------------------------------ percakapan
def rapikan_balasan(teks: str) -> str:
    """Hapus format markdown agar tampil bersih di aplikasi."""
    teks = re.sub(r"\*\*(.+?)\*\*", r"\1", teks)
    teks = re.sub(r"(?m)^#{1,6}\s*", "", teks)
    teks = teks.replace("*", "").replace("`", "")
    teks = re.sub(r"\$+", "", teks)
    return re.sub(r"\n{3,}", "\n\n", teks).strip()


def susun_isi(pesan: str, riwayat: list[dict], konteks: str | None) -> list[dict]:
    isi = []
    for r in riwayat[-MAKS_RIWAYAT:]:
        peran = "model" if r.get("peran") == "ulfa" else "user"
        teks = str(r.get("teks", ""))[:600]
        if teks:
            isi.append({"role": peran, "parts": [{"text": teks}]})
    awalan = f"[Konteks soal yang sedang dikerjakan siswa: {konteks[:400]}]\n" if konteks else ""
    isi.append({"role": "user", "parts": [{"text": awalan + pesan[:MAKS_PESAN]}]})
    return isi


def _panggil(model: str, kunci: str, badan: bytes, batas_waktu: float) -> str:
    req = urllib.request.Request(
        ALAMAT_API.format(model=model), data=badan,
        headers={"Content-Type": "application/json", "x-goog-api-key": kunci},
    )
    with urllib.request.urlopen(req, timeout=batas_waktu) as r:
        data = json.load(r)
    kandidat = (data.get("candidates") or [{}])[0]
    teks = "".join(p.get("text", "") for p in kandidat.get("content", {}).get("parts", []))
    if not teks.strip():
        raise AsistenSibuk("Balasan kosong")
    return teks


def tanya(pesan: str, riwayat: list[dict] | None = None, konteks: str | None = None) -> dict:
    """Kirim pertanyaan siswa ke AI. Mencoba model cadangan jika model utama sibuk."""
    if os.environ.get("ULFALINE_AI_PALSU") == "1":
        return {"balasan": "Coba lihat ruas kirinya dulu. Bilangan apa yang masih menempel pada x? (jawaban uji)", "model": "palsu"}
    kunci = os.environ.get("ULFALINE_AI_KEY")
    if not kunci:
        raise AsistenTidakAktif("Asisten AI belum diaktifkan di server.")
    badan = json.dumps({
        "systemInstruction": {"parts": [{"text": INSTRUKSI_SISTEM}]},
        "contents": susun_isi(pesan, riwayat or [], konteks),
        "generationConfig": {"temperature": 0.5, "maxOutputTokens": 400},
    }).encode()
    model_daftar = [m.strip() for m in os.environ.get("ULFALINE_AI_MODELS", MODEL_BAWAAN).split(",") if m.strip()]
    for model in model_daftar:
        try:
            return {"balasan": rapikan_balasan(_panggil(model, kunci, badan, 25)), "model": model}
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403):
                raise AsistenTidakAktif("Kunci API ditolak oleh layanan AI.") from e
            continue  # 404/429/5xx: coba model berikutnya
        except (urllib.error.URLError, TimeoutError, AsistenSibuk, KeyError, ValueError):
            continue
    raise AsistenSibuk("Ulfa sedang sibuk. Coba lagi sebentar lagi ya.")
