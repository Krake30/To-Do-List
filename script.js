const inputBox = document.getElementById('input-box');
const listContainer = document.getElementById('list-container');

const STORAGE_KEY = 'todo-list-tasks';

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
    listContainer.innerHTML = '';

    tasks.forEach((task) => {
        const listItem = document.createElement('li');
        listItem.className = task.checked ? 'checked' : '';
        listItem.dataset.id = String(task.id);

        if (task.editing) {
            listItem.classList.add('editing');

            const editInput = document.createElement('input');
            editInput.type = 'text';
            editInput.className = 'edit-input';
            editInput.value = task.text;
            editInput.setAttribute('aria-label', 'Edit task text');

            const saveButton = document.createElement('button');
            saveButton.type = 'button';
            saveButton.textContent = 'Save';
            saveButton.className = 'save-btn';

            const cancelButton = document.createElement('button');
            cancelButton.type = 'button';
            cancelButton.textContent = 'Cancel';
            cancelButton.className = 'cancel-btn';

            listItem.append(editInput, saveButton, cancelButton);
            listContainer.appendChild(listItem);

            requestAnimationFrame(() => {
                editInput.focus();
                editInput.select();
            });
            return;
        }

        const taskText = document.createTextNode(task.text);
        listItem.appendChild(taskText);

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'edit-btn';
        editButton.setAttribute('aria-label', 'Edit task');
        editButton.innerHTML = '<i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>';
        listItem.appendChild(editButton);

        const deleteButton = document.createElement('span');
        deleteButton.className = 'delete-btn';
        deleteButton.textContent = '×';
        deleteButton.setAttribute('aria-label', 'Delete task');
        listItem.appendChild(deleteButton);

        listContainer.appendChild(listItem);
    });
}

function addTask() {
    const text = inputBox.value.trim();

    if (!text) {
        alert('You must write something!');
        inputBox.focus();
        return;
    }

    tasks.push({
        id: Date.now().toString(),
        text,
        checked: false,
        editing: false
    });

    saveTasks();
    renderTasks();
    inputBox.value = '';
    inputBox.focus();
}

function startEdit(taskId) {
    tasks = tasks.map((task) => ({
        ...task,
        editing: task.id === taskId ? true : false
    }));

    renderTasks();
}

function saveEdit(taskId) {
    const listItem = listContainer.querySelector(`li[data-id="${taskId}"]`);
    const input = listItem ? listItem.querySelector('.edit-input') : null;
    const newText = input ? input.value.trim() : '';

    if (!newText) {
        return;
    }

    tasks = tasks.map((task) => {
        if (task.id === taskId) {
            return { ...task, text: newText, editing: false };
        }

        return { ...task, editing: false };
    });

    saveTasks();
    renderTasks();
}

function cancelEdit(taskId) {
    tasks = tasks.map((task) => ({
        ...task,
        editing: task.id === taskId ? false : false
    }));

    saveTasks();
    renderTasks();
}

function toggleTask(taskId) {
    tasks = tasks.map((task) => {
        if (task.id === taskId) {
            return { ...task, checked: !task.checked };
        }
        return task;
    });

    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    renderTasks();
}

inputBox.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

listContainer.addEventListener('click', (event) => {
    const listItem = event.target.closest('li');

    if (!listItem) {
        return;
    }

    const editButton = event.target.closest('.edit-btn');
    if (editButton) {
        startEdit(listItem.dataset.id);
        return;
    }

    const saveButton = event.target.closest('.save-btn');
    if (saveButton) {
        saveEdit(listItem.dataset.id);
        return;
    }

    const cancelButton = event.target.closest('.cancel-btn');
    if (cancelButton) {
        cancelEdit(listItem.dataset.id);
        return;
    }

    if (event.target.closest('.delete-btn')) {
        deleteTask(listItem.dataset.id);
        return;
    }

    if (listItem.classList.contains('editing')) {
        return;
    }

    toggleTask(listItem.dataset.id);
});

listContainer.addEventListener('dblclick', (event) => {
    const listItem = event.target.closest('li');

    if (!listItem || listItem.classList.contains('editing')) {
        return;
    }

    startEdit(listItem.dataset.id);
});

listContainer.addEventListener('keydown', (event) => {
    const editInput = event.target.closest('.edit-input');

    if (!editInput) {
        return;
    }

    const taskId = editInput.closest('li')?.dataset.id;

    if (!taskId) {
        return;
    }

    if (event.key === 'Enter') {
        saveEdit(taskId);
    }

    if (event.key === 'Escape') {
        cancelEdit(taskId);
    }
});

renderTasks();
