// Groups page functionality
let groups = [];
let settlements = [];
const API_BASE = 'http://localhost:5000/api';
const USER_ID = 1; // Default user ID for demo

document.addEventListener('DOMContentLoaded', function() {
    initializeGroupsPage();
});

async function initializeGroupsPage() {
    setupGroupForm();
    setupExpenseForm();
    setupSplitCalculator();
    setupSettlementActions();
    setupModalFunctionality();
    setupSearchFunctionality();
    await loadGroups();
    await loadSettlements();
    renderGroups();
    renderSettlements();
}

async function loadGroups() {
    try {
        const response = await fetch(`${API_BASE}/groups?user_id=${USER_ID}`);
        if (response.ok) {
            groups = await response.json();
        } else {
            console.error('Failed to load groups');
            groups = [];
        }
    } catch (error) {
        console.error('Error loading groups:', error);
        groups = [];
    }
}

async function loadSettlements() {
    try {
        settlements = [];
        for (const group of groups) {
            try {
                const res = await fetch(`${API_BASE}/groups/${group.id}/settlements`);
                if (res.ok) {
                    const groupSettlements = await res.json();
                    groupSettlements.forEach(s => {
                        settlements.push({
                            id: s.id,
                            group_id: group.id,
                            group: group.name,
                            from_user: s.from_user,
                            to_user: s.to_user,
                            person: s.to_user,
                            amount: s.amount,
                            status: s.status
                        });
                    });
                }
            } catch (e) {
                console.error(`Error loading settlements for group ${group.name}:`, e);
            }
        }
    } catch (error) {
        console.error('Error loading settlements:', error);
        settlements = [];
    }
}

