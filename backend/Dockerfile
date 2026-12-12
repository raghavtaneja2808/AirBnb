FROM ghcr.io/astral-sh/uv:0.12.7-debian-slim

# Use uv's own Python: it bundles a newer SQLite than the one Debian ships.
ENV UV_PYTHON_INSTALL_DIR=/opt/python \
    UV_PYTHON_PREFERENCE=only-managed \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PATH="/srv/.venv/bin:$PATH"

WORKDIR /srv

# Dependencies come first, so a code change does not reinstall them.
COPY pyproject.toml uv.lock .python-version ./
RUN uv sync --locked --no-dev

COPY app ./app

# Run as a normal user. /data is where the database volume is mounted.
RUN useradd --uid 1000 --create-home stays && mkdir /data && chown stays /data
USER stays

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
