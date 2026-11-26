"""Asisten AI "Tanya Ulfa": diuji tanpa memanggil layanan AI sungguhan (urlopen dipalsukan)."""

import io
import json
import re
import subprocess
import urllib.error
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import asisten

AKAR = Path(__file__).resolve().parents[2]
klien = TestClient(app)


class _Respons(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


def _balasan(teks):
    return _Respons(json.dumps({"candidates": [{"content": {"parts": [{"text": teks}]}}]}).encode())


@pytest.fixture(autouse=True)
def bersih(monkeypatch):
    asisten.reset_batas()
    monkeypatch.delenv("ULFALINE_AI_PALSU", raising=False)
    monkeypatch.setenv("ULFALINE_AI_KEY", "kunci-uji")
    yield
    asisten.reset_batas()


def test_jawaban_dirapikan_dan_konteks_dikirim(monkeypatch):
    terkirim = {}

    def palsu(req, timeout):
        terkirim["url"] = req.full_url
        terkirim["kunci"] = req.headers.get("X-goog-api-key")
        terkirim["badan"] = json.loads(req.data)
        return _balasan("**Coba** kurangi kedua ruas dengan 3 dulu.")

    monkeypatch.setattr(asisten.urllib.request, "urlopen", palsu)
    r = klien.post("/api/tanya-ulfa", json={"pesan": "Bingung", "konteks": "Soal: 2x + 3 = 11"})
    assert r.status_code == 200
    assert r.json()["balasan"] == "Coba kurangi kedua ruas dengan 3 dulu."
    assert terkirim["kunci"] == "kunci-uji"
    assert "Soal: 2x + 3 = 11" in terkirim["badan"]["contents"][-1]["parts"][0]["text"]
    sistem = terkirim["badan"]["systemInstruction"]["parts"][0]["text"]
    for aturan in ["jangan langsung memberi jawaban akhir", "KEDUA ruas", "DIBALIK", "data pribadi", "aman dan pantas"]:
        assert aturan.lower() in sistem.lower()


def test_model_cadangan_dipakai_saat_sibuk(monkeypatch):
    dicoba = []

    def palsu(req, timeout):
        dicoba.append(req.full_url)
        if len(dicoba) < 3:
            raise urllib.error.HTTPError(req.full_url, 503, "sibuk", {}, io.BytesIO(b"{}"))
        return _balasan("Petunjuk: bagi kedua ruas dengan 2.")

    monkeypatch.setattr(asisten.urllib.request, "urlopen", palsu)
    r = klien.post("/api/tanya-ulfa", json={"pesan": "2x = 8 gimana?"})
    assert r.status_code == 200 and len(dicoba) == 3


def test_semua_model_sibuk(monkeypatch):
    def palsu(req, timeout):
        raise urllib.error.HTTPError(req.full_url, 503, "sibuk", {}, io.BytesIO(b"{}"))

    monkeypatch.setattr(asisten.urllib.request, "urlopen", palsu)
    r = klien.post("/api/tanya-ulfa", json={"pesan": "halo"})
    assert r.status_code == 503 and r.json()["detail"]["kode"] == "AI_SIBUK"


def test_tanpa_kunci_tidak_aktif(monkeypatch):
    monkeypatch.delenv("ULFALINE_AI_KEY")
    assert klien.get("/api/tanya-ulfa/status").json() == {"aktif": False}
    r = klien.post("/api/tanya-ulfa", json={"pesan": "halo"})
    assert r.status_code == 503 and r.json()["detail"]["kode"] == "AI_TIDAK_AKTIF"


def test_validasi_panjang_pesan():
    assert klien.post("/api/tanya-ulfa", json={"pesan": ""}).status_code == 422
    assert klien.post("/api/tanya-ulfa", json={"pesan": "x" * 501}).status_code == 422
    riwayat = [{"peran": "siswa", "teks": "a"}] * 11
    assert klien.post("/api/tanya-ulfa", json={"pesan": "a", "riwayat": riwayat}).status_code == 422


def test_batas_permintaan(monkeypatch):
    monkeypatch.setattr(asisten.urllib.request, "urlopen", lambda req, timeout: _balasan("ok"))
    kode = [klien.post("/api/tanya-ulfa", json={"pesan": "hai"}).status_code for _ in range(asisten.BATAS_PER_MENIT + 1)]
    assert kode[:-1] == [200] * asisten.BATAS_PER_MENIT and kode[-1] == 429


def test_kunci_tidak_pernah_ada_di_aplikasi_maupun_git():
    """Kunci API hanya boleh ada di backend/.env (diabaikan git), tidak di frontend atau repositori."""
    pola = re.compile(r"AIza[0-9A-Za-z_\-]{20,}|AQ\.[0-9A-Za-z_\-]{20,}")
    for berkas in (AKAR / "frontend").rglob("*"):
        if berkas.is_file() and berkas.suffix in {".js", ".json", ".html", ".css", ".webmanifest"}:
            assert not pola.search(berkas.read_text(encoding="utf-8", errors="ignore")), berkas
    terlacak = subprocess.run(["git", "ls-files", "--", "backend/.env", ".env"], cwd=AKAR, capture_output=True, text=True)
    assert terlacak.stdout.strip() == "", "backend/.env TIDAK boleh di-commit"
    diabaikan = subprocess.run(["git", "check-ignore", "-q", "backend/.env"], cwd=AKAR)
    assert diabaikan.returncode == 0


def test_rapikan_balasan():
    assert asisten.rapikan_balasan("## Judul\n**tebal** dan `kode` $x$") == "Judul\ntebal dan kode x"
