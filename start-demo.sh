#!/bin/sh
set -eu
cd "$(dirname "$0")"
echo "Open http://127.0.0.1:8080 after the server starts."
exec python3 app.py --demo
