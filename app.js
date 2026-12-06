(() => {
  'use strict';

  const STORAGE_KEY = 'daylist.tasks.v1';
  const form = document.querySelector('#todo-form');
  const input = document.querySelector('#todo-input');
  const list = document.querySelector('#todo-list');
  const emptyState = document.querySelector('#empty-state');
  const count = document.querySelector('#task-count');
  const remainingCount = document.querySelector('#remaining-count');
  const clearCompletedButton = document.querySelector('#clear-completed');
  const announcer = document.querySelector('#announcer');
  const filters = [...document.querySelectorAll('.filter-button')];
  const dateLabel = document.querySelector('#today-label');

  let tasks = loadTasks();
  let currentFilter = 'all';

  dateLabel.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', month: 'long', day: 'numeric'
  }).format(new Date()).toUpperCase();

  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter(task => task && typeof task.id === 'string' && typeof task.text === 'string')
        .map(task => ({ id: task.id, text: task.text, completed: Boolean(task.completed) }));
    } catch (error) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      announce('Could not save tasks. Your browser storage may be full or unavailable.');
    }
  }

  function announce(message) {
    announcer.textContent = '';
    window.setTimeout(() => { announcer.textContent = message; }, 20);
  }

  function iconCheck() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'm3 8 3.2 3.2L13 4.5');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
    return svg;
  }

  function iconTrash() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3');
    svg.append(path);
    return svg;
  }

  function render() {
    const visibleTasks = tasks.filter(task => {
      if (currentFilter === 'active') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });
    list.replaceChildren();

    visibleTasks.forEach(task => {
      const item = document.createElement('li');
      item.className = `todo-item${task.completed ? ' completed' : ''}`;

      const toggle = document.createElement('button');
      toggle.className = 'check-button';
      toggle.type = 'button';
      toggle.setAttribute('aria-label', `${task.completed ? 'Mark as not done' : 'Mark as done'}: ${task.text}`);
      toggle.setAttribute('aria-pressed', String(task.completed));
      if (task.completed) toggle.append(iconCheck());
      toggle.addEventListener('click', () => toggleTask(task.id));

      const text = document.createElement('span');
      text.className = 'task-text';
      text.textContent = task.text;

      const remove = document.createElement('button');
      remove.className = 'delete-button';
      remove.type = 'button';
      remove.setAttribute('aria-label', `Delete task: ${task.text}`);
      remove.append(iconTrash());
      remove.addEventListener('click', () => deleteTask(task.id));

      item.append(toggle, text, remove);
      list.append(item);
    });

    const activeCount = tasks.filter(task => !task.completed).length;
    const completedCount = tasks.length - activeCount;
    count.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
    remainingCount.textContent = activeCount
      ? `${activeCount} ${activeCount === 1 ? 'task' : 'tasks'} left to do`
      : tasks.length ? 'All caught up — nice work!' : 'You’ve got this.';
    emptyState.hidden = visibleTasks.length > 0;
    clearCompletedButton.hidden = completedCount === 0;
  }

  function toggleTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;
    task.completed = !task.completed;
    saveTasks();
    render();
    announce(task.completed ? `Completed: ${task.text}` : `Marked as to do: ${task.text}`);
  }

  function deleteTask(id) {
    const task = tasks.find(item => item.id === id);
    tasks = tasks.filter(item => item.id !== id);
    saveTasks();
    render();
    if (task) announce(`Deleted: ${task.text}`);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, completed: false });
    saveTasks();
    render();
    input.value = '';
    input.focus();
    announce(`Added task: ${text}`);
  });

  filters.forEach(button => button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    filters.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle('active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });
    render();
  }));

  clearCompletedButton.addEventListener('click', () => {
    const completedCount = tasks.filter(task => task.completed).length;
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    render();
    announce(`Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}`);
  });

  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === null) {
      tasks = loadTasks();
      render();
    }
  });

  render();
})();
