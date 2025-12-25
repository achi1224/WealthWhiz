from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, date
import os

app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = 'wealthwhiz-secret-key-2024'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Database path in backend/instance folder
BASEDIR = os.path.abspath(os.path.dirname(__file__))
INSTANCE_DIR = os.path.join(BASEDIR, 'instance')
os.makedirs(INSTANCE_DIR, exist_ok=True)
DB_PATH = os.path.join(INSTANCE_DIR, 'wealthwhiz.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{DB_PATH}"

# Initialize extensions
db = SQLAlchemy(app)
CORS(
    app,
    resources={r"/api/*": {"origins": [
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]}},
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    supports_credentials=True
)

# Database Models
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    expenses = db.relationship('Expense', backref='user', lazy=True)
    budgets = db.relationship('Budget', backref='user', lazy=True)
    goals = db.relationship('Goal', backref='user', lazy=True)
    # groups relationship will be defined after GroupMember model

class Expense(db.Model):
    __tablename__ = 'expenses'
    id = db.Column(db.Integer, primary_key=True)
    amount = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    description = db.Column(db.String(200))
    date = db.Column(db.Date, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Budget(db.Model):
    __tablename__ = 'budgets'
    id = db.Column(db.Integer, primary_key=True)
    category = db.Column(db.String(50), nullable=False)
    budget_amount = db.Column(db.Float, nullable=False)
    spent_amount = db.Column(db.Float, default=0.0)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Goal(db.Model):
    __tablename__ = 'goals'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    target_amount = db.Column(db.Float, nullable=False)
    current_amount = db.Column(db.Float, default=0.0)
    deadline = db.Column(db.Date, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Group(db.Model):
    __tablename__ = 'groups'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(200))
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    expenses = db.relationship('GroupExpense', backref='group', lazy=True)

class GroupMember(db.Model):
    __tablename__ = 'group_members'
    id = db.Column(db.Integer, primary_key=True)
    group_id = db.Column(db.Integer, db.ForeignKey('groups.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    joined_at = db.Column(db.DateTime, default=datetime.utcnow)

class GroupExpense(db.Model):
    __tablename__ = 'group_expenses'
    id = db.Column(db.Integer, primary_key=True)
    amount = db.Column(db.Float, nullable=False)
    description = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    date = db.Column(db.Date, nullable=False)
    paid_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    group_id = db.Column(db.Integer, db.ForeignKey('groups.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Settlement(db.Model):
    __tablename__ = 'settlements'
    id = db.Column(db.Integer, primary_key=True)
    group_id = db.Column(db.Integer, db.ForeignKey('groups.id'), nullable=False)
    from_user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    to_user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, settled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# Create database tables
with app.app_context():
    db.create_all()

# Default user setup (for demo purposes)
def create_default_user():
    with app.app_context():
        user = User.query.filter_by(email='vedika@example.com').first()
        if not user:
            user = User(name='Vedika', email='vedika@example.com')
            db.session.add(user)
            db.session.commit()
            return user.id
        return user.id

# API Routes

@app.route('/')
def hello():
    return jsonify({'message': 'WealthWhiz API is running!'})

# Expenses Endpoints
@app.route('/api/expenses', methods=['GET'])
def get_expenses():
    user_id = request.args.get('user_id', 1, type=int)
    category = request.args.get('category')
    search = request.args.get('search')

    query = Expense.query.filter_by(user_id=user_id)

    if category and category != 'all':
        query = query.filter_by(category=category)

    if search:
        query = query.filter(Expense.description.ilike(f'%{search}%'))

    expenses = query.order_by(Expense.date.desc()).all()

    return jsonify([{
        'id': exp.id,
        'amount': exp.amount,
        'category': exp.category,
        'description': exp.description,
        'date': exp.date.isoformat(),
        'created_at': exp.created_at.isoformat()
    } for exp in expenses])

@app.route('/api/expenses', methods=['POST'])
def add_expense():
    data = request.get_json()
    user_id = data.get('user_id', 1)

    expense = Expense(
        amount=data['amount'],
        category=data['category'],
        description=data.get('description', ''),
        date=date.fromisoformat(data['date']),
        user_id=user_id
    )

    db.session.add(expense)
    db.session.commit()

    return jsonify({
        'id': expense.id,
        'amount': expense.amount,
        'category': expense.category,
        'description': expense.description,
        'date': expense.date.isoformat(),
        'created_at': expense.created_at.isoformat()
    }), 201

@app.route('/api/expenses/<int:expense_id>', methods=['PUT'])
def update_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    data = request.get_json()

    expense.amount = data.get('amount', expense.amount)
    expense.category = data.get('category', expense.category)
    expense.description = data.get('description', expense.description)
    expense.date = date.fromisoformat(data['date']) if 'date' in data else expense.date

    db.session.commit()

    return jsonify({
        'id': expense.id,
        'amount': expense.amount,
        'category': expense.category,
        'description': expense.description,
        'date': expense.date.isoformat(),
        'created_at': expense.created_at.isoformat()
    })

@app.route('/api/expenses/<int:expense_id>', methods=['DELETE'])
def delete_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    db.session.delete(expense)
    db.session.commit()
    return '', 204

# Budgets Endpoints
@app.route('/api/budgets', methods=['GET'])
def get_budgets():
    user_id = request.args.get('user_id', 1, type=int)
    budgets = Budget.query.filter_by(user_id=user_id).all()

    # Compute spending per category from expenses to ensure accurate progress
    expenses = Expense.query.filter_by(user_id=user_id).all()
    spent_by_category = {}
    for exp in expenses:
        spent_by_category[exp.category] = spent_by_category.get(exp.category, 0.0) + exp.amount

    result = []
    for b in budgets:
        spent = spent_by_category.get(b.category, 0.0)
        remaining = b.budget_amount - spent
        percentage_used = (spent / b.budget_amount * 100) if b.budget_amount > 0 else 0
        result.append({
            'id': b.id,
            'category': b.category,
            'budget_amount': b.budget_amount,
            'spent_amount': spent,
            'remaining': remaining,
            'percentage_used': percentage_used
        })

    return jsonify(result)

@app.route('/api/budgets', methods=['POST'])
def add_budget():
    data = request.get_json()
    user_id = data.get('user_id', 1)

    budget = Budget(
        category=data['category'],
        budget_amount=data['budget_amount'],
        user_id=user_id
    )

    db.session.add(budget)
    db.session.commit()

    return jsonify({
        'id': budget.id,
        'category': budget.category,
        'budget_amount': budget.budget_amount,
        'spent_amount': budget.spent_amount,
        'remaining': budget.budget_amount - budget.spent_amount,
        'percentage_used': 0
    }), 201

@app.route('/api/budgets/<int:budget_id>', methods=['PUT'])
def update_budget(budget_id):
    budget = Budget.query.get_or_404(budget_id)
    data = request.get_json()

    budget.budget_amount = data.get('budget_amount', budget.budget_amount)

    db.session.commit()

    return jsonify({
        'id': budget.id,
        'category': budget.category,
        'budget_amount': budget.budget_amount,
        'spent_amount': budget.spent_amount,
        'remaining': budget.budget_amount - budget.spent_amount,
        'percentage_used': (budget.spent_amount / budget.budget_amount * 100) if budget.budget_amount > 0 else 0
    })

@app.route('/api/budgets/<int:budget_id>', methods=['DELETE'])
def delete_budget(budget_id):
    budget = Budget.query.get_or_404(budget_id)
    db.session.delete(budget)
    db.session.commit()
    return '', 204

# Goals Endpoints
@app.route('/api/goals', methods=['GET'])
def get_goals():
    user_id = request.args.get('user_id', 1, type=int)
    goals = Goal.query.filter_by(user_id=user_id).all()

    return jsonify([{
        'id': g.id,
        'name': g.name,
        'target_amount': g.target_amount,
        'current_amount': g.current_amount,
        'deadline': g.deadline.isoformat(),
        'progress_percentage': (g.current_amount / g.target_amount * 100) if g.target_amount > 0 else 0,
        'remaining': g.target_amount - g.current_amount
    } for g in goals])

@app.route('/api/goals', methods=['POST'])
def add_goal():
    data = request.get_json()
    user_id = data.get('user_id', 1)

    goal = Goal(
        name=data['name'],
        target_amount=data['target_amount'],
        current_amount=data.get('current_amount', 0),
        deadline=date.fromisoformat(data['deadline']),
        user_id=user_id
    )

    db.session.add(goal)
    db.session.commit()

    return jsonify({
        'id': goal.id,
        'name': goal.name,
        'target_amount': goal.target_amount,
        'current_amount': goal.current_amount,
        'deadline': goal.deadline.isoformat(),
        'progress_percentage': (goal.current_amount / goal.target_amount * 100) if goal.target_amount > 0 else 0,
        'remaining': goal.target_amount - goal.current_amount
    }), 201

@app.route('/api/goals/<int:goal_id>', methods=['PUT'])
def update_goal(goal_id):
    goal = Goal.query.get_or_404(goal_id)
    data = request.get_json()

    goal.name = data.get('name', goal.name)
    goal.target_amount = data.get('target_amount', goal.target_amount)
    goal.current_amount = data.get('current_amount', goal.current_amount)
    goal.deadline = date.fromisoformat(data['deadline']) if 'deadline' in data else goal.deadline

    db.session.commit()

    return jsonify({
        'id': goal.id,
        'name': goal.name,
        'target_amount': goal.target_amount,
        'current_amount': goal.current_amount,
        'deadline': goal.deadline.isoformat(),
        'progress_percentage': (goal.current_amount / goal.target_amount * 100) if goal.target_amount > 0 else 0,
        'remaining': goal.target_amount - goal.current_amount
    })

@app.route('/api/goals/<int:goal_id>', methods=['DELETE'])
def delete_goal(goal_id):
    goal = Goal.query.get_or_404(goal_id)
    db.session.delete(goal)
    db.session.commit()
    return '', 204

# Dashboard Analytics
@app.route('/api/dashboard/summary', methods=['GET'])
def get_dashboard_summary():
    user_id = request.args.get('user_id', 1, type=int)

    # Get total income (assuming some default or from a separate table)
    total_income = 25000  # This could be from a separate income table

    # Calculate total expenses
    expenses = Expense.query.filter_by(user_id=user_id).all()
    total_expenses = sum(exp.amount for exp in expenses)

    # Calculate available balance
    available_balance = total_income - total_expenses

    # Calculate monthly savings (simplified)
    monthly_savings = available_balance * 0.3  # 30% of available balance

    # Get category breakdown
    category_totals = {}
    for exp in expenses:
        category_totals[exp.category] = category_totals.get(exp.category, 0) + exp.amount

    return jsonify({
        'total_income': total_income,
        'total_expenses': total_expenses,
        'available_balance': available_balance,
        'monthly_savings': monthly_savings,
        'category_breakdown': category_totals,
        'recent_expenses': [{
            'id': exp.id,
            'description': exp.description,
            'amount': exp.amount,
            'category': exp.category,
            'date': exp.date.isoformat()
        } for exp in expenses[-5:]]  # Last 5 expenses
    })

# Groups Endpoints
@app.route('/api/groups', methods=['GET'])
def get_groups():
    user_id = request.args.get('user_id', 1, type=int)

    # Get groups where user is a member
    groups = Group.query.join(GroupMember).filter(GroupMember.user_id == user_id).all()

    result = []
    for group in groups:
        members = User.query.join(GroupMember).filter(GroupMember.group_id == group.id).all()
        expenses = GroupExpense.query.filter_by(group_id=group.id).all()

        total_expenses = sum(exp.amount for exp in expenses)
        member_count = len(members)

        # Calculate user's share
        user_share = total_expenses / member_count if member_count > 0 else 0

        result.append({
            'id': group.id,
            'name': group.name,
            'description': group.description,
            'member_count': member_count,
            'total_expenses': total_expenses,
            'user_share': user_share,
            'members': [{'id': m.id, 'name': m.name} for m in members],
            'expenses': [{
                'id': exp.id,
                'description': exp.description,
                'amount': exp.amount,
                'category': exp.category,
                'date': exp.date.isoformat(),
                'paid_by': db.session.get(User, exp.paid_by).name
            } for exp in expenses]
        })

    return jsonify(result)

@app.route('/api/groups', methods=['POST'])
def create_group():
    data = request.get_json()
    user_id = data.get('user_id', 1)

    group = Group(
        name=data['name'],
        description=data.get('description', ''),
        created_by=user_id
    )

    db.session.add(group)
    db.session.commit()

    # Add creator as first member
    member = GroupMember(group_id=group.id, user_id=user_id)
    db.session.add(member)
    db.session.commit()

    return jsonify({
        'id': group.id,
        'name': group.name,
        'description': group.description,
        'member_count': 1,
        'total_expenses': 0,
        'user_share': 0,
        'members': [{'id': user_id, 'name': 'Vedika'}],
        'expenses': []
    }), 201

@app.route('/api/groups/<int:group_id>/expenses', methods=['POST'])
def add_group_expense(group_id):
    data = request.get_json()
    user_id = data.get('user_id', 1)

    expense = GroupExpense(
        amount=data['amount'],
        description=data['description'],
        category=data['category'],
        date=date.fromisoformat(data['date']),
        paid_by=user_id,
        group_id=group_id
    )

    db.session.add(expense)
    db.session.commit()

    return jsonify({
        'id': expense.id,
        'description': expense.description,
        'amount': expense.amount,
        'category': expense.category,
        'date': expense.date.isoformat(),
        'paid_by': db.session.get(User, expense.paid_by).name
    }), 201

@app.route('/api/groups/<int:group_id>/settlements', methods=['GET'])
def get_group_settlements(group_id):
    settlements = Settlement.query.filter_by(group_id=group_id).all()

    return jsonify([{
        'id': s.id,
        'from_user': db.session.get(User, s.from_user_id).name,
        'to_user': db.session.get(User, s.to_user_id).name,
        'amount': s.amount,
        'status': s.status
    } for s in settlements])

@app.route('/api/groups/<int:group_id>/settlements/<int:settlement_id>', methods=['PUT'])
def update_settlement(group_id, settlement_id):
    settlement = Settlement.query.get_or_404(settlement_id)
    data = request.get_json()

    settlement.status = data.get('status', settlement.status)
    db.session.commit()

    return jsonify({
        'id': settlement.id,
        'from_user': db.session.get(User, settlement.from_user_id).name,
        'to_user': db.session.get(User, settlement.to_user_id).name,
        'amount': settlement.amount,
        'status': settlement.status
    })

# Analytics Endpoints
@app.route('/api/analytics/spending-trends', methods=['GET'])
def get_spending_trends():
    user_id = request.args.get('user_id', 1, type=int)
    days = request.args.get('days', 30, type=int)

    # This would typically involve more complex date-based queries
    # For now, return basic category totals
    expenses = Expense.query.filter_by(user_id=user_id).all()

    category_totals = {}
    for exp in expenses:
        category_totals[exp.category] = category_totals.get(exp.category, 0) + exp.amount

    return jsonify({
        'category_totals': category_totals,
        'total_spending': sum(exp.amount for exp in expenses),
        'expense_count': len(expenses)
    })

@app.route('/api/analytics/budget-comparison', methods=['GET'])
def get_budget_comparison():
    user_id = request.args.get('user_id', 1, type=int)

    budgets = Budget.query.filter_by(user_id=user_id).all()
    expenses = Expense.query.filter_by(user_id=user_id).all()

    # Group expenses by category
    expense_totals = {}
    for exp in expenses:
        expense_totals[exp.category] = expense_totals.get(exp.category, 0) + exp.amount

    comparison = []
    for budget in budgets:
        spent = expense_totals.get(budget.category, 0)
        comparison.append({
            'category': budget.category,
            'budget': budget.budget_amount,
            'spent': spent,
            'remaining': budget.budget_amount - spent,
            'percentage': (spent / budget.budget_amount * 100) if budget.budget_amount > 0 else 0
        })

    return jsonify(comparison)

if __name__ == '__main__':
    create_default_user()
    app.run(debug=True, port=5000)