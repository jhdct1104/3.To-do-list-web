const TODOS_KEY = "todos";
const THEME_KEY = "theme";

const form = document.querySelector(".add-form");
const input = document.querySelector(".add-input");
const list = document.querySelector(".todo-list");
const themeToggle = document.querySelector("#theme");

let todos = loadTodos();

/* ===== 저장 / 불러오기 ===== */
function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(TODOS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
}

/* ===== 화면 만들기 ===== */
function createButton(action, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button";
  button.dataset.action = action;
  button.textContent = label;
  return button;
}

function createText(text) {
  const span = document.createElement("span");
  span.className = "todo-text";
  span.textContent = text; // textContent: 입력값이 HTML로 해석되지 않음
  return span;
}

function createItem(todo) {
  const item = document.createElement("li");
  item.className = "todo-item";
  item.dataset.id = todo.id;

  const label = document.createElement("label");
  label.className = "todo-label";

  const check = document.createElement("input");
  check.type = "checkbox";
  check.className = "todo-check";
  check.checked = todo.done;

  label.append(check, createText(todo.text));
  item.append(label, createButton("edit", "✏️ 수정"), createButton("delete", "🗑️ 삭제"));
  return item;
}

function findTodo(item) {
  return todos.find((todo) => todo.id === item.dataset.id);
}

/* ===== 추가 ===== */
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (text) {
    const todo = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, text, done: false };
    todos.push(todo);
    saveTodos();
    list.append(createItem(todo));
    input.value = "";

    // '완료' 필터에서는 새 항목이 안 보이므로 '전체'로 전환
    const doneFilter = document.querySelector("#filter-done");
    if (doneFilter.checked) document.querySelector("#filter-all").checked = true;
  }
  input.focus();
});

/* ===== 완료 체크 ===== */
list.addEventListener("change", (event) => {
  if (!event.target.matches(".todo-check")) return;

  findTodo(event.target.closest(".todo-item")).done = event.target.checked;
  saveTodos();
});

/* ===== 수정 / 삭제 ===== */
list.addEventListener("click", (event) => {
  const button = event.target.closest(".action-button");
  if (!button) return;

  const item = button.closest(".todo-item");
  const { action } = button.dataset;

  if (action === "delete") {
    todos = todos.filter((todo) => todo.id !== item.dataset.id);
    saveTodos();
    item.remove();
  } else if (action === "edit") {
    startEdit(item);
  } else if (action === "save") {
    finishEdit(item, true);
  }
});

function startEdit(item) {
  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.className = "edit-input";
  editInput.value = findTodo(item).text;
  editInput.setAttribute("aria-label", "할 일 수정");

  item.querySelector(".todo-text").replaceWith(editInput);

  const button = item.querySelector('[data-action="edit"]');
  button.dataset.action = "save";
  button.textContent = "💾 저장";

  editInput.focus();
}

// save가 false이거나 내용이 비어 있으면 원래 내용을 유지
function finishEdit(item, save) {
  const editInput = item.querySelector(".edit-input");
  const todo = findTodo(item);
  const text = editInput.value.trim();

  if (save && text) {
    todo.text = text;
    saveTodos();
  }

  editInput.replaceWith(createText(todo.text));

  const button = item.querySelector('[data-action="save"]');
  button.dataset.action = "edit";
  button.textContent = "✏️ 수정";
  button.focus();
}

list.addEventListener("keydown", (event) => {
  // isComposing: 한글 조합 중에 누른 Enter는 무시
  if (!event.target.matches(".edit-input") || event.isComposing) return;

  if (event.key === "Enter") {
    event.preventDefault();
    finishEdit(event.target.closest(".todo-item"), true);
  } else if (event.key === "Escape") {
    finishEdit(event.target.closest(".todo-item"), false);
  }
});

/* ===== 다크 모드 ===== */
themeToggle.checked = localStorage.getItem(THEME_KEY) === "dark";

themeToggle.addEventListener("change", () => {
  localStorage.setItem(THEME_KEY, themeToggle.checked ? "dark" : "light");
});

/* ===== 시작 ===== */
list.append(...todos.map(createItem));
