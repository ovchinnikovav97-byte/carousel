#!/bin/bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$DIR/.node-runtime/node-v20.20.2-darwin-x64/bin:$PATH"
cd "$DIR"
exec npm run dev -- --host 127.0.0.1 --port 5173
