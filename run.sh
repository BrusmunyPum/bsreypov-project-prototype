#!/usr/bin/env bash
# Serve the static demo at http://localhost:8765 (no browser caching, so edits show on refresh)
cd "$(dirname "$0")/demo" && echo "Open http://localhost:8765" && python - <<'PY'
import http.server, socketserver
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('', 8765), H) as s:
    s.serve_forever()
PY
