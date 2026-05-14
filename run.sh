#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo "Preparing ExpenseTracker + AI Finance Advisor..."

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

PYTHON=${PYTHON:-python}
if ! command -v "$PYTHON" >/dev/null 2>&1; then
  PYTHON=python3
fi
if ! command -v "$PYTHON" >/dev/null 2>&1; then
  echo "Python 3 is required but was not found. Install Python and rerun."
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "npm is required but was not found. Install Node.js and npm and rerun."
  exit 1
fi

create_venv() {
  local service_dir="$1"
  local venv_dir="$service_dir/.venv"
  local req_file="$service_dir/requirements.txt"

  if [ ! -d "$venv_dir" ]; then
    echo "Creating Python virtual environment for $service_dir..."
    "$PYTHON" -m venv "$venv_dir"
  fi

  local python_bin="$venv_dir/bin/python"
  if [ ! -x "$python_bin" ]; then
    python_bin="$venv_dir/Scripts/python"
  fi

  echo "Installing requirements for $service_dir..."
  "$python_bin" -m pip install --upgrade pip
  "$python_bin" -m pip install -r "$req_file"
}

install_frontend() {
  echo "Installing frontend dependencies..."
  cd frontend
  npm install
  cd - >/dev/null
}

install_frontend
create_venv "mcp-server"
create_venv "agent"

echo "Starting services..."

declare -a pids=()

start_service() {
  local name="$1"
  local start_cmd="$2"
  echo "Starting $name..."
  bash -c "$start_cmd" &
  pids+=("$!")
}

start_service "MCP server" "cd mcp-server && \"$PYTHON\" -m uvicorn app:app --host 127.0.0.1 --port 8001"
start_service "Agent" "cd agent && \"$PYTHON\" -m uvicorn app:app --host 127.0.0.1 --port 8000"
start_service "Frontend" "cd frontend && npm run dev -- --host 127.0.0.1 --port 5173"

echo
cat <<'EOF'
Services started:
  Frontend: http://127.0.0.1:5173
  MCP server: http://127.0.0.1:8001
  Agent: http://127.0.0.1:8000

Stop all services with Ctrl+C.
EOF

cleanup() {
  echo "\nStopping services..."
  for pid in "${pids[@]}"; do
    if kill -0 "$pid" >/dev/null 2>&1; then
      kill "$pid" || true
    fi
  done
}

trap cleanup INT TERM
wait
