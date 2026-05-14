# ExpenseTracker + AI Finance Advisor

A full-stack expense tracking app with React, Vite, Tailwind, FastAPI MCP server, and an AI agent powered by Hugging Face.

## Features

- Log expenses with amount, category, description, and date
- Dashboard with spending totals and charts
- Chatbot that can log expenses, answer finance questions, and summarize spending
- In-memory data store (no database required)
- MCP-style operations for add/list/delete/summary

## Ports

- Frontend: `5173`
- MCP server: `8001`
- Agent: `8000`

## Quick start

1. Open a terminal in `expensetracker`
2. Run `bash run.sh`
3. Open `http://localhost:5173`

## Notes

- The agent uses Hugging Face inference when `HUGGINGFACE_API_TOKEN` is available.
- Install any missing Python dependencies in `mcp-server` and `agent` with `pip install -r requirements.txt` if needed.
