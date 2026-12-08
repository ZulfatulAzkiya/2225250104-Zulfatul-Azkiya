"""Titik masuk Vercel (fungsi Python tanpa server) untuk API ULFALINE, termasuk Tanya Ulfa.

Halaman web disajikan langsung oleh Vercel dari folder frontend/ (lihat vercel.json);
fungsi ini hanya menangani alamat /api/*. Kunci AI dibaca dari Environment Variables di Vercel.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from app.main import app  # noqa: E402,F401  (Vercel mencari variabel ASGI bernama "app")
