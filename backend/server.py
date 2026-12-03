"""Backend HTTP server for branchwitness-watch — a Kiro Crew app.

Exposes stateful SHA tracking, Z3 formal verification alerts, and on-demand scan
endpoints consumed by the Kiro Crew dashboard UI card and scheduled cron watcher.
"""

from __future__ import annotations

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

from watcher import load_state, run_stateful_watch_scan

PORT = int(os.environ.get("PORT", 9100))
APP_NAME = os.environ.get("KIROCREW_APP_NAME", "branchwitness-watch")


VERSION = "1.1.0"


class Handler(BaseHTTPRequestHandler):
    # The Kiro Crew gateway reverse-proxies the UI's /apps/<app>/api/<path> calls to this
    # process as /api/<path> (see app.json permissions.api).
    def _route(self) -> str:
        return urlsplit(self.path).path

    def do_GET(self):
        path = self._route()
        if path in ("/health", "/api/health"):
            self._json(200, {"status": "ok", "app": APP_NAME, "version": VERSION})
        elif path == "/api/status":
            state = load_state()
            self._json(
                200,
                {
                    "app": APP_NAME,
                    "version": VERSION,
                    "scanCount": state.get("scanCount", 0),
                    "lastScanAt": state.get("lastScanAt"),
                    "alertCount": len(state.get("latestAlerts", [])),
                },
            )
        elif path == "/api/state":
            self._json(200, load_state())
        else:
            self._json(404, {"error": "not found", "path": path})

    def do_POST(self):
        path = self._route()
        if path == "/api/scan":
            try:
                state = run_stateful_watch_scan()
            except Exception as exc:
                self._json(500, {"error": f"scan failed: {exc}"})
                return
            self._json(200, state)
        else:
            self._json(404, {"error": "not found", "path": path})

    def _json(self, code: int, data: dict):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    allow_reuse_address = not sys.platform.startswith("win")


if __name__ == "__main__":
    print(f"{APP_NAME} backend listening on 127.0.0.1:{PORT}", flush=True)
    Server(("127.0.0.1", PORT), Handler).serve_forever()
