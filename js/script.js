class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.initializeElements();
        this.attachEventListeners();
        this.render();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.taskDate = document.getElementById('taskDate');
        this.addBtn = document.getElementById('addBtn');
        this.filterBtn = document.getElementById('filterBtn');
        this.deleteAllBtn = document.getElementById('deleteAllBtn');
        this.todoList = document.getElementById('todoList');
        this.emptyState = document.getElementById('emptyState');
    }

    attachEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        this.filterBtn.addEventListener('click', (e) => this.showFilterDropdown(e));
        this.deleteAllBtn.addEventListener('click', () => this.deleteAllTodos());
        
        const today = new Date().toISOString().split('T')[0];
        this.taskDate.min = today;
    }

    addTodo() {
        const text = this.taskInput.value.trim();
        const date = this.taskDate.value;

        if (!text) {
            alert('Please enter a task!');
            return;
        }

        if (!date) {
            alert('Please select a date!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveToLocalStorage();
        this.render();
        this.taskInput.value = '';
        this.taskInput.focus();
    }

    toggleTodo(id) {
        this.todos = this.todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        this.saveToLocalStorage();
        this.render();
    }

    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveToLocalStorage();
            this.render();
        }
    }

    deleteAllTodos() {
        if (this.todos.length === 0) {
            alert('No tasks to delete!');
            return;
        }

        if (confirm('Are you sure you want to delete ALL tasks?')) {
            this.todos = [];
            this.saveToLocalStorage();
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.render();
        this.hideFilterDropdown();
    }

    showFilterDropdown(e) {
        this.hideFilterDropdown();
        
        const dropdown = document.createElement('div');
        dropdown.className = 'filter-dropdown';
        dropdown.innerHTML = `
            <button class="${this.currentFilter === 'all' ? 'active' : ''}" onclick="todoApp.setFilter('all')">All Tasks</button>
            <button class="${this.currentFilter === 'pending' ? 'active' : ''}" onclick="todoApp.setFilter('pending')">Pending</button>
            <button class="${this.currentFilter === 'completed' ? 'active' : ''}" onclick="todoApp.setFilter('completed')">Completed</button>
        `;
        
        this.filterBtn.appendChild(dropdown);
        this.filterDropdown = dropdown;
        
        setTimeout(() => {
            document.addEventListener('click', this.handleClickOutside.bind(this));
        }, 100);
    }

    hideFilterDropdown() {
        if (this.filterDropdown) {
            this.filterDropdown.remove();
            this.filterDropdown = null;
        }
        document.removeEventListener('click', this.handleClickOutside.bind(this));
    }

    handleClickOutside(e) {
        if (!this.filterBtn.contains(e.target)) {
            this.hideFilterDropdown();
        }
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'pending':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    saveToLocalStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    render() {
        const filteredTodos = this.getFilteredTodos();

        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '';
            this.emptyState.style.display = 'block';
        } else {
            this.emptyState.style.display = 'none';
            this.todoList.innerHTML = filteredTodos.map(todo => `
                <tr class="${todo.completed ? 'checked-out' : ''}">
                    <td class="task-cell">${this.escapeHtml(todo.text)}</td>
                    <td class="checked-out-cell">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                               onchange="todoApp.toggleTodo(${todo.id})">
                    </td>
                    <td class="due-date-cell">${this.formatDate(todo.date)}</td>
                    <td class="actions-cell">
                        <button class="delete-btn" onclick="todoApp.deleteTodo(${todo.id})">
                            Delete
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});