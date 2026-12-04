(() => {
  const durations = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const labels = { focus: ['HORA DE FOCAR', 'Uma tarefa por vez', 'Começar foco'], short: ['PAUSA CURTA', 'Respire e descanse', 'Começar pausa'], long: ['PAUSA LONGA', 'Você merece esse descanso', 'Começar pausa'] };
  const timerEl = document.querySelector('#timer');
  const ring = document.querySelector('#ring-progress');
  const startButton = document.querySelector('#start-button');
  const resetButton = document.querySelector('#reset-button');
  const currentTask = document.querySelector('#current-task');
  const taskList = document.querySelector('#task-list');
  const taskForm = document.querySelector('#task-form');
  const newTask = document.querySelector('#new-task');
  const circumference = 2 * Math.PI * 101;
  const storageKey = 'ritmo-dashboard-v1';
  let state = loadState();
  let mode = 'focus';
  let remaining = durations[mode];
  let interval = null;
  let toastTimeout;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && Array.isArray(saved.tasks)) return { current: saved.current || '', tasks: saved.tasks.slice(0, 3), sessions: Number(saved.sessions) || 0, date: saved.date || '' };
    } catch (_) { /* Use a clean day when saved data is unavailable. */ }
    return { current: '', tasks: [], sessions: 0, date: '' };
  }
  function save() { localStorage.setItem(storageKey, JSON.stringify(state)); }
  function renderTimer() {
    const mins = Math.floor(remaining / 60).toString().padStart(2, '0');
    const secs = (remaining % 60).toString().padStart(2, '0');
    timerEl.textContent = `${mins}:${secs}`;
    timerEl.dateTime = `PT${mins}M${secs}S`;
    ring.style.strokeDasharray = circumference;
    ring.style.strokeDashoffset = circumference * (1 - remaining / durations[mode]);
    document.title = `${mins}:${secs} · ritmo`;
  }
  function renderMode() {
    document.querySelectorAll('.mode-button').forEach(button => {
      const active = button.dataset.mode === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.querySelector('#timer-label').textContent = labels[mode][0];
    document.querySelector('#timer-hint').textContent = labels[mode][1];
    startButton.innerHTML = `<span aria-hidden="true">▶</span> ${labels[mode][2]}`;
    renderTimer();
  }
  function pauseTimer() { clearInterval(interval); interval = null; startButton.innerHTML = `<span aria-hidden="true">▶</span> Continuar`; }
  function notify(message) {
    const toast = document.querySelector('#toast');
    toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 2800);
  }
  function finishTimer() {
    clearInterval(interval); interval = null;
    if (mode === 'focus') { state.sessions += 1; save(); renderCount(); notify('Foco concluído. Faça uma pausa, se puder.'); }
    else notify('Pausa concluída. Volte no seu tempo.');
    startButton.innerHTML = `<span aria-hidden="true">▶</span> ${labels[mode][2]}`;
  }
  function renderCount() {
    document.querySelector('#session-count').textContent = `${state.sessions} ${state.sessions === 1 ? 'foco' : 'focos'} hoje`;
  }
  function renderTasks() {
    taskList.replaceChildren();
    state.tasks.forEach((task, index) => {
      const li = document.createElement('li'); li.className = `task-item${task.done ? ' done' : ''}`;
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.className = 'task-check'; checkbox.checked = !!task.done; checkbox.setAttribute('aria-label', `Concluir ${task.text}`);
      checkbox.addEventListener('change', () => { task.done = checkbox.checked; save(); renderTasks(); });
      const label = document.createElement('span'); label.className = 'task-text'; label.textContent = task.text;
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'delete-task'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remover ${task.text}`);
      remove.addEventListener('click', () => { state.tasks.splice(index, 1); save(); renderTasks(); });
      li.append(checkbox, label, remove); taskList.append(li);
    });
    const done = state.tasks.filter(task => task.done).length;
    document.querySelector('#task-total').textContent = `${done}/${state.tasks.length}`;
    document.querySelector('#list-footer').textContent = state.tasks.length >= 3 ? 'Sua lista está completa. Um passo de cada vez.' : 'Até 3 tarefas para manter o dia leve.';
    newTask.disabled = state.tasks.length >= 3;
    taskForm.querySelector('button').disabled = state.tasks.length >= 3;
  }

  const date = new Date();
  document.querySelector('#today').textContent = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  if (state.date !== date.toDateString()) { state.sessions = 0; state.date = date.toDateString(); save(); }
  currentTask.value = state.current;
  currentTask.addEventListener('input', () => { state.current = currentTask.value; save(); });
  document.querySelector('#complete-task').addEventListener('click', () => {
    if (!currentTask.value.trim()) { currentTask.focus(); notify('Escolha uma pequena tarefa para começar.'); return; }
    const completed = currentTask.value.trim(); state.current = ''; currentTask.value = ''; save();
    if (state.tasks.length < 3) { state.tasks.push({ text: completed, done: true }); save(); renderTasks(); }
    notify('Feito. Reconheça esse passo.');
  });
  taskForm.addEventListener('submit', event => {
    event.preventDefault(); const text = newTask.value.trim();
    if (!text || state.tasks.length >= 3) return;
    state.tasks.push({ text, done: false }); newTask.value = ''; save(); renderTasks();
  });
  document.querySelectorAll('.mode-button').forEach(button => button.addEventListener('click', () => {
    clearInterval(interval); interval = null; mode = button.dataset.mode; remaining = durations[mode]; renderMode();
  }));
  startButton.addEventListener('click', () => {
    if (interval) { pauseTimer(); return; }
    startButton.innerHTML = '<span aria-hidden="true">Ⅱ</span> Pausar';
    interval = setInterval(() => { remaining -= 1; renderTimer(); if (remaining <= 0) finishTimer(); }, 1000);
  });
  resetButton.addEventListener('click', () => { clearInterval(interval); interval = null; remaining = durations[mode]; renderMode(); });
  renderTasks(); renderCount(); renderMode();
})();
