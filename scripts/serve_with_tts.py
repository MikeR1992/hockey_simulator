#!/usr/bin/env python3
"""
Dual-stack static server for `hockey_simulator` with local `/api/tts` support.

If the companion `MEHL` server is running locally on `127.0.0.1:8001`, `/api/tts*`
requests are forwarded directly to its warmed-up Piper neural TTS engine (sharing
its in-memory WAV cache and zero extra RAM). Otherwise, if `piper-tts` is installed
locally, it synthesizes directly on demand.
"""

import http.server
import json
import os
import socket
import urllib.error
import urllib.request

PORT = int(os.environ.get("PORT", "8000"))
MEHL_TTS_UPSTREAM = os.environ.get("MEHL_TTS_UPSTREAM", "http://127.0.0.1:8001")
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


class DualStackServer(http.server.ThreadingHTTPServer):
    address_family = socket.AF_INET6

    def server_bind(self):
        self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        super().server_bind()


class SimRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        clean_path = self.path.split("?", 1)[0].lower()
        if clean_path in ("", "/") or clean_path.endswith((".html", ".js", ".mjs", ".css", ".json")):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass

    def _proxy_tts(self, method: str):
        body = None
        headers = {}
        if method == "POST":
            length = int(self.headers.get("Content-Length", "0") or "0")
            body = self.rfile.read(length) if length > 0 else b""
            headers["Content-Type"] = self.headers.get("Content-Type", "application/json")

        req = urllib.request.Request(
            f"{MEHL_TTS_UPSTREAM}{self.path}",
            data=body,
            headers=headers,
            method=method,
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = resp.read()
                ctype = resp.headers.get("Content-Type", "application/octet-stream")
                self.send_response(resp.status)
                self.send_header("Content-Type", ctype)
                self.send_header("Content-Length", str(len(data)))
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as exc:
            err_body = exc.read()
            self.send_response(exc.code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err_body)))
            self.end_headers()
            self.wfile.write(err_body)
        except Exception as exc:
            payload = json.dumps({"available": False, "error": str(exc)}).encode("utf-8")
            self.send_response(503)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

    def do_GET(self):
        if self.path.startswith("/api/tts"):
            self._proxy_tts("GET")
            return
        super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/tts"):
            self._proxy_tts("POST")
            return
        self.send_error(404)


if __name__ == "__main__":
    os.chdir(ROOT_DIR)
    print(f"Serving hockey_simulator on [::]:{PORT} (TTS upstream: {MEHL_TTS_UPSTREAM})", flush=True)
    with DualStackServer(("::", PORT), SimRequestHandler) as httpd:
        httpd.serve_forever()
