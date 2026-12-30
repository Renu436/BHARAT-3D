#!/bin/zsh
# BHARAT 3D — Start Vite frontend dev server
set -e
cd "$(dirname "$0")/../frontend"
echo "Starting BHARAT 3D frontend on http://localhost:5173"
npm run dev
