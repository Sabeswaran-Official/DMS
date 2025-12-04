// Get CSRF Token
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

const csrftoken = getCookie('csrftoken');

// Section Switching
const menuItems = document.querySelectorAll('.menu-item');
const sections = document.querySelectorAll('.content-section');

menuItems.forEach(item => {
    item.addEventListener('click', () => {
        const section = item.dataset.section;
        switchSection(section);
    });
});

function switchSection(section) {
    menuItems.forEach(item => item.classList.remove('active'));
    sections.forEach(sec => sec.classList.remove('active'));
    
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    document.getElementById(section).classList.add('active');
    
    if (section === 'finance') {
        loadFinanceData();
    } else if (section === 'todo') {
        loadTasks();
    } else if (section === 'overview') {
        loadOverviewStats();
    }
}

// Load Overview Statistics
async function loadOverviewStats() {
    try {
        const [financeRes, taskRes] = await Promise.all([
            fetch('/app/api/finance-summary/'),
            fetch('/app/api/task-stats/')
        ]);
        
        const financeData = await financeRes.json();
        const taskData = await taskRes.json();
        
        document.getElementById('balance-stat').textContent = `₹${financeData.balance}`;
        document.getElementById('income-stat').textContent = `₹${financeData.total_income}`;
        document.getElementById('expense-stat').textContent = `₹${financeData.total_expense}`;
        document.getElementById('tasks-stat').textContent = 
            `${taskData.completed_tasks}/${taskData.total_tasks}`;
    } catch (error) {
        console.error('Error loading overview stats:', error);
    }
}

// Finance Functions
async function loadFinanceData() {
    try {
        const response = await fetch('/app/api/finance-summary/');
        const data = await response.json();
        
        document.getElementById('balance').textContent = `₹${data.balance}`;
        document.getElementById('money-plus').textContent = `+₹${data.total_income}`;
        document.getElementById('money-minus').textContent = `-₹${data.total_expense}`;
        
        displayTransactions(data.transactions);
    } catch (error) {
        console.error('Error loading finance data:', error);
    }
}

function displayTransactions(transactions) {
    const list = document.getElementById('transaction-list');
    list.innerHTML = '';
    
    transactions.forEach(transaction => {
        const li = document.createElement('li');
        li.className = transaction.transaction_type;
        
        const sign = transaction.transaction_type === 'income' ? '+' : '-';
        
        li.innerHTML = `
            <div>
                <strong>${transaction.description}</strong>
                <span style="color: #666; font-size: 0.9rem;">
                    ${new Date(transaction.created_at).toLocaleDateString()}
                </span>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span style="font-weight: bold; color: ${transaction.transaction_type === 'income' ? '#10b981' : '#ef4444'}">
                    ${sign}₹${transaction.amount}
                </span>
                <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">Delete</button>
            </div>
        `;
        
        list.appendChild(li);
    });
}

document.getElementById('transactionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const description = document.getElementById('description').value;
    const amount = document.getElementById('amount').value;
    const transactionType = document.getElementById('transaction-type').value;
    
    try {
        const response = await fetch('/app/api/transactions/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            body: JSON.stringify({
                description,
                amount: parseFloat(amount),
                transaction_type: transactionType
            })
        });
        
        if (response.ok) {
            document.getElementById('transactionForm').reset();
            loadFinanceData();
            loadOverviewStats();
        } else {
            const error = await response.json();
            alert('Error: ' + JSON.stringify(error));
        }
    } catch (error) {
        console.error('Error adding transaction:', error);
        alert('Failed to add transaction');
    }
});

async function deleteTransaction(id) {
    if (!confirm('Are you sure you want to delete this transaction?')) return;
    
    try {
        const response = await fetch(`/app/api/transactions/${id}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': csrftoken
            }
        });
        
        if (response.ok) {
            loadFinanceData();
            loadOverviewStats();
        }
    } catch (error) {
        console.error('Error deleting transaction:', error);
    }
}

// Task Functions
async function loadTasks() {
    try {
        const [tasksRes, statsRes] = await Promise.all([
            fetch('/app/api/tasks/'),
            fetch('/app/api/task-stats/')
        ]);
        
        const tasksData = await tasksRes.json();
        const statsData = await statsRes.json();
        
        document.getElementById('total-tasks').textContent = statsData.total_tasks;
        document.getElementById('completed-tasks').textContent = statsData.completed_tasks;
        document.getElementById('pending-tasks').textContent = statsData.pending_tasks;
        
        displayTasks(tasksData.results || tasksData);
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
}

function displayTasks(tasks) {
    const list = document.getElementById('task-list');
    list.innerHTML = '';
    
    tasks.forEach(task => {
        const li = document.createElement('li');
        if (task.completed) {
            li.classList.add('completed');
        }
        
        li.innerHTML = `
            <span>${task.text}</span>
            <div style="display: flex; gap: 0.5rem;">
                <button class="btn" style="padding: 0.5rem 1rem; background: ${task.completed ? '#10b981' : '#667eea'}" 
                        onclick="toggleTask(${task.id})">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        
        list.appendChild(li);
    });
}

document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const text = document.getElementById('task-input').value;
    
    try {
        const response = await fetch('/app/api/tasks/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            body: JSON.stringify({ text })
        });
        
        if (response.ok) {
            document.getElementById('task-input').value = '';
            loadTasks();
            loadOverviewStats();
        } else {
            const error = await response.json();
            alert('Error: ' + JSON.stringify(error));
        }
    } catch (error) {
        console.error('Error adding task:', error);
        alert('Failed to add task');
    }
});

async function toggleTask(id) {
    try {
        const response = await fetch(`/app/api/tasks/${id}/toggle/`, {
            method: 'PATCH',
            headers: {
                'X-CSRFToken': csrftoken
            }
        });
        
        if (response.ok) {
            loadTasks();
            loadOverviewStats();
        }
    } catch (error) {
        console.error('Error toggling task:', error);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        const response = await fetch(`/app/api/tasks/${id}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': csrftoken
            }
        });
        
        if (response.ok) {
            loadTasks();
            loadOverviewStats();
        }
    } catch (error) {
        console.error('Error deleting task:', error);
    }
}

// Load initial data
loadOverviewStats();