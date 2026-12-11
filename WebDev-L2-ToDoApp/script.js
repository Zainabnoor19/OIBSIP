
// GET HTML ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");

const pendingList = document.getElementById("pendingList");
const completedList = document.getElementById("completedList");

const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const pendingSummary = document.getElementById("pendingSummary");
const completedSummary = document.getElementById("completedSummary");


// LOAD TASKS FROM LOCAL STORAGE
let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("myTasks")) || [];
} catch (error) {
    tasks = [];
}


// SAVE TASKS IN LOCAL STORAGE
function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}


// FORMAT DATE AND TIME
function formatDate(date) {
    return new Date(date).toLocaleString("en-PK", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}


// ADD NEW TASK
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: taskText,
        completed: false,
        addedAt: new Date().toISOString(),
        completedAt: null
    };

    tasks.unshift(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});


// CREATE TASK CARD
function createTaskCard(task) {
    const card = document.createElement("div");
    card.className = task.completed
        ? "task-card completed-card"
        : "task-card";

    // MAIN TASK ROW
    const main = document.createElement("div");
    main.className = "task-main";

    // COMPLETE BUTTON
    const toggleButton = document.createElement("button");
    toggleButton.className = "task-toggle";
    toggleButton.type = "button";
    toggleButton.dataset.action = "toggle";
    toggleButton.dataset.id = task.id;
    toggleButton.textContent = task.completed ? "✓" : "";
    toggleButton.setAttribute(
        "aria-label",
        task.completed ? "Mark as pending" : "Mark as complete"
    );

    // TASK INFORMATION
    const info = document.createElement("div");
    info.className = "task-info";

    const taskText = document.createElement("p");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const taskTime = document.createElement("span");
    taskTime.className = "task-time";
    taskTime.textContent = "Added: " + formatDate(task.addedAt);

    if (task.completed && task.completedAt) {
        taskTime.textContent +=
            " | Completed: " + formatDate(task.completedAt);
    }

    info.append(taskText, taskTime);
    main.append(toggleButton, info);

    // ACTION BUTTONS
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "action-btn edit-btn";
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = task.id;
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.className = "action-btn delete-btn";
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = task.id;
    deleteButton.textContent = "Delete";

    actions.append(editButton, deleteButton);

    card.append(main, actions);

    return card;
}


// SHOW EMPTY STATE
function showEmptyMessage(list, message) {
    const empty = document.createElement("div");
    empty.className = "empty-state";

    const icon = document.createElement("div");
    icon.className = "empty-icon";
    icon.textContent = "☀";

    const text = document.createElement("p");
    text.textContent = message;

    empty.append(icon, text);
    list.appendChild(empty);
}


// DISPLAY ALL TASKS
function renderTasks() {
    pendingList.replaceChildren();
    completedList.replaceChildren();

    const pendingTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);

    // UPDATE COUNTS
    pendingCount.textContent = pendingTasks.length + " pending";
    completedCount.textContent = completedTasks.length + " completed";

    pendingSummary.textContent = pendingTasks.length;
    completedSummary.textContent = completedTasks.length;

    // SHOW PENDING TASKS
    if (pendingTasks.length === 0) {
        showEmptyMessage(pendingList, "No pending tasks. You're all caught up!");
    } else {
        pendingTasks.forEach(task => {
            pendingList.appendChild(createTaskCard(task));
        });
    }

    // SHOW COMPLETED TASKS
    if (completedTasks.length === 0) {
        showEmptyMessage(completedList, "No completed tasks yet. Keep going!");
    } else {
        completedTasks.forEach(task => {
            completedList.appendChild(createTaskCard(task));
        });
    }
}


// HANDLE TASK BUTTONS
document.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.action;
    const taskId = button.dataset.id;

    if (action === "toggle") {
        toggleTask(taskId);
    }

    if (action === "edit") {
        editTask(taskId);
    }

    if (action === "delete") {
        deleteTask(taskId);
    }
});


// MARK TASK COMPLETE OR PENDING
function toggleTask(taskId) {
    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    task.completed = !task.completed;

    if (task.completed) {
        task.completedAt = new Date().toISOString();
    } else {
        task.completedAt = null;
    }

    saveTasks();
    renderTasks();
}


// EDIT TASK INLINE
function editTask(taskId) {
    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    const card = [...document.querySelectorAll(".task-card")]
        .find(card => {
            const button = card.querySelector('[data-action="edit"]');
            return button && button.dataset.id === taskId;
        });

    if (!card) {
        return;
    }

    const info = card.querySelector(".task-info");

    info.replaceChildren();

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = task.text;
    editInput.maxLength = 120;

    const editActions = document.createElement("div");
    editActions.className = "edit-actions";

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "action-btn save-btn";
    saveButton.textContent = "Save";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "action-btn cancel-btn";
    cancelButton.textContent = "Cancel";

    function saveEdit() {
        const updatedText = editInput.value.trim();

        if (updatedText === "") {
            editInput.focus();
            return;
        }

        task.text = updatedText;

        saveTasks();
        renderTasks();
    }

    saveButton.addEventListener("click", saveEdit);

    editInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            saveEdit();
        }

        if (event.key === "Escape") {
            renderTasks();
        }
    });

    cancelButton.addEventListener("click", function () {
        renderTasks();
    });

    editActions.append(saveButton, cancelButton);
    info.append(editInput, editActions);

    editInput.focus();
    editInput.select();
}


// DELETE TASK
function deleteTask(taskId) {
    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) {
        return;
    }

    tasks = tasks.filter(task => task.id !== taskId);

    saveTasks();
    renderTasks();
}


// INITIAL DISPLAY
renderTasks();
