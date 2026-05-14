from datetime import date, timedelta
from random import choice, randint, seed
from typing import Dict, List
from uuid import uuid4
from pydantic import BaseModel

seed(1234)

class Expense(BaseModel):
    id: str
    amount: float
    category: str
    description: str
    date: str

class ExpenseStore:
    def __init__(self):
        self.expenses: Dict[str, Expense] = {}
        self._seed_demo_expenses()

    def _seed_demo_expenses(self) -> None:
        categories = ['Food', 'Transport', 'Utilities', 'Shopping', 'Health', 'Entertainment', 'Other']
        descriptions = [
            'Groceries', 'Coffee', 'Subscription', 'Dinner', 'Gas', 'Gym membership', 'Movie ticket',
            'Online purchase', 'Electric bill', 'Water bill', 'Lunch', 'Taxi', 'Internet',
            'Pharmacy', 'Takeout', 'Office supplies', 'Gift', 'Parking', 'Books', 'Pet supplies'
        ]
        today = date.today()

        for _ in range(30):
            day_offset = randint(0, 365)
            expense_date = today - timedelta(days=day_offset)
            amount = round(randint(500, 15000) / 100, 2)
            category = choice(categories)
            description = choice(descriptions)
            self.add(amount, category, description, expense_date.isoformat())

    def add(self, amount: float, category: str, description: str, date: str) -> Expense:
        expense = Expense(id=str(uuid4()), amount=amount, category=category, description=description, date=date)
        self.expenses[expense.id] = expense
        return expense

    def list(self) -> List[Expense]:
        return sorted(self.expenses.values(), key=lambda item: item.date)

    def delete(self, expense_id: str) -> bool:
        return self.expenses.pop(expense_id, None) is not None

    def summary(self) -> dict:
        total = sum(expense.amount for expense in self.expenses.values())
        by_category: Dict[str, float] = {}
        for expense in self.expenses.values():
            by_category[expense.category] = by_category.get(expense.category, 0.0) + expense.amount
        return {
            'total': total,
            'expenseCount': len(self.expenses),
            'byCategory': by_category
        }

store = ExpenseStore()
