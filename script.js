let tasks = [];
        let currentFilter = 'all';

        function loadTasks() {
            const saved = localStorage.getItem('taskflow_tasks');
            if (saved) {
                tasks = JSON.parse(saved);
                renderTasks();
            }
        }

        function saveTasks() {
            localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
        }

        function addTask() {
            const input = document.getElementById('taskInput');
            const text = input.value.trim();

            if (text === '') {
                showNotification('⚠️ Please enter a task', 'warning');
                return;
            }

            const task = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };

            tasks.unshift(task);
            input.value = '';
            saveTasks();
            renderTasks();
            showNotification('✅ Task added successfully', 'success');
        }

        function deleteTask(id) {
            if (confirm('Delete this task?')) {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
                showNotification('🗑️ Task deleted', 'info');
            }
        }

        function toggleTask(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            }
        }

        function editTask(id) {
            const taskEl = document.querySelector(`[data-id="${id}"]`);
            taskEl.classList.add('editing');
            const input = taskEl.querySelector('.task-edit-input');
            input.focus();
            input.select();
        }

        function saveTask(id) {
            const taskEl = document.querySelector(`[data-id="${id}"]`);
            const input = taskEl.querySelector('.task-edit-input');
            const newText = input.value.trim();

            if (newText === '') {
                showNotification('⚠️ Task cannot be empty', 'warning');
                return;
            }

            const task = tasks.find(t => t.id === id);
            if (task) {
                task.text = newText;
                saveTasks();
                renderTasks();
                showNotification('✏️ Task updated', 'success');
            }
        }

        function filterTasks(filter) {
            currentFilter = filter;
            
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            event.target.closest('.tab-btn').classList.add('active');
            
            renderTasks();
        }

        function clearCompleted() {
            const completedCount = tasks.filter(t => t.completed).length;
            
            if (completedCount === 0) {
                showNotification('ℹ️ No completed tasks to clear', 'info');
                return;
            }

            if (confirm(`Clear ${completedCount} completed task(s)?`)) {
                tasks = tasks.filter(task => !task.completed);
                saveTasks();
                renderTasks();
                showNotification(`🗑️ ${completedCount} task(s) cleared`, 'success');
            }
        }

        function renderTasks() {
            const container = document.getElementById('tasksList');
            
            let filteredTasks = tasks;
            if (currentFilter === 'completed') {
                filteredTasks = tasks.filter(t => t.completed);
            } else if (currentFilter === 'pending') {
                filteredTasks = tasks.filter(t => !t.completed);
            }

            if (filteredTasks.length === 0) {
                let icon = 'clipboard-list';
                let title = 'No tasks yet';
                let text = 'Create your first task to get started';
                
                if (currentFilter === 'completed') {
                    icon = 'circle-check';
                    title = 'No completed tasks';
                    text = 'Complete tasks to see them here';
                } else if (currentFilter === 'pending') {
                    icon = 'party-horn';
                    title = 'All done! 🎉';
                    text = 'No pending tasks remaining';
                }
                
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon"><i class="fas fa-${icon}"></i></div>
                        <div class="empty-title">${title}</div>
                        <div class="empty-text">${text}</div>
                    </div>
                `;
            } else {
                container.innerHTML = filteredTasks.map(task => `
                    <div class="task ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                        <input 
                            type="checkbox" 
                            class="task-checkbox" 
                            ${task.completed ? 'checked' : ''}
                            onchange="toggleTask(${task.id})"
                        >
                        <div class="task-content">
                            <div class="task-text">${task.text}</div>
                            <input 
                                type="text" 
                                class="task-edit-input" 
                                value="${task.text}"
                                onkeypress="if(event.key==='Enter') saveTask(${task.id})"
                            >
                        </div>
                        <div class="task-actions">
                            <button class="btn-icon btn-save" onclick="saveTask(${task.id})">
                                <i class="fas fa-check"></i>
                            </button>
                            <button class="btn-icon btn-edit" onclick="editTask(${task.id})">
                                <i class="fas fa-pen"></i>
                            </button>
                            <button class="btn-icon btn-delete" onclick="deleteTask(${task.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('');
            }

            updateStats();
        }

        function updateStats() {
            const total = tasks.length;
            const completed = tasks.filter(t => t.completed).length;
            const pending = total - completed;

            document.getElementById('totalTasks').textContent = total;
            document.getElementById('completedTasks').textContent = completed;
            document.getElementById('pendingTasks').textContent = pending;
        }

        function showNotification(message, type = 'success') {
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.animation = 'slideOutRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
                setTimeout(() => document.body.removeChild(notification), 400);
            }, 3000);
        }

        document.getElementById('taskInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') addTask();
        });

        loadTasks();