function setupGroupForm() {
    const newGroupBtn = document.getElementById('newGroupBtn');
    const createGroupForm = document.getElementById('createGroupForm');
    const cancelGroupBtn = document.getElementById('cancelGroupBtn');
    
    if (newGroupBtn) {
        newGroupBtn.addEventListener('click', function() {
            createGroupForm.style.display = 'block';
            createGroupForm.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    if (cancelGroupBtn) {
        cancelGroupBtn.addEventListener('click', function() {
            createGroupForm.style.display = 'none';
        });
    }
    
    const groupForm = createGroupForm?.querySelector('form');
    if (groupForm) {
        groupForm.addEventListener('submit', handleGroupSubmit);
    }
}

function setupExpenseForm() {
    const addExpenseForm = document.getElementById('addExpenseForm');
    const cancelExpenseBtn = document.getElementById('cancelExpenseBtn');
    
    if (cancelExpenseBtn) {
        cancelExpenseBtn.addEventListener('click', function() {
            addExpenseForm.style.display = 'none';
        });
    }
    
    const expenseForm = addExpenseForm?.querySelector('form');
    if (expenseForm) {
        expenseForm.addEventListener('submit', handleExpenseSubmit);
    }
}

async function handleGroupSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const groupName = document.getElementById('groupName').value.trim();
    const memberEmail = document.getElementById('members').value.trim();
    
    if (!groupName) {
        showNotification('Please enter a group name', 'error');
        return;
    }
    
    const groupData = {
        name: groupName,
        description: document.getElementById('groupDescription')?.value || '',
        user_id: USER_ID
    };
    
    try {
        const response = await fetch(`${API_BASE}/groups`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(groupData)
        });

        if (response.ok) {
            const newGroup = await response.json();
            groups.push(newGroup);
            renderGroups();
            form.reset();
            document.getElementById('createGroupForm').style.display = 'none';
            
            showNotification('Group created successfully!', 'success');
        } else {
            showNotification('Failed to create group', 'error');
        }
    } catch (error) {
        console.error('Error creating group:', error);
        showNotification('Error creating group', 'error');
    }
}

function setupSplitCalculator() {
    const calculateBtn = document.querySelector('[onclick="calculateSplit()"]');
    if (calculateBtn) {
        calculateBtn.onclick = calculateSplit;
    }
}

function calculateSplit() {
    const totalAmount = parseFloat(document.getElementById('totalAmount').value) || 0;
    const people = parseInt(document.getElementById('people').value) || 1;
    
    if (totalAmount <= 0 || people <= 0) {
        showNotification('Please enter valid amounts', 'error');
        return;
    }
    
    const splitAmount = totalAmount / people;
    const resultElement = document.getElementById('splitResult');
    
    if (resultElement) {
        resultElement.textContent = `₹${splitAmount.toFixed(2)}`;
        resultElement.style.color = 'var(--emerald-600)';
        resultElement.style.fontWeight = '600';
    }
}

function setupSettlementActions() {
    document.addEventListener('click', async function(e) {
        const btn = e.target.closest('button[data-settlement-id]');
        if (btn) {
            const settlementId = parseInt(btn.dataset.settlementId, 10);
            const groupId = parseInt(btn.dataset.groupId, 10);
            if (!isNaN(settlementId) && !isNaN(groupId)) {
                await markSettlementAsSettled(settlementId, groupId);
            }
        }
    });
}

async function markSettlementAsSettled(settlementId, groupId) {
    try {
        const res = await fetch(`${API_BASE}/groups/${groupId}/settlements/${settlementId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'settled' })
        });
        if (res.ok) {
            // Update local cache
            const sIdx = settlements.findIndex(s => s.id === settlementId && s.group_id === groupId);
            if (sIdx >= 0) settlements[sIdx].status = 'settled';

            // Re-render UI
            renderSettlements();
            showNotification(`Settlement marked as settled!`, 'success');
        } else {
            showNotification('Failed to update settlement', 'error');
        }
    } catch (e) {
        console.error('Error updating settlement:', e);
        showNotification('Error updating settlement', 'error');
    }
}

function renderGroups() {
    const container = document.getElementById('groupsContainer');
    if (!container) return;

    if (!groups || groups.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="width:100%">
                <i class="fas fa-users" style="font-size:3rem;color:var(--text-muted);margin-bottom:1rem;"></i>
                <p style="color:var(--text-muted);text-align:center;">No groups yet. Click "New Group" to create one.</p>
            </div>
        `;
    } else {
        const html = groups.map(g => {
            const members = (g.members || []).map(m => (m.name || '').charAt(0).toUpperCase()).slice(0, 5);
            const total = Math.round(g.total_expenses || 0).toLocaleString();
            const share = Math.round(g.user_share || 0).toLocaleString();
            const memberCount = (g.members || []).length;

            return `
            <div class="group-card">
                <div class="card-header">
                    <div class="group-header">
                        <h3 class="card-title"><i class="fas fa-users"></i> ${g.name}</h3>
                        <span class="badge ${g.total_expenses > 0 ? 'active' : 'settled'}">${g.total_expenses > 0 ? 'Active' : 'Settled'}</span>
                    </div>
                    <p class="card-description">${memberCount} members</p>
                </div>
                <div class="card-content">
                    <div class="group-members">
                        ${members.map(ch => `<div class="member-avatar">${ch || '?'}</div>`).join('')}
                    </div>
                    <div class="group-stats">
                        <div class="stat">
                            <span class="stat-label">Total Expenses</span>
                            <span class="stat-value">₹${total}</span>
                        </div>
                        <div class="stat">
                            <span class="stat-label">Your Share</span>
                            <span class="stat-value emerald">₹${share}</span>
                        </div>
                    </div>
                    <div class="group-actions">
                        <button class="btn btn-outline small" onclick="showAddExpenseForm(${g.id})">Add Expense</button>
                        <button class="btn btn-outline small" onclick="showGroupDetails('${g.name.replace(/'/g, "\\'")}')">View Details</button>
                    </div>
                </div>
            </div>`;
        }).join('');
        container.innerHTML = html;
    }

    // Populate group select for adding expense
    const select = document.getElementById('expenseGroup');
    if (select) {
        const current = select.value;
        select.innerHTML = `<option value="">Choose a group</option>` +
            groups.map(g => `<option value="${g.name}">${g.name}</option>`).join('');
        // try to preserve previous selection
        if (current) {
            select.value = current;
        }
    }
}

function deleteGroup(groupName) {
    if (confirm(`Are you sure you want to delete the "${groupName}" group? This action cannot be undone.`)) {
        // Remove group from groups array
        groups = groups.filter(g => g.name !== groupName);
        
        // Remove settlements for this group
        settlements = settlements.filter(s => s.group !== groupName);
        
        // Re-render everything
        renderGroups();
        renderSettlements();
        
        showNotification(`"${groupName}" group deleted successfully!`, 'success');
    }
}

function removeMemberFromGroup(groupName, memberName) {
    if (confirm(`Are you sure you want to remove ${memberName} from the "${groupName}" group?`)) {
        const group = groups.find(g => g.name === groupName);
        if (group) {
            group.members = group.members.filter(m => m !== memberName);
            
            // Recalculate totals
            if (group.expenses && group.expenses.length > 0) {
                group.yourShare = Math.ceil(group.totalExpenses / group.members.length);
            }
            
            // Update settlements
            updateSettlements(group);
            
            showNotification(`${memberName} removed from "${groupName}" group!`, 'success');
        }
    }
}

function renderSettlements() {
    const list = document.getElementById('settlementsList');
    if (!list) return;

    if (!settlements || settlements.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exchange-alt" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <p style="color: var(--text-muted); text-align: center;">No settlements yet.</p>
            </div>
        `;
        return;
    }

    list.innerHTML = settlements.map(s => {
        const isPending = s.status === 'pending';
        return `
            <div class="settlement-item">
                <div class="settlement-info">
                    <div class="settlement-status ${isPending ? 'pending' : 'settled'}">
                        <i class="fas fa-${isPending ? 'clock' : 'check-circle'}"></i>
                    </div>
                    <div class="settlement-details">
                        <span class="settlement-name">${s.person} • ${s.group}</span>
                        <span class="settlement-amount">₹${Math.round(s.amount).toLocaleString()} ${s.status}</span>
                    </div>
                </div>
                ${isPending ? `<button class="btn btn-primary small" data-settlement-id="${s.id}" data-group-id="${s.group_id}">Mark Settled</button>` : ''}
            </div>
        `;
    }).join('');
}

function showAddExpenseForm(groupId) {
    const addExpenseForm = document.getElementById('addExpenseForm');
    if (addExpenseForm) {
        addExpenseForm.style.display = 'block';
        addExpenseForm.scrollIntoView({ behavior: 'smooth' });
        
        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('expenseDate');
        if (dateInput) {
            dateInput.value = today;
        }

        // Preselect group by id (if provided)
        if (groupId) {
            const g = groups.find(x => x.id === groupId);
            if (g) {
                const select = document.getElementById('expenseGroup');
                if (select) {
                    select.value = g.name;
                }
            }
        }
    }
}

async function handleExpenseSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const groupName = document.getElementById('expenseGroup').value;
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const description = document.getElementById('expenseDescription').value.trim();
    const category = document.getElementById('expenseCategory').value;
    const date = document.getElementById('expenseDate').value;
    
    if (!groupName || !amount || !description || !category || !date) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (amount <= 0) {
        showNotification('Please enter a valid amount', 'error');
        return;
    }
    
    // Find the group
    const group = groups.find(g => g.name === groupName);
    if (!group) {
        showNotification('Group not found', 'error');
        return;
    }

    const expenseData = {
        amount: amount,
        description: description,
        category: category,
        date: date,
        user_id: USER_ID
    };

    try {
        const response = await fetch(`${API_BASE}/groups/${group.id}/expenses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(expenseData)
        });

        if (response.ok) {
            const newExpense = await response.json();
            
            // Update local group data
            if (!group.expenses) {
                group.expenses = [];
            }
            group.expenses.push(newExpense);
            group.total_expenses = (group.total_expenses || 0) + amount;
            group.user_share = Math.ceil(group.total_expenses / (group.member_count || (group.members ? group.members.length : 1)));
            
            showNotification(`Expense of ₹${amount} added to ${groupName} group!`, 'success');
            
            // Reset form and hide it
            form.reset();
            document.getElementById('addExpenseForm').style.display = 'none';
            
            // Set today's date again
            const today = new Date().toISOString().split('T')[0];
            const dateInput = document.getElementById('expenseDate');
            if (dateInput) {
                dateInput.value = today;
            }
            
            // Re-render groups to show updated totals
            renderGroups();
            await loadSettlements(); // Reload settlements
        } else {
            showNotification('Failed to add expense', 'error');
        }
    } catch (error) {
        console.error('Error adding expense:', error);
        showNotification('Error adding expense', 'error');
    }
}

