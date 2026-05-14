from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from memory_store import store

app = FastAPI(title='ExpenseTracker MCP Server')
app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://127.0.0.1:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

class ExpenseIn(BaseModel):
    amount: float
    category: str
    description: str
    date: str

@app.get('/health')
def health():
    return {'status': 'ok'}

@app.get('/expenses')
def list_expenses():
    return store.list()

@app.post('/expenses')
def add_expense(expense: ExpenseIn):
    return store.add(expense.amount, expense.category, expense.description, expense.date)

@app.delete('/expenses/{expense_id}')
def delete_expense(expense_id: str):
    deleted = store.delete(expense_id)
    if not deleted:
        raise HTTPException(status_code=404, detail='Expense not found')
    return {'deleted': expense_id}

@app.get('/summary')
def summary_expenses():
    return store.summary()
