# ExpenseTracker + AI Finance Advisor Testing

## Start the app

Run the root script from `expensetracker`:

```bash
bash run.sh
```

This installs dependencies, creates Python venvs for `mcp-server` and `agent`, copies `.env.example` to `.env` if needed, and starts:

- Frontend: `http://localhost:5173`
- MCP server: `http://localhost:8001`
- Agent: `http://localhost:8000`

---

## Health checks

```bash
curl http://localhost:8001/health
curl http://localhost:8000/health
```

Expected response:

```json
{"status":"ok"}
```

## MCP expenses endpoints

### List expenses

```bash
curl http://localhost:8001/expenses
```

Expected outcome:
- A JSON array of seeded expenses and any user-added expenses.

### Add expense

```bash
curl -X POST http://localhost:8001/expenses \
  -H 'Content-Type: application/json' \
  -d '{"amount": 12.50, "category": "Food", "description": "Lunch", "date": "2026-05-14"}'
```

Expected outcome:
- A JSON object containing the new expense with `id`, `amount`, `category`, `description`, and `date`.

### Summary

```bash
curl http://localhost:8001/summary
```

Expected outcome:
- JSON object with `total`, `expenseCount`, and `byCategory` values.

---

## Chat endpoint

### Sample chat request

```bash
curl -X POST http://localhost:8000/chat \
  -H 'Content-Type: application/json' \
  -d '{
    "message": "What is my current spending summary?",
    "history": [
      {"role": "user", "content": "I want to review my expenses."}
    ]
  }'
```

Expected outcome:
- JSON containing `reply` and `mode`.
- In normal operation, `mode` should be `hf` and `reply` should include a concise finance response.
- If Hugging Face fails, `mode` should be `fallback` and `reply` should return a safe fallback message.

### Sample add-expense chat request

```bash
curl -X POST http://localhost:8000/chat \
  -H 'Content-Type: application/json' \
  -d '{
    "message": "Log expense amount: 18.45, category: Transport, description: Taxi ride, date: 2026-05-14",
    "history": []
  }'
```

Expected outcome:
- A `reply` that confirms the expense was logged.
- The agent should use MCP `POST /expenses` once and return fresh summary data.

---

## Troubleshooting

### Frontend does not load

- Confirm `npm install` succeeded in `frontend`.
- Check `http://localhost:5173` in the browser.
- Inspect the terminal output for build or runtime errors.

### Python venv creation fails

- Ensure Python 3 is installed and available as `python` or `python3`.
- If `python -m venv` fails, install the Python venv package.

### Agent or MCP server fails to start

- Confirm `mcp-server/requirements.txt` and `agent/requirements.txt` were installed.
- If `uvicorn` is missing, rerun the root script or install with:
  ```bash
  mcp-server/.venv/bin/python -m pip install -r mcp-server/requirements.txt
  agent/.venv/bin/python -m pip install -r agent/requirements.txt
  ```

### Hugging Face errors

- Add your Hugging Face token to `.env`:
  ```bash
  HF_API_KEY=your_token_here
  ```
- Make sure the model name is correct in `.env`.
- If the agent returns `fallback`, verify that `http://localhost:8001` is reachable.

### Stopping services

- Press `Ctrl+C` in the terminal running `bash run.sh`.
- The script will stop all started services.
