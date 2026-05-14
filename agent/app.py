import os
import re
from typing import Any, Dict, List, Literal

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

MCP_SERVER = os.environ.get('MCP_SERVER_URL', 'http://127.0.0.1:8001')
HUGGINGFACE_API_TOKEN = os.environ.get('HF_API_KEY') or os.environ.get('HUGGINGFACE_API_TOKEN')
HUGGINGFACE_MODEL = os.environ.get('HF_MODEL', 'meta-llama/Llama-3.1-8B-Instruct-HF')

SYSTEM_PROMPT = (
    'You are a personal finance advisor. Help users log expenses and analyze their spending. '
    'Be concise and use numbers in your insights.'
)

app = FastAPI(title='ExpenseTracker AI Agent')
app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://127.0.0.1:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

class HistoryItem(BaseModel):
    role: Literal['user', 'assistant']
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[HistoryItem] = Field(default_factory=list)

class ExpenseIn(BaseModel):
    amount: float
    category: str
    description: str
    date: str

class ChatResponse(BaseModel):
    reply: str
    mode: Literal['hf', 'fallback']

def normalize_url(base_url: str) -> str:
    return base_url.rstrip('/')

MCP_SERVER = normalize_url(MCP_SERVER)

def call_mcp(path: str, method: str = 'GET', payload: Dict[str, Any] | None = None) -> Any:
    url = f'{MCP_SERVER}{path}'
    if method == 'GET':
        response = requests.get(url)
    elif method == 'POST':
        response = requests.post(url, json=payload)
    else:
        raise ValueError('Unsupported method')
    response.raise_for_status()
    return response.json()

def parse_expense_payload(message: str) -> Dict[str, Any] | None:
    text = message.lower()
    add_keywords = ['log expense', 'add expense', 'record expense', 'create expense', 'log an expense', 'add an expense', 'add', 'log']
    if not any(keyword in text for keyword in add_keywords):
        return None

    amount_match = re.search(r'amount\s*[:=]?\s*\$?([0-9]+(?:\.[0-9]+)?)', message, re.I)
    if not amount_match:
        amount_match = re.search(r'(?:^|\s)(?:add|log|record|create)(?:\s+an?)?(?:\s+expense)?\s*\$?([0-9]+(?:\.[0-9]+)?)(?:\s|$)', message, re.I)
    if not amount_match:
        amount_match = re.search(r'\$([0-9]+(?:\.[0-9]+)?)', message)
    if not amount_match:
        return None

    category_match = re.search(r'category\s*[:=]?\s*([A-Za-z ]+?)(?:,|$)', message, re.I)
    description_match = re.search(r'description\s*[:=]?\s*([^,]+)', message, re.I)
    date_match = re.search(r'date\s*[:=]?\s*([0-9]{4}-[0-9]{2}-[0-9]{2})', message)

    phrase_match = re.search(r'for\s+([A-Za-z ]+?)(?:\s+on\s+|\s+date\s*[:=]?|$)', message, re.I)
    if not description_match and not phrase_match:
        # allow sentences like "add 450 food" or "log 450 transport"
        phrase_match = re.search(r'(?:add|log|record|create)\s+\$?[0-9]+(?:\.[0-9]+)?\s+([A-Za-z ]+?)(?:\s+on\s+|\s+date\s*[:=]?|$)', message, re.I)
    if not description_match and not phrase_match:
        return None

    amount = float(amount_match.group(1))
    description = description_match.group(1).strip() if description_match else phrase_match.group(1).strip()
    if category_match:
        category = category_match.group(1).strip().title()
    elif phrase_match:
        phrase_text = phrase_match.group(1).strip()
        category = phrase_text.title() if any(word in phrase_text.lower() for word in ['food', 'transport', 'utilities', 'shopping', 'health', 'entertainment', 'other']) else 'Other'
    else:
        category = 'Other'

    date = date_match.group(1) if date_match else None

    return {
        'amount': amount,
        'category': category,
        'description': description,
        'date': date
    }

def build_prompt(message: str, history: List[HistoryItem]) -> str:
    lines = [SYSTEM_PROMPT, '']
    for item in history:
        prefix = 'User' if item.role == 'user' else 'Assistant'
        lines.append(f'{prefix}: {item.content}')
    lines.append(f'User: {message}')
    lines.append('Assistant:')
    return '\n'.join(lines)

def ask_huggingface(prompt: str) -> str:
    if not HUGGINGFACE_API_TOKEN:
        raise RuntimeError('Missing HF_API_KEY environment variable')

    url = f'https://api-inference.huggingface.co/models/{HUGGINGFACE_MODEL}'
    headers = {
        'Authorization': f'Bearer {HUGGINGFACE_API_TOKEN}',
        'Content-Type': 'application/json'
    }
    payload = {
        'inputs': prompt,
        'parameters': {
            'max_new_tokens': 256,
            'temperature': 0.2,
            'return_full_text': False
        }
    }
    response = requests.post(url, headers=headers, json=payload, timeout=30)
    response.raise_for_status()
    data = response.json()

    if isinstance(data, dict) and 'error' in data:
        raise RuntimeError(data['error'])
    if isinstance(data, list) and data and 'generated_text' in data[0]:
        return data[0]['generated_text'].strip()
    return str(data).strip()

def format_summary(summary: Dict[str, Any]) -> str:
    lines = [f'Total spent: ${summary["total"]:.2f}', f'Expenses: {summary["expenseCount"]}']
    for category, value in summary['byCategory'].items():
        lines.append(f'{category}: ${value:.2f}')
    return '\n'.join(lines)

@app.get('/health')
def health() -> Dict[str, str]:
    return {'status': 'ok'}

@app.get('/expenses')
def get_expenses() -> Any:
    return call_mcp('/expenses')

@app.post('/expenses')
def post_expense(expense: ExpenseIn) -> Any:
    return call_mcp('/expenses', method='POST', payload=expense.dict())

@app.post('/chat', response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    summary_needed = any(keyword in request.message.lower() for keyword in ['summary', 'total', 'spent', 'breakdown', 'budget', 'expense'])
    add_payload = parse_expense_payload(request.message)

    try:
        if add_payload:
            if add_payload['date'] is None:
                from datetime import date as dt_date

                add_payload['date'] = dt_date.today().isoformat()
            expense = call_mcp('/expenses', method='POST', payload=add_payload)
            latest_summary = format_summary(call_mcp('/summary'))
            reply = (
                f'Logged expense {expense["description"]} for ${expense["amount"]:.2f} in {expense["category"]}. '
                f'{latest_summary}'
            )
            return ChatResponse(reply=reply, mode='hf')

        if summary_needed:
            latest_summary = format_summary(call_mcp('/summary'))
            prompt = build_prompt(request.message, request.history)
            try:
                answer = ask_huggingface(prompt)
                reply = f'{answer}\n\nCurrent totals:\n{latest_summary}'
                return ChatResponse(reply=reply, mode='hf')
            except Exception:
                return ChatResponse(reply=f'Unable to generate an AI summary. Current totals:\n{latest_summary}', mode='fallback')

        prompt = build_prompt(request.message, request.history)
        answer = ask_huggingface(prompt)
        if summary_needed:
            answer = f'{answer}\n\nCurrent totals:\n{format_summary(call_mcp('/summary'))}'
        return ChatResponse(reply=answer, mode='hf')
    except Exception as error:
        fallback = 'The finance advisor is temporarily unavailable. Please try again later.'
        return ChatResponse(reply=fallback, mode='fallback')
