#!/usr/bin/env python3
"""Hirasa local server.

Serves the Hirasa app and saves learner progress to a file on this computer
(~/.hirasa/progress.json), so progress no longer depends on the browser, the
address, or whether the browser clears its data.

Standard library only. Listens on this computer only (127.0.0.1).

Security:
  * binds to 127.0.0.1, so other machines on the network cannot connect;
  * answers only to Host: localhost / 127.0.0.1 / 0.0.0.0 on our port, which
    blocks DNS-rebinding attacks from malicious websites;
  * writes require a same-origin Origin header and a JSON content type, so other
    websites cannot change your progress (no CORS headers are ever sent);
  * dotfiles (e.g. .git) and directory listings are never served;
  * saved data is size-limited, validated, written atomically, and the previous
    version is kept as progress.json.bak. Files are readable by you only.
"""
import argparse
import http.server
import json
import os
import shutil
import socketserver
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit

APP_DIR = Path(__file__).resolve().parent
ALLOWED_KEYS = {
    "hirasa_done", "hirasa_profile", "hirasa_activity", "hirasa_scores",
    "hirasa_daily", "hirasa_set", "hirasa_model",
}
MAX_BODY = 2 * 1024 * 1024  # 2 MB
LOCAL_HOSTS = {"localhost", "127.0.0.1", "0.0.0.0"}


def default_data_dir() -> Path:
    if os.name == "nt":
        base = os.environ.get("APPDATA") or str(Path.home())
        return Path(base) / "Hirasa"
    return Path.home() / ".hirasa"


def pretty_path(p: Path) -> str:
    try:
        return "~/" + str(p.relative_to(Path.home())).replace("\\", "/")
    except ValueError:
        return str(p)


class Store:
    def __init__(self, data_dir: Path):
        self.dir = data_dir
        self.file = data_dir / "progress.json"
        self.dir.mkdir(parents=True, exist_ok=True)
        try:
            os.chmod(self.dir, 0o700)
        except OSError:
            pass

    def read(self) -> dict:
        try:
            with open(self.file, encoding="utf-8") as f:
                doc = json.load(f)
            if isinstance(doc, dict) and isinstance(doc.get("data"), dict):
                return doc
        except FileNotFoundError:
            pass
        except (OSError, ValueError):
            # Corrupt file: fall back to the last good backup if there is one.
            try:
                with open(self.file.with_suffix(".json.bak"), encoding="utf-8") as f:
                    doc = json.load(f)
                if isinstance(doc, dict) and isinstance(doc.get("data"), dict):
                    return doc
            except (OSError, ValueError):
                pass
        return {"app": "hirasa", "version": 1, "data": {}}

    def write(self, doc: dict) -> None:
        if self.file.exists():
            try:  # copy (not move) so a crash mid-save never leaves you without a file
                shutil.copy2(self.file, self.file.with_suffix(".json.bak"))
            except OSError:
                pass
        fd, tmp = tempfile.mkstemp(dir=self.dir, prefix=".progress-", suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(doc, f, ensure_ascii=False, indent=1)
            try:
                os.chmod(tmp, 0o600)
            except OSError:
                pass
            os.replace(tmp, self.file)
        except Exception:
            try:
                os.unlink(tmp)
            except OSError:
                pass
            raise


def validate(doc) -> dict:
    """Accept only a Hirasa snapshot: {app, version, data:{allowed key: JSON-ish string}}."""
    if not isinstance(doc, dict) or doc.get("app") != "hirasa" or not isinstance(doc.get("data"), dict):
        raise ValueError("not a Hirasa snapshot")
    clean = {}
    for k, v in doc["data"].items():
        if k in ALLOWED_KEYS and isinstance(v, str) and len(v) <= MAX_BODY:
            clean[k] = v
    return {
        "app": "hirasa",
        "version": 1,
        "savedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "cleared": bool(doc.get("cleared")) and not clean,
        "data": clean,
    }


def make_handler(store: Store, port: int):
    allowed_hosts = {f"{h}:{port}" for h in LOCAL_HOSTS}
    allowed_origins = {f"http://{h}:{port}" for h in LOCAL_HOSTS}

    class Handler(http.server.SimpleHTTPRequestHandler):
        server_version = "Hirasa"
        sys_version = ""

        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(APP_DIR), **kw)

        # ---- helpers -------------------------------------------------------
        def end_headers(self):
            # Never cache: files are tiny and local, and updates must show on a normal reload.
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            super().end_headers()

        def _json(self, code: int, obj) -> None:
            body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _host_ok(self) -> bool:
            return (self.headers.get("Host") or "").lower() in allowed_hosts

        def _reject_host(self) -> None:
            self._json(403, {"error": f"Hirasa only answers at http://localhost:{port}/"})

        # ---- routing -------------------------------------------------------
        def do_GET(self):
            if not self._host_ok():
                return self._reject_host()
            path = urlsplit(self.path).path
            if path == "/api/health":
                return self._json(200, {"app": "hirasa", "ok": True, "file": pretty_path(store.file)})
            if path == "/api/progress":
                doc = store.read()
                doc["file"] = pretty_path(store.file)
                return self._json(200, doc)
            if any(part.startswith(".") for part in path.split("/") if part):
                return self.send_error(404)
            del self.headers["If-Modified-Since"]  # always send the current file, never "304 not modified"
            return super().do_GET()

        def do_HEAD(self):
            if not self._host_ok():
                return self._reject_host()
            return super().do_HEAD()

        def do_PUT(self):
            if not self._host_ok():
                return self._reject_host()
            if urlsplit(self.path).path != "/api/progress":
                return self.send_error(404)
            if self.headers.get("Origin") not in allowed_origins:
                return self._json(403, {"error": "cross-origin writes are not allowed"})
            if not (self.headers.get("Content-Type") or "").startswith("application/json"):
                return self._json(415, {"error": "expected application/json"})
            try:
                length = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                length = -1
            if length <= 0 or length > MAX_BODY:
                return self._json(413, {"error": "bad or too large body"})
            try:
                doc = validate(json.loads(self.rfile.read(length).decode("utf-8")))
                store.write(doc)
            except ValueError as e:
                return self._json(400, {"error": str(e)})
            except OSError as e:
                return self._json(500, {"error": f"could not save progress: {e.strerror}"})
            return self._json(200, {"ok": True, "savedAt": doc["savedAt"]})

        def do_POST(self):
            return self.send_error(405)

        def do_OPTIONS(self):  # no CORS, ever
            return self.send_error(405)

        def list_directory(self, path):  # never list folders
            self.send_error(404)
            return None

        def log_message(self, fmt, *args):
            if os.environ.get("HIRASA_QUIET"):
                return
            super().log_message(fmt, *args)

    return Handler


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    ap = argparse.ArgumentParser(description="Run Hirasa locally.")
    ap.add_argument("--port", type=int, default=int(os.environ.get("HIRASA_PORT", "5400")))
    ap.add_argument("--data-dir", default=os.environ.get("HIRASA_DATA_DIR") or str(default_data_dir()))
    args = ap.parse_args()

    store = Store(Path(args.data_dir).expanduser())
    try:
        httpd = Server(("127.0.0.1", args.port), make_handler(store, args.port))
    except OSError as e:
        print(f"Could not start Hirasa on port {args.port}: {e.strerror}", file=sys.stderr)
        sys.exit(1)
    print(f"Hirasa running at http://localhost:{args.port}/  (progress: {pretty_path(store.file)})", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
