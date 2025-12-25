// Expenses page functionality
let expenses = [];
let filteredExpenses = [];
let currentFilter = 'all';
const API_BASE = 'http://localhost:5000/api';
const USER_ID = 1; // Default user ID for demo
let editingId = null; // Track the expense being edited (null when adding)

document.addEventListener('DOMContentLoaded', function() {
    initializeExpensesPage();
});

async function initializeExpensesPage() {
    setupExpenseForm();
    setupFilters();
    setupSearch();
    await loadExpenses();
    renderExpenses();
    updateExpenseCount();
}

/* Removed duplicate loadExpenses - using enhanced version below that supports filters and search */

function setupExpenseForm() {
    const expenseForm = document.getElementById('expenseForm');
    if (expenseForm) {
        expenseForm.addEventListener('submit', handleExpenseSubmit);
    }
}

async function handleExpenseSubmit(event) {
    event.preventDefault();

    const form = event.target;
    if (!WealthWhiz.validateForm(form)) {
        WealthWhiz.showNotification('Please fill in all required fields', 'error');
        return;
    }

    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const description = document.getElementById('description').value || '';
    const dateVal = document.getElementById('date').value;

    const expenseData = {
        amount: amount,
        category: category,
        description: description,
        date: dateVal,
        user_id: USER_ID
    };

    try {
        const url = editingId ? `${API_BASE}/expenses/${editingId}` : `${API_BASE}/expenses`;
        const method = editingId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(expenseData)
        });

        if (response.ok) {
            await loadExpenses();
            renderExpenses();
            updateExpenseCount();
            form.reset();
            WealthWhiz.setCurrentDate();

            const msg = editingId ? 'Expense updated successfully!' : 'Expense added successfully!';
            WealthWhiz.showNotification(msg, 'success');

            // Reset editing state
            editingId = null;
            const submitBtn = document.querySelector('#expenseForm button[type="submit"]');
            if (submitBtn) submitBtn.innerHTML = 'Add Expense';
        } else {
            const errorData = await response.json().catch(() => ({}));
            WealthWhiz.showNotification(`Failed to ${editingId ? 'update' : 'add'} expense: ${errorData.message || 'Unknown error'}`, 'error');
        }
    } catch (error) {
        console.error('Error saving expense:', error);
        WealthWhiz.showNotification('Error saving expense', 'error');
    }
}

async function setupFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', async function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));

            // Add active class to clicked button
            this.classList.add('active');

            // Update current filter
            currentFilter = this.dataset.category;

            // Reload expenses with filter
            await loadExpenses();
            renderExpenses();
            updateExpenseCount();
        });
    });
}

async function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', async function() {
            // Reload expenses with search term
            await loadExpenses();
            renderExpenses();
            updateExpenseCount();
        });
    }
}

async function loadExpenses() {
    try {
        const searchTerm = document.getElementById('searchInput')?.value || '';
        let url = `${API_BASE}/expenses?user_id=${USER_ID}`;

        if (currentFilter && currentFilter !== 'all') {
            url += `&category=${currentFilter}`;
        }
        if (searchTerm) {
            url += `&search=${encodeURIComponent(searchTerm)}`;
        }

        const response = await fetch(url);
        if (response.ok) {
            expenses = await response.json();
            filteredExpenses = [...expenses];
        } else {
            console.error('Failed to load expenses');
            expenses = [];
            filteredExpenses = [];
        }
    } catch (error) {
        console.error('Error loading expenses:', error);
        expenses = [];
        filteredExpenses = [];
    }
}

function renderExpenses() {
    const expensesList = document.getElementById('expensesList');
    if (!expensesList) return;
    
    if (filteredExpenses.length === 0) {
        expensesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <p style="color: var(--text-muted); text-align: center;">No expenses found</p>
            </div>
        `;
        return;
    }
    
    expensesList.innerHTML = filteredExpenses.map(expense => `
        <div class="expense-item" data-category="${expense.category}">
            <div class="expense-info">
                <div class="expense-amount-circle">₹${expense.amount}</div>
                <div class="expense-details">
                    <span class="expense-name">${expense.description}</span>
                    <div class="expense-meta">
                        <span class="category-badge">${capitalizeFirst(expense.category)}</span>
                        <span class="expense-date">${formatDate(expense.date)}</span>
                    </div>
                </div>
            </div>
            <div class="expense-actions">
                <button class="btn-icon" onclick="editExpense(${expense.id})" title="Edit expense">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteExpense(${expense.id})" title="Delete expense">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function updateExpenseCount() {
    const expenseCount = document.getElementById('expenseCount');
    if (expenseCount) {
        expenseCount.textContent = `Showing ${filteredExpenses.length} of ${expenses.length} expenses`;
    }
}

function editExpense(id) {
    const expense = expenses.find(exp => exp.id === id);
    if (!expense) return;

    // Enter edit mode
    editingId = id;

    // Fill form with expense data
    document.getElementById('amount').value = expense.amount;
    document.getElementById('category').value = expense.category;
    document.getElementById('description').value = expense.description || '';
    document.getElementById('date').value = expense.date;

    // Update submit button text to indicate editing
    const submitBtn = document.querySelector('#expenseForm button[type="submit"]');
    if (submitBtn) submitBtn.innerHTML = 'Update Expense';

    // Scroll to form
    document.getElementById('expenseForm').scrollIntoView({ behavior: 'smooth' });

    WealthWhiz.showNotification('Expense loaded for editing', 'info');
}

async function deleteExpense(id, showNotification = true) {
    try {
        const response = await fetch(`${API_BASE}/expenses/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            // Re-load from server to ensure UI is in sync with backend and active filters
            await loadExpenses();
            renderExpenses();
            updateExpenseCount();

            if (showNotification) {
                WealthWhiz.showNotification('Expense deleted successfully', 'success');
            }
        } else {
            WealthWhiz.showNotification('Failed to delete expense', 'error');
        }
    } catch (error) {
        console.error('Error deleting expense:', error);
        WealthWhiz.showNotification('Error deleting expense', 'error');
    }
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }
}

// Export functions for global access
window.editExpense = editExpense;
window.deleteExpense = deleteExpense;
