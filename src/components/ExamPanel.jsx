import { useState } from 'react';
import './examPanel.css';

export function hasAnswer(task, work) {
  const draft = work.drafts[task.id]?.trim();
  return Boolean(draft && draft !== task.starter?.trim());
}

export function startWork(tasks) {
  return { active: tasks[0].id, drafts: {}, passed: {} };
}

export default function ExamPanel({ tasks, work, ready, busy = false, onSubmit, onSelect, onRetry }) {
  const [confirmation, setConfirmation] = useState(null);
  const confirm = confirmation === work;
  const setConfirm = open => setConfirmation(open ? work : null);
  const items = tasks.length;
  const finished = Boolean(work.report);
  const answered = tasks.filter(task => hasAnswer(task, work)).length;
  const completed = finished ? work.report.filter(row => row.passed).length : answered;
  return <section className="exam-panel" aria-label="Arkusz próbny">
    <h2 aria-live="polite">{finished
      ? `Wynik · ${completed}/${items} pkt (${Math.round(100 * completed / items)}%)`
      : `Uzupełnione odpowiedzi · ${completed}/${items}`}</h2>
    <p>{finished ? 'Wybierz zadanie, aby zobaczyć swoją odpowiedź.' :
      'Możesz wracać do każdej odpowiedzi. Za poprawny wynik otrzymasz 1 punkt.'}</p>
    <div className="exam-steps">{tasks.map((task, i) =>
      <button key={task.id} type="button" disabled={busy} aria-current={work.active === task.id ? 'step' : undefined}
        onClick={() => { onSelect(task.id); setConfirm(false); }}>
        {i + 1} · {finished ? (work.passed[task.id] ? '1 pkt' : '0 pkt') :
          hasAnswer(task, work) ? 'Wpisano' : 'Puste'}
      </button>)}</div>
    {finished && <ol>{work.report.map((row, i) => <li key={row.id}>
      <strong>{tasks[i].lessonTitle}</strong> — {row.passed ? 'Poprawnie.' : row.message + ' ' + tasks[i].hint}
    </li>)}</ol>}
    {busy && <p role="status">{busy}</p>}
    {confirm ? <div role="group" aria-label="Potwierdzenie">
      <p>{finished ? 'Nowa próba zastąpi ten wynik i odpowiedzi w tej karcie.' :
        `Bez odpowiedzi pozostaje ${items - completed} z ${items}. Po oddaniu nie zmienisz kodu.`}</p>
      <button type="button" className="btn btn-run" disabled={!ready} onClick={() => {
        setConfirm(false);
        if (finished) onRetry(); else onSubmit();
      }}>{finished ? 'Zacznij od nowa' : 'Potwierdź oddanie'}</button>
      <button type="button" className="btn btn-editor-secondary" onClick={() => setConfirm(false)}>Anuluj</button>
    </div> : <button type="button" className="btn btn-run" disabled={!ready} onClick={() => setConfirm(true)}>
      {finished ? 'Powtórz arkusz' : 'Oddaj arkusz'}
    </button>}
  </section>;
}
