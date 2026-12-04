'use client';

import { useEffect, useState } from 'react';

const durations = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
const modes = [
  { id: 'focus', label: 'Foco', time: '25 min', title: 'HORA DE FOCAR', hint: 'Uma tarefa por vez', action: 'Começar foco' },
  { id: 'short', label: 'Pausa curta', time: '5 min', title: 'PAUSA CURTA', hint: 'Respire e descanse', action: 'Começar pausa' },
  { id: 'long', label: 'Pausa longa', time: '15 min', title: 'PAUSA LONGA', hint: 'Você merece esse descanso', action: 'Começar pausa' },
];
const storageKey = 'ritmo-dashboard-v1';

export default function Home() {
  const [mode, setMode] = useState('focus');
  const [remaining, setRemaining] = useState(durations.focus);
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState('');
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState(0);
  const [newTask, setNewTask] = useState('');
  const [today, setToday] = useState('');
  const [toast, setToast] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const activeMode = modes.find((item) => item.id === mode);

  useEffect(() => {
    const date = new Date();
    setToday(new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date));
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved) {
        setCurrent(saved.current || '');
        setTasks(Array.isArray(saved.tasks) ? saved.tasks.slice(0, 3) : []);
        setSessions(saved.date === date.toDateString() ? Number(saved.sessions) || 0 : 0);
      }
    } catch { /* Continua com uma lista vazia se o armazenamento estiver indisponível. */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ current, tasks, sessions, date: new Date().toDateString() }));
    } catch { /* A página continua utilizável sem armazenamento local. */ }
  }, [current, tasks, sessions, hydrated]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setRemaining((time) => Math.max(time - 1, 0)), 1000);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!running || remaining > 0) return;
    setRunning(false);
    if (mode === 'focus') setSessions((count) => count + 1);
    setToast(mode === 'focus' ? 'Foco concluído. Faça uma pausa, se puder.' : 'Pausa concluída. Volte no seu tempo.');
  }, [remaining, running, mode]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timeout);
  }, [toast]);

  const selectMode = (nextMode) => {
    setRunning(false);
    setMode(nextMode);
    setRemaining(durations[nextMode]);
  };

  const completeCurrent = () => {
    const text = current.trim();
    if (!text) { setToast('Escolha uma pequena tarefa para começar.'); return; }
    setCurrent('');
    if (tasks.length < 3) setTasks((items) => [...items, { text, done: true }]);
    setToast('Feito. Reconheça esse passo.');
  };

  const addTask = (event) => {
    event.preventDefault();
    const text = newTask.trim();
    if (!text || tasks.length >= 3) return;
    setTasks((items) => [...items, { text, done: false }]);
    setNewTask('');
  };

  const seconds = `${Math.floor(remaining / 60).toString().padStart(2, '0')}:${(remaining % 60).toString().padStart(2, '0')}`;
  const completed = tasks.filter((task) => task.done).length;
  const circumference = 2 * Math.PI * 101;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Ritmo, início"><span className="brand-mark" aria-hidden="true">r</span> ritmo</a>
        <p className="today">{today}</p>
      </header>

      <section className="welcome" id="inicio" aria-labelledby="greeting">
        <p className="eyebrow">SEU ESPAÇO DE FOCO</p>
        <h1 id="greeting">Um passo de cada vez.</h1>
        <p className="subheading">Escolha uma coisa para fazer agora. O resto pode esperar.</p>
      </section>

      <div className="dashboard">
        <section className="focus-card" aria-labelledby="timer-title">
          <div className="card-heading">
            <div><p className="eyebrow">MOMENTO ATUAL</p><h2 id="timer-title">Seu foco</h2></div>
            <span className="session-count">{sessions} {sessions === 1 ? 'foco' : 'focos'} hoje</span>
          </div>

          <div className="mode-switch" role="group" aria-label="Duração da sessão">
            {modes.map((item) => <button key={item.id} className={`mode-button${mode === item.id ? ' active' : ''}`} aria-pressed={mode === item.id} onClick={() => selectMode(item.id)}>{item.label} <span>{item.time}</span></button>)}
          </div>

          <div className="timer-wrap">
            <svg className="timer-ring" viewBox="0 0 220 220" aria-hidden="true">
              <circle className="ring-track" cx="110" cy="110" r="101" />
              <circle className="ring-progress" cx="110" cy="110" r="101" style={{ strokeDasharray: circumference, strokeDashoffset: circumference * (1 - remaining / durations[mode]) }} />
            </svg>
            <div className="timer-content">
              <span className="timer-label">{activeMode.title}</span>
              <time className="timer" dateTime={`PT${seconds.split(':')[0]}M${seconds.split(':')[1]}S`}>{seconds}</time>
              <span className="timer-hint">{activeMode.hint}</span>
            </div>
          </div>

          <div className="timer-actions">
            <button className="button button-primary" onClick={() => setRunning((value) => !value)}><span aria-hidden="true">{running ? 'Ⅱ' : '▶'}</span> {running ? 'Pausar' : remaining < durations[mode] ? 'Continuar' : activeMode.action}</button>
            <button className="button button-secondary" onClick={() => { setRunning(false); setRemaining(durations[mode]); }}>Reiniciar</button>
          </div>
          <p className="gentle-note">Não precisa ser perfeito. Só precisa começar.</p>
        </section>

        <aside className="side-column">
          <section className="task-card" aria-labelledby="task-title">
            <div className="card-heading">
              <div><p className="eyebrow">AGORA</p><h2 id="task-title">Uma coisa importante</h2></div>
              <span className="sparkle" aria-hidden="true">✳</span>
            </div>
            <label className="sr-only" htmlFor="current-task">O que você vai fazer agora?</label>
            <input id="current-task" className="current-task-input" value={current} onChange={(event) => setCurrent(event.target.value)} maxLength={100} placeholder="O que você vai fazer agora?" />
            <p className="task-tip">Deixe pequeno e específico. “Abrir o documento” já conta.</p>
            <button className="text-button" onClick={completeCurrent}><span className="check-circle" aria-hidden="true">✓</span> Marcar como concluída</button>
          </section>

          <section className="list-card" aria-labelledby="list-title">
            <div className="card-heading list-heading">
              <div><p className="eyebrow">SEM PRESSA</p><h2 id="list-title">Depois, se der <span>{completed}/{tasks.length}</span></h2></div>
            </div>
            <form className="add-task-form" onSubmit={addTask}>
              <label className="sr-only" htmlFor="new-task">Adicionar tarefa</label>
              <input id="new-task" value={newTask} onChange={(event) => setNewTask(event.target.value)} maxLength={80} placeholder="Adicionar uma tarefa..." autoComplete="off" disabled={tasks.length >= 3} />
              <button type="submit" aria-label="Adicionar tarefa" disabled={tasks.length >= 3}>+</button>
            </form>
            <ul className="task-list" aria-live="polite">
              {tasks.map((task, index) => <li className={`task-item${task.done ? ' done' : ''}`} key={`${task.text}-${index}`}>
                <input className="task-check" type="checkbox" checked={task.done} aria-label={`Concluir ${task.text}`} onChange={(event) => setTasks((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, done: event.target.checked } : item))} />
                <span className="task-text">{task.text}</span>
                <button className="delete-task" type="button" aria-label={`Remover ${task.text}`} onClick={() => setTasks((items) => items.filter((_, itemIndex) => itemIndex !== index))}>×</button>
              </li>)}
            </ul>
            <p className="list-footer">{tasks.length >= 3 ? 'Sua lista está completa. Um passo de cada vez.' : 'Até 3 tarefas para manter o dia leve.'}</p>
          </section>
        </aside>
      </div>
      <footer className="footer"><span>feito para dias reais</span><span aria-hidden="true">·</span><span>com calma, no seu ritmo</span></footer>
      <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">{toast}</div>
    </main>
  );
}