function updateSettlements(group) {
    // Remove old settlements for this group
    settlements = settlements.filter(s => s.group !== group.name);
    
    // Calculate what each member owes
    const totalPerPerson = Math.ceil(group.totalExpenses / group.members.length);
    
    group.members.forEach(member => {
        if (member !== 'Vedika') { // Don't create settlement for current user
            const memberExpenses = group.expenses.filter(e => e.paidBy === member);
            const memberTotal = memberExpenses.reduce((sum, e) => sum + e.amount, 0);
            const memberShare = totalPerPerson;
            const amountOwed = memberShare - memberTotal;
            
            if (amountOwed > 0) {
                settlements.push({
                    id: Date.now() + Math.random(),
                    group: group.name,
                    person: member,
                    amount: amountOwed,
                    status: 'pending'
                });
            }
        }
    });
    
    // Re-render settlements
    renderSettlements();
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });
}

// Export functions for global access
window.calculateSplit = calculateSplit;
window.showGroupDetails = showGroupDetails;
window.closeGroupDetails = closeGroupDetails;
window.deleteGroup = deleteGroup;
window.removeMemberFromGroup = removeMemberFromGroup;
window.exportGroupData = exportGroupData;

function showGroupDetails(groupName) {
    const modal = document.getElementById('groupDetailsModal');
    const modalGroupName = document.getElementById('modalGroupName');
    const modalMembers = document.getElementById('modalMembers');
    const modalTotalExpenses = document.getElementById('modalTotalExpenses');
    const modalYourShare = document.getElementById('modalYourShare');
    const modalExpensesList = document.getElementById('modalExpensesList');
    
    if (!modal) return;
    
    // Find the group data
    const group = groups.find(g => g.name === groupName);
    if (!group) return;
    
    // Update modal content
    modalGroupName.textContent = groupName;
    modalMembers.textContent = (group.members || []).length;
    modalTotalExpenses.textContent = `₹${Math.round(group.total_expenses || 0).toLocaleString()}`;
    modalYourShare.textContent = `₹${Math.round(group.user_share || 0).toLocaleString()}`;
    
    // Populate expenses list with real data
    if (group.expenses && group.expenses.length > 0) {
        modalExpensesList.innerHTML = group.expenses.map(expense => `
            <div class="expense-item">
                <div class="expense-info">
                    <span class="expense-description">${expense.description}</span>
                    <span class="expense-category">${expense.category}</span>
                </div>
                <div class="expense-details">
                    <span class="expense-amount">₹${Math.round(expense.amount).toLocaleString()}</span>
                    <span class="expense-date">${expense.date}</span>
                    <small class="expense-paid-by">Paid by: ${expense.paid_by}</small>
                </div>
            </div>
        `).join('');
    } else {
        modalExpensesList.innerHTML = '<p class="no-expenses">No expenses recorded yet.</p>';
    }
    
    // Show modal
    modal.style.display = 'block';
    modal.classList.add('show');
}

