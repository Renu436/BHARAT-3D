#!/bin/zsh
# BHARAT 3D — Start FastAPI backend
set -e
cd "$(dirname "$0")/.."
source .venv/bin/activate
echo "Starting BHARAT 3D backend on http://127.0.0.1:8000"
echo "API docs: http://127.0.0.1:8000/api/docs"
uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
