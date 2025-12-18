 const todoInput = document.getElementById('todoInput');
        const addTodoBtn = document.getElementById('addTodoBtn');
        const todoList = document.getElementById('todoList');
        const emptyState = document.getElementById('emptyState');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const totalTasksElement = document.getElementById('totalTasks');
        const completedTasksElement = document.getElementById('completedTasks');
        const pendingTasksElement = document.getElementById('pendingTasks');

        let todos = JSON.parse(localStorage.getItem('todos')) || [];
        let currentFilter = 'all';

        function initApp() {
            updateStats();
            renderTodos();
            
            addTodoBtn.addEventListener('click', addTodo);
            todoInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addTodo();
                }
            });
            
            filterButtons.forEach(button => {
                button.addEventListener('click', () => {
                    filterButtons.forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');
                    
                    currentFilter = button.dataset.filter;
                    renderTodos();
                });
            });
        }

        function addTodo() {
            const text = todoInput.value.trim();
            
            if (text === '') {
                alert('Please enter a task!');
                return;
            }
            
            let priority = 'medium';
            if (text.toLowerCase().includes('urgent') || text.toLowerCase().includes('important')) {
                priority = 'high';
            } else if (text.toLowerCase().includes('maybe') || text.toLowerCase().includes('someday')) {
                priority = 'low';
            }
            
            const newTodo = {
                id: Date.now(),
                text: text,
                completed: false,
                priority: priority,
                createdAt: new Date().toISOString()
            };
            
            todos.unshift(newTodo);
            
            saveTodos();
            
            todoInput.value = '';
            
            updateStats();
            renderTodos();
            
            showNotification('Task added successfully!');
        }

        function toggleTodo(id) {
            todos = todos.map(todo => {
                if (todo.id === id) {
                    return { ...todo, completed: !todo.completed };
                }
                return todo;
            });
            
            saveTodos();
            updateStats();
            renderTodos();
            
            const todo = todos.find(t => t.id === id);
            const status = todo.completed ? 'completed' : 'marked as pending';
            showNotification(`Task ${status}!`);
        }

        function deleteTodo(id) {
            if (confirm('Are you sure you want to delete this task?')) {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                updateStats();
                renderTodos();
                showNotification('Task deleted!');
            }
        }

        function editTodo(id) {
            const todo = todos.find(t => t.id === id);
            const newText = prompt('Edit your task:', todo.text);
            
            if (newText !== null && newText.trim() !== '') {
                todo.text = newText.trim();
                saveTodos();
                renderTodos();
                showNotification('Task updated!');
            }
        }

        function saveTodos() {
            localStorage.setItem('todos', JSON.stringify(todos));
        }

        function updateStats() {
            const total = todos.length;
            const completed = todos.filter(todo => todo.completed).length;
            const pending = total - completed;
            
            totalTasksElement.textContent = total;
            completedTasksElement.textContent = completed;
            pendingTasksElement.textContent = pending;
        }

        function showNotification(message) {
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background-color: var(--primary);
                color: white;
                padding: 15px 25px;
                border-radius: 10px;
                box-shadow: var(--shadow);
                z-index: 1000;
                font-weight: 600;
                animation: slideIn 0.3s ease;
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }

        function renderTodos() {
            todoList.innerHTML = '';
            
            let filteredTodos = [];
            
            switch (currentFilter) {
                case 'pending':
                    filteredTodos = todos.filter(todo => !todo.completed);
                    break;
                case 'completed':
                    filteredTodos = todos.filter(todo => todo.completed);
                    break;
                case 'high':
                    filteredTodos = todos.filter(todo => todo.priority === 'high');
                    break;
                default:
                    filteredTodos = todos;
            }
            
            if (filteredTodos.length === 0) {
                emptyState.style.display = 'block';
                
                const emptyStateTitle = emptyState.querySelector('h3');
                const emptyStateMessage = emptyState.querySelector('p');
                
                if (currentFilter === 'all' && todos.length === 0) {
                    emptyStateTitle.textContent = 'No tasks yet';
                    emptyStateMessage.textContent = 'Add your first task using the input above to get started!';
                } else if (currentFilter === 'pending') {
                    emptyStateTitle.textContent = 'No pending tasks';
                    emptyStateMessage.textContent = 'All tasks are completed! Add more tasks or check completed tasks.';
                } else if (currentFilter === 'completed') {
                    emptyStateTitle.textContent = 'No completed tasks';
                    emptyStateMessage.textContent = 'Complete some tasks to see them here!';
                } else if (currentFilter === 'high') {
                    emptyStateTitle.textContent = 'No high priority tasks';
                    emptyStateMessage.textContent = 'Add tasks with "urgent" or "important" to mark them as high priority.';
                }
            } else {
                emptyState.style.display = 'none';
                
                filteredTodos.forEach(todo => {
                    const todoItem = document.createElement('li');
                    todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                    
                    const date = new Date(todo.createdAt);
                    const formattedDate = date.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                    });
                    
                    const priorityText = todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1);
                    
                    todoItem.innerHTML = `
                        <div style="display: flex; align-items: center; width: 100%;">
                            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                            <div style="flex: 1;">
                                <div class="todo-text">${todo.text}</div>
                                <div class="date-display">
                                    <i class="far fa-calendar"></i> Added on ${formattedDate}
                                    <span class="priority-badge priority-${todo.priority}">${priorityText} Priority</span>
                                </div>
                            </div>
                            <div class="todo-actions">
                                <button class="action-btn edit" title="Edit task">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="action-btn delete" title="Delete task">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `;
                    
                    const checkbox = todoItem.querySelector('.todo-checkbox');
                    const editBtn = todoItem.querySelector('.edit');
                    const deleteBtn = todoItem.querySelector('.delete');
                    
                    checkbox.addEventListener('click', () => toggleTodo(todo.id));
                    editBtn.addEventListener('click', () => editTodo(todo.id));
                    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
                    
                    todoList.appendChild(todoItem);
                });
            }
        }

        if (todos.length === 0) {
            todos = [
                {
                    id: 1,
                    text: 'Complete project proposal',
                    completed: true,
                    priority: 'high',
                    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
                },
                {
                    id: 2,
                    text: 'Schedule team meeting',
                    completed: false,
                    priority: 'medium',
                    createdAt: new Date(Date.now() - 86400000).toISOString()
                },
                {
                    id: 3,
                    text: 'Buy groceries for the week',
                    completed: false,
                    priority: 'medium',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 4,
                    text: 'Read a chapter of book',
                    completed: false,
                    priority: 'low',
                    createdAt: new Date().toISOString()
                }
            ];
            saveTodos();
        }

        document.addEventListener('DOMContentLoaded', initApp);

        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);