function closeGroupDetails() {
    const modal = document.getElementById('groupDetailsModal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

function setupModalFunctionality() {
    const modal = document.getElementById('groupDetailsModal');
    
    if (modal) {
        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeGroupDetails();
            }
        });
        
        // Close modal with Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                closeGroupDetails();
            }
        });
    }
    
    // Add global keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + N to create new group
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            document.getElementById('newGroupBtn')?.click();
        }
        
        // Ctrl/Cmd + E to add expense
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            showAddExpenseForm();
        }
        
        // Ctrl/Cmd + F to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const searchInput = document.getElementById('groupSearch');
            if (searchInput) {
                searchInput.focus();
            }
        }
    });
}

function setupSearchFunctionality() {
    // Add search input if it doesn't exist
    const header = document.querySelector('.header');
    if (header && !document.getElementById('groupSearch')) {
        const searchContainer = document.createElement('div');
        searchContainer.className = 'search-container';
        searchContainer.innerHTML = `
            <div class="search-input-wrapper">
                <i class="fas fa-search search-icon"></i>
                <input type="text" id="groupSearch" placeholder="Search groups..." class="search-input">
            </div>
        `;
        
        // Insert search after the page title
        const pageTitle = header.querySelector('.page-title');
        if (pageTitle) {
            pageTitle.parentNode.insertBefore(searchContainer, pageTitle.nextSibling);
        }
        
        // Add search functionality
        const searchInput = document.getElementById('groupSearch');
        if (searchInput) {
            searchInput.addEventListener('input', function() {
                filterGroups(this.value);
            });
        }
        
        // Add help tooltip for keyboard shortcuts
        const helpTooltip = document.createElement('div');
        helpTooltip.className = 'help-tooltip';
        helpTooltip.innerHTML = `
            <i class="fas fa-question-circle" title="Keyboard Shortcuts: Ctrl+N (New Group), Ctrl+E (Add Expense), Ctrl+F (Search)"></i>
        `;
        searchContainer.appendChild(helpTooltip);
    }
}

