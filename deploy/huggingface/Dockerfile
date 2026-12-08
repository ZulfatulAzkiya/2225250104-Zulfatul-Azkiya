# ULFALINE di Hugging Face Spaces (gratis, tanpa kartu kredit).
# Space hanya berisi file ini + README.md; kode diambil langsung dari GitHub setiap kali Space dibangun ulang.
# Kunci AI TIDAK ditulis di sini: isi ULFALINE_AI_KEY sebagai "Secret" di Settings Space.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

# Hugging Face menjalankan container sebagai pengguna dengan UID 1000.
RUN useradd -m -u 1000 user
WORKDIR /home/user/ulfaline

# ADD dengan URL selalu mengunduh ulang, jadi "Factory rebuild" mengambil kode terbaru dari GitHub.
ADD https://github.com/ZulfatulAzkiya/2225250104-Zulfatul-Azkiya/archive/refs/heads/main.tar.gz /tmp/ulfaline.tar.gz
RUN tar -xzf /tmp/ulfaline.tar.gz --strip-components=1 --wildcards \
        '*/backend/app' '*/backend/requirements.txt' '*/frontend' \
    && rm /tmp/ulfaline.tar.gz \
    && pip install --no-cache-dir -r backend/requirements.txt \
    && chown -R user:user /home/user/ulfaline

USER user
WORKDIR /home/user/ulfaline/backend
EXPOSE 7860
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860", "--proxy-headers", "--forwarded-allow-ips=*"]
