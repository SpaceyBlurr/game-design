#!/bin/sh
# Double-click on macOS to start a local server and open Synth Tunnel in the browser.
# Set SYNTH_NO_OPEN=1 to skip opening the browser.
set -eu
DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
exec python3 - "$DIR" <<'PY'
import functools
import http.server
import os
import socket
import sys
import threading
import webbrowser

root = sys.argv[1]
sock = socket.socket()
sock.bind(('127.0.0.1', 0))
port = sock.getsockname()[1]
sock.close()

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
server = http.server.ThreadingHTTPServer(('127.0.0.1', port), handler)
url = f'http://127.0.0.1:{port}/'
print(f'Synth Tunnel: {url}')
print('Press Control+C to stop.')
sys.stdout.flush()
if not os.environ.get('SYNTH_NO_OPEN'):
    threading.Timer(0.4, lambda: webbrowser.open(url)).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
PY