function filterGroups(searchTerm) {
    const groupCards = document.querySelectorAll('.group-card');
    const searchLower = searchTerm.toLowerCase();
    
    groupCards.forEach(card => {
        const groupName = card.querySelector('.card-title').textContent.toLowerCase();
        const description = card.querySelector('.card-description').textContent.toLowerCase();
        
        if (groupName.includes(searchLower) || description.includes(searchLower)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Utility functions
function formatCurrency(amount) {
    return `₹${amount.toLocaleString()}`;
}

function getCategoryIcon(category) {
    const icons = {
        'food': 'fas fa-utensils',
        'transport': 'fas fa-car',
        'entertainment': 'fas fa-film',
        'education': 'fas fa-graduation-cap',
        'shopping': 'fas fa-shopping-bag',
        'other': 'fas fa-ellipsis-h'
    };
    return icons[category] || icons.other;
}

function getCategoryLabel(category) {
    const labels = {
        'food': 'Food & Dining',
        'transport': 'Transportation',
        'entertainment': 'Entertainment',
        'education': 'Education',
        'shopping': 'Shopping',
        'other': 'Other'
    };
    return labels[category] || 'Other';
}

function exportGroupData(groupName) {
    const group = groups.find(g => g.name === groupName);
    if (!group) return;
    
    const exportData = {
        groupName: group.name,
        members: group.members,
        totalExpenses: group.total_expenses || 0,
        yourShare: group.user_share || 0,
        expenses: group.expenses || [],
        exportDate: new Date().toISOString(),
        settlements: settlements.filter(s => s.group === group.name)
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `${group.name.replace(/\s+/g, '_')}_expenses.json`;
    link.click();
    
    showNotification(`Group data exported successfully!`, 'success');
}
