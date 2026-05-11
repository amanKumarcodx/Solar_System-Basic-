const form = document.querySelector('.input-form');
const input = document.querySelector('#task');
const taskList = document.querySelector('#allTask');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.querySelector('#clearCompleted');
const totalCountEl = document.querySelector('#totalCount');
const completedCountEl = document.querySelector('#completedCount');

let tasks = [];
let currentFilter = 'all';

// Load tasks from localStorage
function loadTasks() {
    const saved = localStorage.getItem('tasks');
    tasks = saved ? JSON.parse(saved) : [];
    renderTasks();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    totalCountEl.textContent = total;
    completedCountEl.textContent = completed;
    clearCompletedBtn.style.display = completed > 0 ? 'block' : 'none';
}

// Add new task
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();

    if (text === '') return;

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    updateStats();
    renderTasks();
    form.reset();
    input.focus();
});

// Render tasks
function renderTasks() {
    taskList.innerHTML = '';

    tasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item';
        if (task.completed) taskItem.classList.add('completed');

        // Filter visibility
        if (currentFilter === 'active' && task.completed) taskItem.classList.add('hidden');
        if (currentFilter === 'completed' && !task.completed) taskItem.classList.add('hidden');

        taskItem.innerHTML = `
            <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-buttons">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        // Checkbox toggle done/undone
        const checkbox = taskItem.querySelector('.checkbox');
        checkbox.addEventListener('change', () => {
            task.completed = checkbox.checked;
            saveTasks();
            updateStats();
            taskItem.classList.toggle('completed');
        });

        // Edit button
        const editBtn = taskItem.querySelector('.edit-btn');
        editBtn.addEventListener('click', () => {
            editTask(task, taskItem);
        });

        // Delete button
        const deleteBtn = taskItem.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            updateStats();
            renderTasks();
        });

        taskList.appendChild(taskItem);
    });
}

// Edit task
function editTask(task, taskItem) {
    const taskText = taskItem.querySelector('.task-text');
    const buttons = taskItem.querySelector('.task-buttons');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = task.text;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = 'Cancel';

    taskText.replaceWith(input);
    buttons.replaceWith(document.createElement('div')); // Clear old buttons
    const newButtonsContainer = taskItem.querySelector('.task-buttons');
    newButtonsContainer.innerHTML = '';
    newButtonsContainer.appendChild(saveBtn);
    newButtonsContainer.appendChild(cancelBtn);

    input.focus();
    input.select();

    const saveEdit = () => {
        const newText = input.value.trim();
        if (newText !== '') {
            task.text = newText;
            saveTasks();
            renderTasks();
        } else {
            renderTasks();
        }
    };

    saveBtn.addEventListener('click', saveEdit);
    cancelBtn.addEventListener('click', () => renderTasks());
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveEdit();
        if (e.key === 'Escape') renderTasks();
    });
}

// Filter tasks
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// Clear completed tasks
clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Clear all completed tasks?')) {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        updateStats();
        renderTasks();
    }
});

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize on page load
loadTasks();