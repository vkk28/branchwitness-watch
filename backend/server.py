"""Backend HTTP server for branchwitness-watch — a Kiro Crew app.

Exposes stateful SHA tracking, Z3 formal verification alerts, and on-demand scan
endpoints consumed by the Kiro Crew dashboard UI card and scheduled cron watcher.
"""

from __future__ import annotations

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

from watcher import load_state, run_stateful_watch_scan

PORT = int(os.environ.get("PORT", 9100))
APP_NAME = os.environ.get("KIROCREW_APP_NAME", "branchwitness-watch")


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            self._json(200, {"status": "ok", "app": APP_NAME, "version": "1.0.0"})
        elif self.path in ("/api/apps/branchwitness-watch/status", "/status"):
            state = load_state()
            self._json(
                200,
                {
                    "app": APP_NAME,
                    "version": "1.0.0",
                    "scanCount": state.get("scanCount", 0),
                    "lastScanAt": state.get("lastScanAt"),
                    "alertCount": len(state.get("latestAlerts", [])),
                },
            )
        elif self.path in ("/api/apps/branchwitness-watch/state", "/state"):
            state = load_state()
            if state.get("scanCount", 0) == 0:
                state = run_stateful_watch_scan()
            self._json(200, state)
        else:
            self._json(404, {"error": "not found", "path": self.path})

    def do_POST(self):
        if self.path in ("/api/apps/branchwitness-watch/scan", "/scan"):
            state = run_stateful_watch_scan()
            self._json(200, state)
        else:
            self._json(404, {"error": "not found", "path": self.path})

    def _json(self, code: int, data: dict):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def log_message(self, *args):
        pass


class Server(HTTPServer):
    allow_reuse_address = not sys.platform.startswith("win")


if __name__ == "__main__":
    print(f"{APP_NAME} backend listening on 127.0.0.1:{PORT}", flush=True)
    Server(("127.0.0.1", PORT), Handler).serve_forever()
