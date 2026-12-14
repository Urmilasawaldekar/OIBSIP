const STORAGE_KEY = 'daymark.tasks.v1';

const taskForm = document.querySelector('#task-form');
const taskInput = document.querySelector('#task-input');
const pendingList = document.querySelector('#pending-list');
const completedList = document.querySelector('#completed-list');
const pendingCount = document.querySelector('#pending-count');
const completedCount = document.querySelector('#completed-count');
const statusMessage = document.querySelector('#status-message');

let storageAvailable = true;
let editingTaskId = null;
let tasks = loadTasks();

function setStatus(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = message === '';
}

function isValidTask(task) {
  return task !== null
    && typeof task === 'object'
    && typeof task.id === 'string'
    && task.id.length > 0
    && typeof task.text === 'string'
    && task.text.trim().length > 0
    && task.text.length <= 160
    && Number.isFinite(Date.parse(task.createdAt))
    && (task.completedAt === null || Number.isFinite(Date.parse(task.completedAt)));
}

function loadTasks() {
  let savedTasks;

  try {
    savedTasks = localStorage.getItem(STORAGE_KEY);
  } catch {
    storageAvailable = false;
    setStatus('Browser storage is unavailable. Tasks will only remain until this tab is closed.');
    return [];
  }

  if (savedTasks === null) return [];

  let parsedTasks;

  try {
    parsedTasks = JSON.parse(savedTasks);
  } catch {
    setStatus('Saved task data could not be read. You can keep working, but the next save will replace it.');
    return [];
  }

  if (!Array.isArray(parsedTasks)) {
    setStatus('Saved task data has an unexpected format. You can keep working, but the next save will replace it.');
    return [];
  }

  const validTasks = parsedTasks.filter(isValidTask);
  if (validTasks.length !== parsedTasks.length) {
    setStatus('Some invalid saved tasks were skipped.');
  }

  return validTasks;
}

function saveTasks() {
  if (!storageAvailable) return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    storageAvailable = false;
    setStatus('Changes are available for this session, but browser storage could not save them.');
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(value));
}

function createButton(label, action, className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.dataset.action = action;
  button.textContent = label;
  return button;
}

function createEditForm(task) {
  const form = document.createElement('form');
  form.className = 'edit-form';

  const input = document.createElement('input');
  input.className = 'edit-input';
  input.type = 'text';
  input.name = 'editedText';
  input.value = task.text;
  input.maxLength = 160;
  input.required = true;
  input.setAttribute('aria-label', 'Edit task');
  form.append(input);

  const actions = document.createElement('div');
  actions.className = 'edit-actions';
  const saveButton = createButton('Save changes', 'save-edit', 'save-action');
  saveButton.type = 'submit';
  actions.append(createButton('Cancel', 'cancel-edit', ''), saveButton);
  form.append(actions);
  return form;
}

function createTaskItem(task) {
  const item = document.createElement('li');
  item.className = task.completedAt ? 'task-item is-complete' : 'task-item';
  item.dataset.taskId = task.id;

  if (editingTaskId === task.id) {
    item.append(createEditForm(task));
    return item;
  }

  const main = document.createElement('div');
  main.className = 'task-main';

  const toggle = createButton(
    task.completedAt ? '✓' : '',
    'toggle',
    'task-toggle'
  );
  toggle.setAttribute('aria-pressed', String(Boolean(task.completedAt)));
  toggle.setAttribute(
    'aria-label',
    `${task.completedAt ? 'Move to pending' : 'Mark complete'}: ${task.text}`
  );
  main.append(toggle);

  const content = document.createElement('div');
  content.className = 'task-content';

  const text = document.createElement('p');
  text.className = 'task-text';
  text.textContent = task.text;
  content.append(text);

  const timeLabel = document.createElement('small');
  timeLabel.className = 'task-time';
  const addedTime = document.createElement('time');
  addedTime.dateTime = task.createdAt;
  addedTime.textContent = `Added ${formatDate(task.createdAt)}`;
  timeLabel.append(addedTime);

  if (task.completedAt) {
    timeLabel.append(document.createTextNode(' · '));
    const completedTime = document.createElement('time');
    completedTime.dateTime = task.completedAt;
    completedTime.textContent = `Completed ${formatDate(task.completedAt)}`;
    timeLabel.append(completedTime);
  }

  content.append(timeLabel);
  main.append(content);
  item.append(main);

  const actions = document.createElement('div');
  actions.className = 'task-actions';
  actions.append(
    createButton('Edit', 'edit', 'task-action'),
    createButton('Delete', 'delete', 'task-action delete-action')
  );
  item.append(actions);
  return item;
}

function renderList(list, items, emptyMessage) {
  list.replaceChildren();

  if (items.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'empty-state';
    emptyState.textContent = emptyMessage;
    list.append(emptyState);
    return;
  }

  items.forEach((task) => list.append(createTaskItem(task)));
}

function render() {
  const pendingTasks = tasks.filter((task) => !task.completedAt);
  const completedTasks = tasks.filter((task) => task.completedAt);

  pendingCount.textContent = `${pendingTasks.length} pending`;
  completedCount.textContent = `${completedTasks.length} completed`;
  renderList(pendingList, pendingTasks, 'Nothing on your plate. Add a task to get started.');
  renderList(completedList, completedTasks, 'Your wins will show up here.');

  if (editingTaskId !== null) {
    const editInput = document.querySelector('.edit-input');
    if (editInput) {
      editInput.focus();
      editInput.select();
    }
  }
}

function finishUpdate() {
  render();
  setStatus('');
  saveTasks();
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (text === '') {
    setStatus('Enter a task before adding it.');
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    createdAt: new Date().toISOString(),
    completedAt: null
  });
  taskInput.value = '';
  finishUpdate();
  taskInput.focus();
});

function handleListClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const item = button.closest('[data-task-id]');
  if (!item) return;

  const task = tasks.find((currentTask) => currentTask.id === item.dataset.taskId);
  if (!task) return;

  switch (button.dataset.action) {
    case 'toggle':
      task.completedAt = task.completedAt ? null : new Date().toISOString();
      editingTaskId = null;
      finishUpdate();
      break;
    case 'edit':
      editingTaskId = task.id;
      render();
      break;
    case 'cancel-edit':
      editingTaskId = null;
      render();
      break;
    case 'delete':
      tasks = tasks.filter((currentTask) => currentTask.id !== task.id);
      editingTaskId = null;
      finishUpdate();
      break;
  }
}

function handleEditSubmit(event) {
  if (!event.target.matches('.edit-form')) return;

  event.preventDefault();
  const item = event.target.closest('[data-task-id]');
  const task = tasks.find((currentTask) => currentTask.id === item.dataset.taskId);
  const input = event.target.elements.editedText;
  const text = input.value.trim();

  if (text === '') {
    setStatus('A task cannot be empty.');
    input.focus();
    return;
  }

  task.text = text;
  editingTaskId = null;
  finishUpdate();
}

function handleEditKeydown(event) {
  if (event.key === 'Escape' && event.target.matches('.edit-input')) {
    editingTaskId = null;
    setStatus('');
    render();
  }
}

[pendingList, completedList].forEach((list) => {
  list.addEventListener('click', handleListClick);
  list.addEventListener('submit', handleEditSubmit);
  list.addEventListener('keydown', handleEditKeydown);
});

render();