const input = document.getElementById("input");
const list = document.getElementById("list");
const add = document.getElementById("add");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
    list.innerHTML = "";
    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.draggable = true;
        li.dataset.index = index;
        li.innerHTML = `
            <div class="left">
                <span class="drag-icon">≡</span>
                <span class="text ${task.done ? "done" : ""}">${task.text}</span>
            </div>
            <div>
                <button class="check">✔</button>
                <button class="edit-btn">✎</button>
                <button class="del">✖</button>
            </div>`;
        list.appendChild(li);
    });
}

function addTask() {
    if (input.value.trim() === "") return;
    tasks.push({ text: input.value.trim(), done: false });
    input.value = "";
    saveTasks();
    renderTasks();
}

add.onclick = addTask;

input.addEventListener("keypress", e => {
    if (e.key === "Enter") addTask();
});

list.addEventListener("click", e => {
    const li = e.target.closest("li");
    if (!li) return;
    const index = li.dataset.index;

    if (e.target.classList.contains("check")) {
        tasks[index].done = !tasks[index].done;
        saveTasks();
        renderTasks();
    }

    if (e.target.classList.contains("del")) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
    }

    if (e.target.classList.contains("edit-btn")) {
        startEdit(li, index);
    }
});

function startEdit(li, index) {
    const textEl = li.querySelector(".text");
    const inputEdit = document.createElement("input");
    inputEdit.type = "text";
    inputEdit.value = tasks[index].text;
    inputEdit.classList.add("text", "editing");
    textEl.replaceWith(inputEdit);
    inputEdit.focus();

    inputEdit.addEventListener("keypress", evt => {
        if (evt.key === "Enter") finishEdit(inputEdit, index);
    });

    inputEdit.addEventListener("blur", () => finishEdit(inputEdit, index));
}

function finishEdit(inputEl, index) {
    tasks[index].text = inputEl.value.trim() || tasks[index].text;
    saveTasks();
    renderTasks();
}

let dragEl;
list.addEventListener("dragstart", e => {
    dragEl = e.target;
    e.target.classList.add("dragging");
});

list.addEventListener("dragend", e => {
    e.target.classList.remove("dragging");
    updateOrder();
});

list.addEventListener("dragover", e => {
    e.preventDefault();
    const t = e.target.closest("li");
    if (t && t !== dragEl) {
        const rect = t.getBoundingClientRect();
        const y = e.clientY - rect.top;
        y > rect.height / 2 ? t.after(dragEl) : t.before(dragEl);
    }
});

function updateOrder() {
    const newTasks = [];
    list.querySelectorAll("li").forEach(li => {
        const index = li.dataset.index;
        newTasks.push(tasks[index]);
    });
    tasks = newTasks;
    saveTasks();
    renderTasks();
}

renderTasks();