// Budget page functionality
let budgets = [];
let goals = [];
const API_BASE = 'http://localhost:5000/api';
const USER_ID = 1; // Default user ID for demo

document.addEventListener('DOMContentLoaded', function() {
    initializeBudgetPage();
});

async function initializeBudgetPage() {
    setupBudgetForm();
    setupGoalForm();
    await loadBudgets();
    await loadGoals();
    updateBudgetProgress();
    updateGoalProgress();
}

async function loadBudgets() {
    try {
        const response = await fetch(`${API_BASE}/budgets?user_id=${USER_ID}`);
        if (response.ok) {
            budgets = await response.json();
        } else {
            console.error('Failed to load budgets');
            budgets = [];
        }
    } catch (error) {
        console.error('Error loading budgets:', error);
        budgets = [];
    }
}

async function loadGoals() {
    try {
        const response = await fetch(`${API_BASE}/goals?user_id=${USER_ID}`);
        if (response.ok) {
            goals = await response.json();
        } else {
            console.error('Failed to load goals');
            goals = [];
        }
    } catch (error) {
        console.error('Error loading goals:', error);
        goals = [];
    }
}

function setupBudgetForm() {
    const setBudgetBtn = document.getElementById('setBudgetBtn');
    const budgetForm = document.getElementById('budgetForm');
    const cancelBudgetBtn = document.getElementById('cancelBudgetBtn');
    
    if (setBudgetBtn) {
        setBudgetBtn.addEventListener('click', function() {
            budgetForm.style.display = 'block';
            budgetForm.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    if (cancelBudgetBtn) {
        cancelBudgetBtn.addEventListener('click', function() {
            budgetForm.style.display = 'none';
        });
    }
    
    const form = budgetForm?.querySelector('form');
    if (form) {
        form.addEventListener('submit', handleBudgetSubmit);
    }
}

function setupGoalForm() {
    const newGoalBtn = document.getElementById('newGoalBtn');
    const goalForm = document.getElementById('goalForm');
    const cancelGoalBtn = document.getElementById('cancelGoalBtn');
    
    if (newGoalBtn) {
        newGoalBtn.addEventListener('click', function() {
            goalForm.style.display = 'block';
            goalForm.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    if (cancelGoalBtn) {
        cancelGoalBtn.addEventListener('click', function() {
            goalForm.style.display = 'none';
        });
    }
    
    const form = goalForm?.querySelector('form');
    if (form) {
        form.addEventListener('submit', handleGoalSubmit);
    }
}

async function handleBudgetSubmit(event) {
    event.preventDefault();

    const form = event.target;
    if (!WealthWhiz.validateForm(form)) {
        WealthWhiz.showNotification('Please fill in all required fields', 'error');
        return;
    }

    const category = document.getElementById('budgetCategory').value;
    const amount = parseFloat(document.getElementById('budgetAmount').value);

    const budgetData = {
        category: category,
        budget_amount: amount,
        user_id: USER_ID
    };

    try {
        const response = await fetch(`${API_BASE}/budgets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(budgetData)
        });

        if (response.ok) {
            // Refresh from server so spent_amount reflects actual expenses
            await loadBudgets();
            updateBudgetProgress();
            form.reset();
            document.getElementById('budgetForm').style.display = 'none';

            WealthWhiz.showNotification('Budget updated successfully!', 'success');
        } else {
            WealthWhiz.showNotification('Failed to update budget', 'error');
        }
    } catch (error) {
        console.error('Error updating budget:', error);
        WealthWhiz.showNotification('Error updating budget', 'error');
    }
}

async function handleGoalSubmit(event) {
    event.preventDefault();

    const form = event.target;
    if (!WealthWhiz.validateForm(form)) {
        WealthWhiz.showNotification('Please fill in all required fields', 'error');
        return;
    }

    const goalData = {
        name: document.getElementById('goalName').value,
        target_amount: parseFloat(document.getElementById('targetAmount').value),
        current_amount: parseFloat(document.getElementById('currentAmount').value) || 0,
        deadline: document.getElementById('deadline').value,
        user_id: USER_ID
    };

    try {
        const response = await fetch(`${API_BASE}/goals`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(goalData)
        });

        if (response.ok) {
            const newGoal = await response.json();
            goals.push(newGoal);

            updateGoalProgress();
            form.reset();
            document.getElementById('goalForm').style.display = 'none';

            WealthWhiz.showNotification('Goal created successfully!', 'success');
        } else {
            WealthWhiz.showNotification('Failed to create goal', 'error');
        }
    } catch (error) {
        console.error('Error creating goal:', error);
        WealthWhiz.showNotification('Error creating goal', 'error');
    }
}

function updateBudgetProgress() {
    // Update top summary cards
    const statValues = document.querySelectorAll('.stats-grid-3 .stat-card .stat-value');
    if (statValues && statValues.length >= 3) {
        const totalBudget = budgets.reduce((sum, b) => sum + (b.budget_amount || 0), 0);
        const totalSpent = budgets.reduce((sum, b) => sum + ((b.spent_amount != null ? b.spent_amount : 0)), 0);
        const remaining = Math.max(totalBudget - totalSpent, 0);

        // Total Budget
        statValues[0].textContent = `₹${Math.round(totalBudget).toLocaleString()}`;
        // Total Spent
        statValues[1].textContent = `₹${Math.round(totalSpent).toLocaleString()}`;
        const spentChange = document.querySelector('.stats-grid-3 .stat-card:nth-child(2) .stat-change');
        if (spentChange) {
            const pct = totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0;
            spentChange.classList.remove('negative','positive');
            spentChange.classList.add(pct > 100 ? 'negative' : 'positive');
            spentChange.textContent = `${pct}% of budget`;
        }
        // Remaining
        statValues[2].textContent = `₹${Math.round(remaining).toLocaleString()}`;
        const remainingChange = document.querySelector('.stats-grid-3 .stat-card:nth-child(3) .stat-change');
        if (remainingChange) {
            remainingChange.textContent = 'Available to spend';
        }
    }

    // Render budget items list
    const container = document.querySelector('.budget-progress');
    if (!container) return;

    if (!budgets || budgets.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-wallet" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <p style="color: var(--text-muted); text-align: center;">No budgets set. Click "Set Budget" to create one.</p>
            </div>
        `;
        return;
    }

    const itemsHtml = budgets.map(b => {
        const categoryName = b.category.charAt(0).toUpperCase() + b.category.slice(1);
        const spent = b.spent_amount != null ? b.spent_amount : 0;
        const budget = b.budget_amount || 0;
        const remaining = Math.max(budget - spent, 0);
        const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
        const overBudget = budget > 0 ? (spent > budget) : false;

        return `
            <div class="budget-item">
                <div class="budget-header">
                    <span class="budget-category">${categoryName}</span>
                    ${overBudget ? '<span class="over-budget-badge">Over Budget</span>' : ''}
                </div>
                <div class="budget-amounts">
                    <span class="spent-amount">₹${Math.round(spent).toLocaleString()} / ₹${Math.round(budget).toLocaleString()}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill ${overBudget ? 'red' : 'emerald'}" style="width: ${percentage.toFixed(1)}%"></div>
                </div>
                <div class="budget-footer">
                    <span class="percentage">${(budget > 0 ? ((spent / budget) * 100).toFixed(1) : 0)}% used</span>
                    <span class="remaining">₹${Math.round(remaining).toLocaleString()} remaining</span>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = itemsHtml;
}

function updateGoalProgress() {
    const goalsGrid = document.querySelector('.goals-grid');
    if (!goalsGrid) return;

    if (!goals || goals.length === 0) {
        goalsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bullseye" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <p style="color: var(--text-muted); text-align: center;">No goals yet. Click "New Goal" to create one.</p>
            </div>
        `;
        return;
    }

    const html = goals.map(g => {
        const progress = g.target_amount > 0 ? Math.min((g.current_amount / g.target_amount) * 100, 100) : 0;
        const circumference = 2 * Math.PI * 40; // r=40
        const offset = circumference * (1 - (progress / 100));
        const deadline = new Date(g.deadline);
        const deadlineText = isNaN(deadline.getTime()) ? g.deadline : deadline.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

        return `
            <div class="goal-card">
                <div class="goal-header">
                    <h4 class="goal-name">${g.name}</h4>
                    <p class="goal-deadline">Due: ${deadlineText}</p>
                </div>
                <div class="goal-progress">
                    <div class="circular-progress">
                        <svg class="progress-ring" width="96" height="96">
                            <circle class="progress-ring-bg" cx="48" cy="48" r="40"></circle>
                            <circle class="progress-ring-fill" cx="48" cy="48" r="40"
                                style="stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset.toFixed(1)};"></circle>
                        </svg>
                        <div class="progress-text">${Math.round(progress)}%</div>
                    </div>
                </div>
                <div class="goal-amounts">
                    <div class="current-amount">₹${Math.round(g.current_amount).toLocaleString()}</div>
                    <div class="target-amount">of ₹${Math.round(g.target_amount).toLocaleString()} goal</div>
                    <div class="remaining-amount">₹${Math.max(Math.round(g.target_amount - g.current_amount), 0).toLocaleString()} remaining</div>
                </div>
            </div>
        `;
    }).join('');

    goalsGrid.innerHTML = html;
}
